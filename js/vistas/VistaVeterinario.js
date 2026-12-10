import { VistaPanel } from './VistaPanel.js';
import { tarjetaMascota, historiaClinica, serviciosOrden } from './componentes.js';
import { esc, fechaHora, insignia, vacio } from './ui.js';

/** Panel del actor Médico veterinario. */
export class VistaVeterinario extends VistaPanel {
  #mascotaHistoria = null;

  get subtitulo() {
    return `${esc(this.usuario.especialidad)} · Tarjeta profesional ${esc(this.usuario.tarjetaProfesional)}`;
  }

  camposExtraPerfil() {
    return `<label>Especialidad<input name="especialidad" value="${esc(this.usuario.especialidad)}" required minlength="3"></label>`;
  }

  pestanas() {
    const activas = this.clinica.ordenesDe(this.usuario).filter((o) => !o.estaFinalizada).length;
    return [
      { id: 'asignadas', titulo: 'Atenciones asignadas', contador: activas, contenido: () => this.#asignadas(), eventos: (r) => this.#eventosAsignadas(r) },
      { id: 'historia', titulo: 'Historias clínicas', contenido: () => this.#historia(), eventos: (r) => this.#eventosHistoria(r) },
    ];
  }

  /* --------------------- Atenciones asignadas ---------------------- */
  #asignadas() {
    const ordenes = this.clinica.ordenesDe(this.usuario);
    const activas = ordenes.filter((o) => !o.estaFinalizada);
    const finalizadas = ordenes.filter((o) => o.estaFinalizada);
    return `
      <h2 class="titulo-seccion">En curso (${activas.length})</h2>
      ${activas.length ? `<div class="rejilla-ordenes">${activas.map((o) => this.#tarjetaOrden(o)).join('')}</div>` : vacio('No tienes atenciones pendientes.')}
      <h2 class="titulo-seccion">Finalizadas (${finalizadas.length})</h2>
      ${finalizadas.length ? `<div class="tarjeta tabla-contenedor"><table class="tabla">
        <thead><tr><th>Orden</th><th>Ingreso</th><th>Mascota</th><th>Motivo</th><th>Estado</th><th></th></tr></thead>
        <tbody>${finalizadas.map((o) => `
          <tr><td>#${o.id}</td><td>${fechaHora(o.fechaIngreso)}</td><td>${esc(o.mascota.nombre)}</td>
          <td class="celda-texto">${esc(o.cita.motivo)}</td><td>${insignia(o.estado)}</td>
          <td><button class="boton boton--pequeno boton--secundario" data-historia="${o.mascota.id}">Historia</button></td></tr>`).join('')}
        </tbody></table></div>` : vacio('Sin atenciones finalizadas.')}`;
  }

  #tarjetaOrden(o) {
    const dueno = o.cliente;
    const transiciones = o.transicionesDisponibles();
    return `
      <article class="tarjeta orden">
        <header class="orden__cabecera">
          <div><h3>Orden #${o.id}</h3><p class="tenue">Ingreso ${fechaHora(o.fechaIngreso)}</p></div>
          ${insignia(o.estado)}
        </header>
        ${tarjetaMascota(o.mascota)}
        <p><strong>Motivo:</strong> ${esc(o.cita.motivo)}</p>
        <p class="tenue">Propietario: ${esc(dueno.nombre)} · ${esc(dueno.telefono)}</p>
        ${o.observaciones ? `<p class="observaciones">${esc(o.observaciones).replace(/\n/g, '<br>')}</p>` : ''}
        ${serviciosOrden(o)}
        <div class="acciones">
          <button class="boton boton--pequeno" data-diagnostico="${o.id}">Registrar diagnóstico</button>
          ${transiciones.map((e) => `<button class="boton boton--pequeno boton--secundario" data-estado="${esc(e)}" data-orden="${o.id}">Pasar a «${esc(e)}»</button>`).join('')}
          <button class="boton boton--pequeno boton--fantasma" data-historia="${o.mascota.id}">Ver historia</button>
        </div>
      </article>`;
  }

  #eventosAsignadas(raiz) {
    raiz.querySelectorAll('[data-estado]').forEach((b) => b.addEventListener('click', () => {
      const orden = this.clinica.buscarOrden(b.dataset.orden);
      this.ejecutar(() => this.usuario.actualizarEstado(orden, b.dataset.estado), `Orden #${orden.id}: ${b.dataset.estado}.`);
    }));
    raiz.querySelectorAll('[data-diagnostico]').forEach((b) => b.addEventListener('click', () => {
      const orden = this.clinica.buscarOrden(b.dataset.diagnostico);
      this.abrirDialogo({
        titulo: `Diagnóstico de ${orden.mascota.nombre}`,
        textoConfirmar: 'Guardar en la historia clínica',
        mensajeExito: 'Registro clínico guardado.',
        cuerpo: `
          <label>Diagnóstico<textarea name="diagnostico" rows="3" required minlength="5"></textarea></label>
          <label>Tratamiento<textarea name="tratamiento" rows="3" required minlength="5"></textarea></label>
          <label>Peso actual (kg)<input type="number" name="pesoKg" min="0.1" step="0.1" value="${orden.mascota.pesoKg}" required></label>`,
        alConfirmar: (datos) => this.usuario.registrarDiagnostico(orden, datos),
      });
    }));
    raiz.querySelectorAll('[data-historia]').forEach((b) => b.addEventListener('click', () => {
      this.#mascotaHistoria = Number(b.dataset.historia);
      this.irA('historia');
    }));
  }

  /* ----------------------- Historias clínicas ----------------------- */
  #historia() {
    const mascotas = this.clinica.mascotas;
    if (mascotas.length === 0) return vacio('No hay mascotas registradas.');
    const actual = mascotas.find((m) => m.id === this.#mascotaHistoria) ?? mascotas[0];
    return `
      <label class="en-linea buscador">Mascota
        <select id="mascota-historia">
          ${mascotas.map((m) => `<option value="${m.id}" ${m === actual ? 'selected' : ''}>${esc(m.nombre)} — ${esc(m.especie)} (${esc(this.clinica.duenoDe(m)?.nombre ?? 'sin propietario')})</option>`).join('')}
        </select></label>
      ${historiaClinica(actual, this.clinica.duenoDe(actual))}`;
  }

  #eventosHistoria(raiz) {
    raiz.querySelector('#mascota-historia')?.addEventListener('change', (e) => {
      this.#mascotaHistoria = Number(e.target.value);
      this.app.refrescar();
    });
  }
}
