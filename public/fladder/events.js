// Geluid en effecten bij wat er in het spel gebeurt: punt, botsing, landen.
import { addPoint, addCrash } from './fx.js';
import { sound } from './sound.js';

export function handle(events, fx, bird) {
  for (const e of events) {
    if (e.type === 'point') {
      sound.point();
      addPoint(fx, bird.x + 30, bird.y - 30);
    } else if (e.type === 'hit') {
      sound.hit();
      addCrash(fx, bird.x, bird.y);
    } else if (e.type === 'land') {
      sound.land();
    }
  }
}
