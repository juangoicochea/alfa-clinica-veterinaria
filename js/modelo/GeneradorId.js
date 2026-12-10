/**
 * Genera identificadores enteros consecutivos por tipo de objetos (atributo id : int
 * del diagrama de clases). Usa miembros estáticos: el contador pertenece a la
 * clase y no a cada objeto.
 */
export class GeneradorId {
  static #contadores = new Map();

  static siguiente(clave) {
    const valor = (GeneradorId.#contadores.get(clave) ?? 0) + 1;
    GeneradorId.#contadores.set(clave, valor);
    return valor;
  }

  /** Registra un id existente (p. ej. al restaurar datos) para no repetirlo. */
  static registrar(clave, id) {
    const numero = Number(id);
    if (numero > (GeneradorId.#contadores.get(clave) ?? 0)) GeneradorId.#contadores.set(clave, numero);
    return numero;
  }

  static reiniciar() {
    GeneradorId.#contadores.clear();
  }
}
