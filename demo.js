// Demostraciones animadas: un esqueleto que va de la pose A a la B. Todo se dibuja en el celular, sin videos ni red.
// Ángulos en grados: 0 abajo, 90 adelante (derecha), 180 arriba. Torso: 0 parado, 90 boca abajo, -90 boca arriba.
// Miembros: ['f', muslo/brazo, pierna/antebrazo, escala, escala] por ángulos, o ['k', x, y, lado] con la mano o el pie en un punto.
import { POR_ID } from './datos.js';
import { musculosDe } from './figura.js';

const RAD = Math.PI / 180, BRAZO = [27, 25], PIERNA = [42, 40], TORSO = 50;
const PIE = 145, f = (...a) => ['f', ...a], k = (...a) => ['k', ...a];
const P = (x, y, t, brazo, pierna, o = {}) => ({ h: [x, y], t, brazo, pierna, ...o });
const banco = (x, y, w) => `<rect class="obj" x="${x}" y="${y}" width="${w}" height="7" rx="3"/><path class="obj-l" d="M${x + 9} ${y + 7}V150M${x + w - 9} ${y + 7}V150"/>`;
const asiento = (x, y) => `<rect class="obj" x="${x}" y="${y}" width="42" height="7" rx="3"/><path class="obj-l" d="M${x + 20} ${y + 7}V150"/>`;
const respaldo = (x, y, h) => `<rect class="obj" x="${x}" y="${y}" width="7" height="${h}" rx="3"/>`;

const pie = k(108, PIE, 1), parado = (brazo, o) => P(106, 64, 2, brazo, pie, o);
const acostado = (brazo, y = 100, o) => P(118, y, -90, brazo, k(150, PIE, 1), o); // boca arriba, cabeza a la izquierda
const piso = (brazo, pierna, o) => P(110, 140, -90, brazo, pierna, o);
const frente = (brazo, o) => P(110, 61, 0, brazo, f(5, 2), { ...o });
const sentadoF = (brazo, o) => P(110, 91, 0, brazo, f(16, 3, .3, 1), { ...o });
const SENT = [asiento(68, 108) + respaldo(66, 44, 62)];
const plancha = (dy = 0) => P(110, 126 + dy, 80.5, f(0, 90), k(31, 139, 1), { fa: 62 });
const lateralAcostado = (pierna, pierna2, o) => P(104, 134, 0, f(20, -10), pierna, { brazo2: f(172, 185), pierna2, rot: -90, ...o });

