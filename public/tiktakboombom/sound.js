// Geluiden, gemaakt met Web Audio (geen bestanden). De aan/uit-stand wordt onthouden.
const KEY = 'tiktakboombom-geluid';
let ctx = null;
let out = null; // één uitgang voor alles, zodat een harde knal niet kraakt

function readMuted() {
  try {
    return localStorage.getItem(KEY) === 'uit';
  } catch {
    return false;
  }
}

let muted = readMuted();

export const isMuted = () => muted;

export function setMuted(value) {
  muted = value;
  try {
    localStorage.setItem(KEY, value ? 'uit' : 'aan');
  } catch {
    // Geen opslag beschikbaar: dan geldt het alleen voor dit potje.
  }
}

// Moet na een klik of toets, anders blokkeert de browser het geluid.
export function unlockSound() {
  const Audio = window.AudioContext || window.webkitAudioContext;
  if (!ctx && Audio) {
    ctx = new Audio();
    out = ctx.createGain();
    out.gain.value = 0.7;
    out.connect(ctx.createDynamicsCompressor()).connect(ctx.destination);
  }
  ctx?.resume().catch(() => {});
}

// Terug van een ander tabblad of de achtergrond: het geluid weer aanzetten (zonder
// nieuwe AudioContext, die mag alleen na een klik of toets).
document.addEventListener('visibilitychange', () => {
  if (document.visibilityState === 'visible' && ctx) ctx.resume().catch(() => {});
});

function tone(freq, dur, type, vol, slideTo, delay = 0) {
  if (muted || !ctx) return;
  const at = ctx.currentTime + delay;
  const osc = ctx.createOscillator();
  const gain = ctx.createGain();
  osc.type = type;
  osc.frequency.setValueAtTime(freq, at);
  if (slideTo) osc.frequency.exponentialRampToValueAtTime(slideTo, at + dur);
  gain.gain.setValueAtTime(vol, at);
  gain.gain.exponentialRampToValueAtTime(0.001, at + dur);
  osc.connect(gain).connect(out);
  osc.start(at);
  osc.stop(at + dur);
}

// Ruis die wegsterft, evenveel boven als onder nul (anders kraakt de luidspreker).
export function noiseData(size, rand) {
  return Float32Array.from({ length: size }, (_, i) => (rand() * 2 - 1) * (1 - i / size));
}

function noise(dur, vol) {
  if (muted || !ctx) return;
  const size = Math.floor(ctx.sampleRate * dur);
  const buffer = ctx.createBuffer(1, size, ctx.sampleRate);
  buffer.copyToChannel(noiseData(size, Math.random), 0);
  const src = ctx.createBufferSource();
  const filter = ctx.createBiquadFilter();
  const gain = ctx.createGain();
  src.buffer = buffer;
  filter.type = 'lowpass';
  filter.frequency.setValueAtTime(1800, ctx.currentTime);
  filter.frequency.exponentialRampToValueAtTime(120, ctx.currentTime + dur);
  gain.gain.value = vol;
  src.connect(filter).connect(gain).connect(out);
  src.start();
}

export const sound = {
  // p = hoe ver de lont is (0 tot 1): hoger en iets harder naar het einde toe
  tick: (n, p) => tone((n % 2 ? 1000 : 800) + 500 * p, 0.05, 'square', 0.05 + 0.04 * p),
  toss: () => tone(420, 0.16, 'triangle', 0.14, 820),
  catch: () => tone(300, 0.06, 'sine', 0.12, 200),
  oops: () => tone(320, 0.32, 'sawtooth', 0.12, 90),
  go: () => tone(880, 0.16, 'triangle', 0.18),
  boom() {
    noise(1.3, 0.5);
    tone(140, 0.9, 'sine', 0.4, 40);
  },
  win: () => [523, 659, 784, 1047].forEach((f, i) => tone(f, 0.24, 'triangle', 0.2, null, i * 0.14)),
  lose: () => [392, 330, 262].forEach((f, i) => tone(f, 0.3, 'triangle', 0.16, null, i * 0.2)),
};
