// Is elke wereld van Sterrensprong uit te spelen, vanaf 0 en vanaf elk oefen-checkpoint?
// node tools/sterrensprong-zoeker.mjs [wereldnaam] [--k=4] [--map=pad]   (duurt ± 2 minuten)
// Zoekt in de diepte over physics.js. k = beslissing per k stappen van 1/240 s; map = de map met
// levels.js en physics.js. Exitcode 1 als iets niet te halen is.
import { resolve } from 'node:path';
import { pathToFileURL } from 'node:url';

const args = process.argv.slice(2);
const option = (name) => args.find((a) => a.startsWith(`--${name}=`))?.slice(name.length + 3);
const only = args.find((a) => !a.startsWith('--'));
const K = Number(option('k') || 4);
const LIMIT = 6e7; // knopen
const map = option('map');
const base = map ? pathToFileURL(`${resolve(map)}/`) : new URL('../public/sterrensprong/', import.meta.url);
const { WORLDS } = await import(new URL('levels.js', base));
const { createRun, stepRun } = await import(new URL('physics.js', base));

// dezelfde plek, snelheid en lampen = al geweest; bij het vliegen grover, anders duurt het te lang
function keyOf(run, t, held) {
  const [y, vy] = run.fly ? [6, 1] : [25, 4];
  return [t, Math.round(run.y * y), Math.round(run.vy * vy), run.grounded ? 1 : 0, held ? 1 : 0,
    run.tone, run.used.size, run.through.size, Math.round(run.ringBuffer * 100)].join('|');
}

function search(level, start) {
  const seen = new Set();
  const stack = [{ run: createRun(level, start), prev: false, next: 0, t: 0 }];
  let [nodes, far] = [0, start];
  while (stack.length) {
    const node = stack[stack.length - 1];
    if (node.next > 1) { stack.pop(); continue; }
    const held = node.next++ === 1;
    const run = { ...node.run, events: [] };
    for (let i = 0; i < K && run.state === 'run'; i++) stepRun(run, held, i === 0 && held && !node.prev);
    if (++nodes > LIMIT) return { ok: false, far, nodes, why: 'limiet' };
    if (run.state === 'dead') continue;
    if (run.state === 'won') return { ok: true, nodes };
    far = Math.max(far, run.x);
    const key = keyOf(run, node.t + 1, held);
    if (seen.has(key)) continue;
    seen.add(key);
    stack.push({ run, prev: held, next: 0, t: node.t + 1 });
  }
  return { ok: false, far, nodes, why: 'geen route' };
}

const worlds = WORLDS.filter((w) => !only || w.name === only);
if (!worlds.length) {
  console.log(`Wereld "${only}" bestaat niet. Kies uit: ${WORLDS.map((w) => w.name).join(', ')}`);
  process.exitCode = 1;
}
for (const level of worlds) {
  const percent = (x) => `${((100 * x) / level.length).toFixed(1)}%`;
  const full = search(level, 0);
  console.log(`${level.name} vanaf 0: ${full.ok ? 'haalbaar' : `NIET (${full.why}, tot ${percent(full.far)})`} (${full.nodes} knopen)`);
  const bad = level.checkpoints.map((x) => ({ x, ...search(level, x) })).filter((r) => !r.ok);
  const list = bad.map((r) => `${percent(r.x)} (${r.why}, tot ${percent(r.far)})`).join('; ');
  console.log(`  oefen-checkpoints: ${level.checkpoints.length}, niet haalbaar: ${list || 'geen'}`);
  const listed = level.lifeCheckpoints.every((x) => level.checkpoints.includes(x));
  console.log(`  gouden checkpoints: ${level.lifeCheckpoints.length}, alle in de oefenlijst: ${listed}`);
  if (!full.ok || bad.length || !listed) process.exitCode = 1;
}
