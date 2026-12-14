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

// speelt iets zodra het geluid wakker is; lukt het niet, dan maar stil
function play(make) {
  try {
    wake();
    if (audio) make(audio.currentTime);
  } catch {
    // geen geluid
  }
}

// een volume dat van vol naar stil gaat tussen start en start + len
function fade(start, len, vol) {
  const g = audio.createGain();
  g.gain.setValueAtTime(vol, start);
  g.gain.exponentialRampToValueAtTime(0.001, start + len);
  g.connect(out);
  return g;
}

// een toon (sinus): hoogte in Hz, over at seconden, len seconden lang
export function tone(freq, at, len, vol) {
  play((now) => {
    const o = audio.createOscillator();
    o.frequency.value = freq;
    o.connect(fade(now + at, len, vol));
    o.start(now + at);
    o.stop(now + at + len);
  });
}

// ruis door een filter dat van hoogte from naar to zakt (Hz)
export function noise(len, from, to, vol) {
  play((now) => {
    const buffer = audio.createBuffer(1, Math.ceil(audio.sampleRate * len), audio.sampleRate);
    const data = buffer.getChannelData(0);
    for (let i = 0; i < data.length; i++) data[i] = Math.random() * 2 - 1;
    const source = audio.createBufferSource();
    source.buffer = buffer;
    const filter = audio.createBiquadFilter();
    filter.type = 'lowpass';
    filter.frequency.setValueAtTime(from, now);
    filter.frequency.exponentialRampToValueAtTime(to, now + len);
    source.connect(filter).connect(fade(now, len, vol));
    source.start(now);
  });
}

// een hoog "ting": iets opgeraapt of gekocht
export const ting = (high) => tone(high ? 1320 : 880, 0, 0.4, 0.15);
