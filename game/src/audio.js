// Starlight Survey — tiny synthesized sound, no audio files.
// Short oscillator blips for scan, discovery, collision and warning.
// Created on the first user gesture so browsers allow it.

export function makeAudio() {
  return { ctx: null, muted: false };
}

function context(audio) {
  if (audio.ctx) return audio.ctx;
  try {
    const Ctx = window.AudioContext || window.webkitAudioContext;
    audio.ctx = new Ctx();
  } catch {
    audio.ctx = null;
  }
  return audio.ctx;
}

export function unlockAudio(audio) {
  const ctx = context(audio);
  if (ctx && ctx.state === 'suspended') ctx.resume();
}

function blip(audio, freq, dur, type, gain) {
  if (audio.muted) return;
  const ctx = context(audio);
  if (!ctx) return;
  const osc = ctx.createOscillator();
  const amp = ctx.createGain();
  osc.type = type;
  osc.frequency.value = freq;
  amp.gain.setValueAtTime(gain, ctx.currentTime);
  amp.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + dur);
  osc.connect(amp);
  amp.connect(ctx.destination);
  osc.start();
  osc.stop(ctx.currentTime + dur);
}

export function playScan(audio) {
  blip(audio, 660, 0.12, 'sine', 0.08);
}

export function playFound(audio) {
  blip(audio, 523, 0.14, 'sine', 0.1);
  setTimeout(() => blip(audio, 784, 0.2, 'sine', 0.1), 110);
  setTimeout(() => blip(audio, 1046, 0.26, 'sine', 0.08), 220);
}

export function playHit(audio) {
  blip(audio, 110, 0.22, 'square', 0.12);
}

export function playWarn(audio) {
  blip(audio, 330, 0.16, 'triangle', 0.09);
}

export function playClick(audio) {
  blip(audio, 880, 0.06, 'sine', 0.06);
}
