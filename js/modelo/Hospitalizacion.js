import { Servicio } from './Servicio.js';
import { enteroPositivo, opcion } from './validaciones.js';

/** Hospitalización: el precio base es por día y la modalidad aplica un factor. */
export class Hospitalizacion extends Servicio {
  static TIPO = 'Hospitalización';
  static FACTOR_MODALIDAD = Object.freeze({ 'Estándar': 1, 'Cuidados intensivos': 1.6 });

  #dias;
  #modalidad;

  constructor(datos) {
    super(datos);
    this.#dias = enteroPositivo(datos.dias ?? 1, 'días de hospitalización');
    const modalidades = Object.keys(Hospitalizacion.FACTOR_MODALIDAD);
    this.#modalidad = opcion(datos.modalidad ?? 'Estándar', modalidades, 'modalidad');
  }

  get dias() { return this.#dias; }
  get modalidad() { return this.#modalidad; }

  calcularCosto() {
    return this.precioBase * this.#dias * Hospitalizacion.FACTOR_MODALIDAD[this.#modalidad];
  }

  detalle() { return `${this.#dias} ${this.#dias === 1 ? 'día' : 'días'} · ${this.#modalidad}`; }

  parametros() { return { dias: this.#dias, modalidad: this.#modalidad }; }
}
