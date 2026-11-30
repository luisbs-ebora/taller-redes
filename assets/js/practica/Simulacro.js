// Simulacro.js — «Simulacro del examen del Tema 2» (Redes locales, 1.º SMR). Solo secciones 1, 2 y 4 del tema.
// Cuatro bloques de 2,5 puntos, sin corrección hasta entregar. Todo sale de una semilla.
import { azar } from './Analiza.js';
import { HILOS, T568A, T568B } from './Latiguillo.js';

const barajar = (r, lista) => { const l = [...lista]; for (let i = l.length - 1; i > 0; i--) { const j = r.n(0, i); [l[i], l[j]] = [l[j], l[i]]; } return l; };
const saca = (r, lista, n) => barajar(r, lista).slice(0, n);

// ---------- Bloque 1 · El armario (sección 1, apartados 3.3 y 4) ----------
export const ELEMENTOS = {
  panel: { nombre: 'Panel de parcheo', funcion: 'Termina los cables fijos que llegan de las tomas; por delante se conectan los latiguillos',
    porque: 'Es el panel de parcheo, arriba del todo: por detrás le llegan los cables fijos de las tomas (conexión IDC) y por delante se conectan los latiguillos. Cada puerto lleva el número de su toma.' },
  pasahilos: { nombre: 'Pasahilos (guiacables)', funcion: 'Ordena los latiguillos entre el panel y el switch',
    porque: 'Es el pasahilos: un panel de 1 U con anillas para llevar ordenados los latiguillos entre el panel de parcheo y el switch.' },
  switch: { nombre: 'Switch', funcion: 'Conecta todas las tomas entre sí y con el router',
    porque: 'Es el switch (azul, con 24 puertos): conecta todas las tomas entre sí y con el router. Va debajo del panel y el pasahilos para que los latiguillos sean cortos.' },
  bandeja: { nombre: 'Bandeja', funcion: 'Estante para equipos que no son de rack, como el router del operador',
    porque: 'Es la bandeja: un estante para los equipos que no son de rack. Encima está el router del operador.' },
  regleta: { nombre: 'Regleta (PDU)', funcion: 'Da enchufes a los equipos del armario, con interruptor y protección',
    porque: 'Es la regleta (PDU), abajo del todo: los enchufes de los equipos del armario, con interruptor y protección.' },
  sai: { nombre: 'SAI de rack', funcion: 'Mantiene los equipos encendidos durante un corte de luz',
    porque: 'Es el SAI de rack (2 U): mantiene la red encendida durante un corte de luz. Pesa mucho, por eso va abajo.' },
  tuerca: { nombre: 'Tuerca enjaulada', funcion: 'Se encaja en los agujeros cuadrados del raíl para atornillar los equipos',
    porque: 'Es una tuerca enjaulada: una tuerca dentro de una jaula metálica que se encaja en los agujeros cuadrados del raíl. En ella se rosca el tornillo que sujeta el equipo.' },
};
const NOMBRES_EXTRA = { servidor: 'Servidor', canaleta: 'Canaleta' };
const FUNCIONES_EXTRA = { servidor: 'Equipo de 1 U o más con raíles para sacarlo como un cajón', canaleta: 'Conducto de PVC con tapa por el que van los cables por la pared' };
export const OPCIONES_NOMBRE = [...Object.entries(ELEMENTOS).map(([id, e]) => [id, e.nombre]), ...Object.entries(NOMBRES_EXTRA)].sort((a, b) => a[1].localeCompare(b[1]));
export const OPCIONES_FUNCION = [...Object.entries(ELEMENTOS).map(([id, e]) => [id, e.funcion]), ...Object.entries(FUNCIONES_EXTRA)].sort((a, b) => a[1].localeCompare(b[1]));
export const PREGUNTA_SAI = {
  texto: '¿Dónde va el SAI en el armario y por qué?',
  opciones: [
    ['abajo', 'Abajo del todo: pesa mucho, y con el peso abajo el armario no vuelca'],
    ['arriba', 'Arriba del todo, junto al panel, para que los latiguillos sean cortos'],
    ['medio', 'En el centro, para repartir el peso entre los dos raíles'],
    ['fuera', 'Fuera del armario: un SAI no se puede montar en un rack'],
  ],
  buena: 'abajo',
  porque: 'Orden habitual de arriba abajo: panel, pasahilos, switch, bandeja… y abajo del todo lo más pesado (el SAI) y la regleta. Así los latiguillos son cortos y el peso queda abajo, para que el armario no vuelque.',
};

