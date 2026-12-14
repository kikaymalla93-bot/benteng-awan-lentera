// Benteng Awan: Barisan Lentera - masukan keyboard/mouse dan loop permainan.
// Klik pahlawan, klik petak biru untuk bergerak, klik musuh merah untuk
// menyerang, akhiri giliran dan saksikan AI bayangan bergerak.
import { VIEW, screenToTile } from './config.js';
import { World } from './world.js';
import {
  render, BUTTONS, SCREEN_TITLE, SCREEN_PLAY, SCREEN_WON, SCREEN_LOST, SCREEN_HELP,
} from './render.js';
import { stageShot } from './shots.js';
import { sfx, toggleMute, isMuted } from './audio.js';

const canvas = document.getElementById('game');
const ctx = canvas.getContext('2d');
const statusEl = document.getElementById('status');
const params = new URLSearchParams(location.search);
const seed = Number(params.get('seed')) || 1;
const world = new World(seed);
let screen = SCREEN_TITLE;
let prevScreen = SCREEN_PLAY;
let lastPhase = world.phase;
let ended = false;

const shot = params.get('shot');
if (shot) {
  screen = stageShot(shot, world).screen;
}

let scale = 1, offsetX = 0, offsetY = 0;
function resize() {
  const dpr = Math.min(2, window.devicePixelRatio || 1);
  canvas.width = Math.floor(innerWidth * dpr);
  canvas.height = Math.floor(innerHeight * dpr);
  scale = Math.min(canvas.width / VIEW.w, canvas.height / VIEW.h);
  offsetX = (canvas.width - VIEW.w * scale) / 2;
  offsetY = (canvas.height - VIEW.h * scale) / 2;
}
addEventListener('resize', resize);
resize();

function toGame(ev) {
  const rect = canvas.getBoundingClientRect();
  const px = (ev.clientX - rect.left) * (canvas.width / rect.width);
  const py = (ev.clientY - rect.top) * (canvas.height / rect.height);
  return { x: (px - offsetX) / scale, y: (py - offsetY) / scale };
}
function inButton(p, b) {
  return p.x >= b.x && p.x <= b.x + b.w && p.y >= b.y && p.y <= b.y + b.h;
}
function setStatus(msg) { if (statusEl) statusEl.textContent = msg; }

function startGame() {
  world.reset();
  world.frozen = false;
  screen = SCREEN_PLAY;
  ended = false;
  lastPhase = world.phase;
  const first = world.heroesAlive()[0];
  if (first) world.select(first);
  world.setBanner('GELOMBANG 1', 'Bayangan datang dari portal timur!', '#fda4af');
  sfx.wave();
  setStatus('Permainan dimulai. Gelombang 1, ronde 1.');
}
function syncEndScreen() {
  if (ended) return;
  if (world.phase === 'won') {
    ended = true; screen = SCREEN_WON; sfx.win();
    setStatus('Menang! Skor ' + world.score);
  } else if (world.phase === 'lost') {
    ended = true; screen = SCREEN_LOST; sfx.lose();
    setStatus('Kalah. Benteng padam.');
  }
}
function weaponSfx(unit) {
  if (unit.weapon === 'busur') sfx.arrow();
  else if (unit.type === 'penyihir') sfx.nova();
  else if (unit.weapon === 'lentera') sfx.flame();
  else sfx.slash();
}
function clickTile(tile) {
  if (!tile || world.phase !== 'player' || world.busy > 0.05) return;
  world.cursor = { x: tile.x, y: tile.y };
  const unit = world.unitAt(tile.x, tile.y);
  const sel = world.selected;
  if (sel && unit && unit.side === 'enemy' && world.attackSelected(unit)) {
    weaponSfx(sel);
    setTimeout(() => sfx.hurt(), 240);
    syncEndScreen();
    return;
  }
  if (sel && unit && unit.side === 'hero' && unit.id !== sel.id
    && world.healTargets(sel).some((h) => h.id === unit.id)) {
    world.healSelected(unit);
    sfx.heal();
    return;
  }
  if (unit && unit.side === 'hero' && !unit.acted) {
    world.select(unit);
    sfx.select();
    setStatus(unit.name + ' dipilih. HP ' + unit.hp + '/' + unit.maxHp);
    return;
  }
  if (sel && world.moveSelected(tile.x, tile.y)) {
    sfx.move();
    return;
  }
  if (unit) {
    world.hover = { x: tile.x, y: tile.y };
    if (unit.side === 'enemy') world.selected = null;
    sfx.click();
  }
}
canvas.addEventListener('pointermove', (ev) => {
  const p = toGame(ev);
  world.hover = screenToTile(p.x, p.y);
});
canvas.addEventListener('pointerdown', (ev) => {
  sfx.unlock();
  const p = toGame(ev);
  if (screen === SCREEN_TITLE || screen === SCREEN_WON || screen === SCREEN_LOST) {
    startGame();
    return;
  }
  if (screen === SCREEN_HELP) { screen = prevScreen; sfx.click(); return; }
  if (inButton(p, BUTTONS.endTurn)) {
    if (world.phase === 'player' && world.busy <= 0.05) {
      world.endTurn();
      sfx.enemyTurn();
    }
    return;
  }
  if (inButton(p, BUTTONS.wait)) {
    if (world.waitSelected()) { sfx.click(); syncEndScreen(); }
    return;
  }
  if (inButton(p, BUTTONS.restart)) { startGame(); return; }
  if (inButton(p, BUTTONS.sound)) { toggleMute(); sfx.click(); return; }
  clickTile(screenToTile(p.x, p.y));
});

