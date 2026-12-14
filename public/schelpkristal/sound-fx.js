// De geluidjes van het spel, eigen klanken (geen bestaande melodie): een oplopend riedeltje
// als iets af is, een plons bij een parel en een zacht tikje bij een keuze.
import { tone, noise } from './sound.js';

// after = zoveel seconden later beginnen (bij kopen: na de ting)
export const riedel = (after = 0) => [523, 659, 784, 1047].forEach((freq, k) => tone(freq, after + k * 0.12, 0.12, 0.12));
export const plons = () => noise(0.25, 1200, 200, 0.1);
export const tik = () => tone(660, 0, 0.05, 0.06);
