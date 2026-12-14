// Het toetsenbord op het startscherm, de pauze en het eindscherm: spatie of Enter = de
// grote knop, 1 tot 5 = het aantal spelers.
const MAIN = { menu: 'start', pause: 'resume', end: 'again' };
const WAIT = 1000; // op het eindscherm eerst even niets: er wordt nog op de toetsen geramd

// o: choose(aantal), start(), resume(), again()
export function createScreenKeys(o) {
  let screen = null;
  let since = 0;
  let timer = 0;

  const focusMain = () => document.getElementById(MAIN[screen]).focus({ preventScroll: true });

  // Er komt een ander scherm (null = spelen): de grote knop krijgt de focus.
  function shown(next) {
    clearTimeout(timer);
    screen = next;
    since = performance.now();
    if (screen === 'end') timer = setTimeout(focusMain, WAIT);
    else if (screen) focusMain();
  }

  function onKey(e) {
    if (e.repeat) return;
    const digit = /^(?:Digit|Numpad)([1-5])$/.exec(e.code);
    if (digit && screen === 'menu') {
      o.choose(Number(digit[1]));
      return;
    }
    if (e.target.closest?.('button')) return; // een knop met focus regelt zijn eigen toets
    if (e.code !== 'Space' && e.code !== 'Enter' && e.code !== 'NumpadEnter') return;
    e.preventDefault();
    if (screen === 'menu') o.start();
    else if (screen === 'pause') o.resume();
    else if (screen === 'end' && performance.now() - since >= WAIT) o.again();
  }

  return { shown, onKey, focusMain };
}
