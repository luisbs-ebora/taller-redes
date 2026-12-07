// main.js — Enrutador de la web (rutas con #/…). Cada vista devuelve { el, montado?, destruir? }.
import { h } from './util.js';
import { vistaInicio } from './vistas/inicio.js';
import { vistaTema } from './vistas/temas.js';
import { crearLateral } from './lateral.js';
import { vistaAnimado } from './vistas/animado.js';
import { vistaDisenio } from './vistas/disenio.js';
import { vistaMapas } from './vistas/mapas.js';
import { vistaAnaliza } from './vistas/analiza.js';
import { vistaAnalizaMedio } from './vistas/analizaMedio.js';
import { vistaMedio } from './vistas/medio.js';
import { vistaLatiguillo } from './vistas/latiguillo.js';
import { vistaSimulacro } from './vistas/simulacro.js';
import { vistaExamenTema2 } from './vistas/examenTema2.js';
import { ESCENA_RED, ESCENA_RACK } from './animado/escenas.js';

const main = document.getElementById('contenido');
let actual = null;

function vistaCreditos() {
  return { el: h('section.contenido', { style: 'max-width:72ch' },
    h('h1', 'Créditos'),
    h('p', 'Contenido: proyecto «La red de Cerámicas Ribera del Tajo» del módulo Redes locales (1.º SMR).'),
    h('p', 'Gráficos 3D: ', h('a', { href: 'https://threejs.org', rel: 'noopener' }, 'three.js'), ' (licencia MIT). Todos los modelos se dibujan por código.'),
    h('p', 'La empresa Cerámicas Ribera del Tajo y el proveedor InfoTajo Distribución son ficticios. Los productos del catálogo son inventados, con características realistas.')) };
}

const RUTAS = [
  [/^$/, () => vistaInicio()],
  [/^creditos$/, () => vistaCreditos()],
  [/^tema\/([\w-]+)$/, m => vistaTema(m[1])],
  [/^animado$/, () => vistaAnimado(ESCENA_RED)],
  [/^rack$/, () => vistaAnimado(ESCENA_RACK)],
  [/^mapas$/, () => vistaMapas()],
  [/^analiza(\?.*)?$/, () => vistaAnaliza()],
  [/^analiza-medio(\?.*)?$/, () => vistaAnalizaMedio()],
  [/^medio$/, () => vistaMedio()],
  [/^latiguillo$/, () => vistaLatiguillo()],
  [/^simulacro(\?.*)?$/, () => vistaSimulacro()],
  [/^(practica|examen)$/, m => vistaDisenio(m[1])],
  [/^examen-tema2$/, () => vistaExamenTema2()],
];

let turno = 0;
async function navegar() {
  const mio = ++turno;
  const ruta = decodeURIComponent(location.hash.replace(/^#\/?/, '')).replace(/\/$/, '');
  if (actual && actual.destruir) { try { actual.destruir(); } catch (e) { console.error(e); } }
  actual = null;
  main.replaceChildren(h('div.cargando', 'Cargando…'));
  if (lateral) lateral.actualizar(ruta);
  try {
    const r = RUTAS.find(([re]) => re.test(ruta));
    if (!r) throw new Error('Esta página no existe.');
    const vista = await r[1](ruta.match(r[0]));
    if (mio !== turno) { if (vista && vista.destruir) vista.destruir(); return; }
    actual = vista;
    main.replaceChildren(actual.el);
    if (actual.montado) actual.montado();
  } catch (e) {
    if (mio !== turno) return;
    console.error(e);
    main.replaceChildren(h('div.aviso', h('h2', 'Algo no ha ido bien'), h('p', e.message), h('a.btn', { href: '#/' }, 'Volver al inicio')));
  }
  window.scrollTo(0, 0);
  main.focus({ preventScroll: true });
}

// El menú lateral se monta aparte: si fallara, la web sigue funcionando sin él. El examen solo sale en el menú cuando está activo.
let lateral = null;
const rutaActual = () => decodeURIComponent(location.hash.replace(/^#\/?/, '')).replace(/\/$/, '');
import('./config.js').then(c => [c.EXAMEN_ACTIVO ? { href: '#/examen', titulo: 'Examen' } : null,
  c.EXAMENES && c.EXAMENES.t2 && c.EXAMENES.t2.activo ? { href: '#/examen-tema2', titulo: 'Examen del Tema 2' } : null].filter(Boolean), () => []).then(examenes => {
  try {
    lateral = crearLateral(document.getElementById('lateral'), document.getElementById('btn-lateral'),
      examenes.length ? [{ rotulo: 'Evaluación', items: examenes }] : []);
    lateral.actualizar(rutaActual());
  } catch (e) { console.error(e); document.getElementById('btn-lateral').hidden = true; }
});

window.addEventListener('hashchange', navegar);
navegar();
