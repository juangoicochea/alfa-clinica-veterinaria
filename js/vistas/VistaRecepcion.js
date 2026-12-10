import { VistaPanel } from './VistaPanel.js';
import { EstadoCita, FabricaServicios, Cirugia, Hospitalizacion, Estetica, Consulta } from '../modelo/index.js';
import { dialogoReprogramar } from './VistaCliente.js';
import { serviciosOrden } from './componentes.js';
import { esc, fechaHora, fechaISO, hora, diaLargo, insignia, moneda, vacio } from './ui.js';

/** Panel del actor Recepcionista. */
export class VistaRecepcion extends VistaPanel {
  #dia = fechaISO();
  #citaParaOrden = null;

  get subtitulo() { return 'Confirma citas, verifica la disponibilidad y crea las órdenes de atención.'; }

  pestanas() {
    const pendientes = this.clinica.citas.filter((c) => [EstadoCita.PENDIENTE, EstadoCita.REPROGRAMADA].includes(c.estado)).length;
    const porAtender = this.clinica.citas.filter((c) => c.estado === EstadoCita.CONFIRMADA).length;
    return [
      { id: 'agenda', titulo: 'Agenda', contador: pendientes, contenido: () => this.#agenda(), eventos: (r) => this.#eventosAgenda(r) },
      { id: 'orden', titulo: 'Crear orden', contador: porAtender, contenido: () => this.#crearOrden(), eventos: (r) => this.#eventosOrden(r) },
      { id: 'ordenes', titulo: 'Órdenes de atención', contenido: () => this.#ordenes(), eventos: (r) => this.#eventosOrdenes(r) },
    ];
  }

  /* ----------------------------- Agenda ----------------------------- */
  #accionesCita(c) {
    const botones = [];
    if ([EstadoCita.PENDIENTE, EstadoCita.REPROGRAMADA].includes(c.estado)) botones.push(`<button class="boton boton--pequeno" data-confirmar="${c.id}">Confirmar</button>`);
    if (c.estado === EstadoCita.CONFIRMADA) botones.push(`<button class="boton boton--pequeno" data-orden="${c.id}">Crear orden</button>`);
    if (c.estaActiva) {
      botones.push(`<button class="boton boton--pequeno boton--secundario" data-reprogramar="${c.id}">Reprogramar</button>`);
      botones.push(`<button class="boton boton--pequeno boton--peligro" data-cancelar="${c.id}">Cancelar</button>`);
    }
    return botones.join('');
  }

  #filaCita(c, conFecha = false) {
    return `
      <tr>
        <td>${conFecha ? fechaHora(c.fechaHora) : hora(c.fechaHora)}</td>
        <td>${esc(c.cliente.nombre)}<br><small class="tenue">${esc(c.cliente.telefono)}</small></td>
        <td>${esc(c.mascota.nombre)}<br><small class="tenue">${esc(c.mascota.especie)}</small></td>
        <td class="celda-texto">${esc(c.motivo)}</td>
        <td>${insignia(c.estado)}</td>
        <td class="celda-acciones">${this.#accionesCita(c)}</td>
      </tr>`;
  }

  #agenda() {
    const pendientes = this.clinica.citas.filter((c) => [EstadoCita.PENDIENTE, EstadoCita.REPROGRAMADA].includes(c.estado));
    const delDia = this.clinica.agenda(this.#dia);
    const franjas = this.clinica.franjasDelDia(this.#dia);
    const [a, m, d] = this.#dia.split('-').map(Number);
    return `
      <section class="tarjeta">
        <header class="seccion-cabecera"><h2>Por confirmar (${pendientes.length})</h2></header>
        ${pendientes.length ? `<div class="tabla-contenedor"><table class="tabla">
          <thead><tr><th>Fecha</th><th>Cliente</th><th>Mascota</th><th>Motivo</th><th>Estado</th><th></th></tr></thead>
          <tbody>${pendientes.map((c) => this.#filaCita(c, true)).join('')}</tbody></table></div>` : vacio('No hay citas pendientes por confirmar.')}
      </section>

      <section class="tarjeta">
        <header class="seccion-cabecera">
          <h2>Agenda del ${diaLargo(new Date(a, m - 1, d))}</h2>
          <label class="en-linea">Día <input type="date" id="dia-agenda" value="${this.#dia}"></label>
        </header>
        <div class="franjas" aria-label="Disponibilidad por franja">
          ${franjas.length ? franjas.map((f) => `<span class="franja franja--${f.cupos === 0 ? 'llena' : f.cupos === 1 ? 'media' : 'libre'}" title="${f.cupos} cupos">${f.hora}<small>${f.cupos}</small></span>`).join('') : '<span class="tenue">La clínica no atiende este día.</span>'}
        </div>
        <p class="leyenda"><span class="punto punto--ok"></span>libre <span class="punto punto--medio"></span>1 cupo <span class="punto punto--no"></span>sin cupo</p>
        ${delDia.length ? `<div class="tabla-contenedor"><table class="tabla">
          <thead><tr><th>Hora</th><th>Cliente</th><th>Mascota</th><th>Motivo</th><th>Estado</th><th></th></tr></thead>
          <tbody>${delDia.map((c) => this.#filaCita(c)).join('')}</tbody></table></div>` : vacio('No hay citas agendadas para este día.')}
      </section>`;
  }

  #eventosAgenda(raiz) {
    raiz.querySelector('#dia-agenda')?.addEventListener('change', (e) => {
      if (e.target.value) { this.#dia = e.target.value; this.app.refrescar(); }
    });
    raiz.querySelectorAll('[data-confirmar]').forEach((b) => b.addEventListener('click', () => {
      this.ejecutar(() => this.usuario.confirmarCita(this.clinica.buscarCita(b.dataset.confirmar)), 'Cita confirmada.');
    }));
    raiz.querySelectorAll('[data-cancelar]').forEach((b) => b.addEventListener('click', () => {
      this.ejecutar(() => this.clinica.buscarCita(b.dataset.cancelar).cancelar(), 'Cita cancelada.');
    }));
    raiz.querySelectorAll('[data-reprogramar]').forEach((b) => b.addEventListener('click', () => {
      dialogoReprogramar(this, this.clinica.buscarCita(b.dataset.reprogramar));
    }));
    raiz.querySelectorAll('[data-orden]').forEach((b) => b.addEventListener('click', () => {
      this.#citaParaOrden = Number(b.dataset.orden);
      this.irA('orden');
    }));
  }

  /* -------------------------- Crear orden --------------------------- */
  /** Controles propios de cada subclase de Servicio. */
  #parametros(s) {
    const n = `p-${s.id}`;
    if (s instanceof Consulta) return `<label class="en-linea"><input type="checkbox" name="${n}-esUrgencia" ${s.esUrgencia ? 'checked' : ''}> Urgencia (+50 %)</label>`;
    if (s instanceof Cirugia) return `<label class="en-linea">Anestesia <select name="${n}-tipoAnestesia">${Object.keys(Cirugia.RECARGO_ANESTESIA).map((o) => `<option ${o === s.tipoAnestesia ? 'selected' : ''}>${o}</option>`).join('')}</select></label>`;
    if (s instanceof Hospitalizacion) return `<label class="en-linea">Días <input type="number" name="${n}-dias" min="1" max="60" value="${s.dias}" class="campo-corto"></label>
      <label class="en-linea">Modalidad <select name="${n}-modalidad">${Object.keys(Hospitalizacion.FACTOR_MODALIDAD).map((o) => `<option ${o === s.modalidad ? 'selected' : ''}>${o}</option>`).join('')}</select></label>`;
    if (s instanceof Estetica) return `<label class="en-linea">Corte <select name="${n}-tipoCorte">${Object.keys(Estetica.RECARGO_CORTE).map((o) => `<option ${o === s.tipoCorte ? 'selected' : ''}>${o}</option>`).join('')}</select></label>`;
    return '';
  }

  /** Lee del formulario los servicios marcados con sus parámetros. */
  #leerServicios(form) {
    return this.clinica.servicios
      .filter((s) => form.querySelector(`[name="s-${s.id}"]`)?.checked)
      .map((s) => {
        const parametros = {};
        form.querySelectorAll(`[name^="p-${s.id}-"]`).forEach((campo) => {
          const clave = campo.name.split('-').slice(2).join('-');
          parametros[clave] = campo.type === 'checkbox' ? campo.checked : campo.type === 'number' ? Number(campo.value) : campo.value;
        });
        return { servicioId: s.id, parametros };
      });
  }

  #crearOrden() {
    const confirmadas = this.clinica.citas.filter((c) => c.estado === EstadoCita.CONFIRMADA);
    if (confirmadas.length === 0) return vacio('No hay citas confirmadas pendientes de orden. Confirma una cita en la agenda.');
    const seleccion = confirmadas.find((c) => c.id === this.#citaParaOrden) ?? confirmadas[0];
    const veterinarios = this.clinica.veterinarios();
    return `
      <form class="rejilla-panel" id="form-orden">
        <div class="tarjeta formulario">
          <h2>Nueva orden de atención</h2>
          <label>Cita confirmada<select name="citaId">
            ${confirmadas.map((c) => `<option value="${c.id}" ${c === seleccion ? 'selected' : ''}>${fechaHora(c.fechaHora)} — ${esc(c.mascota.nombre)} (${esc(c.cliente.nombre)})</option>`).join('')}
          </select></label>
          <p class="nota-cita"><strong>Motivo:</strong> <span id="motivo-cita">${esc(seleccion.motivo)}</span></p>
          <fieldset class="servicios-orden">
            <legend>Servicios incluidos</legend>
            ${this.clinica.servicios.map((s) => `
              <div class="servicio-opcion">
                <label class="en-linea servicio-opcion__nombre"><input type="checkbox" name="s-${s.id}"> ${esc(s.nombre)} <small class="tenue">${esc(s.tipo)} · base ${moneda(s.precioBase)}</small></label>
                <div class="servicio-opcion__parametros">${this.#parametros(s)}</div>
              </div>`).join('')}
          </fieldset>
        </div>
        <aside class="tarjeta formulario resumen-orden">
          <h2>Asignación y total</h2>
          <label>Veterinario<select name="veterinarioId" required>
            ${veterinarios.map((v) => {
              const carga = this.clinica.ordenesDe(v).filter((o) => !o.estaFinalizada).length;
              return `<option value="${v.id}">${esc(v.nombre)} (${carga} en curso)</option>`;
            }).join('')}
          </select></label>
          <label>Observaciones<textarea name="observaciones" rows="3" placeholder="Indicaciones para el veterinario"></textarea></label>
          <div id="vista-previa">${vacio('Marca los servicios para calcular el total.')}</div>
          <button class="boton" type="submit">Crear orden y asignar</button>
        </aside>
      </form>`;
  }

  #eventosOrden(raiz) {
    const form = raiz.querySelector('#form-orden');
    if (!form) return;
    const previa = raiz.querySelector('#vista-previa');
    const recalcular = () => {
      try {
        const elegidos = this.#leerServicios(form).map(({ servicioId, parametros }) => FabricaServicios.configurar(this.clinica.buscarServicio(servicioId), parametros));
        if (elegidos.length === 0) { previa.innerHTML = vacio('Marca los servicios para calcular el total.'); return; }
        const total = elegidos.reduce((t, s) => t + s.calcularCosto(), 0); // polimorfismo
        previa.innerHTML = `<ul class="lista-servicios">${elegidos.map((s) => `<li><span>${esc(s.nombre)} <small class="tenue">${esc(s.detalle())}</small></span><span>${moneda(s.calcularCosto())}</span></li>`).join('')}
          <li class="lista-servicios__total"><span>Total estimado</span><span>${moneda(total)}</span></li></ul>`;
      } catch (e) {
        previa.innerHTML = `<p class="error">${esc(e.message)}</p>`;
      }
    };
    form.addEventListener('input', recalcular);
    form.addEventListener('change', recalcular);
    form.citaId.addEventListener('change', () => {
      this.#citaParaOrden = Number(form.citaId.value);
      raiz.querySelector('#motivo-cita').textContent = this.clinica.buscarCita(form.citaId.value).motivo;
    });
    recalcular();
    form.addEventListener('submit', (e) => {
      e.preventDefault();
      this.ejecutar(() => {
        const cita = this.clinica.buscarCita(form.citaId.value);
        this.clinica.crearOrden(this.usuario, cita, {
          servicios: this.#leerServicios(form),
          veterinarioId: form.veterinarioId.value,
          observaciones: form.observaciones.value,
        });
        this.#citaParaOrden = null;
        this.irA('ordenes');
      }, 'Orden creada y asignada al veterinario.');
    });
  }

  /* ---------------------- Órdenes de atención ----------------------- */
  #ordenes() {
    const ordenes = this.clinica.ordenes;
    if (ordenes.length === 0) return vacio('Aún no hay órdenes de atención.');
    const veterinarios = this.clinica.veterinarios();
    return `
      <div class="rejilla-ordenes">
        ${ordenes.map((o) => `
          <article class="tarjeta orden">
            <header class="orden__cabecera">
              <div><h3>Orden #${o.id} · ${esc(o.mascota.nombre)}</h3>
                <p class="tenue">${esc(o.cliente.nombre)} · ingreso ${fechaHora(o.fechaIngreso)}</p></div>
              ${insignia(o.estado)}
            </header>
            ${serviciosOrden(o)}
            <label class="en-linea">Veterinario
              <select data-reasignar="${o.id}" ${o.estaFinalizada ? 'disabled' : ''}>
                ${veterinarios.map((v) => `<option value="${v.id}" ${v === o.veterinario ? 'selected' : ''}>${esc(v.nombre)}</option>`).join('')}
              </select></label>
          </article>`).join('')}
      </div>`;
  }

  #eventosOrdenes(raiz) {
    raiz.querySelectorAll('[data-reasignar]').forEach((s) => s.addEventListener('change', () => {
      const orden = this.clinica.buscarOrden(s.dataset.reasignar);
      this.ejecutar(() => this.usuario.asignarVeterinario(orden, this.clinica.buscarUsuario(s.value)), 'Veterinario reasignado.');
    }));
  }
}
