// Test het lopen en zwemmen met vingers van Zoek Schelp Kristal, zonder browser:
// node tools/schelpkristal-test-invoer.mjs
let failed = 0;
function check(name, ok, info = '') {
  console.log(`${ok ? 'ok  ' : 'FOUT'} ${name} ${info}`);
  if (!ok) failed++;
}

const on = {};
globalThis.window = { addEventListener() {} };
const canvas = {
  closest: () => null,
  addEventListener: (type, fn) => { on[type] = fn; },
  setPointerCapture() {},
  getBoundingClientRect: () => ({ left: 0, top: 0, width: 960, height: 540 }),
};
const { beachInput } = await import('../public/schelpkristal/beach-input.js');
const input = beachInput(canvas);
const send = (type, id, x, y) => on[type]({ pointerId: id, isPrimary: id === 1, clientX: x, clientY: y, preventDefault() {} });
const at = (name, x, y) => {
  const t = input.target(0);
  check(name, x === null ? t === null : Boolean(t) && t.x === x && t.y === y, JSON.stringify(t));
};

send('pointerdown', 1, 600, 400);
at('vinger 1 ligt op (600, 400)', 600, 400);
send('pointerdown', 2, 100, 500);
at('vinger 2 erbij: nog steeds vinger 1', 600, 400);
send('pointermove', 2, 120, 480);
at('vinger 2 beweegt: nog steeds vinger 1', 600, 400);
send('pointerup', 2, 100, 500);
at('vinger 2 los: nog steeds vinger 1', 600, 400);
send('pointermove', 1, 610, 400);
at('vinger 1 beweegt mee', 610, 400);
await new Promise((r) => { setTimeout(r, 300); }); // langer dan een tik
send('pointerup', 1, 610, 400);
at('vinger 1 los: geen doel', null);

send('pointerdown', 1, 200, 300);
send('pointercancel', 2, 0, 0);
at('afbreken van vinger 2 stoort niet', 200, 300);
send('pointercancel', 1, 200, 300);
at('afbreken van vinger 1 stopt', null);

send('pointerdown', 1, 300, 350);
send('pointerup', 1, 302, 350);
at('een korte tik is een doel', 300, 350);

console.log(failed ? `${failed} fout` : 'alles goed');
process.exit(failed ? 1 : 0);
