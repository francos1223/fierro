// Figura anatómica propia: media silueta (derecha) que se espeja. Cada músculo se enciende según lo que se trabaja.
import { POR_ID } from './datos.js';

const FRENTE = [
  ['', 'M50 24 L55 23C55 28 56.5 31 60 33L50 36Z'],
  ['trapecio', 'M55.6 27C57 31 62 33 67.5 34.3L58 36C55.6 34 55 31 55.6 27Z'],
  ['deltoide', 'M67 35C73 34 79.3 38 80.6 45C81.4 50 80 54 78 57C75 54 72 49 69 45C66 42 64 38 67 35Z'],
  ['pecho', 'M50.8 38C56 35.8 63 36.4 65.8 39.6C68 43.4 71 47.6 72.6 51C71 57 64 60.4 58 60C54 59.6 51.4 57.6 50.8 55Z'],
  ['biceps', 'M74.4 54.4C77 57.4 79.4 58.6 80.6 57.8C83.2 62 83.8 70 82 76C80 78.2 77.4 77 76.4 75C74.4 68 73.4 60 74.4 54.4Z'],
  ['', 'M77 78.4C79.4 79.8 82 79.2 83 77.4C87 82 89.4 90 88.8 99.4L84.6 101C81 94 77.4 87 77 78.4Z'],
  ['', 'M84.6 102.6L88.9 100.8C91.4 104 92.4 109.4 90.6 114.4C88.6 117 86 115 85.4 111Z'],
  ['oblicuo', 'M62.4 62C66 61.2 69.6 58.6 72 55.8C72.4 63 70 72 68.6 80C68 86 69 91 70 95L62.6 99.4C63.2 88 62.8 75 62.4 62Z'],
  ['abdomen', 'M50.8 61C55 62.6 59 62.6 61.2 62.2L61.4 69.8L50.8 70.6Z'],
  ['abdomen', 'M50.8 72L61.5 71.2L61.6 79.8L50.8 80.6Z'],
  ['abdomen', 'M50.8 82L61.6 81.2C62 90 60 98 55 105.6L50.8 108.6Z'],
  ['cuadriceps', 'M70.6 97C74.8 106 76.2 120 73.6 134C72.6 141 70.6 146 68.6 149C66 146 65.4 140 65.4 134C65.4 120 66 108 70.6 97Z'],
  ['cuadriceps', 'M62.2 101L69 97.6C65.6 108 64.4 120 64.2 134C64.1 140 63.5 145 62 147.6C59 143 57.6 134 57 124C56.5 115 58.2 106 62.2 101Z'],
  ['aductor', 'M60.4 101.8C57 106 55.4 114 55.8 124C56.2 131 57.6 140 60.4 148C58 150 55.4 148 54.4 144C52 134 51 120 51.3 111Z'],
  ['', 'M59.6 151C62 149.6 65.6 149.6 68 151C68.6 155 67.6 158 64 159C61 158.6 59.2 155 59.6 151Z'],
  ['gemelo', 'M68.8 155C72.2 162 72.6 172 70.2 182C69 188 67.6 194 67 199L64.9 199C65.1 186 65.1 172 65.1 160.4Z'],
  ['gemelo', 'M58.8 156C56.2 163 56.4 172 59 181C60.5 187 61.4 193 61.5 199L63.8 199C64 186 64 172 63.8 160.4C61.5 160 59.8 158.6 58.8 156Z'],
  ['', 'M61.3 201L67.2 201C69 205 71.6 208 72 211C69 213.6 63 213.6 61 212C60.5 208 60.8 204 61.3 201Z'],
];
const ESPALDA = [
  ['trapecio', 'M50.6 25L54.6 24C55 29 59 32.6 66 35C62 39 57 45 54.6 54L50.6 66Z'],
  ['deltoide-post', FRENTE[2][1]],
  ['dorsal', 'M66 36.6C68 40 71 45 73.4 50C70 53 64 53 57 50C59 44 62 39.6 66 36.6Z'],
  ['dorsal', 'M56.2 51.6C62 55 69 55 73.6 52.4C73.6 62 70 73 62 84C57 82 53.6 76 51.2 68Z'],
  ['lumbar', 'M50.8 70.6C53.6 78 57 84 61.4 86.4C60 90 58 93 56 95L50.8 99Z'],
  ['oblicuo', 'M71.6 64C70 73 67 79.6 63 85.4C66 88 69 91 70 94C68 88 69 78 71.6 64Z'],
  ['triceps', FRENTE[4][1]], ['', FRENTE[5][1]], ['', FRENTE[6][1]],
  ['gluteo', 'M50.8 101C55 95.6 62 90 69 94.6C74 101 75 110 72.6 117C66 121.6 56 121 50.8 115.6Z'],
  ['femoral', 'M73 119.6C74.6 128 73 139 69.6 149C66.4 147 64.6 140 63.9 132C63.6 127 63.6 123.6 64 121.6C67.6 121.6 70.6 121 73 119.6Z'],
  ['femoral', 'M62.6 121.6C62.4 130 62.8 139 65 147.6C63.6 150 60.6 150.6 58.6 149C54.6 140 51.8 128 51.3 118.6C54.6 121 58.6 121.9 62.6 121.6Z'],
  ['gemelo', 'M65 152C67 151 69 151 70 152C73 159 73.6 168 71 176C69 179 66 178 65 174Z'],
  ['gemelo', 'M63.6 152C61.6 151 59.6 151.6 58.6 153C55.6 160 55.6 170 58.6 178C61 181.6 63.4 180 63.6 175Z'],
  ['', 'M59.6 181.6C62 184 66 183 69.8 179.6C68.6 187 67 194 67 201L61.5 201C61.5 194 60.6 187 59.6 181.6Z'],
  ['', 'M61.3 203L67.3 203C68.6 206 69.6 209 69 212C66 213.6 62.5 213.6 60.5 212Z'],
];
const CABEZA = 'M50 2.5C55.6 2.5 58.4 6.6 58.2 12C58 17 55.4 23.4 50 23.6C44.6 23.4 42 17 41.8 12C41.6 6.6 44.4 2.5 50 2.5Z';

