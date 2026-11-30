// simulacro.js — «Simulacro del examen del Tema 2» (Redes locales, 1.º SMR). Sin nota y sin guardar nada.
// 30 minutos, cuatro bloques seguidos sin corrección, y al entregar la nota de cada bloque con la explicación de cada fallo.
import { h } from '../util.js';
import { HILOS } from '../practica/Latiguillo.js';
import { crearSimulacro, preguntas, corregir, TITULOS } from '../practica/Simulacro.js';
import { dibujoPieza } from './simulacroDibujos.js';
import { crearVisorRack } from './rackVisor.js';

const MINUTOS = 30;
const semillaNueva = () => 1000 + Math.floor(Math.random() * 9000);
const coma = n => n.toFixed(2).replace('.', ',').replace(/,00$/, '').replace(/(,\d)0$/, '$1');
const hilo = id => h('span.lt-hilo', { 'data-hilo': id, title: HILOS[id] });
// El tester, como en «Haz el latiguillo», pero sin marcar en rojo las filas raras: eso es lo que hay que descubrir.
const tester = luces => h('div.lt-tester', { role: 'img', 'aria-label': 'Tester: ' + luces.map((l, i) => `${i + 1} con ${l.join(' y ') || 'ninguno'}`).join(', ') },
  luces.map((l, i) => h('div.lt-fila', h('span.lt-led.on', String(i + 1)), h('span.lt-cable'), Array.from({ length: 8 }, (_, j) => h('span.lt-led' + (l.includes(j + 1) ? '.on' : ''), String(j + 1))))));

