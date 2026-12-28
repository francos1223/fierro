// Biblioteca de ejercicios. El orden importa: dentro de cada patrón, primero va el preferido.
// evita: zonas que el ejercicio exige (h hombro, r rodilla, l espalda baja, m muñeca).
// unidad: kg (con peso), reps (peso corporal), seg (aguantar).
const E = (patron, musculo) => (id, nombre, equipo, nivel, evita, unidad, tip) =>
  ({ id, nombre, patron, musculo, equipo, nivel, evita: [...evita], unidad, tip });

const rodilla = E('rodilla', 'piernas'), unilateral = E('unilateral', 'piernas');
const cadera = E('cadera', 'piernas'), femoral = E('femoral', 'piernas');
const cuadriceps = E('cuadriceps', 'piernas'), pantorrilla = E('pantorrilla', 'piernas');
const gluteo = E('gluteo', 'gluteos');
const empujeH = E('empuje_h', 'pecho'), pecho = E('pecho', 'pecho');
const empujeV = E('empuje_v', 'hombros'), lateral = E('lateral', 'hombros'), posterior = E('posterior', 'hombros');
const tironH = E('tiron_h', 'espalda'), tironV = E('tiron_v', 'espalda');
const biceps = E('biceps', 'brazos'), triceps = E('triceps', 'brazos');
const core = E('core', 'abdomen');

