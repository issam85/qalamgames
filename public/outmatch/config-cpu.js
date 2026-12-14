// Getallen van de CPU: de keeper en de veldspelers, per moeilijkheid.

// de CPU-keeper per moeilijkheid: reactietijd, duiksnelheid, vangen tot, foutje in het inschatten
export const KEEPER = {
  radius: 0.35,
  walk: 4.5,
  rush: 5.5,
  out: 0.6, // zo ver voor de doellijn
  outMax: 1.1,
  hold: 1, // seconden met de bal in de handen
  windup: 0.1, // aanloop van een duik
  diveTime: 0.55,
  down: 0.5,
  reach: 0.28, // armen tot de bal, staand
  diveReach: 0.75, // vanaf het midden tot de handen, liggend
  box: 4, // strafschopgebied: zo diep
  // guess = kans dat de keeper bij een penalty de goede kant kiest
  levels: {
    easy: { react: 0.34, step: 2.5, dive: 5.5, catch: 13, error: 0.8, guess: 0.2 },
    normal: { react: 0.26, step: 3.2, dive: 6.5, catch: 16, error: 0.55, guess: 0.3 },
    hard: { react: 0.18, step: 4, dive: 7.8, catch: 20, error: 0.3, guess: 0.45 },
  },
};

// de CPU-spelers per moeilijkheid: denktijd, snelheid, mikfout, tackles per seconde dichtbij, schietafstand;
// calm = zo lang laat de CPU een echte speler met rust nadat die de bal heeft aangenomen
export const CPU = {
  roles: ['achter', 'links', 'rechts'],
  levels: {
    easy: { think: 0.3, speed: 0.74, aimError: 0.3, tackle: 0.3, shootRange: 8, sprint: 0.35, calm: 1.2 },
    normal: { think: 0.13, speed: 0.92, aimError: 0.13, tackle: 0.9, shootRange: 11, sprint: 0.7, calm: 0.4 },
    hard: { think: 0.08, speed: 1, aimError: 0.07, tackle: 1.4, shootRange: 12.5, sprint: 0.9, calm: 0 },
  },
  pressRange: 1.4, // vanaf hier tackelen
  lane: 1.1, // een pass is vrij als niemand zo dicht bij de lijn staat
  call: 1.2, // seconden dat "om de bal roepen" geldt
};
