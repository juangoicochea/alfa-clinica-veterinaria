import { Usuario } from './Usuario.js';
import { ErrorDominio } from './validaciones.js';

/**
 * Administrador: gestiona el catálogo de servicios y los usuarios, y genera reportes.
 * Su relación con Servicio es de dependencia («gestiona»): lo usa, pero no lo contiene.
 */
export class Administrador extends Usuario {
  get rol() { return 'Administrador'; }

  /** +gestionarServicio(s) : void */
  gestionarServicio(clinica, servicio, accion = 'agregar') {
    if (accion === 'agregar') return clinica.agregarServicio(servicio);
    if (accion === 'retirar') return clinica.retirarServicio(servicio);
    throw new ErrorDominio(`Acción no reconocida: «${accion}».`);
  }

  /** +gestionarUsuario(u) : void */
  gestionarUsuario(clinica, usuario, accion = 'agregar') {
    if (accion === 'agregar') return clinica.agregarUsuario(usuario);
    if (accion === 'retirar') {
      if (usuario === this) throw new ErrorDominio('Un administrador no puede eliminar su propia cuenta.');
      return clinica.retirarUsuario(usuario);
    }
    throw new ErrorDominio(`Acción no reconocida: «${accion}».`);
  }

  /** +generarReporte() : String */
  generarReporte(clinica, fecha = new Date()) {
    const e = clinica.estadisticas();
    const moneda = (n) => `$ ${Math.round(n).toLocaleString('es-CO')}`;
    const lineas = [
      `REPORTE DE GESTIÓN — ${clinica.nombre.toUpperCase()}`,
      `Generado por: ${this.nombre} · ${fecha.toLocaleString('es-CO')}`,
      '',
      `Clientes registrados ........ ${e.totalClientes}`,
      `Mascotas registradas ........ ${e.totalMascotas}`,
      `Citas totales ............... ${e.totalCitas}`,
      ...Object.entries(e.citasPorEstado).map(([estado, n]) => `   · ${estado.padEnd(22, '.')} ${n}`),
      `Órdenes de atención ......... ${e.totalOrdenes}`,
      ...Object.entries(e.ordenesPorEstado).map(([estado, n]) => `   · ${estado.padEnd(22, '.')} ${n}`),
      '',
      `Ingresos de órdenes finalizadas: ${moneda(e.ingresosFinalizados)}`,
      `Valor de órdenes en curso:       ${moneda(e.ingresosEnCurso)}`,
      '',
      'Servicios más solicitados:',
      ...(e.serviciosMasSolicitados.length
        ? e.serviciosMasSolicitados.map((s, i) => `   ${i + 1}. ${s.nombre} (${s.cantidad})`)
        : ['   (sin órdenes registradas)']),
    ];
    return lineas.join('\n');
  }
}
