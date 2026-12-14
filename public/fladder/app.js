// Fladder over Gouda: spelverloop, spellus en invoer.
import { fieldSize } from './config.js';
import { createWorld, flap, step } from './world.js';
import { createFx, addPoint, addCrash, updateFx } from './fx.js';
import { createSky, updateSky, drawScene } from './scene.js';
import { loadBest, saveBest } from './storage.js';
import { sound, unlockSound } from './sound.js';
import { bindControls } from './controls.js';
import { show, showMenu, showEnd, setWaiting, bindButtons } from './screens.js';
import { ctx, fit } from './stage.js';

const END_WAIT = 1000; // ms dat het eindscherm op zijn minst te zien is

let world;
let fx = createFx();
let sky = createSky();
let mode = 'menu'; // menu, play, pause, end
let endAt = 0;
let overFor = 0; // seconden sinds het landen
let best = loadBest();
let bestBefore = 0; // beste score toen dit potje begon

function newWorld() {
  const { w, h } = fieldSize(innerWidth, innerHeight);
  world = createWorld(w, h);
  overFor = 0;
  fx = createFx();
  sky = createSky();
  fit(world);
}

function startGame() {
  unlockSound();
  bestBefore = best;
  newWorld();
  mode = 'play';
  show(null);
}

// Bewaart een record meteen, ook als het potje niet wordt uitgespeeld.
function keepBest() {
  if (!world || world.score <= best) return;
  best = world.score;
  saveBest(best);
}

function endGame() {
  mode = 'end';
  endAt = performance.now();
  const record = world.score > bestBefore;
  keepBest();
  if (record) sound.record();
  showEnd(world.score, best, record);
}

// Na een botsing kan pauze niet meer: dan komt het eindscherm vanzelf.
function pause() {
  if (mode !== 'play' || world.state === 'fall' || world.state === 'over') return;
  mode = 'pause';
  show('pause');
}

function resume() {
  mode = 'play';
  show(null);
}

const endReady = () => performance.now() - endAt >= END_WAIT;

function toMenu() {
  keepBest();
  newWorld();
  mode = 'menu';
  showMenu(best);
}

function handle(events) {
  for (const e of events) {
    if (e.type === 'point') {
      sound.point();
      addPoint(fx, world.bird.x + 30, world.bird.y - 30);
    } else if (e.type === 'hit') {
      sound.hit();
      addCrash(fx, world.bird.x, world.bird.y);
    } else if (e.type === 'land') {
      sound.land();
    }
  }
}

function press() {
  unlockSound();
  if (mode === 'play' && flap(world)) sound.flap();
  else if (mode === 'end' && endReady()) startGame();
}

// Tijd zelf meten: requestAnimationFrame geeft niet overal een tijd mee.
let last = performance.now();
function frame() {
  const now = performance.now();
  const total = Math.min(0.05, (now - last) / 1000);
  let dt = total;
  last = now;
  if (mode === 'play' || mode === 'menu') {
    const events = [];
    while (dt > 0) {
      const part = Math.min(dt, 1 / 120);
      step(world, part, events);
      updateFx(fx, part);
      dt -= part;
    }
    handle(events);
    updateSky(sky, world.score, total);
    if (mode === 'play' && world.state === 'over') {
      overFor += total;
      if (overFor > 0.6) endGame();
    }
  } else if (mode === 'end') {
    updateFx(fx, total);
  }
  setWaiting(mode === 'end' && !endReady());
  drawScene(ctx, world, fx, sky, mode !== 'menu');
  requestAnimationFrame(frame);
}

bindControls({
  press,
  start: () => mode === 'menu' && startGame(),
  togglePause: () => (mode === 'play' ? pause() : mode === 'pause' && resume()),
});
bindButtons({
  start: startGame,
  again: () => endReady() && startGame(),
  endMenu: () => endReady() && toMenu(),
  menu: toMenu,
  resume,
  pause,
  press,
});

document.addEventListener('visibilitychange', () => {
  if (document.visibilityState !== 'hidden') return;
  keepBest();
  pause();
});
addEventListener('pagehide', keepBest);
addEventListener('resize', () => (mode === 'menu' ? newWorld() : fit(world)));

toMenu();
requestAnimationFrame(frame);
