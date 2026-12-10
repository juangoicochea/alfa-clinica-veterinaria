import { Vista } from './Vista.js';
import { ErrorDominio } from '../modelo/index.js';
import { CUENTAS_DEMO } from '../datos/datosIniciales.js';
import { esc } from './ui.js';

/** Casos de uso «Iniciar sesión» (todos los actores) y «Registrarse» (cliente). */
export class VistaAcceso extends Vista {
  get titulo() { return 'Ingresar'; }

  plantilla() {
    return `
      <section class="acceso">
        <form class="tarjeta formulario" id="form-ingreso">
          <h1>Ingresar</h1>
          <p class="tenue">Clientes y personal de la clínica usan la misma puerta de entrada.</p>
          <label>Correo electrónico<input type="email" name="correo" autocomplete="username" required></label>
          <label>Contraseña<input type="password" name="contrasena" autocomplete="current-password" required></label>
          <button class="boton" type="submit">Ingresar</button>
          <div class="demo">
            <p><strong>Cuentas de demostración</strong> (clic para completar):</p>
            <div class="demo__botones">
              ${CUENTAS_DEMO.map((c) => `<button type="button" class="chip" data-correo="${esc(c.correo)}" data-contrasena="${esc(c.contrasena)}">${esc(c.rol)}</button>`).join('')}
            </div>
          </div>
        </form>

        <form class="tarjeta formulario" id="form-registro">
          <h2>¿Primera vez? Crea tu cuenta</h2>
          <label>Nombre completo<input name="nombre" required minlength="3"></label>
          <div class="campos-2">
            <label>Teléfono<input name="telefono" inputmode="tel" required minlength="7"></label>
            <label>Correo electrónico<input type="email" name="correo" required></label>
          </div>
          <label>Dirección<input name="direccion" required minlength="5" placeholder="Ej.: Cra. 66 # 9-35, El Limonar"></label>
          <label>Contraseña<input type="password" name="contrasena" required minlength="6" autocomplete="new-password"></label>
          <button class="boton boton--secundario" type="submit">Registrarme</button>
        </form>
      </section>`;
  }

  enlazarEventos(raiz) {
    const ingreso = raiz.querySelector('#form-ingreso');
    raiz.querySelectorAll('[data-correo]').forEach((b) => b.addEventListener('click', () => {
      ingreso.correo.value = b.dataset.correo;
      ingreso.contrasena.value = b.dataset.contrasena;
      ingreso.contrasena.focus();
    }));

    ingreso.addEventListener('submit', (e) => {
      e.preventDefault();
      const usuario = this.clinica.autenticar(ingreso.correo.value, ingreso.contrasena.value);
      if (!usuario) return this.app.notificar('Correo o contraseña incorrectos.', 'error');
      this.app.iniciarSesion(usuario);
    });

    const registro = raiz.querySelector('#form-registro');
    registro.addEventListener('submit', (e) => {
      e.preventDefault();
      try {
        const cliente = this.clinica.registrarCliente(Object.fromEntries(new FormData(registro)));
        this.app.guardar();
        this.app.notificar('Cuenta creada. Ahora registra a tu mascota.', 'exito');
        this.app.iniciarSesion(cliente, 'mascotas');
      } catch (error) {
        this.app.notificar(error.message, 'error');
        if (!(error instanceof ErrorDominio)) console.error(error);
      }
    });
  }
}
