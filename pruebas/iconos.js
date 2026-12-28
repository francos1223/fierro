// Genera los íconos PNG: una barra cargada con discos de color. Uso: node pruebas/iconos.js
import { deflateSync, crc32 } from 'node:zlib';
import { writeFileSync } from 'node:fs';
const hex = h => [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16));
const FORMAS = [ // x, y, ancho, alto, radio, color (en un lienzo de 100)
  [8, 46.5, 84, 7, 3, '#c9d2da'],
  [32, 18, 11, 64, 4, '#e5484d'], [57, 18, 11, 64, 4, '#e5484d'],
  [21, 27, 9, 46, 3.5, '#ffc933'], [70, 27, 9, 46, 3.5, '#ffc933'],
  [13, 36, 6, 28, 2.5, '#f3f5f1'], [81, 36, 6, 28, 2.5, '#f3f5f1'],
].map(f => [...f.slice(0, 5), hex(f[5])]);
function png(n, escala) {
  const S = 4, filas = [];
  for (let y = 0; y < n; y++) {
    const fila = Buffer.alloc(1 + n * 3);
    for (let x = 0; x < n; x++) {
      const suma = [0, 0, 0];
      for (let k = 0; k < S * S; k++) {
        const u = (((x + (k % S + .5) / S) / n) * 100 - 50) / escala + 50, v = (((y + ((k / S | 0) + .5) / S) / n) * 100 - 50) / escala + 50;
        let c = hex('#1c2836');
        for (const [fx, fy, w, h, r, col] of FORMAS) {
          const dx = Math.max(Math.abs(u - fx - w / 2) - w / 2 + r, 0), dy = Math.max(Math.abs(v - fy - h / 2) - h / 2 + r, 0);
          if (dx * dx + dy * dy <= r * r) c = col;
        }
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
for (const [nombre, n, e] of [['icono-180', 180, .9], ['icono-192', 192, .9], ['icono-512', 512, .9], ['icono-maskable-512', 512, .7]])
  writeFileSync(new URL(`../iconos/${nombre}.png`, import.meta.url), png(n, e));
