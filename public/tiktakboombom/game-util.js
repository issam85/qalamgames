// Kleine hulpjes voor de spelregels: hoe ver de lont is, wie er nog meedoet, wie volgt.
export const progress = (g) => Math.min(1, g.elapsed / g.fuse);
export const alive = (g) => g.players.filter((p) => !p.out);
export const emit = (g, type, data = {}) => g.events.push({ type, ...data });

export function nextAlive(g, i) {
  const n = g.players.length;
  for (let k = 1; k <= n; k++) {
    const j = (i + k) % n;
    if (!g.players[j].out) return j;
  }
  return i;
}
