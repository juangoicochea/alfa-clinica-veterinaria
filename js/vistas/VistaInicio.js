import { Vista } from './Vista.js';
import { esc, moneda } from './ui.js';

/**
 * Página pública. Reingeniería: el catálogo deja de enviar al usuario a
 * WhatsApp («Escríbenos») y lo lleva a agendar la cita dentro del sistema.
 */
export class VistaInicio extends Vista {
  get titulo() { return 'Servicios'; }

  plantilla() {
    const tipos = [...new Set(this.clinica.servicios.map((s) => s.tipo))];
    const usuario = this.app.usuarioActual;
    const destino = usuario?.rol === 'Cliente' ? '#/panel/cita' : usuario ? '#/panel' : '#/acceso';
    return `
      <section class="portada">
        <div class="portada__texto">
          <p class="etiqueta">Santiago de Cali · Servicio 24 horas</p>
          <h1>La salud de tu mascota, organizada en un solo lugar</h1>
          <p>Agenda citas en línea, consulta su estado en tiempo real y revisa la historia clínica de tus mascotas sin depender de llamadas ni mensajes.</p>
          <div class="acciones">
            <a class="boton boton--grande" href="${destino}">Agendar una cita</a>
            <a class="boton boton--secundario boton--grande" href="#catalogo">Ver servicios</a>
          </div>
        </div>
        <figure class="portada__foto">
          <img src="assets/img/rayos-x.jpg" alt="Veterinario de Alfa con un gato en la sala de rayos X" width="1200" height="800">
          <figcaption><strong>Rayos X digital</strong> Diagnóstico por imagen en la misma clínica</figcaption>
        </figure>
      </section>

      <ol class="pasos">
        <li><strong>Regístrate</strong><span>Crea tu cuenta y registra a tus mascotas.</span></li>
        <li><strong>Solicita la cita</strong><span>Elige el día y la franja con cupo disponible.</span></li>
        <li><strong>Sigue la atención</strong><span>Consulta el estado y la historia clínica cuando quieras.</span></li>
      </ol>

      <section class="instalaciones" aria-labelledby="titulo-instalaciones">
        <header class="seccion-cabecera"><h2 id="titulo-instalaciones">Nuestras instalaciones</h2></header>
        <div class="rejilla-instalaciones">
          <figure class="tarjeta instalacion">
            <img src="assets/img/quirofano.jpg" alt="Equipo de cirugía de Alfa durante un procedimiento" width="900" height="600" loading="lazy">
            <figcaption><strong>Quirófano</strong><span>Cirugías con monitoreo de anestesia e instrumental esterilizado.</span></figcaption>
          </figure>
          <figure class="tarjeta instalacion">
            <img src="assets/img/laboratorio.jpg" alt="Análisis de una muestra en el laboratorio de la clínica" width="900" height="600" loading="lazy">
            <figcaption><strong>Laboratorio clínico</strong><span>Análisis de muestras para apoyar un diagnóstico más rápido.</span></figcaption>
          </figure>
          <figure class="tarjeta instalacion">
            <img src="assets/img/consulta.jpg" alt="Veterinaria revisando la boca de un perro pequeño" width="564" height="474" loading="lazy">
            <figcaption><strong>Consulta médica</strong><span>Valoración completa y control de cada paciente.</span></figcaption>
          </figure>
        </div>
      </section>

      <section id="catalogo" class="catalogo">
        <header class="seccion-cabecera">
          <h2>Catálogo de servicios</h2>
          <div class="filtros" role="group" aria-label="Filtrar por tipo">
            <button type="button" class="chip" aria-pressed="true" data-filtro="">Todos</button>
            ${tipos.map((t) => `<button type="button" class="chip" aria-pressed="false" data-filtro="${esc(t)}">${esc(t)}</button>`).join('')}
          </div>
        </header>
        <div class="rejilla-servicios">
          ${this.clinica.servicios.map((s) => `
            <article class="tarjeta servicio" data-tipo="${esc(s.tipo)}">
              <span class="servicio__tipo">${esc(s.tipo)}</span>
              <h3>${esc(s.nombre)}</h3>
              <p>${esc(s.descripcion)}</p>
              <footer>
                <span><small class="tenue">Desde</small><br><strong>${moneda(s.calcularCosto())}</strong></span>
                <a class="boton boton--pequeno" href="${destino}">Agendar</a>
              </footer>
            </article>`).join('')}
        </div>
      </section>`;
  }

  enlazarEventos(raiz) {
    const chips = raiz.querySelectorAll('[data-filtro]');
    chips.forEach((chip) => chip.addEventListener('click', () => {
      chips.forEach((c) => c.setAttribute('aria-pressed', String(c === chip)));
      raiz.querySelectorAll('.servicio').forEach((tarjeta) => {
        tarjeta.hidden = Boolean(chip.dataset.filtro) && tarjeta.dataset.tipo !== chip.dataset.filtro;
      });
    }));
    raiz.querySelector('a[href="#catalogo"]')?.addEventListener('click', (e) => {
      e.preventDefault();
      raiz.querySelector('#catalogo').scrollIntoView({ behavior: 'smooth' });
    });
  }
}
