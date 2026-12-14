// Benteng Awan: Barisan Lentera - semua gambar canvas.
// Papan isometrik pulau awan saat senja: gradien langit, awan melayang,
// lentera bercahaya, hutan/bukit/kolam langit, benteng lentera di barat,
// portal bayangan di timur, unit chibi orisinal, highlight gerak biru dan
// serangan merah, panel urutan giliran, HUD, banner, judul, dan hasil.
import { VIEW, COLS, ROWS, BOARD, MAP, TERRAIN, FORT_MAX_HP, tileCenter } from './config.js';

export const SCREEN_TITLE = 'title';
export const SCREEN_PLAY = 'play';
export const SCREEN_WON = 'won';
export const SCREEN_LOST = 'lost';
export const SCREEN_HELP = 'help';

// Kotak tombol yang bisa diklik (dipakai main.js untuk hit-test mouse).
export const BUTTONS = {
  endTurn: { x: 908, y: 516, w: 340, h: 54, label: 'AKHIRI GILIRAN (E)' },
  wait: { x: 908, y: 580, w: 106, h: 40, label: 'Tunggu' },
  restart: { x: 1024, y: 580, w: 106, h: 40, label: 'Ulang (R)' },
  sound: { x: 1140, y: 580, w: 108, h: 40, label: 'Suara (M)' },
};
const PANEL_X = 892;

function rr(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}
function panel(ctx, x, y, w, h, fill) {
  ctx.save();
  ctx.shadowColor = 'rgba(0,0,0,0.45)'; ctx.shadowBlur = 14; ctx.shadowOffsetY = 4;
  rr(ctx, x, y, w, h, 14);
  ctx.fillStyle = fill || 'rgba(24,16,52,0.88)';
  ctx.fill();
  ctx.shadowBlur = 0; ctx.shadowOffsetY = 0;
  ctx.strokeStyle = 'rgba(253,230,138,0.55)'; ctx.lineWidth = 1.6; ctx.stroke();
  ctx.restore();
}
function text(ctx, str, x, y, size, color, align, weight) {
  ctx.save();
  ctx.font = (weight || 700) + ' ' + size + 'px "Segoe UI", system-ui, sans-serif';
  ctx.textAlign = align || 'left';
  ctx.textBaseline = 'middle';
  ctx.shadowColor = 'rgba(10,4,30,0.85)'; ctx.shadowBlur = 4; ctx.shadowOffsetY = 1;
  ctx.fillStyle = color || '#fff7ed';
  ctx.fillText(str, x, y);
  ctx.restore();
}
function hash(x, y, n) {
  let h = (x * 374761393 + y * 668265263 + n * 2246822519) >>> 0;
  h = (h ^ (h >> 13)) >>> 0;
  return ((h * 1274126177) >>> 0) / 4294967296;
}
function diamond(ctx, cx, cy, w, h) {
  ctx.beginPath();
  ctx.moveTo(cx, cy - h / 2);
  ctx.lineTo(cx + w / 2, cy);
  ctx.lineTo(cx, cy + h / 2);
  ctx.lineTo(cx - w / 2, cy);
  ctx.closePath();
}

// ---------- langit dan latar ----------
function drawSky(ctx, t) {
  const g = ctx.createLinearGradient(0, 0, 0, VIEW.h);
  g.addColorStop(0, '#1e1b4b');
  g.addColorStop(0.32, '#4c1d95');
  g.addColorStop(0.58, '#9d3b8f');
  g.addColorStop(0.78, '#e8645a');
  g.addColorStop(1, '#f7a44a');
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, VIEW.w, VIEW.h);
  // bintang di langit atas
  for (let i = 0; i < 90; i++) {
    const sx = hash(i, 3, 1) * VIEW.w, sy = hash(i, 7, 2) * 300;
    const tw = 0.35 + 0.65 * Math.abs(Math.sin(t * 1.4 + i));
    ctx.fillStyle = 'rgba(255,244,214,' + (0.75 * tw * (1 - sy / 340)).toFixed(3) + ')';
    ctx.beginPath(); ctx.arc(sx, sy, hash(i, 5, 3) * 1.6 + 0.5, 0, 7); ctx.fill();
  }
  // bulan sabit
  ctx.save();
  ctx.shadowColor = '#fde68a'; ctx.shadowBlur = 26;
  ctx.fillStyle = '#fef3c7';
  ctx.beginPath(); ctx.arc(1186, 108, 30, 0, 7); ctx.fill();
  ctx.shadowBlur = 0;
  ctx.fillStyle = '#3b2070';
  ctx.beginPath(); ctx.arc(1202, 98, 27, 0, 7); ctx.fill();
  ctx.restore();
  // matahari senja rendah di belakang pulau
  const sun = ctx.createRadialGradient(430, 560, 10, 430, 560, 330);
  sun.addColorStop(0, 'rgba(255,214,140,0.85)');
  sun.addColorStop(0.35, 'rgba(251,146,60,0.35)');
  sun.addColorStop(1, 'rgba(251,146,60,0)');
  ctx.fillStyle = sun;
  ctx.fillRect(60, 220, 760, 560);
  ctx.fillStyle = '#ffd98a';
  ctx.beginPath(); ctx.arc(430, 566, 46, 0, 7); ctx.fill();
  // pulau melayang jauh (siluet)
  for (const [ix, iy, s, a] of [[120, 210, 1, 0.5], [1080, 250, 1.3, 0.45], [760, 150, 0.7, 0.4], [250, 640, 1.1, 0.35], [1120, 660, 0.9, 0.35]]) {
    ctx.save();
    ctx.globalAlpha = a;
    ctx.fillStyle = '#2a1a56';
    ctx.beginPath();
    ctx.ellipse(ix, iy, 74 * s, 15 * s, 0, 0, 7); ctx.fill();
    ctx.beginPath();
    ctx.moveTo(ix - 60 * s, iy + 4 * s);
    ctx.lineTo(ix + 60 * s, iy + 4 * s);
    ctx.lineTo(ix + 8 * s, iy + 62 * s);
    ctx.lineTo(ix - 14 * s, iy + 44 * s);
    ctx.closePath(); ctx.fill();
    ctx.fillRect(ix - 3 * s, iy - 34 * s, 6 * s, 24 * s);
    ctx.beginPath(); ctx.arc(ix, iy - 40 * s, 13 * s, 0, 7); ctx.fill();
    ctx.restore();
  }
  // awan melayang
  for (let i = 0; i < 14; i++) {
    const speed = 4 + hash(i, 11, 4) * 7;
    const cx = ((hash(i, 13, 5) * 1500 + t * speed) % 1500) - 110;
    const cy = 60 + hash(i, 17, 6) * 640;
    const s = 0.6 + hash(i, 19, 7) * 1.15;
    ctx.save();
    ctx.globalAlpha = cy > 520 ? 0.34 : 0.2;
    ctx.fillStyle = cy > 520 ? '#ffd9b0' : '#e9d5ff';
    for (const [ox, oy, r] of [[0, 0, 34], [-36, 6, 24], [38, 7, 26], [-12, -12, 24], [16, -10, 22]]) {
      ctx.beginPath(); ctx.ellipse(cx + ox * s, cy + oy * s, r * s, r * 0.52 * s, 0, 0, 7); ctx.fill();
    }
    ctx.restore();
  }
  // burung pulang
  ctx.strokeStyle = 'rgba(30,16,60,0.8)';
  ctx.lineWidth = 2.2; ctx.lineCap = 'round';
  for (let i = 0; i < 6; i++) {
    const bx = ((hash(i, 23, 8) * 1400 - t * (16 + i * 3)) % 1400 + 1400) % 1400 - 60;
    const by = 110 + hash(i, 29, 9) * 130 + Math.sin(t * 2 + i * 2) * 5;
    const flap = Math.sin(t * 7 + i * 1.7) * 5;
    ctx.beginPath();
    ctx.moveTo(bx - 10, by - flap); ctx.quadraticCurveTo(bx - 3, by + 3, bx, by);
    ctx.quadraticCurveTo(bx + 3, by + 3, bx + 10, by - flap);
    ctx.stroke();
  }
}

