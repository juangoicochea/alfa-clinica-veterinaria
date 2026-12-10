import { Usuario } from './Usuario.js';
import { OrdenAtencion } from './OrdenAtencion.js';
import { RegistroClinico } from './RegistroClinico.js';
import { EstadoAtencion } from './Enumeraciones.js';
import { texto, ErrorDominio } from './validaciones.js';

/** Médico veterinario: atiende las órdenes asignadas y elabora los registros clínicos. */
export class Veterinario extends Usuario {
  #tarjetaProfesional;
  #especialidad;

  constructor(datos) {
    super(datos);
    this.#tarjetaProfesional = texto(datos.tarjetaProfesional, 'tarjeta profesional', { min: 4, max: 20 });
    this.#especialidad = texto(datos.especialidad || 'Medicina general', 'especialidad', { min: 3, max: 60 });
  }

  get rol() { return 'Veterinario'; }
  get tarjetaProfesional() { return this.#tarjetaProfesional; }
  get especialidad() { return this.#especialidad; }

  /**
   * +registrarDiagnostico(o) : RegistroClinico
   * Crea el registro, lo agrega a la historia clínica de la mascota y actualiza su peso.
   */
  registrarDiagnostico(orden, { diagnostico, tratamiento, pesoKg, fecha = new Date() }) {
    this.#exigirAsignacion(orden);
    if (orden.estaFinalizada) throw new ErrorDominio('La orden ya está finalizada.');
    const registro = new RegistroClinico({
      fecha, diagnostico, tratamiento, pesoKg, veterinario: this,
    });
    orden.mascota.historiaClinica.agregarRegistro(registro);
    orden.mascota.actualizarPeso(registro.pesoKg);
    if (orden.estado === EstadoAtencion.ABIERTA) orden.cambiarEstado(EstadoAtencion.EN_PROCESO);
    return registro;
  }

  /** +actualizarEstado(o, e) : void */
  actualizarEstado(orden, estado) {
    this.#exigirAsignacion(orden);
    orden.cambiarEstado(estado);
  }

  /** Método privado: solo el veterinario asignado puede modificar la orden. */
  #exigirAsignacion(orden) {
    if (!(orden instanceof OrdenAtencion)) throw new ErrorDominio('Se esperaba una orden de atención.');
    if (orden.veterinario !== this) throw new ErrorDominio('La orden no está asignada a este veterinario.');
  }

  actualizarDatos(datos = {}) {
    super.actualizarDatos(datos);
    if (datos.especialidad !== undefined) this.#especialidad = texto(datos.especialidad, 'especialidad', { min: 3, max: 60 });
  }

  toJSON() {
    return { ...super.toJSON(), tarjetaProfesional: this.#tarjetaProfesional, especialidad: this.#especialidad };
  }
}
