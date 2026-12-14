// Korte eigen tonen met Web Audio (geen bestanden, geen muziek). De stand van de knop blijft bewaard.
import { readSave, patchSave } from './storage.js';

const VOLUME = 0.25;
const PORTAL_TONES = { fly: 520, flip: 390, run: 660 };
let ctx = null;
let master = null;
let paused = false; // in de pauze staat het geluid stil
let muted = readSave().muted === true;

export const isMuted = () => muted;

export function setMuted(value) {
  muted = value;
  if (master) master.gain.value = muted ? 0 : VOLUME; // ook wat nu klinkt
  patchSave({ muted });
}

// Bij elke toets en vinger: de browser geeft pas geluid na een druk. Op een tablet telt pas het
// loslaten als druk, daarvoor zou de browser een waarschuwing geven.
export function unlockSound() {
  if (navigator.userActivation?.hasBeenActive === false) return;
  const Audio = window.AudioContext || window.webkitAudioContext;
  if (!ctx && Audio) {
    ctx = new Audio();
    master = ctx.createGain();
    master.gain.value = muted ? 0 : VOLUME;
    master.connect(ctx.destination);
  }
  if (ctx && !paused && ctx.state !== 'running') ctx.resume().catch(() => {});
}

export function suspendSound() {
  paused = true;
  ctx?.suspend().catch(() => {});
}

export function resumeSound() {
  paused = false;
  ctx?.resume().catch(() => {});
}

// glide = de toonhoogte waar hij naartoe glijdt, wait = seconden later beginnen
function tone(freq, time, shape, volume, glide = 0, wait = 0) {
  if (muted || !ctx) return;
  const at = ctx.currentTime + wait;
  const osc = ctx.createOscillator();
  const gain = ctx.createGain();
  osc.type = shape;
  osc.frequency.setValueAtTime(freq, at);
  if (glide) osc.frequency.exponentialRampToValueAtTime(glide, at + time);
  gain.gain.setValueAtTime(volume, at);
  gain.gain.exponentialRampToValueAtTime(0.001, at + time);
  osc.connect(gain).connect(master);
  osc.start(at);
  osc.stop(at + time);
}

// springen en landen zacht: vasthouden geeft elke halve seconde een sprong
export const sound = {
  jump: () => tone(420, 0.09, 'triangle', 0.25, 620),
  land: () => tone(160, 0.05, 'sine', 0.12, 110),
  crash: () => tone(220, 0.3, 'sawtooth', 0.35, 60),
  checkpoint: () => [660, 880].forEach((f, i) => tone(f, 0.12, 'sine', 0.3, 0, i * 0.1)),
  boost: (kind) => (kind === 'ring' ? tone(660, 0.12, 'sine', 0.3, 990) : tone(300, 0.16, 'square', 0.2, 900)),
  // elke poort zijn eigen toon, met daarna een kwint hoger
  portal: (mode) => [1, 1.5].forEach((up, i) => tone(PORTAL_TONES[mode] * up, 0.2, 'sine', 0.3, 0, i * 0.08)),
  lamp: (color) => tone(color === 'gold' ? 880 : 440, 0.15, 'triangle', 0.3),
  count: () => tone(440, 0.1, 'sine', 0.25),
  finish: () => [523, 659, 784, 1047].forEach((f, i) => tone(f, 0.18, 'sine', 0.3, 0, i * 0.12)),
};