// ---------- pulau dan petak ----------
function boardCorners() {
  return {
    top: tileCenter(0, 0), right: tileCenter(COLS - 1, 0),
    bottom: tileCenter(COLS - 1, ROWS - 1), left: tileCenter(0, ROWS - 1),
  };
}
function drawIslandBase(ctx, t) {
  const c = boardCorners();
  const hw = BOARD.tw / 2, hh = BOARD.th / 2;
  const top = { x: c.top.x, y: c.top.y - hh };
  const right = { x: c.right.x + hw, y: c.right.y };
  const bottom = { x: c.bottom.x, y: c.bottom.y + hh };
  const left = { x: c.left.x - hw, y: c.left.y };
  // sisi tanah pulau
  const depth = 96;
  const tipX = (left.x + right.x) / 2 - 30, tipY = bottom.y + depth;
  const rock = ctx.createLinearGradient(0, left.y, 0, tipY);
  rock.addColorStop(0, '#7c4a3a');
  rock.addColorStop(0.4, '#5b3350');
  rock.addColorStop(1, '#2c1a44');
  ctx.fillStyle = rock;
  ctx.beginPath();
  ctx.moveTo(left.x, left.y);
  ctx.lineTo(bottom.x, bottom.y);
  ctx.lineTo(right.x, right.y);
  ctx.lineTo(right.x - 70, right.y + 52);
  ctx.lineTo(tipX + 90, tipY - 34);
  ctx.lineTo(tipX, tipY);
  ctx.lineTo(tipX - 120, tipY - 44);
  ctx.lineTo(left.x + 56, left.y + 58);
  ctx.closePath(); ctx.fill();
  // lapisan batu
  ctx.save();
  ctx.clip();
  for (let i = 0; i < 7; i++) {
    ctx.strokeStyle = 'rgba(255,190,140,' + (0.16 - i * 0.015) + ')';
    ctx.lineWidth = 7;
    ctx.beginPath();
    const yy = left.y + 26 + i * 17;
    ctx.moveTo(left.x - 10, yy - 40);
    ctx.quadraticCurveTo(tipX, yy + 66, right.x + 10, yy - 60);
    ctx.stroke();
  }
  // kristal menyala di perut pulau
  for (let i = 0; i < 9; i++) {
    const kx = left.x + 90 + hash(i, 31, 1) * (right.x - left.x - 180);
    const ky = bottom.y + 8 + hash(i, 37, 2) * 58;
    const glow = 0.55 + 0.45 * Math.sin(t * 2.2 + i * 1.9);
    ctx.save();
    ctx.shadowColor = '#67e8f9'; ctx.shadowBlur = 12 * glow;
    ctx.fillStyle = 'rgba(165,243,252,' + (0.5 + 0.4 * glow) + ')';
    ctx.beginPath();
    ctx.moveTo(kx, ky - 11); ctx.lineTo(kx + 5, ky); ctx.lineTo(kx, ky + 11); ctx.lineTo(kx - 5, ky);
    ctx.closePath(); ctx.fill();
    ctx.restore();
  }
  ctx.restore();
  // bibir pulau (rumput tepi)
  ctx.strokeStyle = 'rgba(74,222,128,0.85)';
  ctx.lineWidth = 5; ctx.lineJoin = 'round';
  ctx.beginPath();
  ctx.moveTo(top.x, top.y); ctx.lineTo(right.x, right.y);
  ctx.lineTo(bottom.x, bottom.y); ctx.lineTo(left.x, left.y);
  ctx.closePath(); ctx.stroke();
  // lentera gantung di bawah tepi pulau
  for (let i = 0; i < 7; i++) {
    const f = i / 6;
    const lx = left.x + (bottom.x - left.x) * f + 14;
    const ly = left.y + (bottom.y - left.y) * f + 12 + Math.sin(t * 1.6 + i) * 2;
    drawLantern(ctx, lx, ly, 0.72, t, i * 1.3);
    const rx = bottom.x + (right.x - bottom.x) * f - 14;
    const ry = bottom.y + (right.y - bottom.y) * f + 12 + Math.cos(t * 1.5 + i) * 2;
    drawLantern(ctx, rx, ry, 0.72, t, i * 1.7 + 2);
  }
}
function drawLantern(ctx, x, y, s, t, phase) {
  const flick = 0.82 + 0.18 * Math.sin(t * 6 + (phase || 0));
  ctx.save();
  const glow = ctx.createRadialGradient(x, y, 1, x, y, 34 * s);
  glow.addColorStop(0, 'rgba(253,224,71,' + 0.55 * flick + ')');
  glow.addColorStop(1, 'rgba(253,224,71,0)');
  ctx.fillStyle = glow;
  ctx.beginPath(); ctx.arc(x, y, 34 * s, 0, 7); ctx.fill();
  ctx.strokeStyle = '#78350f'; ctx.lineWidth = 1.6 * s;
  ctx.beginPath(); ctx.moveTo(x, y - 16 * s); ctx.lineTo(x, y - 9 * s); ctx.stroke();
  ctx.fillStyle = '#92400e';
  rr(ctx, x - 6 * s, y - 10 * s, 12 * s, 3.4 * s, 1.6 * s); ctx.fill();
  const body = ctx.createRadialGradient(x, y, 1, x, y, 10 * s);
  body.addColorStop(0, '#fff7cc');
  body.addColorStop(0.6, '#fbbf24');
  body.addColorStop(1, '#d97706');
  ctx.fillStyle = body;
  ctx.beginPath(); ctx.ellipse(x, y, 7.4 * s, 9.4 * s, 0, 0, 7); ctx.fill();
  ctx.strokeStyle = 'rgba(120,53,15,0.8)'; ctx.lineWidth = 1.1 * s;
  for (const off of [-4, 0, 4]) {
    ctx.beginPath();
    ctx.ellipse(x + off * s * 0.7, y, 3.4 * s, 9.2 * s, 0, -1.2, 1.2);
    ctx.stroke();
  }
  ctx.fillStyle = '#92400e';
  rr(ctx, x - 5 * s, y + 8.6 * s, 10 * s, 3 * s, 1.4 * s); ctx.fill();
  ctx.restore();
}

const TILE_COLORS = {
  '.': ['#57b06a', '#4da35f'], '=': ['#c9a877', '#bb9a68'],
  F: ['#3f9155', '#37854c'], H: ['#8d84b8', '#7d74a8'],
  '~': ['#38b6d9', '#2aa3c9'], B: ['#b8a88f', '#a8977c'],
  P: ['#4a3d7a', '#40336a'],
};
function drawTiles(ctx, world) {
  const sel = world.selected;
  let moveSet = null, attackSet = null;
  if (sel && sel.alive && world.phase === 'player' && !sel.acted) {
    if (!sel.moved) moveSet = world.reachable(sel).cost;
    attackSet = new Set(world.attackTiles(sel).map((p) => p.x + ',' + p.y));
  }
  for (let s = 0; s <= COLS + ROWS - 2; s++) {
    for (let x = 0; x < COLS; x++) {
      const y = s - x;
      if (y < 0 || y >= ROWS) continue;
      const c = tileCenter(x, y);
      const kind = MAP[y][x];
      const [c1, c2] = TILE_COLORS[kind];
      diamond(ctx, c.x, c.y, BOARD.tw - 2, BOARD.th - 2);
      const g = ctx.createLinearGradient(c.x, c.y - 23, c.x, c.y + 23);
      g.addColorStop(0, (x + y) % 2 ? c1 : c2);
      g.addColorStop(1, (x + y) % 2 ? c2 : c1);
      ctx.fillStyle = g; ctx.fill();
      ctx.strokeStyle = 'rgba(20,40,30,0.28)'; ctx.lineWidth = 1; ctx.stroke();
      if (kind === '=') { // batu jalan
        ctx.fillStyle = 'rgba(120,90,55,0.5)';
        for (let i = 0; i < 3; i++) {
          ctx.beginPath();
          ctx.ellipse(c.x - 22 + i * 22, c.y + (hash(x, y, i) - 0.5) * 12, 8, 4, 0, 0, 7);
          ctx.fill();
        }
      }
      if (kind === '.') { // rumput dan bunga
        ctx.strokeStyle = 'rgba(190,242,170,0.75)'; ctx.lineWidth = 1.6;
        for (let i = 0; i < 4; i++) {
          const gx = c.x - 26 + hash(x, y, i + 3) * 52;
          const gy = c.y - 8 + hash(x, y, i + 9) * 16;
          ctx.beginPath(); ctx.moveTo(gx, gy); ctx.lineTo(gx - 2, gy - 6);
          ctx.moveTo(gx + 3, gy); ctx.lineTo(gx + 5, gy - 7); ctx.stroke();
        }
        if (hash(x, y, 21) > 0.45) {
          const fx = c.x - 18 + hash(x, y, 22) * 36, fy = c.y - 4 + hash(x, y, 23) * 10;
          ctx.fillStyle = ['#fda4af', '#fde68a', '#f0abfc'][Math.floor(hash(x, y, 24) * 3)];
          for (let p = 0; p < 5; p++) {
            ctx.beginPath();
            ctx.arc(fx + Math.cos(p * 1.257) * 3.4, fy + Math.sin(p * 1.257) * 2.2, 2.6, 0, 7);
            ctx.fill();
          }
          ctx.fillStyle = '#fff7cc';
          ctx.beginPath(); ctx.arc(fx, fy, 2, 0, 7); ctx.fill();
        }
      }
      // highlight jangkauan: biru gerak, merah serangan
      const k = x + ',' + y;
      const inMove = moveSet && moveSet.has(k);
      const inAttack = attackSet && attackSet.has(k);
      if (inAttack && kind !== 'B') {
        diamond(ctx, c.x, c.y, BOARD.tw - 6, BOARD.th - 6);
        ctx.fillStyle = inMove ? 'rgba(192,132,252,0.5)' : 'rgba(220,38,38,0.52)';
        ctx.fill();
        ctx.strokeStyle = 'rgba(254,202,202,0.95)'; ctx.lineWidth = 2.2; ctx.stroke();
      }
      if (inMove) {
        diamond(ctx, c.x, c.y, BOARD.tw - 10, BOARD.th - 10);
        ctx.fillStyle = 'rgba(37,99,235,0.58)';
        ctx.fill();
        ctx.strokeStyle = 'rgba(191,219,254,1)'; ctx.lineWidth = 2.6; ctx.stroke();
        ctx.fillStyle = 'rgba(219,234,254,0.95)';
        ctx.beginPath(); ctx.arc(c.x, c.y, 3.4, 0, 7); ctx.fill();
      }
    }
  }
  // kursor keyboard / hover
  const cur = world.hover || world.cursor;
  if (cur && world.phase === 'player') {
    const c = tileCenter(cur.x, cur.y);
    diamond(ctx, c.x, c.y, BOARD.tw - 4, BOARD.th - 4);
    ctx.strokeStyle = 'rgba(255,255,255,0.95)'; ctx.lineWidth = 2.4; ctx.stroke();
    diamond(ctx, c.x, c.y, BOARD.tw + 4, BOARD.th + 4);
    ctx.strokeStyle = 'rgba(253,224,71,0.65)'; ctx.lineWidth = 1.6; ctx.stroke();
  }
  // jalur pratinjau ke petak hover
  if (sel && !sel.moved && !sel.acted && world.hover && moveSet
    && moveSet.has(world.hover.x + ',' + world.hover.y)) {
    const path = world.pathTo(sel, world.hover.x, world.hover.y);
    ctx.fillStyle = '#fef08a';
    for (const p of path) {
      const c = tileCenter(p.x, p.y);
      ctx.beginPath(); ctx.arc(c.x, c.y, 4.6, 0, 7); ctx.fill();
      ctx.strokeStyle = '#b45309'; ctx.lineWidth = 1.4; ctx.stroke();
    }
  }
}

