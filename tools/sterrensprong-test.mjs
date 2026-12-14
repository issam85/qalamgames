// Test wat Sterrensprong bewaart, zonder beeld: node tools/sterrensprong-test.mjs
// (of de werelden te halen zijn: tools/sterrensprong-zoeker.mjs)
import { WORLDS } from '../public/sterrensprong/levels.js';
import { nextOpen } from '../public/sterrensprong/progress.js';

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

console.log(failed ? `${failed} fout` : 'alles goed');
process.exitCode = failed ? 1 : 0;
