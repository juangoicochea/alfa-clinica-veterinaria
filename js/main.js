// Punto de entrada: crea la aplicación y la conecta con el HTML.
import { App } from './App.js';

const app = new App({
  raiz: document.querySelector('#app'),
  navegacion: document.querySelector('#nav'),
  avisos: document.querySelector('#avisos'),
});

document.querySelector('#marca-icono').innerHTML = App.iconoMarca;
document.querySelector('#restablecer').addEventListener('click', () => app.restablecerDemo());
app.iniciar();
