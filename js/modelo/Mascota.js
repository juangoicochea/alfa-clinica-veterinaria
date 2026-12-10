import { GeneradorId } from './GeneradorId.js';
import { HistoriaClinica } from './HistoriaClinica.js';
import { Especie, esValorDe } from './Enumeraciones.js';
import { texto, numeroPositivo, fecha as validarFecha, ErrorDominio } from './validaciones.js';

/**
 * Mascota del cliente. Abstracción: guarda solo los datos relevantes para la
 * atención veterinaria. Composición: crea su propia HistoriaClinica, que nace y
 * desaparece con ella.
 */
export class Mascota {
  #id;
  #nombre;
  #especie;
  #raza;
  #fechaNacimiento;
  #pesoKg;
  #historiaClinica;

  constructor({ id, nombre, especie, raza, fechaNacimiento, pesoKg, historiaClinica }) {
    this.#id = id ? GeneradorId.registrar('Mascota', id) : GeneradorId.siguiente('Mascota');
    this.#nombre = texto(nombre, 'nombre de la mascota', { min: 2, max: 40 });
    if (!esValorDe(Especie, especie)) throw new ErrorDominio(`La especie «${especie}» no es válida.`);
    this.#especie = especie;
    this.#raza = texto(raza, 'raza', { min: 3, max: 40 });
    this.#fechaNacimiento = validarFecha(fechaNacimiento, 'fecha de nacimiento');
    if (this.#fechaNacimiento > new Date()) throw new ErrorDominio('La fecha de nacimiento no puede ser futura.');
    this.#pesoKg = numeroPositivo(pesoKg, 'peso (kg)');
    // Composición: la historia clínica se crea dentro de la mascota.
    this.#historiaClinica = new HistoriaClinica(historiaClinica ?? {});
  }

  get id() { return this.#id; }
  get nombre() { return this.#nombre; }
  get especie() { return this.#especie; }
  get raza() { return this.#raza; }
  get fechaNacimiento() { return new Date(this.#fechaNacimiento.getTime()); }
  get pesoKg() { return this.#pesoKg; }
  get historiaClinica() { return this.#historiaClinica; }

  /** +calcularEdad() : int — edad en años cumplidos. */
  calcularEdad(hoy = new Date()) {
    const nacimiento = this.#fechaNacimiento;
    let edad = hoy.getFullYear() - nacimiento.getFullYear();
    const mes = hoy.getMonth() - nacimiento.getMonth();
    if (mes < 0 || (mes === 0 && hoy.getDate() < nacimiento.getDate())) edad -= 1;
    return Math.max(0, edad);
  }

  /** Edad legible: años, o meses si aún no cumple un año. */
  edadTexto(hoy = new Date()) {
    const anios = this.calcularEdad(hoy);
    if (anios >= 1) return `${anios} ${anios === 1 ? 'año' : 'años'}`;
    const n = this.#fechaNacimiento;
    const meses = Math.max(0, (hoy.getFullYear() - n.getFullYear()) * 12 + hoy.getMonth() - n.getMonth() - (hoy.getDate() < n.getDate() ? 1 : 0));
    return `${meses} ${meses === 1 ? 'mes' : 'meses'}`;
  }

  actualizarPeso(pesoKg) {
    this.#pesoKg = numeroPositivo(pesoKg, 'peso (kg)');
  }

  toJSON() {
    return {
      id: this.#id,
      nombre: this.#nombre,
      especie: this.#especie,
      raza: this.#raza,
      fechaNacimiento: this.#fechaNacimiento.toISOString(),
      pesoKg: this.#pesoKg,
      historiaClinica: this.#historiaClinica.toJSON(),
    };
  }
}
