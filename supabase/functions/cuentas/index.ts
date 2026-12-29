// Invitaciones y cuentas de Fierro. Se despliega con verify_jwt = false porque quien canjea un link todavía no tiene cuenta:
// cada acción controla acá adentro quién la pide.
const BASE = Deno.env.get('SUPABASE_URL')!, LLAVE = JSON.parse(Deno.env.get('SUPABASE_SECRET_KEYS')!).default;
const CORS = { 'access-control-allow-origin': '*', 'access-control-allow-headers': 'apikey, authorization, content-type', 'access-control-allow-methods': 'POST' };
const DIA = 86400000;
class Falla extends Error { constructor(public codigo: string, public estado = 400) { super(codigo); } }

async function api(ruta: string, metodo = 'GET', cuerpo?: unknown, extra: Record<string, string> = {}) {
  const r = await fetch(BASE + ruta, { method: metodo, body: cuerpo === undefined ? undefined : JSON.stringify(cuerpo), headers: { apikey: LLAVE, 'content-type': 'application/json', prefer: 'return=representation', ...extra }, signal: AbortSignal.timeout(10000) });
  const t = await r.text(); let d = null; try { d = t ? JSON.parse(t) : null; } catch { /* no es JSON */ }
  return { ok: r.ok, estado: r.status, d };
}
async function firme(p: ReturnType<typeof api>) { const r = await p; if (!r.ok) throw new Error(`interno ${r.estado} ${r.d?.code ?? r.d?.error_code ?? ''}`); return r.d; }
async function quien(req: Request) {
  const a = req.headers.get('authorization') ?? '';
  const r = a.startsWith('Bearer ') ? await api('/auth/v1/user', 'GET', undefined, { authorization: a }) : null;
  if (!r?.ok || !r.d?.id) throw new Falla('sin_sesion', 401);
  return r.d;
}
async function admin(req: Request) { const u = await quien(req); if (u.app_metadata?.admin !== true) throw new Falla('sin_permiso', 403); return u; }
const TABLA = '/rest/v1/invitaciones';
const UUID = /^[0-9a-f]{8}(-[0-9a-f]{4}){3}-[0-9a-f]{12}$/;
const uuid = (x: unknown) => { if (typeof x !== 'string' || !UUID.test(x)) throw new Falla('dato_invalido'); return x; };
async function huella(codigo: unknown) {
  if (typeof codigo !== 'string' || !/^[\w-]{43}$/.test(codigo)) throw new Falla('link_invalido', 404);
  return [...new Uint8Array(await crypto.subtle.digest('SHA-256', new TextEncoder().encode(codigo)))].map(b => b.toString(16).padStart(2, '0')).join('');
}
const vigente = (h: string) => `${TABLA}?hash=eq.${h}&usada=is.null&vence=gt.${encodeURIComponent(new Date().toISOString())}`;
async function crear(fila: Record<string, unknown>, dias: number) {
  const codigo = btoa(String.fromCharCode(...crypto.getRandomValues(new Uint8Array(32)))).replaceAll('+', '-').replaceAll('/', '_').replace('=', '');
  const vence = new Date(Date.now() + dias * DIA).toISOString();
  await firme(api(TABLA, 'POST', { ...fila, hash: await huella(codigo), vence }));
  return { codigo, vence };
}

