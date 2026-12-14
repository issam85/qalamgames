// De luidsprekerknoppen: één onder de pauzeknop, één in het menu. Ze staan altijd gelijk.
import { ICONS } from './icons.js';
import { isMuted, setMuted } from './sound.js';

const buttons = [...document.querySelectorAll('.sound')];

function refresh() {
  const on = !isMuted();
  buttons.forEach((button) => {
    button.innerHTML = on ? ICONS.soundOn : ICONS.soundOff;
    button.setAttribute('aria-pressed', on);
  });
}

buttons.forEach((button) => button.addEventListener('click', () => {
  setMuted(!isMuted());
  refresh();
  button.blur(); // anders is de volgende spatie deze knop in plaats van een sprong
}));
refresh();
