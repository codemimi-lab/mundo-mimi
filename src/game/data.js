// ============================================================
// DATOS DEL JUEGO — edita aquí nombres, edificios, NPC, etc.
// ============================================================

// Estado global simple: guarda lo que el jugador elige (nombre, color, ciudad)
export const GameState = {
  playerName: '',
  playerColor: 0x4fc3f7,
  playerGender: 'chica',
  playerOutfit: 'vestido',
  peinadoIdx: 1,
  iPeloColor: 0,
  playerFace: 0,
  cityIndex: 0,
  returnPos: null, // dónde reaparecer al salir de un edificio
  // estado de vida (sistema 3D)
  coins: 100,
  cooked: null,   // plato preparado en la cocina
  limpio: true,   // se ensucia al nadar/trabajar
};

// Las tres ciudades: mismo diseño base; cada una tiene un rasgo único.
// Ciudad 2: parque · Ciudad 3: estatua del arquero (arco y flecha).
// (Renombra cuando quieras: cambia "name" aquí.)
export const CITIES = [
  { name: 'Ciudad 1', park: false, statue: false },
  { name: 'Ciudad 2', park: true, statue: false },
  { name: 'Ciudad 3', park: false, statue: true },
];

// Las ocho hermanas huéspedes del hotel "La Estrella"
export const HERMANAS = [
  { name: 'Zamira',   line: '¡Hola! Soy Zamira, la mayor. Todas nosotras vivimos aquí.' },
  { name: 'Alomino',  line: 'Soy Alomino. El hotel "La Estrella" es nuestro hogar ahora.' },
  { name: 'Rodolfo',  line: 'Rodolfo, encantada. ¿Eres el/a nuevo/a vecino/a de la mansión?' },
  { name: 'Razamia',  line: '¡Razamia! Si necesitas algo, pide un favor a cualquiera de las ocho.' },
  { name: 'Crosomio', line: 'Yo soy Crosomio. De noche escuchamos la tormenta desde aquí...' },
  { name: 'Oracia',   line: 'Oracia. Ven a visitarnos, siempre hay sitio en "La Estrella".' },
  { name: 'Hotaru',   line: '¡Hotaru! Me gusta ver el atardecer desde la azotea del hotel.' },
  { name: 'Hikuari',  line: 'Soy Hikuari, la más pequeña. ¡Juguemos cuando quieras!' },
];

// Los 4 edificios especiales de la ciudad (Ciudad 1 y sus gemelas 2 y 3)
export const BUILDINGS = [
  {
    key: 'hotel',
    name: 'La Estrella',
    kind: 'Hotel · 2 pisos',
    x: 160, y: 150, w: 340, h: 250,
    wall: 0xd98ca6, roof: 0x8e4a63, floors: 2,
    info: 'Hotel "La Estrella" — 2 pisos. huéspedes: ' + HERMANAS.map(h => h.name).join(', ') +
          '. Las ocho son hermanas. (Fase 2: podrás entrar y hablar con ellas dentro.)',
  },
  {
    key: 'dulceria',
    name: 'Tienda de Dulces',
    kind: 'Tienda · 3 pisos',
    x: 640, y: 120, w: 270, h: 280,
    wall: 0xffc9e3, roof: 0xd1567f, floors: 3,
    info: 'Tienda de dulces de 3 pisos: caramelos, chocolates y golosinas de todo tipo. La más alta de la ciudad. (Fase 2: interior con estantes y mostrador.)',
  },
  {
    key: 'farmacia',
    name: 'Farmacia de Otro Mundo',
    kind: 'Farmacia mágica',
    x: 1060, y: 150, w: 300, h: 250,
    wall: 0x9ad1c8, roof: 0x2f6d63, floors: 2,
    info: 'Farmacia de Otro Mundo — inspirada en la de "Parallel World Pharmacy": pociones, hierbas imposibles y medicinas de otro mundo. (Fase 2: catálogo de pociones.)',
  },
  {
    key: 'gimnasio',
    name: 'Gimnasio',
    kind: 'Gimnasio · 2 pisos',
    x: 1520, y: 160, w: 300, h: 240,
    wall: 0xb0b7c4, roof: 0x5b6472, floors: 2,
    info: 'Gimnasio de 2 pisos: pesas, ring y clases. (Fase 3: minijuego de entrenamiento para subir fuerza.)',
  },
];

// Las 12 casas (incluida la mansión del jugador, que es la del medio).
// Se generan en fila automáticamente; la mansión es la posición 6 de 12.
export const HOUSE_COUNT = 12;
export const MANSION_INDEX = 5; // 0-based => la 6ª, "la del medio"

