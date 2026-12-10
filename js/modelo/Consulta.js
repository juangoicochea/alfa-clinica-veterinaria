import { Servicio } from './Servicio.js';

/** Consulta médica: si es urgencia, el costo tiene un recargo del 50 %. */
export class Consulta extends Servicio {
  static TIPO = 'Consulta';
  static RECARGO_URGENCIA = 0.5;

  #esUrgencia;

  constructor(datos) {
    super(datos);
    this.#esUrgencia = datos.esUrgencia === true || datos.esUrgencia === 'true' || datos.esUrgencia === 'on';
  }

  get esUrgencia() { return this.#esUrgencia; }

  calcularCosto() {
    const factor = this.#esUrgencia ? 1 + Consulta.RECARGO_URGENCIA : 1;
    return this.precioBase * factor;
  }

  detalle() { return this.#esUrgencia ? 'Urgencia (+50 %)' : 'Programada'; }

  parametros() { return { esUrgencia: this.#esUrgencia }; }
}
