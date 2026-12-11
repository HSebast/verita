// Rutina de Verita. Para cambiar la rutina se edita este archivo.
// equipo: define cómo se muestra el peso y de a cuánto se sube.
const EQUIPOS = {
  barra:    { paso: 2.5, cero: "Barra sola",   fmt: (p) => `Barra + ${kg(p)}` },
  maquina:  { paso: 5,   cero: "Solo máquina", fmt: (p) => `+ ${kg(p)}` },
  placa:    { paso: 2.5, cero: "Sin placas",   fmt: (p) => kg(p) },
  corporal: { paso: 2.5, cero: "Sin peso",     fmt: (p) => `+ ${kg(p)}` },
  mancuerna:{ paso: 1,   cero: "Sin peso",     fmt: (p) => kg(p) },
};

function kg(p) {
  return `${String(p).replace(".", ",")} kg`;
}

// Ejercicios del gimnasio. img = carpeta en /ejercicios (Free Exercise DB, dominio público).
const GIMNASIO = {
  banca: {
    nombre: "Press banca plano con barra", img: "Barbell_Bench_Press_-_Medium_Grip",
    series: 3, rango: [8, 10], equipo: "barra", pesoInicial: 0,
    reemplazo: "Press de pecho en máquina",
    claves: ["Omóplatos juntos y pecho alto todo el tiempo", "Bajá en 2 segundos hasta rozar el pecho", "Pies firmes en el piso"],
  },
  remoPolea: {
    nombre: "Remo sentado en polea", img: "Seated_Cable_Rows",
    series: 3, rango: [10, 12], equipo: "placa", pesoInicial: 15,
    reemplazo: "Remo en máquina con apoyo de pecho",
    claves: ["Espalda recta, sin balancearte", "Llevá los codos atrás y juntá los omóplatos", "Volvé despacio estirando los brazos"],
  },
  prensa: {
    nombre: "Prensa 45°", img: "Leg_Press",
    series: 3, rango: [10, 12], equipo: "maquina", pesoInicial: 0,
    reemplazo: "Sentadilla goblet con mancuerna",
    claves: ["Espalda y cola apoyadas todo el recorrido", "Bajá hasta que las rodillas formen 90°", "No trabes las rodillas arriba"],
  },
  jalon: {
    nombre: "Jalón al pecho", img: "Wide-Grip_Lat_Pulldown",
    series: 3, rango: [10, 12], equipo: "placa", pesoInicial: 15,
    reemplazo: "Jalón con agarre neutro",
    claves: ["Pecho alto, apenas inclinado hacia atrás", "Bajá la barra hasta arriba del pecho, codos hacia abajo", "Subí controlando"],
  },
  aperturas: {
    nombre: "Aperturas en polea", img: "Cable_Crossover",
    series: 3, rango: [10, 12], equipo: "placa", pesoInicial: null,
    reemplazo: "Máquina de aperturas",
    claves: ["Codos apenas flexionados y fijos", "Abrí hasta sentir el pecho estirado, sin dolor en el hombro", "Hombros atrás: no se van adelante al cerrar"],
  },
  facePull: {
    nombre: "Face pull en polea", img: "Face_Pull",
    series: 3, rango: [12, 15], equipo: "placa", pesoInicial: null,
    reemplazo: "Vuelos posteriores en máquina",
    claves: ["Polea a la altura de la cara, soga con las dos manos", "Tirá hacia la frente abriendo las manos a los costados", "Terminá con codos altos y omóplatos juntos"],
  },
  femoral: {
    nombre: "Curl femoral acostado", img: "Lying_Leg_Curls",
    series: 3, rango: [10, 12], equipo: "placa", pesoInicial: 15,
    reemplazo: "Curl femoral sentado",
    claves: ["Cadera pegada al banco", "Llevá los talones hacia la cola sin levantar la cadera", "Bajá en 2 segundos"],
  },
  triceps: {
    nombre: "Tríceps en polea", img: "Triceps_Pushdown",
    series: 3, rango: [10, 12], equipo: "placa", pesoInicial: 15,
    reemplazo: "Tríceps con mancuerna sobre la cabeza",
    claves: ["Codos pegados al cuerpo y quietos", "Estirá los brazos del todo abajo", "Subí solo hasta que el antebrazo quede horizontal"],
  },
  inclinado: {
    nombre: "Press inclinado con barra", img: "Barbell_Incline_Bench_Press_-_Medium_Grip",
    series: 3, rango: [8, 10], equipo: "barra", pesoInicial: 0,
    reemplazo: "Máquina de press inclinado",
    claves: ["Omóplatos juntos y pecho alto", "Bajá hacia la parte alta del pecho", "Codos un poco por debajo de los hombros"],
  },
  remoPecho: {
    nombre: "Remo con apoyo de pecho", img: "Lying_T-Bar_Row",
    series: 3, rango: [10, 12], equipo: "placa", pesoInicial: null,
    reemplazo: "Remo sentado en polea",
    claves: ["Pecho apoyado todo el tiempo", "Tirá con los codos hacia atrás y juntá los omóplatos", "No despegues el pecho para ayudarte"],
  },
  hiper: {
    nombre: "Hiperextensiones a 45°", img: "Hyperextensions_Back_Extensions",
    series: 3, rango: [10, 12], equipo: "corporal", pesoInicial: 0,
    reemplazo: "Puente de glúteos en el piso",
    claves: ["Cadera apoyada justo debajo del borde", "Subí hasta quedar en línea recta, sin arquear de más", "Apretá la cola arriba"],
  },
  hombros: {
    nombre: "Press de hombros en máquina", img: "Machine_Shoulder_Military_Press",
    series: 3, rango: [8, 10], equipo: "placa", pesoInicial: null,
    reemplazo: "Press sentado con respaldo y mancuernas",
    claves: ["Espalda bien apoyada en el respaldo", "Empujá hacia arriba sin arquear la zona lumbar", "Bajá hasta la altura de las orejas"],
  },
  vuelosPost: {
    nombre: "Vuelos posteriores en máquina", img: "Reverse_Machine_Flyes",
    series: 3, rango: [12, 15], equipo: "placa", pesoInicial: null,
    reemplazo: "Face pull en polea",
    claves: ["Pecho contra el respaldo", "Abrí con los brazos casi estirados, a la altura de los hombros", "Pensá en juntar los omóplatos"],
  },
  jalonNeutro: {
    nombre: "Jalón con agarre neutro", img: "V-Bar_Pulldown",
    series: 3, rango: [10, 12], equipo: "placa", pesoInicial: 15,
    reemplazo: "Jalón al pecho común",
    claves: ["Palmas enfrentadas", "Bajá el agarre hasta el pecho, codos pegados al cuerpo", "Pecho alto, sin tirarte hacia atrás"],
  },
  pallof: {
    nombre: "Pallof press en polea", img: "Pallof_Press", porLado: true,
    series: 3, rango: [10, 12], equipo: "placa", pesoInicial: null,
    reemplazo: "Plancha lateral en colchoneta",
    claves: ["De costado a la polea, a la altura del pecho", "Empujá las manos al frente y aguantá 2 s sin girar el torso", "Abdomen y glúteos firmes"],
  },
};

