import { VistaPanel } from './VistaPanel.js';
import { FabricaServicios, Recepcionista, Veterinario, Administrador, Cirugia, Hospitalizacion, Estetica } from '../modelo/index.js';
import { esc, insignia, moneda, vacio } from './ui.js';

const ROLES_PERSONAL = { Recepcionista, Veterinario, Administrador };

/** Panel del actor Administrador. */
export class VistaAdministrador extends VistaPanel {
  get subtitulo() { return 'Gestiona el catálogo de servicios, los usuarios y los reportes de la clínica.'; }

  pestanas() {
    return [
      { id: 'servicios', titulo: 'Servicios', contenido: () => this.#servicios(), eventos: (r) => this.#eventosServicios(r) },
      { id: 'usuarios', titulo: 'Usuarios', contenido: () => this.#usuarios(), eventos: (r) => this.#eventosUsuarios(r) },
      { id: 'reportes', titulo: 'Reportes', contenido: () => this.#reportes(), eventos: (r) => this.#eventosReportes(r) },
    ];
  }

  /* ------------------------ Gestionar servicios ------------------------ */
  #servicios() {
    const opciones = (lista) => lista.map((o) => `<option>${o}</option>`).join('');
    return `
      <div class="rejilla-panel">
        <div class="tarjeta tabla-contenedor">
          <table class="tabla">
            <thead><tr><th>Tipo</th><th>Servicio</th><th>Parámetros</th><th class="num">Precio base</th><th class="num">Costo calculado</th><th></th></tr></thead>
            <tbody>
              ${this.clinica.servicios.map((s) => `
                <tr><td><span class="servicio__tipo">${esc(s.tipo)}</span></td><td>${esc(s.nombre)}</td>
                <td class="tenue">${esc(s.detalle())}</td><td class="num">${moneda(s.precioBase)}</td>
                <td class="num"><strong>${moneda(s.calcularCosto())}</strong></td>
                <td><button class="boton boton--pequeno boton--peligro" data-retirar-servicio="${s.id}">Retirar</button></td></tr>`).join('')}
            </tbody>
          </table>
        </div>
        <form class="tarjeta formulario" id="form-servicio">
          <h2>Agregar servicio</h2>
          <label>Tipo<select name="tipo">${opciones(FabricaServicios.tipos())}</select></label>
          <label>Nombre<input name="nombre" required minlength="3"></label>
          <label>Descripción<textarea name="descripcion" rows="2" required minlength="5"></textarea></label>
          <label>Precio base (COP)<input type="number" name="precioBase" min="1000" step="1000" required></label>
          <div data-solo="Consulta"><label class="en-linea"><input type="checkbox" name="esUrgencia"> Es de urgencias (+50 %)</label></div>
          <div data-solo="Cirugía" hidden><label>Anestesia<select name="tipoAnestesia">${opciones(Object.keys(Cirugia.RECARGO_ANESTESIA))}</select></label></div>
          <div data-solo="Hospitalización" hidden class="campos-2">
            <label>Días por defecto<input type="number" name="dias" min="1" value="1"></label>
            <label>Modalidad<select name="modalidad">${opciones(Object.keys(Hospitalizacion.FACTOR_MODALIDAD))}</select></label>
          </div>
          <div data-solo="Estética" hidden><label>Tipo de corte<select name="tipoCorte">${opciones(Object.keys(Estetica.RECARGO_CORTE))}</select></label></div>
          <button class="boton" type="submit">Agregar al catálogo</button>
        </form>
      </div>`;
  }

  #eventosServicios(raiz) {
    const form = raiz.querySelector('#form-servicio');
    const mostrarCampos = () => form.querySelectorAll('[data-solo]').forEach((d) => { d.hidden = d.dataset.solo !== form.tipo.value; });
    form.tipo.addEventListener('change', mostrarCampos);
    mostrarCampos();
    this.alEnviar(form, (datos) => {
      const servicio = FabricaServicios.crear(datos.tipo, { ...datos, esUrgencia: datos.esUrgencia === 'on' });
      this.usuario.gestionarServicio(this.clinica, servicio, 'agregar');
    }, 'Servicio agregado al catálogo.');
    raiz.querySelectorAll('[data-retirar-servicio]').forEach((b) => b.addEventListener('click', () => {
      const servicio = this.clinica.buscarServicio(b.dataset.retirarServicio);
      this.ejecutar(() => this.usuario.gestionarServicio(this.clinica, servicio, 'retirar'), `«${servicio.nombre}» se retiró del catálogo.`);
    }));
  }

  /* ------------------------ Gestionar usuarios ------------------------- */
  #usuarios() {
    return `
      <div class="rejilla-panel">
        <div class="tarjeta tabla-contenedor">
          <table class="tabla">
            <thead><tr><th>Rol</th><th>Nombre</th><th>Correo</th><th>Teléfono</th><th></th></tr></thead>
            <tbody>
              ${this.clinica.usuarios.map((u) => `
                <tr><td>${insignia(u.rol)}</td><td>${esc(u.nombre)}${u instanceof Veterinario ? `<br><small class="tenue">${esc(u.especialidad)}</small>` : ''}</td>
                <td>${esc(u.correo)}</td><td>${esc(u.telefono)}</td>
                <td>${u === this.usuario ? '<small class="tenue">(tú)</small>' : `<button class="boton boton--pequeno boton--peligro" data-retirar-usuario="${u.id}">Eliminar</button>`}</td></tr>`).join('')}
            </tbody>
          </table>
        </div>
        <form class="tarjeta formulario" id="form-usuario">
          <h2>Agregar personal</h2>
          <label>Rol<select name="rol">${Object.keys(ROLES_PERSONAL).map((r) => `<option>${r}</option>`).join('')}</select></label>
          <label>Nombre completo<input name="nombre" required minlength="3"></label>
          <div class="campos-2">
            <label>Correo<input type="email" name="correo" required></label>
            <label>Teléfono<input name="telefono" required minlength="7"></label>
          </div>
          <label>Contraseña inicial<input type="password" name="contrasena" required minlength="6" autocomplete="new-password"></label>
          <div data-solo="Veterinario" hidden class="campos-2">
            <label>Tarjeta profesional<input name="tarjetaProfesional" placeholder="MV-00000"></label>
            <label>Especialidad<input name="especialidad" placeholder="Medicina general"></label>
          </div>
          <button class="boton" type="submit">Crear usuario</button>
        </form>
      </div>`;
  }

