// Cuenta y sincronización con Supabase, sin librerías. El dispositivo manda: la app funciona igual sin red ni cuenta.
// Cada fila es la rutina con el perfil (id "rutina") o un entrenamiento (su id). Gana el cambio más nuevo; datos null = borrado.
const URL_BASE = 'https://yebhziheiwvokokmrfrf.supabase.co';
const LLAVE = 'sb_publishable_d6Tgo_N2XuazISZMVYo0lg_NFGOZPpn'; // pública a propósito: el acceso lo controla la base (ver supabase/registros.sql)
const CLAVE = 'fierro.cuenta';
export const SITIO = 'https://francos1223.github.io/fierro/'; // los links siempre apuntan a la app publicada

export const cuenta = () => { try { return JSON.parse(localStorage.getItem(CLAVE)); } catch { return null; } };
const anotar = c => c ? localStorage.setItem(CLAVE, JSON.stringify(c)) : localStorage.removeItem(CLAVE);
// Cuentas guardadas por versiones anteriores: no tenían id. Sale del token, sin red.
export function completarId() { const c = cuenta(); if (c && !c.id) try { anotar({ ...c, id: JSON.parse(atob(c.acceso.split('.')[1].replace(/-/g, '+').replace(/_/g, '/'))).sub }); } catch { /* se completa al renovar el token */ } }
export const marcar = x => { const c = cuenta(); if (c) anotar({ ...c, ...x }); };

// ---------- Comparar y unir (puro) ----------
const tsSesion = s => s.updatedAt || s.fin;
export function indice(db) {
  const m = {};
  if (db.rutina) m.rutina = Math.max(db.rutina.updatedAt || 1, db.perfil?.updatedAt || 1);
  for (const [id, t] of Object.entries(db.borrados || {})) m[id] = t;
  for (const s of db.sesiones) m[s.id] = Math.max(tsSesion(s), 1);
  return m;
}
export function fila(db, id) {
  const ts = indice(db)[id];
  if (id === 'rutina') return { id, ts, datos: { perfil: db.perfil, rutina: db.rutina } };
  return { id, ts, datos: db.sesiones.find(s => s.id === id) || null };
}
export function unir(db, filas, valido) { // cambia db; devuelve cuántas filas entraron
  let n = 0;
  for (const { id, ts, datos } of filas) {
    if (ts <= (indice(db)[id] || 0)) continue;
    if (id === 'rutina') {
      if (!datos || !valido({ version: 1, sesiones: [], activa: null, perfil: datos.perfil, rutina: datos.rutina })) continue;
      db.perfil = datos.perfil; db.rutina = { ...datos.rutina, updatedAt: ts };
    } else {
      if (datos && (datos.id !== id || !valido({ version: 1, sesiones: [datos], activa: null, perfil: null, rutina: null }))) continue;
      db.sesiones = db.sesiones.filter(s => s.id !== id);
      if (datos) { db.sesiones.push({ ...datos, updatedAt: ts }); if (db.borrados) delete db.borrados[id]; }
      else (db.borrados ??= {})[id] = ts;
    }
    n++;
  }
  db.sesiones.sort((a, b) => a.inicio - b.inicio);
  return n;
}

