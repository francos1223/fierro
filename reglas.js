// Reglas puras: arman la rutina, sugieren la carga y comparan series. No tocan pantalla ni almacenamiento.
import { EJERCICIOS, POR_ID, MUSCULOS } from './datos.js';

export const PREGUNTAS = [
  { clave: 'objetivo', titulo: '¿Qué buscás?', opciones: [
    ['musculo', 'Ganar músculo', 'Repeticiones medias y bastante trabajo por grupo'],
    ['fuerza', 'Ganar fuerza', 'Pocas repeticiones, más peso y descansos largos'],
    ['grasa', 'Bajar de peso', 'Descansos cortos y todo el cuerpo en movimiento'],
    ['salud', 'Estar en forma', 'Un poco de todo, sin exigirte al límite']] },
  { clave: 'nivel', titulo: '¿Cuánta experiencia tenés?', opciones: [
    [1, 'Recién empiezo', 'O vuelvo después de mucho tiempo'],
    [2, 'Entreno hace unos meses', 'Ya conozco los ejercicios básicos'],
    [3, 'Entreno hace más de dos años', 'Manejo bien la barra y las cargas']] },
  { clave: 'dias', titulo: '¿Cuántos días por semana?', ayuda: 'Elegí los que vas a cumplir de verdad.', opciones: [
    [2, '2 días'], [3, '3 días'], [4, '4 días'], [5, '5 días'], [6, '6 días']] },
  { clave: 'tiempo', titulo: '¿Cuánto tiempo por día?', opciones: [
    [30, '30 minutos'], [45, '45 minutos'], [60, '1 hora'], [75, 'Más de 1 hora']] },
  { clave: 'lugar', titulo: '¿Con qué entrenás?', opciones: [
    ['gimnasio', 'Gimnasio completo', 'Barras, máquinas, poleas y mancuernas'],
    ['mancuernas', 'Mancuernas', 'En casa o en un gimnasio chico'],
    ['corporal', 'Sin equipo', 'Peso corporal y una mochila']] },
  { clave: 'molestias', titulo: '¿Te molesta alguna zona?', ayuda: 'Saco los ejercicios que más la exigen. Podés marcar varias.', varias: true, opciones: [
    ['h', 'Hombro'], ['r', 'Rodilla'], ['l', 'Espalda baja'], ['m', 'Muñeca']] },
  { clave: 'prioridad', titulo: '¿Querés darle más a algún grupo?', opciones: [
    ['', 'Parejo', 'Todo el cuerpo por igual'],
    ...Object.entries(MUSCULOS).map(([k, v]) => [k, v])] },
];

const LUGARES = { gimnasio: ['barra', 'mancuernas', 'maquina', 'polea', 'corporal'], mancuernas: ['mancuernas', 'corporal'], corporal: ['corporal'] };
const COMPUESTOS = new Set(['rodilla', 'unilateral', 'cadera', 'empuje_h', 'empuje_v', 'tiron_h', 'tiron_v']);

const DIAS = {
  completoA: ['Cuerpo completo A', 'completo', 'rodilla empuje_h tiron_h femoral lateral core biceps'],
  completoB: ['Cuerpo completo B', 'completo', 'cadera empuje_v tiron_v unilateral triceps core pantorrilla'],
  completoC: ['Cuerpo completo C', 'completo', 'rodilla tiron_h empuje_h gluteo posterior biceps core'],
  torsoA: ['Torso A', 'torso', 'empuje_h tiron_h empuje_v tiron_v lateral biceps triceps'],
  torsoB: ['Torso B', 'torso', 'tiron_v empuje_h tiron_h empuje_v posterior triceps biceps'],
  piernaA: ['Piernas A', 'pierna', 'rodilla cadera unilateral femoral pantorrilla core cuadriceps'],
  piernaB: ['Piernas B', 'pierna', 'cadera rodilla gluteo cuadriceps femoral pantorrilla core'],
  empujeA: ['Empuje A', 'empuje', 'empuje_h empuje_v pecho lateral triceps triceps core'],
  empujeB: ['Empuje B', 'empuje', 'empuje_v empuje_h lateral triceps pecho triceps core'],
  tironA: ['Tirón A', 'tiron', 'tiron_v tiron_h posterior biceps tiron_h biceps core'],
  tironB: ['Tirón B', 'tiron', 'tiron_h tiron_v biceps posterior tiron_h biceps core'],
};
const SEMANAS = {
  2: ['completoA', 'completoB'],
  3: ['completoA', 'completoB', 'completoC'],
  4: ['torsoA', 'piernaA', 'torsoB', 'piernaB'],
  5: ['empujeA', 'tironA', 'piernaA', 'torsoB', 'piernaB'],
  6: ['empujeA', 'tironA', 'piernaA', 'empujeB', 'tironB', 'piernaB'],
};
// Si un patrón queda sin ejercicios posibles, se prueba con estos, en orden.
const RELEVO = {
  rodilla: ['gluteo', 'cadera', 'femoral'], unilateral: ['gluteo', 'femoral'], cuadriceps: ['unilateral', 'gluteo'],
  cadera: ['gluteo', 'femoral'], femoral: ['cadera', 'gluteo'], gluteo: ['cadera'], pantorrilla: ['gluteo'],
  empuje_h: ['pecho', 'triceps'], empuje_v: ['lateral', 'posterior', 'empuje_h'], pecho: ['empuje_h'],
  lateral: ['posterior'], posterior: ['tiron_h'], triceps: ['empuje_h'],
  tiron_v: ['tiron_h', 'posterior'], tiron_h: ['posterior', 'tiron_v'], biceps: ['tiron_h'], core: [],
};
// [series, mín, máx, descanso] para ejercicios principales y para accesorios
const CARGAS = {
  fuerza: { principal: [4, 4, 6, 150], accesorio: [3, 8, 10, 90] },
  musculo: { principal: [3, 8, 12, 90], accesorio: [3, 10, 15, 60] },
  grasa: { principal: [3, 10, 15, 60], accesorio: [3, 12, 15, 45] },
  salud: { principal: [3, 8, 12, 75], accesorio: [2, 10, 15, 60] },
};

