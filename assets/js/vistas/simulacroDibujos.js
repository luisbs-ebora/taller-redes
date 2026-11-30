// simulacroDibujos.js — Dibujos del bloque 2 del simulacro: cables vistos de lado (con lo que pone la cubierta) y conectores.
// Todo en SVG, 360 × 150, con la tinta del taller. Ningún dibujo lleva el nombre de lo que es.
const T = '#1d2430';
const COLOR = { n: '#e8811a', v: '#2e9e4f', a: '#2a62c9', m: '#7a4a22' };
const FIBRA = { amarillo: '#f2c94c', naranja: '#f08a24', aguamarina: '#43c6cc' };
const svg = (cuerpo, etiqueta, caja = '0 36 360 80') => `<svg class="sm-dibujo" viewBox="${caja}" role="img" aria-label="${etiqueta}"><defs>
<linearGradient id="smMetal" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#eef1f5"/><stop offset=".45" stop-color="#b7c0cc"/><stop offset="1" stop-color="#e3e7ed"/></linearGradient>
<linearGradient id="smLamina" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#f4f6f8"/><stop offset=".5" stop-color="#c5ccd6"/><stop offset="1" stop-color="#f4f6f8"/></linearGradient>
<pattern id="smMalla" width="6" height="6" patternUnits="userSpaceOnUse"><rect width="6" height="6" fill="#d7c39a"/><path d="M0 0L6 6M6 0L0 6" stroke="#8a6a35" stroke-width="1"/></pattern>
<pattern id="smMoleteado" width="5" height="10" patternUnits="userSpaceOnUse"><rect width="5" height="10" fill="url(#smMetal)"/><path d="M2.5 0V10" stroke="#7d8796" stroke-width="1.2"/></pattern>
</defs>${cuerpo}</svg>`;
const cable = (x1, x2, y, alto, relleno, extra = '') => `<rect x="${x1}" y="${y - alto / 2}" width="${x2 - x1}" height="${alto}" rx="${alto / 2.6}" fill="${relleno}" stroke="${T}" stroke-width="2.5" ${extra}/>`;

// Un par trenzado: dos hilos que se enroscan (uno de color y otro blanco con raya)
function par(x1, x2, y, c, lamina) {
  const onda = fase => { let d = ''; for (let x = x1; x <= x2; x += 2) d += (x === x1 ? 'M' : 'L') + x + ' ' + (y + 3.4 * Math.sin(((x - x1) / 17) * 2 * Math.PI + fase)).toFixed(1); return d; };
  return `<path d="${onda(Math.PI)}" fill="none" stroke="${T}" stroke-width="7.5" stroke-linecap="round"/><path d="${onda(Math.PI)}" fill="none" stroke="#fff" stroke-width="5" stroke-linecap="round"/>
<path d="${onda(Math.PI)}" fill="none" stroke="${c}" stroke-width="5" stroke-dasharray="3 5"/>
<path d="${onda(0)}" fill="none" stroke="${T}" stroke-width="7.5" stroke-linecap="round"/><path d="${onda(0)}" fill="none" stroke="${c}" stroke-width="5" stroke-linecap="round"/>` +
    (lamina ? `<rect x="${x1 - 2}" y="${y - 8}" width="30" height="16" rx="5" fill="url(#smLamina)" stroke="${T}" stroke-width="2"/>` : '');
}
function dibujoPar(it) {
  const [general, cadaPar] = it.pantalla.split('/'), lamPar = cadaPar.startsWith('F');
  const ys = [26, 56, 94, 124], cs = [COLOR.n, COLOR.v, COLOR.a, COLOR.m];
  let s = '';
  // abanico de pares desde la boca de la cubierta
  ys.forEach((y, i) => { s += `<path d="M222 ${66 + i * 4} C 238 ${66 + i * 4}, 238 ${y}, 254 ${y}" fill="none" stroke="${T}" stroke-width="9"/><path d="M222 ${66 + i * 4} C 238 ${66 + i * 4}, 238 ${y}, 254 ${y}" fill="none" stroke="${cs[i]}" stroke-width="6"/>`; });
  ys.forEach((y, i) => { s += par(252, 350, y, cs[i], lamPar); });
  if (general === 'F') s += `<rect x="214" y="58" width="26" height="40" rx="6" fill="url(#smLamina)" stroke="${T}" stroke-width="2.2"/>`;
  if (general === 'S') s += `<rect x="214" y="57" width="28" height="42" rx="6" fill="url(#smMalla)" stroke="${T}" stroke-width="2.2"/>`;
  s += cable(8, 222, 78, 42, '#d9dde3');
  s += `<text x="115" y="83" text-anchor="middle" class="sm-cubierta" textLength="${Math.min(196, it.cubierta.length * 7.4)}" lengthAdjust="spacingAndGlyphs">${it.cubierta}</text>`;
  return svg(s, 'Cable visto de lado, pelado por un extremo. En la cubierta pone: ' + it.cubierta, '0 12 360 126');
}
function dibujoFibra(it) {
  const c = FIBRA[it.color];
  let s = cable(8, 318, 75, 30, c);
  for (const x of [80, 230]) s += `<text x="${x}" y="80" text-anchor="middle" class="sm-cubierta">${it.rotulo}</text>`;
  s += `<rect x="316" y="69" width="30" height="12" rx="4" fill="#f5f2ea" stroke="${T}" stroke-width="2"/><circle cx="350" cy="75" r="3" fill="#bfe6ff" stroke="${T}" stroke-width="1.5"/>`;
  return svg(s, `Cable con la cubierta de color ${it.color}; en la cubierta pone ${it.rotulo}`, '0 50 360 50');
}
function dibujoCoax(it) {
  let s = cable(8, 196, 75, 50, '#2a2d33');
  s += `<text x="102" y="80" text-anchor="middle" class="sm-cubierta claro">${it.rotulo}</text>`;
  s += `<rect x="194" y="54" width="46" height="42" rx="6" fill="url(#smMalla)" stroke="${T}" stroke-width="2.2"/>`;
  s += `<rect x="238" y="61" width="54" height="28" rx="6" fill="#f7f6f0" stroke="${T}" stroke-width="2.2"/>`;
  s += `<rect x="290" y="71" width="58" height="8" rx="4" fill="#c8742c" stroke="${T}" stroke-width="2"/>`;
  return svg(s, 'Cable cortado en capas: cubierta negra, malla, aislante blanco e hilo de cobre central. En la cubierta pone ' + it.rotulo);
}

