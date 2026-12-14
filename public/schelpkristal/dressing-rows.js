// De soorten in het kleedhokje en de kleurrij: het icoon van wat je kleurt met de kleuren
// in een strook die opzij schuift, en een pijl naar de rest. Gebruikt door dressing.js.
import { HAIR_CAT, FACE_CAT } from './hair-pick.js';
import { catOf } from './outfit-pick.js';
import { BUTTON_ICONS } from './icons.js';

// de soorten op het scherm; rows = de rijen uit CATS die erbij horen
const label = (key) => catOf(key).label;
export const SCREEN_CATS = [
  { key: 'jurk', label: label('jurk'), rows: ['jurk', 'patroon'] },
  { key: 'kroon', label: label('kroon'), rows: ['kroon'] },
  { ...HAIR_CAT, look: true, rows: ['speld'] },
  { ...FACE_CAT, look: true, rows: [] },
  { key: 'ketting', label: label('ketting'), rows: ['ketting'] },
  { key: 'sieraden', label: 'Sieraden', rows: ['oorbellen', 'armband'] },
  { key: 'schoenen', label: label('schoenen'), rows: ['schoenen'] },
  { key: 'zwem', label: label('zwem'), rows: ['zwem'] },
];

const STEP = 4 * 46; // vier rondjes verder

// naar de volgende kleuren; aan het eind weer vooraan
function moreButton(strip) {
  const more = document.createElement('button');
  more.className = 'strip-more';
  more.setAttribute('aria-label', 'Meer kleuren');
  more.innerHTML = BUTTON_ICONS.pijl;
  more.addEventListener('click', () => {
    const end = strip.scrollLeft + strip.clientWidth >= strip.scrollWidth - 4;
    if (end) strip.scrollTo({ left: 0, behavior: 'smooth' });
    else strip.scrollBy({ left: STEP, behavior: 'smooth' });
  });
  return more;
}

function colorRow({ key, icon, swatches }) {
  const row = document.createElement('div');
  row.className = 'color-row';
  const strip = document.createElement('div');
  strip.className = 'strip';
  strip.dataset.key = key;
  strip.append(...swatches);
  row.innerHTML = `<span class="row-ico">${icon}</span>`;
  row.append(strip, moreButton(strip));
  return row;
}

// Zet de kleurrijen neer. Elke strook blijft waar hij was, ook al zijn de rondjes nieuw;
// dat kan pas als de rij in de pagina staat.
export function showColorRows(el, rows) {
  const strips = () => [...el.querySelectorAll('.strip')];
  const was = new Map(strips().map((s) => [s.dataset.key, s.scrollLeft]));
  el.replaceChildren(...rows.map(colorRow));
  strips().forEach((s) => {
    s.scrollLeft = was.get(s.dataset.key) || 0;
    s.nextElementSibling.hidden = s.scrollWidth <= s.clientWidth;
  });
}
