import assert from 'node:assert/strict';
import { EJERCICIOS, POR_ID } from '../datos.js';
import { PREGUNTAS, armarRutina, compatible, minutos, sugerir, comparar, discos, siguienteDia, alternativas } from '../reglas.js';

assert.equal(Object.keys(POR_ID).length, EJERCICIOS.length, 'ids repetidos');
const op = k => PREGUNTAS.find(p => p.clave === k).opciones.map(o => o[0]);
const zonas = op('molestias');
const molestias = Array.from({ length: 16 }, (_, i) => zonas.filter((_, b) => i >> b & 1));
let n = 0, pasados = 0, peor = 0, sinAlternativa = new Set();
for (const objetivo of op('objetivo')) for (const nivel of op('nivel')) for (const dias of op('dias')) for (const tiempo of op('tiempo'))
for (const lugar of op('lugar')) for (const m of molestias) for (const prioridad of op('prioridad')) {
  const p = { objetivo, nivel, dias, tiempo, lugar, molestias: m, prioridad }, donde = JSON.stringify(p);
  let id = 0; const r = armarRutina(p, () => String(id++)); n++;
  assert.equal(r.dias.length, dias, donde);
  for (const d of r.dias) {
    const ids = d.ejercicios.map(x => x.ejId);
    assert(ids.length >= 4 && ids.length <= 7, `${ids.length} ejercicios ${donde}`);
    assert.equal(new Set(ids).size, ids.length, 'repetido ' + donde);
    for (const x of d.ejercicios) {
      assert(compatible(POR_ID[x.ejId], p), x.ejId + donde);
      assert(x.series >= 2 && x.series <= 5 && x.min < x.max, donde);
      if (!alternativas(x.ejId, p).length) sinAlternativa.add(x.ejId);
    }
    const extra = minutos(d.ejercicios) - tiempo; if (extra > 0) pasados++; peor = Math.max(peor, extra);
  }
}
assert(peor <= 5, `se pasa ${peor} min`);

const plan = { ejId: 'press-banca', series: 3, min: 8, max: 12 };
const s = (...r) => ({ series: r.map(([kg, reps]) => ({ kg, reps })) });
assert.equal(sugerir(plan, s([60, 12], [60, 12], [60, 12])).kg, 62.5);
assert.equal(sugerir(plan, s([60, 12], [60, 12], [60, 10])).kg, 60);
assert.equal(sugerir(plan, s([60, 12], [60, 12])).kg, 60, 'series incompletas no suben');
assert.equal(sugerir(plan).kg, null);
assert.equal(comparar({ kg: 62.5, reps: 8 }, { kg: 60, reps: 8 }, 'kg').signo, 1);
assert.equal(comparar({ kg: 65, reps: 8 }, { kg: 62.5, reps: 12 }, 'kg').signo, 1, 'seguir la sugerencia es avance');
assert.equal(comparar({ kg: 55, reps: 12 }, { kg: 60, reps: 8 }, 'kg').signo, 0);
assert.equal(comparar({ kg: 60, reps: 7 }, { kg: 60, reps: 8 }, 'kg').signo, -1);
assert.equal(comparar({ kg: 60, reps: 8 }, { kg: 60, reps: 8 }, 'kg').texto, 'Igual');
assert.deepEqual(discos(102.5), { lado: [25, 15, 1.25], exacto: true });
assert.deepEqual(discos(20), { lado: [], exacto: true });
assert.equal(discos(21).exacto, false);
const rut = { dias: [{ id: 'a' }, { id: 'b' }] };
assert.equal(siguienteDia(rut, []), 0);
assert.equal(siguienteDia(rut, [{ diaId: 'a' }, { diaId: 'vieja' }]), 1);
assert.equal(siguienteDia(rut, [{ diaId: 'b' }]), 0);
// Cada ejercicio tiene animación
Object.assign(globalThis, { matchMedia: () => ({ matches: false }), requestAnimationFrame() {}, document: { addEventListener() {} } });
const { TIENE, demo } = await import('../demo.js');
for (const e of EJERCICIOS) { assert(TIENE(e.id), 'sin animación: ' + e.id); assert(!demo(e.id).includes('NaN'), 'animación rota: ' + e.id); }
console.log(`OK: ${n} perfiles. Días pasados de tiempo: ${pasados} (peor: ${peor} min). Sin alternativa en algún caso: ${[...sinAlternativa].join(', ') || 'ninguno'}`);
const v = armarRutina({ objetivo: 'musculo', nivel: 2, dias: 3, tiempo: 60, lugar: 'gimnasio', molestias: [], prioridad: '' });
for (const d of v.dias) console.log(d.nombre, minutos(d.ejercicios) + ' min:', d.ejercicios.map(x => `${x.ejId} ${x.series}x${x.min}-${x.max}`).join(' | '));