const DIAS = {
  A: {
    titulo: "Día A", subtitulo: "Pecho y espalda",
    calor: "6 min de cinta caminando (4 a 6 km/h) y 1 serie liviana del primer ejercicio.",
    pares: [["banca", "remoPolea"], ["prensa", "jalon"], ["aperturas", "facePull"], ["femoral", "triceps"]],
    cierre: "8 a 10 min de bici, a un ritmo en el que puedas hablar pero no cantar.",
  },
  B: {
    titulo: "Día B", subtitulo: "Postura y piernas",
    calor: "6 min de cinta caminando (4 a 6 km/h) y 1 serie liviana del primer ejercicio.",
    pares: [["inclinado", "remoPecho"], ["prensa", "hiper"], ["hombros", "vuelosPost"], ["jalonNeutro", "pallof"]],
    cierre: "8 a 10 min de bici, a un ritmo en el que puedas hablar pero no cantar.",
  },
};

// Sesión de casa (25 min). Pesos fijos: se progresa por etapas.
const ETAPAS_PESO = ["Sumá repeticiones", "Bajá en 3 segundos", "Pausa de 2 s abajo"];
const ETAPAS_BANDA = ["Sumá repeticiones", "Agarrá la banda más corta", "Pasá a la banda verde"];

const CASA_EJ = {
  flexiones: {
    nombre: "Flexiones inclinadas", img: "Incline_Push-Up", equipo: "Manos en el borde de la cama o una mesa firme",
    series: 2, rango: [8, 15], etapas: ["Sumá repeticiones", "Bajá en 3 segundos", "Apoyá las manos más abajo"],
    claves: ["Manos un poco más abiertas que los hombros, sobre la cama o una mesa firme", "Apretá cola y abdomen: el cuerpo es una tabla de la cabeza a los talones", "Si la zona lumbar se hunde, apoyá las manos más alto", "Bajá el pecho hasta casi tocar el borde y empujá fuerte"],
  },
  remoUnBrazo: {
    nombre: "Remo a un brazo", img: "One-Arm_Dumbbell_Row", equipo: "Disco de 5 kg, mano y rodilla apoyadas en una silla", porLado: true,
    series: 3, rango: [10, 15], etapas: ETAPAS_PESO,
    claves: ["Espalda plana, paralela al piso, apoyada en la silla", "Llevá el codo hacia atrás y arriba, pegado al cuerpo", "Al final apretá el omóplato hacia la columna y bajá lento"],
  },
  pressHombros: {
    nombre: "Press de hombros sentado", img: "Seated_Dumbbell_Press", equipo: "Discos de 2,5 kg, sentado en una silla con respaldo",
    series: 3, rango: [8, 12], etapas: ETAPAS_PESO,
    claves: ["Espalda apoyada en el respaldo, abdomen firme", "Empujá hacia arriba sin arquear la zona lumbar", "Bajá hasta la altura de las orejas"],
  },
  aperturasPiso: {
    nombre: "Aperturas en el piso", img: "Dumbbell_Flyes", equipo: "Mancuernas de 2 kg, en la colchoneta",
    series: 2, rango: [12, 20], etapas: ETAPAS_PESO,
    claves: ["Acostado boca arriba, brazos arriba con los codos apenas flexionados", "Abrí los brazos despacio hasta que los codos rocen el piso", "Cerrá apretando el pecho, como abrazando un árbol"],
  },
  goblet: {
    nombre: "Sentadilla goblet", img: "Goblet_Squat", equipo: "Disco de 5 kg al pecho",
    series: 3, rango: [12, 20], etapas: ETAPAS_PESO,
    claves: ["Disco pegado al pecho, codos adentro", "Bajá con la espalda recta hasta donde puedas sin redondearla", "Subí empujando con los talones"],
  },
  remoBanda: {
    nombre: "Remo con banda", img: "Seated_Cable_Rows", equipo: "Banda verde",
    series: 3, rango: [12, 20], etapas: ["Sumá repeticiones", "Acortá la banda", "Pausa de 2 s con los omóplatos juntos"],
    claves: ["Sentado en la colchoneta, piernas estiradas y la banda pasada por los pies", "Llevá los codos atrás, pegados al cuerpo", "Juntá los omóplatos al final y volvé lento"],
  },
  puente: {
    nombre: "Puente de glúteos", img: "Barbell_Glute_Bridge", equipo: "Disco de 5 kg sobre la cadera",
    series: 3, rango: [15, 20], etapas: ETAPAS_PESO,
    claves: ["Boca arriba, rodillas flexionadas, pies apoyados", "Subí la cadera apretando la cola hasta quedar en línea", "No arquees la zona lumbar"],
  },
  separacion: {
    nombre: "Separación de brazos con banda", img: "Band_Pull_Apart", equipo: "Banda azul",
    series: 2, rango: [15, 20], etapas: ETAPAS_BANDA,
    claves: ["Parado, brazos estirados al frente a la altura del pecho", "Abrí la banda hasta tocar el pecho, juntando los omóplatos", "Volvé despacio, sin subir los hombros"],
  },
  curl: {
    nombre: "Curl de bíceps alternado", img: "Dumbbell_Alternate_Bicep_Curl", equipo: "Discos de 2,5 kg",
    series: 3, rango: [10, 15], etapas: ETAPAS_PESO,
    claves: ["Codos quietos al costado del cuerpo", "Subí sin balancear el torso", "Bajá en 2 a 3 segundos"],
  },
  laterales: {
    nombre: "Vuelos laterales", img: "Side_Lateral_Raise", equipo: "Mancuernas de 2 kg",
    series: 3, rango: [12, 20], etapas: ETAPAS_PESO,
    claves: ["Brazos casi estirados, subí hasta la altura de los hombros", "Llevá los codos, no las manos", "Hombros abajo, lejos de las orejas"],
  },
  plancha: {
    nombre: "Plancha frontal", img: "Plank", equipo: "Colchoneta", segundos: true,
    series: 2, rango: [20, 60], etapas: ["Sumá segundos"],
    claves: ["Codos debajo de los hombros", "Cuerpo en línea: la cola ni arriba ni abajo", "Apretá abdomen y glúteos"],
  },
  deadBug: {
    nombre: "Dead bug", img: "Dead_Bug", equipo: "Colchoneta", porLado: true,
    series: 2, rango: [6, 10], etapas: ["Sumá repeticiones", "Más lento: 3 s por estirada"],
    claves: ["Zona lumbar pegada al piso todo el tiempo", "Estirá brazo y pierna contrarios, despacio", "Soltá el aire al estirar"],
  },
  planchaLateral: {
    nombre: "Plancha lateral", img: "Side_Bridge", equipo: "Colchoneta", segundos: true, porLado: true,
    series: 2, rango: [20, 45], etapas: ["Sumá segundos"],
    claves: ["Codo debajo del hombro", "Cadera alta, cuerpo en línea", "No dejes caer la cadera"],
  },
  facePullBanda: {
    nombre: "Face pull con banda", img: "Face_Pull", equipo: "Banda azul atada al picaporte",
    series: 2, rango: [15, 20], etapas: ETAPAS_BANDA,
    claves: ["Banda a la altura de la cara, en una puerta cerrada que abra hacia el otro lado", "Tirá hacia la frente abriendo las manos", "Codos altos y omóplatos juntos al final"],
  },
};