// ---------- dekor medan, benteng, portal ----------
function drawTree(ctx, x, y, s, t, phase) {
  ctx.save();
  ctx.fillStyle = 'rgba(20,30,20,0.3)';
  ctx.beginPath(); ctx.ellipse(x, y + 2, 15 * s, 5 * s, 0, 0, 7); ctx.fill();
  ctx.fillStyle = '#6b4226';
  ctx.fillRect(x - 2.6 * s, y - 16 * s, 5.2 * s, 17 * s);
  const sway = Math.sin(t * 1.3 + phase) * 1.6;
  const layers = [[0, -30, 21], [-12, -20, 15], [12, -21, 16], [0, -44, 15]];
  for (const [ox, oy, r] of layers) {
    const g = ctx.createRadialGradient(x + ox * s - 4, y + oy * s - 5, 2, x + ox * s, y + oy * s, r * s);
    g.addColorStop(0, '#7ed491'); g.addColorStop(0.6, '#3f9e57'); g.addColorStop(1, '#276b3c');
    ctx.fillStyle = g;
    ctx.beginPath(); ctx.arc(x + (ox + sway) * s, y + oy * s, r * s, 0, 7); ctx.fill();
  }
  ctx.fillStyle = 'rgba(253,224,71,0.9)';
  for (let i = 0; i < 4; i++) {
    ctx.beginPath();
    ctx.arc(x + (hash(i, phase * 10, 1) - 0.5) * 30 * s, y - (18 + hash(i, phase * 10, 2) * 26) * s, 1.9 * s, 0, 7);
    ctx.fill();
  }
  ctx.restore();
}
function drawCrystal(ctx, x, y, s, t, phase) {
  ctx.save();
  ctx.fillStyle = 'rgba(30,20,60,0.35)';
  ctx.beginPath(); ctx.ellipse(x, y + 2, 17 * s, 5.5 * s, 0, 0, 7); ctx.fill();
  const glow = 0.6 + 0.4 * Math.sin(t * 2 + phase);
  ctx.shadowColor = '#c084fc'; ctx.shadowBlur = 14 * glow;
  const shards = [[0, 34, 9], [-13, 22, 6.5], [13, 25, 7], [-6, 15, 5]];
  for (const [ox, hgt, w] of shards) {
    const g = ctx.createLinearGradient(x + ox * s, y - hgt * s, x + ox * s, y);
    g.addColorStop(0, '#f0abfc'); g.addColorStop(0.55, '#a855f7'); g.addColorStop(1, '#6d28d9');
    ctx.fillStyle = g;
    ctx.beginPath();
    ctx.moveTo(x + ox * s, y - hgt * s);
    ctx.lineTo(x + (ox + w) * s, y - hgt * 0.32 * s);
    ctx.lineTo(x + (ox + w * 0.6) * s, y);
    ctx.lineTo(x + (ox - w * 0.6) * s, y);
    ctx.lineTo(x + (ox - w) * s, y - hgt * 0.32 * s);
    ctx.closePath(); ctx.fill();
    ctx.strokeStyle = 'rgba(250,245,255,0.75)'; ctx.lineWidth = 1;
    ctx.beginPath(); ctx.moveTo(x + ox * s, y - hgt * s); ctx.lineTo(x + ox * s, y); ctx.stroke();
  }
  ctx.restore();
}
function drawPond(ctx, c, t, x, y) {
  ctx.save();
  diamond(ctx, c.x, c.y, BOARD.tw - 14, BOARD.th - 12);
  const g = ctx.createLinearGradient(c.x, c.y - 18, c.x, c.y + 18);
  g.addColorStop(0, '#7dd3fc'); g.addColorStop(1, '#0284c7');
  ctx.fillStyle = g; ctx.fill();
  ctx.strokeStyle = 'rgba(224,242,254,0.8)'; ctx.lineWidth = 1.6; ctx.stroke();
  ctx.strokeStyle = 'rgba(255,255,255,0.55)'; ctx.lineWidth = 1.6;
  for (let i = 0; i < 3; i++) {
    const rx = 12 + ((t * 9 + i * 13 + hash(x, y, i) * 10) % 26);
    ctx.globalAlpha = 1 - rx / 40;
    ctx.beginPath(); ctx.ellipse(c.x, c.y, rx, rx * 0.42, 0, 0, 7); ctx.stroke();
  }
  ctx.globalAlpha = 1;
  ctx.fillStyle = 'rgba(255,255,255,0.85)';
  ctx.beginPath(); ctx.ellipse(c.x - 16, c.y - 6, 11, 3.4, -0.4, 0, 7); ctx.fill();
  ctx.restore();
}
function drawPortal(ctx, c, t, phase) {
  ctx.save();
  const pulse = 0.75 + 0.25 * Math.sin(t * 2.6 + phase);
  const glow = ctx.createRadialGradient(c.x, c.y - 30, 2, c.x, c.y - 30, 52);
  glow.addColorStop(0, 'rgba(168,85,247,' + 0.5 * pulse + ')');
  glow.addColorStop(1, 'rgba(88,28,135,0)');
  ctx.fillStyle = glow;
  ctx.beginPath(); ctx.arc(c.x, c.y - 30, 52, 0, 7); ctx.fill();
  // pusaran gelap
  for (let i = 0; i < 3; i++) {
    ctx.strokeStyle = ['rgba(192,132,252,0.9)', 'rgba(124,58,237,0.85)', 'rgba(49,24,94,0.95)'][i];
    ctx.lineWidth = 5 - i;
    ctx.beginPath();
    ctx.ellipse(c.x, c.y - 32, (21 - i * 5) * pulse, (30 - i * 6) * pulse, Math.sin(t + phase) * 0.14, t * (1.4 + i * 0.5) + phase, t * (1.4 + i * 0.5) + phase + 4.4);
    ctx.stroke();
  }
  ctx.fillStyle = '#12082e';
  ctx.beginPath(); ctx.ellipse(c.x, c.y - 32, 9, 15, 0, 0, 7); ctx.fill();
  ctx.fillStyle = '#e9d5ff';
  for (let i = 0; i < 5; i++) {
    const a = t * 2 + i * 1.26 + phase;
    ctx.beginPath();
    ctx.arc(c.x + Math.cos(a) * 24, c.y - 32 + Math.sin(a) * 30, 1.9, 0, 7);
    ctx.fill();
  }
  ctx.restore();
}
function drawFortress(ctx, world, t) {
  const c = tileCenter(0, 3);
  const x = c.x - 6, baseY = c.y + 26;
  ctx.save();
  ctx.translate(x, baseY); ctx.scale(0.78, 0.78); ctx.translate(-x, -baseY);
  ctx.fillStyle = 'rgba(20,16,40,0.4)';
  ctx.beginPath(); ctx.ellipse(x, baseY + 4, 62, 15, 0, 0, 7); ctx.fill();
  // cahaya lentera raksasa
  const flick = 0.85 + 0.15 * Math.sin(t * 5.2);
  const glow = ctx.createRadialGradient(x, baseY - 168, 4, x, baseY - 168, 150);
  glow.addColorStop(0, 'rgba(253,224,71,' + 0.5 * flick + ')');
  glow.addColorStop(1, 'rgba(253,224,71,0)');
  ctx.fillStyle = glow;
  ctx.beginPath(); ctx.arc(x, baseY - 168, 150, 0, 7); ctx.fill();
  // menara batu
  const stone = ctx.createLinearGradient(x - 40, 0, x + 40, 0);
  stone.addColorStop(0, '#8a7a63'); stone.addColorStop(0.45, '#c9b896'); stone.addColorStop(1, '#77664f');
  ctx.fillStyle = stone;
  ctx.beginPath();
  ctx.moveTo(x - 40, baseY); ctx.lineTo(x - 31, baseY - 118);
  ctx.lineTo(x + 31, baseY - 118); ctx.lineTo(x + 40, baseY);
  ctx.closePath(); ctx.fill();
  ctx.strokeStyle = 'rgba(70,54,36,0.55)'; ctx.lineWidth = 1.4;
  for (let i = 1; i < 6; i++) {
    const yy = baseY - i * 19, wdt = 40 - i * 1.6;
    ctx.beginPath(); ctx.moveTo(x - wdt, yy); ctx.lineTo(x + wdt, yy); ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(x + (i % 2 ? -14 : 8), yy); ctx.lineTo(x + (i % 2 ? -14 : 8), yy + 19);
    ctx.moveTo(x + (i % 2 ? 16 : -22), yy); ctx.lineTo(x + (i % 2 ? 16 : -22), yy + 19);
    ctx.stroke();
  }
  // pintu dan jendela menyala
  ctx.fillStyle = '#4a3220';
  ctx.beginPath();
  ctx.moveTo(x - 11, baseY); ctx.lineTo(x - 11, baseY - 30);
  ctx.quadraticCurveTo(x, baseY - 44, x + 11, baseY - 30);
  ctx.lineTo(x + 11, baseY); ctx.closePath(); ctx.fill();
  ctx.fillStyle = '#fbbf24';
  rr(ctx, x - 20, baseY - 84, 9, 14, 4); ctx.fill();
  rr(ctx, x + 12, baseY - 96, 9, 14, 4); ctx.fill();
  // balkon dan atap
  ctx.fillStyle = '#6d5638';
  rr(ctx, x - 42, baseY - 130, 84, 14, 4); ctx.fill();
  for (let i = 0; i < 6; i++) ctx.fillRect(x - 40 + i * 14.5, baseY - 140, 8, 11);
  const roof = ctx.createLinearGradient(x - 46, 0, x + 46, 0);
  roof.addColorStop(0, '#9a3412'); roof.addColorStop(0.5, '#ea580c'); roof.addColorStop(1, '#7c2d12');
  ctx.fillStyle = roof;
  ctx.beginPath();
  ctx.moveTo(x - 47, baseY - 138); ctx.lineTo(x, baseY - 196); ctx.lineTo(x + 47, baseY - 138);
  ctx.closePath(); ctx.fill();
  ctx.strokeStyle = 'rgba(124,45,18,0.7)'; ctx.lineWidth = 2;
  for (let i = 1; i < 4; i++) {
    ctx.beginPath();
    ctx.moveTo(x - 47 + i * 11, baseY - 138 - i * 2);
    ctx.lineTo(x, baseY - 196 + i * 13);
    ctx.lineTo(x + 47 - i * 11, baseY - 138 - i * 2);
    ctx.stroke();
  }
  // lentera raksasa di puncak + bendera
  drawLantern(ctx, x, baseY - 168, 1.85, t, 0.7);
  ctx.strokeStyle = '#78350f'; ctx.lineWidth = 2.6;
  ctx.beginPath(); ctx.moveTo(x, baseY - 196); ctx.lineTo(x, baseY - 216); ctx.stroke();
  ctx.fillStyle = '#f59e0b';
  ctx.beginPath();
  ctx.moveTo(x, baseY - 216);
  ctx.quadraticCurveTo(x + 20, baseY - 212 + Math.sin(t * 4) * 2, x + 34, baseY - 206);
  ctx.quadraticCurveTo(x + 18, baseY - 202, x, baseY - 198);
  ctx.closePath(); ctx.fill();
  ctx.fillStyle = '#fff7cc';
  ctx.beginPath(); ctx.arc(x + 11, baseY - 207, 4.4, 0, 7); ctx.fill();
  // renteng lentera dari menara
  for (let i = 1; i <= 4; i++) {
    const lx = x + i * 30, ly = baseY - 132 + Math.sin(i * 1.2) * 7 + i * 5;
    ctx.strokeStyle = 'rgba(120,80,40,0.75)'; ctx.lineWidth = 1.4;
    ctx.beginPath(); ctx.moveTo(x + (i - 1) * 30, baseY - 138 + (i - 1) * 5); ctx.lineTo(lx, ly - 12); ctx.stroke();
    drawLantern(ctx, lx, ly, 0.62, t, i * 1.4);
  }
  ctx.restore();
  // label + HP benteng di kanan menara
  const frac = Math.max(0, world.fortHp / FORT_MAX_HP);
  panel(ctx, x + 34, baseY - 150, 122, 32, 'rgba(24,16,52,0.85)');
  text(ctx, 'BENTENG ' + world.fortHp + '/' + FORT_MAX_HP, x + 95, baseY - 141, 13, '#fde68a', 'center', 800);
  rr(ctx, x + 45, baseY - 131, 100, 7, 3.5);
  ctx.fillStyle = 'rgba(255,255,255,0.22)'; ctx.fill();
  rr(ctx, x + 45, baseY - 131, 100 * frac, 7, 3.5);
  ctx.fillStyle = frac > 0.35 ? '#fbbf24' : '#ef4444'; ctx.fill();
}
function drawDecor(ctx, world, t) {
  // digambar urut kedalaman bersama unit di render utama; di sini per petak
  const items = [];
  for (let y = 0; y < ROWS; y++) for (let x = 0; x < COLS; x++) {
    const kind = MAP[y][x];
    if (kind === 'F' || kind === 'H' || kind === '~' || kind === 'P') {
      items.push({ depth: x + y, kind, x, y });
    }
  }
  return items;
}
function drawDecorItem(ctx, item, t) {
  const c = tileCenter(item.x, item.y);
  if (item.kind === 'F') {
    drawTree(ctx, c.x - 17, c.y + 4, 0.92, t, item.x * 2 + item.y);
    drawTree(ctx, c.x + 19, c.y - 2, 0.72, t, item.x + item.y * 3);
    drawLantern(ctx, c.x + 2, c.y - 26, 0.55, t, item.x * 1.7 + item.y);
  } else if (item.kind === 'H') {
    drawCrystal(ctx, c.x, c.y + 6, 0.95, t, item.x * 2.3 + item.y);
  } else if (item.kind === '~') {
    drawPond(ctx, c, t, item.x, item.y);
  } else if (item.kind === 'P') {
    drawPortal(ctx, c, t, item.x + item.y * 1.9);
  }
}