// ---------- Bloque 2 · Medios y conectores (sección 2 y sección 4, apartados 1 a 3) ----------
const PARES = [['5e', 'U/UTP', 24], ['5e', 'F/UTP', 24], ['6', 'U/UTP', 23], ['6', 'F/UTP', 23], ['6', 'U/FTP', 23], ['6A', 'U/FTP', 23], ['6A', 'F/UTP', 23], ['7', 'S/FTP', 23], ['8', 'S/FTP', 22]];
export const OPCIONES_PANTALLA = [
  ['U/UTP', 'Ninguna: es UTP, sin apantallar'],
  ['F/UTP', 'Una lámina alrededor de todos los pares'],
  ['U/FTP', 'Una lámina en cada par'],
  ['S/FTP', 'Una malla general y una lámina en cada par'],
];
export const OPCIONES_CATEGORIA = [
  ['5e', 'Cat 5e: 1 Gbps a 100 m'],
  ['6', 'Cat 6: 1 Gbps a 100 m (10 Gbps hasta unos 55 m)'],
  ['6A', 'Cat 6A: 10 Gbps a 100 m'],
  ['7', 'Cat 7: 10 Gbps a 100 m, siempre apantallada'],
  ['8', 'Cat 8: 25 o 40 Gbps hasta 30 m'],
];
export const OPCIONES_LSZH = [
  ['lszh', 'Que la cubierta desprende poco humo y no desprende gases tóxicos si arde'],
  ['flexible', 'Que es cable flexible (cada hilo son muchos alambres finos), para latiguillos'],
  ['lamina', 'Que lleva una lámina alrededor de todos los pares'],
  ['rigido', 'Que es cable rígido (cada hilo es un solo alambre), para la instalación fija'],
];
export const OPCIONES_MEDIO = [['par', 'Par trenzado'], ['mono', 'Fibra óptica monomodo'], ['multi', 'Fibra óptica multimodo'], ['coax', 'Cable coaxial']];
export const OPCIONES_USO_MEDIO = [
  ['par', 'Del ordenador a la toma y del panel al switch, hasta 100 m'],
  ['mono', 'Entre edificios y del operador a casa (FTTH): kilómetros'],
  ['multi', 'Dentro de un edificio, entre armarios: hasta unos cientos de metros'],
  ['coax', 'La antena de televisión y algunas conexiones de Internet por cable'],
];
const FIBRAS = {
  mono: [{ color: 'amarillo', rotulo: 'OS2' }, { color: 'amarillo', rotulo: 'OS1' }],
  multi: [{ color: 'naranja', rotulo: 'OM2' }, { color: 'naranja', rotulo: 'OM1' }, { color: 'aguamarina', rotulo: 'OM3' }, { color: 'aguamarina', rotulo: 'OM4' }],
};
export const CONECTORES = {
  rj45: { nombre: 'RJ45', uso: 'Cables de par trenzado: latiguillos, tomas y switches',
    porque: 'Es un RJ45 (8P8C): 8 contactos dorados, la pestaña por debajo y el cable de par trenzado crimpado dentro.' },
  lc: { nombre: 'LC', uso: 'El más común hoy en fibra: switches y módulos SFP',
    porque: 'Es un LC: pequeño, cuadrado, con pestaña como el RJ45, y en pareja (dúplex). Es el conector de fibra más común hoy.' },
  sc: { nombre: 'SC', uso: 'Instalaciones FTTH: el router de fibra de casa',
    porque: 'Es un SC: cuadrado, más grande que el LC, y encaja empujando. Es el de las instalaciones FTTH.' },
  st: { nombre: 'ST', uso: 'Instalaciones de fibra antiguas',
    porque: 'Es un ST: redondo, con cierre de bayoneta (se empuja y se gira). Es de instalaciones de fibra antiguas.' },
  f: { nombre: 'F', uso: 'La antena de televisión por satélite y los módems de cable',
    porque: 'Es un conector F: se enrosca en un cable coaxial y el hilo central hace de contacto. Es el de la antena de satélite y los módems de cable.' },
  bnc: { nombre: 'BNC', uso: 'Redes antiguas 10BASE2, cámaras de vigilancia analógicas y equipos de laboratorio',
    porque: 'Es un BNC: conector de coaxial que se empuja y se gira (bayoneta). Redes antiguas, cámaras analógicas y laboratorio.' },
};
export const OPCIONES_CONECTOR = Object.entries(CONECTORES).map(([id, c]) => [id, c.nombre]);
export const OPCIONES_USO_CONECTOR = Object.entries(CONECTORES).map(([id, c]) => [id, c.uso]).sort((a, b) => a[1].localeCompare(b[1]));
const PORQUE_MEDIO = {
  mono: f => `Cubierta amarilla y rótulo ${f.rotulo}: fibra monomodo (tipos OS1 y OS2). La luz va por un solo camino y llega a kilómetros: entre edificios y del operador a casa.`,
  multi: f => `Cubierta ${f.color} y rótulo ${f.rotulo}: fibra multimodo (tipos OM1 a OM5; naranja OM1 y OM2, aguamarina OM3 y OM4). Llega a unos cientos de metros: dentro de un edificio, entre armarios.`,
  coax: () => 'Hilo de cobre central, aislante, malla y cubierta, todo con el mismo eje: cable coaxial (RG-6, 75 Ω). Hoy se usa en la televisión y en algunas conexiones de cable.',
};

