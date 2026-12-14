// De soorten in het kleedhokje en de kleurrij: het icoon van wat je kleurt met de kleuren
// in een strook die opzij schuift. Gebruikt door dressing.js.
import { HAIR_CAT, FACE_CAT } from './hair-pick.js';
import { catOf } from './outfit-pick.js';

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

export function colorRow({ icon, swatches }) {
  const row = document.createElement('div');
  row.className = 'color-row';
  const strip = document.createElement('div');
  strip.className = 'strip';
  strip.append(...swatches);
  row.innerHTML = `<span class="row-ico">${icon}</span>`;
  row.append(strip);
  return row;
}
