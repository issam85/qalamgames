// Meet de schothulp van OutMatch vanaf een raster van plekken: node tools/outmatch-meet-schothulp.mjs
// Een kind op het toetsenbord schiet in 8 richtingen; hier steeds de richting die het best past.
import { SHOT, KEEPER, STEP, FIELD } from '../public/outmatch/config.js';
import { createPlayer } from '../public/outmatch/player.js';
import { createBall, stepBall, goalSide, placeBall } from '../public/outmatch/ball.js';
import { kick, aimAt } from '../public/outmatch/kick.js';
import { createKeeper, placeKeeper, stepKeeper } from '../public/outmatch/keeper.js';

// vaste toevalsgetallen, zodat de meting elke keer hetzelfde uitkomt
let seed = 5;
Math.random = () => {
  seed = (seed * 1664525 + 1013904223) >>> 0;
  return seed / 4294967296;
};

const DIAGONAL = Math.PI / 4;

function ready(x, z, angle, help) {
  const player = createPlayer({ id: 'p1', team: 0, attack: 1 });
  Object.assign(player.pos, { x, z });
  player.aim = player.facing = angle;
  player.help = help;
  const ball = createBall();
  placeBall(ball, x + Math.cos(angle) * 0.58, z - Math.sin(angle) * 0.58);
  ball.owner = player;
  return { player, ball };
}

function shoot(x, z, angle, power, help, withKeeper) {
  const { player, ball } = ready(x, z, angle, help);
  const keeper = createKeeper({ id: 'k1', team: 1, side: 1 });
  placeKeeper(keeper);
  const events = [];
  kick(player, ball, power, events);
  for (let i = 0; i < 360; i++) {
    if (withKeeper) stepKeeper(keeper, ball, [player, keeper], KEEPER.levels.easy, STEP, events);
    stepBall(ball, STEP, events);
    if (goalSide(ball)) return 'raak';
    if (events.some((e) => e.type === 'save')) return 'gered';
  }
  return events.some((e) => e.type === 'post') ? 'paal' : 'mis';
}

for (const [label, help] of [['zonder hulp', null], ['met hulp', SHOT.help]]) {
  for (const withKeeper of [false, true]) {
    const counts = { raak: 0, paal: 0, mis: 0, gered: 0 };
    let n = 0;
    for (let x = 2; x <= 13; x++) for (let z = -8; z <= 8; z++) for (const power of [0.3, 0.7]) {
      const want = Math.atan2(z, FIELD.halfL - x);
      const angle = [0, DIAGONAL, -DIAGONAL].reduce((a, b) => (Math.abs(b - want) < Math.abs(a - want) ? b : a));
      counts[shoot(x, z, angle, power, help, withKeeper)]++;
      n++;
    }
    const parts = Object.entries(counts).map(([name, c]) => `${name} ${Math.round((c / n) * 100)}%`).join(', ');
    console.log(`${label.padEnd(12)}${(withKeeper ? 'keeper Makkelijk' : 'zonder keeper').padEnd(18)}${parts}`);
  }
}

// schuin naar de zijrand (kaatsbal, flip reset) mag de hulp nooit ombuigen
let side = 0;
let bent = 0;
for (let x = -6; x <= 13; x++) for (let z = -8; z <= 8; z++) for (const angle of [DIAGONAL, -DIAGONAL]) {
  const { player, ball } = ready(x, z, angle, SHOT.help);
  const zHit = ball.pos.z - Math.tan(angle) * (FIELD.halfL - ball.pos.x);
  if (Math.abs(zHit) <= FIELD.halfW) continue;
  side++;
  if (aimAt(player, ball, angle) !== angle) bent++;
}
console.log(`schoten naar de zijrand: ${side}, omgebogen: ${bent}`);
process.exitCode = bent ? 1 : 0;