export const EJERCICIOS = [
  rodilla('sentadilla-barra', 'Sentadilla con barra', 'barra', 2, 'rlh', 'kg', 'Bajá con el pecho arriba y las rodillas en línea con los pies.'),
  rodilla('prensa', 'Prensa de piernas', 'maquina', 1, 'r', 'kg', 'No despegues la cola del asiento al bajar.'),
  rodilla('sentadilla-goblet', 'Sentadilla con mancuerna al pecho', 'mancuernas', 1, 'r', 'kg', 'Sostené la mancuerna pegada al pecho y bajá entre las piernas.'),
  rodilla('sentadilla-libre', 'Sentadilla sin peso', 'corporal', 1, 'r', 'reps', 'Bajá en tres segundos y subí con fuerza.'),

  unilateral('bulgara', 'Sentadilla búlgara con mancuernas', 'mancuernas', 2, 'r', 'kg', 'Pie de atrás apoyado en alto. Hacé las repeticiones con cada pierna.'),
  unilateral('estocada-mancuernas', 'Estocada hacia atrás con mancuernas', 'mancuernas', 1, 'r', 'kg', 'Paso largo hacia atrás. Hacé las repeticiones con cada pierna.'),
  unilateral('estocada', 'Estocada hacia atrás', 'corporal', 1, 'r', 'reps', 'Paso largo hacia atrás. Hacé las repeticiones con cada pierna.'),

  cadera('rumano-barra', 'Peso muerto rumano con barra', 'barra', 2, 'l', 'kg', 'Llevá la cola hacia atrás, espalda recta, barra pegada a las piernas.'),
  cadera('peso-muerto', 'Peso muerto', 'barra', 3, 'l', 'kg', 'Espalda firme antes de despegar la barra del piso.'),
  cadera('rumano-mancuernas', 'Peso muerto rumano con mancuernas', 'mancuernas', 1, 'l', 'kg', 'Llevá la cola hacia atrás con la espalda recta hasta sentir los isquios.'),
  cadera('buen-dia', 'Bisagra de cadera sin peso', 'corporal', 1, 'l', 'reps', 'Manos en la cintura, cola hacia atrás, espalda recta.'),

  femoral('curl-femoral', 'Curl femoral en máquina', 'maquina', 1, '', 'kg', 'Bajá lento, sin soltar el peso.'),
  femoral('curl-femoral-toalla', 'Curl femoral deslizante', 'corporal', 1, 'l', 'reps', 'Acostado, talones sobre una toalla. Subí la cadera y deslizá.'),
  cuadriceps('extension-cuadriceps', 'Extensión de cuádriceps', 'maquina', 1, 'r', 'kg', 'Frená un segundo arriba.'),

  gluteo('hip-thrust', 'Empuje de cadera con barra', 'barra', 1, '', 'kg', 'Espalda en el banco. Apretá los glúteos arriba.'),
  gluteo('puente-mancuerna', 'Puente de glúteos con mancuerna', 'mancuernas', 1, '', 'kg', 'Mancuerna sobre la cadera. Frená un segundo arriba.'),
  gluteo('puente-una-pierna', 'Puente de glúteos a una pierna', 'corporal', 1, '', 'reps', 'Hacé las repeticiones con cada pierna sin torcer la cadera.'),
  gluteo('puente', 'Puente de glúteos', 'corporal', 1, '', 'reps', 'Empujá con los talones y apretá arriba.'),
  gluteo('abduccion-maquina', 'Abducción de cadera en máquina', 'maquina', 1, '', 'kg', 'Abrí con control y cerrá lento.'),
  gluteo('abduccion-acostado', 'Elevación lateral de pierna acostado', 'corporal', 1, '', 'reps', 'De costado, punta del pie hacia adelante. Cada pierna.'),
  gluteo('almeja', 'Almeja', 'corporal', 1, '', 'reps', 'De costado, pies juntos, abrí la rodilla. Cada pierna.'),

  pantorrilla('pantorrilla-maquina', 'Pantorrillas en máquina', 'maquina', 1, '', 'kg', 'Bajá bien el talón y frená arriba.'),
  pantorrilla('pantorrilla-mancuernas', 'Pantorrillas con mancuernas', 'mancuernas', 1, '', 'kg', 'Bajá bien el talón y frená arriba.'),
  pantorrilla('pantorrilla-una-pierna', 'Pantorrillas a una pierna', 'corporal', 1, '', 'reps', 'Apoyate en la pared. Hacé las repeticiones con cada pierna.'),

  empujeH('press-banca', 'Press de banca', 'barra', 2, 'hm', 'kg', 'Omóplatos juntos y pies firmes. Pedí ayuda si vas pesado.'),
  empujeH('press-mancuernas', 'Press de pecho con mancuernas', 'mancuernas', 1, 'h', 'kg', 'En banco, o en el piso si no tenés banco.'),
  empujeH('press-maquina', 'Press de pecho en máquina', 'maquina', 1, 'h', 'kg', 'Manijas a la altura del pecho.'),
  empujeH('press-neutro-piso', 'Press en el piso con palmas enfrentadas', 'mancuernas', 1, '', 'kg', 'Codos cerca del cuerpo. El piso limita el recorrido y cuida el hombro.'),
  empujeH('flexiones', 'Flexiones de brazos', 'corporal', 2, 'hm', 'reps', 'Cuerpo en línea recta, codos a 45 grados.'),
  empujeH('flexiones-inclinadas', 'Flexiones con manos en alto', 'corporal', 1, 'hm', 'reps', 'Manos en una mesa o banco firme. Más alto es más fácil.'),

  pecho('aperturas-polea', 'Cruce en polea', 'polea', 1, 'h', 'kg', 'Codos apenas doblados, juntá las manos adelante.'),
  pecho('aperturas-mancuernas', 'Aperturas con mancuernas', 'mancuernas', 1, 'h', 'kg', 'Bajá hasta sentir el pecho, sin forzar el hombro.'),

  empujeV('press-militar', 'Press militar con barra', 'barra', 2, 'hlm', 'kg', 'Apretá abdomen y glúteos para no arquear la espalda.'),
  empujeV('press-hombros-mancuernas', 'Press de hombros con mancuernas', 'mancuernas', 1, 'h', 'kg', 'Sentado o parado, sin arquear la espalda.'),
  empujeV('press-hombros-maquina', 'Press de hombros en máquina', 'maquina', 1, 'h', 'kg', 'Bajá hasta la altura de las orejas.'),
  empujeV('flexiones-pica', 'Flexiones en V', 'corporal', 1, 'hm', 'reps', 'Cadera bien alta, la cabeza baja entre las manos.'),

  lateral('laterales-mancuernas', 'Elevaciones laterales', 'mancuernas', 1, 'h', 'kg', 'Subí hasta la altura del hombro, sin envión.'),
  lateral('laterales-polea', 'Elevaciones laterales en polea', 'polea', 1, 'h', 'kg', 'Un brazo por vez, sin envión.'),
  posterior('face-pull', 'Tirón a la cara en polea', 'polea', 1, '', 'kg', 'Tirá la soga hacia la frente y abrí los codos.'),
  posterior('pajaros', 'Pájaros con mancuernas', 'mancuernas', 1, 'l', 'kg', 'Inclinado, abrí los brazos y juntá los omóplatos.'),
  posterior('angeles-pared', 'Ángeles en la pared', 'corporal', 1, '', 'reps', 'Espalda contra la pared, subí y bajá los brazos sin despegarlos.'),

  tironH('remo-barra', 'Remo con barra', 'barra', 2, 'l', 'kg', 'Torso inclinado y quieto, barra hacia el ombligo.'),
  tironH('remo-polea', 'Remo sentado en polea', 'polea', 1, '', 'kg', 'Pecho arriba, llevá los codos hacia atrás.'),
  tironH('remo-mancuerna', 'Remo con mancuerna a una mano', 'mancuernas', 1, '', 'kg', 'Apoyá la otra mano. Hacé las repeticiones con cada brazo.'),
  tironH('remo-mochila', 'Remo con mochila cargada', 'corporal', 1, '', 'reps', 'Apoyá una mano en una silla y tirá la mochila hacia la cadera. Cada brazo.'),
  tironH('superman', 'Superman con tirón', 'corporal', 1, 'l', 'reps', 'Boca abajo, levantá el pecho y llevá los codos hacia las costillas.'),

  tironV('dominadas', 'Dominadas', 'maquina', 3, 'h', 'reps', 'Empezá con los hombros activos, sin balancearte.'),
  tironV('jalon', 'Jalón al pecho', 'polea', 1, 'h', 'kg', 'Llevá la barra a la clavícula, sin tirarte hacia atrás.'),
  tironV('jalon-neutro', 'Jalón con agarre cerrado', 'polea', 1, '', 'kg', 'Palmas enfrentadas, codos hacia las costillas.'),
  tironV('pullover-mancuerna', 'Pullover con mancuerna', 'mancuernas', 1, 'h', 'kg', 'Acostado, bajá el peso detrás de la cabeza con control.'),

  biceps('curl-mancuernas', 'Curl con mancuernas', 'mancuernas', 1, '', 'kg', 'Codos quietos al costado del cuerpo.'),
  biceps('curl-martillo', 'Curl martillo', 'mancuernas', 1, '', 'kg', 'Palmas enfrentadas durante todo el recorrido.'),
  biceps('curl-barra', 'Curl con barra', 'barra', 2, 'm', 'kg', 'Sin balancear la espalda.'),
  biceps('curl-mochila', 'Curl con mochila', 'corporal', 1, '', 'reps', 'Agarrá la mochila de la manija y subí con control.'),
  triceps('triceps-polea', 'Extensión de tríceps en polea', 'polea', 1, '', 'kg', 'Codos pegados al cuerpo, estirá del todo.'),
  triceps('triceps-mancuerna', 'Extensión de tríceps con mancuerna', 'mancuernas', 1, 'h', 'kg', 'Sobre la cabeza, codos apuntando al frente.'),
  triceps('triceps-acostado', 'Extensión de tríceps acostado', 'mancuernas', 1, '', 'kg', 'Acostado, bajá las mancuernas al lado de las orejas.'),
  triceps('flexiones-cerradas', 'Flexiones con manos juntas', 'corporal', 1, 'hm', 'reps', 'Apoyá las rodillas si hace falta.'),

  core('plancha', 'Plancha con antebrazos', 'corporal', 1, 'h', 'seg', 'Cuerpo recto, apretá abdomen y glúteos.'),
  core('bicho-muerto', 'Bicho muerto', 'corporal', 1, '', 'reps', 'Espalda baja pegada al piso, estirá brazo y pierna opuestos.'),
  core('crunch-polea', 'Abdominales en polea', 'polea', 1, 'l', 'kg', 'Enrollá la espalda, no tires con los brazos.'),
  core('plancha-lateral', 'Plancha lateral', 'corporal', 1, 'h', 'seg', 'Cadera alta. Aguantá de cada lado.'),
  core('crunch-corto', 'Abdominales cortos', 'corporal', 1, 'l', 'reps', 'Despegá solo los omóplatos y bajá lento.'),
  core('talones', 'Toques de talón', 'corporal', 1, '', 'reps', 'Boca arriba, rodillas a 90 grados, bajá un talón por vez.'),
  core('abdomen-isometrico', 'Vacío abdominal en el piso', 'corporal', 1, '', 'seg', 'Boca arriba, apretá el abdomen y seguí respirando.'),
];

export const POR_ID = Object.fromEntries(EJERCICIOS.map(e => [e.id, e]));

export const MUSCULOS = { piernas: 'Piernas', gluteos: 'Glúteos', pecho: 'Pecho', espalda: 'Espalda', hombros: 'Hombros', brazos: 'Brazos', abdomen: 'Abdomen' };
export const EQUIPOS = { barra: 'Barra', mancuernas: 'Mancuernas', maquina: 'Máquina', polea: 'Polea', corporal: 'Sin equipo' };
