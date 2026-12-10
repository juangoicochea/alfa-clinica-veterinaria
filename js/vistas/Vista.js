import { ErrorDominio } from '../modelo/index.js';
import { esc } from './ui.js';

/**
 * Clase abstracta Vista. Aplica el patrón «método plantilla»: montar() define
 * los pasos fijos y cada subclase implementa plantilla() y enlazarEventos().
 */
export class Vista {
  #app;

  constructor(app) {
    if (new.target === Vista) throw new TypeError('Vista es una clase abstracta.');
    this.#app = app;
  }

  get app() { return this.#app; }
  get clinica() { return this.#app.clinica; }
  get titulo() { return 'Inicio'; }

  /** Devuelve el HTML de la vista (método abstracto). */
  plantilla() {
    throw new Error(`${this.constructor.name} debe implementar plantilla().`);
  }

  /** Conecta los eventos de la vista (se sobrescribe cuando hace falta). */
  enlazarEventos(_raiz) {}

  montar(raiz) {
    raiz.innerHTML = this.plantilla();
    document.title = `${this.titulo} · Alfa Clínica Veterinaria`;
    this.enlazarEventos(raiz);
  }

  /** Ejecuta una acción del dominio, guarda, refresca y muestra el resultado. */
  ejecutar(accion, mensajeExito) {
    try {
      accion();
      this.app.guardar();
      if (mensajeExito) this.app.notificar(mensajeExito, 'exito');
      this.app.refrescar();
      return true;
    } catch (error) {
      this.app.notificar(error.message, 'error');
      if (!(error instanceof ErrorDominio)) console.error(error);
      return false;
    }
  }

  /** Atiende el envío de un formulario y entrega sus datos como objeto. */
  alEnviar(formulario, manejador, mensajeExito) {
    formulario?.addEventListener('submit', (evento) => {
      evento.preventDefault();
      const datos = Object.fromEntries(new FormData(formulario));
      this.ejecutar(() => manejador(datos, formulario), mensajeExito);
    });
  }

  /** Diálogo modal reutilizable (elemento <dialog> nativo). */
  abrirDialogo({ titulo, cuerpo, textoConfirmar = 'Guardar', alConfirmar, mensajeExito }) {
    const dialogo = document.createElement('dialog');
    dialogo.className = 'dialogo';
    dialogo.innerHTML = `
      <form method="dialog" class="formulario">
        <header class="dialogo__cabecera"><h2>${esc(titulo)}</h2>
          <button type="button" class="boton-icono" data-cerrar aria-label="Cerrar">×</button></header>
        ${cuerpo}
        <p class="dialogo__error" role="alert" hidden></p>
        <footer class="dialogo__acciones">
          <button type="button" class="boton boton--secundario" data-cerrar>Cancelar</button>
          <button type="submit" class="boton">${esc(textoConfirmar)}</button>
        </footer>
      </form>`;
    document.body.append(dialogo);
    const formulario = dialogo.querySelector('form');
    const error = dialogo.querySelector('.dialogo__error');
    dialogo.querySelectorAll('[data-cerrar]').forEach((b) => b.addEventListener('click', () => dialogo.close()));
    dialogo.addEventListener('close', () => dialogo.remove());
    formulario.addEventListener('submit', (evento) => {
      evento.preventDefault();
      try {
        alConfirmar(Object.fromEntries(new FormData(formulario)));
        dialogo.close();
        this.app.guardar();
        if (mensajeExito) this.app.notificar(mensajeExito, 'exito');
        this.app.refrescar();
      } catch (e) {
        error.textContent = e.message;
        error.hidden = false;
        if (!(e instanceof ErrorDominio)) console.error(e);
      }
    });
    dialogo.showModal();
    return dialogo;
  }
}
