// Toetsen, tikken en de geluidsknop.
import { isMuted, setMuted, unlockSound } from './sound.js';

const FLAP_KEYS = ['Space', 'ArrowUp', 'KeyW'];

// Een zichtbare knop in een kaart regelt zijn eigen spatie en Enter.
function onCardButton(e) {
  const button = e.target.closest?.('.overlay button');
  return button && button.getClientRects().length > 0 && (e.code === 'Space' || e.code === 'Enter');
}

// `press` = fladderen of de hoofdknop, `main` = alleen de hoofdknop (Enter is geen speltoets).
export function bindControls({ press, main, togglePause }) {
  const mute = document.getElementById('mute');
  const toggleMute = () => {
    setMuted(!isMuted());
    unlockSound();
    draw();
  };
  addEventListener('keydown', (e) => {
    if (e.repeat && e.code === 'Enter') {
      e.preventDefault(); // ingedrukt houden telt één keer
    } else if (onCardButton(e)) {
      return;
    } else if (FLAP_KEYS.includes(e.code)) {
      e.preventDefault();
      if (!e.repeat) press();
    } else if (e.code === 'Escape' || e.code === 'KeyP') {
      if (!e.repeat) togglePause();
    } else if (e.code === 'Enter') {
      main();
    } else if (e.code === 'KeyM') {
      if (!e.repeat) toggleMute();
    }
  });
  document.getElementById('stage').addEventListener('pointerdown', (e) => {
    e.preventDefault();
    if (e.button > 0) return;
    press();
  });
  const draw = () => {
    mute.textContent = isMuted() ? '🔇' : '🔊';
    mute.setAttribute('aria-label', isMuted() ? 'Geluid aan' : 'Geluid uit');
    mute.setAttribute('aria-pressed', String(isMuted()));
  };
  mute.addEventListener('click', () => {
    toggleMute();
    mute.blur();
  });
  draw();
}