  #eventosUsuarios(raiz) {
    const form = raiz.querySelector('#form-usuario');
    const mostrar = () => form.querySelectorAll('[data-solo]').forEach((d) => { d.hidden = d.dataset.solo !== form.rol.value; });
    form.rol.addEventListener('change', mostrar);
    mostrar();
    this.alEnviar(form, (datos) => {
      const Clase = ROLES_PERSONAL[datos.rol];
      this.usuario.gestionarUsuario(this.clinica, new Clase(datos), 'agregar');
    }, 'Usuario creado.');
    raiz.querySelectorAll('[data-retirar-usuario]').forEach((b) => b.addEventListener('click', () => {
      const usuario = this.clinica.buscarUsuario(b.dataset.retirarUsuario);
      this.ejecutar(() => this.usuario.gestionarUsuario(this.clinica, usuario, 'retirar'), `${usuario.nombre} fue eliminado.`);
    }));
  }

  /* ----------------------------- Reportes ------------------------------ */
  #reportes() {
    const e = this.clinica.estadisticas();
    const maximo = Math.max(1, ...Object.values(e.citasPorEstado));
    return `
      <div class="indicadores">
        <div class="tarjeta indicador"><span>Clientes</span><strong>${e.totalClientes}</strong></div>
        <div class="tarjeta indicador"><span>Mascotas</span><strong>${e.totalMascotas}</strong></div>
        <div class="tarjeta indicador"><span>Órdenes en curso</span><strong>${e.totalOrdenes - e.ordenesPorEstado.Finalizada}</strong></div>
        <div class="tarjeta indicador"><span>Ingresos finalizados</span><strong>${moneda(e.ingresosFinalizados)}</strong></div>
      </div>
      <div class="rejilla-2">
        <section class="tarjeta">
          <h2>Citas por estado</h2>
          <ul class="barras">
            ${Object.entries(e.citasPorEstado).map(([estado, n]) => `
              <li><span>${esc(estado)}</span><span class="progreso"><span style="width:${(n / maximo) * 100}%"></span></span><strong>${n}</strong></li>`).join('')}
          </ul>
          <h2>Servicios más solicitados</h2>
          ${e.serviciosMasSolicitados.length ? `<ol class="ranking">${e.serviciosMasSolicitados.map((s) => `<li>${esc(s.nombre)} <span class="tenue">(${s.cantidad})</span></li>`).join('')}</ol>` : vacio('Sin datos.')}
        </section>
        <section class="tarjeta">
          <header class="seccion-cabecera"><h2>Reporte de gestión</h2>
            <button class="boton boton--pequeno" id="descargar-reporte">Descargar .txt</button></header>
          <pre class="reporte">${esc(this.usuario.generarReporte(this.clinica))}</pre>
        </section>
      </div>`;
  }

  #eventosReportes(raiz) {
    raiz.querySelector('#descargar-reporte')?.addEventListener('click', () => {
      const blob = new Blob([this.usuario.generarReporte(this.clinica)], { type: 'text/plain;charset=utf-8' });
      const enlace = Object.assign(document.createElement('a'), { href: URL.createObjectURL(blob), download: 'reporte-alfa-clinica-veterinaria.txt' });
      enlace.click();
      URL.revokeObjectURL(enlace.href);
    });
  }
}