// ---------- Bloque 3 · Normas (sección 4, apartados 1.1 y 1.2) ----------
export const OPCIONES_CABLE = [
  ['directo-distintos', 'Directo: para unir equipos distintos (PC con switch)'],
  ['cruzado-iguales', 'Cruzado: para unir equipos iguales (PC con PC, switch con switch)'],
  ['directo-iguales', 'Directo: para unir equipos iguales (PC con PC)'],
  ['cruzado-distintos', 'Cruzado: para unir equipos distintos (PC con switch)'],
];

// ---------- Bloque 4 · El tester (sección 4, apartado 6.2) ----------
export const OPCIONES_LECTURA = [['bien', 'Cable correcto'], ['abierto', 'Hilo abierto (no hace contacto)'], ['cruzados', 'Hilos cruzados'], ['corto', 'Cortocircuito entre dos hilos'], ['cruzado', 'Cable cruzado (A-B)']];
export const OPCIONES_CAUSA = [
  ['bien', 'Ninguna: está bien hecho'],
  ['abierto', 'El hilo no llegó al fondo o la crimpadora no apretó bien'],
  ['cruzados', 'Te equivocaste de orden en un extremo'],
  ['corto', 'Un hilo pelado o mal cortado toca a otro'],
  ['cruzado', 'Una norma distinta en cada extremo'],
];
const PATRON_CRUZADO = [3, 6, 1, 4, 5, 2, 7, 8];
function lectura(r, tipo) {
  const luces = Array.from({ length: 8 }, (_, i) => [i + 1]);
  let detalle = '';
  if (tipo === 'abierto') { const x = r.n(1, 8); luces[x - 1] = []; detalle = `Falta la luz del pin ${x}: ese hilo no hace contacto.`; }
  if (tipo === 'cruzados') {
    let x, y;
    do { x = r.n(1, 7); y = r.n(x + 1, 8); } while ((x === 1 && y === 3) || (x === 2 && y === 6));   // que no parezca medio cable cruzado
    luces[x - 1] = [y]; luces[y - 1] = [x];
    detalle = `El ${x} llega al ${y} y el ${y} al ${x}: dos luces se cambian de orden.`;
  }
  if (tipo === 'corto') {
    const x = r.n(1, 7), y = r.prob(0.7) ? x + 1 : r.n(x + 1, 8);
    luces[x - 1] = [x, y]; luces[y - 1] = [x, y];
    detalle = `Con los pines ${x} y ${y} se encienden las dos luces a la vez: esos dos hilos se tocan.`;
  }
  if (tipo === 'cruzado') { PATRON_CRUZADO.forEach((p, i) => { luces[i] = [p]; }); detalle = 'Marca 1-3, 2-6, 3-1 y 6-2, y el resto en orden: el patrón del cable cruzado.'; }
  if (tipo === 'bien') detalle = 'Las 8 luces en orden: 1-1, 2-2… 8-8.';
  return { tipo, luces, detalle };
}

