// Adegan staging screenshot deterministik di balik ?shot=judul|tengah|serang|menang.
// Setiap adegan menyusun keadaan permainan sungguhan (unit, HP, gelombang,
// pilihan, efek) lalu membekukan waktu, jadi frame yang dirender adalah
// tampilan game yang sebenarnya dan seed yang sama memberi frame yang sama.
import { SCREEN_TITLE, SCREEN_PLAY, SCREEN_WON } from './render.js';

function place(world, unit, x, y, hp) {
  unit.x = x; unit.y = y;
  if (hp !== undefined) unit.hp = hp;
}
function hero(world, type) { return world.heroes.find((h) => h.type === type); }
function enemy(world, type, nth) {
  return world.enemies.filter((e) => e.type === type)[nth || 0];
}

export function stageShot(name, world) {
  world.reset();
  world.frozen = true;
  world.busy = 0;
  if (name === 'tengah') {
    // Tengah gelombang 2: Pemanah Bara terpilih, petak biru gerak dan
    // petak merah jarak serangan terlihat, dua musuh dalam bidikan.
    world.spawnWave(1, false);
    world.wave = 1; world.round = 4; world.fortHp = 47;
    world.score = 850; world.kills = 5; world.time = 3.7;
    place(world, hero(world, 'ksatria'), 5, 4, 27);
    place(world, hero(world, 'penjaga'), 3, 5, 22);
    place(world, hero(world, 'pemanah'), 4, 3, 21);
    place(world, hero(world, 'penyihir'), 2, 5, 15);
    place(world, hero(world, 'penyembuh'), 2, 3, 18);
    hero(world, 'ksatria').acted = true;
    hero(world, 'ksatria').moved = true;
    place(world, enemy(world, 'serigala', 0), 6, 3, 13);
    place(world, enemy(world, 'kecil', 0), 5, 6, 15);
    place(world, enemy(world, 'pemanahGelap'), 8, 2, 17);
    place(world, enemy(world, 'raksasa'), 7, 5, 34);
    place(world, enemy(world, 'kecil', 1), 7, 1, 9);
    place(world, enemy(world, 'serigala', 1), 8, 4, 20);
    place(world, enemy(world, 'kecil', 2), 9, 7, 15);
    world.log = [
      'Gelombang 2 datang! Pahlawan pulih 9 HP.',
      'Ksatria Awan menyerang Serigala Kabut: 9 luka.',
      'Raksasa Gerhana mendekat dari kegelapan.',
      'Pemanah Bara membidik dua bayangan...',
    ];
    world.select(hero(world, 'pemanah'));
    world.hover = { x: 5, y: 3 };
    world.syncPixels();
    return { screen: SCREEN_PLAY };
  }
  if (name === 'serang') {
    // Momen serangan: api lentera dan panah bara meluncur, angka luka
    // kritikal melayang, percikan beterbangan.
    world.spawnWave(1, false);
    world.wave = 1; world.round = 5; world.fortHp = 44;
    world.score = 1150; world.kills = 8; world.time = 4.3;
    place(world, hero(world, 'ksatria'), 5, 4, 24);
    place(world, hero(world, 'penjaga'), 5, 3, 20);
    place(world, hero(world, 'pemanah'), 4, 2, 17);
    place(world, hero(world, 'penyihir'), 3, 4, 19);
    place(world, hero(world, 'penyembuh'), 3, 3, 14);
    const raksasa = enemy(world, 'raksasa');
    place(world, raksasa, 6, 3, 21);
    raksasa.flash = 0.3;
    const serigala = enemy(world, 'serigala', 0);
    place(world, serigala, 7, 2, 8);
    serigala.flash = 0.3;
    place(world, enemy(world, 'kecil', 0), 6, 6, 15);
    place(world, enemy(world, 'pemanahGelap'), 8, 3, 12);
    place(world, enemy(world, 'kecil', 1), 8, 1, 15);
    place(world, enemy(world, 'serigala', 1), 8, 5, 16);
    place(world, enemy(world, 'kecil', 2), 9, 7, 11);
    hero(world, 'penjaga').acted = true;
    hero(world, 'penjaga').moved = true;
    hero(world, 'pemanah').acted = true;
    hero(world, 'pemanah').moved = true;
    world.log = [
      'Penjaga Lentera menyerang Raksasa Gerhana: 12 luka (kritikal!).',
      'Pemanah Bara menyerang Serigala Kabut: 9 luka.',
      'Penyihir Bintang siap melepaskan Nova Bintang.',
    ];
    world.select(hero(world, 'penyihir'));
    world.hover = { x: 6, y: 3 };
    world.syncPixels();
    world.projectile(hero(world, 'penjaga'), raksasa, 'flame');
    world.projectile(hero(world, 'pemanah'), serigala, 'arrow');
    world.projectile(hero(world, 'penyembuh'), hero(world, 'ksatria'), 'heal');
    for (const fx of world.effects) if (fx.kind === 'proj') fx.t = fx.dur * 0.58;
    world.floatText(raksasa, '-12 KRITIKAL!', '#fbbf24', 30);
    world.floatText(serigala, '-9', '#fca5a5', 25);
    world.floatText(hero(world, 'ksatria'), '+14 HP', '#5eead4', 24);
    const floats = world.effects.filter((fx) => fx.kind === 'float');
    floats[0].y -= 30; floats[1].x += 56; floats[1].y -= 20;
    floats[2].x -= 74; floats[2].y += 2;
    world.burst(raksasa, '#fb923c', 20);
    world.burst(serigala, '#f87171', 14);
    for (const fx of world.effects) if (fx.kind !== 'proj') fx.t = 0.12;
    return { screen: SCREEN_PLAY };
  }
  if (name === 'menang') {
    world.wave = 2; world.round = 9; world.fortHp = 38;
    world.score = 2450; world.kills = 20; world.time = 5.1;
    world.enemies = [];
    world.phase = 'won';
    place(world, hero(world, 'ksatria'), 6, 3, 22);
    place(world, hero(world, 'penjaga'), 5, 4, 18);
    place(world, hero(world, 'pemanah'), 4, 2, 15);
    place(world, hero(world, 'penyihir'), 4, 5, 12);
    place(world, hero(world, 'penyembuh'), 3, 3, 17);
    world.log = [
      'Raja Gerhana tumbang oleh Penjaga Lentera.',
      'Semua gelombang bayangan habis. Benteng Awan bersinar!',
    ];
    world.selected = null;
    world.hover = null;
    world.syncPixels();
    return { screen: SCREEN_WON };
  }
  // judul (bawaan): papan awal gelombang 1 di balik panel judul.
  world.time = 2.2;
  world.selected = null;
  world.hover = null;
  world.syncPixels();
  return { screen: SCREEN_TITLE };
}
