// Eén knop: spatie, pijl omhoog, W, klik of tik. Elke vinger telt apart (pointerId).
import { unlockSound } from './sound.js';

const KEYS = new Set(['Space', 'ArrowUp', 'KeyW']);
// spatie op een van deze knoppen is die knop. Een wereldkaartje of kleur niet: daarna start spatie
const OWN_SPACE = '#start, #practice, .sound, .overlay button';

// alleen een knop die je ziet: een verborgen knop houdt soms nog even de focus
const shown = (el) => Boolean(el) && el.getClientRects().length > 0;

export function createInput(onPress) {
  const keys = new Set();
  const pointers = new Set();
  let pressed = false;
  let armed = true; // na terugkomen telt vasthouden pas weer als alles een keer los is geweest

  const down = () => keys.size > 0 || pointers.size > 0;
  function lift() {
    if (!down()) armed = true;
  }

  function press(source) {
    pressed = true;
    onPress(source);
  }

  window.addEventListener('keydown', (e) => {
    unlockSound();
    if (e.code === 'Enter' || e.code === 'NumpadEnter') { // start net als spatie, maar is geen sprong
      if (!e.repeat && !shown(e.target.closest?.('button'))) onPress('key');
      return;
    }
    if (!KEYS.has(e.code)) return;
    if (e.code === 'Space' && shown(e.target.closest?.(OWN_SPACE))) return;
    e.preventDefault();
    if (e.repeat || keys.has(e.code)) return;
    keys.add(e.code);
    press('key');
  });
  window.addEventListener('keyup', (e) => {
    keys.delete(e.code);
    lift();
  });
  window.addEventListener('pointerdown', (e) => {
    unlockSound();
    if (e.target.closest('button, .menu, .overlay')) return; // knoppen en menu zijn geen sprong
    pointers.add(e.pointerId);
    press('pointer');
  });
  const release = (e) => {
    if (e.type === 'pointerup') unlockSound(); // een vinger telt pas bij loslaten als druk
    pointers.delete(e.pointerId);
    lift();
  };
  window.addEventListener('pointerup', release);
  window.addEventListener('pointercancel', release);
  // muis het venster uit: dan komt er geen pointerup meer
  document.documentElement.addEventListener('pointerleave', (e) => {
    if (e.pointerType === 'mouse') release(e);
  });
  window.addEventListener('contextmenu', (e) => e.preventDefault()); // lang drukken = geen menu
  window.addEventListener('blur', () => {
    keys.clear();
    pointers.clear();
    lift();
  });

  return {
    held: () => armed && down(),
    // na een botsing of pauze: een vinger of toets die nog neer is, springt niet meteen
    requireRelease() {
      armed = false;
      lift();
    },
    takePress() {
      const was = pressed;
      pressed = false;
      return was;
    },
  };
}
