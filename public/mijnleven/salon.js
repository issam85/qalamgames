// De kapper: borstel en kam sleep je over de knopen, de schaar door een lok, de föhn
// tot het haar glanst; puntkam, hoed en hoofddoek werken met een tik.
import { bustSvg, shineSvg, knotsLeft, freshHair, newDay, SALON } from './hair.js';
import { clippingsSvg } from './hair-styles.js';
import { paint } from './glans.js';
import { TOOLS, toolSvg } from './salon-tools.js';
import { DRY_STEPS, TAP_DRY, onHair, untangle, tapHair } from './salon-actions.js';
import { createCutter } from './salon-cut.js';
import { renderSalonPanel } from './salon-panel.js';
import { trackPointer, onFrame } from './pointer.js';
import { today, toolPoint } from './ui.js';

const [stageEl, hintEl] = ['stage', 'hint'].map((name) => document.getElementById(`kapper-${name}`));

let api = null; // { getOutfit(), getMakeup(), getHair(), setHair(hair), getOwned() }
let tool = TOOLS[0];
let pointer = null; // plek van muis of vinger in het vak van de tekening
let dry = 0;
const inside = new Set(); // knopen waar het gereedschap nu overheen gaat

const hair = () => api.getHair();
const setHair = (patch) => api.setHair({ ...hair(), ...patch });
const say = (text) => { hintEl.textContent = text; };

function draw() {
  const h = hair();
  const extra = (dry && !h.shine ? shineSvg(dry / DRY_STEPS) : '')
    + clippingsSvg(cutter.pieces(), paint(h.color), performance.now()) + toolSvg(tool.key, pointer);
  stageEl.innerHTML = bustSvg(api.getOutfit(), h, api.getMakeup(), extra, SALON);
}
const redraw = onFrame(draw);

// wat de knoppen in het paneel doen
const PANEL = {
  tool: (t) => {
    tool = t;
    say(t.hint);
    renderPanel();
  },
  style: (i, text) => {
    setHair({ style: i, hijab: false });
    say(text);
    render();
  },
  color: (hex) => {
    setHair({ color: hex });
    render();
  },
};
const renderPanel = () => renderSalonPanel(hair(), tool, PANEL);
const cutter = createCutter({ hair, setHair, say, renderPanel, draw });

function render() {
  renderPanel();
  draw();
}

function brush(p) {
  const knots = untangle(hair().knots, p, tool.power, inside);
  if (!knots) return;
  setHair({ knots });
  const left = knotsLeft(hair());
  say(left === 0 ? 'Helemaal glad! Kies nu een kapsel.' : `Goed zo! Nog ${left} ${left === 1 ? 'knoop' : 'knopen'}.`);
  renderPanel();
}

function tap(p) {
  if (!onHair(p)) return;
  const { patch, text } = tapHair(tool.key, hair(), api.getOwned());
  if (patch) setHair(patch);
  if (text) say(text);
  if (patch) renderPanel();
}

// from = waar de muis of vinger net nog was
function drag(p, from) {
  if (hair().hijab) return;
  if (tool.power) brush(p);
  else if (tool.key === 'schaar') cutter.snip(from, p);
  else if (tool.key === 'fohn' && onHair(p) && !hair().shine) {
    dry += from === p ? TAP_DRY : 1;
    if (dry < DRY_STEPS) {
      say(`Föhnen... ${Math.round((dry / DRY_STEPS) * 100)}%`);
      return;
    }
    setHair({ shine: true });
    say('Wat glanst je haar mooi!');
  }
}

function onDown(p) {
  pointer = p;
  tap(p);
  const t = toolPoint(p);
  drag(t, t);
  draw();
}

function onMove(p, pressed) {
  const from = toolPoint(pointer);
  pointer = p;
  const t = toolPoint(p);
  if (p && pressed) drag(t, from || t);
  redraw();
}

export function initSalon(salonApi) {
  api = salonApi;
  trackPointer(stageEl, { down: onDown, move: onMove, up: () => inside.clear() });
  document.getElementById('kapper-reset').addEventListener('click', () => {
    api.setHair({ ...freshHair(), color: hair().color, day: today() });
    dry = 0;
    say('Opnieuw! Je haar is weer lang en zit in de knoop.');
    render();
  });
}

// bij het binnenkomen: op een nieuwe dag zit je haar weer in de knoop
export function showSalon() {
  api.setHair(newDay(hair(), today()));
  tool = TOOLS[0];
  dry = 0;
  pointer = null;
  say(knotsLeft(hair()) ? tool.hint : 'Je haar is al glad. Kies een kapsel!');
  render();
}
