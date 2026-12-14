// Welke werelden open zijn, welke het laatst gekozen is, het beste percentage en het kleinste aantal pogingen per wereld.
import { readSave, patchSave } from './storage.js';

export function loadProgress(worldCount) {
  const { unlocked, best, attempts, last } = readSave();
  const open = Number.isInteger(unlocked) ? Math.min(worldCount, Math.max(1, unlocked)) : 1;
  return {
    unlocked: open,
    // de wereld die het laatst gekozen is; een oude opslag heeft die nog niet
    last: Number.isInteger(last) ? Math.min(worldCount - 1, Math.max(0, last)) : open - 1,
    best: best && typeof best === 'object' ? best : {},
    attempts: attempts && typeof attempts === 'object' ? attempts : {},
  };
}

function store(progress) {
  const { unlocked, best, attempts, last } = progress;
  patchSave({ unlocked, best, attempts, last });
}

export function rememberWorld(progress, index) {
  if (index === progress.last) return;
  progress.last = index;
  patchSave({ last: index });
}

export const bestOf = (progress, level) => Number(progress.best[level.name]) || 0;
// in hoeveel pogingen gehaald (0 = nog niet)
export const attemptsOf = (progress, level) => Number(progress.attempts[level.name]) || 0;

// de eerste wereld na deze (rondlopend) die nog geen 100% heeft; null = alles gehaald
export function nextOpen(progress, worlds, index) {
  for (let i = 1; i < worlds.length; i++) {
    const level = worlds[(index + i) % worlds.length];
    if (bestOf(progress, level) < 100) return level;
  }
  return null;
}

// geeft true terug bij een nieuw record
export function recordPercent(progress, level, percent) {
  if (percent <= bestOf(progress, level)) return false;
  progress.best[level.name] = percent;
  store(progress);
  return true;
}

export function completeWorld(progress, level, index, worldCount, count) {
  progress.best[level.name] = 100;
  const before = attemptsOf(progress, level);
  if (!before || count < before) progress.attempts[level.name] = count;
  progress.unlocked = Math.min(worldCount, Math.max(progress.unlocked, index + 2));
  store(progress);
}
