// Utilidades de presentación compartidas por las vistas.

const ENTIDADES = { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' };

/** Escapa texto antes de insertarlo en HTML (evita inyección de código). */
export const esc = (valor) => String(valor ?? '').replace(/[&<>"']/g, (c) => ENTIDADES[c]);

const MONEDA = new Intl.NumberFormat('es-CO', { style: 'currency', currency: 'COP', maximumFractionDigits: 0 });
export const moneda = (n) => MONEDA.format(n);

export const fechaCorta = (f) => f.toLocaleDateString('es-CO', { day: '2-digit', month: 'short', year: 'numeric' });
export const fechaHora = (f) => f.toLocaleString('es-CO', { weekday: 'short', day: '2-digit', month: 'short', hour: 'numeric', minute: '2-digit' });
export const hora = (f) => f.toLocaleTimeString('es-CO', { hour: 'numeric', minute: '2-digit' });
export const diaLargo = (f) => f.toLocaleDateString('es-CO', { weekday: 'long', day: 'numeric', month: 'long' });

/** Fecha local en formato AAAA-MM-DD (para <input type="date">). */
export function fechaISO(f = new Date()) {
  return `${f.getFullYear()}-${String(f.getMonth() + 1).padStart(2, '0')}-${String(f.getDate()).padStart(2, '0')}`;
}

export const slug = (texto) => String(texto).normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase().replace(/[^a-z0-9]+/g, '-');

export const insignia = (estado) => `<span class="insignia insignia--${slug(estado)}">${esc(estado)}</span>`;

export const iniciales = (nombre) => nombre.split(/\s+/).slice(0, 2).map((p) => p[0]).join('').toUpperCase();

export const vacio = (mensaje) => `<div class="vacio">${esc(mensaje)}</div>`;

/** Ícono de pata (SVG en línea, sin dependencias externas). */
export const ICONO_PATA = `<svg viewBox="0 0 32 32" aria-hidden="true" class="icono-pata"><g fill="currentColor"><ellipse cx="9" cy="11" rx="3" ry="4"/><ellipse cx="16" cy="8" rx="3" ry="4"/><ellipse cx="23" cy="11" rx="3" ry="4"/><ellipse cx="6" cy="18" rx="2.6" ry="3.4"/><ellipse cx="26" cy="18" rx="2.6" ry="3.4"/><path d="M16 15c-4.6 0-8.5 5.4-8.5 9 0 2.6 2.3 3.6 4.5 3.1 1.6-.4 2.7-1.1 4-1.1s2.4.7 4 1.1c2.2.5 4.5-.5 4.5-3.1 0-3.6-3.9-9-8.5-9z"/></g></svg>`;