// [pose A, pose B, { objeto en la mano, decorado, frente }]
const M = {
  'sentadilla-barra': [parado(f(-35, 150)), P(83, 108, 36, f(-70, 118), pie), { eq: 'espalda' }],
  prensa: [P(80, 120, -50, f(25, 60), k(112, 88, 1), { fa: -135 }), P(80, 120, -50, f(25, 60), k(135, 65, 1), { fa: -135 }), { eq: 'plataforma', deco: '<path class="obj-l" d="M94 138L30 84M70 120V150M42 96V150"/>' }],
  'sentadilla-goblet': [parado(f(15, 150)), P(83, 108, 30, f(-12, 132), pie), { eq: 'mancuerna' }],
  'sentadilla-libre': [parado(f(5, 12)), P(83, 108, 36, f(88, 90), pie)],
  bulgara: [P(100, 69, 5, f(0, 0), k(112, PIE, 1), { pierna2: k(50, 100, 1), fa2: 165 }), P(90, 102, 14, f(0, 0), k(112, PIE, 1), { pierna2: k(50, 100, 1), fa2: 165 }), { eq: 'mancuerna', deco: banco(24, 108, 44) }],
  'estocada-mancuernas': [parado(f(0, 0), { pierna2: k(104, PIE, 1) }), P(100, 98, 6, f(0, 0), k(120, PIE, 1), { pierna2: k(54, 136, 1), fa2: 50 }), { eq: 'mancuerna' }],
  estocada: [parado(f(-30, 45), { pierna2: k(104, PIE, 1) }), P(100, 98, 6, f(-30, 45), k(120, PIE, 1), { pierna2: k(54, 136, 1), fa2: 50 })],

  'rumano-barra': [parado(f(3, 3)), P(86, 72, 74, f(-20, -20), pie), { eq: 'barra' }],
  'peso-muerto': [P(80, 98, 56, f(-4, -4), pie), parado(f(3, 3)), { eq: 'barra' }],
  'rumano-mancuernas': [parado(f(3, 3)), P(86, 72, 74, f(-20, -20), pie), { eq: 'mancuerna' }],
  'buen-dia': [parado(f(-38, 45)), P(86, 72, 74, f(-110, -27), pie)],
  'curl-femoral': [P(105, 92, 90, f(35, 60), f(-90, -90)), P(105, 92, 90, f(35, 60), f(-90, -178)), { eq: 'rodillo', deco: banco(66, 103, 108) }],
  'curl-femoral-toalla': [P(109, 122, -110, f(88, 88), k(180, 143, 1), { fa: -55 }), P(109, 118, -114, f(88, 88), k(140, 143, 1), { fa: -15 })],
  'extension-cuadriceps': [P(85, 98, -8, f(5, 40), f(88, 0)), P(85, 98, -8, f(5, 40), f(88, 84)), { eq: 'rodillo', deco: asiento(76, 108) + respaldo(62, 44, 66) }],

  'hip-thrust': [P(102, 128, -56, k(98, 116, -1), k(150, PIE, 1)), P(110, 100, -90, k(105, 90, -1), k(150, PIE, 1)), { eq: 'cadera', deco: banco(34, 108, 40) }],
  'puente-mancuerna': [P(110, 140, -90, k(104, 128, -1), k(142, PIE, 1)), P(107, 121, -112, k(101, 110, -1), k(142, PIE, 1)), { eq: 'mancuerna' }],
  'puente-una-pierna': [P(110, 140, -90, f(90, 90), k(142, PIE, 1), { pierna2: f(128, 128) }), P(107, 121, -112, f(88, 88), k(142, PIE, 1), { pierna2: f(118, 118) })],
  puente: [P(110, 140, -90, f(90, 90), k(142, PIE, 1)), P(107, 121, -112, f(88, 88), k(142, PIE, 1))],
  'abduccion-maquina': [P(110, 82, 0, f(18, 5), f(10, 0, .5, 1)), P(110, 82, 0, f(18, 5), f(56, 2, .87, 1)), { frente: 1, deco: '<rect class="obj" x="84" y="90" width="52" height="8" rx="4"/><path class="obj-l" d="M110 98V150"/>' }],
  'abduccion-acostado': [lateralAcostado(f(0, 0), f(0, 0)), lateralAcostado(f(42, 42), f(0, 0)), { frente: 1 }],
  almeja: [lateralAcostado(f(0, 0, .6, .5), f(0, 0, .6, .5)), lateralAcostado(f(52, -46, .8, .85), f(0, 0, .6, .5)), { frente: 1 }],

  'pantorrilla-maquina': [parado(f(40, 150)), P(106, 56, 2, f(40, 150), k(108, 138, 1), { fa: 26 }), { eq: 'hombreras' }],
  'pantorrilla-mancuernas': [parado(f(0, 0)), P(106, 56, 2, f(0, 0), k(108, 138, 1), { fa: 26 }), { eq: 'mancuerna' }],
  'pantorrilla-una-pierna': [parado(k(148, 24, -1), { pierna2: f(12, -75) }), P(106, 56, 2, k(148, 24, -1), k(108, 138, 1), { fa: 26, pierna2: f(12, -75) }), { deco: '<path class="obj-l" d="M152 -10V150"/>' }],

  'press-banca': [acostado(f(62, 190)), acostado(f(180, 180)), { eq: 'barra', deco: banco(48, 110, 88) }],
  'press-mancuernas': [acostado(f(62, 188)), acostado(f(180, 180)), { eq: 'mancuerna', deco: banco(48, 110, 88) }],
  'press-maquina': [P(85, 98, 0, f(-28, 92), k(122, PIE, 1)), P(85, 98, 0, f(86, 90), k(122, PIE, 1)), { eq: 'manija', deco: SENT[0] }],
  'press-neutro-piso': [acostado(f(82, 184), 140), acostado(f(180, 180), 140), { eq: 'mancuerna' }],
  flexiones: [P(103, 113.5, 71, k(152, 146, -1), k(27, 139, 1), { fa: 62 }), P(104, 131, 86, k(152, 146, -1), k(27, 139, 1), { fa: 70 })],
  'flexiones-inclinadas': [P(106, 81, 43, k(160, 90, -1), k(50, 139, 1), { fa: 45 }), P(114, 92, 56, k(160, 90, -1), k(50, 139, 1), { fa: 52 }), { deco: banco(138, 95, 56) }],
  'aperturas-polea': [frente(f(78, 88)), frente(f(24, -28)), { frente: 1, eq: 'cruce' }],
  'aperturas-mancuernas': [frente(f(86, 92)), frente(f(60, -62, .55, .6)), { frente: 1, eq: 'mancuerna', deco: '<rect class="obj" x="97" y="-14" width="26" height="92" rx="6"/>' }],

  'press-militar': [frente(f(38, 172)), frente(f(164, 178)), { frente: 1, eq: 'barra' }],
  'press-hombros-mancuernas': [frente(f(48, 178)), frente(f(164, 182)), { frente: 1, eq: 'mancuerna' }],
  'press-hombros-maquina': [sentadoF(f(50, 178)), sentadoF(f(162, 180)), { frente: 1, eq: 'manija', deco: '<rect class="obj" x="92" y="38" width="36" height="66" rx="6"/><path class="obj-l" d="M110 104V150"/>' }],
  'flexiones-pica': [P(98, 68, 135, k(160, 146, -1), k(60, 139, 1), { fa: 30 }), P(104, 80, 138, k(160, 146, -1), k(60, 139, 1), { fa: 34 })],
  'laterales-mancuernas': [frente(f(6, 8)), frente(f(86, 82)), { frente: 1, eq: 'mancuerna' }],
  'laterales-polea': [frente(f(4, -10), { brazo2: f(8, 6) }), frente(f(86, 82), { brazo2: f(8, 6) }), { frente: 1, eq: 'polea-baja' }],
  'face-pull': [P(96, 64, -4, k(142, 6, -1), k(98, PIE, 1)), P(96, 64, -6, k(108, 0, -1), k(98, PIE, 1)), { eq: 'polea', de: [205, -4] }],
  pajaros: [P(110, 62, 0, f(4, 4), f(6, 0, .97, 1), { ts: .5 }), P(110, 62, 0, f(86, 82), f(6, 0, .97, 1), { ts: .5 }), { frente: 1, eq: 'mancuerna' }],
  'angeles-pared': [frente(f(76, 174)), frente(f(158, 176)), { frente: 1 }],

  'remo-barra': [P(86, 74, 62, f(-6, -6), pie), P(86, 74, 60, f(-72, 8), pie), { eq: 'barra' }],
  'remo-polea': [P(80, 112, 14, f(82, 84), k(152, 128, 1), { fa: -80 }), P(80, 112, -5, f(-42, 78), k(152, 128, 1), { fa: -80 }), { eq: 'polea', de: [214, 82], deco: '<rect class="obj" x="58" y="122" width="58" height="7" rx="3"/><path class="obj-l" d="M86 129V150M162 108V150"/>' }],
  'remo-mancuerna': [P(90, 80, 75, f(0, 0), k(94, PIE, 1), { brazo2: k(152, 110, -1), pierna2: k(72, PIE, 1) }), P(90, 80, 74, f(-74, 2), k(94, PIE, 1), { brazo2: k(152, 110, -1), pierna2: k(72, PIE, 1) }), { eq: 'mancuerna', deco: banco(136, 114, 60) }],
  'remo-mochila': [P(90, 80, 75, f(0, 0), k(94, PIE, 1), { brazo2: k(152, 110, -1), pierna2: k(72, PIE, 1) }), P(90, 80, 74, f(-74, 2), k(94, PIE, 1), { brazo2: k(152, 110, -1), pierna2: k(72, PIE, 1) }), { eq: 'mochila', deco: banco(136, 114, 60) }],
  superman: [P(105, 138, 90, k(204, 136, -1), f(-90, -90)), P(105, 138, 76, k(166, 122, -1), f(-97, -99))],

  dominadas: [P(110, 62, 0, k(34, -38, -1), f(4, -4, 1, .8)), P(110, 26, 0, k(34, -38, -1), f(4, -4, 1, .8)), { frente: 1, espalda: 1, deco: '<path class="obj-l grueso" d="M48 -40H172"/>' }],
  jalon: [sentadoF(f(152, 172)), sentadoF(f(38, 165)), { frente: 1, espalda: 1, eq: 'jalon', deco: '<rect class="obj" x="84" y="99" width="52" height="8" rx="4"/><path class="obj-l" d="M110 107V150"/>' }],
  'jalon-neutro': [P(85, 98, 2, f(160, 164), k(120, PIE, 1)), P(85, 98, -10, f(-12, 128), k(120, PIE, 1)), { eq: 'polea', de: [104, -40], deco: asiento(68, 108) }],
  'pullover-mancuerna': [acostado(f(252, 262)), acostado(f(178, 182)), { eq: 'mancuerna', deco: banco(48, 110, 88) }],

  'curl-mancuernas': [parado(f(0, 6)), parado(f(6, 142)), { eq: 'mancuerna' }],
  'curl-martillo': [parado(f(0, 6)), parado(f(6, 138)), { eq: 'martillo' }],
  'curl-barra': [parado(f(0, 6)), parado(f(6, 138)), { eq: 'barra' }],
  'curl-mochila': [parado(f(0, 6)), parado(f(6, 130)), { eq: 'mochila' }],
  'triceps-polea': [P(100, 64, 8, f(2, 112), k(102, PIE, 1)), P(100, 64, 8, f(2, 12), k(102, PIE, 1)), { eq: 'polea', de: [146, -40] }],
  'triceps-mancuerna': [parado(f(172, 296)), parado(f(176, 182)), { eq: 'mancuerna' }],
  'triceps-acostado': [acostado(f(184, 286)), acostado(f(182, 180)), { eq: 'mancuerna', deco: banco(48, 110, 88) }],
  'flexiones-cerradas': [P(103, 113.5, 71, k(147, 146, -1), k(27, 139, 1), { fa: 62 }), P(104, 131, 86, k(147, 146, -1), k(27, 139, 1), { fa: 70 })],

  plancha: [plancha(0), plancha(-1.2), { quieto: 1 }],
  'bicho-muerto': [piso(f(180, 180), f(180, 90), { brazo2: f(180, 180), pierna2: f(180, 90) }), piso(f(180, 180), f(102, 96), { brazo2: f(262, 264), pierna2: f(180, 90) })],
  'crunch-polea': [P(95, 104, 12, k(120, 40, 1), f(0, -90), { fa: 172 }), P(92, 106, 78, k(158, 110, 1), f(-4, -90), { fa: 172 }), { eq: 'polea', de: [156, -30] }],
  'plancha-lateral': [P(112, 119, 0, f(28, -30), f(0, 0), { brazo2: f(72, 72, 1, .3), rot: -72 }), P(112, 117.6, 0, f(28, -30), f(0, 0), { brazo2: f(72, 72, 1, .3), rot: -72 }), { frente: 1, quieto: 1 }],
  'crunch-corto': [P(105, 140, -90, k(42, 128, 1), k(143, PIE, 1)), P(105, 140, -66, k(48, 104, 1), k(143, PIE, 1))],
  talones: [piso(f(90, 90), f(172, 88), { pierna2: f(172, 88) }), piso(f(90, 90), f(118, 45), { pierna2: f(172, 88), fa: 0 })],
  'abdomen-isometrico': [piso(f(90, 90), k(143, PIE, 1)), piso(f(90, 90), k(143, PIE, 1)), { quieto: 1 }],
};
export const TIENE = id => id in M;

