// config.js — Lo único que hay que tocar al publicar.

// Examen: false = oculto. Ponlo a true cuando tengas el Apps Script publicado.
export const EXAMEN_ACTIVO = false;

// URL de la aplicación web de Apps Script (termina en /exec). Solo hace falta para el examen.
export const URL_SCRIPT = 'PEGA_AQUI_LA_URL_DEL_SCRIPT/exec';

// Examen práctico del Tema 2 (#/examen-tema2). Cada examen nuevo tiene aquí su hoja: { activo, url del Apps Script }
export const EXAMENES = { t2: { activo: true, url: 'https://script.google.com/macros/s/AKfycbz8m6w7GpqofOT0qYuhqEZwqDH1EUTR_mO5z5ps0vYCMMCdf70NpEZcuiLGssV3hiOu/exec' } };