function cycleHero() {
  const ready = world.heroesAlive().filter((h) => !h.acted);
  if (!ready.length) return;
  const idx = world.selected ? ready.findIndex((h) => h.id === world.selected.id) : -1;
  const next = ready[(idx + 1) % ready.length];
  world.select(next);
  sfx.select();
}
addEventListener('keydown', (ev) => {
  const k = ev.key.toLowerCase();
  if (['arrowup', 'arrowdown', 'arrowleft', 'arrowright', ' ', 'tab'].includes(k)) ev.preventDefault();
  sfx.unlock();
  if (screen === SCREEN_TITLE || screen === SCREEN_WON || screen === SCREEN_LOST) {
    if (k === 'enter' || k === ' ') startGame();
    else if (k === 'h') { prevScreen = screen; screen = SCREEN_HELP; }
    return;
  }
  if (screen === SCREEN_HELP) {
    if (k === 'h' || k === 'escape' || k === 'enter') screen = prevScreen;
    return;
  }
  if (k === 'h') { prevScreen = screen; screen = SCREEN_HELP; return; }
  if (k === 'm') { toggleMute(); return; }
  if (k === 'r') { startGame(); return; }
  if (world.phase !== 'player') return;
  const cur = world.cursor;
  if (k === 'arrowup' || k === 'w') cur.y = Math.max(0, cur.y - 1);
  else if (k === 'arrowdown' || k === 's') cur.y = Math.min(7, cur.y + 1);
  else if (k === 'arrowleft' || k === 'a') cur.x = Math.max(0, cur.x - 1);
  else if (k === 'arrowright' || k === 'd') cur.x = Math.min(9, cur.x + 1);
  else if (k === 'tab') cycleHero();
  else if (k === 'enter') clickTile({ x: cur.x, y: cur.y });
  else if (k === ' ') { if (world.waitSelected()) sfx.click(); }
  else if (k === 'e') {
    if (world.busy <= 0.05) { world.endTurn(); sfx.enemyTurn(); }
  } else if (k === 'escape') world.selected = null;
  world.hover = null;
});

let last = performance.now();
function frame(now) {
  const dt = Math.min(0.05, (now - last) / 1000);
  last = now;
  world.update(dt);
  if (world.phase !== lastPhase) {
    if (world.phase === 'player' && screen === SCREEN_PLAY) sfx.turn();
    lastPhase = world.phase;
  }
  syncEndScreen();
  ctx.setTransform(1, 0, 0, 1, 0, 0);
  ctx.fillStyle = '#160b33';
  ctx.fillRect(0, 0, canvas.width, canvas.height);
  ctx.setTransform(scale, 0, 0, scale, offsetX, offsetY);
  render(ctx, world, screen, isMuted());
  requestAnimationFrame(frame);
}
requestAnimationFrame(frame);
