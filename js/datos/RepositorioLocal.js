import { Clinica } from './Clinica.js';

/**
 * Persistencia en el navegador (localStorage). Separa el «cómo se guarda» del
 * modelo de dominio: si mañana se usa una API con PostgreSQL, solo cambia esta clase.
 */
export class RepositorioLocal {
  #clave;
  #almacen;

  constructor(clave = 'alfa-clinica-veterinaria:v1', almacen = globalThis.localStorage) {
    this.#clave = clave;
    this.#almacen = almacen;
  }

  cargar() {
    try {
      const texto = this.#almacen?.getItem(this.#clave);
      return texto ? Clinica.restaurar(JSON.parse(texto)) : null;
    } catch (error) {
      console.warn('No se pudieron restaurar los datos guardados; se usarán los de demostración.', error);
      return null;
    }
  }

  guardar(clinica) {
    try {
      this.#almacen?.setItem(this.#clave, JSON.stringify(clinica.serializar()));
      return true;
    } catch (error) {
      console.warn('No se pudieron guardar los datos.', error);
      return false;
    }
  }

  limpiar() {
    try { this.#almacen?.removeItem(this.#clave); } catch { /* almacenamiento no disponible */ }
  }
}
