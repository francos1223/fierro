// Dos dispositivos contra un Supabase simulado. Correr: node pruebas/nube.test.js
import assert from 'node:assert/strict';
import { armarRutina } from '../reglas.js';
const tabla = new Map(); let red = true, vencido = false, pedidos = 0, alTraer = null;
const cajas = {}; let quien = 'celu';
globalThis.localStorage = { getItem: k => cajas[quien + k] ?? null, setItem: (k, v) => { cajas[quien + k] = v; }, removeItem: k => { delete cajas[quien + k]; } };
const resp = (d, s = 200) => new Response(d == null ? '' : JSON.stringify(d), { status: s });
globalThis.fetch = async (u, o) => {
  if (!red) throw new TypeError('sin red'); pedidos++; const url = new URL(u), q = url.searchParams, b = o.body && JSON.parse(o.body);
  if (url.pathname.endsWith('/token')) {
    if (q.get('grant_type') === 'password' ? b.password !== 'x' : vencido) return resp({ error_code: q.get('grant_type') === 'password' ? 'invalid_credentials' : 'refresh_token_not_found' }, 400);
    return resp({ user: { id: 'id-' + (b.email || 'a@b'), email: b.email || 'a@b' }, access_token: 't', refresh_token: 'r', expires_in: 3600 });
  }
  assert.equal(o.headers.authorization, 'Bearer t');
  if (o.method === 'POST') { for (const f of b) { const v = tabla.get(f.id); assert(f.ts > 0); if (!v || f.ts > v.ts) tabla.set(f.id, structuredClone(f)); } return new Response(null, { status: 201 }); }
  let l = [...tabla.values()].sort((x, y) => x.id < y.id ? -1 : 1);
  if (q.get('id')) { const ids = JSON.parse('[' + q.get('id').slice(4, -1) + ']'); l = l.filter(f => ids.includes(f.id)); alTraer?.(); return resp(l); }
  return resp(l.slice(+q.get('offset'), +q.get('offset') + +q.get('limit')).map(({ id, ts }) => ({ id, ts })));
};
const n = await import('../nube.js');
const perfil = { objetivo: 'musculo', nivel: 2, dias: 3, tiempo: 60, lugar: 'gimnasio', molestias: [], prioridad: '', updatedAt: 100 };
const rut = t => ({ ...armarRutina(perfil), updatedAt: t });
const ses = (id, t) => ({ id, tipo: 'torso', nombre: 'Torso', inicio: t, fin: t + 1, updatedAt: t + 1, items: [] });
const valido = d => d.sesiones.every(s => s.tipo) && (!d.rutina || d.rutina.dias?.length);
const nuevo = () => ({ version: 1, perfil: null, rutina: null, sesiones: [], activa: null });
const D = { celu: nuevo(), compu: nuevo() };
const sync = q => { quien = q; return n.sincronizar(() => D[q], valido); }, ids = q => D[q].sesiones.map(s => s.id).join();
quien = 'celu'; await assert.rejects(n.entrar('a@b', 'mal'), e => e.codigo === 'invalid_credentials'); assert.equal(n.cuenta(), null);
for (quien of ['celu', 'compu']) await n.entrar('a@b', 'x');
assert(!JSON.stringify(cajas).includes('"x"'), 'la contraseña no se guarda');
Object.assign(D.celu, { perfil, rutina: rut(100), sesiones: [ses('a', 1000)] }); D.compu.sesiones = [ses('b', 2000)];
await sync('celu'); await sync('compu'); await sync('celu');
assert.equal(ids('celu'), 'a,b'); assert.equal(ids('compu'), 'a,b'); assert.equal(D.compu.rutina.id, D.celu.rutina.id);
pedidos = 0; assert.equal(await sync('celu'), 0); assert.equal(pedidos, 1, 'sin cambios: un solo pedido');
// rutina: gana la más nueva
D.compu.rutina = rut(500); D.celu.rutina.updatedAt = 300; await sync('compu'); await sync('celu'); assert.equal(D.celu.rutina.id, D.compu.rutina.id);
// borrar y deshacer
D.celu.sesiones = D.celu.sesiones.filter(s => s.id !== 'a'); D.celu.borrados = { a: 5000 }; await sync('celu'); await sync('compu'); assert.equal(ids('compu'), 'b');
delete D.celu.borrados.a; D.celu.sesiones.unshift({ ...ses('a', 1000), updatedAt: 6000 }); await sync('celu'); await sync('compu'); assert.equal(ids('compu'), 'a,b'); assert(!D.compu.borrados.a);
// sin red no se pierde nada
red = false; D.celu.sesiones.push(ses('c', 7000)); await assert.rejects(sync('celu')); assert.equal(ids('celu'), 'a,b,c'); red = true; await sync('celu'); await sync('compu'); assert.equal(ids('compu'), 'a,b,c');
// un entrenamiento terminado mientras baja otro no se pierde
D.celu.sesiones.push(ses('d', 8000)); await sync('celu'); alTraer = () => { alTraer = null; D.compu.sesiones.push(ses('e', 9000)); }; await sync('compu'); await sync('celu'); assert.equal(ids('compu'), 'a,b,c,d,e'); assert.equal(ids('celu'), 'a,b,c,d,e');
// fila rota: se ignora sin romper el resto
tabla.set('rota', { id: 'rota', ts: 9999, datos: { id: 'rota' } }); await sync('compu'); assert.equal(ids('compu'), 'a,b,c,d,e');
// más de 1000 entrenamientos
for (let i = 0; i < 1100; i++) tabla.set('z' + i, { id: 'z' + i, ts: 10001 + i, datos: ses('z' + i, 10000 + i) }); await sync('compu'); assert.equal(D.compu.sesiones.length, 1105);
// rutina distinta en un dispositivo que se conecta
D.nuevo = { ...nuevo(), perfil, rutina: rut(1) }; quien = 'nuevo'; await n.entrar('a@b', 'x'); assert(await n.rutinaDistinta(D.nuevo)); D.nuevo.rutina = null; assert.equal(await n.rutinaDistinta(D.nuevo), null);
// otra persona entra mientras baja la sincronización anterior: no se mezcla nada
D.otra = nuevo(); D.otra.sesiones = [ses('mia', 5)]; quien = 'otra'; await n.entrar('a@b', 'x'); await sync('otra').catch(() => {});
D.otra = nuevo(); let entrada; alTraer = () => { alTraer = null; entrada = n.entrar('c@d', 'x'); }; const antes = tabla.size;
await assert.rejects(sync('otra'), /Cambió la cuenta/); await entrada; assert.equal(D.otra.sesiones.length, 0); assert.equal(tabla.size, antes); assert.equal(n.cuenta().correo, 'c@d');
// cuenta guardada por una versión anterior: el id sale del token
localStorage.setItem('fierro.cuenta', JSON.stringify({ correo: 'v', acceso: `x.${btoa(JSON.stringify({ sub: 'viejo' }))}.y` })); n.completarId(); assert.equal(n.cuenta().id, 'viejo');
// sesión vencida
vencido = true; quien = 'celu'; n.marcar({ vence: 0 }); await assert.rejects(sync('celu')); assert(n.cuenta().caida); assert.equal(ids('celu'), 'a,b,c,d,e');
console.log('OK: sincronización entre dos dispositivos');
