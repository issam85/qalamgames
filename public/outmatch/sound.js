// Eigen geluiden uit WebAudio: geen bestanden en geen muziek.
const GAP = 0.06; // hetzelfde geluid hooguit één keer per 60 ms, anders ratelt de muur in een hoek
const SOFT = 3; // zachter dan dit (m/s) hoor je de muur en de vloer niet
const last = {};
let ctx = null;
let out = null;
let hiss = null;
let muted = false;

function build() {
  ctx = new AudioContext();
  const squeeze = ctx.createDynamicsCompressor(); // publiek en trap samen mogen niet kraken
  out = ctx.createGain();
  out.gain.value = muted ? 0 : 0.7;
  out.connect(squeeze).connect(ctx.destination);
  hiss = ctx.createBuffer(1, ctx.sampleRate * 2, ctx.sampleRate);
  const data = hiss.getChannelData(0);
  for (let i = 0; i < data.length; i++) data[i] = Math.random() * 2 - 1;
}

// de browser geeft pas geluid na een klik, toets of tik
function unlock() {
  if (navigator.userActivation && !navigator.userActivation.isActive) return;
  if (!ctx) build();
  if (ctx.state !== 'running') ctx.resume();
}
['pointerdown', 'pointerup', 'keydown'].forEach((type) => window.addEventListener(type, unlock, true));

export function setMuted(value) {
  muted = value;
  if (ctx) out.gain.setTargetAtTime(muted ? 0 : 0.7, ctx.currentTime, 0.01);
}

// volume: snel op naar vol, daarna wegsterven
function fade(node, at, time, vol, rise = 0.005) {
  const gain = ctx.createGain();
  gain.gain.setValueAtTime(0.0001, at);
  gain.gain.linearRampToValueAtTime(vol, at + rise);
  gain.gain.exponentialRampToValueAtTime(0.0001, at + time);
  node.connect(gain).connect(out);
}

// een toon die van de ene hoogte naar de andere glijdt
function tone(from, to, time, vol, { type = 'sine', wait = 0 } = {}) {
  const at = ctx.currentTime + wait;
  const osc = ctx.createOscillator();
  osc.type = type;
  osc.frequency.setValueAtTime(from, at);
  osc.frequency.exponentialRampToValueAtTime(to, at + time);
  fade(osc, at, time, vol);
  osc.start(at);
  osc.stop(at + time);
}

// ruis door een filter: gras, net, muur en publiek
function noise(freq, time, vol, { type = 'bandpass', q = 1, rise } = {}) {
  const at = ctx.currentTime;
  const src = ctx.createBufferSource();
  const filter = ctx.createBiquadFilter();
  src.buffer = hiss;
  src.loop = true;
  Object.assign(filter, { type });
  filter.frequency.value = freq;
  filter.Q.value = q;
  src.connect(filter);
  fade(filter, at, time, vol, rise);
  src.start(at, Math.random());
  src.stop(at + time);
}

// een blaas op de fluit: twee tonen die snel om en om gaan
function blow(wait, time) {
  for (let t = 0; t < time; t += 0.04) tone(t % 0.08 < 0.04 ? 2350 : 2150, 2250, 0.06, 0.16, { type: 'triangle', wait: wait + t });
}

function crowd(happy) {
  if (happy) {
    noise(1100, 1.8, 0.75, { q: 0.6, rise: 0.15 });
    noise(2200, 1.3, 0.3, { q: 0.8, rise: 0.25 });
  } else {
    noise(380, 1.2, 0.5, { q: 0.9, rise: 0.12 });
  }
}

const bySpeed = (speed) => Math.min(1, speed / 20);

const SOUNDS = {
  kick: (e) => {
    tone(170, 50, 0.16, 0.3 + 0.6 * e.power);
    noise(900, 0.06, 0.15 + 0.35 * e.power, { type: 'lowpass' });
  },
  pass: () => tone(200, 85, 0.1, 0.35),
  lob: () => tone(150, 330, 0.17, 0.3),
  wall: (e) => {
    tone(115, 65, 0.13, 0.5 * bySpeed(e.speed));
    noise(1400, 0.09, 0.5 * bySpeed(e.speed), { q: 2 });
  },
  bounce: (e) => tone(140, 60, 0.09, 0.6 * bySpeed(e.speed)),
  post: () => [790, 1240, 1990].forEach((f, i) => tone(f, f * 0.99, 0.6 - i * 0.12, 0.26 - i * 0.06)),
  net: () => noise(2800, 0.28, 0.35, { q: 0.8, rise: 0.03 }),
  save: () => {
    tone(230, 100, 0.12, 0.5);
    noise(600, 0.1, 0.5, { type: 'lowpass' });
  },
  tackle: () => noise(800, 0.16, 0.5, { q: 0.8, rise: 0.03 }),
  stumble: () => tone(260, 110, 0.22, 0.2, { type: 'triangle' }),
  goal: (e) => crowd(e.team === 0),
  start: () => blow(0, 0.4),
  fulltime: () => [0, 0.35, 0.7].forEach((at, i) => blow(at, i === 2 ? 0.7 : 0.2)),
  penalty: (e) => {
    if (e.result === 'save') SOUNDS.save();
    if (e.result === 'goal') SOUNDS.net();
    crowd((e.result === 'goal') === (e.team === 0)); // blij als wij scoren of als zij missen
  },
};

// e: een gebeurtenis uit de wedstrijd, of { type: 'start' } voor de aftrap
export function play(e) {
  if (!ctx || muted || !SOUNDS[e.type]) return;
  if ((e.type === 'wall' || e.type === 'bounce') && e.speed < SOFT) return;
  if (ctx.currentTime - (last[e.type] ?? -1) < GAP) return;
  last[e.type] = ctx.currentTime;
  SOUNDS[e.type](e);
}
