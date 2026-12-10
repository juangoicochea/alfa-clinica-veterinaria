import { Servicio } from './Servicio.js';
import { opcion } from './validaciones.js';

/** Cirugía: al precio base se le suma el costo del tipo de anestesia. */
export class Cirugia extends Servicio {
  static TIPO = 'Cirugía';
  static RECARGO_ANESTESIA = Object.freeze({ Local: 40000, General: 120000 });

  #tipoAnestesia;

  constructor(datos) {
    super(datos);
    this.#tipoAnestesia = opcion(datos.tipoAnestesia ?? 'General', Object.keys(Cirugia.RECARGO_ANESTESIA), 'tipo de anestesia');
  }

  get tipoAnestesia() { return this.#tipoAnestesia; }

  calcularCosto() {
    return this.precioBase + Cirugia.RECARGO_ANESTESIA[this.#tipoAnestesia];
  }

  detalle() { return `Anestesia ${this.#tipoAnestesia.toLowerCase()}`; }

  parametros() { return { tipoAnestesia: this.#tipoAnestesia }; }
}