// Músculos por movimiento: primero los principales, después los que ayudan. Último dato: encuadre de la miniatura.
const TRABAJO = {
  rodilla: ['cuadriceps gluteo', 'aductor femoral', 'f 22 92 56'], unilateral: ['cuadriceps gluteo', 'femoral', 'f 22 92 56'], cuadriceps: ['cuadriceps', '', 'f 22 92 56'],
  cadera: ['femoral gluteo', 'lumbar', 'e 20 92 60'], femoral: ['femoral', 'gemelo', 'e 20 100 60'], gluteo: ['gluteo', 'femoral', 'e 22 82 56'], pantorrilla: ['gemelo', '', 'e 20 145 60'],
  empuje_h: ['pecho', 'triceps deltoide', 'f 18 22 64'], pecho: ['pecho', 'deltoide', 'f 18 22 64'],
  empuje_v: ['deltoide', 'triceps trapecio', 'f 18 16 64'], lateral: ['deltoide', '', 'f 18 16 64'], posterior: ['deltoide-post', 'trapecio dorsal', 'e 18 16 64'],
  tiron_h: ['dorsal trapecio', 'biceps deltoide-post', 'e 18 24 64'], tiron_v: ['dorsal', 'biceps', 'e 18 24 64'],
  biceps: ['biceps', '', 'f 58 45 42'], triceps: ['triceps', '', 'e 58 45 42'], core: ['abdomen', 'oblicuo', 'f 24 54 52'],
};
export function musculosDe(ids) {
  const m = {};
  for (const id of ids) {
    const [p, s] = TRABAJO[POR_ID[id].patron];
    s.split(' ').forEach(x => x && (m[x] ??= 1)); p.split(' ').forEach(x => m[x] = 2);
  }
  return m;
}
const cuerpo = (partes, m) => {
  const mitad = partes.map(([k, d]) => `<path class="${m[k] === 2 ? 'm2' : m[k] ? 'm1' : 'm0'}" d="${d}"/>`).join('');
  return `<path class="m0" d="${CABEZA}"/>${mitad}<g transform="matrix(-1 0 0 1 100 0)">${mitad}</g>`;
};
// Frente y espalda juntos
export const figura = (ids, clase = '') => { const m = musculosDe(ids); return `<svg class="figura ${clase}" viewBox="0 0 214 216" aria-hidden="true">${cuerpo(FRENTE, m)}<g transform="translate(114)">${cuerpo(ESPALDA, m)}</g></svg>`; };
// Recorte sobre el músculo principal
export function mini(id) {
  const [lado, x, y, t] = TRABAJO[POR_ID[id].patron][2].split(' ');
  return `<span class="mini"><svg viewBox="${x} ${y} ${t} ${t}" aria-hidden="true">${cuerpo(lado === 'f' ? FRENTE : ESPALDA, musculosDe([id]))}</svg></span>`;
}
// Degradados que usan todas las figuras
export const DEFS = `<svg width="0" height="0" style="position:absolute" aria-hidden="true"><defs>
<linearGradient id="g0" gradientUnits="userSpaceOnUse" x1="50" y1="0" x2="96" y2="0"><stop offset="0" stop-color="#4b4c4f"/><stop offset="1" stop-color="#242527"/></linearGradient>
<linearGradient id="g2" gradientUnits="userSpaceOnUse" x1="50" y1="0" x2="92" y2="0"><stop offset="0" style="stop-color:#ff7d0c"/><stop offset="1" style="stop-color:#ff5a00"/></linearGradient></defs></svg>`;
