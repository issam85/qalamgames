// Test Tiktak Boom Bom zonder beeld: node tools/tiktakboombom-test.mjs
// (duizenden potjes met cijfers: tools/tiktakboombom-sim.mjs)
import { startRound, step, press } from '../public/tiktakboombom/game.js';
import { createGame } from '../public/tiktakboombom/game-setup.js';
import { createScene } from '../public/tiktakboombom/scene.js';

let failed = 0;
function check(name, ok, info = '') {
  console.log(`${ok ? 'ok  ' : 'FOUT'} ${name} ${info}`);
  if (!ok) failed++;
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
  check('tik op speler 1', scene.humanAt(g, p0.x, p0.y - 44) === 0);
  check('tik op een computerkind telt niet', scene.humanAt(g, p4.x, p4.y - 44) === -1);
  check('tik in het midden telt niet', scene.humanAt(g, 480, 324) === -1);
  g.players[0].out = true;
  settle(scene, g);
  const now = scene.pos(2);
  check('speler 2 houdt zijn plek als speler 1 eruit ligt', Math.hypot(now.x - p2.x, now.y - p2.y) < 0.01);
  check('tik op de plek van wie eruit ligt telt niet', scene.humanAt(g, p0.x, p0.y - 44) === -1);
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

// 3. elke speler heeft een eigen vak: voeten, naam, bom, hoofd en het rondje
for (const portrait of [false, true]) {
  for (const humans of [2, 3, 4, 5]) {
    const { scene, g } = setup(humans, portrait);
    const wrong = [];
    g.players.forEach((player, i) => {
      const p = scene.pos(i);
      const q = scene.promptAt(p);
      const body = [[p.x, p.y], [p.x, p.y + 18], [p.x, p.y - 44], [p.x, p.y - 100]];
      const round = [[0, 0], [-30, 0], [30, 0], [0, -30], [0, 30]].map(([x, y]) => [q.x + x, q.y + y]);
      // van een computerkind telt alleen het lijf: een rondje heeft het niet
      const spots = player.human >= 0 ? [...body, ...round] : body.slice(0, 3);
      spots.forEach(([x, y]) => {
        const who = scene.humanAt(g, x, y);
        if (who !== player.human) wrong.push(`stoel ${i} (${Math.round(x)}, ${Math.round(y)}) -> ${who}`);
      });
    });
    if (scene.humanAt(g, scene.view.cx, scene.view.cy - 8) !== -1) wrong.push('midden');
    check(`eigen vak, ${humans} spelers ${portrait ? 'staand' : 'liggend'}`, wrong.length === 0, wrong.join('; '));
  }
}

// 4. de ruis van de knal ligt rond nul (sound.js luistert bij het laden naar document)
globalThis.document = { addEventListener() {} };
const { noiseData } = await import('../public/tiktakboombom/sound.js');
const data = noiseData(48000, Math.random);
const mean = data.reduce((sum, v) => sum + v, 0) / data.length;
check('ruis van de knal ligt rond nul', Math.abs(mean) < 0.02 && Math.min(...data.slice(0, 1000)) < 0,
  `gemiddelde ${mean.toFixed(4)}`);

// een potje vooruit spelen; geeft alle gebeurtenissen terug
function play(g, seconds) {
  for (let t = 0; t < seconds; t += 0.016) step(g, 0.016);
  return g.events.splice(0);
}

// 5. het tikken loopt op met de lont, en vangen geeft één plopje
{
  const { g } = setup(1);
  const ticks = play(g, 20).filter((e) => e.type === 'tick');
  check('tikken vertelt hoe ver de lont is', ticks.length > 5
    && ticks.every((e, i) => e.p >= 0 && e.p <= 1 && (!i || e.p > ticks[i - 1].p)), `(${ticks.length} tikken)`);
}
{
  const { g } = setup(5);
  Object.assign(g, { phase: 'play', holder: 0, fuse: 30 });
  press(g, 0);
  const lands = play(g, 1).filter((e) => e.type === 'land');
  check('vangen geeft één plopje', lands.length === 1 && lands[0].who === 1);
}

// 6. een knal in de lucht: de ontvanger ligt eruit, en dat staat er ook
for (const air of [true, false]) {
  const { g } = setup(2);
  Object.assign(g, { phase: 'play', holder: 0 });
  if (air) press(g, 0);
  const to = air ? g.flight.to : 0;
  g.elapsed = g.fuse;
  step(g, 0.016);
  check(air ? 'knal in de lucht: de ontvanger' : 'knal in je handen: jijzelf', g.air === air && g.loser === to);
}

// 7. alleen spelen, staand: je staat onderaan en het rondje blijft vrij, hoe klein de kring ook is
{
  const { scene, g } = setup(1, true);
  const wrong = [];
  for (let out = 0; out <= 4; out++) {
    if (out) g.players[out].out = true;
    settle(scene, g);
    const q = scene.promptAt(scene.pos(0));
    if (Math.hypot(scene.pos(0).x - 270, scene.pos(0).y - 768) > 1) wrong.push(`${out} eruit: plek`);
    g.players.forEach((p, i) => {
      const n = scene.pos(i);
      if (!p.out && Math.hypot(q.x - n.x, q.y - n.y - 18) < 50) wrong.push(`${out} eruit: naam van ${i}`);
    });
  }
  check('alleen en staand: onderaan, rondje vrij', wrong.length === 0, wrong.join('; '));
}

console.log(failed ? `\n${failed} test(s) mislukt` : '\nAlles groen');
if (failed) throw new Error('tests mislukt');