export const compatible = (e, p) => LUGARES[p.lugar].includes(e.equipo) && e.nivel <= p.nivel && !e.evita.some(z => p.molestias.includes(z));

export function prescribir(e, p) {
  let [series, min, max, descanso] = CARGAS[p.objetivo][COMPUESTOS.has(e.patron) ? 'principal' : 'accesorio'];
  if (e.unidad === 'reps') { min = Math.max(min, 8); max = 15; descanso = Math.min(descanso, 90); }
  if (e.unidad === 'seg') { min = 20; max = 40; descanso = Math.min(descanso, 60); }
  if (p.nivel === 1) series = Math.min(series, 3);
  if (p.nivel === 3 && COMPUESTOS.has(e.patron) && p.objetivo !== 'fuerza') series++;
  if (p.prioridad && e.musculo === p.prioridad) series++;
  return { ejId: e.id, series, min, max, descanso };
}

export const minutos = items => Math.round((300 + items.reduce((s, i) => s + i.series * (40 + i.descanso), 0)) / 60);

export function alternativas(ejId, perfil, excluir = []) {
  const e = POR_ID[ejId];
  const sirven = EJERCICIOS.filter(x => x.id !== ejId && !excluir.includes(x.id) && compatible(x, perfil));
  const patrones = [e.patron, ...(RELEVO[e.patron] || [])];
  return sirven.filter(x => patrones.includes(x.patron) || x.musculo === e.musculo)
    .sort((a, b) => (b.patron === e.patron) - (a.patron === e.patron)).slice(0, 6);
}

export function armarRutina(perfil, nuevoId = () => crypto.randomUUID()) {
  const usos = {};
  let relevos = 0;
  const dias = SEMANAS[perfil.dias].map(clave => {
    const [nombre, tipo, huecos] = DIAS[clave];
    const elegidos = [];
    const elegir = patrones => {
      for (const patron of patrones) {
        const libres = EJERCICIOS.filter(e => e.patron === patron && compatible(e, perfil) && !elegidos.includes(e));
        if (!libres.length) continue;
        const e = libres.reduce((a, b) => (usos[b.id] || 0) < (usos[a.id] || 0) ? b : a);
        elegidos.push(e); usos[e.id] = (usos[e.id] || 0) + 1;
        return patron;
      }
    };
    for (const h of huecos.split(' ')) if (elegir([h, ...RELEVO[h]]) !== h) relevos++;
    while (elegidos.length < 4 && elegir(['core', 'posterior', 'gluteo', 'pantorrilla', 'tiron_h', 'biceps']));

    let items = elegidos.map(e => prescribir(e, perfil));
    // Se ajusta al tiempo: primero salen los últimos ejercicios (nunca los priorizados), después se bajan series.
    while (items.length > 4 && minutos(items) > perfil.tiempo) {
      let i = items.length - 1;
      while (i > 0 && POR_ID[items[i].ejId].musculo === perfil.prioridad) i--;
      items.splice(i || items.length - 1, 1);
    }
    while (minutos(items) > perfil.tiempo) {
      const i = items.reduce((m, x, k) => x.series >= items[m].series ? k : m, 0);
      if (items[i].series <= 2) break;
      items[i].series--;
    }
    return { id: nuevoId(), nombre, tipo, ejercicios: items };
  });
  return { id: nuevoId(), creada: Date.now(), updatedAt: Date.now(), dias, porque: explicar(perfil, relevos) };
}

