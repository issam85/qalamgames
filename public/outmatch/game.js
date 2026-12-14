// Spelverloop: startscherm, de wedstrijd (3 tegen 3), blessuretijd, penalty's en het eindscherm.
import { createMatch, resetMatch, stepMatch, takeEvents } from './rules.js';
import { createInput } from './input.js';
import { createView } from './view.js';
import { updateHud, showGoal, showToast } from './hud.js';
import { showStart, showEnd, showNoWebgl } from './screens.js';
import { setHumans } from './teams.js';
import { setTouchPlayers } from './touch.js';
import { keysLine } from './help.js';
import { play } from './sound.js';
import { initMute } from './mute.js';

const match = createMatch({ level: 'easy' }); // de bots zijn te snel op normaal; kiezen komt in het menu
const input = createInput();
const upright = window.matchMedia('(orientation: portrait) and (pointer: coarse)');
let humans = ['p1'];
let last = performance.now();
let view = null;
try {
  view = createView(document.getElementById('view'), match);
} catch {
  showNoWebgl();
}

// count: 1 of 2 spelers; bij Opnieuw blijft het aantal hetzelfde
function start(count = humans.length) {
  humans = count > 1 ? ['p1', 'p2'] : ['p1'];
  setHumans(match.players, humans);
  match.players.forEach((p) => { p.wait = !p.cpu; }); // zie doActions: de starttoets is nog geen pass of schot
  setTouchPlayers(humans);
  document.querySelector('.keys').textContent = keysLine(count);
  document.querySelector('.scoreboard .home').textContent = count > 1 ? 'Wij' : 'Jij';
  resetMatch(match);
  showToast('Aftrap!');
  play({ type: 'start' });
}

const PENALTY_TEXT = { goal: 'Raak!', save: 'Gestopt!', mis: 'Mis!' };

function onEvent(e) {
  play(e);
  if (e.type === 'goal') showGoal(e.team === 0 ? 'GOAL!' : 'Tegengoal…');
  else if (e.type === 'save') showToast(e.caught ? 'Gevangen!' : 'Gered!');
  else if (e.type === 'injury') showToast(`+${e.extra} seconden blessuretijd`, 1800);
  else if (e.type === 'shootout') showToast("Gelijk! Penalty's", 1800);
  else if (e.type === 'penalty') showToast(PENALTY_TEXT[e.result]);
  else if (e.type === 'flip' && !e.player.cpu) showToast('Flip reset! Schiet = krulschot, Lob = Luchtloop', 1600);
  else if (e.type === 'airwalk') showToast(`Luchtloop! ${e.player.name} loopt door de lucht`, 1600);
  else if (e.type === 'kick' && e.curl && !e.player.cpu) showToast('Krulschot!', 900);
  else if (e.type === 'fulltime') setTimeout(() => showEnd(match, () => start()), e.shootout ? 600 : 1200);
}

// requestAnimationFrame geeft in de browser van de app geen tijd mee: zelf meten
function frame() {
  const now = performance.now();
  const dt = Math.min((now - last) / 1000, 0.05);
  last = now;
  if (!upright.matches) stepMatch(match, input.intents(humans), dt); // rechtop: even pauze
  takeEvents(match).forEach(onEvent);
  view.draw(dt);
  updateHud(match);
  requestAnimationFrame(frame);
}

initMute();
if (view) {
  showStart(start);
  requestAnimationFrame(frame);
}
