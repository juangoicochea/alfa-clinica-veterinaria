import { Vista } from './Vista.js';
import { esc } from './ui.js';

/**
 * Vista abstracta para los paneles por rol. Hereda de Vista y agrega
 * pestañas; cada subclase define las suyas en pestanas(). La pestaña
 * «Mi perfil» la heredan todos los roles.
 */
export class VistaPanel extends Vista {
  #pestanaActiva;

  constructor(app, pestanaInicial = null) {
    super(app);
    if (new.target === VistaPanel) throw new TypeError('VistaPanel es una clase abstracta.');
    this.#pestanaActiva = pestanaInicial;
  }

  get usuario() { return this.app.usuarioActual; }
  get titulo() { return `Panel de ${this.usuario.rol.toLowerCase()}`; }
  get subtitulo() { return ''; }

  /** Método abstracto: [{ id, titulo, contador?, contenido(), eventos?(raiz) }] */
  pestanas() {
    throw new Error(`${this.constructor.name} debe implementar pestanas().`);
  }

  irA(pestana) {
    this.#pestanaActiva = pestana;
    this.app.refrescar();
  }

  #todas() {
    return [...this.pestanas(), this.#pestanaPerfil()];
  }

  #actual() {
    const todas = this.#todas();
    return todas.find((p) => p.id === this.#pestanaActiva) ?? todas[0];
  }

  plantilla() {
    const actual = this.#actual();
    const nombre = this.usuario.nombre.split(' ')[0];
    return `
      <section class="panel">
        <header class="panel__cabecera">
          <p class="panel__rol">${esc(this.usuario.rol)}</p>
          <h1>Hola, ${esc(nombre)}</h1>
          ${this.subtitulo ? `<p class="panel__sub">${this.subtitulo}</p>` : ''}
        </header>
        <nav class="pestanas" role="tablist" aria-label="Secciones del panel">
          ${this.#todas().map((p) => `
            <button type="button" role="tab" class="pestana" data-pestana="${p.id}" aria-selected="${p === actual}">
              ${esc(p.titulo)}${p.contador ? `<span class="contador">${p.contador}</span>` : ''}
            </button>`).join('')}
        </nav>
        <div class="panel__contenido" role="tabpanel" data-contenido="${actual.id}">${actual.contenido()}</div>
      </section>`;
  }

  enlazarEventos(raiz) {
    raiz.querySelectorAll('[data-pestana]').forEach((boton) => {
      boton.addEventListener('click', () => this.irA(boton.dataset.pestana));
    });
    this.#actual().eventos?.(raiz);
  }

  /* Pestaña común: caso de uso actualizarDatos() de Usuario. */
  camposExtraPerfil() { return ''; }

  #pestanaPerfil() {
    const u = this.usuario;
    return {
      id: 'perfil',
      titulo: 'Mi perfil',
      contenido: () => `
        <div class="rejilla-2">
          <form class="tarjeta formulario" id="form-perfil">
            <h2>Actualizar mis datos</h2>
            <label>Nombre completo<input name="nombre" value="${esc(u.nombre)}" required minlength="3"></label>
            <label>Teléfono<input name="telefono" value="${esc(u.telefono)}" required minlength="7"></label>
            ${this.camposExtraPerfil()}
            <button class="boton" type="submit">Guardar cambios</button>
          </form>
          <div class="tarjeta">
            <h2>Datos de la cuenta</h2>
            <dl class="datos">
              <dt>Rol</dt><dd>${esc(u.rol)}</dd>
              <dt>Correo</dt><dd>${esc(u.correo)}</dd>
              <dt>Identificador</dt><dd>#${u.id}</dd>
            </dl>
          </div>
        </div>`,
      eventos: (raiz) => this.alEnviar(raiz.querySelector('#form-perfil'), (datos) => u.actualizarDatos(datos), 'Tus datos se actualizaron.'),
    };
  }
}
