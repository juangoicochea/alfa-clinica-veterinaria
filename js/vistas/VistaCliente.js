import { VistaPanel } from './VistaPanel.js';
import { Especie } from '../modelo/index.js';
import { tarjetaMascota, historiaClinica, resumenOrden } from './componentes.js';
import { esc, fechaHora, fechaISO, insignia, vacio } from './ui.js';

/** Panel del actor Cliente. */
export class VistaCliente extends VistaPanel {
  #mascotaHistoria = null;
  mascotaPreseleccionada = null;

  get subtitulo() { return 'Gestiona tus mascotas, solicita citas y consulta su historia clínica.'; }

  camposExtraPerfil() {
    return `<label>Dirección<input name="direccion" value="${esc(this.usuario.direccion)}" required minlength="5"></label>`;
  }

  pestanas() {
    const activas = this.clinica.citasDe(this.usuario).filter((c) => c.estaActiva).length;
    return [
      { id: 'mascotas', titulo: 'Mis mascotas', contenido: () => this.#mascotas(), eventos: (r) => this.#eventosMascotas(r) },
      { id: 'cita', titulo: 'Solicitar cita', contenido: () => this.#solicitar(), eventos: (r) => this.#eventosSolicitar(r) },
      { id: 'citas', titulo: 'Mis citas', contador: activas, contenido: () => this.#citas(), eventos: (r) => this.#eventosCitas(r) },
      { id: 'historia', titulo: 'Historia clínica', contenido: () => this.#historia(), eventos: (r) => this.#eventosHistoria(r) },
    ];
  }

  /* ------------------------- Mis mascotas ------------------------- */
  #mascotas() {
    const mascotas = this.usuario.mascotas;
    return `
      <div class="rejilla-panel">
        <div>
          <h2 class="titulo-seccion">Mascotas registradas (${mascotas.length})</h2>
          <div class="rejilla-tarjetas">
            ${mascotas.length ? mascotas.map((m) => tarjetaMascota(m, `
              <div class="acciones">
                <button class="boton boton--pequeno" data-agendar="${m.id}">Agendar cita</button>
                <button class="boton boton--pequeno boton--secundario" data-historia="${m.id}">Ver historia</button>
              </div>`)).join('') : vacio('Aún no has registrado mascotas.')}
          </div>
        </div>
        <form class="tarjeta formulario" id="form-mascota">
          <h2>Registrar mascota</h2>
          <label>Nombre<input name="nombre" required minlength="2"></label>
          <div class="campos-2">
            <label>Especie<select name="especie">${Object.values(Especie).map((e) => `<option>${e}</option>`).join('')}</select></label>
            <label>Raza<input name="raza" required minlength="3" placeholder="Criolla"></label>
          </div>
          <div class="campos-2">
            <label>Fecha de nacimiento<input type="date" name="fechaNacimiento" max="${fechaISO()}" required></label>
            <label>Peso (kg)<input type="number" name="pesoKg" min="0.1" step="0.1" required></label>
          </div>
          <button class="boton" type="submit">Registrar mascota</button>
        </form>
      </div>`;
  }

  #eventosMascotas(raiz) {
    this.alEnviar(raiz.querySelector('#form-mascota'), (datos) => {
      const [a, m, d] = datos.fechaNacimiento.split('-').map(Number);
      this.clinica.registrarMascota(this.usuario, { ...datos, fechaNacimiento: new Date(a, m - 1, d) });
    }, 'Mascota registrada con su historia clínica.');
    raiz.querySelectorAll('[data-agendar]').forEach((b) => b.addEventListener('click', () => {
      this.mascotaPreseleccionada = Number(b.dataset.agendar);
      this.irA('cita');
    }));
    raiz.querySelectorAll('[data-historia]').forEach((b) => b.addEventListener('click', () => {
      this.#mascotaHistoria = Number(b.dataset.historia);
      this.irA('historia');
    }));
  }

  /* ------------------------ Solicitar cita ------------------------ */
  #solicitar() {
    const mascotas = this.usuario.mascotas;
    if (mascotas.length === 0) return vacio('Primero registra una mascota en «Mis mascotas».');
    const manana = new Date(); manana.setDate(manana.getDate() + 1);
    return `
      <div class="rejilla-panel">
        <form class="tarjeta formulario" id="form-cita">
          <h2>Solicitar cita</h2>
          <label>Mascota<select name="mascotaId">${mascotas.map((m) => `<option value="${m.id}" ${m.id === this.mascotaPreseleccionada ? 'selected' : ''}>${esc(m.nombre)} (${esc(m.especie)})</option>`).join('')}</select></label>
          <label>Servicio de interés<select name="servicio">
            <option value="">— Sin definir —</option>
            ${this.clinica.servicios.map((s) => `<option>${esc(s.nombre)}</option>`).join('')}
          </select></label>
          <div class="campos-2">
            <label>Fecha<input type="date" name="fecha" min="${fechaISO()}" value="${fechaISO(manana)}" required></label>
            <label>Hora<select name="hora" required></select></label>
          </div>
          <p class="disponibilidad" id="disponibilidad" aria-live="polite"></p>
          <label>Motivo de la consulta<textarea name="motivo" rows="3" required minlength="5" placeholder="Describe brevemente qué le pasa a tu mascota"></textarea></label>
          <button class="boton" type="submit">Solicitar cita</button>
        </form>
        <aside class="tarjeta nota">
          <h2>¿Cómo funciona?</h2>
          <ol>
            <li>Elige la mascota y una franja con cupo.</li>
            <li>La recepción confirma tu cita.</li>
            <li>Sigue el estado en «Mis citas».</li>
          </ol>
          <p class="tenue">Horario: lunes a sábado, 8:00 a. m. a 6:00 p. m. Cada franja tiene un cupo por veterinario.</p>
        </aside>
      </div>`;
  }

  #eventosSolicitar(raiz) {
    const form = raiz.querySelector('#form-cita');
    if (!form) return;
    const actualizarHoras = () => {
      const franjas = this.clinica.franjasDelDia(form.fecha.value).filter((f) => !f.pasada);
      const libres = franjas.filter((f) => f.cupos > 0);
      form.hora.innerHTML = franjas.length
        ? franjas.map((f) => `<option value="${f.hora}" ${f.cupos === 0 ? 'disabled' : ''}>${f.hora} ${f.cupos === 0 ? '(sin cupo)' : `(${f.cupos} ${f.cupos === 1 ? 'cupo' : 'cupos'})`}</option>`).join('')
        : '<option value="">Sin atención este día</option>';
      if (libres[0]) form.hora.value = libres[0].hora;
      raiz.querySelector('#disponibilidad').innerHTML = franjas.length
        ? `<span class="punto punto--ok"></span>${libres.length} de ${franjas.length} franjas con cupo disponible`
        : '<span class="punto punto--no"></span>La clínica no atiende los domingos.';
    };
    form.fecha.addEventListener('change', actualizarHoras);
    actualizarHoras();
    this.alEnviar(form, (datos) => {
      const motivo = datos.servicio ? `${datos.servicio}: ${datos.motivo}` : datos.motivo;
      this.clinica.solicitarCita(this.usuario, { mascotaId: datos.mascotaId, fechaHora: `${datos.fecha}T${datos.hora}`, motivo });
      this.mascotaPreseleccionada = null;
      this.irA('citas');
    }, 'Cita solicitada. La recepción la confirmará pronto.');
  }

