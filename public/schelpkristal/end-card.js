// De eindkaart van strand en zee ("Alles gevonden!", "Alle parels!").
import { riedel } from './sound-fx.js';

// Laat de kaart zien, met een riedeltje. De groene knop ("Terug") krijgt de focus, dan kun je met spatie of
// Enter verder; "Nog een keer" is Tab terug.
export function showEnd(el) {
  el.hidden = false;
  el.querySelector('.btn.green').focus();
  riedel();
}
