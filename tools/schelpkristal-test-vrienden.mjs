// Test de vrienden op het strand van Zoek Schelp Kristal, zonder browser:
// node tools/schelpkristal-test-vrienden.mjs
import { newWalk, step, allFound } from '../public/schelpkristal/beach-world.js';
import { newFriends, friendsStep, saying } from '../public/schelpkristal/beach-friends.js';

let failed = 0;
function check(name, ok, info = '') {
  console.log(`${ok ? 'ok  ' : 'FOUT'} ${name} ${info}`);
  if (!ok) failed++;
}

// vaste toevalsgetallen: elke keer dezelfde tochten
function random(seed) {
  let s = seed;
  return () => (s = (s * 16807) % 2147483647) / 2147483647;
}

const DT = 1 / 60;
const STILL = { x: 0, y: 0 };
const NAMES = ['Adam', 'Yusuf', 'Sara'];
const tick = (walk, friends) => [...step(walk, STILL, null, DT), ...friendsStep(friends, walk, DT, walk.time)];

// 1. wie niets doet, is toch een keer klaar; alles telt één keer en nooit twee bij hetzelfde ding
const times = [];
let double = 0;
let wrongCount = 0;
for (let seed = 1; seed <= 200; seed++) {
  const walk = newWalk(random(seed * 7919));
  const friends = newFriends(NAMES);
  let found = 0;
  while (!allFound(walk) && walk.time < 300) {
    found += tick(walk, friends).length;
    const goals = friends.map((f) => f.goal).filter((g) => g && !g.got);
    if (new Set(goals).size < goals.length) double++;
  }
  times.push(walk.time);
  if (found !== walk.items.length) wrongCount++;
}
const range = `${Math.min(...times).toFixed(0)} tot ${Math.max(...times).toFixed(0)} s`;
check('200 tochten zonder iets te doen: 70 tot 90 s', times.every((t) => t >= 70 && t <= 90), range);
check('nooit twee vriendjes bij hetzelfde ding', double === 0);
check('alles wordt precies één keer geteld', wrongCount === 0);

// 2. een vriendje wijst aan: het staat stil, het wolkje is er en de prinses raapt op
const walk = newWalk(random(5));
const friends = newFriends(NAMES);
while (!friends.some((f) => f.since >= 0)) tick(walk, friends);
const f = friends.find((o) => o.since >= 0);
const it = f.goal;
const spot = f.x;
for (let i = 0; i < 60; i++) tick(walk, friends);
check('het vriendje blijft staan en wijst aan', f.x === spot && !f.moving && saying(f, walk) === it && !it.got);
walk.x = it.x;
walk.y = it.y;
const picked = tick(walk, friends);
check('de prinses raapt het op, niet het vriendje', picked.includes(it) && it.got > 0 && !it.by);
check('het vriendje rust en wijst niets meer aan', f.since === -1 && f.goal === null && f.rest > 0 && saying(f, walk) === null);

console.log(failed ? `${failed} fout` : 'alles goed');
process.exitCode = failed ? 1 : 0;
