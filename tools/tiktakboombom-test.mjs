// Test Tiktak Boom Bom zonder beeld: node tools/tiktakboombom-test.mjs
// (duizenden potjes met cijfers: tools/tiktakboombom-sim.mjs)
import { startRound } from '../public/tiktakboombom/game.js';
import { createGame } from '../public/tiktakboombom/game-setup.js';
import { createScene } from '../public/tiktakboombom/scene.js';

let failed = 0;
function check(name, ok, info = '') {
  console.log(`${ok ? 'ok  ' : 'FOUT'} ${name} ${info}`);
  if (!ok) failed++;
}

// Dit gaat nu nog mis; het punt dat het oplost, maakt er een gewone check van.
function expectWrong(name, ok, point) {
  console.log(`${ok ? 'LET OP, gaat al goed:' : `verwacht fout tot punt ${point}:`} ${name}`);
}

function setup(humans, portrait = false) {
  const scene = createScene(() => 'A', () => 'A');
  scene.setPortrait(portrait);
  const g = createGame(humans);
  startRound(g);
  scene.update(g, 1);
  return { scene, g };
}

const settle = (scene, g) => { for (let i = 0; i < 60; i++) scene.update(g, 0.05); };

// 1. tikken met twee spelers (stoel 0 en 2)
{
  const { scene, g } = setup(2);
  const [p0, p2, p4] = [0, 2, 4].map((i) => scene.pos(i));
  check('tik op speler 1', scene.nearestHuman(g, p0.x, p0.y - 44) === 0);
  expectWrong('tik op een computerkind telt niet', scene.nearestHuman(g, p4.x, p4.y - 44) === -1, 7);
  expectWrong('tik in het midden telt niet', scene.nearestHuman(g, 480, 324) === -1, 7);
  g.players[0].out = true;
  settle(scene, g);
  const now = scene.pos(2);
  check('speler 2 houdt zijn plek als speler 1 eruit ligt', Math.hypot(now.x - p2.x, now.y - p2.y) < 0.01);
  expectWrong('tik op de plek van wie eruit ligt', scene.nearestHuman(g, p0.x, p0.y - 44) === -1, 7);
}

// 2. het rondje met de toets valt nergens overheen, liggend en staand (5 spelers)
for (const portrait of [false, true]) {
  const { scene, g } = setup(5, portrait);
  const v = scene.view;
  const spots = [0, 1, 2, 3, 4].map((i) => scene.promptAt(scene.pos(i)));
  const names = g.players.map((_, i) => scene.pos(i)).map((p) => ({ x: p.x, y: p.y + 18 }));
  const how = portrait ? 'staand' : 'liggend';
  check(`rondje los van elk naambordje (${how})`,
    spots.every((q) => names.every((n) => Math.hypot(q.x - n.x, q.y - n.y) >= 50)));
  check(`rondje los van TIK… TAK… (${how})`,
    spots.every((q) => Math.abs(q.x - v.cx) >= 120 || Math.abs(q.y - (v.cy - 8)) >= 55));
  check(`rondje in beeld (${how})`, spots.every((q) => q.x - 33 >= 0 && q.x + 33 <= v.w && q.y - 33 >= 0));
}

console.log(failed ? `\n${failed} test(s) mislukt` : '\nAlles groen');
if (failed) throw new Error('tests mislukt');
