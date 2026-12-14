// Test wat Sterrensprong bewaart, zonder beeld: node tools/sterrensprong-test.mjs
// (of de werelden te halen zijn: tools/sterrensprong-zoeker.mjs)
import { WORLDS } from '../public/sterrensprong/levels.js';
import { nextOpen, loadProgress, rememberWorld, completeWorld } from '../public/sterrensprong/progress.js';

let failed = 0;
function check(name, ok, info = '') {
  console.log(`${ok ? 'ok  ' : 'FOUT'} ${name} ${info}`);
  if (!ok) failed++;
}

// 1. de volgende wereld: de eerste na deze die nog geen 100% heeft
const allDone = Object.fromEntries(WORLDS.map((w) => [w.name, 100]));
const nextName = (best, index) => nextOpen({ best }, WORLDS, index)?.name ?? null;
check('niets gehaald, na wereld 4: wereld 1', nextName({}, 3) === WORLDS[0].name);
check('niets gehaald, na wereld 1: wereld 2', nextName({}, 0) === WORLDS[1].name);
check('alles gehaald: geen volgende', [0, 1, 2, 3].every((i) => nextName(allDone, i) === null));
check('alleen Sterrenbazaar nog niet: die', [0, 2, 3].every((i) => nextName({ ...allDone, Sterrenbazaar: 60 }, i) === 'Sterrenbazaar'));

// 2. de laatst gekozen wereld, ook met een oude of kapotte opslag
const store = {};
globalThis.localStorage = { getItem: (k) => store[k] ?? null, setItem: (k, v) => { store[k] = v; } };
const lastWith = (save) => {
  store.sterrensprong = JSON.stringify(save);
  return loadProgress(WORLDS.length).last;
};
check('zonder opslag: wereld 1', loadProgress(WORLDS.length).last === 0);
check('last te hoog of te laag', lastWith({ last: 9 }) === 3 && lastWith({ last: -2 }) === 0);
check('geen goede last: zoals vroeger', lastWith({ last: 'x', unlocked: 2 }) === 1 && lastWith({ unlocked: 3 }) === 2);
lastWith({ best: { Lantaarnstad: 30 } });
rememberWorld(loadProgress(WORLDS.length), 2);
const saved = JSON.parse(store.sterrensprong);
check('kiezen wordt bewaard, de rest blijft', saved.last === 2 && saved.best.Lantaarnstad === 30);

delete store.sterrensprong;
completeWorld(loadProgress(WORLDS.length), WORLDS[0], 0, WORLDS.length, 3);
check('wereld 1 gehaald: het menu blijft op wereld 1', loadProgress(WORLDS.length).last === 0);

// 3. gouden checkpoints: genoeg, en nooit lang foutloos moeten spelen
const timeAt = (level, x) => level.zones.reduce((t, zone, i) => {
  const end = Math.min(x, level.zones[i + 1]?.x ?? level.length);
  return t + Math.max(0, end - zone.x) / zone.speed;
}, 0);
const counts = WORLDS.map((w) => w.lifeCheckpoints.length);
check('gouden checkpoints per wereld', counts.join() === '5,7,9,9', counts.join(' / '));
WORLDS.forEach((w) => {
  const spots = [0, ...w.lifeCheckpoints, w.length].map((x) => timeAt(w, x));
  const parts = spots.slice(1).map((t, i) => t - spots[i]);
  check(`${w.name}: geen stuk langer dan 24 s`, parts.every((t) => t > 0 && t <= 24), parts.map(Math.round).join(' / '));
});

console.log(failed ? `${failed} fout` : 'alles goed');
process.exitCode = failed ? 1 : 0;
