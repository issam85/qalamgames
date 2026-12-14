// Kleine plaatjes (SVG) voor meldingen, knoppen en het menu: zien in plaats van lezen.
const svg = (body) => `<svg viewBox="0 0 24 24" aria-hidden="true">${body}</svg>`;

const STAR_PATH = 'M12 1.8l3.1 6.6 7.2.9-5.3 5 1.4 7.1L12 17.9l-6.4 3.5 1.4-7.1-5.3-5 7.2-.9z';

const diamond = (color) => svg(`<path d="M12 2 21 12 12 22 3 12z" fill="${color}" stroke="#fff" stroke-width="1.6"/>`);

export const ICONS = {
  gold: diamond('#ffd43b'),
  green: diamond('#7dff9b'),
  star: svg(`<path d="${STAR_PATH}" fill="#ffd43b" stroke="#c62828" stroke-width="1"/>`),
  lock: svg(`<path d="M8 10V7.5a4 4 0 0 1 8 0V10" fill="none" stroke="currentColor" stroke-width="2.6"/>
    <rect x="5" y="10" width="14" height="11" rx="2.5" fill="currentColor"/>`),
  play: svg('<path d="M7.5 4.5v15l12-7.5z" fill="currentColor"/>'),
  home: svg(`<path d="M3 11.5 12 4l9 7.5" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"/>
    <path d="M6 11v9h4.5v-5h3v5H18v-9" fill="currentColor"/>`),
  pause: svg('<rect x="6" y="4.5" width="4.2" height="15" rx="1.4" fill="currentColor"/><rect x="13.8" y="4.5" width="4.2" height="15" rx="1.4" fill="currentColor"/>'),
  soundOn: svg(`<path d="M3 9v6h4l6 5V4L7 9z" fill="currentColor"/>
    <path d="M16 8.5a5 5 0 0 1 0 7M18.6 5.8a9 9 0 0 1 0 12.4" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"/>`),
  soundOff: svg(`<path d="M3 9v6h4l6 5V4L7 9z" fill="currentColor"/>
    <path d="m16 9 5.5 6M21.5 9 16 15" fill="none" stroke="#c62828" stroke-width="2.4" stroke-linecap="round"/>`),
  infinity: svg(`<path d="M7 8.5c-2 0-3.5 1.6-3.5 3.5S5 15.5 7 15.5c3.5 0 6.5-7 10-7 2 0 3.5 1.6 3.5 3.5S19 15.5 17 15.5c-3.5 0-6.5-7-10-7z"
    fill="none" stroke="currentColor" stroke-width="2.4"/>`),
};

// ster met een getal erin, voor een nieuw record
export const starWith = (number) => svg(`<path d="${STAR_PATH}" fill="#ffd43b" stroke="#c62828" stroke-width="1"/>
  <text x="12" y="14.6" text-anchor="middle" font-size="6.4" font-weight="700" fill="#7a2a00">${number}</text>`);

// voortgangsring met het beste percentage (menu)
export function ring(percent) {
  const dash = (percent / 100) * 94.25;
  return `<svg viewBox="0 0 36 36" aria-hidden="true">
    <circle cx="18" cy="18" r="15" fill="none" stroke="#ddd6ff" stroke-width="5"/>
    <circle cx="18" cy="18" r="15" fill="none" stroke="#ffb300" stroke-width="5" stroke-dasharray="${dash} 94.25" transform="rotate(-90 18 18)"/>
    ${percent ? `<text x="18" y="21.5" text-anchor="middle" font-size="10" font-weight="700" fill="#2a1a66">${percent}</text>` : ''}
  </svg>`;
}
