import { Beach, BeachSample, ContentLang, WaterQuality } from '../models/beach';

/**
 * Dataset de demostración.
 *
 * Los nombres y coordenadas son reales; la calidad del agua, los servicios y
 * las fechas son datos de ejemplo hasta conectar el importador de datos abiertos.
 */
export const BEACHES: Beach[] = [
  {
    id: 'es-trenc',
    name: 'Es Trenc',
    municipality: 'Campos',
    island: 'mallorca',
    lon: 2.9828,
    lat: 39.3406,
    quality: 'excelente',
    blueFlag: true,
    services: ['Socorrista', 'Aseos', 'Duchas', 'Aparcamiento'],
    description:
      'Arena blanca y aguas turquesas. Uno de los arenales más largos y conocidos de Mallorca, con zonas nudistas y dunas protegidas.',
    lastSample: '2026-09-14',
    samples: [
      { date: '2026-05-18', quality: 'buena' },
      { date: '2026-06-15', quality: 'excelente' },
      { date: '2026-07-20', quality: 'excelente' },
      { date: '2026-08-17', quality: 'buena' },
      { date: '2026-09-14', quality: 'excelente' },
    ],
  },
  {
    id: 'cala-mondrago',
    name: 'Cala Mondragó',
    municipality: 'Santanyí',
    island: 'mallorca',
    lon: 3.1845,
    lat: 39.3516,
    quality: 'excelente',
    blueFlag: true,
    services: ['Socorrista', 'Aseos', 'Duchas', 'Acceso adaptado'],
    description:
      'Cala resguardada dentro del Parc Natural de Mondragó, ideal para familias y para combinar con rutas de senderismo.',
    lastSample: '2026-09-12',
  },
  {
    id: 'cala-millor',
    name: 'Cala Millor',
    municipality: 'Sant Llorenç des Cardassar',
    island: 'mallorca',
    lon: 3.3834,
    lat: 39.6011,
    quality: 'buena',
    blueFlag: true,
    services: ['Socorrista', 'Aseos', 'Duchas', 'Acceso adaptado', 'Chiringuito'],
    description:
      'Playa urbana de arena fina con paseo marítimo, alquiler de hamacas y una amplia oferta de restauración.',
    lastSample: '2026-09-10',
  },
  {
    id: 'platja-de-palma',
    name: 'Platja de Palma',
    municipality: 'Palma',
    island: 'mallorca',
    lon: 2.752,
    lat: 39.512,
    quality: 'buena',
    blueFlag: true,
    services: ['Socorrista', 'Aseos', 'Duchas', 'Acceso adaptado', 'Chiringuito', 'Aparcamiento'],
    description:
      'Gran arenal urbano a pocos minutos del centro de Palma, con servicios completos y conexión directa en transporte público.',
    lastSample: '2026-09-15',
  },
  {
    id: 'port-de-soller',
    name: 'Port de Sóller',
    municipality: 'Sóller',
    island: 'mallorca',
    lon: 2.692,
    lat: 39.796,
    quality: 'suficiente',
    blueFlag: false,
    services: ['Socorrista', 'Aseos', 'Duchas', 'Chiringuito'],
    description:
      'Playa de pueblo con aguas tranquilas, rodeada de montañas y conectada con Palma por el histórico tren de Sóller.',
    lastSample: '2026-09-08',
  },
  {
    id: 'cala-varques',
    name: 'Cala Varques',
    municipality: 'Manacor',
    island: 'mallorca',
    lon: 3.283,
    lat: 39.497,
    quality: 'excelente',
    blueFlag: false,
    services: [],
    description:
      'Cala virgen de acceso a pie, muy apreciada por quienes buscan naturaleza y pocos servicios. Lleva agua y calzado cómodo.',
    lastSample: '2026-09-05',
  },
  {
    id: 'sa-calobra',
    name: 'Sa Calobra',
    municipality: 'Escorca',
    island: 'mallorca',
    lon: 2.8,
    lat: 39.851,
    quality: 'excelente',
    blueFlag: false,
    services: ['Aseos', 'Chiringuito'],
    description:
      'Desembocadura del Torrent de Pareis entre acantilados. Paisaje espectacular y acceso por carretera de montaña.',
    lastSample: '2026-09-03',
  },
  {
    id: 'cala-deia',
    name: 'Cala Deià',
    municipality: 'Deià',
    island: 'mallorca',
    lon: 2.638,
    lat: 39.76,
    quality: 'buena',
    blueFlag: false,
    services: ['Aseos', 'Chiringuito'],
    description:
      'Pequeña cala de piedra y arena en un pueblo de artistas, con aguas profundas y vistas a la Tramuntana.',
    lastSample: '2026-09-01',
  },
  {
    id: 'cala-macarella',
    name: 'Cala Macarella',
    municipality: 'Ciutadella de Menorca',
    island: 'menorca',
    lon: 3.936,
    lat: 39.936,
    quality: 'excelente',
    blueFlag: false,
    services: ['Socorrista', 'Aseos', 'Chiringuito'],
    description:
      'Una de las calas más fotografiadas de Menorca: agua transparente, arena blanca y pinos hasta la orilla.',
    lastSample: '2026-09-11',
    samples: [
      { date: '2026-06-02', quality: 'excelente' },
      { date: '2026-07-07', quality: 'excelente' },
      { date: '2026-08-04', quality: 'buena' },
      { date: '2026-09-11', quality: 'excelente' },
    ],
  },
  {
    id: 'son-bou',
    name: 'Son Bou',
    municipality: 'Alaior',
    island: 'menorca',
    lon: 4.04,
    lat: 39.9,
    quality: 'buena',
    blueFlag: true,
    services: ['Socorrista', 'Aseos', 'Duchas', 'Acceso adaptado', 'Chiringuito', 'Aparcamiento'],
    description:
      'Playa larga y abierta con todos los servicios, muy cómoda para familias y para largos paseos junto al mar.',
    lastSample: '2026-09-13',
  },
  {
    id: 'cala-en-turqueta',
    name: 'Cala en Turqueta',
    municipality: 'Ciutadella de Menorca',
    island: 'menorca',
    lon: 3.916,
    lat: 39.934,
    quality: 'excelente',
    blueFlag: false,
    services: ['Socorrista', 'Aseos'],
    description:
      'Cala virgen de arena blanca y aguas cristalinas, con acceso restringido en temporada alta para proteger el entorno.',
    lastSample: '2026-09-09',
  },
  {
    id: 'punta-prima',
    name: 'Punta Prima',
    municipality: 'Sant Lluís',
    island: 'menorca',
    lon: 4.283,
    lat: 39.816,
    quality: 'suficiente',
    blueFlag: false,
    services: ['Socorrista', 'Aseos', 'Duchas', 'Chiringuito'],
    description:
      'Playa urbana de arena fina con paseo marítimo y aguas tranquilas, bien conectada con Maó.',
    lastSample: '2026-09-07',
  },
  {
    id: 'cala-comte',
    name: 'Cala Comte',
    municipality: 'Sant Josep de sa Talaia',
    island: 'ibiza',
    lon: 1.223,
    lat: 38.962,
    quality: 'excelente',
    blueFlag: true,
    services: ['Socorrista', 'Aseos', 'Duchas', 'Chiringuito', 'Aparcamiento'],
    description:
      'Sucesión de calas pequeñas con agua turquesa y puestas de sol famosas. Conviene llegar temprano en verano.',
    lastSample: '2026-09-14',
  },
  {
    id: 'cala-dhort',
    name: "Cala d'Hort",
    municipality: 'Sant Josep de sa Talaia',
    island: 'ibiza',
    lon: 1.227,
    lat: 38.885,
    quality: 'buena',
    blueFlag: false,
    services: ['Socorrista', 'Aseos', 'Chiringuito'],
    description:
      'Cala con vistas directas a Es Vedrà, ideal para combinar baño y comida con vistas. El acceso en coche es limitado.',
    lastSample: '2026-09-12',
  },
  {
    id: 'platja-den-bossa',
    name: "Platja d'en Bossa",
    municipality: 'Sant Josep de sa Talaia',
    island: 'ibiza',
    lon: 1.403,
    lat: 38.882,
    quality: 'buena',
    blueFlag: true,
    services: ['Socorrista', 'Aseos', 'Duchas', 'Acceso adaptado', 'Chiringuito', 'Aparcamiento'],
    description:
      'Playa larga y animada junto a Ibiza town, con beach clubs, deportes acuáticos y todos los servicios.',
    lastSample: '2026-09-15',
  },
  {
    id: 'cala-salada',
    name: 'Cala Salada',
    municipality: 'Sant Antoni de Portmany',
    island: 'ibiza',
    lon: 1.297,
    lat: 39.006,
    quality: 'excelente',
    blueFlag: false,
    services: ['Aseos', 'Chiringuito'],
    description:
      'Cala resguardada de arena y roca, con aguas calmas y un acceso corto a pie desde el aparcamiento.',
    lastSample: '2026-09-06',
  },
  {
    id: 'ses-illetes',
    name: 'Ses Illetes',
    municipality: 'Formentera',
    island: 'formentera',
    lon: 1.433,
    lat: 38.874,
    quality: 'excelente',
    blueFlag: true,
    services: ['Socorrista', 'Aseos', 'Duchas', 'Chiringuito', 'Aparcamiento'],
    description:
      'Arena blanca y agua transparente en el extremo norte de Formentera, junto al Parc Natural de ses Salines.',
    lastSample: '2026-09-14',
    samples: [
      { date: '2026-05-30', quality: 'excelente' },
      { date: '2026-07-01', quality: 'buena' },
      { date: '2026-08-12', quality: 'excelente' },
      { date: '2026-09-14', quality: 'excelente' },
    ],
  },
  {
    id: 'cala-saona',
    name: 'Cala Saona',
    municipality: 'Formentera',
    island: 'formentera',
    lon: 1.397,
    lat: 38.696,
    quality: 'excelente',
    blueFlag: false,
    services: ['Socorrista', 'Aseos', 'Chiringuito'],
    description:
      'Cala recogida al oeste de Formentera, famosa por sus puestas de sol y sus aguas poco profundas.',
    lastSample: '2026-09-10',
  },
  {
    id: 'platja-de-migjorn',
    name: 'Platja de Migjorn',
    municipality: 'Formentera',
    island: 'formentera',
    lon: 1.475,
    lat: 38.694,
    quality: 'buena',
    blueFlag: false,
    services: ['Socorrista', 'Aseos', 'Chiringuito'],
    description:
      'Larga sucesión de calas y arena en la costa sur de Formentera, con chiringuitos y zonas más tranquilas.',
    lastSample: '2026-09-08',
  },
];

