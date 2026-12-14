// Alle getallen van het spel op één plek. Meters, seconden, meters per seconde.

export const STEP = 1 / 120; // vaste tijdstap van de natuurkunde

// De kooi: x = lengte (doelen op -x en +x), z = breedte, y = omhoog.
export const FIELD = {
  halfL: 15,
  halfW: 9,
  ceiling: 7, // het net boven de kooi
};

export const GOAL = {
  halfW: 2.5, // halve breedte van de doelmond
  height: 2.2,
  depth: 1.3,
  post: 0.07, // dikte van paal en lat (straal)
};

export const BALL = {
  radius: 0.22,
  gravity: 20,
  airDrag: 0.12, // per seconde
  roll: 1.1, // afremmen over de grond, per seconde
  bounce: 0.55, // stuiteren op de vloer
  wall: 0.72, // terugkaatsen tegen muur en plafond
  post: 0.62,
  net: 0.1, // het net vangt de bal op
  netHold: 0.3,
  substeps: 2,
};

export const PLAYER = {
  radius: 0.4,
  run: 6,
  sprint: 8.6,
  accel: 32,
  brake: 26,
  turn: 13, // radialen per seconde
  drain: 0.32, // uithouding per seconde sprinten
  regain: 0.22,
  rested: 0.3, // na leeg pas weer sprinten vanaf hier
};

export const CONTROL = {
  reach: 0.8, // afstand waarop je de bal aanneemt
  height: 0.7,
  hold: 0.58, // bal voor je voeten tijdens het dribbelen
  pull: 18, // hoe snel de bal naar je voeten komt
  maxTrap: 17, // hardere ballen neem je niet aan
  softSpeed: 10,
  softHeight: 1,
  noTouch: 0.3, // na een trap even niet aannemen
};

export const SHOT = {
  charge: 0.8, // seconden tot volle kracht
  min: 11,
  max: 27,
  lift: 2.2, // omhoog bij een zacht schot
  liftMax: 5.5,
  volley: 1.05, // een losse bal raak je tot hier
  assist: 0.6, // deel van de hoek naar binnen de palen dat wordt bijgestuurd
  assistCone: 0.35, // alleen als het schot net naast zou gaan (radialen)
  inside: 0.35, // zo ver binnen de paal mikt de hulp
  help: { cone: 0.9, assist: 1, inside: 0.7 }, // meer hulp voor echte spelers: geen paal maar raak
};

export const PASS = {
  cone: 0.95, // teamgenoten binnen deze hoek van je kijkrichting (radialen)
  min: 9,
  max: 19,
  perMeter: 0.9,
  lift: 0.6,
  blind: 14, // pass zonder teamgenoot in die richting
};

export const LOB = {
  up: 9.5, // snelheid omhoog (hoog genoeg om over de keeper te gaan)
  min: 6,
  max: 16,
  blind: 11, // zo ver zonder teamgenoot (meter)
};

export const TACKLE = {
  time: 0.3, // zo lang duurt de uitval
  speed: 9.5,
  reach: 1,
  poke: 6, // de bal schiet zo hard los
  stumble: 0.55, // mis = even struikelen
  cool: 0.8,
};

export { KEEPER, CPU } from './config-cpu.js';

export const TRICK = { // trucs na een kaatsbal tegen de rand (zie tricks.js)
  catchTime: 2, // zo lang na het kaatsen telt de bal als je eigen kaatsbal
  flip: 3, // flip reset: zo lang mag je schieten voor een krulschot
  curl: 0.26, // zo ver (radialen) gaat het krulschot eerst naar buiten
  power: 1.15, // en zoveel harder
  air: 5, // Jezusloop: seconden in de lucht
  height: 1.3, // zo hoog loop je (boven de anderen uit)
  reach: 2.2, // een losse kaatsbal pak je tot hier met een sprong
  airAim: 0.9, // een schot uit de lucht gaat naar deze hoogte bij het doel
};

// de wedstrijd: speeltijd, blessuretijd (een van beide, willekeurig) en penalty's
export const MATCH = {
  length: 90,
  extras: [10, 20],
  goalPause: 1.6, // juichen voordat de bal terug naar het midden gaat
  kickWait: 1.2, // het andere team wacht even bij de aftrap
  penalties: 3, // per team, daarna om en om tot er een verschil is
  spot: 5, // penaltystip: zo ver van de doellijn
  aimPeriod: 1.6, // de pijl gaat in zoveel seconden heen en terug
  powerPeriod: 1.1,
  resultPause: 1.4, // even kijken hoe de penalty afliep
};