// ---------- unit ----------
function hpBar(ctx, x, y, w, frac, color) {
  rr(ctx, x - w / 2 - 1.5, y - 1.5, w + 3, 9, 4);
  ctx.fillStyle = 'rgba(12,8,32,0.85)'; ctx.fill();
  rr(ctx, x - w / 2, y, w, 6, 3);
  ctx.fillStyle = 'rgba(255,255,255,0.28)'; ctx.fill();
  if (frac > 0) {
    rr(ctx, x - w / 2, y, Math.max(5, w * frac), 6, 3);
    ctx.fillStyle = color; ctx.fill();
  }
}
function drawHero(ctx, u, t) {
  const bob = Math.sin(t * 2.6 + u.bobSeed) * 1.8;
  const x = u.px + u.lungeX, y = u.py + u.lungeY + bob;
  ctx.save();
  if (u.acted) ctx.globalAlpha = 0.62;
  ctx.fillStyle = 'rgba(20,20,50,0.38)';
  ctx.beginPath(); ctx.ellipse(u.px, u.py + 4, 21, 7, 0, 0, 7); ctx.fill();
  // jubah
  const cloak = ctx.createLinearGradient(x - 18, y - 46, x + 18, y);
  cloak.addColorStop(0, u.color); cloak.addColorStop(1, shade(u.color, -46));
  ctx.fillStyle = u.flash > 0 ? '#fef9c3' : cloak;
  ctx.beginPath();
  ctx.moveTo(x - 8, y - 44);
  ctx.quadraticCurveTo(x - 21, y - 22, x - 18, y + 2);
  ctx.quadraticCurveTo(x - 9, y - 3, x, y + 2);
  ctx.quadraticCurveTo(x + 9, y - 3, x + 18, y + 2);
  ctx.quadraticCurveTo(x + 21, y - 22, x + 8, y - 44);
  ctx.closePath(); ctx.fill();
  ctx.strokeStyle = 'rgba(15,10,40,0.5)'; ctx.lineWidth = 1.4; ctx.stroke();
  // sabuk dan lambang lentera di dada
  ctx.fillStyle = u.trim;
  ctx.fillRect(x - 11, y - 24, 22, 4.4);
  drawLantern(ctx, x, y - 32, 0.42, t, u.bobSeed);
  // kepala
  ctx.fillStyle = u.flash > 0 ? '#fff' : '#ffd9b3';
  ctx.beginPath(); ctx.arc(x, y - 52, 11.5, 0, 7); ctx.fill();
  ctx.strokeStyle = 'rgba(120,72,40,0.55)'; ctx.lineWidth = 1.2; ctx.stroke();
  // mata dan senyum
  ctx.fillStyle = '#26203d';
  ctx.beginPath(); ctx.arc(x - 4, y - 52, 1.7, 0, 7); ctx.arc(x + 4, y - 52, 1.7, 0, 7); ctx.fill();
  ctx.strokeStyle = '#9a5a34'; ctx.lineWidth = 1.5;
  ctx.beginPath(); ctx.arc(x, y - 48.5, 3.6, 0.25, Math.PI - 0.25); ctx.stroke();
  ctx.fillStyle = 'rgba(251,113,133,0.55)';
  ctx.beginPath(); ctx.arc(x - 7.6, y - 48, 2.6, 0, 7); ctx.arc(x + 7.6, y - 48, 2.6, 0, 7); ctx.fill();
  // penutup kepala per peran
  if (u.type === 'ksatria') {
    ctx.fillStyle = '#c7d2fe';
    ctx.beginPath(); ctx.arc(x, y - 55, 12.4, Math.PI, 0); ctx.fill();
    ctx.fillRect(x - 12.4, y - 56, 24.8, 3.6);
    ctx.fillStyle = '#f59e0b';
    ctx.beginPath();
    ctx.moveTo(x, y - 70); ctx.quadraticCurveTo(x + 13, y - 66, x + 15, y - 56);
    ctx.quadraticCurveTo(x + 6, y - 60, x, y - 62); ctx.closePath(); ctx.fill();
  } else if (u.type === 'pemanah') {
    ctx.fillStyle = '#166534';
    ctx.beginPath();
    ctx.moveTo(x - 12, y - 52); ctx.quadraticCurveTo(x, y - 74, x + 12, y - 52);
    ctx.quadraticCurveTo(x, y - 58, x - 12, y - 52); ctx.closePath(); ctx.fill();
    ctx.strokeStyle = '#fbbf24'; ctx.lineWidth = 2;
    ctx.beginPath(); ctx.moveTo(x + 9, y - 62); ctx.lineTo(x + 17, y - 72); ctx.stroke();
    ctx.fillStyle = '#fde68a';
    ctx.beginPath(); ctx.arc(x + 18, y - 73, 3, 0, 7); ctx.fill();
  } else if (u.type === 'penyihir') {
    ctx.fillStyle = '#6d28d9';
    ctx.beginPath();
    ctx.moveTo(x - 15, y - 56); ctx.lineTo(x + 3, y - 86); ctx.lineTo(x + 14, y - 56);
    ctx.closePath(); ctx.fill();
    ctx.fillStyle = '#4c1d95';
    ctx.beginPath(); ctx.ellipse(x, y - 56, 16, 4.6, 0, 0, 7); ctx.fill();
    ctx.fillStyle = '#fde68a';
    star(ctx, x + 1, y - 70, 4.6);
  } else if (u.type === 'penyembuh') {
    ctx.strokeStyle = '#99f6e4'; ctx.lineWidth = 3.4;
    ctx.beginPath(); ctx.arc(x, y - 58, 10.5, Math.PI * 1.05, Math.PI * 1.95); ctx.stroke();
    ctx.fillStyle = '#5eead4';
    ctx.beginPath(); ctx.arc(x, y - 69, 4, 0, 7); ctx.fill();
    ctx.fillStyle = '#f0fdfa';
    ctx.beginPath(); ctx.arc(x - 9, y - 60, 3, 0, 7); ctx.arc(x + 9, y - 60, 3, 0, 7); ctx.fill();
  } else { // penjaga lentera: ikat kepala oranye
    ctx.fillStyle = '#ea580c';
    ctx.beginPath(); ctx.arc(x, y - 56, 11.8, Math.PI, 0); ctx.fill();
    ctx.fillRect(x - 11.8, y - 57.5, 23.6, 4);
    ctx.strokeStyle = '#c2410c'; ctx.lineWidth = 3;
    ctx.beginPath(); ctx.moveTo(x + 11, y - 55); ctx.quadraticCurveTo(x + 19, y - 46, x + 16, y - 36); ctx.stroke();
  }
  // senjata di tangan kanan
  const hx = x + 17, hy = y - 30;
  ctx.strokeStyle = '#ffd9b3'; ctx.lineWidth = 5; ctx.lineCap = 'round';
  ctx.beginPath(); ctx.moveTo(x + 10, y - 36); ctx.lineTo(hx, hy); ctx.stroke();
  if (u.weapon === 'pedang') {
    ctx.strokeStyle = '#e2e8f0'; ctx.lineWidth = 4.4;
    ctx.beginPath(); ctx.moveTo(hx, hy); ctx.lineTo(hx + 15, hy - 24); ctx.stroke();
    ctx.strokeStyle = '#f59e0b'; ctx.lineWidth = 3.4;
    ctx.beginPath(); ctx.moveTo(hx - 5, hy - 4); ctx.lineTo(hx + 6, hy + 3); ctx.stroke();
    // perisai kiri
    ctx.fillStyle = '#3b82f6';
    ctx.beginPath();
    ctx.moveTo(x - 22, y - 40); ctx.lineTo(x - 8, y - 40); ctx.lineTo(x - 9, y - 20);
    ctx.quadraticCurveTo(x - 15, y - 13, x - 21, y - 20); ctx.closePath(); ctx.fill();
    ctx.strokeStyle = '#dbeafe'; ctx.lineWidth = 2; ctx.stroke();
    ctx.fillStyle = '#fbbf24'; star(ctx, x - 15, y - 30, 4.6);
  } else if (u.weapon === 'busur') {
    ctx.strokeStyle = '#92400e'; ctx.lineWidth = 3.6;
    ctx.beginPath(); ctx.arc(hx + 3, hy - 8, 17, -1.25, 1.25); ctx.stroke();
    ctx.strokeStyle = 'rgba(255,255,255,0.85)'; ctx.lineWidth = 1.3;
    const bx = hx + 3 + Math.cos(1.25) * 17;
    ctx.beginPath(); ctx.moveTo(bx, hy - 8 - Math.sin(1.25) * 17); ctx.lineTo(bx, hy - 8 + Math.sin(1.25) * 17); ctx.stroke();
    ctx.strokeStyle = '#fde68a'; ctx.lineWidth = 2.2;
    ctx.beginPath(); ctx.moveTo(hx - 4, hy - 8); ctx.lineTo(hx + 16, hy - 8); ctx.stroke();
  } else if (u.weapon === 'lentera') {
    ctx.strokeStyle = '#78350f'; ctx.lineWidth = 3.4;
    ctx.beginPath(); ctx.moveTo(hx - 4, hy + 8); ctx.lineTo(hx + 8, hy - 22); ctx.stroke();
    drawLantern(ctx, hx + 10, hy - 30, 0.95, t, u.bobSeed + 3);
  } else { // tongkat
    ctx.strokeStyle = '#7c4a21'; ctx.lineWidth = 3.6;
    ctx.beginPath(); ctx.moveTo(hx - 3, hy + 10); ctx.lineTo(hx + 7, hy - 26); ctx.stroke();
    const orbColor = u.type === 'penyembuh' ? '#5eead4' : '#e879f9';
    ctx.save();
    ctx.shadowColor = orbColor; ctx.shadowBlur = 15;
    ctx.fillStyle = orbColor;
    ctx.beginPath(); ctx.arc(hx + 8, hy - 31, 6.4, 0, 7); ctx.fill();
    ctx.fillStyle = '#ffffff';
    ctx.beginPath(); ctx.arc(hx + 6, hy - 33, 2.2, 0, 7); ctx.fill();
    ctx.restore();
  }
  ctx.restore();
}
function star(ctx, x, y, r) {
  ctx.beginPath();
  for (let i = 0; i < 10; i++) {
    const a = -Math.PI / 2 + i * Math.PI / 5;
    const rad = i % 2 ? r * 0.45 : r;
    const px = x + Math.cos(a) * rad, py = y + Math.sin(a) * rad;
    if (i === 0) ctx.moveTo(px, py); else ctx.lineTo(px, py);
  }
  ctx.closePath(); ctx.fill();
}
function shade(hex, amt) {
  const n = parseInt(hex.slice(1), 16);
  const r = Math.max(0, Math.min(255, (n >> 16) + amt));
  const g = Math.max(0, Math.min(255, ((n >> 8) & 255) + amt));
  const b = Math.max(0, Math.min(255, (n & 255) + amt));
  return 'rgb(' + r + ',' + g + ',' + b + ')';
}
function drawEnemy(ctx, u, t) {
  const s = u.size;
  const bob = Math.sin(t * 3.1 + u.bobSeed * 1.7) * 2.4;
  const x = u.px + u.lungeX, y = u.py + u.lungeY + bob;
  ctx.save();
  ctx.fillStyle = 'rgba(10,6,30,0.45)';
  ctx.beginPath(); ctx.ellipse(u.px, u.py + 5, 22 * s, 7.5 * s, 0, 0, 7); ctx.fill();
  // kabut di kaki
  ctx.fillStyle = 'rgba(76,58,140,0.4)';
  for (let i = 0; i < 3; i++) {
    ctx.beginPath();
    ctx.ellipse(x - 13 * s + i * 13 * s, y + 2, 11 * s, 4.4 * s, 0, 0, 7);
    ctx.fill();
  }
  // badan bayangan bergerigi
  const body = ctx.createLinearGradient(x, y - 58 * s, x, y);
  body.addColorStop(0, shade(u.color, 34));
  body.addColorStop(0.55, u.color);
  body.addColorStop(1, 'rgba(18,12,44,0.92)');
  ctx.fillStyle = u.flash > 0 ? '#c4b5fd' : body;
  ctx.beginPath();
  ctx.moveTo(x - 19 * s, y + 2);
  ctx.quadraticCurveTo(x - 23 * s, y - 30 * s, x - 11 * s, y - 48 * s);
  ctx.quadraticCurveTo(x, y - 60 * s, x + 11 * s, y - 48 * s);
  ctx.quadraticCurveTo(x + 23 * s, y - 30 * s, x + 19 * s, y + 2);
  for (let i = 0; i < 5; i++) {
    const fx = x + 15 * s - i * 7.5 * s;
    ctx.lineTo(fx - 3.4 * s, y - (5 + (i % 2) * 4) * s);
    ctx.lineTo(fx - 7 * s, y + 2);
  }
  ctx.closePath(); ctx.fill();
  ctx.strokeStyle = 'rgba(167,139,250,0.55)'; ctx.lineWidth = 1.6; ctx.stroke();
  // tanduk / mahkota per tipe
  ctx.fillStyle = u.flash > 0 ? '#c4b5fd' : shade(u.color, 22);
  if (u.type === 'raja') {
    ctx.fillStyle = '#fbbf24';
    ctx.beginPath();
    ctx.moveTo(x - 14 * s, y - 54 * s);
    ctx.lineTo(x - 14 * s, y - 70 * s); ctx.lineTo(x - 6 * s, y - 60 * s);
    ctx.lineTo(x, y - 74 * s); ctx.lineTo(x + 6 * s, y - 60 * s);
    ctx.lineTo(x + 14 * s, y - 70 * s); ctx.lineTo(x + 14 * s, y - 54 * s);
    ctx.closePath(); ctx.fill();
    ctx.fillStyle = '#f43f5e';
    ctx.beginPath(); ctx.arc(x, y - 60 * s, 3.6 * s, 0, 7); ctx.fill();
  } else if (u.type === 'raksasa' || u.type === 'serigala') {
    for (const dir of [-1, 1]) {
      ctx.beginPath();
      ctx.moveTo(x + dir * 9 * s, y - 52 * s);
      ctx.quadraticCurveTo(x + dir * 21 * s, y - 62 * s, x + dir * 19 * s, y - 44 * s);
      ctx.quadraticCurveTo(x + dir * 13 * s, y - 47 * s, x + dir * 10 * s, y - 44 * s);
      ctx.closePath(); ctx.fill();
    }
  } else if (u.type === 'pemanahGelap') {
    ctx.beginPath();
    ctx.moveTo(x - 13 * s, y - 48 * s);
    ctx.quadraticCurveTo(x, y - 68 * s, x + 13 * s, y - 48 * s);
    ctx.quadraticCurveTo(x, y - 55 * s, x - 13 * s, y - 48 * s);
    ctx.closePath(); ctx.fill();
  }
  // mata menyala dan mulut
  ctx.save();
  ctx.shadowColor = u.eye; ctx.shadowBlur = 11;
  ctx.fillStyle = u.eye;
  const eyeY = y - 42 * s;
  ctx.beginPath();
  ctx.ellipse(x - 6.4 * s, eyeY, 3.1 * s, 4.2 * s, 0.25, 0, 7);
  ctx.ellipse(x + 6.4 * s, eyeY, 3.1 * s, 4.2 * s, -0.25, 0, 7);
  ctx.fill();
  ctx.restore();
  ctx.strokeStyle = 'rgba(233,213,255,0.85)'; ctx.lineWidth = 1.7 * s;
  ctx.beginPath(); ctx.arc(x, y - 31 * s, 6 * s, 0.3, Math.PI - 0.3); ctx.stroke();
  ctx.fillStyle = '#f5f3ff';
  for (const off of [-4.4, 0, 4.4]) {
    ctx.beginPath();
    ctx.moveTo(x + (off - 1.6) * s, y - 27.4 * s);
    ctx.lineTo(x + off * s, y - 22.6 * s);
    ctx.lineTo(x + (off + 1.6) * s, y - 27.4 * s);
    ctx.closePath(); ctx.fill();
  }
  // cakar / senjata
  ctx.strokeStyle = u.flash > 0 ? '#c4b5fd' : shade(u.color, 40);
  ctx.lineWidth = 5 * s; ctx.lineCap = 'round';
  ctx.beginPath(); ctx.moveTo(x - 15 * s, y - 30 * s); ctx.lineTo(x - 24 * s, y - 14 * s); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(x + 15 * s, y - 30 * s); ctx.lineTo(x + 24 * s, y - 14 * s); ctx.stroke();
  ctx.strokeStyle = '#e9d5ff'; ctx.lineWidth = 2 * s;
  for (const dir of [-1, 1]) {
    for (let i = 0; i < 3; i++) {
      ctx.beginPath();
      ctx.moveTo(x + dir * 24 * s, y - 14 * s);
      ctx.lineTo(x + dir * (28 + i * 2.4) * s, y - (7 - i * 3.4) * s);
      ctx.stroke();
    }
  }
  if (u.type === 'pemanahGelap') {
    ctx.strokeStyle = '#a78bfa'; ctx.lineWidth = 3;
    ctx.beginPath(); ctx.arc(x + 26 * s, y - 26 * s, 15 * s, -1.2, 1.2); ctx.stroke();
  }
  if (u.type === 'raja') {
    ctx.strokeStyle = '#312e81'; ctx.lineWidth = 4;
    ctx.beginPath(); ctx.moveTo(x + 22 * s, y - 8 * s); ctx.lineTo(x + 30 * s, y - 52 * s); ctx.stroke();
    ctx.save();
    ctx.shadowColor = '#f43f5e'; ctx.shadowBlur = 16;
    ctx.fillStyle = '#fb7185';
    ctx.beginPath(); ctx.arc(x + 31 * s, y - 57 * s, 6.6 * s, 0, 7); ctx.fill();
    ctx.restore();
  }
  ctx.restore();
}

