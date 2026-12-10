import { GeneradorId } from './GeneradorId.js';
import { RegistroClinico } from './RegistroClinico.js';
import { fecha as validarFecha, ErrorDominio } from './validaciones.js';

/**
 * Historia clínica de una mascota. Composición: contiene los registros
 * clínicos y solo existe como parte de una Mascota.
 */
export class HistoriaClinica {
  #id;
  #fechaApertura;
  #registros = [];

  constructor({ id, fechaApertura = new Date() } = {}) {
    this.#id = id ? GeneradorId.registrar('HistoriaClinica', id) : GeneradorId.siguiente('HistoriaClinica');
    this.#fechaApertura = validarFecha(fechaApertura, 'fecha de apertura');
  }

  get id() { return this.#id; }
  get fechaApertura() { return new Date(this.#fechaApertura.getTime()); }
  get totalRegistros() { return this.#registros.length; }

  /** +agregarRegistro(r) : void */
  agregarRegistro(registro) {
    if (!(registro instanceof RegistroClinico)) {
      throw new ErrorDominio('Solo se pueden agregar objetos de tipo RegistroClinico.');
    }
    this.#registros.push(registro);
  }

  /** +consultarRegistros() : List<RegistroClinico> — devuelve una copia ordenada (más reciente primero). */
  consultarRegistros() {
    return [...this.#registros].sort((a, b) => b.fecha - a.fecha);
  }

  toJSON() {
    return {
      id: this.#id,
      fechaApertura: this.#fechaApertura.toISOString(),
      registros: this.#registros.map((r) => r.toJSON()),
    };
  }
}
