import { texto, numeroPositivo, fecha as validarFecha, ErrorDominio } from './validaciones.js';

/**
 * Entrada de la historia clínica que elabora un veterinario en cada atención.
 * Es inmutable: una vez creada solo expone getters.
 */
export class RegistroClinico {
  #fecha;
  #diagnostico;
  #tratamiento;
  #pesoKg;
  #veterinario;

  constructor({ fecha = new Date(), diagnostico, tratamiento, pesoKg, veterinario }) {
    if (veterinario?.rol !== 'Veterinario') {
      throw new ErrorDominio('Solo un veterinario puede elaborar un registro clínico.');
    }
    this.#fecha = validarFecha(fecha, 'fecha');
    this.#diagnostico = texto(diagnostico, 'diagnóstico', { min: 5, max: 500 });
    this.#tratamiento = texto(tratamiento, 'tratamiento', { min: 5, max: 500 });
    this.#pesoKg = numeroPositivo(pesoKg, 'peso (kg)');
    this.#veterinario = veterinario;
  }

  get fecha() { return new Date(this.#fecha.getTime()); }
  get diagnostico() { return this.#diagnostico; }
  get tratamiento() { return this.#tratamiento; }
  get pesoKg() { return this.#pesoKg; }
  get veterinario() { return this.#veterinario; }

  toJSON() {
    return {
      fecha: this.#fecha.toISOString(),
      diagnostico: this.#diagnostico,
      tratamiento: this.#tratamiento,
      pesoKg: this.#pesoKg,
      veterinarioId: this.#veterinario.id,
    };
  }
}
