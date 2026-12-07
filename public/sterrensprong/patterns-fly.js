// Vliegstukken: door een poort op het tapijt, tussen vloer en plafond door poortjes, weer lopen.
// Vasthouden = omhoog, loslaten = zakken. Wat je ziet is precies wat je raakt.
import { saw } from './patterns-hazards.js';

const CEILING = 7; // onderkant van het plafond
const BOTTOMS = [2, 4, 1, 3, 2, 4, 3, 1]; // onderkant van elke opening, om en om hoog en laag

const block = (x, y, w, h) => ({ type: 'block', x, y, w, h });
const thorns = (x, w) => ({ type: 'thorn', x, y: 0, w, h: 0.5 });
const spike = (x, y, dir) => ({ type: 'spike', x, y, w: 1, h: 1, dir });
const PILLAR = 0.6; // breedte van een pilaar
const TRIM = 0.5; // elke pilaar is aan de kant van de opening zoveel korter: opening = gap + 1
const capAt = (at) => at + PILLAR / 2 - 0.5; // een punt van 1 breed, midden op de pilaar

// één poortje: een pilaar van onder en van boven, met spiky punten rond de opening
function gate(at, bottom, gap, spiky) {
  const parts = [];
  const low = Math.max(0, bottom - TRIM); // bovenkant van de onderste pilaar, punt meegerekend
  const high = Math.min(CEILING, bottom + gap + TRIM + (spiky ? 1 : 0)); // onderkant van de bovenste
  if (spiky && low >= 1) {
    if (low > 1) parts.push(block(at, 0, PILLAR, low - 1));
    parts.push(spike(capAt(at), low - 1, 'up'), spike(at - 1, Math.max(0, low - 2), 'left'));
  } else if (low > 0) parts.push(block(at, 0, PILLAR, low));
  if (spiky) parts.push(spike(capAt(at), high - 1, 'down'), spike(at - 1, high, 'left'));
  if (high < CEILING) parts.push(block(at, high, PILLAR, CEILING - high));
  return parts;
}

// gates = aantal openingen, gap + 1 = hoe hoog een opening is (gap 3 makkelijk, 2 moeilijk)
// spiky = punten rond de openingen, saws = zagen half in het plafond tussen de poortjes
export const flight = (gates, gap, { spiky = false, saws = false } = {}) => (x, tempo) => {
  // eerst ruim een seconde vrij vliegen om gevoel te krijgen; doornen pas vlak voor het eerste poortje
  const lead = Math.ceil(tempo.speed * 1.4) + 4;
  const step = Math.ceil(tempo.speed * 0.6) + 4 + (spiky ? 1 : 0);
  const parts = [];
  for (let i = 0; i < gates; i++) {
    const bottom = Math.min(BOTTOMS[i % BOTTOMS.length], CEILING - gap - (spiky ? 1 : 0));
    const at = x + lead + i * step;
    parts.push(...gate(at, bottom, gap, spiky));
    if (saws && i + 1 < gates) parts.push(saw(at + step / 2 + 0.5, CEILING, 1.1));
  }
  const end = x + lead + (gates - 1) * step + 6;
  parts.push(block(x + 2, CEILING, end - x - 2, 1), thorns(x + lead - 3, end - x - lead - 1));
  return {
    parts,
    portals: [{ x: x + 1, mode: 'fly' }, { x: end, mode: 'run' }],
    width: end - x + 8,
  };
};
