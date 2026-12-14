// Is Fladder over Gouda nog te halen? node tools/fladder-proef.mjs [firstGap] [easyTowers]
// Een zoeker speelt 40 potjes per veldmaat en moet altijd 150 punten halen. Daarna, ter
// informatie, hoe ver kinderen ongeveer komen en hoe een potje eindigt.
import { TOWER } from '../public/fladder/config.js';
import { createWorld, flap, step, birdRadius } from '../public/fladder/world.js';

if (process.argv[2]) TOWER.firstGap = Number(process.argv[2]);
if (process.argv[3]) TOWER.easyTowers = Number(process.argv[3]);

const DT = 1 / 120;
const GOAL = 150;
const GAMES = 40;
const SIZES = [[960, 540], [1100, 540], [400, 820], [400, 540]];
const half = TOWER.width / 2;

let failed = 0;
function check(name, ok, info = '') {
  console.log(`${ok ? 'ok  ' : 'FOUT'} ${name} ${info}`);
  if (!ok) failed++;
}

// Vaste toevalsgetallen: elke keer dezelfde potjes.
function random(seed) {
  let s = seed;
  return () => (s = (s * 16807) % 2147483647) / 2147483647;
}

const nextTower = (w) => w.towers.find((t) => t.x + half > w.bird.x - 20);

// --- De zoeker: kijkt 1,25 s vooruit en fladdert alleen als het anders misgaat. ---

function attach(w, seq) {
  w.rnd = () => seq[w.ri++];
  return w;
}

function copy(w, seq) {
  return attach({ ...w, bird: { ...w.bird }, towers: w.towers.map((t) => ({ ...t })) }, seq);
}

function wantsFlap(w) {
  const t = nextTower(w);
  const target = t ? (t.top + t.bottom) / 2 + 20 : w.h * 0.46;
  return w.bird.y + w.bird.vy * 0.05 > target;
}

function survives(w, seq) {
  const c = copy(w, seq);
  for (let i = 0; i < 150 && c.state === 'play'; i++) {
    if (i && i % 2 === 0 && wantsFlap(c)) flap(c);
    step(c, DT);
  }
  return c.state === 'play';
}

function seeker(seed, width, height) {
  const seq = Array.from({ length: 6000 }, random(seed));
  const w = attach(createWorld(width, height), seq);
  w.ri = 0;
  flap(w);
  for (let i = 0; w.state === 'play' && w.score < GOAL; i++) {
    if (i % 2 === 0 && !survives(w, seq)) flap(w);
    step(w, DT);
  }
  return w.score;
}

for (const [width, height] of SIZES) {
  const scores = Array.from({ length: GAMES }, (_, i) => seeker(i + 1, width, height));
  const won = scores.filter((s) => s >= GOAL).length;
  check(`${width} x ${height}: ${GOAL} punten gehaald`, won === GAMES, `${won}/${GAMES}, laagste ${Math.min(...scores)}`);
}

// --- De slordige tikker: ziet de hoogte `sigma` px verkeerd, reageert na `lag` s en tikt
// `panic` keer per seconde zomaar. Geen eis, wel een beeld van hoe moeilijk het is. ---

function sloppy(seed, sigma, lag, panic) {
  const rnd = random(seed * 7919 + 13);
  const miss = () => (rnd() + rnd() + rnd() + rnd() - 2) * 1.73 * sigma;
  const w = createWorld(960, 540, random(seed));
  flap(w);
  let wait = 0;
  let rest = 0;
  let error = miss();
  let bump = false;
  while (w.state !== 'over' && w.score < 200) {
    if (w.state === 'play') {
      rest -= DT;
      const t = nextTower(w);
      const target = (t ? (t.top + t.bottom) / 2 + 20 : 250) + error;
      if (wait > 0) {
        wait -= DT;
        if (wait <= 0) {
          flap(w);
          rest = 0.12;
          error = miss();
        }
      } else if (rest <= 0 && w.bird.y + w.bird.vy * 0.05 > target) {
        wait = lag * (0.6 + rnd() * 0.8);
      } else if (rest <= 0 && rnd() < panic * DT) {
        flap(w);
        rest = 0.12;
      }
    }
    step(w, DT);
    bump ||= w.bird.y <= birdRadius(w);
  }
  const { x, y } = w.bird;
  const inside = w.towers.some((t) => Math.abs(t.x - x) < half && y + birdRadius(w) > t.bottom + 0.01);
  return { score: w.score, bump, inside };
}

const KIDS = [['kleuter', 70, 0.22, 2.5], ['groep 3-4', 50, 0.16, 1.2], ['groep 5-6', 32, 0.11, 0.4], ['groep 7-8', 20, 0.08, 0.1]];
console.log('\nTer informatie, 400 potjes per groep (rekenmodel, geen echte kinderen):');
for (const [name, ...habits] of KIDS) {
  const games = Array.from({ length: 400 }, (_, i) => sloppy(i + 1, ...habits));
  const pct = (f) => `${Math.round((100 * games.filter(f).length) / games.length)}%`;
  const median = games.map((g) => g.score).sort((a, b) => a - b)[200];
  const reach = [5, 10, 15, 30].map((n) => `>=${n}: ${pct((g) => g.score >= n)}`).join(' | ');
  console.log(`${name.padEnd(9)} mediaan ${median} | 0 punten ${pct((g) => g.score === 0)} | ${reach}`
    + ` | hoofd gestoten ${pct((g) => g.bump)} | eindigt in een toren ${pct((g) => g.inside)}`);
}

// --- Rammen: acht tikken per seconde, hooguit tien seconden. Nooit boven de rand uit en
// pas af tegen de eerste toren (dus ook niet over de torens heen). ---
const ram = createWorld(960, 540, random(1));
let above = 0;
for (let i = 0; i < 1200 && (i === 0 || ram.state === 'play'); i++) {
  if (i % 15 === 0) flap(ram);
  step(ram, DT);
  if (ram.bird.y < birdRadius(ram) - 0.01) above++;
}
const atFirst = Math.abs(ram.towers[0].x - ram.bird.x) < half + birdRadius(ram);
check('rammen: nooit boven de rand', above === 0);
check('rammen: af tegen de eerste toren', ram.state !== 'play' && ram.score === 0 && atFirst, `na ${ram.time.toFixed(2)} s`);

console.log(failed ? `\n${failed} fout` : '\nalles ok');
process.exit(failed ? 1 : 0);
