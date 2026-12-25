// Glass, when you touch it. Nothing sounds until the visitor asks.
export const sound = { on: false };
let a = null,
  out = null;
export function start() {
  a ||= new (window.AudioContext || window.webkitAudioContext)();
  if (!out) {
    out = a.createGain();
    const n = a.sampleRate * 2.4,
      b = a.createBuffer(2, n, a.sampleRate);
    for (let c = 0; c < 2; c++) {
      const d = b.getChannelData(c);
      for (let i = 0; i < n; i++) d[i] = (Math.random() * 2 - 1) * (1 - i / n) ** 3.4;
    }
    const v = a.createConvolver(),
      w = a.createGain();
    v.buffer = b;
    w.gain.value = 0.35;
    out.connect(a.destination);
    out.connect(v);
    v.connect(w);
    w.connect(a.destination);
  }
  a.resume();
  out.gain.setTargetAtTime(0.5, a.currentTime, 0.05);
  sound.on = true;
}
export function stop() {
  if (out) out.gain.setTargetAtTime(0, a.currentTime, 0.06);
  sound.on = false;
}
const tone = (f, g, d, at = 0) => {
  const o = a.createOscillator(),
    v = a.createGain(),
    t = a.currentTime + at;
  o.frequency.value = f;
  v.gain.setValueAtTime(0, t);
  v.gain.linearRampToValueAtTime(g, t + 0.003);
  v.gain.exponentialRampToValueAtTime(1e-4, t + d);
  o.connect(v);
  v.connect(out);
  o.start(t);
  o.stop(t + d);
};
const noise = (d, f, g, type = 'bandpass', q = 1) => {
  const n = (a.sampleRate * d) | 0,
    b = a.createBuffer(1, n, a.sampleRate),
    x = b.getChannelData(0);
  for (let i = 0; i < n; i++) x[i] = (Math.random() * 2 - 1) * (1 - i / n) ** 2;
  const s = a.createBufferSource(),
    l = a.createBiquadFilter(),
    v = a.createGain();
  s.buffer = b;
  l.type = type;
  l.frequency.value = f;
  l.Q.value = q;
  v.gain.value = g;
  s.connect(l);
  l.connect(v);
  v.connect(out);
  s.start();
};
const BASE = { slab: 392, tumbler: 880, wine: 660, crystal: 1175, lens: 523, stir: 740 };
export function ting(k) {
  if (!sound.on) return;
  const f = BASE[k] || 700;
  [
    [1, 0.2, 2.6],
    [2.32, 0.1, 1.7],
    [4.25, 0.05, 1.0],
    [6.63, 0.025, 0.6],
  ].forEach(([m, g, d]) => {
    tone(f * m, g, d);
    tone(f * m * 1.0021, g * 0.7, d);
  });
}
export function clink() {
  if (!sound.on) return;
  [0, 0.11, 0.19].forEach((t, i) => tone(2900 + i * 370, 0.07, 0.16, t));
}
export function hiss(d) {
  if (sound.on) noise(d, 5200, 0.06, 'highpass');
}
export function bang() {
  if (!sound.on) return;
  noise(0.7, 170, 0.9, 'lowpass');
  for (let i = 0; i < 16; i++)
    tone(1500 + Math.random() * 5200, 0.05, 0.2 + Math.random() * 0.7, 0.03 + Math.random() * 0.5);
}
