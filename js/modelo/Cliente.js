import { Usuario } from './Usuario.js';
import { Mascota } from './Mascota.js';
import { Cita } from './Cita.js';
import { texto, ErrorDominio } from './validaciones.js';

/** Cliente (dueño de la mascota). Hereda de Usuario. */
export class Cliente extends Usuario {
  #direccion;
  #mascotas = []; // asociación «posee» 1 — 1..*
  #citas = [];    // asociación «solicita» 1 — 0..*

  constructor(datos) {
    super(datos); // reutiliza la validación de los datos comunes
    this.#direccion = texto(datos.direccion, 'dirección', { min: 5, max: 120 });
  }

  get rol() { return 'Cliente'; }
  get direccion() { return this.#direccion; }
  get mascotas() { return [...this.#mascotas]; }
  get citas() { return [...this.#citas]; }

  /** +registrarMascota(m) : void */
  registrarMascota(mascota) {
    if (!(mascota instanceof Mascota)) throw new ErrorDominio('Solo se pueden registrar objetos de tipo Mascota.');
    if (this.#mascotas.includes(mascota)) throw new ErrorDominio(`${mascota.nombre} ya está registrada.`);
    this.#mascotas.push(mascota);
  }

  /** +solicitarCita(c) : void */
  solicitarCita(cita) {
    if (!(cita instanceof Cita)) throw new ErrorDominio('Solo se pueden solicitar objetos de tipo Cita.');
    if (cita.cliente !== this) throw new ErrorDominio('La cita pertenece a otro cliente.');
    if (!this.esDuenoDe(cita.mascota)) throw new ErrorDominio('La mascota no pertenece a este cliente.');
    if (this.#citas.includes(cita)) throw new ErrorDominio('La cita ya fue solicitada.');
    this.#citas.push(cita);
  }

  esDuenoDe(mascota) {
    return this.#mascotas.includes(mascota);
  }

  /** Sobrescritura: además de los datos comunes, permite cambiar la dirección. */
  actualizarDatos(datos = {}) {
    super.actualizarDatos(datos);
    if (datos.direccion !== undefined) this.#direccion = texto(datos.direccion, 'dirección', { min: 5, max: 120 });
  }

  toJSON() {
    return { ...super.toJSON(), direccion: this.#direccion, mascotaIds: this.#mascotas.map((m) => m.id) };
  }
}