// ---------- El simulacro ----------
export function crearSimulacro(semilla) {
  const r = azar(semilla);
  // Bloque 1: 5 de los 7 elementos, en orden al azar
  const b1 = { elementos: saca(r, Object.keys(ELEMENTOS), 5) };
  // Bloque 2: un cable de par trenzado con su cubierta y 4 más entre fibra, coaxial y conectores
  const [cat, pantalla, awg] = r.de(PARES);
  const par = { tipo: 'par', cat, pantalla, cubierta: `CAT.${cat.toUpperCase()} ${pantalla} 4PR ${awg}AWG LSZH` };
  const nMedios = r.n(1, 2);
  const medios = saca(r, ['mono', 'multi', 'coax'], nMedios).map(m => m === 'coax' ? { tipo: 'coax', rotulo: 'RG-6 75Ω' } : { tipo: m, ...r.de(FIBRAS[m]) });
  const conectores = saca(r, Object.keys(CONECTORES), 4 - nMedios).map(id => ({ tipo: 'conector', id, color: id === 'sc' ? r.de(['azul', 'verde']) : null }));
  const b2 = { items: [par, ...barajar(r, [...medios, ...conectores])] };
  // Bloque 3: las dos normas (en orden al azar) y un cable con dos extremos
  const b3 = { normas: r.prob(0.5) ? ['B', 'A'] : ['A', 'B'], extremos: r.de([['B', 'B'], ['A', 'A'], ['A', 'B'], ['B', 'A'], ['B', 'B']]) };
  b3.hilos = [barajar(r, Object.keys(HILOS)), barajar(r, Object.keys(HILOS))];
  // Bloque 4: 5 lecturas. Se pueden repetir (abierto, cruzados y corto hasta 2 veces; correcto y cruzado A-B una)
  const b4 = { lecturas: barajar(r, ['abierto', 'abierto', 'cruzados', 'cruzados', 'corto', 'corto', 'cruzado', 'bien']).slice(0, 5).map(t => lectura(r, t)) };
  return { semilla, b1, b2, b3, b4 };
}

// Preguntas de cada bloque, con su valor. La vista las pinta y corregir() las puntúa.
export function preguntas(sim) {
  const B = [[], [], [], []];
  sim.b1.elementos.forEach((id, i) => {
    B[0].push({ id: `b1-${i}-nombre`, valor: 0.2, texto: `Elemento ${i + 1}: ¿qué es?`, opciones: OPCIONES_NOMBRE, buena: id, porque: ELEMENTOS[id].porque, elemento: i });
    B[0].push({ id: `b1-${i}-funcion`, valor: 0.2, texto: `Elemento ${i + 1}: ¿para qué sirve?`, opciones: OPCIONES_FUNCION, buena: id, porque: `${ELEMENTOS[id].nombre}: ${ELEMENTOS[id].funcion.toLowerCase()}.`, elemento: i });
  });
  B[0].push({ id: 'b1-sai', valor: 0.5, ...PREGUNTA_SAI });

  sim.b2.items.forEach((it, i) => {
    const n = `Pieza ${i + 1}`;
    if (it.tipo === 'par') {
      const valor = 2.5 / 11;
      const letras = { U: 'nada', F: 'una lámina', S: 'una malla' }, [antes, despues] = it.pantalla.split('/');
      B[1].push({ id: `b2-${i}-pantalla`, valor, item: i, texto: `${n}: según la cubierta y lo que se ve al pelarlo, ¿qué protección (apantallamiento) tiene?`, opciones: OPCIONES_PANTALLA, buena: it.pantalla,
        porque: `La cubierta dice ${it.pantalla}. La letra antes de la barra dice qué protege todo el cable (${antes}: ${letras[antes]}) y la de después, cada par (${despues[0]}: ${letras[despues[0]]}). U = sin protección, F = lámina, S = malla.` });
      B[1].push({ id: `b2-${i}-cat`, valor, item: i, texto: `${n}: ¿qué categoría es y qué velocidad típica soporta?`, opciones: OPCIONES_CATEGORIA, buena: it.cat,
        porque: `La cubierta empieza por CAT.${it.cat.toUpperCase()}: ${OPCIONES_CATEGORIA.find(o => o[0] === it.cat)[1]}. La categoría viene impresa en la cubierta.` });
      B[1].push({ id: `b2-${i}-lszh`, valor, item: i, texto: `${n}: ¿qué quiere decir LSZH en la cubierta?`, opciones: OPCIONES_LSZH, buena: 'lszh',
        porque: 'LSZH (Low Smoke Zero Halogen, «poco humo y sin halógenos»): si arde, desprende poco humo y no desprende gases tóxicos. Es la cubierta de los interiores de edificios públicos.' });
    } else if (it.tipo === 'conector') {
      const valor = 2.5 / 11, c = CONECTORES[it.id];
      B[1].push({ id: `b2-${i}-nombre`, valor, item: i, texto: `${n}: ¿qué conector es?`, opciones: OPCIONES_CONECTOR, buena: it.id, porque: c.porque });
      B[1].push({ id: `b2-${i}-uso`, valor, item: i, texto: `${n}: ¿dónde se usa?`, opciones: OPCIONES_USO_CONECTOR, buena: it.id, porque: `${c.nombre}: ${c.uso.toLowerCase()}.` });
    } else {
      const valor = 2.5 / 11, p = PORQUE_MEDIO[it.tipo](it);
      B[1].push({ id: `b2-${i}-medio`, valor, item: i, texto: `${n}: ¿qué medio de transmisión es?`, opciones: OPCIONES_MEDIO, buena: it.tipo, porque: p });
      B[1].push({ id: `b2-${i}-uso`, valor, item: i, texto: `${n}: ¿para qué se usa?`, opciones: OPCIONES_USO_MEDIO, buena: it.tipo, porque: p });
    }
  });

  sim.b3.normas.forEach((n, k) => B[2].push({ id: `b3-norma-${k}`, valor: 1, tipo: 'orden', norma: n, hilos: sim.b3.hilos[k],
    texto: `Pon los 8 hilos en el orden de la norma T568${n}, del pin 1 al 8.`, buena: n === 'B' ? T568B : T568A }));
  const [e1, e2] = sim.b3.extremos, mismo = e1 === e2;
  B[2].push({ id: 'b3-cable', valor: 0.5, texto: `Un cable tiene la norma T568${e1} en un extremo y la T568${e2} en el otro. ¿Qué cable es y para qué servía?`, opciones: OPCIONES_CABLE, buena: mismo ? 'directo-distintos' : 'cruzado-iguales',
    porque: mismo ? `La misma norma en los dos extremos (${e1}-${e2}) es un cable directo: servía para equipos distintos, como un PC con un switch.` : 'Una norma distinta en cada extremo (A-B) es un cable cruzado: servía para equipos iguales, como PC con PC o switch con switch. Hoy, con Auto MDI-X, siempre se usa directo.' });

  sim.b4.lecturas.forEach((l, i) => {
    const qp = OPCIONES_LECTURA.find(o => o[0] === l.tipo)[1], ca = OPCIONES_CAUSA.find(o => o[0] === l.tipo)[1];
    B[3].push({ id: `b4-${i}-que`, valor: 0.25, lectura: i, texto: `Cable ${i + 1}: ¿qué le pasa?`, opciones: OPCIONES_LECTURA, buena: l.tipo, porque: `${l.detalle} → ${qp}.` });
    B[3].push({ id: `b4-${i}-causa`, valor: 0.25, lectura: i, texto: `Cable ${i + 1}: ¿cuál es la causa?`, opciones: OPCIONES_CAUSA, buena: l.tipo, porque: `${qp}: ${ca.toLowerCase()}.` });
  });
  return B;
}