// ---------- cincin, label, efek ----------
function drawUnitOverlays(ctx, world, t) {
  const sel = world.selected;
  const targets = sel && !sel.acted && world.phase === 'player' ? world.targetsInRange(sel) : [];
  const heals = sel && !sel.acted && world.phase === 'player' ? world.healTargets(sel) : [];
  for (const u of world.allUnits()) {
    const c = { x: u.px, y: u.py };
    if (sel && u.id === sel.id) {
      const pulse = 1 + Math.sin(t * 5) * 0.06;
      diamond(ctx, c.x, c.y + 2, BOARD.tw * 0.86 * pulse, BOARD.th * 0.86 * pulse);
      ctx.strokeStyle = '#fde047'; ctx.lineWidth = 3.4; ctx.stroke();
      diamond(ctx, c.x, c.y + 2, BOARD.tw * 0.7 * pulse, BOARD.th * 0.7 * pulse);
      ctx.strokeStyle = 'rgba(253,224,71,0.55)'; ctx.lineWidth = 2; ctx.stroke();
    }
    if (targets.some((e) => e.id === u.id)) {
      const pulse = 1 + Math.sin(t * 6) * 0.08;
      ctx.strokeStyle = '#ef4444'; ctx.lineWidth = 3.2;
      ctx.beginPath(); ctx.ellipse(c.x, c.y + 2, 30 * pulse, 13 * pulse, 0, 0, 7); ctx.stroke();
      ctx.strokeStyle = '#fca5a5'; ctx.lineWidth = 2.4;
      const cy = c.y - 44 * u.size;
      ctx.beginPath(); ctx.arc(c.x, cy, 15 * pulse, 0, 7); ctx.stroke();
      ctx.beginPath();
      ctx.moveTo(c.x - 21 * pulse, cy); ctx.lineTo(c.x - 9 * pulse, cy);
      ctx.moveTo(c.x + 9 * pulse, cy); ctx.lineTo(c.x + 21 * pulse, cy);
      ctx.moveTo(c.x, cy - 21 * pulse); ctx.lineTo(c.x, cy - 9 * pulse);
      ctx.moveTo(c.x, cy + 9 * pulse); ctx.lineTo(c.x, cy + 21 * pulse);
      ctx.stroke();
    }
    if (heals.some((h) => h.id === u.id)) {
      ctx.strokeStyle = '#2dd4bf'; ctx.lineWidth = 3.2;
      ctx.beginPath(); ctx.ellipse(c.x, c.y + 2, 30, 13, 0, 0, 7); ctx.stroke();
      text(ctx, '+ SEMBUH', c.x, c.y - 88, 13, '#5eead4', 'center', 800);
    }
  }
}
function drawUnitTags(ctx, world, t) {
  const sel = world.selected;
  if (sel && !sel.acted && world.phase === 'player') {
    for (const u of world.targetsInRange(sel)) {
      const est = Math.max(1, sel.atk + TERRAIN[MAP[sel.y][sel.x]].atk - u.def - TERRAIN[MAP[u.y][u.x]].def);
      const ly = u.py - 44 * u.size - 58;
      panel(ctx, u.px - 36, ly - 11, 72, 22, 'rgba(69,10,10,0.92)');
      text(ctx, 'SERANG -' + est, u.px, ly, 12, '#fecaca', 'center', 800);
    }
  }
  for (const u of world.allUnits()) {
    const topY = u.py - (u.side === 'hero' ? 96 : 78 * u.size) + Math.sin(t * 2.6 + u.bobSeed) * 1.8;
    const frac = Math.max(0, u.hp / u.maxHp);
    const color = u.side === 'hero'
      ? (frac > 0.5 ? '#4ade80' : frac > 0.25 ? '#facc15' : '#ef4444')
      : (frac > 0.5 ? '#fb7185' : '#ef4444');
    hpBar(ctx, u.px, topY, u.side === 'hero' ? 46 : 46 * u.size, frac, color);
    text(ctx, u.hp + '', u.px + (u.side === 'hero' ? 30 : 30 * u.size), topY + 3, 11.5, '#ffffff', 'left', 800);
    const showName = (world.selected && world.selected.id === u.id)
      || (world.hover && world.hover.x === u.x && world.hover.y === u.y)
      || u.type === 'raja';
    if (showName) {
      const w = ctx.measureText(u.name).width + 30;
      panel(ctx, u.px - w / 2, topY - 31, w, 21, u.side === 'hero' ? 'rgba(20,40,80,0.9)' : 'rgba(60,12,40,0.9)');
      text(ctx, u.name, u.px, topY - 20, 12.5, '#fff7ed', 'center', 800);
    }
    if (u.side === 'hero' && u.acted && world.phase === 'player') {
      ctx.fillStyle = '#2563eb';
      ctx.beginPath(); ctx.arc(u.px + 24, u.py - 66, 9, 0, 7); ctx.fill();
      ctx.strokeStyle = '#fff'; ctx.lineWidth = 2.4; ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.moveTo(u.px + 19.5, u.py - 66); ctx.lineTo(u.px + 22.8, u.py - 62.6);
      ctx.lineTo(u.px + 28.6, u.py - 70.4); ctx.stroke();
    }
    if (u.side === 'hero' && !u.acted && world.phase === 'player'
      && (!world.selected || world.selected.id !== u.id)) {
      const bounce = Math.abs(Math.sin(t * 3.4 + u.bobSeed)) * 5;
      ctx.fillStyle = '#fde047';
      ctx.beginPath();
      ctx.moveTo(u.px - 7, topY - 22 - bounce);
      ctx.lineTo(u.px + 7, topY - 22 - bounce);
      ctx.lineTo(u.px, topY - 13 - bounce);
      ctx.closePath(); ctx.fill();
    }
  }
}
function drawEffects(ctx, world) {
  for (const fx of world.effects) {
    const f = fx.t / fx.dur;
    if (fx.kind === 'spark') {
      const x = fx.x + fx.vx * fx.t;
      const y = fx.y + fx.vy * fx.t + 190 * fx.t * fx.t;
      ctx.save();
      ctx.globalAlpha = 1 - f;
      ctx.fillStyle = fx.color;
      ctx.beginPath(); ctx.arc(x, y, fx.size * (1 - f * 0.5), 0, 7); ctx.fill();
      ctx.restore();
    } else if (fx.kind === 'float') {
      ctx.save();
      ctx.globalAlpha = f < 0.75 ? 1 : 1 - (f - 0.75) / 0.25;
      const scale = f < 0.18 ? 0.7 + f / 0.18 * 0.45 : 1.15 - Math.min(0.15, (f - 0.18) * 0.3);
      text(ctx, fx.text, fx.x, fx.y - f * 44, fx.size * scale, fx.color, 'center', 900);
      ctx.restore();
    } else if (fx.kind === 'proj') {
      const x = fx.x0 + (fx.x1 - fx.x0) * f;
      const arc = Math.sin(f * Math.PI) * (fx.projKind === 'arrow' ? 64 : 34);
      const y = fx.y0 + (fx.y1 - fx.y0) * f - arc;
      ctx.save();
      if (fx.projKind === 'arrow') {
        const ang = Math.atan2((fx.y1 - fx.y0) - Math.cos(f * Math.PI) * 64 * Math.PI, fx.x1 - fx.x0);
        ctx.translate(x, y); ctx.rotate(ang);
        ctx.strokeStyle = '#fde68a'; ctx.lineWidth = 3;
        ctx.beginPath(); ctx.moveTo(-17, 0); ctx.lineTo(13, 0); ctx.stroke();
        ctx.fillStyle = '#fff7ed';
        ctx.beginPath(); ctx.moveTo(18, 0); ctx.lineTo(9, -4.4); ctx.lineTo(9, 4.4); ctx.closePath(); ctx.fill();
        ctx.fillStyle = '#fb923c';
        ctx.beginPath(); ctx.moveTo(-17, 0); ctx.lineTo(-24, -6); ctx.lineTo(-21, 0); ctx.lineTo(-24, 6); ctx.closePath(); ctx.fill();
      } else if (fx.projKind === 'slash') {
        ctx.strokeStyle = 'rgba(226,232,240,' + (1 - f) + ')';
        ctx.lineWidth = 5; ctx.lineCap = 'round';
        ctx.beginPath();
        ctx.arc(fx.x1, fx.y1 + 8, 30, -2.4 + f * 2.6, -1.2 + f * 2.6);
        ctx.stroke();
        ctx.strokeStyle = 'rgba(147,197,253,' + (1 - f) * 0.8 + ')';
        ctx.lineWidth = 2.6;
        ctx.beginPath();
        ctx.arc(fx.x1, fx.y1 + 8, 38, -2.4 + f * 2.6, -1.3 + f * 2.6);
        ctx.stroke();
      } else {
        const colors = { flame: ['#fff7cc', '#f59e0b'], nova: ['#fae8ff', '#a855f7'], heal: ['#ccfbf1', '#14b8a6'] };
        const [inner, outer] = colors[fx.projKind] || colors.flame;
        ctx.shadowColor = outer; ctx.shadowBlur = 22;
        const g = ctx.createRadialGradient(x, y, 1, x, y, 17);
        g.addColorStop(0, inner); g.addColorStop(0.55, outer); g.addColorStop(1, 'rgba(0,0,0,0)');
        ctx.fillStyle = g;
        ctx.beginPath(); ctx.arc(x, y, 17, 0, 7); ctx.fill();
        if (fx.projKind === 'nova') {
          ctx.fillStyle = '#fde68a';
          star(ctx, x, y, 10 + Math.sin(f * 20) * 2);
        }
        for (let i = 1; i <= 4; i++) {
          const bf = Math.max(0, f - i * 0.05);
          const bx = fx.x0 + (fx.x1 - fx.x0) * bf;
          const by = fx.y0 + (fx.y1 - fx.y0) * bf - Math.sin(bf * Math.PI) * 34;
          ctx.globalAlpha = 0.4 - i * 0.08;
          ctx.fillStyle = outer;
          ctx.beginPath(); ctx.arc(bx, by, 8 - i, 0, 7); ctx.fill();
        }
      }
      ctx.restore();
    }
  }
}

