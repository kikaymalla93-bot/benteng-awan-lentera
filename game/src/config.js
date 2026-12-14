// Benteng Awan: Barisan Lentera - konfigurasi papan, unit, medan, gelombang.
// Semua nama, angka, dan warna di sini orisinal untuk entri ini.

export const VIEW = { w: 1280, h: 800 };
export const COLS = 10;
export const ROWS = 8;
// Papan isometrik: pusat petak (0,0) di (ox, oy), lebar petak tw, tinggi th.
export const BOARD = { ox: 418, oy: 140, tw: 92, th: 46 };

export function tileCenter(x, y) {
  return {
    x: BOARD.ox + (x - y) * (BOARD.tw / 2),
    y: BOARD.oy + (x + y) * (BOARD.th / 2),
  };
}
export function screenToTile(px, py) {
  const dx = (px - BOARD.ox) / (BOARD.tw / 2);
  const dy = (py - BOARD.oy) / (BOARD.th / 2);
  const x = Math.round((dx + dy) / 2);
  const y = Math.round((dy - dx) / 2);
  if (x < 0 || y < 0 || x >= COLS || y >= ROWS) return null;
  const c = tileCenter(x, y);
  if (Math.abs(px - c.x) / (BOARD.tw / 2) + Math.abs(py - c.y) / (BOARD.th / 2) > 1) return null;
  return { x, y };
}

// Medan: '.' rumput awan, 'F' hutan awan (lindung, biaya 2), 'H' bukit
// kristal (serangan +2, biaya 2), '~' kolam langit (tidak bisa dilewati),
// '=' jalan batu benteng, 'B' petak benteng lentera, 'P' portal bayangan.
export const MAP = [
  '..F..~~..P',
  '.=...F...P',
  'B==.H..F..',
  'B====..~~.',
  'B==.F.H...',
  '.=....F..P',
  '..H..~~..P',
  '...F......',
];
export const TERRAIN = {
  '.': { name: 'Rumput Awan', cost: 1, def: 0, atk: 0 },
  '=': { name: 'Jalan Batu', cost: 1, def: 0, atk: 0 },
  F: { name: 'Hutan Awan', cost: 2, def: 2, atk: 0 },
  H: { name: 'Bukit Kristal', cost: 2, def: 1, atk: 2 },
  '~': { name: 'Kolam Langit', cost: 99, def: 0, atk: 0 },
  B: { name: 'Benteng Lentera', cost: 99, def: 0, atk: 0 },
  P: { name: 'Portal Bayangan', cost: 1, def: 0, atk: 0 },
};
export const FORT_TILES = [{ x: 0, y: 2 }, { x: 0, y: 3 }, { x: 0, y: 4 }];
export const FORT_MAX_HP = 60;

// Peran pahlawan: hp, atk, def, gerak (move), jarak min-max, kecepatan
// (urutan giliran), warna jubah, kemampuan khas.
export const HERO_TYPES = {
  ksatria: {
    name: 'Ksatria Awan', role: 'Tank jarak dekat', hp: 46, atk: 12, def: 4,
    move: 3, rMin: 1, rMax: 1, spd: 6, color: '#4f8ff7', trim: '#dbeafe',
    weapon: 'pedang', ability: 'Perisai Awan: DEF tinggi, serangan balik kuat.',
  },
  penjaga: {
    name: 'Penjaga Lentera', role: 'Penyerang lentera', hp: 37, atk: 11, def: 3,
    move: 3, rMin: 1, rMax: 1, spd: 8, color: '#f59e0b', trim: '#fef3c7',
    weapon: 'lentera', ability: 'Api Lentera: pukulan membakar bayangan.',
  },
  pemanah: {
    name: 'Pemanah Bara', role: 'Pemanah jarak jauh', hp: 28, atk: 11, def: 2,
    move: 3, rMin: 2, rMax: 3, spd: 9, color: '#22c55e', trim: '#dcfce7',
    weapon: 'busur', ability: 'Panah Bara: jarak 2-3, lemah jarak dekat.',
  },
  penyihir: {
    name: 'Penyihir Bintang', role: 'Sihir area', hp: 26, atk: 14, def: 2,
    move: 2, rMin: 1, rMax: 2, spd: 5, color: '#a855f7', trim: '#f3e8ff',
    weapon: 'tongkat', ability: 'Nova Bintang: ledakan area di sekitar target.',
  },
  penyembuh: {
    name: 'Penyembuh Embun', role: 'Penyembuh', hp: 28, atk: 6, def: 2,
    move: 3, rMin: 1, rMax: 2, spd: 7, color: '#2dd4bf', trim: '#ccfbf1',
    weapon: 'tongkat', heal: 14, ability: 'Embun Pagi: pulihkan 14 HP kawan jarak 1-2.',
  },
};
export const HERO_START = [
  { type: 'ksatria', x: 2, y: 3 },
  { type: 'penjaga', x: 2, y: 4 },
  { type: 'pemanah', x: 1, y: 2 },
  { type: 'penyihir', x: 1, y: 5 },
  { type: 'penyembuh', x: 1, y: 3 },
];

export const ENEMY_TYPES = {
  kecil: {
    name: 'Bayangan Kecil', role: 'Cepat dan licin', hp: 14, atk: 6, def: 1,
    move: 4, rMin: 1, rMax: 1, spd: 10, color: '#312e5f', eye: '#f472b6', size: 0.82,
  },
  serigala: {
    name: 'Serigala Kabut', role: 'Pemburu pahlawan', hp: 19, atk: 8, def: 1,
    move: 4, rMin: 1, rMax: 1, spd: 9, color: '#3b3663', eye: '#fbbf24', size: 0.95,
  },
  pemanahGelap: {
    name: 'Pemanah Gelap', role: 'Penembak bayangan', hp: 16, atk: 8, def: 1,
    move: 3, rMin: 2, rMax: 3, spd: 7, color: '#2a2750', eye: '#a78bfa', size: 0.92,
  },
  raksasa: {
    name: 'Raksasa Gerhana', role: 'Penghancur benteng', hp: 42, atk: 12, def: 3,
    move: 2, rMin: 1, rMax: 1, spd: 3, color: '#241f47', eye: '#fb7185', size: 1.3,
  },
  raja: {
    name: 'Raja Gerhana', role: 'Bos gelombang akhir', hp: 58, atk: 13, def: 4,
    move: 3, rMin: 1, rMax: 2, spd: 6, color: '#171233', eye: '#f43f5e', size: 1.45,
  },
};
// Tiga gelombang: daftar [tipe, x, y] kemunculan dari portal timur.
export const WAVES = [
  [
    ['kecil', 9, 1], ['kecil', 9, 6], ['serigala', 8, 3],
    ['kecil', 9, 3], ['pemanahGelap', 9, 0],
  ],
  [
    ['serigala', 9, 0], ['kecil', 8, 2], ['pemanahGelap', 9, 3],
    ['raksasa', 9, 6], ['kecil', 9, 1], ['serigala', 8, 5], ['kecil', 9, 7],
  ],
  [
    ['raja', 9, 3], ['raksasa', 9, 0], ['pemanahGelap', 9, 6],
    ['serigala', 8, 2], ['serigala', 8, 5], ['kecil', 9, 1],
    ['kecil', 9, 7], ['pemanahGelap', 8, 7],
  ],
];
export const SCORE = { kill: 100, wave: 250, fortHp: 10, heroAlive: 150 };