  /* --------------------------- Mis citas -------------------------- */
  #citas() {
    const citas = this.clinica.citasDe(this.usuario).reverse();
    if (citas.length === 0) return vacio('No tienes citas registradas.');
    return `
      <div class="tarjeta tabla-contenedor">
        <table class="tabla">
          <thead><tr><th>Fecha y hora</th><th>Mascota</th><th>Motivo</th><th>Estado de la cita</th><th>Atención</th><th></th></tr></thead>
          <tbody>
            ${citas.map((c) => `
              <tr>
                <td>${fechaHora(c.fechaHora)}</td>
                <td>${esc(c.mascota.nombre)}</td>
                <td class="celda-texto">${esc(c.motivo)}</td>
                <td>${insignia(c.estado)}</td>
                <td>${c.orden ? resumenOrden(c.orden) : '<span class="tenue">—</span>'}</td>
                <td class="celda-acciones">${c.estaActiva ? `
                  <button class="boton boton--pequeno boton--secundario" data-reprogramar="${c.id}">Reprogramar</button>
                  <button class="boton boton--pequeno boton--peligro" data-cancelar="${c.id}">Cancelar</button>` : ''}</td>
              </tr>`).join('')}
          </tbody>
        </table>
      </div>`;
  }

  #eventosCitas(raiz) {
    raiz.querySelectorAll('[data-cancelar]').forEach((b) => b.addEventListener('click', () => {
      const cita = this.clinica.buscarCita(b.dataset.cancelar);
      this.ejecutar(() => cita.cancelar(), 'La cita fue cancelada.');
    }));
    raiz.querySelectorAll('[data-reprogramar]').forEach((b) => b.addEventListener('click', () => {
      dialogoReprogramar(this, this.clinica.buscarCita(b.dataset.reprogramar));
    }));
  }

  /* ----------------------- Historia clínica ----------------------- */
  #historia() {
    const mascotas = this.usuario.mascotas;
    if (mascotas.length === 0) return vacio('Registra una mascota para ver su historia clínica.');
    const actual = mascotas.find((m) => m.id === this.#mascotaHistoria) ?? mascotas[0];
    return `
      <div class="selector-mascota" role="group" aria-label="Seleccionar mascota">
        ${mascotas.map((m) => `<button type="button" class="chip" aria-pressed="${m === actual}" data-ver="${m.id}">${esc(m.nombre)}</button>`).join('')}
      </div>
      ${historiaClinica(actual)}`;
  }

  #eventosHistoria(raiz) {
    raiz.querySelectorAll('[data-ver]').forEach((b) => b.addEventListener('click', () => {
      this.#mascotaHistoria = Number(b.dataset.ver);
      this.app.refrescar();
    }));
  }
}

