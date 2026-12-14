// De schermen (menu, pauze, einde): tonen, cijfers invullen en de knoppen.
const $ = (id) => document.getElementById(id);
const MAIN = { menu: 'start', pause: 'resume', end: 'again' }; // hoofdknop per scherm
const ui = { menu: $('menu'), pause: $('pause'), end: $('end'), back: $('to-menu') };

// Toon één scherm; null = het spel zelf.
export function show(name) {
  for (const key of ['menu', 'pause', 'end']) ui[key].hidden = key !== name;
  ui.back.hidden = name !== null;
  $('mute').hidden = name === null; // tijdens het vliegen is ook die hoek een fladder
  if (name) $(MAIN[name]).focus({ preventScroll: true });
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

// Het eindscherm wacht even, zodat je eerst je score ziet: de knoppen zijn dan flets.
export function setWaiting(on) {
  ui.end.classList.toggle('wacht', on);
}

export function bindButtons({ start, again, endMenu, menu, resume, pause, press }) {
  $('start').addEventListener('click', start);
  $('again').addEventListener('click', again);
  $('end-menu').addEventListener('click', endMenu);
  $('resume').addEventListener('click', resume);
  $('pause-menu').addEventListener('click', menu);
  ui.back.addEventListener('click', () => {
    ui.back.blur();
    pause();
  });
  // Naast de knoppen tikken is ook goed: opnieuw. Met 'click', want na 'pointerdown' zou
  // dezelfde tik nog op de pauzeknop vallen die dan net verschijnt.
  ui.end.addEventListener('click', (e) => {
    if (!e.target.closest('button')) press();
  });
}
