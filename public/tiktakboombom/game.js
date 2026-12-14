// De spelregels, zonder tekenen of geluid (zo te testen). Spelers zitten op volgorde
// in de kring; de bom gaat altijd naar de volgende die nog meedoet.
import { cpuPlan } from './cpu.js';
import { progress, alive, emit, nextAlive } from './game-util.js';
import { explode, isFinished, finish } from './ending.js';

export { progress, nextAlive };

export const FUSE_MIN = 12;
export const FUSE_MAX = 30;
const INTRO = 1.8;
const DROP = 0.8; // zo lang ben je de bom kwijt als je hem laat vallen
const GRACE = 0.16; // zo kort voor de landing telt een druk nog als goed

export function startRound(g) {
  const first = g.loser >= 0 ? nextAlive(g, g.loser)
    : g.players.indexOf(alive(g)[Math.floor(g.rng() * alive(g).length)]);
  g.round += 1;
  g.phase = 'intro';
  g.timer = INTRO;
  g.fuse = FUSE_MIN + g.rng() * (FUSE_MAX - FUSE_MIN);
  g.elapsed = 0;
  g.blink = 0;
  g.holder = first;
  g.flight = null;
  g.drop = 0;
  g.wait = cpuPlan(0, g.rng).hold;
  emit(g, 'round');
}

function throwBomb(g, from) {
  const to = nextAlive(g, from);
  const dur = 0.55 - 0.27 * progress(g);
  g.flight = { from, to, t: 0, dur, early: false, buffered: false };
  emit(g, 'throw', { from, to });
}

function land(g) {
  const { to, early, buffered } = g.flight;
  g.flight = null;
  g.holder = to;
  if (g.players[to].human >= 0) {
    if (early) {
      g.drop = DROP;
      emit(g, 'drop', { who: to });
      return;
    }
    emit(g, 'land', { who: to });
    if (buffered) throwBomb(g, to);
    return;
  }
  const plan = cpuPlan(progress(g), g.rng);
  g.wait = plan.hold;
  if (plan.drops) {
    g.drop = DROP;
    emit(g, 'drop', { who: to });
  }
}

function play(g, dt) {
  g.elapsed += dt;
  if (g.elapsed >= g.fuse) {
    explode(g);
    return;
  }
  const p = progress(g);
  const before = Math.floor(g.blink);
  g.blink += dt * (1.4 + 9.6 * p * p);
  if (Math.floor(g.blink) > before) emit(g, 'tick', { n: Math.floor(g.blink), p });
  if (g.flight) {
    g.flight.t += dt;
    if (g.flight.t >= g.flight.dur) land(g);
  } else if (g.drop > 0) {
    g.drop -= dt;
  } else if (g.players[g.holder].human < 0) {
    g.wait -= dt;
    if (g.wait <= 0) throwBomb(g, g.holder);
  }
}

export function step(g, dt) {
  if (g.phase === 'menu') {
    g.blink += dt * 1.4;
  } else if (g.phase === 'intro') {
    g.timer -= dt;
    if (g.timer <= 0) {
      g.phase = 'play';
      emit(g, 'go');
    }
  } else if (g.phase === 'boom') {
    g.timer -= dt;
    if (g.timer <= 0) {
      if (isFinished(g)) finish(g);
      else startRound(g);
    }
  } else if (g.phase === 'play') {
    play(g, dt);
  }
}

// Een speler drukt; true = de druk telt. Te vroeg (bom vliegt nog naar je toe) = vallen.
export function press(g, human) {
  const i = g.players.findIndex((p) => p.human === human && !p.out);
  if (g.phase !== 'play' || i < 0) return false;
  const f = g.flight;
  if (!f) {
    if (g.holder !== i || g.drop > 0) return false;
    throwBomb(g, i);
    return true;
  }
  if (f.to !== i || f.early) return false;
  if (f.dur - f.t <= GRACE) f.buffered = true;
  else {
    f.early = true;
    emit(g, 'early', { who: i });
  }
  return f.buffered;
}
