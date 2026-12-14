// Speelt duizenden potjes Tiktak Boom Bom zonder beeld: node tools/tiktakboombom-sim.mjs
// Geeft per aantal spelers: hoe lang een potje duurt, hoe lang de eerste uitvaller wacht,
// hoe vaak speler 1 wint en hoeveel knallen in de lucht zijn. Vaste seeds, dus elke keer gelijk.
import { startRound, step, press } from '../public/tiktakboombom/game.js';
import { createGame } from '../public/tiktakboombom/game-setup.js';

const GAMES = 4000;
const DT = 1 / 60;

function rngOf(seed) {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6D2B79F5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

// Elke speler drukt `react` seconden nadat de bom bij hem is geland.
function pressAll(g, since, react) {
  if (g.phase !== 'play') return;
  g.players.forEach((p, i) => {
    if (p.human < 0 || p.out) return;
    if (g.flight || g.holder !== i || g.drop > 0) {
      since[p.human] = 0;
      return;
    }
    since[p.human] += DT;
    if (since[p.human] < react) return;
    press(g, p.human);
    since[p.human] = 0;
  });
}

function playOne(humans, react, seed, sum) {
  const g = createGame(humans, rngOf(seed));
  const since = Array(humans).fill(0);
  let t = 0;
  let firstOut = -1;
  startRound(g);
  while (g.phase !== 'over' && t < 900) {
    const inAir = Boolean(g.flight);
    step(g, DT);
    t += DT;
    if (g.events.some((e) => e.type === 'boom')) {
      sum.booms++;
      if (inAir) sum.air++;
    }
    g.events.length = 0;
    pressAll(g, since, react);
    if (firstOut < 0 && g.players.some((p) => p.human >= 0 && p.out)) firstOut = t;
  }
  sum.time += t;
  if (firstOut >= 0) sum.wait += t - firstOut;
  if (g.players.find((p) => p.human === 0).place === 1) sum.wins++;
}

function run(humans, react) {
  const sum = { time: 0, wait: 0, wins: 0, booms: 0, air: 0 };
  for (let k = 0; k < GAMES; k++) playOne(humans, react, k * 7919 + humans, sum);
  const pct = (a, b) => `${((100 * a) / b).toFixed(1)}%`;
  console.log(`${humans} speler(s), reactie ${react} s: duur ${(sum.time / GAMES).toFixed(1)} s, `
    + `wachttijd ${(sum.wait / GAMES).toFixed(1)} s, speler 1 wint ${pct(sum.wins, GAMES)}, `
    + `in de lucht ${pct(sum.air, sum.booms)}`);
}

[1, 2, 3, 4, 5].forEach((humans) => run(humans, 0.4));
[0.15, 0.8].forEach((react) => run(1, react));