// ---------- Cálculo ----------
const mix = (a, b, u) => Array.isArray(a) ? a.map((v, i) => typeof v === 'number' ? v + ((b[i] ?? v) - v) * u : v) : a + (b - a) * u;
const punta = (x, y, ang, l) => [x + Math.sin(ang * RAD) * l, y + Math.cos(ang * RAD) * l];
function miembro(o, spec, [l1, l2]) {
  let [tipo, a, b, s1 = 1, s2 = 1] = spec;
  if (tipo === 'k') {
    const lado = s1, dx = a - o[0], dy = b - o[1], d = Math.min(Math.hypot(dx, dy), l1 + l2 - .3), base = Math.atan2(dx, dy) / RAD;
    const ab = Math.acos(Math.max(-1, Math.min(1, (l1 * l1 + d * d - l2 * l2) / (2 * l1 * d)))) / RAD;
    a = base + lado * ab; s1 = 1;
    const c = punta(o[0], o[1], a, l1); b = Math.atan2(o[0] + dx / Math.hypot(dx, dy) * d - c[0], o[1] + dy / Math.hypot(dx, dy) * d - c[1]) / RAD;
  }
  const codo = punta(o[0], o[1], a, l1 * s1);
  return { o, a, b, s1, s2, codo, fin: punta(codo[0], codo[1], b, l2 * s2) };
}
function resolver([A, B, x = {}], u) {
  const m = (c, def) => mix(A[c] ?? def, B[c] ?? A[c] ?? def, u), t = m('t'), h = m('h'), ts = m('ts', 1), r = { t, h, ts, rot: m('rot', 0) };
  if (x.frente) {
    // cada lado se calcula como derecho y se espeja al dibujar; coordenadas respecto del centro de la cadera
    const lado = (br, pi) => ({ brazo: miembro([15, -47 * ts], br[0] === 'k' ? ['k', br[1], br[2] - h[1], br[3]] : br, BRAZO), pierna: miembro([8, 0], pi, PIERNA) });
    r.der = lado(m('brazo'), m('pierna')); r.izq = lado(mix(A.brazo2 ?? A.brazo, B.brazo2 ?? B.brazo, u), mix(A.pierna2 ?? A.pierna, B.pierna2 ?? B.pierna, u));
  } else {
    const hombro = [h[0] + Math.sin(t * RAD) * (TORSO - 3), h[1] - Math.cos(t * RAD) * (TORSO - 3)];
    const pierna = (c, d, fa) => { const l = miembro(h, mix(A[c] ?? A[d], B[c] ?? B[d], u), PIERNA), esF = (A[c] ?? A[d])[0] === 'f'; l.fa = A[fa] != null || B[fa] != null ? mix(A[fa] ?? (esF ? -l.b : 0), B[fa] ?? (esF ? -l.b : 0), u) : esF ? -l.b : 0; return l; };
    r.hombro = hombro;
    r.der = { brazo: miembro(hombro, m('brazo'), BRAZO), pierna: pierna('pierna', 'pierna', 'fa') };
    r.izq = { brazo: miembro(hombro, mix(A.brazo2 ?? A.brazo, B.brazo2 ?? B.brazo, u), BRAZO), pierna: pierna('pierna2', 'pierna', A.pierna2 ? 'fa2' : 'fa') };
  }
  return r;
}

