
/**
 * FLOWSAFE — Master Data Peta Fiktif
 * Seluruh koordinat menggunakan SVG viewBox 1000 × 640.
 * Peta ini adalah simulasi, bukan representasi wilayah nyata.
 */

export const MAP_WIDTH = 1000;
export const MAP_HEIGHT = 640;

export const RIVER_PATH = [
  { x: 30, y: 320 },
  { x: 170, y: 300 },
  { x: 310, y: 318 },
  { x: 450, y: 330 },
  { x: 590, y: 315 },
  { x: 730, y: 345 },
  { x: 870, y: 332 },
  { x: 970, y: 355 },
];

export const STATION_LOCATIONS = [
  { id: 'S01', code: 'S01', name: 'Stasiun 01 — Hulu', order: 1, x: 85, y: 307 },
  { id: 'S02', code: 'S02', name: 'Stasiun 02 — Hulu Tengah', order: 2, x: 205, y: 305 },
  { id: 'S03', code: 'S03', name: 'Stasiun 03 — Tengah Hulu', order: 3, x: 330, y: 321 },
  { id: 'S04', code: 'S04', name: 'Stasiun 04 — Tengah', order: 4, x: 455, y: 329 },
  { id: 'S05', code: 'S05', name: 'Stasiun 05 — Tengah Hilir', order: 5, x: 590, y: 316 },
  { id: 'S06', code: 'S06', name: 'Stasiun 06 — Hilir Tengah', order: 6, x: 720, y: 343 },
  { id: 'S07', code: 'S07', name: 'Stasiun 07 — Hilir', order: 7, x: 850, y: 334 },
  { id: 'S08', code: 'S08', name: 'Stasiun 08 — Muara', order: 8, x: 940, y: 350 },
];

export const SETTLEMENTS = [
  {
    id: 'K01',
    name: 'Permukiman Hulu',
    points: [
      { x: 45, y: 55 }, { x: 235, y: 55 }, { x: 255, y: 205 },
      { x: 205, y: 245 }, { x: 65, y: 220 },
    ],
  },
  {
    id: 'K02',
    name: 'Permukiman Utara',
    points: [
      { x: 285, y: 45 }, { x: 475, y: 55 }, { x: 490, y: 215 },
      { x: 435, y: 245 }, { x: 300, y: 215 },
    ],
  },
  {
    id: 'K03',
    name: 'Permukiman Tengah',
    points: [
      { x: 520, y: 55 }, { x: 715, y: 55 }, { x: 735, y: 215 },
      { x: 675, y: 245 }, { x: 535, y: 215 },
    ],
  },
  {
    id: 'K04',
    name: 'Permukiman Hilir',
    points: [
      { x: 755, y: 65 }, { x: 955, y: 65 }, { x: 955, y: 220 },
      { x: 900, y: 245 }, { x: 770, y: 215 },
    ],
  },
  {
    id: 'K05',
    name: 'Permukiman Selatan',
    points: [
      { x: 335, y: 440 }, { x: 590, y: 435 }, { x: 620, y: 595 },
      { x: 365, y: 600 },
    ],
  },
];

export const SIRENS = [
  { id: 'SR01', name: 'Sirene Hulu 01', settlementId: 'K01', x: 130, y: 130 },
  { id: 'SR02', name: 'Sirene Utara 01', settlementId: 'K02', x: 365, y: 125 },
  { id: 'SR03', name: 'Sirene Tengah 01', settlementId: 'K03', x: 620, y: 130 },
  { id: 'SR04', name: 'Sirene Hilir 01', settlementId: 'K04', x: 845, y: 130 },
  { id: 'SR05', name: 'Sirene Selatan 01', settlementId: 'K05', x: 425, y: 510 },
  { id: 'SR06', name: 'Sirene Selatan 02', settlementId: 'K05', x: 550, y: 530 },
];

export const MONITORING_POSTS = [
  { id: 'POS01', name: 'Pos Pantau Utara', x: 500, y: 115 },
  { id: 'POS02', name: 'Posko Evakuasi Barat', x: 125, y: 520 },
  { id: 'POS03', name: 'Posko Evakuasi Timur', x: 825, y: 520 },
];

