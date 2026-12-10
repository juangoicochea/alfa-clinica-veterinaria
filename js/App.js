import { RepositorioLocal } from './datos/RepositorioLocal.js';
import { crearClinicaDemo } from './datos/datosIniciales.js';
import { VistaInicio } from './vistas/VistaInicio.js';
import { VistaAcceso } from './vistas/VistaAcceso.js';
import { VistaCliente } from './vistas/VistaCliente.js';
import { VistaRecepcion } from './vistas/VistaRecepcion.js';
import { VistaVeterinario } from './vistas/VistaVeterinario.js';
import { VistaAdministrador } from './vistas/VistaAdministrador.js';
import { esc, iniciales, ICONO_PATA } from './vistas/ui.js';

/** Cada rol abre su propio panel (subclase de VistaPanel). */
const PANEL_POR_ROL = {
  Cliente: VistaCliente,
  Recepcionista: VistaRecepcion,
  Veterinario: VistaVeterinario,
  Administrador: VistaAdministrador,
};

const CLAVE_SESION = 'alfa-clinica-veterinaria:sesion';

/**
 * Controlador de la aplicación: conecta el modelo (Clinica) con las vistas,
 * maneja la sesión y la navegación por rutas (#/inicio, #/acceso, #/panel/...).
 */
export class App {
  #clinica;
  #repositorio;
  #usuarioActual = null;
  #vistaActual = null;
  #raiz;
  #navegacion;
  #avisos;

  constructor({ raiz, navegacion, avisos, repositorio = new RepositorioLocal() }) {
    this.#raiz = raiz;
    this.#navegacion = navegacion;
    this.#avisos = avisos;
    this.#repositorio = repositorio;
  }

  get clinica() { return this.#clinica; }
  get usuarioActual() { return this.#usuarioActual; }

  iniciar() {
    this.#clinica = this.#repositorio.cargar() ?? crearClinicaDemo();
    this.guardar();
    const idSesion = this.#leerSesion();
    this.#usuarioActual = idSesion ? this.#clinica.buscarUsuario(idSesion) : null;
    window.addEventListener('hashchange', () => this.#enrutar());
    this.#enrutar();
  }

  /* ------------------------------ Sesión ------------------------------ */
  iniciarSesion(usuario, pestana = '') {
    this.#usuarioActual = usuario;
    try { sessionStorage.setItem(CLAVE_SESION, String(usuario.id)); } catch { /* sin almacenamiento */ }
    this.notificar(`Bienvenido(a), ${usuario.nombre}.`, 'exito');
    this.navegar(`#/panel${pestana ? `/${pestana}` : ''}`);
  }

  cerrarSesion() {
    this.#usuarioActual = null;
    try { sessionStorage.removeItem(CLAVE_SESION); } catch { /* sin almacenamiento */ }
    this.navegar('#/inicio');
  }

  #leerSesion() {
    try { return sessionStorage.getItem(CLAVE_SESION); } catch { return null; }
  }

  /* ---------------------------- Navegación ---------------------------- */
  navegar(ruta) {
    if (location.hash === ruta) this.#enrutar();
    else location.hash = ruta;
  }

  #enrutar() {
    const [, seccion = 'inicio', pestana = null] = location.hash.split('/');
    if (seccion === 'panel') {
      if (!this.#usuarioActual) return this.navegar('#/acceso');
      const Panel = PANEL_POR_ROL[this.#usuarioActual.rol];
      this.#vistaActual = new Panel(this, pestana);
    } else if (seccion === 'acceso') {
      if (this.#usuarioActual) return this.navegar('#/panel');
      this.#vistaActual = new VistaAcceso(this);
    } else {
      this.#vistaActual = new VistaInicio(this);
    }
    this.refrescar();
    window.scrollTo({ top: 0 });
  }

  /** Vuelve a dibujar la vista actual con los datos actualizados. */
  refrescar() {
    this.#vistaActual.montar(this.#raiz);
    this.#dibujarNavegacion();
  }

  #dibujarNavegacion() {
    const u = this.#usuarioActual;
    const seccion = location.hash.split('/')[1] ?? 'inicio';
    this.#navegacion.innerHTML = u
      ? `<a href="#/inicio" class="nav__enlace" ${seccion === 'inicio' ? 'aria-current="page"' : ''}>Servicios</a>
         <a href="#/panel" class="nav__enlace" ${seccion === 'panel' ? 'aria-current="page"' : ''}>Mi panel</a>
         <span class="nav__usuario" title="${esc(u.correo)}"><span class="avatar avatar--usuario">${esc(iniciales(u.nombre))}</span>
           <span><strong>${esc(u.nombre)}</strong><small>${esc(u.rol)}</small></span></span>
         <button type="button" class="boton boton--pequeno boton--secundario" id="cerrar-sesion">Salir</button>`
      : `<a href="#/inicio" class="nav__enlace" ${seccion === 'inicio' ? 'aria-current="page"' : ''}>Servicios</a>
         <a href="#/acceso" class="boton boton--pequeno">Ingresar</a>`;
    this.#navegacion.querySelector('#cerrar-sesion')?.addEventListener('click', () => this.cerrarSesion());
  }

  /* ------------------------ Persistencia y avisos ------------------------ */
  guardar() {
    this.#repositorio.guardar(this.#clinica);
  }

  restablecerDemo() {
    this.#repositorio.limpiar();
    this.#clinica = crearClinicaDemo();
    this.guardar();
    this.cerrarSesion();
    this.notificar('Se restablecieron los datos de demostración.', 'exito');
  }

  notificar(mensaje, tipo = 'info') {
    const aviso = document.createElement('div');
    aviso.className = `aviso aviso--${tipo}`;
    aviso.setAttribute('role', tipo === 'error' ? 'alert' : 'status');
    aviso.textContent = mensaje;
    this.#avisos.append(aviso);
    setTimeout(() => aviso.classList.add('aviso--saliendo'), 3800);
    setTimeout(() => aviso.remove(), 4200);
  }

  static get iconoMarca() { return ICONO_PATA; }
}
