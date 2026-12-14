// Benteng Awan: Barisan Lentera - keadaan dan aturan permainan.
// Fase pemain: tiap pahlawan boleh bergerak sekali lalu bertindak sekali
// (serang / sembuhkan / tunggu). Fase musuh: AI menggerakkan tiap bayangan
// menuju pahlawan terdekat atau benteng, lalu menyerang bila dalam jarak.
// Menang: habisi gelombang 3. Kalah: HP benteng 0 atau semua pahlawan tumbang.
import {
  COLS, ROWS, MAP, TERRAIN, FORT_TILES, FORT_MAX_HP,
  HERO_TYPES, HERO_START, ENEMY_TYPES, WAVES, SCORE, tileCenter,
} from './config.js';
import { makeRandom, randInt } from './random.js';

let nextId = 1;
function makeUnit(side, type, x, y) {
  const t = side === 'hero' ? HERO_TYPES[type] : ENEMY_TYPES[type];
  return {
    id: nextId++, side, type, x, y,
    name: t.name, role: t.role, hp: t.hp, maxHp: t.hp,
    atk: t.atk, def: t.def, move: t.move, rMin: t.rMin, rMax: t.rMax,
    spd: t.spd, color: t.color, trim: t.trim || '#e0e7ff',
    eye: t.eye || '#fff', weapon: t.weapon || 'cakar',
    heal: t.heal || 0, ability: t.ability || '', size: t.size || 1,
    moved: false, acted: false, alive: true,
    px: 0, py: 0, flash: 0, lungeX: 0, lungeY: 0, bobSeed: (x * 7 + y * 13) % 10,
  };
}
export function terrainAt(x, y) { return MAP[y][x]; }
export function dist(a, b) { return Math.abs(a.x - b.x) + Math.abs(a.y - b.y); }
const key = (x, y) => x + ',' + y;

export class World {
  constructor(seed) {
    this.seed = seed || 1;
    this.reset();
  }
  reset() {
    nextId = 1;
    this.rng = makeRandom(this.seed);
    this.time = 0;
    this.round = 1;
    this.wave = 0; // indeks gelombang berjalan (0..2)
    this.phase = 'player'; // player | enemy | won | lost
    this.fortHp = FORT_MAX_HP;
    this.score = 0;
    this.kills = 0;
    this.heroes = HERO_START.map((h) => makeUnit('hero', h.type, h.x, h.y));
    this.enemies = [];
    this.selected = null;
    this.cursor = { x: 2, y: 3 };
    this.hover = null;
    this.log = ['Bayangan datang dari portal timur. Jaga lentera benteng!'];
    this.effects = []; // proyektil, ledakan, angka melayang, partikel
    this.banner = null; // {text, sub, t, dur, color}
    this.queue = []; // antrean animasi fase musuh / serangan
    this.busy = 0; // detik tersisa animasi berjalan
    this.shake = 0;
    this.frozen = false; // mode screenshot: waktu berhenti
    this.spawnWave(0, true);
    this.syncPixels();
  }
  allUnits() { return [...this.heroes, ...this.enemies].filter((u) => u.alive); }
  unitAt(x, y) { return this.allUnits().find((u) => u.x === x && u.y === y) || null; }
  heroesAlive() { return this.heroes.filter((u) => u.alive); }
  enemiesAlive() { return this.enemies.filter((u) => u.alive); }
  syncPixels() {
    for (const u of this.allUnits()) { const c = tileCenter(u.x, u.y); u.px = c.x; u.py = c.y; }
  }
  addLog(text) { this.log.push(text); if (this.log.length > 6) this.log.shift(); }
  setBanner(text, sub, color) { this.banner = { text, sub: sub || '', t: 0, dur: 1.6, color: color || '#fde68a' }; }

  spawnWave(index, first) {
    this.wave = index;
    this.enemies = WAVES[index].map(([type, x, y]) => makeUnit('enemy', type, x, y));
    if (!first) {
      for (const h of this.heroesAlive()) h.hp = Math.min(h.maxHp, h.hp + 9);
      this.addLog('Gelombang ' + (index + 1) + ' datang! Pahlawan pulih 9 HP.');
    }
    this.syncPixels();
  }

