import { Consulta } from './Consulta.js';
import { Cirugia } from './Cirugia.js';
import { Hospitalizacion } from './Hospitalizacion.js';
import { Estetica } from './Estetica.js';
import { ErrorDominio } from './validaciones.js';

const CLASES = new Map([Consulta, Cirugia, Hospitalizacion, Estetica].map((Clase) => [Clase.TIPO, Clase]));

/**
 * Fábrica de servicios: crea el objeto de la subclase correcta a partir de su
 * tipo, sin que quien la usa conozca las subclases concretas.
 */
export class FabricaServicios {
  static tipos() {
    return [...CLASES.keys()];
  }

  static claseDe(tipo) {
    const Clase = CLASES.get(tipo);
    if (!Clase) throw new ErrorDominio(`Tipo de servicio desconocido: «${tipo}».`);
    return Clase;
  }

  static crear(tipo, datos) {
    const Clase = FabricaServicios.claseDe(tipo);
    return new Clase(datos);
  }

  static desdeJSON(json) {
    return FabricaServicios.crear(json.tipo, json);
  }

  /**
   * Devuelve una copia del servicio del catálogo con parámetros propios de la
   * atención (p. ej. los días de hospitalización). El servicio original del
   * catálogo no cambia: por eso la relación OrdenAtencion–Servicio es agregación.
   */
  static configurar(servicio, parametros = {}) {
    return FabricaServicios.crear(servicio.tipo, { ...servicio.toJSON(), ...parametros });
  }
}
