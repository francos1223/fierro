import { EJERCICIOS, POR_ID, MUSCULOS, EQUIPOS } from './datos.js';
import { PREGUNTAS, armarRutina, prescribir, minutos, alternativas, ultimaVez, sugerir, comparar, discos, siguienteDia, salto, fmt } from './reglas.js';
import { figura, mini, DEFS } from './figura.js';
import { demo, animar } from './demo.js';
import * as nube from './nube.js';

const CLAVE = 'fierro.v1', DE = 'fierro.de', TEXTOS = '2026-12-28', $ = s => document.querySelector(s);
const app = $('#app'), nav = $('#nav'), hoja = $('#hoja');
const TIPOS = { completo: 'Cuerpo completo', torso: 'Torso', pierna: 'Piernas', empuje: 'Empuje', tiron: 'Tirón' };
const PERFIL0 = { objetivo: null, nivel: null, dias: 3, tiempo: null, lugar: null, molestias: [], prioridad: '' };
const esc = t => String(t ?? '').replace(/[&<>"']/g, c => `&#${c.charCodeAt(0)};`);
const TRAZOS = {
  hoy: '<path d="M6.5 7v10M3.5 9.5v5M17.5 7v10M20.5 9.5v5M6.5 12h11"/>', rutina: '<path d="M9 6h11M9 12h11M9 18h11M4.5 6h.01M4.5 12h.01M4.5 18h.01"/>',
  progreso: '<path d="M4 17l5-5 4 3.5L20 8M15 8h5v5"/>', ajustes: '<path d="M4 8h9M19 8h1M4 16h1M11 16h9"/><circle cx="16" cy="8" r="2.5"/><circle cx="8" cy="16" r="2.5"/>',
  reloj: '<circle cx="12" cy="12" r="8.5"/><path d="M12 7.5V12l3 2"/>', baja: '<path d="M6 9.5l6 6 6-6"/>', der: '<path d="M9.5 6l6 6-6 6"/>', izq: '<path d="M14.5 6l-6 6 6 6"/>', check: '<path d="M5 12.5l4.5 4.5L19 7.5"/>',
  cambiar: '<path d="M4 8h14l-3.5-3.5M20 16H6l3.5 3.5"/>', nota: '<path d="M5 19l1-4L16.5 4.5l3 3L9 18z"/>', borrar: '<path d="M9 7L4 12l5 5M4 12h11a5 5 0 010 7"/>', mas: '<path d="M12 5v14M5 12h14"/>', menos: '<path d="M5 12h14"/>',
  arriba: '<path d="M12 19V5M6 11l6-6 6 6"/>', abajo: '<path d="M12 5v14M6 13l6 6 6-6"/>', dato: '<path d="M4 17l5-5 4 3.5L20 8M15 8h5v5"/>',
};
const ico = n => `<svg class="i" viewBox="0 0 24 24" aria-hidden="true">${TRAZOS[n]}</svg>`;
const PLAY = '<svg class="i solido" viewBox="0 0 24 24" aria-hidden="true"><path d="M7 4.5v15a1 1 0 001.5.86l12-7.5a1 1 0 000-1.72l-12-7.5A1 1 0 007 4.5z"/></svg>';
const uid = () => crypto.randomUUID();

// ---------- Datos ----------
const vacio = () => ({ version: 1, perfil: null, rutina: null, sesiones: [], activa: null });
let danado = false;
function valido(d) {
  const plan = i => POR_ID[i?.ejId] && [i.series, i.min, i.max, i.descanso].every(Number.isFinite);
  const item = i => POR_ID[i?.ejId] && Array.isArray(i.series) && i.series.every(s => Number.isFinite(s.reps) && (s.kg == null || Number.isFinite(s.kg)));
  const sesion = s => s && s.id && TIPOS[s.tipo] && Number.isFinite(s.inicio) && Array.isArray(s.items) && s.items.every(item);
  return d && d.version === 1 && Array.isArray(d.sesiones) && d.sesiones.every(s => sesion(s) && Number.isFinite(s.fin))
    && (!d.activa || (sesion(d.activa) && d.activa.items.every(i => plan(i.plan))))
    && (!d.rutina || (d.perfil && Array.isArray(d.rutina.dias) && d.rutina.dias.length && Array.isArray(d.rutina.porque) && d.rutina.dias.every(x => TIPOS[x.tipo] && x.ejercicios.every(plan))))
    && (!d.perfil || PREGUNTAS.every(q => q.varias ? Array.isArray(d.perfil[q.clave]) : q.opciones.some(o => o[0] === d.perfil[q.clave])));
}
function leer() {
  const crudo = localStorage.getItem(CLAVE);
  if (!crudo) return vacio();
  try { const d = JSON.parse(crudo); if (valido(d)) return d; } catch { /* sigue abajo */ }
  localStorage.setItem(CLAVE + '.danado', crudo); danado = true;
  return vacio();
}
let db = leer();
nube.completarId();
if (nube.cuenta()?.id && !localStorage.getItem(DE)) localStorage.setItem(DE, nube.cuenta().id);
// Si en este dispositivo había datos de otra persona, se apartan sin borrarlos y no se suben a esta cuenta.
function separar() {
  const id = nube.cuenta().id, de = localStorage.getItem(DE);
  if (de && de !== id) {
    localStorage.setItem(`${CLAVE}.${de}`, JSON.stringify(db));
    const mio = localStorage.getItem(`${CLAVE}.${id}`); if (mio) localStorage.setItem(CLAVE, mio); else localStorage.removeItem(CLAVE);
    localStorage.removeItem(`${CLAVE}.${id}`); db = leer();
    vista = 'hoy'; paso = 0; campos = null; elegido = null; ejGrafico = null; mes = null; primeraVez = !db.rutina;
  }
  borrador = null; localStorage.setItem(DE, id);
}
function guardar() {
  try { localStorage.setItem(CLAVE, JSON.stringify(db)); }
  catch { avisar('No se pudo guardar. Liberá espacio en el celular.'); }
  programar();
}
window.addEventListener('storage', e => { if (e.key === CLAVE || (e.key === 'fierro.cuenta' && !e.newValue !== !e.oldValue)) { db = leer(); if (!db.rutina) borrador = null; pintar(); } });

// ---------- Sincronización ----------
let tSync, sincronizando = false, otraVez = false, huella = '', falla = '';
const programar = (ms = 2500) => { if (!nube.cuenta() || (huella && huella === JSON.stringify(nube.indice(db)))) return; clearTimeout(tSync); tSync = setTimeout(sincronizar, ms); };
async function sincronizar() {
  const c = nube.cuenta(); if (!c || c.caida || c.elegir) return;
  if (sincronizando) { otraVez = true; return; }
  sincronizando = true; estadoNube();
  try {
    const cambios = await nube.sincronizar(() => db, valido);
    if (!nube.cuenta()) return;
    falla = ''; huella = JSON.stringify(nube.indice(db));
    if (cambios) {
      localStorage.setItem(CLAVE, JSON.stringify(db)); elegido = null;
      if (borrador && primeraVez && db.rutina) { borrador = null; paso = 0; vista = 'hoy'; }
      if (db.rutina) primeraVez = false;
      if (!hoja.open && !borrador && !enSesion()) pintar();
    }
  } catch (e) { falla = nube.cuenta()?.caida ? '' : navigator.onLine === false || !e.estado ? 'Sin conexión. Se sincroniza cuando vuelva.' : 'No se pudo sincronizar. Tus datos siguen en este dispositivo.'; }
  finally { sincronizando = false; estadoNube(); if (otraVez) { otraVez = false; sincronizar(); } }
}
function textoNube() {
  const c = nube.cuenta();
  if (c.caida) return 'La sesión se cerró. Volvé a entrar para seguir sincronizando.';
  if (c.elegir) return 'Falta elegir qué rutina usar.';
  if (sincronizando) return 'Sincronizando…';
  return falla || (c.ultima ? `Sincronizado: ${new Intl.DateTimeFormat('es-AR', { day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit' }).format(c.ultima)}` : 'Todavía no se sincronizó.');
}
const estadoNube = () => { const e = $('#nube-estado'); if (e && nube.cuenta()) e.textContent = textoNube(); };
async function trasEntrar() {
  huella = ''; falla = ''; separar();
  if (await nube.rutinaDistinta(db)) { nube.marcar({ elegir: true }); pintar(); elegirRutina(); return; }
  await sincronizar(); // antes de mostrar nada: si la cuenta ya tiene rutina, no se vuelve a preguntar
  cerrar(); pintar(true); avisar('Cuenta conectada.');
}
const elegirRutina = () => abrir('<h2>¿Qué rutina querés usar?</h2><p class="suave">La de tu cuenta es distinta de la de este dispositivo. Los entrenamientos de los dos se suman, elijas la que elijas.</p><div class="pila" style="margin-top:18px"><button class="boton" data-a="rutina-nube">La de mi cuenta</button><button class="boton" data-a="rutina-local">La de este dispositivo</button></div>');
addEventListener('online', () => sincronizar());

// ---------- Utilidades ----------
const dia = t => { const d = new Date(t); return new Date(d.getFullYear(), d.getMonth(), d.getDate()); };
const lunes = t => { const d = dia(t); d.setDate(d.getDate() - (d.getDay() + 6) % 7); return d; };
const fecha = t => new Intl.DateTimeFormat('es-AR', { weekday: 'short', day: 'numeric', month: 'short' }).format(t);
const reloj = s => `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`;
const un = e => e.unidad === 'seg' ? 's' : 'rep';
const verSerie = (s, e) => e.unidad === 'kg' ? `${fmt(s.kg)} kg × ${s.reps}` : `${s.reps} ${un(e)}`;
const verPlan = p => `${p.series} × ${p.min} a ${p.max}${POR_ID[p.ejId].unidad === 'seg' ? ' s' : ''}`;
const cuantas = s => { const n = s.items.reduce((m, i) => m + i.series.length, 0); return n === 1 ? '1 serie' : `${n} series`; };
const duracion = s => Math.max(1, Math.round((s.fin - s.inicio) / 60000));
let tAviso;
function avisar(texto, boton) {
  clearTimeout(tAviso);
  $('#aviso').innerHTML = `<span>${esc(texto)}</span>${boton || ''}`;
  if (!boton) tAviso = setTimeout(() => $('#aviso').innerHTML = '', 3500);
}
const LUZ = '<span class="luz" aria-hidden="true"><i class="haz gira"></i><i class="haz ancho gira"></i><span class="nucleo"><i class="tapa gira"></i><i class="brillo gira"></i><i class="aire"></i></span></span>';
const encender = raiz => raiz.querySelectorAll('.boton.principal').forEach(b => b.insertAdjacentHTML('afterbegin', LUZ));
function abrir(html) { hoja.innerHTML = html; animar(hoja); encender(hoja); if (!hoja.open) hoja.showModal(); hoja.scrollTop = 0; }
const cerrar = () => hoja.open && hoja.close();
hoja.addEventListener('click', e => { if (e.target === hoja) cerrar(); });

// ---------- Estado de pantalla ----------
let vista = 'hoy', paso = 0, borrador = null, elegido = null, ejGrafico = null, mes = null, discoNuevo = false, campos = null, primeraVez = !db.rutina;
const enSesion = () => vista === 'sesion' && db.activa && nube.cuenta();

const PIE = '<footer class="pie"><a href="privacidad.html">Privacidad</a><a href="terminos.html">Términos</a></footer>';
function pintar(arriba) {
  if (!nube.cuenta()) { // sin cuenta no se entra; con cuenta, la app sigue andando aunque no haya red
    app.className = 'sin-nav'; app.innerHTML = vPuerta() + PIE; encender(app); nav.hidden = true; nav.innerHTML = '';
    if (arriba) scrollTo(0, 0); pantallaEncendida(); return;
  }
  if (!db.rutina && !borrador) borrador = { ...PERFIL0, ...db.perfil };
  if (vista === 'sesion' && !db.activa) vista = 'hoy';
  const pregunta = !!borrador, sinNav = pregunta || vista === 'sesion' || vista === 'resumen';
  app.className = sinNav ? 'sin-nav' : '';
  app.innerHTML = (pregunta ? vPregunta() : VISTAS[vista]()) + ((pregunta ? !paso : !sinNav) ? PIE : '');
  animar(app); encender(app);
  nav.hidden = sinNav;
  nav.innerHTML = [['hoy', 'Hoy'], ['rutina', 'Rutina'], ['progreso', 'Progreso'], ['ajustes', 'Ajustes']]
    .map(([v, t]) => `<button data-a="ir" data-v="${v}" ${v === vista ? 'aria-current="page"' : ''}>${ico(v)}${t}</button>`).join('');
  if (arriba) { scrollTo(0, 0); app.focus({ preventScroll: true }); }
  $('.tira [aria-current]')?.scrollIntoView({ block: 'nearest', inline: 'center' });
  tic(); pantallaEncendida();
}

// ---------- Entrada ----------
const enlace = () => { const m = location.hash.match(/^#(invitacion|clave)=([\w-]{43})$/); return m && { tipo: m[1], codigo: m[2] }; };
const soltarEnlace = () => history.replaceState(null, '', location.pathname + location.search);
function vPuerta() {
  const l = enlace(), datos = db.rutina || db.sesiones.length;
  return `<div class="puerta"><img class="logo" src="iconos/logo.webp" width="84" height="84" alt="Fierro">
  <h1>${!l ? 'Entrá a Fierro' : l.tipo === 'clave' ? 'Elegí una contraseña nueva' : 'Te invitaron a Fierro'}</h1>
  <p class="suave">${!l ? 'Fierro es por invitación. Si todavía no tenés cuenta, pedile un link a quien te la recomendó.' : l.tipo === 'clave' ? 'Este link sirve una sola vez.' : 'Te arma la rutina de gimnasio, te guía en cada serie y registra tu progreso. Primero, creá tu cuenta.'}</p>
  <div class="pila">${l ? `<button class="boton principal" data-a="usar-enlace">${l.tipo === 'clave' ? 'Elegir contraseña' : 'Crear mi cuenta'}</button><button class="boton" data-a="cuenta">Ya tengo cuenta</button>` : '<button class="boton principal" data-a="cuenta">Entrar</button>'}</div>
  ${datos ? '<p class="suave chico">En este dispositivo hay entrenamientos guardados. No se borraron: vuelven a aparecer cuando entres.</p><button class="texto" data-a="exportar">Guardar una copia</button>' : ''}</div>`;
}
const campoClave = '<label class="campo">Contraseña nueva<input type="password" name="clave" autocomplete="new-password" minlength="8" maxlength="72" required></label><label class="tilde"><input type="checkbox" data-c="ver-clave"><span>Mostrar contraseña</span></label>';
const formAlta = () => abrir(`<h2>Crear mi cuenta</h2><form id="f-alta" class="pila" style="margin-top:14px"><label class="campo">Correo<input type="email" name="correo" autocomplete="username" maxlength="254" required></label>${campoClave}<p class="suave chico">Usá al menos 8 caracteres.</p><label class="tilde"><input type="checkbox" name="acepto" required><span>Tengo 18 años o más, acepto los <a href="terminos.html" target="_blank">Términos</a> y la <a href="privacidad.html" target="_blank">Privacidad</a>, y que se guarden las molestias físicas que indique.</span></label><p id="f-error" class="peligro" role="alert"></p><button class="boton principal" type="submit">Crear cuenta</button><button class="boton" type="button" data-a="cerrar">Cancelar</button></form>`);
const formClave = () => abrir(`<h2>Contraseña nueva</h2><form id="f-clave" class="pila" style="margin-top:14px">${campoClave}<p class="suave chico">Usá al menos 8 caracteres.</p><p id="f-error" class="peligro" role="alert"></p><button class="boton principal" type="submit">Guardar contraseña</button><button class="boton" type="button" data-a="cerrar">Cancelar</button></form>`);
const FALLAS = { link_invalido: 'Este link ya se usó, venció o fue anulado. Pedí uno nuevo.', correo_en_uso: 'Ya hay una cuenta con ese correo. Cancelá y tocá «Ya tengo cuenta».', correo_invalido: 'Revisá el correo: parece que está mal escrito.', clave_invalida: 'Esa contraseña no sirve. Usá al menos 8 caracteres y evitá las más comunes.', falta_aceptar: 'Para crear la cuenta tenés que aceptar los Términos y la Privacidad.', sin_permiso: 'Esta cuenta no puede hacer eso.', sin_sesion: 'La sesión se cerró. Volvé a entrar.', invalid_credentials: 'El correo o la contraseña no coinciden.', email_not_confirmed: 'Falta confirmar el correo de esta cuenta.' };
const porque = x => FALLAS[x.codigo] || (x.estado === 429 ? 'Demasiados intentos. Esperá unos minutos.' : x.estado === 401 ? FALLAS.sin_sesion : x.estado ? 'Algo falló de nuestro lado. Probá de nuevo en un rato.' : 'No se pudo conectar. Revisá internet y probá de nuevo.');
const aviso = (t, p, boton = '') => abrir(`<h2>${t}</h2><p class="suave">${p}</p><div class="pila" style="margin-top:18px">${boton}<button class="boton" data-a="cerrar">Cerrar</button></div>`);
function enlaceConSesion() { // alguien ya entró en este dispositivo: no se crea otra cuenta encima
  const l = enlace(); if (!l || !nube.cuenta()) return;
  abrir(`<h2>Ya hay una cuenta abierta</h2><p class="suave">En este dispositivo entró ${esc(nube.cuenta().correo)}. Para usar el link, primero cerrá esa sesión. Sus datos quedan guardados aparte.</p><div class="pila" style="margin-top:18px"><button class="boton" data-a="enlace-no">Seguir con esta cuenta</button><button class="texto" data-a="salir">Cerrar sesión y usar el link</button></div>`);
}
addEventListener('hashchange', () => { if (!enlace()) return; if (nube.cuenta()) enlaceConSesion(); else { cerrar(); pintar(true); } });

// ---------- Invitaciones (solo quien administra) ----------
const cuando = t => new Intl.DateTimeFormat('es-AR', { weekday: 'long', day: 'numeric', month: 'long' }).format(new Date(t));
let porCompartir = null;
function mostrarLink(tipo, { codigo, vence }, nombre) {
  const url = `${nube.SITIO}#${tipo}=${codigo}`;
  porCompartir = { url, text: tipo === 'clave' ? 'Con este link elegís una contraseña nueva para Fierro:' : 'Te invito a Fierro, la app que te arma la rutina de gimnasio. Creá tu cuenta con este link:' };
  abrir(`<h2>${tipo === 'clave' ? 'Link para cambiar la contraseña' : `Invitación para ${esc(nombre)}`}</h2><p class="suave">Sirve una sola vez y vence el ${cuando(vence)}. Mandáselo solo a esa persona. No se vuelve a mostrar: si lo perdés, generá otro.</p><label class="campo" style="margin-top:14px">Link<input id="link" readonly value="${esc(url)}"></label><div class="pila" style="margin-top:14px"><button class="boton principal" data-a="compartir-link">${navigator.share ? 'Compartir' : 'Copiar link'}</button><button class="boton" data-a="cerrar">Listo</button></div>`);
}
async function verPersonas() {
  abrir(`<h2>Personas</h2><p class="suave" role="status">Cargando…</p>${btnCerrar}`);
  try {
    const { pendientes, personas } = await nube.conSesion('personas'); if (!hoja.open) return;
    abrir(`<h2>Personas</h2>${pendientes.length ? `<h3>Invitaciones sin usar</h3><ul class="lista">${pendientes.map(i => `<li class="fila entre"><span class="crece">${esc(i.nombre)}<br><span class="suave chico">Vence el ${cuando(i.vence)}</span></span><button class="texto peligro" data-a="anular" data-id="${esc(i.id)}" aria-label="Anular la invitación de ${esc(i.nombre)}">Anular</button></li>`).join('')}</ul>` : ''}<h3>Con cuenta</h3><ul class="lista">${personas.map(p => `<li class="fila entre"><span class="crece">${esc(p.nombre || p.correo)}<br><span class="suave chico">${p.admin ? 'Administra Fierro' : p.nombre ? esc(p.correo) : ''}</span></span>${p.admin ? '' : `<button class="texto" data-a="link-clave" data-id="${esc(p.id)}" aria-label="Link de contraseña nueva para ${esc(p.nombre || p.correo)}">Nueva contraseña</button>`}</li>`).join('')}</ul>${btnCerrar}`);
  } catch (x) { if (hoja.open) aviso('Personas', porque(x)); }
}

function vPregunta() {
  const q = PREGUNTAS[paso], v = borrador[q.clave];
  return `<div class="avance" role="img" aria-label="Pregunta ${paso + 1} de ${PREGUNTAS.length}">${PREGUNTAS.map((_, i) => `<i class="${i <= paso ? 'hecho' : ''}"></i>`).join('')}</div>
  ${paso || db.rutina ? '' : '<img class="logo" src="iconos/logo.webp" width="84" height="84" alt="Fierro">'}<h1>${q.titulo}</h1>${q.ayuda ? `<p class="suave" style="margin-top:8px">${q.ayuda}</p>` : ''}
  <div class="opciones">${q.opciones.map(([k, t, s], i) => `<button class="opcion" data-a="responder" data-i="${i}" aria-pressed="${q.varias ? v.includes(k) : v === k}"><span><b>${t}</b>${s ? `<span>${s}</span>` : ''}</span><span class="punto">${ico('check')}</span></button>`).join('')}</div>
  ${q.varias ? `<button class="boton principal" data-a="seguir">${v.length ? 'Seguir' : 'No me molesta nada'}</button>` : ''}
  <div class="fila entre">${paso ? '<button class="texto" data-a="atras">Volver</button>' : '<span></span>'}${db.rutina ? '<button class="texto" data-a="cancelar">Cancelar</button>' : ''}</div>`;
}

const barraSemana = (hechas, total) => `<div class="semana" role="img" aria-label="${hechas.length} de ${total} entrenamientos esta semana">${Array.from({ length: Math.max(total, hechas.length) }, (_, i) => `<i class="${i < hechas.length ? 'hecho' : ''} ${discoNuevo && i === hechas.length - 1 ? 'nuevo' : ''}"></i>`).join('')}</div>`;
const datos = d => `<p class="datos"><span>${ico('reloj')}${minutos(d.ejercicios)} min</span><span>${ico('hoy')}${d.ejercicios.length} ejercicios</span></p>`;
const renglonEj = (x, extra, icono) => `<button class="renglon" ${extra}>${mini(x.ejId)}<span class="crece"><small class="num">${verPlan(x)}</small>${POR_ID[x.ejId].nombre}</span>${ico(icono)}</button>`;
function vHoy() {
  const { rutina, sesiones, activa, perfil } = db;
  const hechas = sesiones.filter(s => s.inicio >= +lunes(Date.now()));
  const total = perfil.dias, faltan = total - hechas.length;
  const i = elegido ?? siguienteDia(rutina, sesiones), d = rutina.dias[i];
  const html = `<div class="fila"><img class="marca" src="iconos/logo.webp" width="34" height="34" alt="Fierro"><b class="crece" style="font-weight:600">${faltan > 0 ? 'Esta semana' : 'Semana completa'}</b><span class="suave num">${hechas.length} de ${total}</span></div>${barraSemana(hechas, total)}
  <section class="hoy">${activa ? `<div class="escena">${figura(activa.items.map(x => x.ejId))}</div><div class="cabeza"><h1>${esc(activa.nombre)}</h1><p class="datos"><span>Entrenamiento en curso</span></p></div><button class="boton principal" data-a="retomar">${PLAY}Seguir entrenando</button>`
  : `<div class="escena">${figura(d.ejercicios.map(x => x.ejId))}</div><div class="cabeza"><h1>${esc(d.nombre)}</h1>${datos(d)}</div>
  <button class="boton principal" data-a="empezar" data-i="${i}">${PLAY}Empezar entrenamiento</button><button class="boton" style="margin-top:10px" data-a="otro-dia">Hacer otro día</button>
  <ul class="ejs">${d.ejercicios.map(x => `<li>${renglonEj(x, `data-a="ficha" data-e="${x.ejId}"`, 'der')}</li>`).join('')}</ul>`}</section>
  ${vMes()}`;
  discoNuevo = false;
  return html;
}

function vMes() {
  const hoy = dia(Date.now()); mes ??= new Date(hoy.getFullYear(), hoy.getMonth(), 1);
  const porDia = {}; db.sesiones.forEach(s => porDia[+dia(s.inicio)] = s.tipo);
  const n = new Date(mes.getFullYear(), mes.getMonth() + 1, 0).getDate(), hueco = (mes.getDay() + 6) % 7;
  const titulo = new Intl.DateTimeFormat('es-AR', { month: 'long', year: 'numeric' }).format(mes);
  const tipos = [...new Set([...db.rutina.dias.map(d => d.tipo), ...Object.values(porDia)])];
  return `<section class="panel"><div class="fila entre"><h2 style="margin:0">${titulo[0].toUpperCase() + titulo.slice(1)}</h2><span class="fila" style="gap:8px"><button class="redondo" aria-label="Mes anterior" data-a="mes" data-n="-1">${ico('izq')}</button><button class="redondo" aria-label="Mes siguiente" data-a="mes" data-n="1" ${mes.getTime() >= +new Date(hoy.getFullYear(), hoy.getMonth(), 1) ? 'disabled style="opacity:.3"' : ''}>${ico('der')}</button></span></div>
  <div class="mes">${['L', 'M', 'M', 'J', 'V', 'S', 'D'].map(x => `<span class="cab" aria-hidden="true">${x}</span>`).join('')}${'<span></span>'.repeat(hueco)}${Array.from({ length: n }, (_, k) => {
    const f = +new Date(mes.getFullYear(), mes.getMonth(), k + 1), t = porDia[f];
    return `<span class="${t ? `hecho t-${t}` : ''} ${f === +hoy ? 'es-hoy' : ''}" ${t ? `aria-label="${k + 1}, ${TIPOS[t]}"` : ''}>${k + 1}</span>`;
  }).join('')}</div><p class="clave chico suave">${tipos.map(t => `<span class="t-${t}"><i></i>${TIPOS[t]}</span>`).join('')}</p></section>`;
}

function vRutina() {
  const r = db.rutina;
  return `<h1>Tu rutina</h1><p class="suave">Tocá un ejercicio para ver cómo se hace o cambiarlo.</p>
  <div style="margin-top:20px">${r.dias.map((d, i) => `<details ${i === (elegido ?? siguienteDia(r, db.sesiones)) ? 'open' : ''}><summary><span class="crece">${esc(d.nombre)}</span><span class="suave chico num" style="font-weight:400">${minutos(d.ejercicios)} min</span>${ico('baja')}</summary><ul class="ejs" style="margin:0">${d.ejercicios.map((x, k) => `<li>${renglonEj(x, `data-a="ficha" data-e="${x.ejId}" data-d="${i}" data-k="${k}"`, 'cambiar')}</li>`).join('')}</ul></details>`).join('')}</div>
  <h2>Por qué esta rutina</h2><ul class="porque">${r.porque.map(p => `<li>${ico('check')}<span class="crece">${esc(p)}</span></li>`).join('')}</ul>
  <div class="pila" style="margin-top:24px"><button class="boton" data-a="rehacer">Cambiar mis respuestas</button><button class="boton" data-a="biblioteca">Ver todos los ejercicios</button></div>`;
}

function vProgreso() {
  const ss = db.sesiones;
  if (!ss.length) return `<h1>Progreso</h1><p class="suave" style="margin:8px 0 24px">Cuando termines tu primer entrenamiento, vas a ver acá el historial y cómo suben tus pesos.</p><button class="boton principal" data-a="ir" data-v="hoy">Ver el entrenamiento de hoy</button>`;
  const hechos = [...new Set([...ss].reverse().flatMap(s => s.items.filter(i => i.series.length).map(i => i.ejId)))];
  if (!hechos.includes(ejGrafico)) ejGrafico = hechos[0];
  return `<h1>Progreso</h1><h2 style="margin-top:20px"><label for="ej">Mejor serie por entrenamiento</label></h2>
  <select id="ej" data-c="grafico">${hechos.map(id => `<option value="${id}" ${id === ejGrafico ? 'selected' : ''}>${POR_ID[id].nombre}</option>`).join('')}</select>${grafico(ejGrafico)}
  <h2>Entrenamientos</h2><ul class="lista">${[...ss].reverse().map(s => `<li><button class="renglon" data-a="ver-sesion" data-id="${esc(s.id)}"><span class="crece"><small>${fecha(s.inicio)}</small><span class="t-${s.tipo}"><i class="bolita"></i></span>${esc(s.nombre)}</span><span class="suave chico num">${cuantas(s)}, ${duracion(s)} min</span>${ico('der')}</button></li>`).join('')}</ul>`;
}

function grafico(id) {
  const e = POR_ID[id], kg = e.unidad === 'kg', u = kg ? 'kg' : un(e);
  const pts = db.sesiones.flatMap(s => { const i = s.items.find(x => x.ejId === id && x.series.length); return i ? [{ t: s.inicio, v: Math.max(...i.series.map(x => kg ? x.kg : x.reps)) }] : []; }).slice(-12);
  if (pts.length < 2) return `<p class="pista">Tu marca: <b>${fmt(pts[0].v)} ${u}</b>. Con otro entrenamiento de este ejercicio aparece el gráfico.</p>`;
  const W = 340, H = 180, a = Math.min(...pts.map(p => p.v)), b = Math.max(...pts.map(p => p.v)), r = b - a || 1;
  const x = i => 24 + i * (W - 60) / (pts.length - 1), y = v => 140 - (v - a) / r * 100, f = pts.at(-1), dif = f.v - pts[0].v;
  const corta = t => new Intl.DateTimeFormat('es-AR', { day: 'numeric', month: 'numeric' }).format(t);
  return `<svg class="grafico" viewBox="0 0 ${W} ${H}" role="img" aria-label="${e.nombre}: de ${fmt(pts[0].v)} a ${fmt(f.v)} ${u} en ${pts.length} entrenamientos">
  <line x1="16" x2="${W - 16}" y1="152" y2="152" stroke="#2c2c2c"/><polyline points="${pts.map((p, i) => `${x(i)},${y(p.v)}`).join(' ')}" fill="none" stroke="#3781fa" stroke-width="2.5" stroke-linejoin="round" stroke-linecap="round"/>
  ${pts.map((p, i) => `<circle cx="${x(i)}" cy="${y(p.v)}" r="4.5" ${i === pts.length - 1 ? 'style="fill:var(--led-claro);stroke:var(--led);filter:drop-shadow(0 0 5px #ff5500)"' : 'fill="#f9fafb" stroke="#3781fa"'} stroke-width="2.5"><title>${corta(p.t)}: ${fmt(p.v)} ${u}</title></circle>`).join('')}
  <text class="valor" x="16" y="${y(pts[0].v) - 12}">${fmt(pts[0].v)} ${u}</text><text class="valor" x="${W - 16}" y="${y(f.v) - 12}" text-anchor="end">${fmt(f.v)} ${u}</text>
  <text x="16" y="172">${corta(pts[0].t)}</text><text x="${W - 16}" y="172" text-anchor="end">${corta(f.t)}</text></svg>
  <p class="suave chico">${dif > 0 ? `Subiste ${fmt(dif)} ${u}` : dif < 0 ? `Bajaste ${fmt(-dif)} ${u}` : 'Te mantuviste igual'} en ${pts.length} entrenamientos.</p>`;
}

function vCuenta() {
  const c = nube.cuenta();
  return `<h2>Tu cuenta</h2><p>${esc(c.correo)}</p><p class="suave" id="nube-estado" role="status">${textoNube()}</p><div class="pila" style="margin-top:14px">${c.caida ? '<button class="boton" data-a="cuenta">Volver a entrar</button>' : c.elegir ? '<button class="boton" data-a="elegir-rutina">Elegir rutina</button>' : '<button class="boton" data-a="sincronizar">Sincronizar ahora</button>'}</div><button class="texto" data-a="salir">Cerrar sesión</button>${c.admin ? '<h2>Invitar</h2><p class="suave">Generá un link para que un conocido cree su cuenta. Cada persona ve solo sus datos.</p><div class="pila" style="margin-top:14px"><button class="boton" data-a="invitar">Invitar a alguien</button><button class="boton" data-a="personas">Ver personas</button></div>' : ''}`;
}
function vAjustes() {
  const p = db.perfil;
  return `<h1>Ajustes</h1><h2>Tus respuestas</h2><ul class="lista">${PREGUNTAS.map((q, i) => { const v = p[q.clave]; const t = q.varias ? (v.length ? q.opciones.filter(o => v.includes(o[0])).map(o => o[1]).join(', ') : 'Ninguna') : q.opciones.find(o => o[0] === v)[1]; return `<li class="fila entre" style="min-height:52px"><span class="suave">${['Objetivo', 'Experiencia', 'Días por semana', 'Tiempo por día', 'Equipo', 'Molestias', 'Prioridad'][i]}</span><span style="text-align:right">${t}</span></li>`; }).join('')}</ul>
  <button class="boton" style="margin-top:14px" data-a="rehacer">Cambiar mis respuestas</button>
  ${vCuenta()}<h2>Tus datos</h2><p class="suave">Se guardan en este dispositivo y en tu cuenta. Igual podés bajar una copia.</p>
  <div class="pila" style="margin-top:14px"><button class="boton" data-a="exportar">Guardar una copia</button><label class="boton" style="cursor:pointer">Recuperar una copia<input type="file" accept="application/json,.json" data-c="importar" style="position:absolute;opacity:0;width:1px;height:1px"></label></div>
  <p style="margin-top:20px"><button class="texto peligro" data-a="borrar">Borrar todo de este dispositivo</button></p>${nube.cuenta().admin ? '' : '<p><button class="texto peligro" data-a="borrar-cuenta">Borrar mi cuenta</button></p>'}`;
}

// ---------- Entrenamiento ----------
const actual = () => db.activa.items[db.activa.pos];
function valores() { // peso y repeticiones que aparecen cargados para la próxima serie
  const it = actual(), n = it.series.length, previa = ultimaVez(it.ejId, db.sesiones), sug = sugerir(it.plan, previa), clave = it.ejId + n;
  if (campos?.clave !== clave) campos = { clave, kg: it.series.at(-1)?.kg ?? sug.kg ?? (POR_ID[it.ejId].equipo === 'barra' ? 20 : salto(POR_ID[it.ejId]) * 2), reps: sug.reps ?? previa?.series[Math.min(n, previa.series.length - 1)]?.reps ?? it.series.at(-1)?.reps ?? it.plan.min };
  return { previa, sug };
}
function vDiscos(e, kg) {
  if (e.equipo !== 'barra' || kg > 400) return '';
  const d = discos(kg), alto = { 25: 48, 20: 44, 15: 38, 10: 32, 5: 26, 2.5: 20, 1.25: 16 };
  const texto = kg < 20 ? 'La barra sola suele pesar 20 kg.' : !d.lado.length && d.exacto ? 'Solo la barra de 20 kg.' : `De cada lado: ${d.lado.map(fmt).join(' + ') || 'nada'}${d.exacto ? '' : ' (no llega justo con discos comunes)'}`;
  return `<div class="mancuerna"><div class="barra" aria-hidden="true"><span class="tope"></span>${d.lado.slice(0, 8).map(x => `<span class="disco" style="height:${alto[x]}px"></span>`).join('')}</div><p class="suave chico num">${texto}</p></div>`;
}
function vSesion() {
  const a = db.activa, it = actual(), e = POR_ID[it.ejId], { previa, sug } = valores(), hecho = it.series.length >= it.plan.series, ultimo = a.pos === a.items.length - 1;
  const cab = `<div class="fila entre"><button class="redondo" data-a="ir" data-v="hoy" aria-label="Salir sin terminar">${ico('baja')}</button><span style="font-weight:600">${esc(a.nombre)}</span><button class="contorno" data-a="terminar">Terminar</button></div>
  <div class="tira">${a.items.map((x, i) => `<button data-a="pos" data-i="${i}" class="${x.series.length >= x.plan.series ? 'listo' : ''}" ${i === a.pos ? 'aria-current="step"' : ''} aria-label="Ejercicio ${i + 1}: ${POR_ID[x.ejId].nombre}${x.series.length >= x.plan.series ? ', completo' : ''}">${mini(x.ejId)}${x.series.length >= x.plan.series ? `<span class="ok">${ico('check')}</span>` : ''}</button>`).join('')}</div>`;
  if (a.descanso) {
    const sig = hecho && !ultimo ? `Después: ${POR_ID[a.items[a.pos + 1].ejId].nombre}` : hecho ? 'Era la última serie' : `Después: serie ${it.series.length + 1} de ${it.plan.series}, ${e.nombre}`;
    return `${cab}<section class="descanso" id="descanso"><h1 id="d-titulo">Descansá</h1><div class="anillo"><svg viewBox="0 0 120 120" aria-hidden="true"><circle cx="60" cy="60" r="52"/><g class="corre" stroke-dasharray="100.5 100">${[...Array(13)].map((_, i) => `<circle cx="60" cy="60" r="52" pathLength="100" style="${i < 12 ? `stroke-width:${22 - i * 1.5};opacity:${(.02 + i * .006).toFixed(3)}` : ''}"/>`).join('')}</g></svg><strong class="num" id="d-num"></strong></div>
    <p>${resultado(it, previa, e)}</p><p class="suave" style="margin:4px 0 20px">${sig}</p>
    <div class="pila"><button class="boton principal" data-a="saltar" id="d-boton">Saltar descanso</button><button class="boton" data-a="mas">Sumar 30 segundos</button><button class="texto" data-a="deshacer">Borrar la última serie</button></div></section>`;
  }
  const filas = Math.max(it.plan.series, it.series.length + (hecho ? 0 : 1), 1), kg = e.unidad === 'kg';
  return `<div class="sesion">${cab}<div class="escena">${demo(it.ejId)}${figura([it.ejId], 'chica')}<div class="esquina">${it.series.length ? `<button class="redondo" data-a="deshacer" aria-label="Borrar última serie">${ico('borrar')}</button>` : `<button class="redondo" data-a="cambiar-hoy" aria-label="Cambiar ejercicio">${ico('cambiar')}</button>`}<button class="redondo ${it.nota ? 'con-nota' : ''}" data-a="nota" aria-label="${it.nota ? 'Ver nota' : 'Agregar nota'}">${ico('nota')}</button></div></div><h1>${e.nombre}</h1><p class="suave consejo">${verPlan(it.plan)}${e.unidad === 'seg' ? '' : ' repeticiones'}. ${e.tip}</p>
  ${hecho ? '' : `<p class="pista ${sug.sube ? 'sube' : ''}">${ico('dato')}<span>${sug.motivo}</span></p>`}
  <table class="series"><thead><tr><th>Serie</th><th>Última vez</th><th>Hoy</th></tr></thead><tbody>${Array.from({ length: filas }, (_, i) => {
    const s = it.series[i], p = previa?.series[i], c = s && comparar(s, p, e.unidad);
    return `<tr class="${s ? 'hecha' : i === it.series.length ? 'actual' : 'falta'}"><td><b>${i + 1}</b></td><td class="suave">${p ? verSerie(p, e) : '–'}</td><td>${s ? `${verSerie(s, e)} ${c ? flecha(c) : ''}` : i === it.series.length ? 'Ahora' : ''}</td></tr>`;
  }).join('')}</tbody></table>
  ${hecho && !a.extra ? `<div class="fijo pila"><button class="boton principal" data-a="${ultimo ? 'terminar' : 'proximo'}">${ultimo ? 'Terminar entrenamiento' : 'Siguiente ejercicio'}</button><button class="boton" data-a="extra">Hacer otra serie</button></div>`
  : `${kg ? `<div id="discos">${vDiscos(e, campos.kg)}</div>` : ''}<div class="fijo"><div class="ruedas ${kg ? '' : 'una'}">${kg ? rueda('kg', 'Kilos', campos.kg, 'decimal') : ''}${rueda('reps', e.unidad === 'seg' ? 'Segundos' : 'Repeticiones', campos.reps, 'numeric')}</div>
  <button class="boton principal" data-a="registrar">Registrar serie ${it.series.length + 1}</button></div>`}</div>`;
}
const rueda = (k, t, v, modo) => `<div class="rueda"><label for="c-${k}">${t}</label><div><button data-a="menos" data-k="${k}" aria-label="Bajar ${t.toLowerCase()}">${ico('menos')}</button><input id="c-${k}" data-k="${k}" class="num" inputmode="${modo}" autocomplete="off" value="${fmt(v)}"><button data-a="mas-valor" data-k="${k}" aria-label="Subir ${t.toLowerCase()}">${ico('mas')}</button></div></div>`;
const flecha = c => `<span class="cambio ${c.signo > 0 ? 'sube-t' : c.signo < 0 ? 'baja-t' : 'suave'}">${c.signo > 0 ? ico('arriba') : c.signo < 0 ? ico('abajo') : ''}${c.texto}</span>`;
function resultado(it, previa, e) { const i = it.series.length - 1, s = it.series[i], c = comparar(s, previa?.series[i], e.unidad); return `Registraste ${verSerie(s, e)} ${c ? flecha(c) : ''}`; }

function vResumen() {
  const s = db.sesiones.at(-1), antes = db.sesiones.slice(0, -1);
  const kilos = s.items.reduce((n, i) => n + i.series.reduce((m, x) => m + (x.kg || 0) * x.reps, 0), 0);
  const mejoras = s.items.filter(i => { const p = ultimaVez(i.ejId, antes); return p && i.series.some((x, k) => comparar(x, p.series[k], POR_ID[i.ejId].unidad)?.signo > 0); });
  const hechas = db.sesiones.filter(x => x.inicio >= +lunes(Date.now()));
  const html = `<div class="escena">${figura(s.items.map(i => i.ejId))}</div><h1 class="final">Entrenamiento guardado</h1><div style="margin-top:24px" class="fila entre"><span>Esta semana</span><span class="suave num">${hechas.length} de ${db.perfil.dias}</span></div>${barraSemana(hechas, db.perfil.dias)}
  <div class="resumen"><p><span class="num">${duracion(s)}</span><span class="suave chico">minutos</span></p><p><span class="num">${s.items.reduce((n, i) => n + i.series.length, 0)}</span><span class="suave chico">series</span></p><p><span class="num">${Math.round(kilos).toLocaleString('es-AR')}</span><span class="suave chico">kilos movidos</span></p></div>
  ${mejoras.length ? `<h2>Superaste tu última vez</h2><ul class="porque">${mejoras.map(i => `<li>${ico('arriba')}<span class="crece">${POR_ID[i.ejId].nombre}</span></li>`).join('')}</ul>` : `<p class="suave">${antes.length ? 'Hoy no hubo marcas nuevas. Sumar el entrenamiento también cuenta.' : 'Ya tenés tu punto de partida. La próxima vez la app te compara con hoy.'}</p>`}
  <button class="boton principal" style="margin-top:28px" data-a="ir" data-v="hoy">Listo</button>`;
  discoNuevo = false;
  return html;
}
const VISTAS = { hoy: vHoy, rutina: vRutina, progreso: vProgreso, ajustes: vAjustes, sesion: vSesion, resumen: vResumen };

// ---------- Descanso, sonido y pantalla ----------
let audio, bloqueo;
function sonar() {
  navigator.vibrate?.([250, 120, 250]);
  if (audio?.state !== 'running') return;
  const o = audio.createOscillator(), g = audio.createGain();
  o.frequency.value = 880; g.gain.setValueAtTime(.25, audio.currentTime); g.gain.exponentialRampToValueAtTime(.001, audio.currentTime + .6);
  o.connect(g).connect(audio.destination); o.start(); o.stop(audio.currentTime + .6);
}
function tic() { // siempre se calcula contra la hora de fin: si el celular se duerme, no se desfasa
  const d = db.activa?.descanso; if (!d || !enSesion() || !$('#d-num')) return;
  const queda = Math.max(0, d.hasta - Date.now()), s = Math.ceil(queda / 1000);
  $('#d-num').textContent = reloj(s);
  $('.corre').style.strokeDashoffset = 100 - queda / d.total * 100;
  if (!queda) {
    $('#descanso').classList.add('fin'); $('#d-titulo').textContent = 'Dale, te toca'; $('#d-boton').lastChild.textContent = 'Seguir'; $('.corre').style.strokeDashoffset = 0;
    if (!d.avisado) { d.avisado = true; guardar(); sonar(); }
  }
}
setInterval(tic, 250);
async function pantallaEncendida() {
  try {
    if (enSesion() && document.visibilityState === 'visible') { if (!bloqueo || bloqueo.released) bloqueo = await navigator.wakeLock?.request('screen'); }
    else { await bloqueo?.release(); bloqueo = null; }
  } catch { /* sin permiso o batería baja: la pantalla sigue su ajuste normal */ }
}
document.addEventListener('visibilitychange', () => { pantallaEncendida(); tic(); if (document.visibilityState === 'visible') sincronizar(); });

// ---------- Acciones ----------
function crearRutina() {
  const p = borrador; borrador = null; paso = 0; elegido = null;
  db.perfil = { ...p, updatedAt: Date.now() }; db.rutina = armarRutina(p); primeraVez = false; guardar();
  navigator.storage?.persist?.(); vista = 'rutina'; pintar(true);
}
const avanzar = () => { if (++paso >= PREGUNTAS.length) crearRutina(); else pintar(true); };
const leerCampos = () => { for (const k of ['kg', 'reps']) { const c = $('#c-' + k); if (c) campos[k] = Number(c.value.trim().replace(',', '.')); } };
function finalizar() {
  const { pos, extra, descanso, ...s } = db.activa;
  s.items = s.items.filter(i => i.series.length); s.fin = Math.max(...s.items.flatMap(i => i.series.map(x => x.ts))); s.updatedAt = Date.now();
  db.sesiones.push(s); db.activa = null; elegido = null; discoNuevo = true; guardar(); cerrar(); vista = 'resumen'; pintar(true);
}
function reemplazos(ejId, ids, accion) {
  const l = alternativas(ejId, db.perfil, ids);
  return l.length ? `<ul class="lista">${l.map(e => `<li><button class="renglon" data-a="${accion}" data-e="${e.id}">${mini(e.id)}<span class="crece"><small>${EQUIPOS[e.equipo]}</small>${e.nombre}</span></button></li>`).join('')}</ul>` : '<p class="suave">No hay otra opción con tu equipo y tus molestias.</p>';
}
const btnCerrar = '<button class="boton" style="margin-top:16px" data-a="cerrar">Cerrar</button>';
let ficha = null;

const A = {
  ir: d => { vista = d.v; if (d.v === 'hoy') mes = null; pintar(true); },
  cerrar,
  responder: d => { const q = PREGUNTAS[paso], v = q.opciones[d.i][0]; if (q.varias) { const l = borrador[q.clave]; borrador[q.clave] = l.includes(v) ? l.filter(x => x !== v) : [...l, v]; pintar(); } else { borrador[q.clave] = v; avanzar(); } },
  seguir: avanzar,
  atras: () => { paso--; pintar(true); },
  cancelar: () => { borrador = null; paso = 0; pintar(true); },
  rehacer: () => { if (db.activa) return avisar('Primero terminá el entrenamiento en curso.'); abrir('<h2>¿Armar una rutina nueva?</h2><p class="suave">Reemplaza la actual, incluidos los ejercicios que cambiaste. Tu historial y tus pesos quedan.</p><div class="pila" style="margin-top:18px"><button class="boton principal" data-a="rehacer-si">Responder de nuevo</button><button class="boton" data-a="cerrar">Dejar la que tengo</button></div>'); },
  'rehacer-si': () => { cerrar(); borrador = { ...PERFIL0, ...db.perfil }; paso = 0; pintar(true); },
  mes: d => { mes = new Date(mes.getFullYear(), mes.getMonth() + Number(d.n), 1); pintar(); },
  'otro-dia': () => abrir(`<h2>Elegí el día</h2><ul class="lista">${db.rutina.dias.map((d, i) => `<li><button class="renglon" data-a="elegir-dia" data-i="${i}">${mini(d.ejercicios[0].ejId)}<span class="crece"><small class="num">${minutos(d.ejercicios)} min</small>${esc(d.nombre)}</span>${ico('der')}</button></li>`).join('')}</ul>${btnCerrar}`),
  'elegir-dia': d => { elegido = Number(d.i); cerrar(); pintar(); },
  empezar: d => {
    const x = db.rutina.dias[d.i]; campos = null;
    db.activa = { id: uid(), diaId: x.id, rutinaId: db.rutina.id, nombre: x.nombre, tipo: x.tipo, inicio: Date.now(), pos: 0, items: x.ejercicios.map(p => ({ ejId: p.ejId, plan: { ...p }, series: [], nota: '' })) };
    guardar(); vista = 'sesion'; pintar(true);
  },
  retomar: () => { vista = 'sesion'; pintar(true); },
  pos: d => { const a = db.activa; a.pos = Number(d.i); a.descanso = null; a.extra = false; guardar(); pintar(true); },
  proximo: () => A.pos({ i: db.activa.pos + 1 }),
  extra: () => { db.activa.extra = true; guardar(); pintar(); },
  menos: d => mover(d.k, -1), 'mas-valor': d => mover(d.k, 1),
  registrar: () => {
    leerCampos(); const a = db.activa, it = actual(), kg = POR_ID[it.ejId].unidad === 'kg';
    if (!Number.isInteger(campos.reps) || campos.reps < 1 || campos.reps > 999) { avisar('Revisá las repeticiones: tiene que ser un número entero, desde 1.'); return $('#c-reps').focus(); }
    if (kg && !(campos.kg >= 0 && campos.kg <= 999)) { avisar('Revisá el peso: tiene que ser un número entre 0 y 999.'); return $('#c-kg').focus(); }
    it.series.push({ kg: kg ? campos.kg : null, reps: campos.reps, ts: Date.now() }); a.extra = false;
    const fin = a.items.every(x => x.series.length >= x.plan.series), total = it.plan.descanso * 1000;
    a.descanso = fin ? null : { hasta: Date.now() + total, total };
    guardar(); pintar(true);
  },
  saltar: () => { const a = db.activa, it = actual(); a.descanso = null; if (it.series.length >= it.plan.series && a.pos < a.items.length - 1) a.pos++; guardar(); pintar(true); },
  mas: () => { const d = db.activa.descanso, queda = Math.max(0, d.hasta - Date.now()) + 30000; db.activa.descanso = { hasta: Date.now() + queda, total: Math.max(d.total, queda) }; guardar(); pintar(); },
  deshacer: () => { const s = actual().series.pop(); db.activa.descanso = null; guardar(); campos = null; valores(); if (s) { campos.reps = s.reps; if (s.kg != null) campos.kg = s.kg; } pintar(); avisar('Serie borrada.'); },
  'cambiar-hoy': () => { if (actual().series.length) return avisar('Ya registraste series. Borralas para cambiar el ejercicio.'); abrir(`<h2>Cambiar por hoy</h2><p class="suave">Tu rutina queda como está.</p>${reemplazos(actual().ejId, db.activa.items.map(i => i.ejId), 'usar-hoy')}${btnCerrar}`); },
  'usar-hoy': d => { const plan = prescribir(POR_ID[d.e], db.perfil); plan.series = actual().plan.series; db.activa.items[db.activa.pos] = { ejId: d.e, plan, series: [], nota: '' }; campos = null; guardar(); cerrar(); pintar(true); },
  nota: () => abrir(`<h2><label for="nota">Nota de ${POR_ID[actual().ejId].nombre}</label></h2><textarea id="nota" rows="4" maxlength="500" placeholder="Cómo lo sentiste, técnica, molestias">${esc(actual().nota)}</textarea><button class="boton principal" style="margin-top:14px" data-a="guardar-nota">Guardar nota</button>`),
  'guardar-nota': () => { actual().nota = $('#nota').value.trim(); guardar(); cerrar(); pintar(); },
  terminar: () => {
    const a = db.activa, hechas = a.items.reduce((n, i) => n + i.series.length, 0), faltan = a.items.filter(i => i.series.length < i.plan.series).length;
    if (!hechas) return abrir('<h2>Todavía no registraste series</h2><p class="suave">Si salís ahora, este entrenamiento no se guarda.</p><div class="pila" style="margin-top:18px"><button class="boton principal" data-a="cerrar">Seguir entrenando</button><button class="boton" data-a="descartar">Descartar entrenamiento</button></div>');
    if (!faltan) return finalizar();
    abrir(`<h2>¿Terminar acá?</h2><p class="suave">${faltan === 1 ? 'Queda 1 ejercicio' : `Quedan ${faltan} ejercicios`} sin completar. Se guarda lo que hiciste.</p><div class="pila" style="margin-top:18px"><button class="boton principal" data-a="finalizar">Terminar y guardar</button><button class="boton" data-a="cerrar">Seguir entrenando</button></div>`);
  },
  finalizar,
  descartar: () => { db.activa = null; guardar(); cerrar(); vista = 'hoy'; pintar(true); },
  ficha: d => {
    const e = POR_ID[d.e]; ficha = d.d != null ? { d: Number(d.d), k: Number(d.k) } : null; const p = ultimaVez(e.id, db.sesiones);
    abrir(`<div class="escena">${demo(e.id)}${figura([e.id], 'chica')}</div><h2>${e.nombre}</h2><p class="suave">${MUSCULOS[e.musculo]}, ${EQUIPOS[e.equipo].toLowerCase()}</p><p style="margin:10px 0">${e.tip}</p>${p ? `<p class="suave">Última vez: ${p.series.map(s => verSerie(s, e)).join(', ')}</p>` : ''}
    <h3>${ficha ? 'Cambiar por' : 'Alternativas'}</h3>${reemplazos(e.id, ficha ? db.rutina.dias[ficha.d].ejercicios.map(x => x.ejId) : [], ficha ? 'usar-siempre' : 'ficha')}${btnCerrar}`);
  },
  'usar-siempre': d => { const l = db.rutina.dias[ficha.d].ejercicios, plan = prescribir(POR_ID[d.e], db.perfil); plan.series = l[ficha.k].series; l[ficha.k] = plan; db.rutina.updatedAt = Date.now(); guardar(); cerrar(); elegido = null; pintar(); avisar(`Ahora hacés ${POR_ID[d.e].nombre.toLowerCase()}.`); },
  biblioteca: () => abrir(`<h2>Todos los ejercicios</h2>${Object.entries(MUSCULOS).map(([m, t]) => `<details><summary><span class="crece">${t}</span>${ico('baja')}</summary><ul class="lista">${EJERCICIOS.filter(e => e.musculo === m).map(e => `<li><button class="renglon" data-a="ficha" data-e="${e.id}">${mini(e.id)}<span class="crece"><small>${EQUIPOS[e.equipo]}</small>${e.nombre}</span></button></li>`).join('')}</ul></details>`).join('')}${btnCerrar}`),
  'ver-sesion': d => { const s = db.sesiones.find(x => x.id === d.id); abrir(`<h2>${esc(s.nombre)}</h2><p class="suave">${fecha(s.inicio)}, ${duracion(s)} minutos</p><ul class="lista" style="margin-top:14px">${s.items.map(i => `<li style="padding:10px 0"><b>${POR_ID[i.ejId].nombre}</b><br><span class="suave">${i.series.map(x => verSerie(x, POR_ID[i.ejId])).join(', ')}</span>${i.nota ? `<br>${esc(i.nota)}` : ''}</li>`).join('')}</ul>${btnCerrar}<button class="texto peligro" data-a="borrar-sesion" data-id="${esc(s.id)}">Borrar este entrenamiento</button>`); },
  'borrar-sesion': d => { const i = db.sesiones.findIndex(x => x.id === d.id), [s] = db.sesiones.splice(i, 1); (db.borrados ??= {})[s.id] = Date.now(); guardar(); cerrar(); pintar(); deshacer = () => { delete db.borrados?.[s.id]; s.updatedAt = Date.now(); db.sesiones = [...db.sesiones.filter(x => x.id !== s.id), s].sort((x, y) => x.inicio - y.inicio); guardar(); pintar(); }; avisar('Entrenamiento borrado.', '<button data-a="recuperar">Deshacer</button>'); tAviso = setTimeout(() => $('#aviso').innerHTML = '', 8000); },
  recuperar: () => { deshacer?.(); deshacer = null; avisar('Entrenamiento recuperado.'); },
  exportar: async () => {
    const f = new Date(), nombre = `fierro-${f.getFullYear()}-${String(f.getMonth() + 1).padStart(2, '0')}-${String(f.getDate()).padStart(2, '0')}.json`, archivo = new File([JSON.stringify(db)], nombre, { type: 'application/json' });
    const u = URL.createObjectURL(archivo), l = Object.assign(document.createElement('a'), { href: u, download: nombre }); l.click(); setTimeout(() => URL.revokeObjectURL(u), 5000); avisar('Copia guardada en tus descargas.');
  },
  borrar: () => abrir(`<h2>¿Borrar todo?</h2><p class="suave">Se borran tu rutina y tus entrenamientos de este dispositivo y se cierra la sesión. Lo que ya se sincronizó sigue en tu cuenta.</p><div class="pila" style="margin-top:18px"><button class="boton" data-a="cerrar">No borrar</button><button class="texto peligro" data-a="borrar-si">Borrar todo</button></div>`),
  'borrar-cuenta': () => abrir('<h2>¿Borrar tu cuenta?</h2><p class="suave">Se borran para siempre tu correo, tu rutina y todos tus entrenamientos, de tu cuenta y de este dispositivo. Para volver a usar Fierro vas a necesitar otra invitación.</p><p id="f-error" class="peligro" role="alert"></p><div class="pila" style="margin-top:18px"><button class="boton" data-a="cerrar">No borrar</button><button class="boton" data-a="exportar">Guardar una copia antes</button><button class="texto peligro" data-a="borrar-cuenta-si">Borrar mi cuenta</button></div>'),
  'borrar-cuenta-si': async (d, b) => { if (b.disabled) return; b.disabled = true; try { await nube.conSesion('borrar'); A['borrar-si'](); avisar('Tu cuenta y tus datos se borraron.'); } catch (x) { b.disabled = false; const e = $('#f-error'); if (e) e.textContent = porque(x); } },
  'usar-enlace': async (d, b) => {
    const l = enlace(); if (!l || b.disabled) return; b.disabled = true;
    try { const { tipo } = await nube.conLink('ver', { codigo: l.codigo }); tipo === 'clave' ? formClave() : formAlta(); $('#hoja input').focus(); }
    catch (x) { aviso('No se pudo usar el link', porque(x)); }
    b.disabled = false;
  },
  'enlace-no': () => { soltarEnlace(); cerrar(); },
  invitar: () => { abrir('<h2>Invitar a alguien</h2><form id="f-invitar" class="pila" style="margin-top:14px"><label class="campo">¿Para quién es?<input name="nombre" maxlength="40" autocomplete="off" required></label><p class="suave chico">Lo ves solo vos, para reconocer cada invitación.</p><p id="f-error" class="peligro" role="alert"></p><button class="boton principal" type="submit">Generar link</button><button class="boton" type="button" data-a="cerrar">Cancelar</button></form>'); $('#f-invitar input').focus(); },
  personas: verPersonas,
  anular: async (d, b) => { if (b.disabled) return; b.disabled = true; try { await nube.conSesion('anular', { id: d.id }); await verPersonas(); avisar('Invitación anulada.'); } catch (x) { aviso('No se pudo anular', porque(x)); } },
  'link-clave': async (d, b) => { if (b.disabled) return; b.disabled = true; try { mostrarLink('clave', await nube.conSesion('clave', { id: d.id })); } catch (x) { aviso('No se pudo generar el link', porque(x)); } },
  'compartir-link': async () => {
    if (navigator.share) { try { return await navigator.share(porCompartir); } catch (x) { if (x.name === 'AbortError') return; } }
    try { await navigator.clipboard.writeText(`${porCompartir.text} ${porCompartir.url}`); avisar('Link copiado.'); } catch { $('#link').select(); avisar('Copiá el link seleccionado.'); }
  },
  'borrar-si': () => { nube.salir(); localStorage.removeItem(DE); huella = ''; db = vacio(); primeraVez = true; guardar(); cerrar(); vista = 'hoy'; paso = 0; borrador = null; pintar(true); },
  'importar-si': () => {
    const t = Date.now(); db = porImportar; porImportar = null; delete db.borrados; // cuenta como cambio nuevo: la copia elegida le gana a lo que había en la cuenta
    db.sesiones.forEach(s => { s.updatedAt = t; }); if (db.rutina) { db.rutina.updatedAt = t; primeraVez = false; }
    borrador = null; campos = null; elegido = null; guardar(); cerrar(); vista = 'hoy'; pintar(true); avisar('Copia recuperada.'); },
  cuenta: () => { abrir(`<h2>Entrar a tu cuenta</h2><form id="f-cuenta" class="pila" style="margin-top:14px"><label class="campo">Correo<input type="email" name="correo" autocomplete="username" required value="${esc(nube.cuenta()?.correo)}"></label><label class="campo">Contraseña<input type="password" name="clave" autocomplete="current-password" required></label><p class="suave chico">Al entrar, tu rutina, tus molestias y tus entrenamientos se guardan también en tu cuenta. <a href="privacidad.html">Ver privacidad</a></p><p class="suave chico">¿Olvidaste la contraseña? Pedile un link nuevo a quien te invitó.</p><p id="f-error" class="peligro" role="alert"></p><button class="boton principal" type="submit">Entrar</button><button class="boton" type="button" data-a="cerrar">Cancelar</button></form>`); $('#f-cuenta input').focus(); },
  sincronizar: () => sincronizar(),
  'elegir-rutina': elegirRutina,
  'rutina-nube': () => { nube.marcar({ elegir: false }); if (db.rutina) { db.rutina.updatedAt = 1; db.perfil.updatedAt = 1; } guardar(); cerrar(); pintar(); clearTimeout(tSync); sincronizar(); },
  'rutina-local': () => { nube.marcar({ elegir: false }); if (db.rutina) db.rutina.updatedAt = Date.now(); guardar(); cerrar(); pintar(); clearTimeout(tSync); sincronizar(); },
  salir: () => { nube.salir(); huella = ''; falla = ''; clearTimeout(tSync); cerrar(); pintar(true); avisar('Sesión cerrada. Tus datos siguen en este dispositivo.'); },
  actualizar: () => { recargar = true; nuevoSW?.postMessage('actualizar'); },
};
let deshacer = null, porImportar = null, nuevoSW = null, recargar = false;
function mover(k, s) {
  leerCampos(); const e = POR_ID[actual().ejId], paso = k === 'kg' ? salto(e) : e.unidad === 'seg' ? 5 : 1;
  campos[k] = Math.min(999, Math.max(k === 'kg' ? 0 : 1, (Number.isFinite(campos[k]) ? campos[k] : 0) + s * paso)); $('#c-' + k).value = fmt(campos[k]);
  if (k === 'kg') $('#discos').innerHTML = vDiscos(e, campos.kg);
}
document.addEventListener('click', e => {
  const b = e.target.closest('[data-a]'); if (!b) return;
  if (enSesion()) { audio ??= window.AudioContext && new AudioContext(); if (audio?.state === 'suspended') audio.resume(); }
  A[b.dataset.a]?.(b.dataset, b);
});
document.addEventListener('submit', async e => {
  const f = e.target; if (!['f-cuenta', 'f-alta', 'f-clave', 'f-invitar'].includes(f.id)) return; e.preventDefault();
  const b = f.querySelector('[type=submit]'), err = $('#f-error'), texto = b.lastChild.textContent; if (b.disabled) return;
  b.disabled = true; b.lastChild.textContent = 'Un momento…'; err.textContent = '';
  let entro = false, creada = false;
  try {
    if (f.id === 'f-invitar') { const nombre = f.nombre.value.trim(); return mostrarLink('invitacion', await nube.conSesion('invitar', { nombre }), nombre); }
    let correo = f.correo?.value.trim();
    if (f.id !== 'f-cuenta') { ({ correo } = await nube.conLink('canjear', { codigo: enlace()?.codigo, correo, clave: f.clave.value, acepto: f.acepto?.checked, textos: TEXTOS })); creada = true; soltarEnlace(); }
    await nube.entrar(correo, f.clave.value); entro = true; soltarEnlace(); await trasEntrar();
  } catch (x) {
    if (entro) { nube.salir(); cerrar(); pintar(true); avisar('No se pudo completar la conexión. Probá entrar de nuevo.'); return; }
    if (creada) { cerrar(); pintar(true); avisar(f.id === 'f-alta' ? 'Tu cuenta ya está creada. Tocá Entrar.' : 'Contraseña guardada. Tocá Entrar.'); return; }
    err.textContent = porque(x); b.disabled = false; b.lastChild.textContent = texto;
  }
});
document.addEventListener('focusin', e => { if (e.target.matches('.rueda input')) e.target.select(); });
document.addEventListener('input', e => { if (e.target.dataset.k) { leerCampos(); if (e.target.dataset.k === 'kg' && Number.isFinite(campos.kg)) $('#discos').innerHTML = vDiscos(POR_ID[actual().ejId], campos.kg); } });
document.addEventListener('change', async e => {
  const c = e.target.dataset.c;
  if (c === 'grafico') { ejGrafico = e.target.value; pintar(); $('#ej').focus(); }
  if (c === 'ver-clave') e.target.form.clave.type = e.target.checked ? 'text' : 'password';
  if (c === 'importar') {
    const f = e.target.files[0]; e.target.value = ''; if (!f) return;
    try { const d = JSON.parse(await f.text()); if (!valido(d)) throw 0; porImportar = d; abrir(`<h2>¿Recuperar esta copia?</h2><p class="suave">Tiene ${d.sesiones.length} entrenamientos guardados. Reemplaza los datos (${db.sesiones.length} entrenamientos) que hay ahora en este dispositivo.${nube.cuenta() ? ' Los entrenamientos de tu cuenta que no estén en la copia se vuelven a sumar.' : ''}</p><div class="pila" style="margin-top:18px"><button class="boton principal" data-a="importar-si">Recuperar copia</button><button class="boton" data-a="cerrar">Cancelar</button></div>`); }
    catch { avisar('Ese archivo no es una copia de Fierro. Elegí uno que empiece con “fierro-”.'); }
  }
});

document.body.insertAdjacentHTML('afterbegin', DEFS);
if (db.activa) vista = 'sesion';
pintar();
sincronizar().then(() => { if (vista === 'ajustes' && !hoja.open) pintar(); });
enlaceConSesion();
if (danado) avisar('No se pudieron leer tus datos guardados. Recuperá una copia desde Ajustes.');

if ('serviceWorker' in navigator) {
  const ofrecer = w => { nuevoSW = w; if (!enSesion()) avisar('Hay una versión nueva.', '<button data-a="actualizar">Actualizar</button>'); };
  navigator.serviceWorker.addEventListener('controllerchange', () => { if (recargar) location.reload(); });
  navigator.serviceWorker.register('sw.js').then(r => {
    if (r.waiting && navigator.serviceWorker.controller) ofrecer(r.waiting);
    r.addEventListener('updatefound', () => { const w = r.installing; w.addEventListener('statechange', () => { if (w.state === 'installed' && navigator.serviceWorker.controller) ofrecer(w); }); });
    document.addEventListener('visibilitychange', () => { if (document.visibilityState === 'visible') r.update().catch(() => {}); });
  }).catch(() => {});
}