export const TITULOS = ['Identifica el elemento del armario', 'Identifica el medio y el conector', 'Ordena los hilos', 'Diagnostica el tester'];

/** Corrige. respuestas[id] = valor elegido (o lista de 8 hilos en el bloque 3). */
export function corregir(sim, respuestas) {
  return preguntas(sim).map((lista, b) => {
    const detalle = lista.map(q => {
      const r = respuestas[q.id];
      let ok, tuya, buena, porque = q.porque;
      if (q.tipo === 'orden') {
        const puesto = Array.isArray(r) ? r : [];
        const mal = q.buena.map((hh, i) => puesto[i] === hh ? 0 : i + 1).filter(Boolean);
        ok = mal.length === 0;
        tuya = puesto.length && puesto.some(Boolean) ? puesto.map(x => x ? HILOS[x] : '—').join(', ') : 'Sin contestar';
        buena = q.buena.map(x => HILOS[x]).join(', ');
        const otra = q.norma === 'B' ? T568A : T568B;
        porque = ok ? `Correcto: T568${q.norma}.` : (puesto.every((x, i) => x === otra[i]) ? `Has puesto la T568${q.norma === 'B' ? 'A' : 'B'}: entre las dos normas solo se cambian el par naranja y el verde.` : `Mal en ${mal.length === 1 ? 'el pin' : 'los pines'} ${mal.join(', ')}.`) +
          (q.norma === 'B' ? ' Truco: blanco-naranja, naranja, blanco-verde, azul, blanco-azul, verde, blanco-marrón, marrón; el azul en el centro y el verde lo «abraza».' : ' La T568A es la B con el par verde y el naranja intercambiados.');
      } else {
        ok = r === q.buena;
        tuya = r ? q.opciones.find(o => o[0] === r)[1] : 'Sin contestar';
        buena = q.opciones.find(o => o[0] === q.buena)[1];
      }
      return { q, ok, tuya, buena, porque, puntos: ok ? q.valor : 0 };
    });
    const nota = Math.round(detalle.reduce((s, d) => s + d.puntos, 0) * 100) / 100;
    return { bloque: b, titulo: TITULOS[b], nota: Math.min(2.5, nota), max: 2.5, detalle };
  });
}