export const MANSION_INFO =
  '¡Tu nueva mansión! De madera, con jacuzzi, piscina con cascada, 3 habitaciones ' +
  'con baño y vestidor, sala de juegos, 2 cocinas, 3 comedores, 4 salas de estar ' +
  'y 4 pisos para invitados. (Fase 3: podrás entrar y recorrer cada piso.)';

// ============================================================
// SISTEMA DE VIDA: tiempo, trabajo, cocina, ropa
// ============================================================
export const JUEGO = {
  dias: ['Lunes', 'Martes', 'Miércoles', 'Jueves', 'Viernes', 'Sábado', 'Domingo'],
  diasTrabajo: [0, 4],           // lunes y viernes
  negocio: 'Dulcería La Estrella',
  turno: [9, 17],                // horario laboral (hora de inicio y fin)
  diaSegundos: 900,              // 15 minutos reales = 1 día completo
  suenoSegundos: 20,             // acostarse = pasan 20 s y amanece
  horaInicio: 7,                 // el día arranca a las 7:00
  sueldo: 50,                    // monedas por turno
  comidaSegundos: 4,             // cocinar
  trabajoSegundos: 20,           // duración del turno
};

export const PLATOS = ['sopa de estrellas', 'tortilla de patatas', 'arroz con leche', 'pasta del mar', 'flan de caramelo'];
export const ROPA_NOMBRES = { 0: 'vestido', 1: 'camiseta', 2: 'chaqueta', 3: 'traje de baño' };

// Vecinos paseables con los que hablar por la ciudad (los que NO tienen
// "inside" pasean por la calle; los que sí, viven/trabajan dentro del edificio)
export const VECINOS = [
  { name: 'Doña Petra',  x: 700,  y: 620,  outfit: 'vestido',    hair: 3, face: 0, color: 0xf06292,
    line: '¡Bienvenido/a a la vecindad! Soy Petra, llevo aquí toda la vida. Si necesitas algo, llama a mi puerta.' },
  { name: 'Don Emilio',  x: 1180, y: 620,  outfit: 'camiseta',   hair: 0, face: 1, color: 0x66bb6a,
    line: 'Emilio, el jardinero. Esa mansión del medio estaba vacía... qué alegría tener vecinos nuevos.' },
  { name: 'Nuria',       inside: 'gimnasio', outfit: 'camiseta', hair: 7, face: 2, color: 0xffb74d,
    line: '¡Hola! Soy Nuria, entreno aquí casi todos los días. Deberías apuntarte, ¡te va a encantar!' },
  { name: 'Leo',         x: 400,  y: 470,  outfit: 'camiseta',   hair: 4, face: 3, color: 0x4fc3f7,
    line: 'Leo, un placer. Las hermanas del hotel me regalan dulces de vez en cuando. ¡Cuidado, la tienda de dulces engancha!' },
  { name: 'Marisol',     inside: 'farmacia', outfit: 'vestido',  hair: 2, face: 0, color: 0xab47bc,
    line: 'Soy Marisol, farmacéutica de Otro Mundo. Si te mareas, pásate: tengo justo lo que necesitas.' },
  { name: 'Toni',        x: 950,  y: 1150, outfit: 'chaqueta',   hair: 0, face: 2, color: 0x26c6da,
    line: 'Toni, el repartidor. Conozco cada calle de esta ciudad. Si te pierdes, pregunta, que aquí somos buena gente.' },
];

// NPC que atiende la tienda de dulces (está dentro)
export const DULCERA = { name: 'Vera', inside: 'dulceria', outfit: 'vestido', hair: 2, face: 0, color: 0xff8a65,
  line: '¡Vera, de la dulcería! Sube al mostrador si quieres probar nubes de azúcar recién hechas.' };