// Dos rutinas de casa: la corta es un extra liviano; la completa reemplaza un día de gimnasio.
const CASAS = {
  corta: {
    version: 2, nombre: "Corta", subtitulo: "15 min", descripcion: "un extra liviano, en días sin gimnasio",
    calor: "1 min de marcha en el lugar con rodillas arriba, 10 círculos de brazos para cada lado y 10 aperturas de brazos como abrazándote.",
    minCalor: 2, seriesPorDefecto: 2, series: {},
    pares: [["flexiones", "deadBug"], ["aperturasPiso", "separacion"], ["plancha", "planchaLateral"]],
    descanso: 45,
  },
  completa: {
    version: 1, nombre: "Completa", subtitulo: "45 min", descripcion: "para cuando no podés ir al gimnasio",
    calor: "2 min de marcha en el lugar con rodillas arriba, 10 círculos de brazos para cada lado, 10 sentadillas sin peso, 10 aperturas de brazos y 1 serie liviana de flexiones.",
    minCalor: 4, seriesPorDefecto: 3, series: { plancha: 2, planchaLateral: 2 },
    pares: [
      ["flexiones", "remoUnBrazo"],
      ["goblet", "remoBanda"],
      ["aperturasPiso", "separacion"],
      ["pressHombros", "facePullBanda"],
      ["puente", "deadBug"],
      ["plancha", "planchaLateral"],
    ],
    descanso: 60,
  },
};
