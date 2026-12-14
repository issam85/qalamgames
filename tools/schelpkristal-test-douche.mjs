// Test de douche van Zoek Schelp Kristal, zonder browser:
// node tools/schelpkristal-test-douche.mjs
import { SPOTS, LIFT, sandy, wash, lift } from '../public/schelpkristal/shower.js';

let failed = 0;
function check(name, ok, info = '') {
  console.log(`${ok ? 'ok  ' : 'FOUT'} ${name} ${info}`);
  if (!ok) failed++;
}

check('de spons staat 40 boven de vinger', LIFT === 40, LIFT);
SPOTS.forEach(([x, y], i) => {
  const next = wash(sandy(), lift({ x, y: y + LIFT, touch: true }), 'spons');
  check(`vinger onder plek ${i}: alleen die plek krijgt schuim`, Boolean(next) && next.every((s, k) => s === (k === i ? 1 : 0)), JSON.stringify(next));
  const mouse = wash(sandy(), lift({ x, y, touch: false }), 'spons');
  check(`muis op plek ${i}: alleen die plek krijgt schuim`, Boolean(mouse) && mouse.every((s, k) => s === (k === i ? 1 : 0)), JSON.stringify(mouse));
});
const p = lift({ x: 1, y: 2 });
check('de muis wordt niet opgetild', p.x === 1 && p.y === 2);
check('geen muis blijft null', lift(null) === null);

console.log(failed ? `${failed} fout` : 'alles goed');
process.exit(failed ? 1 : 0);