// ---------- Dibujo ----------
const n = v => Math.round(v * 100) / 100;
const pos = ([x, y], a = 0, s = 1) => `translate(${n(x)} ${n(y)}) rotate(${n(-a)}) scale(1 ${n(s)})`;
function dibujar(id) {
  const x = M[id][2] || {}, m = musculosDe([id]), c = (...ks) => { const v = Math.max(...ks.map(q => m[q] || 0)); return v === 2 ? 'm2' : v ? 'm1' : 'm0'; };
  const brazo = p => `<g data-p="${p}b1"><path class="${c('biceps')}" d="M0 -5C8 -4 8 10 4.5 28L0 28Z"/><path class="${c('triceps')}" d="M0 -5C-8 -4 -8 10 -4.5 28L0 28Z"/></g><g data-p="${p}b2"><path class="m0" d="M-4.5 -2C-6 7 -3.5 17 -2.8 25L2.8 25C3.5 17 6 7 4.5 -2Z"/><circle class="m0" cy="27" r="4"/></g>`;
  const pierna = p => `<g data-p="${p}p2"><path class="m0" d="M0 -3C5.5 0 5.5 10 4.5 22L3.2 41L0 41Z"/><path class="${c('gemelo')}" d="M0 -3C-9 1 -10 13 -5.5 25L-3.2 41L0 41Z"/>${x.frente ? '<path class="m0" d="M-4 40L4 40L6 48L-5 48Z"/>' : ''}</g>${x.frente ? '' : `<g data-p="${p}pie"><path class="m0" d="M-6 -3L4 -4C9 0 15 1 16 5L-6 5Z"/></g>`}<g data-p="${p}p1"><path class="${x.frente && POR_ID[id].patron === 'gluteo' ? 'm2' : c('cuadriceps')}" d="M0 -6C11 -4 12 10 9 26C8 34 6 40 4.6 44L0 44Z"/><path class="${x.frente && !x.espalda ? c('aductor', 'cuadriceps') : c('femoral')}" d="M0 -6C-11 -3 -11 12 -8 26C-7 34 -5.5 40 -4.6 44L0 44Z"/></g>`;
  const hombro = p => `<g data-p="${p}h"><circle class="${c('deltoide', 'deltoide-post')}" r="8"/></g>`;
  const cabeza = x.frente ? '<path class="m0" d="M-5 -60H5V-49H-5Z"/><ellipse class="m0" cy="-68" rx="8.5" ry="10.5"/>' : '<path class="m0" d="M-5 -60L5 -60L6 -50L-6 -50Z"/><ellipse class="m0" cx="2" cy="-68" rx="9" ry="10.5"/>';
  const torso = x.frente
    ? (x.espalda || m['deltoide-post'] ? `<path class="${c('trapecio')}" d="M0 -53L16 -50L0 -26L-16 -50Z"/><path class="${c('dorsal')}" d="M17 -49C19 -34 13 -20 1 -12V-26ZM-17 -49C-19 -34 -13 -20 -1 -12V-26Z"/><path class="${c('lumbar')}" d="M0 -11L11 -18L11 0H-11L-11 -18Z"/><path class="${c('gluteo')}" d="M-13 0H13L14 10H-14Z"/>`
      : `<path class="${c('pecho')}" d="M1 -52C10 -53 17 -50 18 -42C17 -33 8 -29 1 -31ZM-1 -52C-10 -53 -17 -50 -18 -42C-17 -33 -8 -29 -1 -31Z"/><path class="${c('abdomen')}" d="M-8 -29H8L8 -2L0 6L-8 -2Z"/><path class="${c('oblicuo')}" d="M9 -29L16 -35C16 -22 12 -14 13 0L9 -1ZM-9 -29L-16 -35C-16 -22 -12 -14 -13 0L-9 -1Z"/><path class="${c('gluteo')}" d="M-14 1L-8 0L0 8L8 0L14 1L15 8H-15Z"/>`)
    : `<path class="${c('gluteo')}" d="M2 -8C-10 -10 -15 0 -12 8C-8 14 2 12 4 6Z"/><path class="${c('dorsal', 'trapecio')}" d="M0 -53C-10 -53 -14 -44 -13 -34C-12 -29 -10 -25 -8 -23L0 -23Z"/><path class="${c('lumbar')}" d="M0 -22L-8 -22C-7 -14 -8 -9 -9 -5L0 0Z"/><path class="${c('pecho')}" d="M0 -53C10 -53 14 -44 13 -34C12 -29 6 -27 0 -27Z"/><path class="${c('abdomen')}" d="M0 -26L11 -28C10 -18 10 -8 9 4L0 6Z"/>`;
  const cuerpo = x.frente
    ? `<g data-p="raiz"><g data-p="torso">${cabeza}${torso}</g>${['i', 'd'].map(p => `<g${p === 'i' ? ' transform="scale(-1 1)"' : ''}>${pierna(p)}${brazo(p)}${hombro(p)}</g>`).join('')}</g>`
    : `<g class="lejos">${pierna('i')}${brazo('i')}</g>${`<g data-p="torso">${cabeza}${torso}</g>`}${pierna('d')}${brazo('d')}${hombro('d')}`;
  const detras = ['barra', 'espalda', 'cadera'].includes(x.eq) && !x.frente;
  return `<path class="piso" d="M-60 151H300"/>${x.deco || ''}${detras ? '' : cuerpo}<g data-p="eq"></g>${detras ? cuerpo : ''}`;
}
const disco = (x, y) => `<circle class="disco-l" cx="${n(x)}" cy="${n(y)}" r="19"/><circle class="disco-c" cx="${n(x)}" cy="${n(y)}" r="5"/>`;
function equipo(x, r) {
  const local = (p, s) => { const a = r.rot * RAD, X = p[0] * s, Y = p[1]; return [r.h[0] + X * Math.cos(a) - Y * Math.sin(a), r.h[1] + X * Math.sin(a) + Y * Math.cos(a)]; };
  const md = x.frente ? local(punta(...r.der.brazo.fin, r.der.brazo.b, 2), 1) : punta(...r.der.brazo.fin, r.der.brazo.b, 2), mi = x.frente ? local(punta(...r.izq.brazo.fin, r.izq.brazo.b, 2), -1) : punta(...r.izq.brazo.fin, r.izq.brazo.b, 2);
  const pesa = ([a, b], g = 0) => `<g transform="translate(${n(a)} ${n(b)}) rotate(${n(g)})"><path class="obj-l" d="M-8 0H8"/><rect class="disco-l" x="-14" y="-6.5" width="7" height="13" rx="2.5"/><rect class="disco-l" x="7" y="-6.5" width="7" height="13" rx="2.5"/></g>`;
  const linea = (a, b) => `<path class="cable" d="M${n(a[0])} ${n(a[1])}L${n(b[0])} ${n(b[1])}"/>`;
  const pieR = r.der.pierna;
  switch (x.eq) {
    case 'barra': return x.frente ? `<path class="obj-l grueso" d="M${n(mi[0] - 34)} ${n(mi[1])}H${n(md[0] + 34)}"/>${[[mi[0] - 30, -1], [md[0] + 24, 1]].map(([q]) => `<rect class="disco-l" x="${n(q)}" y="${n(md[1] - 17)}" width="6" height="34" rx="2.5"/>`).join('')}` : disco(...md);
    case 'espalda': { const a = r.t * RAD; return disco(r.h[0] + Math.sin(a) * 51 - Math.cos(a) * 9, r.h[1] - Math.cos(a) * 51 - Math.sin(a) * 9); }
    case 'cadera': return disco(r.h[0] - 2, r.h[1] - 13);
    case 'mancuerna': return x.frente ? pesa(md) + pesa(mi) : pesa(md);
    case 'martillo': return pesa(md, 90 - r.der.brazo.b);
    case 'mochila': return `<rect class="obj" x="${n(md[0] - 11)}" y="${n(md[1])}" width="22" height="26" rx="7"/><path class="obj-l" d="M${n(md[0] - 6)} ${n(md[1] + 14)}h12"/>`;
    case 'polea': return linea(x.de, md) + `<circle class="disco-c" cx="${x.de[0]}" cy="${x.de[1]}" r="5"/><path class="obj-l grueso" d="M${n(md[0])} ${n(md[1] - 6)}v12"/>`;
    case 'cruce': return linea([22, -30], mi) + linea([198, -30], md) + '<circle class="disco-c" cx="22" cy="-30" r="5"/><circle class="disco-c" cx="198" cy="-30" r="5"/>';
    case 'polea-baja': return linea([40, 142], md) + '<circle class="disco-c" cx="40" cy="142" r="5"/>';
    case 'jalon': return linea([110, -34], [110, md[1]]) + `<path class="obj-l grueso" d="M${n(mi[0] - 14)} ${n(mi[1] + 5)}L${n(mi[0])} ${n(mi[1])}H${n(md[0])}L${n(md[0] + 14)} ${n(md[1] + 5)}"/>`;
    case 'manija': return x.frente ? `<path class="obj-l grueso" d="M${n(mi[0] - 9)} ${n(mi[1])}h18M${n(md[0] - 9)} ${n(md[1])}h18"/>` : `<path class="obj-l grueso" d="M${n(md[0])} ${n(md[1] - 10)}v20"/>`;
    case 'rodillo': return `<circle class="disco-l" cx="${n(pieR.fin[0] + Math.cos(pieR.b * RAD) * 9 * (pieR.a < 0 ? -1 : 1))}" cy="${n(pieR.fin[1] - Math.sin(pieR.b * RAD) * 9 * (pieR.a < 0 ? -1 : 1))}" r="6"/>`;
    case 'plataforma': { const [a, b] = pieR.fin; return `<path class="obj-l grueso" d="M${n(a - 20)} ${n(b - 28)}L${n(a + 28)} ${n(b + 20)}"/>`; }
    case 'hombreras': return `<rect class="obj" x="${n(r.hombro[0] - 14)}" y="${n(r.hombro[1] - 16)}" width="34" height="8" rx="4"/><path class="obj-l" d="M${n(r.hombro[0] + 20)} ${n(r.hombro[1] - 12)}H150V150"/>`;
  }
  return '';
}
function aplicar(svg, id, u) {
  const def = M[id], x = def[2] || {}, r = resolver(def, u);
  const p = svg._p ??= Object.fromEntries([...svg.querySelectorAll('[data-p]')].map(e => [e.dataset.p, e])), t = (q, v) => p[q]?.setAttribute('transform', v);
  if (x.frente) { t('raiz', `translate(${n(r.h[0])} ${n(r.h[1])}) rotate(${n(r.rot)})`); t('torso', `scale(1 ${n(r.ts)})`); } else t('torso', `translate(${n(r.h[0])} ${n(r.h[1])}) rotate(${n(r.t)})`);
  for (const [q, l] of [['d', r.der], ['i', r.izq]]) {
    t(q + 'b1', pos(l.brazo.o, l.brazo.a, l.brazo.s1)); t(q + 'b2', pos(l.brazo.codo, l.brazo.b, l.brazo.s2)); t(q + 'h', pos(l.brazo.o));
    t(q + 'p1', pos(l.pierna.o, l.pierna.a, l.pierna.s1)); t(q + 'p2', pos(l.pierna.codo, l.pierna.b, l.pierna.s2)); t(q + 'pie', pos(l.pierna.fin, -(l.pierna.fa || 0)));
  }
  // El equipo se arma una vez; después solo se cambian los números que se movieron
  const html = equipo(x, r), eq = svg._eq;
  if (!eq) { p.eq.innerHTML = html; svg._eq = [...p.eq.querySelectorAll('*')].flatMap(e => [...e.attributes].map(a => ({ e, k: a.name, v: a.value }))); }
  else (html.match(/"[^"]*"/g) || []).forEach((v, i) => { v = v.slice(1, -1); if (eq[i].v !== v) { eq[i].v = v; eq[i].e.setAttribute(eq[i].k, v); } });
}
// Encuadre: lo justo para que entren las dos poses
function encuadre(id) {
  const x = M[id][2] || {}, xs = [], ys = [150];
  for (const u of [0, .5, 1]) {
    const r = resolver(M[id], u), a = r.rot * RAD, loc = ([X, Y], s) => [r.h[0] + X * s * Math.cos(a) - Y * Math.sin(a), r.h[1] + X * s * Math.sin(a) + Y * Math.cos(a)];
    const cab = x.frente ? loc([0, -68 * r.ts - (1 - r.ts) * 6], 1) : [r.h[0] + Math.sin(r.t * RAD) * 68, r.h[1] - Math.cos(r.t * RAD) * 68];
    const ps = [cab, ...['der', 'izq'].flatMap(q => [r[q].brazo.codo, r[q].brazo.fin, r[q].pierna.codo, r[q].pierna.fin].map(v => x.frente ? loc(v, q === 'der' ? 1 : -1) : v))];
    if (x.eq === 'barra' && !x.frente) ps.push([r.der.brazo.fin[0], r.der.brazo.fin[1] - 14]);
    if (x.eq === 'plataforma') ps.push([r.der.pierna.fin[0] + 20, r.der.pierna.fin[1] - 24]);
    ps.forEach(([X, Y]) => { xs.push(X); ys.push(Y - 12); });
  }
  if (x.eq === 'barra' && x.frente) xs.push(30, 190);
  let x0 = Math.min(...xs) - 16, x1 = Math.max(...xs) + 16, y0 = Math.min(...ys) - 6, y1 = 156;
  const alto = Math.max(y1 - y0, 118), ancho = Math.max(x1 - x0, alto * 1.15), cx = (x0 + x1) / 2;
  return `${n(cx - ancho / 2)} ${n(y1 - alto)} ${n(ancho)} ${n(alto)}`;
}

const cuarto = matchMedia('(prefers-reduced-motion: reduce)');
const suave = u => u * u * (3 - 2 * u);
function fase(ms, quieto) { // sube 1,1 s, pausa, vuelve en 1,4 s, pausa
  if (quieto) return (1 - Math.cos(ms / 1400 * Math.PI)) / 2;
  const t = ms % 3100; return t < 300 ? 0 : t < 1400 ? suave((t - 300) / 1100) : t < 1700 ? 1 : 1 - suave((t - 1700) / 1400);
}
export const demo = id => `<button class="demo" data-demo="${id}" aria-pressed="false" aria-label="Animación de ${POR_ID[id].nombre}. Tocá para pausar o seguir."><svg viewBox="${encuadre(id)}" aria-hidden="true">${dibujar(id)}</svg></button>`;
export const fijar = (b, u) => aplicar(b.firstElementChild, b.dataset.demo, u);

let ultimo = 0, inicio = performance.now();
export function animar(raiz) { // deja lista la primera pose apenas se dibuja la pantalla
  raiz.querySelectorAll('[data-demo]').forEach(b => { if (cuarto.matches) b.setAttribute('aria-pressed', 'true'); fijar(b, cuarto.matches ? 1 : fase(performance.now() - inicio, M[b.dataset.demo][2]?.quieto)); });
}
function cuadro(ahora) {
  requestAnimationFrame(cuadro);
  if (ahora - ultimo < 10) return; ultimo = ahora;
  const hoja = document.querySelector('dialog[open]');
  (hoja || document).querySelectorAll('[data-demo][aria-pressed=false]').forEach(b => { const u = fase(ahora - inicio, M[b.dataset.demo][2]?.quieto); if (b._u !== u) fijar(b, b._u = u); });
}
requestAnimationFrame(cuadro);
document.addEventListener('click', e => { const b = e.target.closest('[data-demo]'); if (b) b.setAttribute('aria-pressed', b.getAttribute('aria-pressed') === 'true' ? 'false' : 'true'); });
