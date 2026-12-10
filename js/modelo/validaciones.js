/**
 * Error propio del dominio. Hereda de Error para que la interfaz pueda
 * distinguir un error de negocio (mostrar al usuario) de un fallo técnico.
 */
export class ErrorDominio extends Error {
  constructor(mensaje) {
    super(mensaje);
    this.name = 'ErrorDominio';
  }
}

export function texto(valor, campo, { min = 1, max = 500 } = {}) {
  const limpio = String(valor ?? '').trim();
  if (limpio.length === 0) throw new ErrorDominio(`El campo «${campo}» es obligatorio.`);
  if (limpio.length < min) throw new ErrorDominio(`El campo «${campo}» debe tener al menos ${min} caracteres.`);
  if (limpio.length > max) throw new ErrorDominio(`El campo «${campo}» admite máximo ${max} caracteres.`);
  return limpio;
}

export function numeroPositivo(valor, campo) {
  const numero = Number(valor);
  if (!Number.isFinite(numero) || numero <= 0) {
    throw new ErrorDominio(`El campo «${campo}» debe ser un número mayor que cero.`);
  }
  return numero;
}

export function enteroPositivo(valor, campo) {
  const numero = numeroPositivo(valor, campo);
  if (!Number.isInteger(numero)) throw new ErrorDominio(`El campo «${campo}» debe ser un número entero.`);
  return numero;
}

export function fecha(valor, campo) {
  const resultado = valor instanceof Date ? new Date(valor.getTime()) : new Date(valor);
  if (Number.isNaN(resultado.getTime())) throw new ErrorDominio(`El campo «${campo}» no es una fecha válida.`);
  return resultado;
}

export function correo(valor) {
  const limpio = texto(valor, 'correo').toLowerCase();
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(limpio)) throw new ErrorDominio('El correo electrónico no es válido.');
  return limpio;
}

export function opcion(valor, opciones, campo) {
  if (!opciones.includes(valor)) {
    throw new ErrorDominio(`El valor «${valor}» no es válido para «${campo}». Opciones: ${opciones.join(', ')}.`);
  }
  return valor;
}
