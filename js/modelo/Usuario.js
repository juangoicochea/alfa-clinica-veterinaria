import { GeneradorId } from './GeneradorId.js';
import { texto, correo as validarCorreo } from './validaciones.js';

/**
 * Clase abstracta Usuario (diagrama de clases).
 * Reúne los datos comunes de Cliente, Recepcionista, Veterinario y Administrador.
 * Encapsulamiento: todos los atributos son privados (#) y solo se leen con getters;
 * la contraseña ni siquiera tiene getter.
 */
export class Usuario {
  #id;
  #nombre;
  #correo;
  #telefono;
  #contrasena;

  constructor({ id, nombre, correo, telefono, contrasena }) {
    if (new.target === Usuario) {
      throw new TypeError('Usuario es una clase abstracta: instancie una de sus subclases.');
    }
    this.#id = id ? GeneradorId.registrar('Usuario', id) : GeneradorId.siguiente('Usuario');
    this.#nombre = texto(nombre, 'nombre', { min: 3, max: 80 });
    this.#correo = validarCorreo(correo);
    this.#telefono = texto(telefono, 'teléfono', { min: 7, max: 20 });
    this.#contrasena = texto(contrasena, 'contraseña', { min: 6, max: 60 });
  }

  get id() { return this.#id; }
  get nombre() { return this.#nombre; }
  get correo() { return this.#correo; }
  get telefono() { return this.#telefono; }

  /** Método abstracto: cada subclase define su rol. */
  get rol() {
    throw new Error(`${this.constructor.name} debe implementar el getter «rol».`);
  }

  /** +iniciarSesion() : boolean */
  iniciarSesion(correo, contrasena) {
    const correoLimpio = String(correo ?? '').trim().toLowerCase();
    return this.#correo === correoLimpio && this.#contrasena === contrasena;
  }

  /** +actualizarDatos() : void */
  actualizarDatos({ nombre = this.#nombre, telefono = this.#telefono } = {}) {
    this.#nombre = texto(nombre, 'nombre', { min: 3, max: 80 });
    this.#telefono = texto(telefono, 'teléfono', { min: 7, max: 20 });
  }

  toJSON() {
    return {
      tipo: this.rol,
      id: this.#id,
      nombre: this.#nombre,
      correo: this.#correo,
      telefono: this.#telefono,
      contrasena: this.#contrasena,
    };
  }
}