/**
 * Traducciones del contenido del seed. Los nombres propios no se traducen; las
 * descripciones sí. El muestreo OSM no tiene traducción y usa `description`.
 */
const DESCRIPTION_I18N: Record<string, Partial<Record<ContentLang, string>>> = {
  'es-trenc': {
    en: "White sand and turquoise water. One of Mallorca's longest and best-known beaches, with nudist areas and protected dunes.",
    ca: 'Sorra blanca i aigües turqueses. Un dels arenals més llargs i coneguts de Mallorca, amb zones nudistes i dunes protegides.',
  },
  'cala-mondrago': {
    en: 'Sheltered cove in Mondragó Natural Park, ideal for families and for combining with hiking trails.',
    ca: 'Cala resguardada dins del Parc Natural de Mondragó, ideal per a famílies i per combinar amb rutes de senderisme.',
  },
  'cala-millor': {
    en: 'Urban fine-sand beach with a promenade, sunbed rental and plenty of restaurants.',
    ca: 'Platja urbana de sorra fina amb passeig marítim, lloguer de gandules i una àmplia oferta de restauració.',
  },
  'platja-de-palma': {
    en: 'Large urban beach a few minutes from Palma city centre, with full services and direct public transport.',
    ca: 'Gran arenal urbà a pocs minuts del centre de Palma, amb serveis complets i connexió directa en transport públic.',
  },
  'port-de-soller': {
    en: 'Village beach with calm water, surrounded by mountains and linked to Palma by the historic Sóller train.',
    ca: 'Platja de poble amb aigües tranquil·les, envoltada de muntanyes i connectada amb Palma pel històric tren de Sóller.',
  },
  'cala-varques': {
    en: 'Undeveloped cove reached on foot, popular with nature lovers and with few services. Bring water and comfortable shoes.',
    ca: "Cala verge d'accés a peu, molt apreciada per qui busca natura i pocs serveis. Porta aigua i calçat còmode.",
  },
  'sa-calobra': {
    en: 'Mouth of the Torrent de Pareis between cliffs. Spectacular scenery and access by mountain road.',
    ca: 'Desembocadura del Torrent de Pareis entre penya-segats. Paisatge espectacular i accés per carretera de muntanya.',
  },
  'cala-deia': {
    en: "Small pebble-and-sand cove in an artists' village, with deep water and views of the Tramuntana.",
    ca: "Petita cala de pedra i sorra en un poble d'artistes, amb aigües profundes i vistes a la Tramuntana.",
  },
  'cala-macarella': {
    en: "One of Menorca's most photographed coves: clear water, white sand and pines down to the shore.",
    ca: 'Una de les cales més fotografiades de Menorca: aigua transparent, sorra blanca i pins fins a la vora.',
  },
  'son-bou': {
    en: 'Long, open beach with full services, very comfortable for families and long seaside walks.',
    ca: 'Platja llarga i oberta amb tots els serveis, molt còmoda per a famílies i per a llargs passeigs vora mar.',
  },
  'cala-en-turqueta': {
    en: 'Undeveloped cove with white sand and crystal-clear water; access is restricted in high season to protect the area.',
    ca: "Cala verge de sorra blanca i aigües cristal·lines, amb accés restringit en temporada alta per protegir l'entorn.",
  },
  'punta-prima': {
    en: 'Urban fine-sand beach with a promenade and calm water, well connected to Maó.',
    ca: 'Platja urbana de sorra fina amb passeig marítim i aigües tranquil·les, ben connectada amb Maó.',
  },
  'cala-comte': {
    en: 'A series of small coves with turquoise water and famous sunsets. Arrive early in summer.',
    ca: "Successió de cales petites amb aigua turquesa i postes de sol famoses. Convé arribar d'hora a l'estiu.",
  },
  'cala-dhort': {
    en: 'Cove with direct views of Es Vedrà, ideal for combining a swim with a meal and a view. Car access is limited.',
    ca: "Cala amb vistes directes a Es Vedrà, ideal per combinar bany i menjar amb vistes. L'accés en cotxe és limitat.",
  },
  'platja-den-bossa': {
    en: 'Long, lively beach next to Ibiza Town, with beach clubs, water sports and full services.',
    ca: "Platja llarga i animada al costat d'Eivissa, amb beach clubs, esports aquàtics i tots els serveis.",
  },
  'cala-salada': {
    en: 'Sheltered sand-and-rock cove with calm water and a short walk from the car park.',
    ca: "Cala resguardada de sorra i roca, amb aigües calmes i un accés curt a peu des de l'aparcament.",
  },
  'ses-illetes': {
    en: 'White sand and clear water at the northern tip of Formentera, next to the ses Salines Natural Park.',
    ca: 'Sorra blanca i aigua transparent a l’extrem nord de Formentera, al costat del Parc Natural de ses Salines.',
  },
  'cala-saona': {
    en: 'Secluded cove in western Formentera, famous for its sunsets and shallow water.',
    ca: 'Cala recollida a l’oest de Formentera, famosa per les seves postes de sol i aigües poc profundes.',
  },
  'platja-de-migjorn': {
    en: "Long stretch of coves and sand on Formentera's south coast, with beach bars and quieter areas.",
    ca: 'Llarga successió de cales i sorra a la costa sud de Formentera, amb xiringuitos i zones més tranquil·les.',
  },
};

