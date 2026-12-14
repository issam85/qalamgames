// Pauze (knop linksboven, Escape of het tabblad weg) en de ▶-knop van het eindscherm. Na de
// pauze telt het spel 3-2-1 af.
import { WORLDS } from './levels.js';
import { showPause, hideOverlay } from './hud.js';
import { nextOpen } from './progress.js';
import { suspendSound, resumeSound } from './sound.js';
import { COUNTDOWN } from './countdown.js';

const $ = (id) => document.getElementById(id);

export function createPause(g, { input, tries, progress, play, backToMenu, loadLevel }) {
  function pauseGame() {
    if (!['run', 'wait', 'dead'].includes(g.mode)) return;
    g.resumeTo = g.mode;
    g.mode = 'paused';
    showPause();
    suspendSound();
  }

  function resume() {
    hideOverlay();
    resumeSound();
    input.requireRelease();
    input.takePress();
    if (g.resumeTo === 'dead') {
      g.mode = 'dead';
      return;
    }
    g.mode = 'wait'; // eerst 3-2-1 (countdown.js), dan pas verder
    g.pause = COUNTDOWN;
    g.counting = true;
  }

  // ▶ in de pauze of op het eindscherm (ook met spatie)
  function goOn() {
    if (g.mode === 'paused') return resume();
    if (g.mode !== 'won' || g.pause > 0) return undefined;
    if (tries.practice) return play(false); // oefenen gehaald: nu echt, vanaf de gouden checkpoints
    const next = nextOpen(progress, WORLDS, g.worldIndex);
    if (!next) return backToMenu(); // alles gehaald
    loadLevel(WORLDS.indexOf(next));
    return play(false);
  }

  $('pause').addEventListener('click', pauseGame);
  $('overlay-go').addEventListener('click', goOn);
  $('overlay-menu').addEventListener('click', () => {
    resumeSound();
    backToMenu();
  });
  document.addEventListener('visibilitychange', () => {
    if (document.hidden) pauseGame();
  });
  window.addEventListener('keydown', (e) => {
    if (e.code === 'Escape') pauseGame();
  });
  return { goOn };
}