// ---------- HUD atas ----------
function chip(ctx, x, y, label, value, color) {
  ctx.font = '800 15px "Segoe UI", system-ui, sans-serif';
  const w = ctx.measureText(label + ' ' + value).width + 30;
  panel(ctx, x, y, w, 36, 'rgba(24,16,52,0.85)');
  text(ctx, label, x + 13, y + 18, 12, '#c4b5fd', 'left', 800);
  const lw = ctx.measureText(label).width;
  ctx.font = '800 16px "Segoe UI", system-ui, sans-serif';
  text(ctx, value, x + 19 + lw, y + 18, 16, color || '#fff7ed', 'left', 900);
  return w;
}
function drawTopHud(ctx, world, t) {
  panel(ctx, 12, 10, 1256, 54, 'rgba(20,12,46,0.9)');
  drawLantern(ctx, 44, 37, 0.95, t, 1);
  text(ctx, 'BENTENG AWAN', 66, 30, 21, '#fde68a', 'left', 900);
  text(ctx, 'Barisan Lentera', 67, 50, 13, '#fda4af', 'left', 700);
  let x = 252;
  x += chip(ctx, x, 19, 'GELOMBANG', (world.wave + 1) + '/3', '#fda4af') + 10;
  x += chip(ctx, x, 19, 'RONDE', world.round + '', '#fff7ed') + 10;
  x += chip(ctx, x, 19, 'MUSUH', world.enemiesAlive().length + '', '#fb7185') + 10;
  x += chip(ctx, x, 19, 'PAHLAWAN', world.heroesAlive().length + '/5', '#86efac') + 10;
  x += chip(ctx, x, 19, 'SKOR', world.score + '', '#fde68a') + 10;
  // bilah HP benteng
  panel(ctx, x, 19, 196, 36, 'rgba(24,16,52,0.85)');
  text(ctx, 'BENTENG', x + 12, 31, 11, '#c4b5fd', 'left', 800);
  text(ctx, world.fortHp + '/' + FORT_MAX_HP, x + 184, 31, 13, '#fbbf24', 'right', 900);
  const frac = Math.max(0, world.fortHp / FORT_MAX_HP);
  rr(ctx, x + 12, 42, 172, 8, 4);
  ctx.fillStyle = 'rgba(255,255,255,0.22)'; ctx.fill();
  rr(ctx, x + 12, 42, 172 * frac, 8, 4);
  ctx.fillStyle = frac > 0.35 ? '#fbbf24' : '#ef4444'; ctx.fill();
  // pil fase
  const phaseText = world.phase === 'player' ? 'GILIRANMU'
    : world.phase === 'enemy' ? 'GILIRAN MUSUH'
    : world.phase === 'won' ? 'MENANG!' : 'KALAH';
  const phaseColor = world.phase === 'player' ? '#166534' : world.phase === 'enemy' ? '#7f1d1d' : '#713f12';
  rr(ctx, 1128, 19, 128, 36, 18);
  ctx.fillStyle = phaseColor; ctx.fill();
  ctx.strokeStyle = 'rgba(253,230,138,0.7)'; ctx.lineWidth = 1.6; ctx.stroke();
  text(ctx, phaseText, 1192, 37, 14.5, '#fff7ed', 'center', 900);
}

