import { Servicio } from './Servicio.js';
import { opcion } from './validaciones.js';

/** Estética: baño y peluquería; el tipo de corte suma un valor al precio base. */
export class Estetica extends Servicio {
  static TIPO = 'Estética';
  static RECARGO_CORTE = Object.freeze({ 'Solo baño': 0, 'Corte higiénico': 15000, 'Corte de raza': 35000 });

  #tipoCorte;

  constructor(datos) {
    super(datos);
    this.#tipoCorte = opcion(datos.tipoCorte ?? 'Solo baño', Object.keys(Estetica.RECARGO_CORTE), 'tipo de corte');
  }

  get tipoCorte() { return this.#tipoCorte; }

  calcularCosto() {
    return this.precioBase + Estetica.RECARGO_CORTE[this.#tipoCorte];
  }

  detalle() { return this.#tipoCorte; }

  parametros() { return { tipoCorte: this.#tipoCorte }; }
}