const CONECTOR = {
  rj45() {
    const hilos = ['bn', 'n', 'bv', 'a', 'ba', 'v', 'bm', 'm'];
    let s = cable(8, 132, 76, 26, '#9aa7b8');
    s += `<path d="M126 52 H244 Q252 52 252 60 V92 Q252 100 244 100 H126 Z" fill="#e3f1f8" fill-opacity=".9" stroke="${T}" stroke-width="2.5"/>`;
    hilos.forEach((hh, i) => {
      const y = 57 + i * 5.4, c = COLOR[hh.replace('b', '')] || COLOR.n, blanco = hh.startsWith('b');
      s += `<path d="M130 ${76 + (i - 3.5) * 1.5} C 160 ${76 + (i - 3.5) * 1.5}, 165 ${y}, 236 ${y}" fill="none" stroke="${blanco ? '#fff' : c}" stroke-width="3.2"/>` + (blanco ? `<path d="M130 ${76 + (i - 3.5) * 1.5} C 160 ${76 + (i - 3.5) * 1.5}, 165 ${y}, 236 ${y}" fill="none" stroke="${c}" stroke-width="3.2" stroke-dasharray="2 4"/>` : '');
      s += `<rect x="236" y="${y - 2}" width="12" height="4" fill="#e2b33b" stroke="${T}" stroke-width=".8"/>`;
    });
    s += `<path d="M150 100 L232 116 L236 110 L170 100" fill="#e3f1f8" stroke="${T}" stroke-width="2.2" stroke-linejoin="round"/>`;
    return svg(s, 'Conector transparente de plástico con ocho contactos dorados delante y una pestaña por debajo');
  },
  lc() {
    let s = '';
    for (const y of [56, 100]) {
      s += cable(8, 160, y, 12, '#43c6cc');
      s += `<path d="M120 ${y - 7} L152 ${y - 9} V${y + 9} L120 ${y + 7} Z" fill="#e9e1c8" stroke="${T}" stroke-width="2.2" stroke-linejoin="round"/>`;
      s += `<rect x="150" y="${y - 12}" width="80" height="24" rx="3" fill="#e9e1c8" stroke="${T}" stroke-width="2.4"/>`;
      s += `<path d="M196 ${y - 12} L170 ${y - 24} L176 ${y - 28} L214 ${y - 12}" fill="#e9e1c8" stroke="${T}" stroke-width="2.2" stroke-linejoin="round"/>`;
      s += `<rect x="230" y="${y - 5}" width="26" height="10" rx="3" fill="#fbfbf8" stroke="${T}" stroke-width="2"/>`;
    }
    s += `<rect x="158" y="66" width="30" height="24" rx="4" fill="#5a6475" stroke="${T}" stroke-width="2.2"/>`;
    return svg(s, 'Dos conectores pequeños y cuadrados, cada uno con una pestaña, unidos por una pinza, con una punta blanca delante', '0 22 360 100');
  },
  sc(it) {
    const c = it.color === 'verde' ? '#3faf62' : '#3d7fd6';
    let s = cable(8, 110, 75, 12, '#f2c94c');
    s += `<path d="M106 66 L142 58 V92 L106 84 Z" fill="#3a3f48" stroke="${T}" stroke-width="2.2" stroke-linejoin="round"/>`;
    s += `<rect x="140" y="47" width="104" height="56" rx="5" fill="${c}" stroke="${T}" stroke-width="2.5"/><path d="M152 56 H232 M152 94 H232" stroke="${T}" stroke-width="1.5" opacity=".5"/>`;
    s += `<rect x="242" y="60" width="22" height="30" rx="3" fill="#e9e1c8" stroke="${T}" stroke-width="2.2"/>`;
    s += `<rect x="262" y="69" width="30" height="12" rx="4" fill="#fbfbf8" stroke="${T}" stroke-width="2"/>`;
    return svg(s, `Conector cuadrado y grande de color ${it.color}, con una punta blanca delante`);
  },
  st() {
    let s = cable(8, 100, 75, 12, '#f08a24');
    s += `<path d="M96 67 L136 60 V90 L96 83 Z" fill="#2f3239" stroke="${T}" stroke-width="2.2" stroke-linejoin="round"/>`;
    s += `<rect x="134" y="48" width="72" height="54" rx="6" fill="url(#smMoleteado)" stroke="${T}" stroke-width="2.5"/>`;
    s += `<path d="M206 62 H232 V88 H206" fill="url(#smMetal)" stroke="${T}" stroke-width="2.2"/><path d="M212 62 V74 H222" fill="none" stroke="${T}" stroke-width="3" stroke-linecap="round"/>`;
    s += `<rect x="230" y="69" width="40" height="12" rx="5" fill="#fbfbf8" stroke="${T}" stroke-width="2"/>`;
    return svg(s, 'Conector redondo metálico, con un anillo moleteado y una ranura en forma de jota para la bayoneta, y una punta blanca');
  },
  f() {
    let s = cable(8, 140, 75, 30, '#2a2d33');
    s += `<rect x="136" y="58" width="40" height="34" rx="3" fill="url(#smMetal)" stroke="${T}" stroke-width="2.2"/>`;
    s += `<path d="M176 46 H238 V104 H176 Z" fill="url(#smMetal)" stroke="${T}" stroke-width="2.5"/><path d="M176 62 H238 M176 88 H238" stroke="${T}" stroke-width="2"/>`;
    for (let x = 184; x < 236; x += 8) s += `<path d="M${x} 46 V104" stroke="#7d8796" stroke-width="1" opacity=".55"/>`;
    s += `<rect x="236" y="73" width="46" height="4" rx="2" fill="#c8742c" stroke="${T}" stroke-width="1.5"/>`;
    return svg(s, 'Conector metálico con una tuerca hexagonal en un cable negro grueso; delante asoma el hilo de cobre central');
  },
  bnc() {
    let s = cable(8, 116, 75, 26, '#2a2d33');
    s += `<path d="M112 64 L142 58 V92 L112 86 Z" fill="#2f3239" stroke="${T}" stroke-width="2.2" stroke-linejoin="round"/>`;
    s += `<rect x="140" y="46" width="84" height="58" rx="7" fill="url(#smMoleteado)" stroke="${T}" stroke-width="2.5"/>`;
    s += `<path d="M196 46 L212 66 L222 66" fill="none" stroke="${T}" stroke-width="4" stroke-linecap="round"/>`;
    s += `<rect x="222" y="58" width="42" height="34" rx="4" fill="url(#smMetal)" stroke="${T}" stroke-width="2.2"/>`;
    s += `<rect x="262" y="72" width="24" height="6" rx="3" fill="#e2b33b" stroke="${T}" stroke-width="1.5"/>`;
    return svg(s, 'Conector metálico redondo con un collar moleteado con ranura en espiral, en un cable negro; delante, una patilla dorada');
  },
};

export function dibujoPieza(it) {
  if (it.tipo === 'par') return dibujoPar(it);
  if (it.tipo === 'mono' || it.tipo === 'multi') return dibujoFibra(it);
  if (it.tipo === 'coax') return dibujoCoax(it);
  return CONECTOR[it.id](it);
}
