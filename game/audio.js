// Synthesized sound: bells, splashes and thuds from WebAudio oscillators.
// No audio files, nothing fetched. Sound starts on the first user gesture.
let ctx = null;
let muted = false;

export function setMuted(value) { muted = value; }
export function isMuted() { return muted; }

function audioContext() {
  if (!ctx) {
    const AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return null;
    ctx = new AC();
  }
  if (ctx.state === 'suspended') ctx.resume();
  return ctx;
}

function tone(freq, dur, type = 'sine', gain = 0.12, slideTo = null, delay = 0) {
  if (muted) return;
  const ac = audioContext();
  if (!ac) return;
  const t = ac.currentTime + delay;
  const osc = ac.createOscillator();
  const amp = ac.createGain();
  osc.type = type;
  osc.frequency.setValueAtTime(freq, t);
  if (slideTo) osc.frequency.exponentialRampToValueAtTime(slideTo, t + dur);
  amp.gain.setValueAtTime(gain, t);
  amp.gain.exponentialRampToValueAtTime(0.0001, t + dur);
  osc.connect(amp).connect(ac.destination);
  osc.start(t);
  osc.stop(t + dur + 0.02);
}

export function playBell(pitch = 1) {
  tone(660 * pitch, 0.7, 'sine', 0.14);
  tone(990 * pitch, 0.5, 'sine', 0.06);
  tone(1320 * pitch, 0.35, 'triangle', 0.04);
}

export function playCardSound(toneName, resonance = 0) {
  const base = { ember: 520, tide: 390, stone: 260 }[toneName] || 440;
  playBell((base / 440) * (1 + resonance * 0.06));
  if (toneName === 'tide') tone(900, 0.25, 'sine', 0.05, 300);
  if (toneName === 'ember') tone(180, 0.3, 'sawtooth', 0.05, 70);
  if (toneName === 'stone') tone(110, 0.35, 'triangle', 0.12, 60);
}

export function playHitSound(big = false) {
  tone(big ? 90 : 140, 0.22, 'square', big ? 0.14 : 0.08, 45);
  tone(1200, 0.08, 'triangle', 0.05, 500);
}

export function playBlockSound() {
  tone(320, 0.18, 'triangle', 0.1, 210);
  tone(640, 0.12, 'sine', 0.05);
}

export function playHurtSound() {
  tone(220, 0.3, 'sawtooth', 0.1, 90);
}

export function playCoinSound() {
  tone(1180, 0.12, 'sine', 0.08);
  tone(1560, 0.2, 'sine', 0.08, null, 0.08);
}

export function playTurnSound() {
  playBell(0.75);
  tone(500, 0.4, 'sine', 0.04, 250, 0.05);
}

export function playWinSound() {
  [523, 659, 784, 1046].forEach((f, i) => tone(f, 0.6, 'sine', 0.11, null, i * 0.14));
}

export function playLoseSound() {
  [392, 330, 262, 196].forEach((f, i) => tone(f, 0.7, 'triangle', 0.11, null, i * 0.2));
}