type Datos = Record<string, unknown>;
const ACCIONES: Record<string, (d: Datos, req: Request) => Promise<unknown>> = {
  // Sin sesión: hace falta el código del link
  async ver(d) {
    const [i] = await firme(api(vigente(await huella(d.codigo)) + '&select=tipo'));
    if (!i) throw new Falla('link_invalido', 404);
    return { tipo: i.tipo };
  },
  async canjear(d) {
    const h = await huella(d.codigo), clave = d.clave, correo = typeof d.correo === 'string' ? d.correo.trim().toLowerCase() : '';
    if (typeof clave !== 'string' || clave.length < 8 || new TextEncoder().encode(clave).length > 72) throw new Falla('clave_invalida');
    const [vista] = await firme(api(vigente(h) + '&select=tipo'));
    if (!vista) throw new Falla('link_invalido', 404);
    if (vista.tipo === 'cuenta') {
      if (correo.length > 254 || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(correo)) throw new Falla('correo_invalido');
      if (d.acepto !== true || typeof d.textos !== 'string' || !/^\d{4}-\d\d-\d\d$/.test(d.textos)) throw new Falla('falta_aceptar');
    }
    const [i] = await firme(api(vigente(h), 'PATCH', { usada: new Date().toISOString() })); // de dos pedidos a la vez, solo uno recibe la fila
    if (!i) throw new Falla('link_invalido', 404);
    let r;
    try {
      r = i.tipo === 'cuenta'
        ? await api('/auth/v1/admin/users', 'POST', { email: correo, password: clave, email_confirm: true, app_metadata: { acepto: new Date().toISOString(), textos: d.textos } })
        : await api(`/auth/v1/admin/users/${i.user_id}`, 'PUT', { password: clave });
    } catch (e) { await api(`${TABLA}?id=eq.${i.id}`, 'PATCH', { usada: null }); throw e; }
    if (!r.ok) {
      await firme(api(`${TABLA}?id=eq.${i.id}`, 'PATCH', { usada: null }));
      const c = r.d?.error_code;
      if (c === 'email_exists') throw new Falla('correo_en_uso', 409);
      if (c === 'weak_password') throw new Falla('clave_invalida');
      if (c === 'email_address_invalid' || c === 'validation_failed') throw new Falla('correo_invalido');
      throw new Error(`interno ${r.estado} ${c ?? ''}`);
    }
    if (i.tipo === 'cuenta') await firme(api(`${TABLA}?id=eq.${i.id}`, 'PATCH', { user_id: r.d.id }));
    return { correo: r.d.email };
  },
  // Con la sesión de quien administra
  async invitar(d, req) {
    await admin(req);
    const nombre = typeof d.nombre === 'string' ? d.nombre.trim() : '';
    if (!nombre || nombre.length > 40) throw new Falla('dato_invalido');
    return crear({ tipo: 'cuenta', nombre }, 7);
  },
  async personas(_d, req) {
    await admin(req);
    const [inv, us] = await Promise.all([firme(api(TABLA + '?tipo=eq.cuenta&select=id,nombre,vence,usada,user_id&order=creada')), firme(api('/auth/v1/admin/users?per_page=500'))]);
    const ahora = Date.now();
    return {
      pendientes: inv.filter((i: Datos) => !i.usada && Date.parse(i.vence as string) > ahora).map((i: Datos) => ({ id: i.id, nombre: i.nombre, vence: i.vence })),
      personas: us.users.map((u: { id: string; email: string; app_metadata?: Datos }) => ({ id: u.id, correo: u.email, admin: u.app_metadata?.admin === true, nombre: inv.find((i: Datos) => i.user_id === u.id)?.nombre ?? '' })),
    };
  },
  async anular(d, req) { await admin(req); await firme(api(`${TABLA}?id=eq.${uuid(d.id)}&usada=is.null`, 'DELETE')); return {}; },
  async clave(d, req) {
    await admin(req); const id = uuid(d.id), u = await api('/auth/v1/admin/users/' + id);
    if (!u.ok || u.d?.app_metadata?.admin === true) throw new Falla('sin_permiso', 403); // la del administrador se cambia desde Supabase
    await firme(api(`${TABLA}?tipo=eq.clave&user_id=eq.${id}`, 'DELETE'));
    return crear({ tipo: 'clave', user_id: id }, 1);
  },
  // Con la sesión propia
  async borrar(_d, req) {
    const u = await quien(req);
    if (u.app_metadata?.admin === true) throw new Falla('sin_permiso', 403);
    await firme(api('/auth/v1/admin/users/' + uuid(u.id), 'DELETE')); // sus registros e invitaciones se borran en cascada
    return {};
  },
};

Deno.serve(async req => {
  const responder = (d: unknown, status = 200) => Response.json(d, { status, headers: { ...CORS, 'cache-control': 'no-store' } });
  if (req.method === 'OPTIONS') return new Response(null, { status: 204, headers: CORS });
  try {
    if (req.method !== 'POST') throw new Falla('metodo', 405);
    const t = await req.text(); if (t.length > 4000) throw new Falla('dato_invalido', 413);
    let d: Datos; try { d = JSON.parse(t); } catch { throw new Falla('dato_invalido'); }
    const accion = d && typeof d.accion === 'string' && Object.hasOwn(ACCIONES, d.accion) ? ACCIONES[d.accion] : null;
    if (!accion) throw new Falla('accion_desconocida', 404);
    return responder(await accion(d, req));
  } catch (e) {
    if (e instanceof Falla) return responder({ code: e.codigo }, e.estado);
    console.error(e instanceof Error ? e.message : 'error'); // sin correos, claves ni códigos
    return responder({ code: 'interno' }, 500);
  }
});