/** Diálogo compartido por cliente y recepción para reprogramar una cita. */
export function dialogoReprogramar(vista, cita) {
  const manana = new Date(); manana.setDate(manana.getDate() + 1);
  const dialogo = vista.abrirDialogo({
    titulo: `Reprogramar cita de ${cita.mascota.nombre}`,
    textoConfirmar: 'Reprogramar',
    mensajeExito: 'Cita reprogramada. Queda pendiente de confirmación.',
    cuerpo: `
      <p class="tenue">Fecha actual: ${fechaHora(cita.fechaHora)}</p>
      <div class="campos-2">
        <label>Nueva fecha<input type="date" name="fecha" min="${fechaISO()}" value="${fechaISO(manana)}" required></label>
        <label>Hora<select name="hora" required></select></label>
      </div>`,
    alConfirmar: (datos) => vista.clinica.reprogramarCita(cita, `${datos.fecha}T${datos.hora}`),
  });
  const form = dialogo.querySelector('form');
  const llenar = () => {
    const franjas = vista.clinica.franjasDelDia(form.fecha.value).filter((f) => !f.pasada);
    form.hora.innerHTML = franjas.length
      ? franjas.map((f) => `<option value="${f.hora}" ${f.cupos === 0 ? 'disabled' : ''}>${f.hora}${f.cupos === 0 ? ' (sin cupo)' : ''}</option>`).join('')
      : '<option value="">Sin atención este día</option>';
    const libre = franjas.find((f) => f.cupos > 0);
    if (libre) form.hora.value = libre.hora;
  };
  form.fecha.addEventListener('change', llenar);
  llenar();
}
