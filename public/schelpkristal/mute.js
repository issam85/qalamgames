// De dempknop linksboven, naast de terugknop: alles stil of weer aan. Het spel onthoudt
// het (game.muted), ook na herladen.
import { setMuted } from './sound.js';
import { SOUND_ICONS } from './icons.js';

export function initMute(game, save) {
  const btn = document.getElementById('mute-btn');
  const show = () => {
    setMuted(game.muted);
    btn.setAttribute('aria-pressed', String(game.muted));
    btn.innerHTML = SOUND_ICONS[game.muted ? 'uit' : 'aan'];
  };
  btn.addEventListener('click', () => {
    game.muted = !game.muted;
    save();
    show();
  });
  show();
}