function explicar(p, relevos) {
  const r = [];
  r.push(p.dias <= 3 ? `Con ${p.dias} días conviene trabajar todo el cuerpo en cada uno, así cada músculo se repite en la semana.`
    : p.dias === 4 ? 'Con 4 días se divide en torso y piernas: cada zona trabaja dos veces y descansa entre medio.'
    : p.dias === 5 ? 'Con 5 días se combina empuje, tirón y piernas con un día de torso y otro de piernas.'
    : 'Con 6 días se repite dos veces empuje, tirón y piernas.');
  r.push({ fuerza: 'Para fuerza, los ejercicios principales van con 4 a 6 repeticiones y descansos de dos minutos y medio.',
    musculo: 'Para ganar músculo, casi todo va entre 8 y 15 repeticiones.',
    grasa: 'Para bajar de peso, los descansos son cortos. Lo que más pesa es la comida: sumá caminatas los días libres.',
    salud: 'Para estar en forma, el volumen es moderado y fácil de sostener.' }[p.objetivo]);
  if (p.nivel === 1) r.push('Como recién empezás, usa ejercicios fáciles de aprender y deja la barra libre pesada para más adelante.');
  if (p.nivel === 1 && p.dias >= 5) r.push('Para arrancar, 3 o 4 días suelen alcanzar. Si llegás cansado, bajá los días.');
  if (p.prioridad) r.push(`${MUSCULOS[p.prioridad]}: una serie más en cada ejercicio de ese grupo, cuando entra en tu tiempo.`);
  if (p.molestias.length) {
    r.push(`Saqué los ejercicios que más exigen: ${p.molestias.map(z => ({ h: 'hombro', r: 'rodilla', l: 'espalda baja', m: 'muñeca' }[z])).join(', ')}. Si algo te duele, pará y consultá a un profesional.`);
  }
  if (relevos > 2) r.push('Con tu equipo y tus molestias no había opción para todos los movimientos, así que algunos se reemplazaron por otros parecidos.');
  return r;
}

const SALTO = { barra: 2.5, mancuernas: 2, maquina: 5, polea: 2.5, corporal: 1 };
export const salto = e => SALTO[e.equipo];

// Última vez que se hizo un ejercicio, sin importar en qué rutina.
export function ultimaVez(ejId, sesiones) {
  for (let i = sesiones.length - 1; i >= 0; i--) {
    const it = sesiones[i].items.find(x => x.ejId === ejId && x.series.length);
    if (it) return it;
  }
}

// Doble progresión: primero se llega al máximo de repeticiones en todas las series, después se sube el peso.
export function sugerir(plan, previa) {
  const e = POR_ID[plan.ejId];
  if (!previa) return { kg: null, reps: plan.min, motivo: e.unidad === 'kg' ? 'Primera vez: elegí un peso con el que te sobren dos repeticiones.' : 'Primera vez: buscá tu ritmo.' };
  const kg = Math.max(...previa.series.map(s => s.kg || 0));
  const completo = previa.series.length >= plan.series && previa.series.every(s => (s.kg || 0) >= kg && s.reps >= plan.max);
  if (e.unidad !== 'kg') return { kg: null, reps: null, motivo: completo ? 'Completaste el máximo: hacelo más lento o cambialo por uno más difícil.' : 'Intentá sumar un poco en alguna serie.' };
  if (completo) return { kg: kg + salto(e), reps: plan.min, sube: true, motivo: `La última vez completaste todo con ${fmt(kg)} kg. Subí a ${fmt(kg + salto(e))}.` };
  return { kg, reps: null, motivo: `Seguí con ${fmt(kg)} kg hasta llegar a ${plan.max} en todas las series.` };
}

export const fmt = n => String(Math.round(n * 100) / 100).replace('.', ',');

export function comparar(serie, previa, unidad) {
  if (!previa) return null;
  const dKg = unidad === 'kg' ? serie.kg - previa.kg : 0, dReps = serie.reps - previa.reps;
  // Más peso siempre es avance, aunque bajen las repeticiones: es lo que pide la progresión.
  const signo = dKg > 0 ? 1 : dKg < 0 ? (dReps > 0 ? 0 : -1) : Math.sign(dReps);
  const m = n => (n > 0 ? '+' : '−') + fmt(Math.abs(n));
  const partes = [];
  if (dKg) partes.push(m(dKg) + ' kg');
  if (dReps) partes.push(m(dReps) + (unidad === 'seg' ? ' s' : ' rep'));
  return { signo, texto: partes.join(', ') || 'Igual' };
}

// Discos por lado para una barra de 20 kg
export function discos(kg) {
  let resto = (kg - 20) / 2; const r = [];
  for (const d of [25, 20, 15, 10, 5, 2.5, 1.25]) while (resto >= d - 1e-9) { r.push(d); resto -= d; }
  return { lado: r, exacto: Math.abs(resto) < 1e-9 };
}

export function siguienteDia(rutina, sesiones) {
  for (let i = sesiones.length - 1; i >= 0; i--) {
    const k = rutina.dias.findIndex(d => d.id === sesiones[i].diaId);
    if (k >= 0) return (k + 1) % rutina.dias.length;
  }
  return 0;
}
