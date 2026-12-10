import { GeneradorId } from './GeneradorId.js';
import { Cita } from './Cita.js';
import { Servicio } from './Servicio.js';
import { EstadoAtencion, esValorDe } from './Enumeraciones.js';
import { fecha as validarFecha, ErrorDominio } from './validaciones.js';

/** Transiciones válidas del estado de una atención. */
const TRANSICIONES = Object.freeze({
  [EstadoAtencion.ABIERTA]: [EstadoAtencion.EN_PROCESO],
  [EstadoAtencion.EN_PROCESO]: [EstadoAtencion.HOSPITALIZADO, EstadoAtencion.FINALIZADA],
  [EstadoAtencion.HOSPITALIZADO]: [EstadoAtencion.EN_PROCESO, EstadoAtencion.FINALIZADA],
  [EstadoAtencion.FINALIZADA]: [],
});

/**
 * Orden de atención generada a partir de una cita confirmada.
 * Agregación con Servicio: incluye 1..* servicios del catálogo.
 */
export class OrdenAtencion {
  #id;
  #fechaIngreso;
  #estado = EstadoAtencion.ABIERTA;
  #observaciones = '';
  #servicios = [];
  #cita;
  #veterinario = null;

  constructor({ id, cita, fechaIngreso = new Date(), estado = EstadoAtencion.ABIERTA, observaciones = '', servicios = [], veterinario = null }) {
    if (!(cita instanceof Cita)) throw new ErrorDominio('La orden debe generarse a partir de una cita.');
    if (!esValorDe(EstadoAtencion, estado)) throw new ErrorDominio(`Estado de atención no válido: «${estado}».`);
    this.#id = id ? GeneradorId.registrar('OrdenAtencion', id) : GeneradorId.siguiente('OrdenAtencion');
    this.#cita = cita;
    this.#fechaIngreso = validarFecha(fechaIngreso, 'fecha de ingreso');
    this.#observaciones = String(observaciones ?? '').trim();
    servicios.forEach((s) => this.agregarServicio(s));
    if (veterinario) this.asignarVeterinario(veterinario);
    this.#estado = estado; // se asigna al final para permitir restaurar órdenes finalizadas
    cita.vincularOrden(this);
  }

  get id() { return this.#id; }
  get fechaIngreso() { return new Date(this.#fechaIngreso.getTime()); }
  get estado() { return this.#estado; }
  get observaciones() { return this.#observaciones; }
  get servicios() { return [...this.#servicios]; }
  get cita() { return this.#cita; }
  get mascota() { return this.#cita.mascota; }
  get cliente() { return this.#cita.cliente; }
  get veterinario() { return this.#veterinario; }
  get estaFinalizada() { return this.#estado === EstadoAtencion.FINALIZADA; }

  /** Estados a los que puede pasar la orden desde su estado actual. */
  transicionesDisponibles() {
    return [...TRANSICIONES[this.#estado]];
  }

  /** +agregarServicio(s) : void */
  agregarServicio(servicio) {
    if (!(servicio instanceof Servicio)) throw new ErrorDominio('Solo se pueden agregar servicios a la orden.');
    this.#exigirNoFinalizada();
    this.#servicios.push(servicio);
  }

  asignarVeterinario(veterinario) {
    if (veterinario?.rol !== 'Veterinario') throw new ErrorDominio('La orden solo se puede asignar a un veterinario.');
    this.#exigirNoFinalizada();
    this.#veterinario = veterinario;
  }

  /** +cambiarEstado(e) : void */
  cambiarEstado(nuevoEstado) {
    if (!esValorDe(EstadoAtencion, nuevoEstado)) throw new ErrorDominio(`Estado de atención no válido: «${nuevoEstado}».`);
    if (!this.#veterinario) throw new ErrorDominio('Primero se debe asignar un veterinario a la orden.');
    if (!TRANSICIONES[this.#estado].includes(nuevoEstado)) {
      throw new ErrorDominio(`Transición no permitida: «${this.#estado}» → «${nuevoEstado}».`);
    }
    if (nuevoEstado === EstadoAtencion.FINALIZADA && this.#servicios.length === 0) {
      throw new ErrorDominio('No se puede finalizar una orden sin servicios.');
    }
    this.#estado = nuevoEstado;
  }

  agregarObservacion(nota) {
    const limpia = String(nota ?? '').trim();
    if (!limpia) return;
    this.#observaciones = this.#observaciones ? `${this.#observaciones}\n${limpia}` : limpia;
  }

  /**
   * +calcularTotal() : double
   * Polimorfismo: llama calcularCosto() en cada servicio sin saber de qué
   * subclase es; cada una responde con su propia fórmula.
   */
  calcularTotal() {
    let total = 0;
    for (const servicio of this.#servicios) {
      total += servicio.calcularCosto();
    }
    return total;
  }

  #exigirNoFinalizada() {
    if (this.#estado === EstadoAtencion.FINALIZADA) throw new ErrorDominio('La orden ya está finalizada y no admite cambios.');
  }

  toJSON() {
    return {
      id: this.#id,
      fechaIngreso: this.#fechaIngreso.toISOString(),
      estado: this.#estado,
      observaciones: this.#observaciones,
      citaId: this.#cita.id,
      veterinarioId: this.#veterinario?.id ?? null,
      servicios: this.#servicios.map((s) => s.toJSON()),
    };
  }
}
