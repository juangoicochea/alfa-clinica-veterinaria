import { Usuario } from './Usuario.js';
import { OrdenAtencion } from './OrdenAtencion.js';
import { EstadoCita } from './Enumeraciones.js';
import { ErrorDominio } from './validaciones.js';

/** Recepcionista: gestiona la agenda y crea las órdenes de atención. */
export class Recepcionista extends Usuario {
  get rol() { return 'Recepcionista'; }

  /** +confirmarCita(c) : void */
  confirmarCita(cita) {
    cita.confirmar();
  }

  /** +crearOrdenAtencion(c) : OrdenAtencion — relación «crea» 1 — 0..* */
  crearOrdenAtencion(cita, fechaIngreso = new Date()) {
    if (cita.estado !== EstadoCita.CONFIRMADA) {
      throw new ErrorDominio('Solo se puede crear una orden a partir de una cita confirmada.');
    }
    if (cita.orden) throw new ErrorDominio('La cita ya tiene una orden de atención.');
    return new OrdenAtencion({ cita, fechaIngreso });
  }

  /** +asignarVeterinario(o, v) : void */
  asignarVeterinario(orden, veterinario) {
    orden.asignarVeterinario(veterinario);
  }
}