  // BFS jangkauan gerak: petak yang bisa dicapai dengan biaya medan,
  // tidak menembus unit lain / kolam / benteng. Mengembalikan Map key->biaya
  // plus peta induk untuk menggambar jalur.
  reachable(unit) {
    const cost = new Map([[key(unit.x, unit.y), 0]]);
    const parent = new Map();
    const frontier = [{ x: unit.x, y: unit.y, c: 0 }];
    while (frontier.length) {
      frontier.sort((a, b) => a.c - b.c);
      const cur = frontier.shift();
      for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
        const nx = cur.x + dx, ny = cur.y + dy;
        if (nx < 0 || ny < 0 || nx >= COLS || ny >= ROWS) continue;
        const step = TERRAIN[terrainAt(nx, ny)].cost;
        if (step >= 99) continue;
        const occ = this.unitAt(nx, ny);
        if (occ && occ.id !== unit.id) continue;
        const nc = cur.c + step;
        if (nc > unit.move) continue;
        if (cost.has(key(nx, ny)) && cost.get(key(nx, ny)) <= nc) continue;
        cost.set(key(nx, ny), nc);
        parent.set(key(nx, ny), key(cur.x, cur.y));
        frontier.push({ x: nx, y: ny, c: nc });
      }
    }
    cost.delete(key(unit.x, unit.y));
    return { cost, parent };
  }
  pathTo(unit, tx, ty) {
    const { parent } = this.reachable(unit);
    const path = [];
    let k = key(tx, ty);
    if (!parent.has(k)) return path;
    while (k !== key(unit.x, unit.y)) {
      const [x, y] = k.split(',').map(Number);
      path.unshift({ x, y });
      k = parent.get(k);
      if (!k) break;
    }
    return path;
  }
  // Petak dalam jarak senjata dari posisi unit (untuk highlight merah).
  attackTiles(unit) {
    const tiles = [];
    for (let y = 0; y < ROWS; y++) for (let x = 0; x < COLS; x++) {
      const d = Math.abs(x - unit.x) + Math.abs(y - unit.y);
      if (d >= unit.rMin && d <= unit.rMax) tiles.push({ x, y });
    }
    return tiles;
  }
  targetsInRange(unit) {
    return this.enemiesAlive().filter((e) => {
      const d = dist(unit, e);
      return d >= unit.rMin && d <= unit.rMax;
    });
  }
  healTargets(unit) {
    if (!unit.heal) return [];
    return this.heroesAlive().filter((h) => h.id !== unit.id && h.hp < h.maxHp
      && dist(unit, h) >= 1 && dist(unit, h) <= unit.rMax);
  }
  canAct(unit) { return unit.alive && !unit.acted && this.phase === 'player'; }

  select(unit) {
    this.selected = unit;
    if (unit) this.cursor = { x: unit.x, y: unit.y };
  }
  moveSelected(tx, ty) {
    const u = this.selected;
    if (!u || u.moved || u.acted) return false;
    const { cost } = this.reachable(u);
    if (!cost.has(key(tx, ty))) return false;
    const path = this.pathTo(u, tx, ty);
    u.x = tx; u.y = ty; u.moved = true;
    this.cursor = { x: tx, y: ty };
    this.queue.push({ kind: 'walk', unit: u, path, t: 0 });
    this.busy = Math.max(this.busy, 0.16 * path.length + 0.05);
    this.addLog(u.name + ' bergerak ke ' + TERRAIN[terrainAt(tx, ty)].name + '.');
    return true;
  }

  // Serangan satu unit ke unit lain (atau ke benteng bila target null).
  strike(attacker, defender, scale) {
    const terrAtk = TERRAIN[terrainAt(attacker.x, attacker.y)].atk;
    let dmg = Math.round((attacker.atk + terrAtk + randInt(this.rng, -1, 2)) * (scale || 1));
    let crit = false;
    if (defender) {
      dmg -= defender.def + TERRAIN[terrainAt(defender.x, defender.y)].def;
      if (this.rng() < 0.12) { crit = true; dmg = Math.round(dmg * 1.6); }
      dmg = Math.max(1, dmg);
      defender.hp -= dmg;
      defender.flash = 0.35;
      this.floatText(defender, '-' + dmg + (crit ? ' KRITIKAL!' : ''), crit ? '#fbbf24' : '#fca5a5', crit ? 30 : 24);
      this.burst(defender, crit ? '#fbbf24' : '#f87171', crit ? 22 : 13);
      this.addLog(attacker.name + ' menyerang ' + defender.name + ': ' + dmg + ' luka' + (crit ? ' (kritikal!)' : '') + '.');
      if (defender.hp <= 0) this.kill(defender, attacker);
    } else {
      dmg = Math.max(1, dmg - 2);
      this.fortHp -= dmg;
      this.shake = 0.35;
      const c = tileCenter(0, 3);
      this.effects.push({ kind: 'float', x: c.x, y: c.y - 130, text: '-' + dmg + ' BENTENG', color: '#fca5a5', size: 26, t: 0, dur: 1.2 });
      this.burstAt(c.x, c.y - 90, '#fb923c', 18);
      this.addLog(attacker.name + ' menghantam Benteng Lentera: ' + dmg + ' luka!');
    }
    return dmg;
  }
  kill(unit, by) {
    unit.alive = false;
    unit.hp = 0;
    this.burst(unit, unit.side === 'enemy' ? '#a78bfa' : '#fda4af', 30);
    this.floatText(unit, unit.side === 'enemy' ? 'TUMBANG +100' : 'TUMBANG!', '#e9d5ff', 22);
    if (unit.side === 'enemy') { this.kills++; this.score += SCORE.kill; }
    this.addLog(unit.name + ' tumbang' + (by ? ' oleh ' + by.name : '') + '.');
    if (this.selected && this.selected.id === unit.id) this.selected = null;
  }
  floatText(unit, text, color, size) {
    const c = tileCenter(unit.x, unit.y);
    this.effects.push({ kind: 'float', x: c.x, y: c.y - 74, text, color, size: size || 22, t: 0, dur: 1.25 });
  }
  burst(unit, color, n) { const c = tileCenter(unit.x, unit.y); this.burstAt(c.x, c.y - 34, color, n); }
  burstAt(x, y, color, n) {
    for (let i = 0; i < n; i++) {
      const a = this.rng() * Math.PI * 2, sp = 30 + this.rng() * 110;
      this.effects.push({
        kind: 'spark', x, y, vx: Math.cos(a) * sp, vy: Math.sin(a) * sp - 60,
        color, size: 2 + this.rng() * 3.5, t: 0, dur: 0.55 + this.rng() * 0.5,
      });
    }
  }
  projectile(from, to, kind) {
    const a = tileCenter(from.x, from.y);
    const b = to ? tileCenter(to.x, to.y) : tileCenter(0, 3);
    this.effects.push({
      kind: 'proj', projKind: kind, x0: a.x, y0: a.y - 52,
      x1: b.x, y1: b.y - (to ? 40 : 100), t: 0, dur: 0.42,
    });
  }

  // Pemain menyerang musuh dengan unit terpilih.
  attackSelected(target) {
    const u = this.selected;
    if (!u || u.acted || !target || !target.alive) return false;
    const d = dist(u, target);
    if (d < u.rMin || d > u.rMax) return false;
    u.acted = true; u.moved = true;
    this.doAttack(u, target);
    this.afterPlayerAction();
    return true;
  }
  healSelected(ally) {
    const u = this.selected;
    if (!u || u.acted || !u.heal || !ally) return false;
    u.acted = true; u.moved = true;
    const amount = Math.min(u.heal, ally.maxHp - ally.hp);
    ally.hp += amount;
    this.floatText(ally, '+' + amount + ' HP', '#5eead4', 26);
    this.burst(ally, '#5eead4', 18);
    this.projectile(u, ally, 'heal');
    this.addLog(u.name + ' menyembuhkan ' + ally.name + ' +' + amount + ' HP.');
    this.busy = Math.max(this.busy, 0.5);
    this.afterPlayerAction();
    return true;
  }
  waitSelected() {
    const u = this.selected;
    if (!u || u.acted) return false;
    u.acted = true; u.moved = true;
    this.floatText(u, 'SIAGA', '#bfdbfe', 18);
    this.afterPlayerAction();
    return true;
  }
  // Serangan lengkap: proyektil, luka, ledakan area penyihir, serangan balik.
  doAttack(attacker, defender) {
    const kind = attacker.weapon === 'busur' ? 'arrow'
      : attacker.type === 'penyihir' ? 'nova'
      : attacker.weapon === 'lentera' ? 'flame' : 'slash';
    this.projectile(attacker, defender, kind);
    const ac = tileCenter(attacker.x, attacker.y);
    const dc = defender ? tileCenter(defender.x, defender.y) : tileCenter(0, 3);
    attacker.lungeX = Math.sign(dc.x - ac.x) * 14;
    attacker.lungeY = Math.sign(dc.y - ac.y) * 7;
    this.busy = Math.max(this.busy, 0.55);
    this.strike(attacker, defender);
    if (attacker.type === 'penyihir' && defender) {
      for (const e of this.enemiesAlive()) {
        if (e.id !== defender.id && dist(e, defender) === 1) {
          e.hp -= 5; e.flash = 0.35;
          this.floatText(e, '-5 NOVA', '#d8b4fe', 20);
          this.burst(e, '#c084fc', 10);
          if (e.hp <= 0) this.kill(e, attacker);
        }
      }
    }
    // Serangan balik bila pembela hidup dan penyerang dalam jarak senjatanya.
    if (defender && defender.alive && attacker.alive) {
      const d = dist(defender, attacker);
      if (d >= defender.rMin && d <= defender.rMax && defender.side !== attacker.side) {
        this.queue.push({ kind: 'counter', attacker: defender, defender: attacker, t: 0, delay: 0.45 });
        this.busy = Math.max(this.busy, 1.0);
      }
    }
    this.checkEnd();
  }
  afterPlayerAction() {
    this.selected = null;
    this.checkEnd();
    if (this.phase === 'player' && this.heroesAlive().every((h) => h.acted)) {
      this.addLog('Semua pahlawan sudah bertindak. Giliran musuh!');
      this.queue.push({ kind: 'endTurn', t: 0, delay: 0.7 });
      this.busy = Math.max(this.busy, 0.8);
    }
  }

  endTurn() {
    if (this.phase !== 'player') return;
    this.phase = 'enemy';
    this.selected = null;
    this.setBanner('GILIRAN MUSUH', 'Bayangan bergerak...', '#fda4af');
    const order = this.enemiesAlive().sort((a, b) => b.spd - a.spd);
    let delay = 0.55;
    for (const e of order) {
      this.queue.push({ kind: 'enemyAct', unit: e, t: 0, delay });
      delay += 0.85;
    }
    this.queue.push({ kind: 'newRound', t: 0, delay: delay + 0.2 });
    this.busy = delay + 0.4;
  }
  newRound() {
    if (this.phase === 'won' || this.phase === 'lost') return;
    this.round++;
    this.phase = 'player';
    for (const h of this.heroesAlive()) { h.moved = false; h.acted = false; }
    this.setBanner('RONDE ' + this.round, 'Giliran Barisan Lentera', '#fde68a');
    this.addLog('Ronde ' + this.round + ': giliran pahlawan.');
    const first = this.heroesAlive()[0];
    if (first) this.select(first);
  }

  // Satu bayangan bertindak: pilih target, jalan mendekat, serang.
  enemyAct(e) {
    if (!e.alive || this.phase !== 'enemy') return;
    const heroes = this.heroesAlive();
    if (!heroes.length) return;
    // Target: pahlawan terdekat (penyembuh/pemanah diprioritaskan bila dekat),
    // atau benteng bila jauh lebih dekat / raksasa memang memburu benteng.
    let target = null, bestScore = Infinity;
    for (const h of heroes) {
      let s = dist(e, h) * 2 + h.hp * 0.06;
      if (h.type === 'penyembuh') s -= 2;
      if (h.type === 'pemanah' || h.type === 'penyihir') s -= 1;
      if (s < bestScore) { bestScore = s; target = h; }
    }
    const fortDist = Math.min(...FORT_TILES.map((f) => dist(e, f)));
    const huntFort = e.type === 'raksasa' || fortDist + 2 < dist(e, target);
    const goal = huntFort
      ? FORT_TILES.reduce((a, b) => (dist(e, a) <= dist(e, b) ? a : b))
      : target;
    const inRange = (x, y) => {
      const d = Math.abs(x - goal.x) + Math.abs(y - goal.y);
      return d >= e.rMin && d <= e.rMax;
    };
    if (!inRange(e.x, e.y)) {
      const { cost } = this.reachable(e);
      let bestTile = null, bestKey = Infinity;
      for (const k of cost.keys()) {
        const [x, y] = k.split(',').map(Number);
        const d = Math.abs(x - goal.x) + Math.abs(y - goal.y);
        const s = (inRange(x, y) ? 0 : 100) + d * 3 + cost.get(k) * 0.1
          - TERRAIN[terrainAt(x, y)].def;
        if (s < bestKey) { bestKey = s; bestTile = { x, y }; }
      }
      if (bestTile && (bestTile.x !== e.x || bestTile.y !== e.y)) {
        const path = this.pathTo(e, bestTile.x, bestTile.y);
        e.x = bestTile.x; e.y = bestTile.y;
        this.queue.push({ kind: 'walk', unit: e, path, t: 0 });
      }
    }
    e.moved = true;
    if (inRange(e.x, e.y)) {
      e.acted = true;
      this.doAttack(e, huntFort ? null : target);
    } else {
      e.acted = true;
      this.addLog(e.name + ' mendekat dari kegelapan.');
    }
    this.checkEnd();
  }

  checkEnd() {
    if (this.phase === 'won' || this.phase === 'lost') return;
    if (this.fortHp <= 0 || this.heroesAlive().length === 0) {
      this.fortHp = Math.max(0, this.fortHp);
      this.phase = 'lost';
      this.setBanner('BENTENG PADAM', 'Lentera terakhir telah padam...', '#fda4af');
      this.addLog('Benteng Awan jatuh. Bayangan menelan senja.');
      return;
    }
    if (this.enemiesAlive().length === 0) {
      this.score += SCORE.wave;
      if (this.wave >= WAVES.length - 1) {
        this.phase = 'won';
        this.score += this.fortHp * SCORE.fortHp
          + this.heroesAlive().length * SCORE.heroAlive;
        this.setBanner('SENJA SELAMAT!', 'Barisan Lentera menang!', '#fde68a');
        this.addLog('Semua gelombang bayangan habis. Benteng Awan bersinar!');
      } else {
        this.setBanner('GELOMBANG ' + (this.wave + 1) + ' BERSIH!',
          'Bersiap: gelombang ' + (this.wave + 2) + ' dari portal timur', '#86efac');
        this.spawnWave(this.wave + 1, false);
        this.phase = 'player';
        this.round++;
        for (const h of this.heroesAlive()) { h.moved = false; h.acted = false; }
        const first = this.heroesAlive()[0];
        if (first) this.select(first);
      }
    }
  }
  stars() {
    if (this.phase !== 'won') return 0;
    let s = 1;
    if (this.fortHp >= 30) s++;
    if (this.heroesAlive().length >= 4) s++;
    return s;
  }
  turnOrder() {
    return this.allUnits().sort((a, b) =>
      (b.spd - a.spd) || (a.side === b.side ? a.id - b.id : a.side === 'hero' ? -1 : 1));
  }

  update(dt) {
    if (this.frozen) return;
    this.time += dt;
    if (this.banner) { this.banner.t += dt; if (this.banner.t > this.banner.dur) this.banner = null; }
    if (this.shake > 0) this.shake -= dt;
    this.busy = Math.max(0, this.busy - dt);
    for (const u of this.allUnits()) {
      if (u.flash > 0) u.flash -= dt;
      u.lungeX *= Math.pow(0.001, dt); u.lungeY *= Math.pow(0.001, dt);
      const c = tileCenter(u.x, u.y);
      const walking = this.queue.some((q) => q.kind === 'walk' && q.unit.id === u.id);
      if (!walking) { u.px += (c.x - u.px) * Math.min(1, dt * 10); u.py += (c.y - u.py) * Math.min(1, dt * 10); }
    }
    // Antrean animasi: jalan petak demi petak, serangan balik, aksi musuh.
    for (const q of [...this.queue]) {
      if (q.delay && q.delay > 0) { q.delay -= dt; continue; }
      q.t += dt;
      if (q.kind === 'walk') {
        const stepDur = 0.16;
        const idx = Math.min(q.path.length - 1, Math.floor(q.t / stepDur));
        const from = idx === 0 ? null : q.path[idx - 1];
        const to = q.path[idx];
        if (to) {
          const a = from ? tileCenter(from.x, from.y)
            : { x: q.unit.px, y: q.unit.py };
          const b = tileCenter(to.x, to.y);
          const f = Math.min(1, (q.t - idx * stepDur) / stepDur);
          q.unit.px = a.x + (b.x - a.x) * f;
          q.unit.py = a.y + (b.y - a.y) * f - Math.sin(f * Math.PI) * 7;
        }
        if (q.t >= stepDur * q.path.length) this.queue.splice(this.queue.indexOf(q), 1);
      } else if (q.kind === 'counter') {
        this.projectile(q.attacker, q.defender, q.attacker.weapon === 'busur' ? 'arrow' : 'slash');
        this.addLog(q.attacker.name + ' menyerang balik (setengah luka)!');
        this.strike(q.attacker, q.defender, 0.5);
        this.checkEnd();
        this.queue.splice(this.queue.indexOf(q), 1);
      } else if (q.kind === 'enemyAct') {
        this.queue.splice(this.queue.indexOf(q), 1);
        this.enemyAct(q.unit);
      } else if (q.kind === 'endTurn') {
        this.queue.splice(this.queue.indexOf(q), 1);
        this.endTurn();
      } else if (q.kind === 'newRound') {
        this.queue.splice(this.queue.indexOf(q), 1);
        for (const e of this.enemiesAlive()) { e.moved = false; e.acted = false; }
        this.newRound();
      }
    }
    for (const fx of this.effects) fx.t += dt;
    this.effects = this.effects.filter((fx) => fx.t < fx.dur);
  }
}