export function vistaSimulacro() {
  let sim, B, resp = {}, fase = 'inicio', bloque = 0, fin = 0, reloj = 0, visor = null, visorPromesa = null, elemento = 0, confirmando = false;
  const raiz = h('div.sm');
  const pedida = Number(new URLSearchParams(location.hash.split('?')[1] || '').get('caso'));

  /* ---------- Inicio ---------- */
  function inicio(semilla) {
    fase = 'inicio';
    parar();
    const campo = h('input#sm-caso', { type: 'number', min: 1, max: 99999, value: semilla, inputmode: 'numeric' });
    raiz.replaceChildren(
      h('div.inicio-cab', h('span.etiqueta', 'Tema 2 · Secciones 1, 2 y 4'), h('h1', 'Simulacro del examen del Tema 2'),
        h('p.lead', 'Como el examen: 30 minutos y cuatro bloques de 2,5 puntos seguidos, sin correcciones ni pistas por el camino. Al entregar verás la nota de cada bloque y por qué está mal cada fallo. No se guarda nada y no cuenta para la nota.')),
      h('section.tarjeta.sm-inicio',
        h('ol.sm-lista-bloques', TITULOS.map(t => h('li', t, h('span', ' · 2,5 puntos')))),
        h('p', 'Cada número de caso da siempre el mismo simulacro: si queréis hacer todos el mismo, poned el mismo número.'),
        h('div.sm-fila', h('label', { for: 'sm-caso' }, 'Caso'), campo,
          h('button.btn', { type: 'button', onclick: () => empezar(Number(campo.value) || semillaNueva()) }, `Empezar (${MINUTOS} minutos)`),
          h('button.btn.sec', { type: 'button', onclick: () => { campo.value = semillaNueva(); } }, 'Otro número'))));
  }

  /* ---------- Examen ---------- */
  function empezar(semilla) {
    sim = crearSimulacro(semilla); B = preguntas(sim); resp = {}; bloque = 0; elemento = 0; confirmando = false; fase = 'examen';
    history.replaceState(null, '', '#/simulacro?caso=' + semilla);
    fin = Date.now() + MINUTOS * 60000;
    clearInterval(reloj); reloj = setInterval(tic, 500);
    pintarExamen(); window.scrollTo({ top: 0 });
  }
  const cron = h('span.sm-reloj', { role: 'timer', 'aria-live': 'off' });
  function tic() {
    const queda = Math.max(0, fin - Date.now()), s = Math.ceil(queda / 1000);
    cron.textContent = `${String(Math.floor(s / 60)).padStart(2, '0')}:${String(s % 60).padStart(2, '0')}`;
    cron.classList.toggle('poco', s <= 300);
    if (queda <= 0 && fase === 'examen') entregar(true);
  }
  const contestada = q => q.tipo === 'orden' ? Array.isArray(resp[q.id]) && resp[q.id].every(Boolean) : !!resp[q.id];
  const pendientes = b => B[b].filter(q => !contestada(q)).length;

  const barra = h('div.sm-barra'), cuerpo = h('div.sm-cuerpo'), pie = h('div.sm-pie');
  function pintarBarra() {
    barra.replaceChildren(
      h('span.chip', 'Caso ' + sim.semilla), cron,
      h('nav.sm-pestanas', { 'aria-label': 'Bloques' }, TITULOS.map((t, i) => h('button' + (i === bloque ? '.actual' : ''), { type: 'button', onclick: () => irA(i), 'aria-current': i === bloque ? 'step' : null },
        h('b', String(i + 1)), h('span', t), h('small', pendientes(i) ? `${B[i].length - pendientes(i)}/${B[i].length}` : '✓')))));
  }
  function irA(i) { bloque = i; confirmando = false; pintarExamen(); barra.scrollIntoView({ block: 'nearest' }); }
  function pintarPie() {
    const total = B.reduce((s, _, i) => s + pendientes(i), 0);
    pie.replaceChildren(confirmando
      ? h('div.sm-confirmar', h('p', total ? `Te quedan ${total} pregunta${total === 1 ? '' : 's'} sin contestar. ¿Entregas ya?` : '¿Entregas el simulacro?'),
        h('button.btn', { type: 'button', onclick: () => entregar(false) }, 'Sí, entregar'), h('button.btn.sec', { type: 'button', onclick: () => { confirmando = false; pintarPie(); } }, 'Seguir'))
      : h('div.sm-fila',
        h('button.btn.sec', { type: 'button', disabled: bloque === 0, onclick: () => irA(bloque - 1) }, '◀ Bloque anterior'),
        bloque < 3 ? h('button.btn', { type: 'button', onclick: () => irA(bloque + 1) }, 'Siguiente bloque ▶') : null,
        h('button.btn.' + (bloque === 3 ? 'azul' : 'sec'), { type: 'button', onclick: () => { confirmando = true; pintarPie(); } }, 'Entregar')));
  }
  const elegir = (q, al) => {
    const sel = h('select', { 'aria-label': q.texto }, h('option', { value: '' }, 'Elige…'), q.opciones.map(([v, t]) => h('option', { value: v, selected: resp[q.id] === v }, t)));
    sel.addEventListener('change', () => { resp[q.id] = sel.value; pintarBarra(); pintarPie(); if (al) al(); });
    sel.addEventListener('focus', () => al && al('foco'));
    return h('label.sm-pregunta', h('span', q.texto), sel);
  };

  function pintarExamen() {
    if (!raiz.contains(barra)) raiz.replaceChildren(barra, h('section.tarjeta.sm-bloque', cuerpo), pie);
    pintarBarra(); pintarPie();
    if (visor) visor.activo(bloque === 0);
    const cab = h('h2', h('span.etiqueta', `Bloque ${bloque + 1} · 2,5 puntos`), ' ' + TITULOS[bloque]);
    if (bloque === 0) cuerpo.replaceChildren(cab, bloqueArmario());
    if (bloque === 1) cuerpo.replaceChildren(cab, h('p', 'Cinco piezas. Mira cada dibujo (y lo que pone en la cubierta) y contesta.'), h('div.sm-piezas', sim.b2.items.map((it, i) => h('div.sm-pieza', h('p.sm-num', `Pieza ${i + 1}`), h('div.sm-lienzo-pieza', { html: dibujoPieza(it) }), B[1].filter(q => q.item === i).map(q => elegir(q))))));
    if (bloque === 2) cuerpo.replaceChildren(cab, h('p.sm-nota', 'Con la pestaña hacia abajo y la abertura del cable mirando hacia ti, el pin 1 es el de la izquierda. Arrastra cada hilo a su pin (o tócalo y después toca el pin).'),
      ...B[2].map(q => q.tipo === 'orden' ? ordenar(q) : h('div.sm-caso', elegir(q))));
    if (bloque === 3) cuerpo.replaceChildren(cab, h('p', 'Cinco cables pasados por el tester. En cada fila, a la izquierda está el pin del extremo 1 y a la derecha las luces que se encienden en el extremo 2.'),
      h('div.sm-testers', sim.b4.lecturas.map((l, i) => h('div.sm-caso', h('p.sm-num', `Cable ${i + 1}`), tester(l.luces), B[3].filter(q => q.lectura === i).map(q => elegir(q))))));
  }

  /* --- Bloque 1: el armario en 3D --- */
  const lienzo = h('canvas.sm-lienzo', { 'aria-label': 'Armario rack del aula en 3D. El elemento por el que se pregunta tiene el contorno naranja.' });
  const marca = h('div.sm-marca', { 'aria-hidden': 'true' }, h('span', '?'));
  const marco = h('div.sm-rack', lienzo, marca, h('p.sm-ayuda', 'Arrastra para girar · rueda para acercar'));
  function bloqueArmario() {
    if (!visorPromesa) visorPromesa = crearVisorRack(lienzo, marca).then(v => {
      visor = v;
      if (!v) { marco.replaceChildren(h('p.aviso', 'Este navegador no puede mostrar el armario en 3D. Prueba con otro navegador o en otro ordenador.')); return; }
      v.activo(fase === 'examen' && bloque === 0); v.resaltar(sim.b1.elementos[elemento], 10);
    });
    else if (visor) { visor.activo(true); visor.resaltar(sim.b1.elementos[elemento]); }
    const marcar = i => { if (elemento === i) return; elemento = i; if (visor) visor.resaltar(sim.b1.elementos[i]); pintarExamen(); };
    const chips = h('div.sm-elementos', sim.b1.elementos.map((_, i) => {
      const hechas = B[0].filter(q => q.elemento === i).every(contestada);
      return h('button' + (i === elemento ? '.actual' : '') + (hechas ? '.hecho' : ''), { type: 'button', onclick: () => marcar(i) }, `Elemento ${i + 1}`);
    }));
    const qs = B[0].filter(q => q.elemento === elemento).map(q => elegir(q));
    return h('div.sm-armario', marco,
      h('div.sm-lado', h('p', 'Cinco elementos del armario del aula. Elige uno: se marca en naranja. Di qué es y para qué sirve.'), chips,
        h('div.sm-caso', h('p.sm-num', `Elemento ${elemento + 1}`), ...qs),
        h('div.sm-caso', elegir(B[0].find(q => q.id === 'b1-sai')))));
  }

  /* --- Bloque 3: ordenar los hilos arrastrando --- */
  function ordenar(q) {
    if (!Array.isArray(resp[q.id])) resp[q.id] = Array(8).fill(null);
    const puestos = resp[q.id];
    let elegido = null;   // { id, desde: índice del pin o null si está en la bandeja }
    const caja = h('div.sm-orden'), bandeja = h('div.sm-bandeja', { 'aria-label': 'Hilos sin colocar' }), pines = h('div.sm-pines');
    const cambiar = () => { pintar(); pintarBarra(); pintarPie(); };
    function poner(pin) {
      if (!elegido) return;
      const { id, desde } = elegido, antes = puestos[pin];
      if (desde !== null) puestos[desde] = antes || null;   // si el pin estaba ocupado, se intercambian
      puestos[pin] = id; elegido = null; cambiar();
    }
    function quitar(pin) { puestos[pin] = null; elegido = null; cambiar(); }
    function ficha(id, desde) {
      const b = h('button.sm-ficha' + (elegido && elegido.id === id ? '.elegida' : ''), { type: 'button', 'data-hilo': id, 'aria-label': HILOS[id] + (desde === null ? '' : ` (en el pin ${desde + 1}; tócalo para moverlo)`) }, hilo(id), h('span', HILOS[id]));
      b.addEventListener('click', ev => { if (b.dataset.arrastrado) { delete b.dataset.arrastrado; return; } ev.stopPropagation();
        if (desde === null && elegido && elegido.desde !== null) { quitar(elegido.desde); return; }   // un hilo de un pin, a la bandeja
        elegido = elegido && elegido.id === id ? null : { id, desde }; pintar(); });
      // arrastrar con ratón, dedo o lápiz
      b.addEventListener('pointerdown', ev => {
        if (ev.button > 0) return;
        const x0 = ev.clientX, y0 = ev.clientY; let fantasma = null;
        const mover = e => {
          if (!fantasma && Math.hypot(e.clientX - x0, e.clientY - y0) < 6) return;
          if (!fantasma) { fantasma = b.cloneNode(true); fantasma.classList.add('sm-fantasma'); document.body.append(fantasma); b.classList.add('arrastrando'); }
          fantasma.style.transform = `translate(${e.clientX - 20}px, ${e.clientY - 18}px)`;
          pines.querySelectorAll('.sm-pin').forEach(p => { const r = p.getBoundingClientRect(); p.classList.toggle('sobre', e.clientX >= r.left && e.clientX <= r.right && e.clientY >= r.top && e.clientY <= r.bottom); });
        };
        const soltar = e => {
          removeEventListener('pointermove', mover); removeEventListener('pointerup', soltar); removeEventListener('pointercancel', soltar);
          if (!fantasma) return;
          fantasma.remove(); b.classList.remove('arrastrando'); b.dataset.arrastrado = '1';
          const destino = [...pines.querySelectorAll('.sm-pin')].findIndex(p => { const r = p.getBoundingClientRect(); return e.clientX >= r.left && e.clientX <= r.right && e.clientY >= r.top && e.clientY <= r.bottom; });
          elegido = { id, desde };
          if (destino >= 0) poner(destino);
          else if (desde !== null && bandeja.contains(document.elementFromPoint(e.clientX, e.clientY))) quitar(desde);
          else { elegido = null; pintar(); }
        };
        addEventListener('pointermove', mover); addEventListener('pointerup', soltar); addEventListener('pointercancel', soltar);
      });
      return b;
    }
    function pintar() {
      const sueltos = q.hilos.filter(id => !puestos.includes(id));
      bandeja.replaceChildren(...(sueltos.length ? sueltos.map(id => ficha(id, null)) : [h('span.sm-vacia', 'Todos los hilos están colocados')]));
      pines.replaceChildren(...puestos.map((id, i) => {
        const p = h('div.sm-pin' + (id ? '.lleno' : '') + (elegido ? '.libre' : ''), { role: 'button', tabindex: 0, 'aria-label': `Pin ${i + 1}` + (id ? ': ' + HILOS[id] : ', vacío') },
          h('b', String(i + 1)), id ? ficha(id, i) : h('span.sm-hueco', '·'));
        const pulsar = () => { if (elegido) poner(i); };
        p.addEventListener('click', pulsar);
        p.addEventListener('keydown', ev => { if (ev.key === 'Enter' || ev.key === ' ') { ev.preventDefault(); pulsar(); } });
        return p;
      }));
    }
    bandeja.addEventListener('click', () => { if (elegido && elegido.desde !== null) quitar(elegido.desde); });
    pintar();
    caja.append(h('p.sm-num', q.texto), h('div.sm-rj45', pines, h('div.sm-pestana', 'pestaña hacia abajo')), bandeja,
      h('button.btn.sec.peq', { type: 'button', onclick: () => { puestos.fill(null); elegido = null; cambiar(); } }, 'Vaciar los pines'));
    return caja;
  }

  /* ---------- Entregar y corregir ---------- */
  function entregar(porTiempo) {
    if (fase !== 'examen') return;
    fase = 'fin'; parar();
    const r = corregir(sim, resp), total = Math.round(r.reduce((s, b) => s + b.nota, 0) * 100) / 100;
    const usado = Math.min(MINUTOS * 60, Math.round((MINUTOS * 60000 - Math.max(0, fin - Date.now())) / 1000));
    const fila = d => h('li.sm-fallo',
      h('p', h('strong', d.q.texto)),
      h('p', 'Tu respuesta: ', h('span.ko', d.tuya)),
      h('p', 'La buena: ', h('span.ok', d.buena)),
      h('p.sm-porque', d.porque));
    raiz.replaceChildren(
      h('div.inicio-cab', h('span.etiqueta', 'Simulacro del Tema 2 · Caso ' + sim.semilla), h('h1', `${coma(total)} sobre 10`),
        h('p.lead', (porTiempo ? 'Se acabó el tiempo: se ha corregido lo que tenías contestado. ' : '') + `Tiempo usado: ${Math.floor(usado / 60)} min ${usado % 60} s. Debajo, la nota de cada bloque y por qué está mal cada fallo.`)),
      h('section.tarjeta.sm-resumen', h('table', h('thead', h('tr', h('th', 'Bloque'), h('th', 'Nota'), h('th', 'Aciertos'))),
        h('tbody', r.map(b => h('tr', h('td', `${b.bloque + 1}. ${b.titulo}`), h('td', `${coma(b.nota)} / 2,5`), h('td', `${b.detalle.filter(d => d.ok).length} de ${b.detalle.length}`)))),
        h('tfoot', h('tr', h('td', 'Total'), h('td', `${coma(total)} / 10`), h('td', ''))))),
      ...r.map(b => {
        const fallos = b.detalle.filter(d => !d.ok);
        return h('section.tarjeta.sm-correccion', h('h2', h('span.etiqueta', `Bloque ${b.bloque + 1} · ${coma(b.nota)} / 2,5`), ' ' + b.titulo),
          fallos.length ? h('ol', fallos.map(fila)) : h('p.ok', 'Todo bien en este bloque.'),
          b.bloque === 2 ? h('p.sm-nota', 'Cada norma vale 1 punto y solo cuenta si los 8 hilos están en su sitio: un hilo mal en un conector ya es un cable mal hecho.') : null);
      }),
      h('div.sm-fila.sm-finales',
        h('button.btn', { type: 'button', onclick: () => inicio(semillaNueva()) }, 'Otro simulacro'),
        h('button.btn.sec', { type: 'button', onclick: () => empezar(sim.semilla) }, 'Repetir este caso')));
    window.scrollTo({ top: 0 });
  }
  function parar() { clearInterval(reloj); if (visor) visor.activo(false); }

  inicio(pedida > 0 ? pedida : semillaNueva());
  return { el: h('section.sm-pagina', raiz), destruir() { parar(); if (visor) visor.destruir(); } };
}
