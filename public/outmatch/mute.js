// De geluidsknop linksboven: aan of uit, en dat blijft zo na herladen.
import { setMuted } from './sound.js';
import { readSave, patchSave } from './storage.js';

const button = document.getElementById('mute');

function show(sound) {
  setMuted(!sound);
  button.classList.toggle('off', !sound);
  button.setAttribute('aria-label', sound ? 'Geluid uit' : 'Geluid aan');
}

export function initMute() {
  show(readSave().sound);
  button.addEventListener('click', () => {
    const sound = button.classList.contains('off');
    patchSave({ sound });
    show(sound);
    button.blur(); // anders schakelt spatie het geluid in plaats van te starten of te passen
  });
}
