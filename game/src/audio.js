// Suara WebAudio orisinal yang disintesis: klik, langkah, panah, api lentera,
// nova bintang, sembuh, luka, tumbang, menang/kalah. Tanpa file audio.
let ctx = null;
let muted = false;
export function isMuted() { return muted; }
export function toggleMute() { muted = !muted; return muted; }
function ensure() {
  if (!ctx) {
    try { ctx = new (window.AudioContext || window.webkitAudioContext)(); } catch (e) { ctx = null; }
  }
  if (ctx && ctx.state === 'suspended') ctx.resume();
  return ctx;
}
function tone(freq, dur, type, vol, slideTo, delay) {
  if (muted || !ensure()) return;
  const t0 = ctx.currentTime + (delay || 0);
  const osc = ctx.createOscillator();
  const gain = ctx.createGain();
  osc.type = type || 'sine';
  osc.frequency.setValueAtTime(freq, t0);
  if (slideTo) osc.frequency.exponentialRampToValueAtTime(Math.max(30, slideTo), t0 + dur);
  gain.gain.setValueAtTime(vol || 0.12, t0);
  gain.gain.exponentialRampToValueAtTime(0.001, t0 + dur);
  osc.connect(gain).connect(ctx.destination);
  osc.start(t0); osc.stop(t0 + dur + 0.02);
}
function noise(dur, vol, freq, delay) {
  if (muted || !ensure()) return;
  const t0 = ctx.currentTime + (delay || 0);
  const len = Math.floor(ctx.sampleRate * dur);
  const buf = ctx.createBuffer(1, len, ctx.sampleRate);
  const data = buf.getChannelData(0);
  for (let i = 0; i < len; i++) data[i] = (Math.random() * 2 - 1) * (1 - i / len);
  const src = ctx.createBufferSource(); src.buffer = buf;
  const filter = ctx.createBiquadFilter(); filter.type = 'bandpass'; filter.frequency.value = freq || 900;
  const gain = ctx.createGain(); gain.gain.value = vol || 0.1;
  src.connect(filter).connect(gain).connect(ctx.destination);
  src.start(t0);
}
export const sfx = {
  unlock() { ensure(); },
  click() { tone(660, 0.07, 'triangle', 0.08, 880); },
  select() { tone(523, 0.09, 'triangle', 0.09); tone(784, 0.12, 'triangle', 0.08, null, 0.06); },
  move() { noise(0.16, 0.05, 500); tone(330, 0.12, 'sine', 0.05, 440); },
  slash() { noise(0.18, 0.14, 1800); tone(900, 0.16, 'sawtooth', 0.05, 220); },
  arrow() { noise(0.22, 0.1, 2400); tone(1200, 0.2, 'sine', 0.05, 500); },
  flame() { noise(0.35, 0.13, 700); tone(196, 0.3, 'triangle', 0.1, 392); },
  nova() { tone(880, 0.4, 'sine', 0.12, 1760); tone(1320, 0.35, 'triangle', 0.08, 660, 0.05); noise(0.3, 0.08, 3000, 0.08); },
  heal() { [523, 659, 784, 1046].forEach((f, i) => tone(f, 0.22, 'sine', 0.08, null, i * 0.09)); },
  hurt() { tone(160, 0.18, 'square', 0.07, 90); },
  die() { tone(392, 0.5, 'triangle', 0.11, 98); noise(0.4, 0.07, 400); },
  turn() { tone(440, 0.14, 'triangle', 0.09); tone(587, 0.18, 'triangle', 0.09, null, 0.1); },
  enemyTurn() { tone(233, 0.3, 'sawtooth', 0.06, 175); tone(175, 0.35, 'sawtooth', 0.06, 131, 0.16); },
  wave() { [392, 523, 659].forEach((f, i) => tone(f, 0.25, 'triangle', 0.1, null, i * 0.12)); },
  win() { [523, 659, 784, 1046, 784, 1046, 1318].forEach((f, i) => tone(f, 0.35, 'triangle', 0.11, null, i * 0.16)); },
  lose() { [392, 330, 262, 196].forEach((f, i) => tone(f, 0.45, 'triangle', 0.1, null, i * 0.24)); },
};
