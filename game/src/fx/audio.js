// Audio sulam WebAudio: semua bunyi disintesis, tidak ada file suara.
// Klik canting, gesekan benang, denting combo, gamelan mini untuk menang.
// Konteks audio baru dibuat setelah interaksi pertama (aturan browser).

let ctx = null;
let master = null;
let muted = false;

export function ensureAudio() {
  if (ctx) {
    if (ctx.state === "suspended") ctx.resume().catch(() => {});
    return ctx;
  }
  try {
    const AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return null;
    ctx = new AC();
    master = ctx.createGain();
    master.gain.value = muted ? 0 : 0.5;
    const comp = ctx.createDynamicsCompressor();
    master.connect(comp);
    comp.connect(ctx.destination);
  } catch {
    ctx = null;
  }
  return ctx;
}

export function setMuted(value) {
  muted = value;
  if (master) master.gain.value = muted ? 0 : 0.5;
}
export function isMuted() {
  return muted;
}

function tone({ freq = 440, type = "sine", dur = 0.18, gain = 0.2, slideTo = null, delay = 0 }) {
  if (!ensureAudio() || muted) return;
  const t0 = ctx.currentTime + delay;
  const osc = ctx.createOscillator();
  const g = ctx.createGain();
  osc.type = type;
  osc.frequency.setValueAtTime(freq, t0);
  if (slideTo) osc.frequency.exponentialRampToValueAtTime(slideTo, t0 + dur);
  g.gain.setValueAtTime(0.0001, t0);
  g.gain.exponentialRampToValueAtTime(gain, t0 + 0.012);
  g.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
  osc.connect(g);
  g.connect(master);
  osc.start(t0);
  osc.stop(t0 + dur + 0.05);
}

function noiseBurst({ dur = 0.12, gain = 0.12, freq = 1800, delay = 0, q = 1.2 }) {
  if (!ensureAudio() || muted) return;
  const t0 = ctx.currentTime + delay;
  const len = Math.max(1, Math.floor(ctx.sampleRate * dur));
  const buffer = ctx.createBuffer(1, len, ctx.sampleRate);
  const data = buffer.getChannelData(0);
  for (let i = 0; i < len; i++) data[i] = (Math.random() * 2 - 1) * (1 - i / len);
  const src = ctx.createBufferSource();
  src.buffer = buffer;
  const filter = ctx.createBiquadFilter();
  filter.type = "bandpass";
  filter.frequency.value = freq;
  filter.Q.value = q;
  const g = ctx.createGain();
  g.gain.setValueAtTime(gain, t0);
  g.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
  src.connect(filter);
  filter.connect(g);
  g.connect(master);
  src.start(t0);
}

// Tangga nada pelog-ish untuk denting combo dan gamelan kemenangan.
const PELOG = [261.6, 293.7, 329.6, 392.0, 440.0, 523.3, 587.3, 659.3];

export const sfx = {
  select() {
    tone({ freq: 720, type: "triangle", dur: 0.07, gain: 0.1 });
  },
  deal() {
    noiseBurst({ dur: 0.09, gain: 0.07, freq: 2600 });
    tone({ freq: 520, type: "triangle", dur: 0.06, gain: 0.05, delay: 0.02 });
  },
  place() {
    // Canting menyentuh kain: ketuk kayu + gesek benang.
    tone({ freq: 180, type: "sine", dur: 0.14, gain: 0.28, slideTo: 90 });
    noiseBurst({ dur: 0.16, gain: 0.1, freq: 1200 });
    tone({ freq: 660, type: "triangle", dur: 0.1, gain: 0.08, delay: 0.03 });
  },
  rivalPlace() {
    tone({ freq: 150, type: "sine", dur: 0.16, gain: 0.24, slideTo: 80 });
    noiseBurst({ dur: 0.14, gain: 0.08, freq: 900 });
  },
  counter() {
    tone({ freq: 880, type: "square", dur: 0.09, gain: 0.06 });
    tone({ freq: 1174, type: "square", dur: 0.12, gain: 0.06, delay: 0.07 });
  },
  combo(level = 1) {
    const steps = Math.min(3 + level, PELOG.length);
    for (let i = 0; i < steps; i++) {
      tone({ freq: PELOG[i], type: "triangle", dur: 0.34, gain: 0.16, delay: i * 0.07 });
      tone({ freq: PELOG[i] * 2, type: "sine", dur: 0.2, gain: 0.05, delay: i * 0.07 });
    }
  },
  dye() {
    noiseBurst({ dur: 0.3, gain: 0.09, freq: 700, q: 0.8 });
    tone({ freq: 392, type: "sine", dur: 0.3, gain: 0.1, slideTo: 587 });
  },
  wax() {
    tone({ freq: 240, type: "sine", dur: 0.2, gain: 0.16, slideTo: 140 });
    noiseBurst({ dur: 0.2, gain: 0.06, freq: 500 });
  },
  unlock() {
    tone({ freq: 587, type: "triangle", dur: 0.14, gain: 0.12 });
    tone({ freq: 880, type: "triangle", dur: 0.2, gain: 0.12, delay: 0.09 });
  },
  hint() {
    tone({ freq: 1046, type: "sine", dur: 0.16, gain: 0.09 });
    tone({ freq: 1318, type: "sine", dur: 0.22, gain: 0.09, delay: 0.1 });
  },
  undo() {
    tone({ freq: 587, type: "triangle", dur: 0.12, gain: 0.1, slideTo: 392 });
  },
  error() {
    tone({ freq: 196, type: "square", dur: 0.16, gain: 0.07 });
    tone({ freq: 185, type: "square", dur: 0.2, gain: 0.07, delay: 0.1 });
  },
  draft() {
    [0, 2, 4].forEach((n, i) =>
      tone({ freq: PELOG[n], type: "triangle", dur: 0.3, gain: 0.13, delay: i * 0.09 }),
    );
  },
  win() {
    // Gamelan mini: laras naik lalu gong penutup.
    const seq = [0, 2, 4, 5, 7, 5, 4, 7];
    seq.forEach((n, i) => {
      tone({ freq: PELOG[n], type: "triangle", dur: 0.5, gain: 0.17, delay: i * 0.16 });
      tone({ freq: PELOG[n] * 3.01, type: "sine", dur: 0.24, gain: 0.04, delay: i * 0.16 });
    });
    tone({ freq: 98, type: "sine", dur: 1.6, gain: 0.3, delay: seq.length * 0.16 });
    tone({ freq: 147, type: "sine", dur: 1.2, gain: 0.12, delay: seq.length * 0.16 });
  },
  lose() {
    const seq = [4, 3, 2, 0];
    seq.forEach((n, i) =>
      tone({ freq: PELOG[n], type: "triangle", dur: 0.45, gain: 0.14, delay: i * 0.2 }),
    );
    tone({ freq: 82, type: "sine", dur: 1.4, gain: 0.22, delay: 0.85 });
  },
};