export const RISK_ZONES = [
  {
    id: 'Z01', name: 'Zona Hulu', level: 'BAHAYA',
    points: [{ x: 35, y: 255 }, { x: 175, y: 250 }, { x: 195, y: 365 }, { x: 45, y: 380 }],
  },
  {
    id: 'Z02', name: 'Zona Hulu Tengah', level: 'SIAGA',
    points: [{ x: 180, y: 245 }, { x: 315, y: 250 }, { x: 330, y: 385 }, { x: 195, y: 380 }],
  },
  {
    id: 'Z03', name: 'Zona Tengah Hulu', level: 'BAHAYA',
    points: [{ x: 305, y: 255 }, { x: 440, y: 260 }, { x: 455, y: 390 }, { x: 325, y: 390 }],
  },
  {
    id: 'Z04', name: 'Zona Tengah', level: 'WASPADA',
    points: [{ x: 430, y: 260 }, { x: 575, y: 255 }, { x: 590, y: 390 }, { x: 450, y: 395 }],
  },
  {
    id: 'Z05', name: 'Zona Tengah Hilir', level: 'BAHAYA',
    points: [{ x: 565, y: 255 }, { x: 710, y: 275 }, { x: 735, y: 405 }, { x: 585, y: 395 }],
  },
  {
    id: 'Z06', name: 'Zona Hilir Tengah', level: 'SIAGA',
    points: [{ x: 700, y: 275 }, { x: 845, y: 275 }, { x: 865, y: 405 }, { x: 725, y: 405 }],
  },
  {
    id: 'Z07', name: 'Zona Muara', level: 'BAHAYA',
    points: [{ x: 830, y: 275 }, { x: 975, y: 285 }, { x: 980, y: 420 }, { x: 850, y: 410 }],
  },
];

export const ROAD_GRAPH = {
  nodes: [
    { id: 'N01', x: 80, y: 245 },
    { id: 'N02', x: 260, y: 245 },
    { id: 'N03', x: 480, y: 245 },
    { id: 'N04', x: 730, y: 245 },
    { id: 'N05', x: 920, y: 245 },
    { id: 'N06', x: 80, y: 430 },
    { id: 'N07', x: 260, y: 430 },
    { id: 'N08', x: 480, y: 430 },
    { id: 'N09', x: 730, y: 430 },
    { id: 'N10', x: 920, y: 430 },
    { id: 'N11', x: 480, y: 560 },
    { id: 'N12', x: 80, y: 560 },
    { id: 'N13', x: 920, y: 560 },
  ],
  edges: [
    { id: 'R01', from: 'N01', to: 'N02' },
    { id: 'R02', from: 'N02', to: 'N03' },
    { id: 'R03', from: 'N03', to: 'N04' },
    { id: 'R04', from: 'N04', to: 'N05' },
    { id: 'R05', from: 'N01', to: 'N06' },
    { id: 'R06', from: 'N02', to: 'N07' },
    { id: 'R07', from: 'N03', to: 'N08' },
    { id: 'R08', from: 'N04', to: 'N09' },
    { id: 'R09', from: 'N05', to: 'N10' },
    { id: 'R10', from: 'N06', to: 'N07' },
    { id: 'R11', from: 'N07', to: 'N08' },
    { id: 'R12', from: 'N08', to: 'N09' },
    { id: 'R13', from: 'N09', to: 'N10' },
    { id: 'R14', from: 'N07', to: 'N11' },
    { id: 'R15', from: 'N11', to: 'N12' },
    { id: 'R16', from: 'N11', to: 'N13' },
    { id: 'R17', from: 'N12', to: 'N06' },
    { id: 'R18', from: 'N13', to: 'N10' },
    { id: 'R19', from: 'N03', to: 'N07' },
    { id: 'R20', from: 'N04', to: 'N09' },
  ],
};

export const ROADS = ROAD_GRAPH.edges.map((edge) => {
  const from = ROAD_GRAPH.nodes.find((node) => node.id === edge.from);
  const to = ROAD_GRAPH.nodes.find((node) => node.id === edge.to);
  return {
    ...edge,
    points: [from, to],
    type: 'road',
  };
});

export const BRIDGES = [
  { id: 'BR01', name: 'Jembatan Kalimening Barat', roadId: 'R07', x: 480, y: 337 },
  { id: 'BR02', name: 'Jembatan Kalimening Timur', roadId: 'R12', x: 730, y: 337 },
];

export const EVACUATION_POINTS = [
  { id: 'EP01', name: 'Posko Barat', x: 125, y: 520, type: 'shelter' },
  { id: 'EP02', name: 'Balai Evakuasi Selatan', x: 480, y: 560, type: 'shelter' },
  { id: 'EP03', name: 'Posko Timur', x: 825, y: 520, type: 'shelter' },
];

export const EVACUATION_ROUTES = [
  {
    id: 'ER01',
    name: 'Jalur Evakuasi Hulu',
    settlementId: 'K01',
    destination: 'EP01',
    path: ['N01', 'N06', 'N12'],
  },
  {
    id: 'ER02',
    name: 'Jalur Evakuasi Utara',
    settlementId: 'K02',
    destination: 'EP02',
    path: ['N02', 'N07', 'N11'],
  },
  {
    id: 'ER03',
    name: 'Jalur Evakuasi Tengah',
    settlementId: 'K03',
    destination: 'EP02',
    path: ['N03', 'N08', 'N11'],
  },
  {
    id: 'ER04',
    name: 'Jalur Evakuasi Hilir',
    settlementId: 'K04',
    destination: 'EP03',
    path: ['N05', 'N10', 'N13'],
  },
  {
    id: 'ER05',
    name: 'Jalur Alternatif Selatan',
    settlementId: 'K05',
    destination: 'EP02',
    path: ['N11'],
    alternate: true,
  },
];