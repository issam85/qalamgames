// Het knippen bij de kapper: de schaar knipt een lok af waar hij doorheen gaat, en het
// stukje valt naar beneden.
import { onHair, cut } from './salon-actions.js';

const FALL_MS = 700; // zo lang valt een afgeknipt stukje

// hair(), setHair(patch), say(tekst), renderPanel() en draw() komen van de kapper.
// snip(from, to) = de schaar gaat van from naar to · pieces() = wat er nu valt
export function createCutter({ hair, setHair, say, renderPanel, draw }) {
  let falling = [];

  // laat de afgeknipte stukjes vallen tot ze weg zijn
  function fall() {
    const now = performance.now();
    falling = falling.filter((piece) => now - piece.t < FALL_MS);
    draw();
    if (falling.length) requestAnimationFrame(fall);
  }

  // knippen kan alleen in los haar: de schaar knipt elke lok af waar hij doorheen gaat
  function snip(from, to) {
    if (hair().style !== 0) {
      if (!onHair(to)) return;
      setHair({ style: 0 });
      say('Je haar gaat los, dan kun je knippen.');
      renderPanel();
      return;
    }
    const result = cut(hair().ends, from, to);
    if (!result) return;
    setHair({ ends: result.ends });
    say('Knip, knip! Morgen is het weer een stukje gegroeid.');
    const now = performance.now();
    if (!falling.length) requestAnimationFrame(fall);
    falling.push(...result.pieces.map((piece) => ({ ...piece, t: now })));
  }

  return { snip, pieces: () => falling };
}
