// Genera los íconos PNG. El logo es una F hecha con hierro: el disco es el palo, y la barra que lo atraviesa es una luz LED.
// Uso: node pruebas/iconos.js
import { deflateSync, crc32 } from 'node:zlib';
import { writeFileSync } from 'node:fs';
const INCLINA = .16; // la F se inclina hacia adelante
const HIERRO = [[27, 19, 17, 62, 4.5], [48, 19, 31, 16, 4.5]]; // x, y, ancho, alto, radio (lienzo de 100)
const LED = [48, 45.5, 26, 9, 4.5];
const dist = (u, v, [x, y, w, h, r]) => {
  const dx = Math.abs(u - x - w / 2) - w / 2 + r, dy = Math.abs(v - y - h / 2) - h / 2 + r;
  return Math.hypot(Math.max(dx, 0), Math.max(dy, 0)) + Math.min(Math.max(dx, dy), 0) - r;
};
const mezcla = (a, b, t) => a.map((q, i) => q + (b[i] - q) * Math.min(1, Math.max(0, t)));
function color(x, y) {
  const u = x + (y - 50) * INCLINA, v = y, led = dist(u, v, LED);
  let c = mezcla([30, 30, 31], [8, 8, 9], Math.hypot(x - 50, y - 42) / 62);
  for (const p of HIERRO) if (dist(u, v, p) <= 0) {
    c = mezcla([252, 252, 253], [150, 153, 158], (v - 19) / 66);
    c = mezcla(c, [255, 110, 10], .75 * Math.exp(-Math.max(led, 0) / 5)); // reflejo de la luz en el metal
  }
  if (led <= 0) return mezcla([255, 106, 0], [255, 222, 165], -led / 4.5);
  const luz = .62 * Math.exp(-led / 3.2) + .3 * Math.exp(-led / 13);
  return c.map((q, i) => Math.min(255, q + [255, 80, 0][i] * luz * (1 - q / 300)));
}
function png(n, escala) {
  const S = n > 300 ? 3 : 4, filas = [];
  for (let y = 0; y < n; y++) {
    const fila = Buffer.alloc(1 + n * 3);
    for (let x = 0; x < n; x++) {
      const suma = [0, 0, 0];
      for (let k = 0; k < S * S; k++) {
        const c = color((((x + (k % S + .5) / S) / n) * 100 - 50) / escala + 50, (((y + ((k / S | 0) + .5) / S) / n) * 100 - 50) / escala + 50);
        c.forEach((q, i) => suma[i] += q);
      }
      suma.forEach((q, i) => fila[1 + x * 3 + i] = Math.round(q / S / S));
    }
    filas.push(fila);
  }
  const bloque = (t, d) => { const b = Buffer.alloc(12 + d.length); b.writeUInt32BE(d.length); b.write(t, 4); d.copy(b, 8); b.writeUInt32BE(crc32(b.subarray(4, 8 + d.length)), 8 + d.length); return b; };
  const ih = Buffer.alloc(13); ih.writeUInt32BE(n, 0); ih.writeUInt32BE(n, 4); ih[8] = 8; ih[9] = 2;
  return Buffer.concat([Buffer.from('89504e470d0a1a0a', 'hex'), bloque('IHDR', ih), bloque('IDAT', deflateSync(Buffer.concat(filas), { level: 9 })), bloque('IEND', Buffer.alloc(0))]);
}
for (const [nombre, n, e] of [['icono-180', 180, 1], ['icono-192', 192, 1], ['icono-512', 512, 1], ['icono-maskable-512', 512, .78]])
  writeFileSync(new URL(`../iconos/${nombre}.png`, import.meta.url), png(n, e));
// favicon.ico: tres tamaños en un solo archivo
const chicos = [16, 32, 48].map(n => [n, png(n, 1.25)]), cab = Buffer.alloc(6 + 16 * chicos.length); cab.writeUInt16LE(1, 2); cab.writeUInt16LE(chicos.length, 4);
let desde = cab.length; chicos.forEach(([n, d], i) => { const o = 6 + i * 16; cab[o] = cab[o + 1] = n; cab.writeUInt16LE(1, o + 4); cab.writeUInt16LE(24, o + 6); cab.writeUInt32LE(d.length, o + 8); cab.writeUInt32LE(desde, o + 12); desde += d.length; });
writeFileSync(new URL('../favicon.ico', import.meta.url), Buffer.concat([cab, ...chicos.map(c => c[1])]));
