import { GeneradorId } from './GeneradorId.js';
import { Mascota } from './Mascota.js';
import { EstadoCita, esValorDe } from './Enumeraciones.js';
import { texto, fecha as validarFecha, ErrorDominio } from './validaciones.js';

const ACTIVOS = [EstadoCita.PENDIENTE, EstadoCita.CONFIRMADA, EstadoCita.REPROGRAMADA];

/**
 * Cita que un cliente solicita para una de sus mascotas.
 * Encapsulamiento: el estado es privado y solo cambia mediante confirmar(),
 * cancelar() y reprogramar(), que validan cada transición.
 */
export class Cita {
  #id;
  #fechaHora;
  #motivo;
  #estado;
  #mascota;
  #cliente;
  #orden = null; // multiplicidad 0..1 con OrdenAtencion

  constructor({ id, fechaHora, motivo, mascota, cliente, estado = EstadoCita.PENDIENTE }) {
    if (!(mascota instanceof Mascota)) throw new ErrorDominio('La cita debe ser para una mascota registrada.');
    if (cliente?.rol !== 'Cliente') throw new ErrorDominio('La cita debe ser solicitada por un cliente.');
    if (!esValorDe(EstadoCita, estado)) throw new ErrorDominio(`Estado de cita no válido: «${estado}».`);
    this.#id = id ? GeneradorId.registrar('Cita', id) : GeneradorId.siguiente('Cita');
    this.#fechaHora = validarFecha(fechaHora, 'fecha y hora');
    this.#motivo = texto(motivo, 'motivo', { min: 5, max: 300 });
    this.#mascota = mascota;
    this.#cliente = cliente;
    this.#estado = estado;
  }

  get id() { return this.#id; }
  get fechaHora() { return new Date(this.#fechaHora.getTime()); }
  get motivo() { return this.#motivo; }
  get estado() { return this.#estado; }
  get mascota() { return this.#mascota; }
  get cliente() { return this.#cliente; }
  get orden() { return this.#orden; }
  get estaActiva() {
    return ACTIVOS.includes(this.#estado);
  }

  /** +confirmar() : void */
  confirmar() {
    this.#exigirEstado([EstadoCita.PENDIENTE, EstadoCita.REPROGRAMADA], 'confirmar');
    this.#estado = EstadoCita.CONFIRMADA;
  }

  /** +cancelar() : void */
  cancelar() {
    this.#exigirEstado(ACTIVOS, 'cancelar');
    this.#estado = EstadoCita.CANCELADA;
  }

  /** +reprogramar(fecha) : void — la cita queda pendiente de una nueva confirmación. */
  reprogramar(nuevaFecha) {
    this.#exigirEstado(ACTIVOS, 'reprogramar');
    const fechaValida = validarFecha(nuevaFecha, 'nueva fecha');
    if (fechaValida <= new Date()) {
      throw new ErrorDominio('La nueva fecha debe ser posterior al momento actual.');
    }
    this.#fechaHora = fechaValida;
    this.#estado = EstadoCita.REPROGRAMADA;
  }

  /** La llama OrdenAtencion al crearse: una cita genera como máximo una orden. */
  vincularOrden(orden) {
    if (this.#orden) {
      throw new ErrorDominio('La cita ya tiene una orden de atención (multiplicidad 0..1).');
    }
    if (orden?.cita !== this) throw new ErrorDominio('La orden no corresponde a esta cita.');
    this.#orden = orden;
    this.#estado = EstadoCita.ATENDIDA;
  }

  #exigirEstado(permitidos, accion) {
    if (!permitidos.includes(this.#estado)) {
      throw new ErrorDominio(`No se puede ${accion} una cita en estado «${this.#estado}».`);
    }
  }

  toJSON() {
    return {
      id: this.#id,
      fechaHora: this.#fechaHora.toISOString(),
      motivo: this.#motivo,
      estado: this.#estado,
      mascotaId: this.#mascota.id,
      clienteId: this.#cliente.id,
    };
  }
}