// Respuestas de los aldeanos al chatear (pulsa T). Claves en minúscula sin tildes.
export const RESPUESTAS = [
  { k: ['hola', 'buenas', 'hey', 'saludos'], r: '¡Hola, {nombre}! Qué gusto verte por el barrio.' },
  { k: ['adios', 'chao', 'hasta luego', 'nos vemos'], r: '¡Hasta pronto, {nombre}! Cuídate mucho.' },
  { k: ['como estas', 'que tal', 'como te va'], r: 'Muy bien, gracias por preguntar. El tiempo hoy acompaña.' },
  { k: ['nombre', 'quien eres', 'como te llamas'], r: 'Me llamo {aldeano}, un placer. ¿Y tú eres el nuevo vecino de la mansión, verdad?' },
  { k: ['trabajo', 'turno', 'dulceria', 'negocio'], r: 'El negocio está en la avenida. ¡Que no se te olvide el lunes y el viernes!' },
  { k: ['piscina', 'bano', 'nadar', 'pocina'], r: '¡Cuidado con el agua fría! Y no olvides tu traje de baño, si no no te dejan pasar.' },
  { k: ['casa', 'mansión', 'mansion', 'hogar'], r: 'Tu mansión es la envidia del barrio. Con ese patio con cascada, yo no saldría de casa.' },
  { k: ['gracias'], r: '¡A ti, {nombre}! Para lo que necesites, aquí estoy.' },
  { k: ['tormenta'], r: 'Aún recuerdo aquel ruido… Menos mal que estás a salvo y con casa nueva.' },
  { k: ['hotel', 'hermanas', 'zamira', 'hikuari', 'hotaru'], r: 'Las ocho hermanas de La Estrella son un cielo. Pregunta por ellas, te caerán bien.' },
  { k: ['farmacia', 'pocion', 'medicina'], r: 'Si te sientas mal, a la Farmacia de Otro Mundo. Marisol sabe de todo.' },
  { k: ['dia', 'noche', 'hora', 'duerme', 'dormir'], r: 'Dicen que quien se acuesta a la hora buena, sueña con estrellas de La Estrella.' },
  { k: ['moneda', 'dinero', 'coins', 'comprar'], r: 'Trabajando en la dulcería los días de turno ganas monedas. ¡Y gástalas en caramelos!' },
];
export const RESPUESTAS_FALLBACK = [
  'Ja, ja, interesante… Cuéntame más otro día, {nombre}.',
  '¿Sabes? Este barrio esconde todavía muchos secretos.',
  'Tienes razón, {nombre}. ¡Bueno, a caminar!',
  'Pasa cuando quieras por mi patio, siempre hay merienda.',
  '¡Cuenta, cuenta! ¿Y eso cuándo pasó?',
];

// Frases de saludo cuando vuelves a hablar con un vecino (rotan)
export const SALUDOS_VECINO = [
  '¡Qué gusto verte de nuevo, vecino/a!',
  '¿Todo bien por la mansión? Aquí estoy si necesitas algo.',
  'Bonito día para pasear por la ciudad, ¿verdad?',
  'Poco a poco te irás acostumbrando a tu nuevo hogar.',
];

// Residentes de las 11 casas de vecinos (cada casa se puede visitar)
export const CASAS = [
  { name: 'Ana Ríos',     line: '¡Hola! Soy Ana, vivo aquí desde siempre. Mi abuela plantó el nogal del patio.', color: 0xf06292, hair: 5 },
  { name: 'Beto Fuentes', line: 'Beto. Trabajo de noche, así que perdona el silencio de la casa.', color: 0x66bb6a, hair: 6 },
  { name: 'Carmen La Vega', line: 'Soy Carmen. Hago el mejor chocolate caliente de la ciudad, ¿sabías?', color: 0xffb74d, hair: 3 },
  { name: 'Diego Marín',  line: '¡Diego! Entreno con Nuria en el gimnasio. Pásate algún día.', color: 0x42a5f5, hair: 7 },
  { name: 'Elena Vida',   line: 'Elena. Cuido abejas en mi patio: por eso la farmacia nunca se queda sin miel.', color: 0xba68c8, hair: 0 },
  { name: 'Felipe Sol',   line: 'Felipe, el del segundo de la esquina. Cocino para 40 personas… en mi imaginación.', color: 0x26c6da, hair: 4 },
  { name: 'Gabriela Luz', line: '¡Gabriela! Dibujo el paisaje desde mi buhardilla. Tu mansión sale preciosa.', color: 0xef5350, hair: 2 },
  { name: 'Hugo Mar',     line: 'Hugo. Reparto periódicos con Toni cada mañana. ¡Llego tarde y temprano!', color: 0x8d6e63, hair: 6 },
  { name: 'Isa Cumbre',   line: 'Soy Isa. Guardo secretos de este barrio… el primero: el hotel fue una antigua estrella de circo.', color: 0xffee58, hair: 0 },
  { name: 'Julia Marín',  line: 'Julia. Mis plantas hablan, pero solo me escuchan a mí.', color: 0xa5d6a7, hair: 5 },
  { name: 'Kiko Río',     line: '¡Kiko! Si alguna vez necesitas un susto, llámame: colecciono historias del Gran Arquero.', color: 0x90caf9, hair: 7 },
];