// ---------- panel kanan ----------
function drawTurnOrder(ctx, world, t) {
  panel(ctx, PANEL_X, 76, 376, 258);
  text(ctx, 'URUTAN GILIRAN', PANEL_X + 18, 97, 16, '#fde68a', 'left', 900);
  text(ctx, 'kecepatan tertinggi duluan', PANEL_X + 358, 97, 11.5, '#a5b4fc', 'right', 600);
  ctx.strokeStyle = 'rgba(253,230,138,0.35)'; ctx.lineWidth = 1.2;
  ctx.beginPath(); ctx.moveTo(PANEL_X + 16, 112); ctx.lineTo(PANEL_X + 360, 112); ctx.stroke();
  const order = world.turnOrder();
  order.forEach((u, i) => {
    const y = 126 + i * 16.4;
    const isSel = world.selected && world.selected.id === u.id;
    const activeSide = (world.phase === 'player' && u.side === 'hero')
      || (world.phase === 'enemy' && u.side === 'enemy');
    if (isSel) {
      rr(ctx, PANEL_X + 10, y - 8, 356, 16.4, 6);
      ctx.fillStyle = 'rgba(253,224,71,0.24)'; ctx.fill();
      ctx.strokeStyle = '#fde047'; ctx.lineWidth = 1.4; ctx.stroke();
    } else if (i % 2 === 0) {
      rr(ctx, PANEL_X + 10, y - 8, 356, 16.4, 6);
      ctx.fillStyle = 'rgba(255,255,255,0.05)'; ctx.fill();
    }
    ctx.fillStyle = u.side === 'hero' ? u.color : '#7c3aed';
    ctx.beginPath(); ctx.arc(PANEL_X + 24, y, 6.4, 0, 7); ctx.fill();
    ctx.strokeStyle = 'rgba(255,255,255,0.8)'; ctx.lineWidth = 1.2; ctx.stroke();
    text(ctx, (i + 1) + '. ' + u.name, PANEL_X + 38, y, 13,
      u.acted ? '#94a3b8' : activeSide ? '#fff7ed' : '#cbd5e1', 'left', isSel ? 900 : 700);
    const frac = Math.max(0, u.hp / u.maxHp);
    rr(ctx, PANEL_X + 202, y - 4, 58, 8, 4);
    ctx.fillStyle = 'rgba(255,255,255,0.2)'; ctx.fill();
    rr(ctx, PANEL_X + 202, y - 4, 58 * frac, 8, 4);
    ctx.fillStyle = u.side === 'hero' ? '#4ade80' : '#fb7185'; ctx.fill();
    text(ctx, u.hp + '/' + u.maxHp, PANEL_X + 266, y, 11.5, '#e2e8f0', 'left', 700);
    text(ctx, 'SPD ' + u.spd, PANEL_X + 358, y, 11, '#a5b4fc', 'right', 700);
    if (u.acted) text(ctx, 'selesai', PANEL_X + 198, y, 10.5, '#7dd3fc', 'right', 700);
  });
}
function miniPortrait(ctx, u, x, y, scale, t) {
  const clone = Object.assign({}, u, {
    px: x, py: y, acted: false, flash: 0, lungeX: 0, lungeY: 0,
  });
  ctx.save();
  ctx.translate(x, y); ctx.scale(scale, scale); ctx.translate(-x, -y);
  if (u.side === 'hero') drawHero(ctx, clone, t); else drawEnemy(ctx, clone, t);
  ctx.restore();
}
function wrapText(ctx, str, x, y, maxW, size, color, lineH) {
  ctx.font = '600 ' + size + 'px "Segoe UI", system-ui, sans-serif';
  const words = str.split(' ');
  let line = '', yy = y;
  for (const word of words) {
    if (ctx.measureText(line + word).width > maxW && line) {
      text(ctx, line.trim(), x, yy, size, color, 'left', 600);
      line = ''; yy += lineH;
    }
    line += word + ' ';
  }
  if (line.trim()) text(ctx, line.trim(), x, yy, size, color, 'left', 600);
  return yy;
}
function drawUnitCard(ctx, world, t) {
  panel(ctx, PANEL_X, 342, 376, 166);
  let u = world.selected;
  if (!u && world.hover) u = world.unitAt(world.hover.x, world.hover.y);
  if (!u) {
    text(ctx, 'MISI: JAGA LENTERA BENTENG', PANEL_X + 18, 366, 15.5, '#fde68a', 'left', 900);
    wrapText(ctx, 'Habisi 3 gelombang bayangan dari portal timur sebelum HP benteng habis atau semua pahlawan tumbang.',
      PANEL_X + 18, 392, 340, 13.5, '#e2e8f0', 19);
    wrapText(ctx, 'Klik pahlawan bertanda panah kuning. Petak biru = bisa bergerak, petak merah = jarak serangan.',
      PANEL_X + 18, 452, 340, 13.5, '#bfdbfe', 19);
    const hoverTile = world.hover || world.cursor;
    if (hoverTile) {
      const terr = TERRAIN[MAP[hoverTile.y][hoverTile.x]];
      text(ctx, 'Medan: ' + terr.name
        + (terr.def ? '  (DEF +' + terr.def + ')' : '')
        + (terr.atk ? '  (ATK +' + terr.atk + ')' : '')
        + (terr.cost === 2 ? '  biaya gerak 2' : ''),
      PANEL_X + 18, 494, 13, '#86efac', 'left', 800);
    }
    return;
  }
  // potret dan nama
  rr(ctx, PANEL_X + 14, 354, 86, 96, 12);
  const pg = ctx.createLinearGradient(0, 354, 0, 450);
  pg.addColorStop(0, u.side === 'hero' ? '#334e8f' : '#3b1d5e');
  pg.addColorStop(1, '#1e1547');
  ctx.fillStyle = pg; ctx.fill();
  ctx.strokeStyle = 'rgba(253,230,138,0.6)'; ctx.lineWidth = 1.5; ctx.stroke();
  miniPortrait(ctx, u, PANEL_X + 57, 438, 0.92, t);
  text(ctx, u.name, PANEL_X + 112, 368, 19, u.side === 'hero' ? '#fde68a' : '#fda4af', 'left', 900);
  text(ctx, u.role, PANEL_X + 112, 390, 13, '#c4b5fd', 'left', 700);
  const frac = Math.max(0, u.hp / u.maxHp);
  rr(ctx, PANEL_X + 112, 402, 170, 13, 6);
  ctx.fillStyle = 'rgba(255,255,255,0.2)'; ctx.fill();
  rr(ctx, PANEL_X + 112, 402, 170 * frac, 13, 6);
  ctx.fillStyle = frac > 0.5 ? '#4ade80' : frac > 0.25 ? '#facc15' : '#ef4444'; ctx.fill();
  text(ctx, 'HP ' + u.hp + '/' + u.maxHp, PANEL_X + 290, 409, 13.5, '#fff7ed', 'left', 900);
  const stats = [
    ['ATK', u.atk], ['DEF', u.def], ['GERAK', u.move],
    ['JARAK', u.rMin === u.rMax ? u.rMin : u.rMin + '-' + u.rMax], ['SPD', u.spd],
  ];
  stats.forEach(([label, val], i) => {
    const sx = PANEL_X + 112 + i * 51;
    rr(ctx, sx, 422, 46, 34, 8);
    ctx.fillStyle = 'rgba(255,255,255,0.09)'; ctx.fill();
    text(ctx, label, sx + 23, 432, 10, '#a5b4fc', 'center', 800);
    text(ctx, val + '', sx + 23, 447, 16, '#fff7ed', 'center', 900);
  });
  const terr = TERRAIN[MAP[u.y][u.x]];
  let info = 'Di ' + terr.name
    + (terr.def ? ' (DEF +' + terr.def + ')' : '')
    + (terr.atk ? ' (ATK +' + terr.atk + ')' : '') + '. ';
  if (u.side === 'hero') {
    info += u.acted ? 'Sudah bertindak ronde ini.'
      : u.moved ? 'Sudah bergerak: serang atau tunggu.'
      : 'Siap: klik petak biru untuk bergerak.';
  } else {
    info += 'Musuh: kalahkan sebelum mencapai benteng!';
  }
  const infoEnd = wrapText(ctx, info, PANEL_X + 16, 466, 344, 13, '#e2e8f0', 18);
  if (u.ability) wrapText(ctx, u.ability, PANEL_X + 16, infoEnd + 20, 344, 12.5, '#fcd34d', 17);
}
function drawButtons(ctx, world, muted) {
  const endEnabled = world.phase === 'player' && world.busy <= 0;
  const b = BUTTONS.endTurn;
  ctx.save();
  ctx.shadowColor = 'rgba(0,0,0,0.5)'; ctx.shadowBlur = 12; ctx.shadowOffsetY = 4;
  rr(ctx, b.x, b.y, b.w, b.h, 14);
  const g = ctx.createLinearGradient(b.x, b.y, b.x, b.y + b.h);
  if (endEnabled) { g.addColorStop(0, '#f59e0b'); g.addColorStop(1, '#b45309'); }
  else { g.addColorStop(0, '#57534e'); g.addColorStop(1, '#44403c'); }
  ctx.fillStyle = g; ctx.fill();
  ctx.shadowBlur = 0; ctx.shadowOffsetY = 0;
  ctx.strokeStyle = endEnabled ? '#fde68a' : 'rgba(255,255,255,0.3)';
  ctx.lineWidth = 2; ctx.stroke();
  ctx.restore();
  text(ctx, world.phase === 'enemy' ? 'MUSUH BERGERAK...' : b.label,
    b.x + b.w / 2, b.y + b.h / 2, 19, endEnabled ? '#fffbeb' : '#d6d3d1', 'center', 900);
  const small = [
    [BUTTONS.wait, world.selected && !world.selected.acted && world.phase === 'player'],
    [BUTTONS.restart, true],
    [BUTTONS.sound, true],
  ];
  for (const [btn, enabled] of small) {
    rr(ctx, btn.x, btn.y, btn.w, btn.h, 11);
    ctx.fillStyle = enabled ? 'rgba(49,46,129,0.92)' : 'rgba(40,36,70,0.75)';
    ctx.fill();
    ctx.strokeStyle = enabled ? 'rgba(165,180,252,0.8)' : 'rgba(255,255,255,0.25)';
    ctx.lineWidth = 1.5; ctx.stroke();
    const label = btn === BUTTONS.sound ? (muted ? 'Suara: Mati' : 'Suara: Hidup') : btn.label;
    text(ctx, label, btn.x + btn.w / 2, btn.y + btn.h / 2, 13.5,
      enabled ? '#e0e7ff' : '#94a3b8', 'center', 800);
  }
}

// ---------- panel bawah: tutorial + log ----------
function drawBottom(ctx, world) {
  panel(ctx, 12, 640, 438, 148);
  text(ctx, 'CARA MAIN', 30, 662, 15, '#fde68a', 'left', 900);
  const steps = [
    ['1', 'Klik pahlawan (panah kuning) untuk memilih.'],
    ['2', 'Klik petak BIRU untuk bergerak.'],
    ['3', 'Klik musuh MERAH untuk menyerang.'],
    ['4', 'Penyembuh: klik kawan untuk menyembuhkan.'],
    ['5', 'Akhiri Giliran (E) bila semua selesai.'],
  ];
  steps.forEach(([n, s], i) => {
    const y = 686 + i * 20;
    ctx.fillStyle = '#b45309';
    ctx.beginPath(); ctx.arc(40, y, 8.6, 0, 7); ctx.fill();
    text(ctx, n, 40, y + 0.5, 12, '#fffbeb', 'center', 900);
    text(ctx, s, 56, y, 13.5, '#f1f5f9', 'left', 600);
  });
  panel(ctx, 460, 640, 416, 148);
  text(ctx, 'CATATAN PERTEMPURAN', 478, 662, 15, '#fda4af', 'left', 900);
  text(ctx, 'TAB ganti pahlawan - panah/WASD kursor - ENTER pilih - H bantuan',
    478, 682, 11.5, '#a5b4fc', 'left', 600);
  const lines = world.log.slice(-4);
  lines.forEach((line, i) => {
    const alpha = 0.55 + 0.45 * ((i + 1) / lines.length);
    ctx.save(); ctx.globalAlpha = alpha;
    text(ctx, '> ' + line, 478, 706 + i * 21, 13,
      i === lines.length - 1 ? '#fff7ed' : '#cbd5e1', 'left', 600);
    ctx.restore();
  });
}
function drawBanner(ctx, world) {
  if (!world.banner) return;
  const b = world.banner;
  const f = b.t / b.dur;
  const alpha = f < 0.15 ? f / 0.15 : f > 0.78 ? (1 - f) / 0.22 : 1;
  const scale = 0.85 + Math.min(1, f / 0.18) * 0.15;
  ctx.save();
  ctx.globalAlpha = alpha;
  ctx.translate(444, 300); ctx.scale(scale, scale);
  panel(ctx, -270, -52, 540, 104, 'rgba(20,12,46,0.88)');
  text(ctx, b.text, 0, -14, 40, b.color, 'center', 900);
  if (b.sub) text(ctx, b.sub, 0, 26, 17, '#e2e8f0', 'center', 700);
  ctx.restore();
}