function shiftDate(date: string, days: number): string {
  const value = new Date(`${date}T00:00:00Z`);
  value.setUTCDate(value.getUTCDate() + days);
  return value.toISOString().slice(0, 10);
}

/**
 * Historial de demostración para las playas que solo tenían `lastSample`.
 * No son analíticas reales: el seed entero está etiquetado como demo.
 * Se generan 5 muestras terminando en `lastSample` para que la ficha tenga
 * una serie y una tendencia que mostrar.
 */
function addDemoHistory(beach: Beach): void {
  if (beach.samples?.length || !beach.lastSample) return;

  const qualities: WaterQuality[] =
    beach.quality === 'sin-datos'
      ? ['sin-datos', 'sin-datos', 'sin-datos', 'sin-datos', 'sin-datos']
      : ['buena', 'buena', 'excelente', 'buena', beach.quality];
  const offsets = [-120, -90, -60, -30, 0];

  beach.samples = offsets.map((offset, index): BeachSample => ({
    date: shiftDate(beach.lastSample!, offset),
    quality: qualities[index] ?? beach.quality,
  }));
}

for (const beach of BEACHES) {
  beach.dataStatus = 'demo';
  addDemoHistory(beach);

  const translations = DESCRIPTION_I18N[beach.id];
  if (translations) {
    beach.descriptionI18n = translations;
  }
}
