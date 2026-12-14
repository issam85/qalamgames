// De knal en het einde van het potje.
import { alive, emit } from './game-util.js';

const BOOM = 2.6;

export function explode(g) {
  // Ontploft hij in de lucht, dan is de ontvanger de pineut: doorgeven is doorgeven.
  g.air = Boolean(g.flight);
  const loser = g.flight ? g.flight.to : g.holder;
  g.flight = null;
  g.holder = loser;
  g.loser = loser;
  g.players[loser].place = alive(g).length;
  g.players[loser].out = true;
  g.phase = 'boom';
  g.timer = BOOM;
  emit(g, 'boom', { who: loser });
}

export function isFinished(g) {
  const left = alive(g);
  return left.length === 1 || !left.some((p) => p.human >= 0);
}

export function finish(g) {
  const left = alive(g);
  if (left.length === 1) left[0].place = 1;
  g.phase = 'over';
  emit(g, 'over');
}