// ---------- overlay judul / bantuan / hasil ----------
function dim(ctx, alpha) {
  ctx.fillStyle = 'rgba(12,6,34,' + alpha + ')';
  ctx.fillRect(0, 0, VIEW.w, VIEW.h);
}
function drawTitle(ctx, world, t) {
  dim(ctx, 0.14);
  panel(ctx, 116, 84, 656, 448, 'rgba(22,13,52,0.8)');
  drawLantern(ctx, 444, 140, 1.4, t, 0.4);
  text(ctx, 'BENTENG AWAN', 444, 202, 58, '#fde68a', 'center', 900);
  text(ctx, 'BARISAN LENTERA', 444, 248, 32, '#fda4af', 'center', 900);
  text(ctx, 'Pimpin 5 pahlawan penjaga lentera melawan 3 gelombang bayangan',
    444, 284, 16, '#e2e8f0', 'center', 600);
  text(ctx, 'di pulau awan saat senja. Jaga benteng, atur posisi, menang!',
    444, 307, 16, '#e2e8f0', 'center', 600);
  // barisan pahlawan vs bayangan
  world.heroes.forEach((h, i) => {
    const x = 190 + i * 80;
    miniPortrait(ctx, h, x, 424, 1.0, t);
    text(ctx, h.name.split(' ')[0], x, 444, 12.5, '#fde68a', 'center', 800);
    text(ctx, h.name.split(' ').slice(1).join(' '), x, 460, 12.5, '#fde68a', 'center', 800);
  });
  text(ctx, 'VS', 612, 398, 23, '#fb7185', 'center', 900);
  world.enemiesAlive().slice(0, 2).forEach((e, i) => {
    miniPortrait(ctx, e, 664 + i * 62, 424, 1.0, t);
  });
  const chips = ['Grid isometrik 10x8', '5 peran pahlawan', 'AI musuh', '3 gelombang + bos'];
  let cx = 444 - 330;
  ctx.font = '700 13px "Segoe UI", sans-serif';
  for (const c of chips) {
    const w = ctx.measureText(c).width + 26;
    rr(ctx, cx, 480, w, 28, 14);
    ctx.fillStyle = 'rgba(124,58,237,0.45)'; ctx.fill();
    ctx.strokeStyle = 'rgba(196,181,253,0.8)'; ctx.lineWidth = 1.3; ctx.stroke();
    text(ctx, c, cx + w / 2, 494, 13, '#ede9fe', 'center', 700);
    cx += w + 10;
  }
  const pulse = 0.75 + 0.25 * Math.sin(t * 4);
  ctx.save(); ctx.globalAlpha = pulse;
  text(ctx, 'KLIK ATAU TEKAN ENTER UNTUK MULAI', 444, 564, 21, '#fde047', 'center', 900);
  ctx.restore();
  text(ctx, 'Mouse + keyboard - H untuk bantuan', 444, 596, 13, '#a5b4fc', 'center', 600);
  // panel kanan tetap terlihat: misi
  panel(ctx, PANEL_X, 76, 376, 258);
  text(ctx, 'MISI SENJA INI', PANEL_X + 18, 104, 17, '#fde68a', 'left', 900);
  const misi = [
    'Gelombang 1: 5 bayangan dari portal timur.',
    'Gelombang 2: raksasa gerhana ikut menyerbu.',
    'Gelombang 3: Raja Gerhana memimpin pasukan.',
    '',
    'Menang: habisi semua gelombang.',
    'Kalah: HP benteng habis / pahlawan tumbang.',
    '',
    'Hutan awan: DEF +2. Bukit kristal: ATK +2.',
    'Kolam langit tidak bisa dilewati.',
  ];
  misi.forEach((line, i) => {
    text(ctx, line, PANEL_X + 18, 136 + i * 22, 14.5, '#e2e8f0', 'left', 600);
  });
}
function drawHelp(ctx) {
  dim(ctx, 0.55);
  panel(ctx, 330, 120, 620, 520, 'rgba(22,13,52,0.95)');
  text(ctx, 'BANTUAN', 640, 162, 34, '#fde68a', 'center', 900);
  const rows = [
    ['Klik pahlawan', 'pilih unit (panah kuning = belum bertindak)'],
    ['Klik petak biru', 'bergerak (biaya medan: hutan/bukit = 2)'],
    ['Klik musuh merah', 'serang; musuh bisa menyerang balik'],
    ['Klik kawan (penyembuh)', 'pulihkan 14 HP'],
    ['TAB', 'ganti ke pahlawan berikutnya'],
    ['Panah / WASD + ENTER', 'gerakkan kursor dan konfirmasi'],
    ['E atau tombol oranye', 'akhiri giliran, musuh bergerak'],
    ['Spasi', 'tunggu (unit siaga)'],
    ['ESC', 'batalkan pilihan'],
    ['M / R / H', 'suara / ulang / bantuan ini'],
    ['', ''],
    ['Tips', 'Pemanah jarak 2-3; penyihir meledak area;'],
    ['', 'jaga penyembuh di belakang ksatria;'],
    ['', 'raksasa memburu benteng, hadang dia!'],
  ];
  rows.forEach(([k, v], i) => {
    const y = 206 + i * 29;
    if (k) text(ctx, k, 372, y, 15, '#fcd34d', 'left', 800);
    text(ctx, v, 612, y, 15, '#e2e8f0', 'left', 600);
  });
  text(ctx, 'Klik atau tekan H / ESC untuk kembali', 640, 612, 15, '#a5b4fc', 'center', 700);
}
function drawEnd(ctx, world, t, won) {
  dim(ctx, 0.42);
  if (won) {
    for (let i = 0; i < 16; i++) {
      const lx = 50 + hash(i, 41, 1) * 810;
      const ly = 630 - ((t * (14 + hash(i, 43, 2) * 16) + hash(i, 47, 3) * 560) % 580);
      drawLantern(ctx, lx, ly, 0.65 + hash(i, 53, 4) * 0.6, t, i * 1.9);
    }
  }
  panel(ctx, 196, 118, 496, 472, 'rgba(22,13,52,0.93)');
  drawLantern(ctx, 444, 196, 1.6, t, 0.9);
  text(ctx, won ? 'SENJA SELAMAT!' : 'BENTENG PADAM', 444, 262, 44,
    won ? '#fde68a' : '#fda4af', 'center', 900);
  text(ctx, won ? 'Barisan Lentera mengusir semua bayangan.'
    : 'Lentera terakhir padam ditelan gerhana.',
  444, 300, 16, '#e2e8f0', 'center', 600);
  if (won) {
    const stars = world.stars();
    for (let i = 0; i < 3; i++) {
      ctx.save();
      ctx.translate(444 + (i - 1) * 74, 352);
      ctx.rotate(Math.sin(t * 2 + i) * 0.08);
      ctx.fillStyle = i < stars ? '#fbbf24' : 'rgba(255,255,255,0.22)';
      if (i < stars) { ctx.shadowColor = '#f59e0b'; ctx.shadowBlur = 18; }
      star(ctx, 0, 0, i === 1 ? 34 : 27);
      ctx.restore();
    }
  }
  const stats = [
    ['Skor akhir', world.score],
    ['Bayangan dikalahkan', world.kills],
    ['Gelombang diselesaikan', won ? 3 : world.wave],
    ['Ronde dimainkan', world.round],
    ['HP benteng tersisa', world.fortHp + '/' + FORT_MAX_HP],
    ['Pahlawan bertahan', world.heroesAlive().length + '/5'],
  ];
  stats.forEach(([label, val], i) => {
    const y = (won ? 408 : 356) + i * 27;
    if (i % 2 === 0) {
      rr(ctx, 256, y - 12, 376, 25, 7);
      ctx.fillStyle = 'rgba(255,255,255,0.06)'; ctx.fill();
    }
    text(ctx, label, 272, y, 15, '#c4b5fd', 'left', 700);
    text(ctx, val + '', 616, y, 16, '#fff7ed', 'right', 900);
  });
  const pulse = 0.75 + 0.25 * Math.sin(t * 4);
  ctx.save(); ctx.globalAlpha = pulse;
  text(ctx, 'KLIK / ENTER: MAIN LAGI', 444, 578, 20, '#fde047', 'center', 900);
  ctx.restore();
}

// ---------- render utama ----------
export function render(ctx, world, screen, muted) {
  const t = world.time;
  ctx.save();
  if (world.shake > 0) {
    ctx.translate((Math.random() - 0.5) * world.shake * 22,
      (Math.random() - 0.5) * world.shake * 14);
  }
  drawSky(ctx, t);
  drawIslandBase(ctx, t);
  drawTiles(ctx, world);
  drawUnitOverlays(ctx, world, t);
  // dekor, benteng, dan unit urut kedalaman isometrik
  const items = drawDecor(ctx, world, t).map((d) => ({ depth: d.x + d.y, order: 0, decor: d }));
  items.push({ depth: 3, order: 1, fortress: true });
  for (const u of world.allUnits()) items.push({ depth: u.x + u.y, order: 2, unit: u });
  items.sort((a, b) => (a.depth - b.depth) || (a.order - b.order));
  for (const item of items) {
    if (item.decor) drawDecorItem(ctx, item.decor, t);
    else if (item.fortress) drawFortress(ctx, world, t);
    else if (item.unit.side === 'hero') drawHero(ctx, item.unit, t);
    else drawEnemy(ctx, item.unit, t);
  }
  drawUnitTags(ctx, world, t);
  drawEffects(ctx, world);
  ctx.restore();

  drawTopHud(ctx, world, t);
  if (screen === SCREEN_TITLE) {
    drawTitle(ctx, world, t);
    drawUnitCard(ctx, world, t);
    drawButtons(ctx, world, muted);
  } else {
    drawTurnOrder(ctx, world, t);
    drawUnitCard(ctx, world, t);
    drawButtons(ctx, world, muted);
  }
  drawBottom(ctx, world);
  drawBanner(ctx, world);
  if (screen === SCREEN_HELP) drawHelp(ctx);
  if (screen === SCREEN_WON) drawEnd(ctx, world, t, true);
  if (screen === SCREEN_LOST) drawEnd(ctx, world, t, false);
}
