/**
 * Enumeraciones del dominio. En Java serían `enum`; en JavaScript se
 * representan como objetos congelados (inmutables) para evitar valores inválidos.
 */
export const EstadoCita = Object.freeze({
  PENDIENTE: 'Pendiente',
  CONFIRMADA: 'Confirmada',
  REPROGRAMADA: 'Reprogramada',
  CANCELADA: 'Cancelada',
  ATENDIDA: 'Atendida',
});

export const EstadoAtencion = Object.freeze({
  ABIERTA: 'Abierta',
  EN_PROCESO: 'En proceso',
  HOSPITALIZADO: 'Hospitalizado',
  FINALIZADA: 'Finalizada',
});

export const Especie = Object.freeze({
  PERRO: 'Perro',
  GATO: 'Gato',
  AVE: 'Ave',
  CONEJO: 'Conejo',
  OTRO: 'Otro',
});

/** Indica si `valor` pertenece a la enumeración recibida. */
export const esValorDe = (enumeracion, valor) => Object.values(enumeracion).includes(valor);