// ---------- Red ----------
async function pedir(ruta, op = {}, acceso) {
  const r = await fetch(URL_BASE + ruta, { ...op, signal: AbortSignal.timeout(15000), headers: { apikey: LLAVE, 'content-type': 'application/json', ...(acceso && { authorization: 'Bearer ' + acceso }), ...op.headers } });
  const t = await r.text(); let d = null; try { d = t ? JSON.parse(t) : null; } catch { /* respuesta que no es de la API */ }
  if (!r.ok) throw Object.assign(new Error(d?.msg || d?.message || 'Error ' + r.status), { estado: r.status, codigo: d?.error_code || d?.code });
  return d;
}
const tarjeta = d => ({ id: d.user.id, admin: d.user.app_metadata?.admin === true, correo: d.user.email, acceso: d.access_token, refresco: d.refresh_token, vence: Date.now() + d.expires_in * 1000 });
export async function entrar(email, password) {
  const d = await pedir('/auth/v1/token?grant_type=password', { method: 'POST', body: JSON.stringify({ email, password }) });
  anotar(tarjeta(d));
}
export async function salir() {
  const c = cuenta(); anotar(null);
  if (c?.acceso) await pedir('/auth/v1/logout?scope=local', { method: 'POST' }, c.acceso).catch(() => {});
}
async function acceso() {
  const c = cuenta(); if (!c || c.caida) throw Object.assign(new Error('Sin sesión'), { estado: 401 });
  if (c.vence - Date.now() > 60000 && c.admin !== undefined) return c.acceso;
  try {
    const n = tarjeta(await pedir('/auth/v1/token?grant_type=refresh_token', { method: 'POST', body: JSON.stringify({ refresh_token: c.refresco }) }));
    if (cuenta()?.refresco === c.refresco) marcar(n); // si mientras tanto entró otra persona, no se pisa su sesión
    return n.acceso;
  } catch (e) { if ([400, 401, 403].includes(e.estado) && cuenta()?.refresco === c.refresco) marcar({ caida: true }); throw e; }
}
// Invitaciones, contraseña nueva y borrado de cuenta: las resuelve la función "cuentas" (ver supabase/functions/cuentas).
export const conLink = (accion, datos) => pedir('/functions/v1/cuentas', { method: 'POST', body: JSON.stringify({ ...datos, accion }) });
export const conSesion = async (accion, datos) => pedir('/functions/v1/cuentas', { method: 'POST', body: JSON.stringify({ ...datos, accion }) }, await acceso());
async function remoto(tok) {
  const m = {}, paso = 1000;
  for (let i = 0; ; i += paso) {
    const l = await pedir(`/rest/v1/registros?select=id,ts&order=id&limit=${paso}&offset=${i}`, {}, tok);
    l.forEach(f => m[f.id] = f.ts); if (l.length < paso) return m;
  }
}
const lotes = (l, n) => Array.from({ length: Math.ceil(l.length / n) }, (_, i) => l.slice(i * n, i * n + n));
const traer = (ids, tok) => pedir(`/rest/v1/registros?select=id,ts,datos&id=in.(${ids.map(i => `"${encodeURIComponent(i)}"`).join(',')})`, {}, tok);

// Primera vez en un dispositivo que ya tenía rutina: si la de la cuenta es otra, elige la persona.
export async function rutinaDistinta(db) {
  if (!db.rutina) return null;
  const [f] = await traer(['rutina'], await acceso());
  return f?.datos?.rutina && f.datos.rutina.id !== db.rutina.id ? f.datos : null;
}
// leer() devuelve siempre los datos actuales: pueden cambiar mientras se espera a la red.
export async function sincronizar(leer, valido) {
  const id = cuenta()?.id, tok = await acceso();
  const misma = x => { if (!cuenta() || (id && cuenta().id !== id)) throw new Error('Cambió la cuenta'); return x; }; // nunca mezclar datos de dos personas
  const m = misma(await remoto(tok)), local = indice(leer());
  let cambios = 0;
  for (const ids of lotes(Object.keys(m).filter(i => m[i] > (local[i] || 0)), 40)) { const filas = misma(await traer(ids, tok)); cambios += unir(leer(), filas, valido); }
  const db = leer(), subir = Object.entries(indice(db)).filter(([i, t]) => t > (m[i] || 0)).map(([i]) => fila(db, i));
  for (const l of lotes(subir, 50)) misma(await pedir('/rest/v1/registros?on_conflict=user_id,id', { method: 'POST', body: JSON.stringify(l), headers: { prefer: 'resolution=merge-duplicates,return=minimal' } }, tok));
  marcar({ ultima: Date.now() });
  return cambios;
}
