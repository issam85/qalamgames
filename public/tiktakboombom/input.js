// Doorgeven met één toets per speler, ver uit elkaar over het toetsenbord.
// Op een tablet tik je bij je eigen poppetje (app.js zoekt uit wie dat is).
// Toont het spel een handje of een toets? Dat volgt wat je het laatst gebruikte, want een
// Chromebook heeft vaak allebei.
let touch = matchMedia('(hover: none)').matches;
export const isTouch = () => touch;

// e.code, zodat het ook werkt met een ander toetsenbord of hoofdletters.
const KEYS = {
  KeyA: { glyph: 'A', name: 'A' },
  KeyG: { glyph: 'G', name: 'G' },
  Space: { glyph: 'Spatie', name: 'spatie' },
  KeyL: { glyph: 'L', name: 'L' },
  ArrowRight: { glyph: '→', name: '→' },
};

const LAYOUTS = {
  1: ['ArrowRight'],
  2: ['KeyA', 'ArrowRight'],
  3: ['KeyA', 'Space', 'ArrowRight'],
  4: ['KeyA', 'KeyG', 'KeyL', 'ArrowRight'],
  5: ['KeyA', 'KeyG', 'Space', 'KeyL', 'ArrowRight'],
};

// Tijdens het spelen mag de pagina eromheen niet scrollen.
const SCROLL = new Set(['Space', 'ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight']);

// Wat boven je hoofd staat als de bom bij je is.
export function keyGlyph(human, humans) {
  return isTouch() ? '👆' : KEYS[LAYOUTS[humans][human]].glyph;
}

// Wat achter je naam staat; op een tablet niets.
export function keyName(human, humans) {
  return isTouch() ? '' : KEYS[LAYOUTS[humans][human]].name;
}

// h: getHumans(), playing(), onKey(who), onScreenKey(e), onTap(clientX, clientY),
// onEscape(), onActivity(), onSwitch() = van toetsen naar tikken of terug
export function bindInput(stage, h) {
  function use(byTouch) {
    if (touch === byTouch) return;
    touch = byTouch;
    h.onSwitch();
  }

  addEventListener('keydown', (e) => {
    h.onActivity();
    if (KEYS[e.code] || /^(Digit|Numpad)[1-5]$/.test(e.code)) use(false);
    if (e.code === 'Escape') {
      h.onEscape();
      return;
    }
    if (!h.playing()) {
      h.onScreenKey(e);
      return;
    }
    if (SCROLL.has(e.code)) e.preventDefault();
    if (e.repeat) return;
    const who = LAYOUTS[h.getHumans()].indexOf(e.code);
    if (who >= 0) h.onKey(who);
  });
  addEventListener('pointerdown', (e) => {
    h.onActivity();
    if (e.pointerType === 'touch') use(true);
  });
  stage.addEventListener('pointerdown', (e) => {
    e.preventDefault();
    h.onTap(e.clientX, e.clientY);
  });
  stage.addEventListener('contextmenu', (e) => e.preventDefault());
}
