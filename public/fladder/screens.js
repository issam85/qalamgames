// De schermen (menu, pauze, einde): tonen, cijfers invullen en de knoppen.
const $ = (id) => document.getElementById(id);
const ui = { menu: $('menu'), pause: $('pause'), end: $('end'), back: $('to-menu') };

// Toon één scherm; null = het spel zelf.
export function show(name) {
  for (const key of ['menu', 'pause', 'end']) ui[key].hidden = key !== name;
  ui.back.hidden = name !== null;
}

export function showMenu(best) {
  $('menu-best').textContent = best;
  show('menu');
}

export function showEnd(score, best, record) {
  $('end-score').textContent = score;
  $('end-best').textContent = best;
  $('end-record').hidden = !record;
  show('end');
}

export function bindButtons({ start, again, menu, resume, pause }) {
  $('start').addEventListener('click', start);
  $('again').addEventListener('click', again);
  $('end-menu').addEventListener('click', menu);
  $('resume').addEventListener('click', resume);
  $('pause-menu').addEventListener('click', menu);
  ui.back.addEventListener('click', pause);
}
