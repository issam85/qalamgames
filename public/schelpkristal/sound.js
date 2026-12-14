// Geluid met WebAudio, eigen klanken. Alles gaat door één volumeknop (out), zodat de
// dempknop alles tegelijk stil zet. Een tablet laat pas geluid toe na een aanraking:
// daarom wordt het geluid bij de eerste tik of toets aangezet.
let audio = null;
let out = null;
let muted = false;

function wake() {
  try {
    if (!audio) {
      audio = new AudioContext();
      out = audio.createGain();
      out.gain.value = muted ? 0 : 1;
      out.connect(audio.destination);
    }
    if (audio.state === 'suspended') audio.resume();
  } catch {
    audio = null; // geen geluid op dit apparaat
  }
}
if (typeof window !== 'undefined') {
  ['pointerdown', 'keydown'].forEach((type) => window.addEventListener(type, wake, { once: true }));
}

// alles stil (true) of weer aan; mag ook voordat het geluid wakker is
export function setMuted(on) {
  muted = on;
  if (out) out.gain.value = on ? 0 : 1;
}

// een hoog "ting": iets opgeraapt of gekocht
export function ting(high) {
  try {
    wake();
    if (!audio) return;
    const o = audio.createOscillator();
    const g = audio.createGain();
    o.frequency.value = high ? 1320 : 880;
    o.type = 'sine';
    g.gain.setValueAtTime(0.15, audio.currentTime);
    g.gain.exponentialRampToValueAtTime(0.001, audio.currentTime + 0.4);
    o.connect(g).connect(out);
    o.start();
    o.stop(audio.currentTime + 0.4);
  } catch {
    // geen geluid: dan maar stil
  }
}
