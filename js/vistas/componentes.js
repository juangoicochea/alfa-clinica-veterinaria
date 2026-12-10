// Fragmentos de interfaz reutilizados por varias vistas.
import { esc, fechaCorta, insignia, moneda, vacio } from './ui.js';

export function avatarMascota(mascota) {
  return `<span class="avatar avatar--${esc(mascota.especie.toLowerCase())}" aria-hidden="true">${esc(mascota.nombre[0])}</span>`;
}

export function tarjetaMascota(mascota, acciones = '') {
  return `
    <article class="tarjeta mascota">
      <div class="mascota__cabecera">${avatarMascota(mascota)}
        <div><h3>${esc(mascota.nombre)}</h3><p class="tenue">${esc(mascota.especie)} · ${esc(mascota.raza)}</p></div>
      </div>
      <dl class="datos datos--fila">
        <div><dt>Edad</dt><dd>${esc(mascota.edadTexto())}</dd></div>
        <div><dt>Peso</dt><dd>${mascota.pesoKg} kg</dd></div>
        <div><dt>Registros</dt><dd>${mascota.historiaClinica.totalRegistros}</dd></div>
      </dl>
      ${acciones}
    </article>`;
}

/** Caso de uso «Consultar historia clínica». */
export function historiaClinica(mascota, dueno) {
  const registros = mascota.historiaClinica.consultarRegistros();
  return `
    <section class="historia">
      <header class="tarjeta historia__cabecera">
        ${avatarMascota(mascota)}
        <div>
          <h2>${esc(mascota.nombre)} <span class="tenue">· Historia clínica #${mascota.historiaClinica.id}</span></h2>
          <p class="tenue">${esc(mascota.especie)} ${esc(mascota.raza)} · ${esc(mascota.edadTexto())} · ${mascota.pesoKg} kg
            ${dueno ? ` · Propietario: ${esc(dueno.nombre)} (${esc(dueno.telefono)})` : ''}</p>
          <p class="tenue">Abierta el ${fechaCorta(mascota.historiaClinica.fechaApertura)}</p>
        </div>
      </header>
      ${registros.length === 0 ? vacio('Aún no hay registros clínicos para esta mascota.') : `
      <ol class="linea-tiempo">
        ${registros.map((r) => `
          <li class="linea-tiempo__item">
            <time>${fechaCorta(r.fecha)}</time>
            <div class="tarjeta">
              <p class="linea-tiempo__vet">Dr(a). ${esc(r.veterinario.nombre)} · ${esc(r.veterinario.especialidad)} · ${r.pesoKg} kg</p>
              <p><strong>Diagnóstico:</strong> ${esc(r.diagnostico)}</p>
              <p><strong>Tratamiento:</strong> ${esc(r.tratamiento)}</p>
            </div>
          </li>`).join('')}
      </ol>`}
    </section>`;
}

/** Lista de servicios de una orden con el costo que calcula cada subclase. */
export function serviciosOrden(orden) {
  return `
    <ul class="lista-servicios">
      ${orden.servicios.map((s) => `
        <li><span>${esc(s.nombre)} <small class="tenue">${esc(s.detalle())}</small></span><span>${moneda(s.calcularCosto())}</span></li>`).join('')}
      <li class="lista-servicios__total"><span>Total</span><span>${moneda(orden.calcularTotal())}</span></li>
    </ul>`;
}

export function resumenOrden(orden) {
  return `${insignia(orden.estado)} <small class="tenue">Orden #${orden.id} · ${moneda(orden.calcularTotal())}</small>`;
}

