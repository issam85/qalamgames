// De plekken in de kring: wie staat waar en waar komt het rondje met de toets.
import { ellipsePoint } from './scene-bg.js';

const LANDSCAPE = { w: 960, h: 540, cx: 480, cy: 332, rx: 318, ry: 152 };
const PORTRAIT = { w: 540, h: 860, cx: 270, cy: 500, rx: 176, ry: 268 };
const SEAT = Math.PI / 3; // zes plekken in de kring
export const CHEST = 44; // zo hoog boven de voeten houdt een kind de bom vast

export function createSeats() {
  let view = LANDSCAPE;
  const angles = [];

  // Waar de kring begint. Alleen op een staand scherm: jij staat onderaan, want bovenaan
  // valt je rondje over de rij met uitgevallen kinderen.
  function baseOf(g) {
    if (g.humans >= 2) return -Math.PI / 2 - SEAT;
    return view.h > view.w ? Math.PI / 2 : -Math.PI / 2;
  }

  const inCircle = (g, i) => !g.players[i].out
    || (i === g.loser && (g.phase === 'boom' || g.phase === 'over'));
  const seated = (g) => g.players.map((_, i) => i).filter((i) => inCircle(g, i));
  const pos = (i) => ellipsePoint(view, angles[i] ?? 0);

  // Met 2 of meer spelers houdt iedereen zijn plek (wie eruit ligt laat een gat), dan hoef
  // je je poppetje niet te zoeken. Alleen: de kring sluit zich weer.
  function targets(g) {
    const list = seated(g);
    const base = baseOf(g);
    const map = {};
    list.forEach((i, k) => {
      map[i] = base + (g.humans >= 2 ? i * SEAT : (k * Math.PI * 2) / list.length);
    });
    return map;
  }

  function update(g, dt) {
    const map = targets(g);
    Object.entries(map).forEach(([i, target]) => {
      if (angles[i] === undefined) angles[i] = target;
      let d = (target - angles[i]) % (Math.PI * 2);
      if (d > Math.PI) d -= Math.PI * 2;
      if (d < -Math.PI) d += Math.PI * 2;
      angles[i] += d * Math.min(1, dt * 5);
    });
  }

  // Waar het rondje met de toets staat: boven het hoofd, maar liggend in de onderste helft
  // schuin ernaast; daarboven staan het naambordje van een ander en "TIK… TAK…".
  function promptAt(p) {
    if (view.w > view.h && p.y > view.cy) {
      return { x: p.x + (p.x >= view.cx ? 84 : -84), y: p.y - 62 };
    }
    return { x: p.x, y: Math.max(36, p.y - 142) };
  }

  // Welke speler hoort bij een tik op het veld (2 of meer spelers)? Elk kind heeft een vast
  // vak. -1 = niemand: het midden, een computerkind of iemand die eruit ligt.
  function humanAt(g, x, y) {
    const near = g.players.find((p, i) => {
      if (p.human < 0 || p.out) return false;
      const q = promptAt(pos(i));
      return Math.hypot(x - q.x, y - q.y) <= 45;
    });
    if (near) return near.human;
    const { cx, cy, rx, ry } = view;
    if (((x - cx) / (0.2 * rx)) ** 2 + ((y - (cy - 8)) / (0.2 * ry)) ** 2 < 1) return -1;
    // Je tikt meestal op het lijf, dus rekenen vanaf een stukje lager: de voeten.
    const a = Math.atan2((y + CHEST - cy) / ry, (x - cx) / rx);
    const seat = ((Math.round((a - baseOf(g)) / SEAT) % 6) + 6) % 6;
    const p = g.players[seat];
    return p.out ? -1 : p.human;
  }

  return {
    update,
    seated,
    pos,
    promptAt,
    humanAt,
    angle: (i) => angles[i] ?? 0,
    reset() { angles.length = 0; },
    setPortrait(portrait) { view = portrait ? PORTRAIT : LANDSCAPE; return view; },
    get view() { return view; },
  };
}
