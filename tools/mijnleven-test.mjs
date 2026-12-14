// Test de regels van Mijn Leven zonder scherm: node tools/mijnleven-test.mjs
import { RECIPES } from '../public/mijnleven/recipes.js';
import { freshCook, recipeOf, phase, add, stir, judge, keepMeal, panTap, BOWL } from '../public/mijnleven/cook.js';
import { SPOTS, wash, stepDone } from '../public/mijnleven/bath.js';
import { ITEMS, buy } from '../public/mijnleven/shop.js';
import { MEMBERS, freshFamily, act, readTo, progress, THROWS } from '../public/mijnleven/family.js';
import { localDate, today, setNights, toolPoint } from '../public/mijnleven/ui.js';

let count = 0;
let failed = 0;
function check(name, ok, info = '') {
  count += 1;
  if (ok) return;
  failed += 1;
  console.log('FOUT', name, info);
}

// de keuken: elk recept loopt van de kom naar klaar
RECIPES.forEach((recipe) => {
  let cook = freshCook(recipe.key);
  const seen = [phase(cook)];
  recipeOf(cook).need.forEach((key) => { cook = add(cook, key); });
  seen.push(phase(cook));
  const at = (turn) => ({ x: BOWL.x + Math.cos(turn) * 40, y: BOWL.y + Math.sin(turn) * 20 });
  for (let i = 0; i < 200 && cook.stir < 1; i++) cook = stir(cook, at(i / 5), at((i + 1) / 5));
  seen.push(phase(cook));
  cook = { ...cook, round: recipe.rounds };
  seen.push(phase(cook));
  check(`stappen van ${recipe.key}`, seen.join() === 'kom,roeren,vuur,klaar', seen.join());
  check(`verkeerd ingrediënt bij ${recipe.key}`, add(freshCook(recipe.key), recipe.need[1]) === null);
});
check('te vroeg van het vuur', judge(0.57) === 'early');
check('op tijd van het vuur', judge(0.7) === 'good');
check('te laat van het vuur', judge(0.85) === 'late');
check('gerecht blijft tot Klaar!', keepMeal('d', 'd', false));
check('na Klaar! een lege kom', !keepMeal('d', 'd', true));
check('gerecht van gisteren telt niet', !keepMeal('d', 'e', false));
check('tik op de pan', panTap({ x: 150, y: 206 }, 800));
check('tik vlak na het roeren telt niet', !panTap({ x: 150, y: 206 }, 300));
check('tik op de balk telt niet', !panTap({ x: 150, y: 40 }, 800));
check('tik onder het fornuis telt niet', !panTap({ x: 150, y: 300 }, 800));

// de badkamer: de spons maakt elke plek schuimig
const dirty = SPOTS.map(() => 0);
SPOTS.forEach(([x, y], i) => check(`spons op plek ${i}`, wash(dirty, { x, y }, 'spons')?.[i] === 1));
check('handdoek op een vieze plek doet niets', wash(dirty, { x: SPOTS[0][0], y: SPOTS[0][1] }, 'handdoek') === null);
check('overal schuim = spons klaar', stepDone(SPOTS.map(() => 1), 'spons') && !stepDone(dirty, 'spons'));

// een vinger staat 40 onder het plaatje: het gereedschap werkt waar het plaatje is
const finger = SPOTS.map(([x, y]) => ({ x, y: y + 40, touch: true }));
check('vinger onder de plek wast de plek', finger.every((p) => wash(dirty, toolPoint(p), 'spons')));
check('zonder toolPoint is het mis', !finger.every((p) => wash(dirty, p, 'spons')));
check('de muis wijst zelf', toolPoint({ x: 1, y: 50, touch: false }).y === 50 && toolPoint(null) === null);

// de winkel: 16 dingen voor samen 69 sterren
const total = ITEMS.reduce((sum, item) => sum + item.price, 0);
check('aanbod van de winkel', ITEMS.length === 16 && total === 69, `${ITEMS.length} dingen, ${total} sterren`);
check('kopen met te weinig sterren', buy([], ITEMS[0].price - 1, ITEMS[0]) === null);
check('kopen', buy([], ITEMS[0].price + 2, ITEMS[0])?.stars === 2);

// het gezin: met alles gedaan is iedereen blij
let family = freshFamily();
const doAct = (tool, i) => { family = act(family, tool, i, true).family || family; };
MEMBERS.forEach((_, i) => doAct('eten', i));
doAct('thee', 0);
[1, 2].forEach((i) => {
  for (let n = 0; n < THROWS; n++) doAct('bal', i);
  family = readTo(family, i);
  doAct('bed', i);
});
check('het gezin is helemaal blij', progress(family) === 1);

// de dag: de datum, en na het slapen een nieuwe dag
const first = today();
setNights(1);
check('na het slapen een nieuwe dag', first === localDate() && today() === `${first}/1`);
setNights(0);

if (failed) process.exit(1);
console.log('ok', count);
