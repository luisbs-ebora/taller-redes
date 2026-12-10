// examenTema2.js — Examen 2 de Redes locales (Tema 2), parte práctica. Cuatro bloques, con la misma pantalla que su práctica:
//   1. Identifica el elemento del armario (el rack del simulacro).      2. Identifica el medio y el conector (los dibujos del simulacro).
//   3. Haz el latiguillo (la parte 1 de «Haz el latiguillo», en modo examen).   4. Diagnostica el tester.
// La página NO corrige ni conoce las soluciones: pide el examen al Apps Script del profesor (no hay número de caso ni semilla),
// recoge lo que hace el alumno y lo envía. Mientras dura el examen no se dice si algo está bien o mal.
import { h, progreso } from '../util.js';
import { llamar, scriptConfigurado, configExamen } from '../api.js';
import { OPCIONES_NOMBRE, OPCIONES_FUNCION, OPCIONES_PANTALLA, OPCIONES_MEDIO, OPCIONES_USO_MEDIO, OPCIONES_CONECTOR, OPCIONES_LECTURA, OPCIONES_CAUSA, ELEMENTOS, CONECTORES } from '../practica/Simulacro.js';
import { TAREAS } from '../practica/Latiguillo.js';
import { dibujoPieza } from './simulacroDibujos.js';
import { crearVisorRack } from './rackVisor.js';
import { parteHacer, tester } from './latiguillo.js';

