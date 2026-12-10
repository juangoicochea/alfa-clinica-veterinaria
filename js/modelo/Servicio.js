import { GeneradorId } from './GeneradorId.js';
import { texto, numeroPositivo } from './validaciones.js';

/**
 * Clase abstracta Servicio. Define la plantilla común del catálogo y declara
 * el método abstracto calcularCosto(), que cada subclase implementa a su manera
 * (polimorfismo).
 */
export class Servicio {
  #id;
  #nombre;
  #descripcion;
  #precioBase;

  constructor({ id, nombre, descripcion, precioBase }) {
    if (new.target === Servicio) {
      throw new TypeError('Servicio es una clase abstracta: instancie Consulta, Cirugia, Hospitalizacion o Estetica.');
    }
    this.#id = id ? GeneradorId.registrar('Servicio', id) : GeneradorId.siguiente('Servicio');
    this.#nombre = texto(nombre, 'nombre del servicio', { min: 3, max: 80 });
    this.#descripcion = texto(descripcion, 'descripción', { min: 5, max: 300 });
    this.#precioBase = numeroPositivo(precioBase, 'precio base');
  }

  get id() { return this.#id; }
  get nombre() { return this.#nombre; }
  get descripcion() { return this.#descripcion; }
  get precioBase() { return this.#precioBase; }

  /** Nombre del tipo concreto (cada subclase declara la constante estática TIPO). */
  get tipo() { return this.constructor.TIPO; }

  /** +calcularCosto() : double — método abstracto. */
  calcularCosto() {
    throw new Error(`${this.constructor.name} debe implementar calcularCosto().`);
  }

  /** Texto corto con los parámetros propios de la subclase (se sobrescribe). */
  detalle() { return ''; }

  /** Atributos propios de la subclase para serializar (se sobrescribe). */
  parametros() { return {}; }

  toJSON() {
    return {
      tipo: this.tipo,
      id: this.#id,
      nombre: this.#nombre,
      descripcion: this.#descripcion,
      precioBase: this.#precioBase,
      ...this.parametros(),
    };
  }
}