const ID_EXAMEN = 't2', CLAVE = 'sesion:examen:t2';
const TITULOS = ['Identifica el elemento del armario', 'Identifica el medio y el conector', 'Haz el latiguillo', 'Diagnostica el tester'];
const OPCIONES_CATEGORIA = [['5e', 'Cat 5e'], ['6', 'Cat 6'], ['6A', 'Cat 6A'], ['7', 'Cat 7'], ['8', 'Cat 8']];
const PUNTOS = { b1: 2, b2: 2.5, b3: 3, b4: 2.5 };
const PREGUNTA_PIEZA = { pantalla: 'según la cubierta y lo que se ve al pelarlo, ¿qué protección (apantallamiento) tiene?', cat: '¿qué categoría es?', conector: '¿qué conector es?', medio: '¿qué medio de transmisión es?', uso: '¿para qué se usa?' };
const nota = n => Number(n).toLocaleString('es-ES', { maximumFractionDigits: 2 });
const lista = (v, n) => Array.from({ length: n }, (_, i) => (Array.isArray(v) && v[i] !== undefined ? v[i] : null));
/** Las mismas opciones en otro orden, fijo para cada examen y cada pregunta (al recargar no cambia). */
function desordenar(opciones, clave) {
  let a = 2166136261; for (const c of clave) a = Math.imul(a ^ c.charCodeAt(0), 16777619);
  const r = () => { a |= 0; a = (a + 0x6d2b79f5) | 0; let t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
  const l = opciones.slice();
  for (let i = l.length - 1; i > 0; i--) { const j = Math.floor(r() * (i + 1)); [l[i], l[j]] = [l[j], l[i]]; }
  return l;
}
/** Qué hay que contestar de cada pieza del bloque 2 (el uso, solo si el examen lo pregunta y solo de los cables). */
const clavesPieza = (it, uso) => [...(it.tipo === 'par' ? ['pantalla', 'cat'] : it.tipo === 'conector' ? ['conector'] : ['medio']), ...(uso && it.tipo !== 'conector' ? ['uso'] : [])];
// Para escribir, al corregir, el texto de cada respuesta a partir de su tipo
const LISTAS = { nombre: OPCIONES_NOMBRE, funcion: OPCIONES_FUNCION, pantalla: OPCIONES_PANTALLA, cat: OPCIONES_CATEGORIA, medio: OPCIONES_MEDIO, uso: OPCIONES_USO_MEDIO, conector: OPCIONES_CONECTOR, lectura: OPCIONES_LECTURA, causa: OPCIONES_CAUSA };

/** Respuestas en blanco para un caso (o las guardadas, si son de este mismo examen). */
function respuestas(caso, previas) {
  const p = previas || {};
  return {
    b1: lista(p.b1, caso.b1.elementos.length), b1f: lista(p.b1f, caso.b1.elementos.length),
    b2: lista(p.b2, caso.b2.items.length).map(x => x || {}),
    b3: lista(p.b3, caso.b3.cables.length).map(x => x || { extremos: [Array(8).fill(null), Array(8).fill(null)], crimpado: [false, false], cortes: 0 }),
    b4: lista(p.b4, caso.b4.lecturas.length).map(x => x || {}),
  };
}

export function vistaExamenTema2() {
  const activo = configExamen(ID_EXAMEN).activo;
  let s = progreso.get(CLAVE) || null;   // { casoId, caso, codigo, alumno, limite, desfase, puntos, bloque, elemento, resp }
  const guardar = () => progreso.set(CLAVE, s);
  let enviando = false, congelada = null, visor = null, visorPromesa = null, cables = null;
  const raiz = h('div.sm.ex2');

  // ---------- Reloj: cuenta atrás y entrega automática ----------
  const cron = h('span.sm-reloj', { role: 'timer', 'aria-live': 'off' });
  const restante = () => s && s.limite ? Date.parse(s.limite) - (Date.now() + (s.desfase || 0)) : null;
  function tic() {
    const ms = restante();
    if (ms === null) { cron.hidden = true; return; }
    cron.hidden = false;
    const seg = Math.max(0, Math.ceil(ms / 1000));
    cron.textContent = `${String(Math.floor(seg / 60)).padStart(2, '0')}:${String(seg % 60).padStart(2, '0')}`;
    cron.classList.toggle('poco', seg <= 300);
    if (seg <= 60) cron.setAttribute('aria-live', 'assertive');
    if (seg === 0 && !enviando && !congelada) { document.querySelectorAll('dialog[open]').forEach(d => d.close()); enviar(true); }
  }
  const intervalo = setInterval(tic, 500);

  const cabecera = () => h('div.inicio-cab', h('span.etiqueta', 'Redes locales · Tema 2'), h('h1', 'Examen práctico del Tema 2'));

  // ---------- Antes de empezar ----------
  function pintarInicio() {
    if (!activo) {
      raiz.replaceChildren(cabecera(), h('div.mensaje', 'El examen todavía no está abierto. Mientras tanto, puedes hacer el simulacro y las prácticas todas las veces que quieras.'),
        h('div.sm-fila', h('a.btn.azul', { href: '#/simulacro' }, 'Ir al simulacro'), h('a.btn.sec', { href: '#/latiguillo' }, 'Haz el latiguillo')));
      return;
    }
    if (!scriptConfigurado(ID_EXAMEN)) {
      raiz.replaceChildren(cabecera(), h('div.mensaje.error', 'Este examen todavía no está conectado con la hoja del profesor. El resto de la web funciona igual.'));
      return;
    }
    const aviso = h('div.mensaje.error', { role: 'alert', hidden: true });
    const input = h('input', { id: 'codigo', autocomplete: 'off', inputmode: 'text', maxlength: 12, 'aria-describedby': 'ayuda-codigo' });
    const btn = h('button.btn.azul', { type: 'submit' }, 'Empezar el examen');
    const form = h('form.tarjeta.formulario', { onsubmit: async ev => {
      ev.preventDefault(); btn.disabled = true; btn.textContent = 'Conectando…'; aviso.hidden = true;
      try {
        const codigo = input.value.trim().toUpperCase();
        const r = await llamar('examen-empezar', { codigo }, ID_EXAMEN);
        const previo = progreso.get(CLAVE), mismo = previo && previo.casoId === r.casoId;
        s = { casoId: r.casoId, caso: r.caso, codigo, alumno: r.alumno, limite: r.limite || null, desfase: r.ahora ? Date.parse(r.ahora) - Date.now() : 0, puntos: r.puntos || PUNTOS,
          bloque: mismo ? previo.bloque || 0 : 0, elemento: mismo ? previo.elemento || 0 : 0, resp: respuestas(r.caso, mismo ? previo.resp : null) };
        guardar(); pintar(); tic(); window.scrollTo({ top: 0 });
      } catch (err) { aviso.hidden = false; aviso.textContent = err.message; btn.disabled = false; btn.textContent = 'Empezar el examen'; }
    } },
      h('label', { for: 'codigo' }, h('b', 'Tu código de alumno')), input,
      h('p#ayuda-codigo', { style: 'margin:0;font-size:15px;color:var(--tinta-2)' }, 'Te lo da el profesor. Si recargas la página o se va la conexión, no pierdes lo que llevas hecho.'),
      btn, aviso);
    raiz.replaceChildren(cabecera(),
      h('div.contenido', { style: 'max-width:70ch' },
        h('p', 'Son ', h('b', 'cuatro bloques'), ', los mismos del simulacro: los elementos del armario, los medios y los conectores, hacer el latiguillo y lo que dice el tester. Puedes pasar de un bloque a otro y cambiar tus respuestas hasta que entregues.'),
        h('ul',
          h('li', 'Durante el examen la página no te dice si algo está bien o mal.'),
          h('li', 'El latiguillo se hace como en la práctica: hilos a sus pines, crimpar y tester. Si un hilo está mal, el cable no vale: corta ese conector y repítelo.'),
          h('li', 'El botón «Entregar el examen» está en el último bloque. Al entregar verás tu nota.'),
          h('li', 'El cronómetro está siempre arriba. Cuando se acabe el tiempo, se entrega solo lo que tengas.'))),
      form);
  }

  // ---------- Examen ----------
  const barra = h('div.sm-barra'), cuerpo = h('div.sm-cuerpo'), pie = h('div.sm-pie');
  const hechas = b => {
    const r = s.resp, it = s.caso.b2.items;
    if (b === 0) return s.caso.b1.funcion ? [r.b1.filter(Boolean).length + r.b1f.filter(Boolean).length, r.b1.length * 2] : [r.b1.filter(Boolean).length, r.b1.length];
    if (b === 1) return [it.reduce((n, x, i) => n + clavesPieza(x, s.caso.b2.uso).filter(k => r.b2[i][k]).length, 0), it.reduce((n, x) => n + clavesPieza(x, s.caso.b2.uso).length, 0)];
    if (b === 2) return [r.b3.filter(c => c.crimpado[0] && c.crimpado[1]).length, r.b3.length];
    return [r.b4.reduce((n, x) => n + (x.que ? 1 : 0) + (x.causa ? 1 : 0), 0), r.b4.length * 2];
  };
  function pintarBarra() {
    barra.replaceChildren(h('span.chip', s.alumno || s.codigo), cron,
      h('nav.sm-pestanas', { 'aria-label': 'Bloques' }, TITULOS.map((t, i) => { const [n, de] = hechas(i);
        return h('button' + (i === s.bloque ? '.actual' : ''), { type: 'button', onclick: () => irA(i), 'aria-current': i === s.bloque ? 'step' : null }, h('b', String(i + 1)), h('span', t), h('small', n === de ? '✓' : `${n}/${de}`)); })));
  }
  function irA(i) { s.bloque = i; guardar(); pintarExamen(); barra.scrollIntoView({ block: 'nearest' }); }
  const aviso = h('div');
  function pintarPie() {
    const b = s.bloque;
    pie.replaceChildren(h('div.sm-fila',
      b > 0 ? h('button.btn.sec', { type: 'button', onclick: () => irA(b - 1) }, `← Volver al bloque ${b}`) : null,
      b < 3 ? h('button.btn.azul', { type: 'button', onclick: () => irA(b + 1) }, `Pasar al bloque ${b + 2} →`)
        : h('button.btn.azul', { type: 'button', onclick: confirmar }, 'Entregar el examen')), aviso);
  }
  const cambio = () => { guardar(); pintarBarra(); };
  /** Un desplegable: guarda en destino[clave] lo elegido. */
  const elegir = (texto, opciones, destino, clave) => {
    const sel = h('select', { 'aria-label': texto }, h('option', { value: '' }, 'Elige…'), opciones.map(([v, t]) => h('option', { value: v, selected: destino[clave] === v }, t)));
    sel.addEventListener('change', () => { destino[clave] = sel.value || null; cambio(); });
    return h('label.sm-pregunta', h('span', texto), sel);
  };

  function pintarExamen() {
    if (!raiz.contains(barra)) raiz.replaceChildren(barra, h('section.tarjeta.sm-bloque', cuerpo), pie);
    pintarBarra(); pintarPie();
    const b = s.bloque, P = s.puntos || PUNTOS;
    if (visor) visor.activo(b === 0);
    const cab = h('h2', h('span.etiqueta', `Bloque ${b + 1} · ${nota(P['b' + (b + 1)])} puntos`), ' ' + TITULOS[b]);
    if (b === 0) cuerpo.replaceChildren(cab, bloqueArmario());
    if (b === 1) cuerpo.replaceChildren(cab, h('p', `${s.caso.b2.items.length} piezas. Mira cada dibujo (y lo que pone en la cubierta) y contesta. Ojo: las opciones de cada lista no salen siempre en el mismo orden.`),
      h('div.sm-piezas', s.caso.b2.items.map((it, i) => h('div.sm-pieza', h('p.sm-num', `Pieza ${i + 1}`), h('div.sm-lienzo-pieza', { html: dibujoPieza(it) }),
        clavesPieza(it, s.caso.b2.uso).map(k => elegir(`Pieza ${i + 1}: ${PREGUNTA_PIEZA[k]}`, desordenar(LISTAS[k], `${s.casoId}-${i}-${k}`), s.resp.b2[i], k))))));
    if (b === 2) cuerpo.replaceChildren(cab,
      h('p', s.caso.b3.cables.length > 1 ? 'Dos latiguillos, cada uno con su norma. ' : '', 'Se hace como en la práctica: mete los hilos en los dos conectores, crimpa y pasa el tester. Un latiguillo solo cuenta si está crimpado y los 8 hilos de cada conector están en su sitio; si te has equivocado, corta ese conector y repítelo.'),
      ...bloqueCables());
    if (b === 3) cuerpo.replaceChildren(cab, h('p', `${s.caso.b4.lecturas.length} cables pasados por el tester. En cada fila, a la izquierda está el pin del extremo 1 y a la derecha las luces que se encienden en el extremo 2.`),
      h('div.sm-testers', s.caso.b4.lecturas.map((luces, i) => h('div.sm-caso', h('p.sm-num', `Cable ${i + 1}`), tester(luces, true),
        elegir(`Cable ${i + 1}: ¿qué le pasa?`, OPCIONES_LECTURA, s.resp.b4[i], 'que'), elegir(`Cable ${i + 1}: ¿cuál es la causa?`, OPCIONES_CAUSA, s.resp.b4[i], 'causa')))));
  }

  /* --- Bloque 1: el armario en 3D, como en el simulacro --- */
  const lienzo = h('canvas.sm-lienzo', { 'aria-label': 'Armario rack del aula en 3D. El elemento por el que se pregunta tiene el contorno naranja.' });
  const marca = h('div.sm-marca', { 'aria-hidden': 'true' }, h('span', '?'));
  const marco = h('div.sm-rack', lienzo, marca, h('p.sm-ayuda', 'Arrastra para girar · rueda para acercar'));
  function bloqueArmario() {
    const el = s.caso.b1.elementos, n = Math.min(s.elemento || 0, el.length - 1), f = !!s.caso.b1.funcion;
    if (!visorPromesa) visorPromesa = crearVisorRack(lienzo, marca).then(v => {
      visor = v;
      if (!v) { marco.replaceChildren(h('p.aviso', 'Este navegador no puede mostrar el armario en 3D. Avisa al profesor.')); return; }
      if (!s) { v.activo(false); return; }
      v.activo(s.bloque === 0); v.resaltar(s.caso.b1.elementos[Math.min(s.elemento || 0, el.length - 1)], 10);
    });
    else if (visor) { visor.activo(true); visor.resaltar(el[n]); }
    const marcar = i => { if (n === i) return; s.elemento = i; guardar(); pintarExamen(); };
    return h('div.sm-armario', marco,
      h('div.sm-lado', h('p', `${el.length} elementos del armario del aula. Elige uno: se marca en naranja. Di qué es${f ? ' y para qué sirve' : ''}.`),
        h('div.sm-elementos', el.map((_, i) => h('button' + (i === n ? '.actual' : '') + (s.resp.b1[i] && (!f || s.resp.b1f[i]) ? '.hecho' : ''), { type: 'button', onclick: () => marcar(i) }, `Elemento ${i + 1}`))),
        h('div.sm-caso', h('p.sm-num', `Elemento ${n + 1}`), elegir(`Elemento ${n + 1}: ¿qué es?`, OPCIONES_NOMBRE, s.resp.b1, n),
          f ? elegir(`Elemento ${n + 1}: ¿para qué sirve?`, OPCIONES_FUNCION, s.resp.b1f, n) : null),
        n < el.length - 1 ? h('button.btn.sec.peq', { type: 'button', onclick: () => marcar(n + 1) }, `Elemento ${n + 2} →`) : null));
  }

  /* --- Bloque 3: la parte 1 de «Haz el latiguillo», en modo examen. Se crean una vez y se quedan montados --- */
  function bloqueCables() {
    if (!cables) cables = s.caso.b3.cables.map((c, i) => parteHacer({ examen: {
      tarea: TAREAS.find(t => t.id === 'directo' + c.norma), estado: s.resp.b3[i], titulo: s.caso.b3.cables.length > 1 ? `Latiguillo ${i + 1}` : 'Latiguillo',
      alCambiar: est => { if (!s || enviando || congelada) return; s.resp.b3[i] = est; cambio(); } } }));
    return cables.map(c => c.el);
  }

  // ---------- Entrega ----------
  function confirmar() {
    const faltan = TITULOS.map((t, i) => { const [n, de] = hechas(i); return n === de ? null : `bloque ${i + 1} (${n} de ${de})`; }).filter(Boolean);
    const dlg = h('dialog',
      h('h2', '¿Entregar el examen?'),
      faltan.length ? h('p', h('b', 'Te faltan cosas en: '), faltan.join(', ') + '.') : h('p', 'Has completado los cuatro bloques.'),
      h('p', 'Después ya no podrás cambiar nada.'),
      h('div.sm-fila', { style: 'justify-content:flex-end' },
        h('button.btn.sec', { type: 'button', onclick: () => dlg.close() }, 'Seguir con el examen'),
        h('button.btn.azul', { type: 'button', onclick: () => { dlg.close(); enviar(false); } }, 'Entregar')));
    dlg.addEventListener('close', () => dlg.remove());
    document.body.append(dlg); dlg.showModal();
  }
  /** Lo que se envía: solo lo que ha hecho el alumno. */
  const respuesta = () => ({ b1: s.resp.b1.slice(), b1f: s.resp.b1f.slice(), b2: s.resp.b2.map(x => ({ ...x })),
    b3: s.resp.b3.map(c => ({ e1: c.extremos[0].slice(), e2: c.extremos[1].slice(), crimpado: c.crimpado.slice(), cortes: c.cortes || 0 })), b4: s.resp.b4.map(x => ({ ...x })) });
  async function enviar(automatico) {
    if (enviando || !s) return;
    enviando = true;
    // Al acabar el tiempo el examen se cierra: se envía lo que había en ese momento y ya no se puede tocar
    if (automatico && !congelada) { congelada = respuesta(); cerrarPiezas(); }
    const espera = h('div.mensaje', { role: 'status' }, automatico ? 'Se ha acabado el tiempo: entregando lo que tienes…' : 'Enviando…');
    if (congelada) raiz.replaceChildren(cabecera(), espera); else aviso.replaceChildren(espera);
    try {
      const r = await llamar('examen-entregar', { codigo: s.codigo, casoId: s.casoId, respuesta: congelada || respuesta(), automatica: !!automatico }, ID_EXAMEN);
      const P = s.puntos || PUNTOS;
      s = null; progreso.set(CLAVE, undefined); cerrarPiezas();
      pintarResultado(r, P);
    } catch (err) {
      enviando = false;
      if (err.definitivo) {   // el servidor ya no admite esta entrega: se cierra la sesión de este navegador para no insistir
        s = null; congelada = null; progreso.set(CLAVE, undefined); cerrarPiezas(); cron.hidden = true;
        raiz.replaceChildren(cabecera(), h('div.mensaje.error', { role: 'alert' }, err.message), h('div.sm-fila', h('button.btn.sec', { type: 'button', onclick: pintarInicio }, 'Volver a la pantalla del código')));
        return;
      }
      espera.className = 'mensaje error';
      if (congelada) { espera.textContent = err.message + ' Tus respuestas están guardadas en este navegador. No cierres la página.';
        raiz.append(h('div.sm-fila', h('button.btn.azul', { type: 'button', onclick: () => enviar(true) }, 'Volver a intentar la entrega'))); }
      else espera.textContent = err.message + ' Tus respuestas siguen guardadas en este navegador: vuelve a pulsar «Entregar el examen».';
    }
  }
  function cerrarPiezas() { if (cables) { cables.forEach(c => c.destruir()); cables = null; } if (visor) visor.activo(false); }
  function pintarResultado(r, P) {
    cron.hidden = true;
    const partes = [cabecera(), h('div.mensaje.ok', { style: 'margin-bottom:16px' }, 'Examen entregado. Ya está guardado en la hoja del profesor.')];
    if (r.nota !== undefined) partes.push(h('section.tarjeta.sm-resumen',
      h('span.etiqueta', 'Nota de la parte práctica'), h('p.ex2-nota', nota(r.nota), h('small', ' / 10')),
      h('table', h('thead', h('tr', h('th', 'Bloque'), h('th', 'Nota'), h('th', 'Aciertos'))),
        h('tbody', (r.bloques || []).map((b, i) => h('tr', h('td', `${i + 1}. ${b.titulo}`), h('td', `${nota(b.nota)} / ${nota(b.max)}`), h('td', `${b.aciertos} de ${b.total}`))))),
      h('p.sm-nota', 'Esta es la nota de la parte práctica. La teoría va aparte, en el test.')));
    // Como en el simulacro: de cada bloque, los fallos con lo que se contestó (y la buena y el porqué, si el profesor la enseña)
    if (r.detalle) {
      const texto = (q, v) => v === null || v === undefined || v === '' ? 'sin contestar' : q.tipo === 'cable' ? v : ((LISTAS[q.tipo] || []).find(o => o[0] === v) || [0, v])[1];
      const porque = q => { const b = q.buena, de = (l, id) => (l.find(o => o[0] === id) || [0, ''])[1];
        if (q.tipo === 'nombre') return ELEMENTOS[b] ? ELEMENTOS[b].porque : '';
        if (q.tipo === 'funcion') return ELEMENTOS[b] ? `${ELEMENTOS[b].nombre}: ${ELEMENTOS[b].funcion.toLowerCase()}.` : '';
        if (q.tipo === 'conector') return CONECTORES[b] ? CONECTORES[b].porque : '';
        if (q.tipo === 'pantalla' || q.tipo === 'cat') return 'Viene impreso en la cubierta del cable.';
        if (q.tipo === 'medio' || q.tipo === 'uso') return `${de(OPCIONES_MEDIO, b)}: ${de(OPCIONES_USO_MEDIO, b).toLowerCase()}.`;
        if (q.tipo === 'lectura' || q.tipo === 'causa') return `${de(OPCIONES_LECTURA, b)}: ${de(OPCIONES_CAUSA, b).toLowerCase()}.`;
        return ''; };
      const fila = q => h('li.sm-fallo', h('p', h('strong', q.que)), 'tuya' in q ? h('p', 'Tu respuesta: ', h('span.ko', texto(q, q.tuya))) : null,
        'buena' in q ? h('p', 'La buena: ', h('span.ok', texto(q, q.buena))) : null, 'buena' in q && porque(q) ? h('p.sm-porque', porque(q)) : null);
      r.detalle.forEach((qs, i) => { const fallos = qs.filter(q => !q.ok), b = (r.bloques || [])[i];
        partes.push(h('section.tarjeta.sm-correccion', h('h2', h('span.etiqueta', b ? `Bloque ${i + 1} · ${nota(b.nota)} / ${nota(b.max)}` : `Bloque ${i + 1}`), ' ' + TITULOS[i]),
          fallos.length ? h('ol', fallos.map(fila)) : h('p.ok', 'Todo bien en este bloque.'),
          i === 2 ? h('p.sm-nota', 'Un latiguillo solo cuenta si está crimpado y los 8 hilos de cada conector siguen la norma que se pedía.') : null)); });
    }
    partes.push(h('div.sm-fila.sm-finales', h('a.btn.sec', { href: '#/' }, 'Volver al inicio')));
    raiz.replaceChildren(...partes);
    window.scrollTo({ top: 0 });
  }

  function pintar() { if (!s) pintarInicio(); else { s.resp = respuestas(s.caso, s.resp); pintarExamen(); } }

  return { el: h('section.sm-pagina', raiz), montado() { pintar(); tic(); },
    destruir() { clearInterval(intervalo); cerrarPiezas(); if (visor) visor.destruir(); document.querySelectorAll('dialog[open]').forEach(d => d.close()); } };
}
