// The sound of the piano, worked out note by note: three slightly different strings, a felt hammer, a wooden box.
let ac = null,
  out,
  wet,
  noise,
  whisper;
const bank = new Map();
export const sound = { on: false };
const hz = (n) => 440 * 2 ** ((n - 69) / 12);
function string(n) {
  // one struck note, made once and kept
  const R = ac.sampleRate,
    f0 = hz(n),
    len = Math.min(4.2, 1.1 + (90 / Math.max(30, f0)) * 1.6 + 1.2),
    N = Math.floor(R * len),
    b = ac.createBuffer(1, N, R),
    d = b.getChannelData(0),
    B = 0.00018 * 2 ** ((n - 60) / 14),
    top = Math.min(22, Math.floor((R * 0.42) / f0));
  for (let k = 1; k <= top; k++) {
    const f = f0 * k * Math.sqrt(1 + B * k * k);
    if (f > R * 0.45) break;
    const strike = Math.abs(Math.sin(Math.PI * k * 0.121)) + 0.08,
      a = strike / k ** (n > 72 ? 1.5 : 1.12),
      decay = (0.55 + f / 1700) * (1 + k * 0.09);
    for (const [cent, g] of [
      [0, 0.6],
      [1.1, 0.4],
    ]) {
      const w = (2 * Math.PI * f * 2 ** (cent / 1200)) / R,
        c = 2 * Math.cos(w),
        ph = k * 1.7;
      let y1 = Math.sin(ph - w),
        y2 = Math.sin(ph - 2 * w);
      const fall = Math.exp(-decay / R);
      let e = a * g;
      for (let i = 0; i < N; i++) {
        const y = c * y1 - y2;
        y2 = y1;
        y1 = y;
        d[i] += y * e;
        e *= fall;
      }
    }
  }
  let p = 0,
    m = 0;
  for (let i = 0; i < R * 0.05; i++) {
    p += (Math.random() * 2 - 1 - p) * 0.16;
    d[i] += p * Math.exp((-i / R) * 95) * 0.9;
  }
  for (let i = 0; i < 90; i++) d[i] *= i / 90;
  for (let i = 0; i < N; i++) m = Math.max(m, Math.abs(d[i]));
  for (let i = 0; i < N; i++) d[i] *= (0.8 / m) * Math.min(1, (N - i) / 2000);
  return b;
}
export function start() {
  if (!ac) {
    ac = new (window.AudioContext || window.webkitAudioContext)();
    const R = ac.sampleRate;
    out = ac.createGain();
    const c = ac.createDynamicsCompressor();
    c.threshold.value = -16;
    c.ratio.value = 5;
    out.connect(c);
    c.connect(ac.destination);
    noise = ac.createBuffer(1, R * 2, R);
    const d = noise.getChannelData(0);
    for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
    const ir = ac.createBuffer(2, R * 0.9, R);
    for (let ch = 0; ch < 2; ch++) {
      const e = ir.getChannelData(ch);
      let q = 0;
      for (let i = 0; i < e.length; i++) {
        q += (Math.random() * 2 - 1 - q) * 0.35;
        e[i] = q * Math.exp((-i / R) * 6.5);
      }
    }
    const v = ac.createConvolver();
    v.buffer = ir;
    wet = ac.createGain();
    wet.gain.value = 0.32;
    wet.connect(v);
    v.connect(out);
    const s = ac.createBufferSource(),
      f = ac.createBiquadFilter();
    s.buffer = noise;
    s.loop = true;
    f.type = 'bandpass';
    f.frequency.value = 2600;
    f.Q.value = 0.5;
    whisper = ac.createGain();
    whisper.gain.value = 0;
    s.connect(f);
    f.connect(whisper);
    whisper.connect(out);
    s.start();
  }
  ac.resume();
  sound.on = true;
  out.gain.setTargetAtTime(0.8, ac.currentTime, 0.02);
}
export function stop() {
  sound.on = false;
  if (ac) out.gain.setTargetAtTime(0, ac.currentTime, 0.03);
}
const live = new Map();
// strike a note. how: { back: play it backwards, bend: slide by so many semitones }
export function strike(n, v = 0.5, how = {}) {
  if (!sound.on) return;
  const base = Math.round(n / 3) * 3,
    key = base + (how.back ? 'b' : '');
  let b = bank.get(key);
  if (!b) {
    b = bank.get(base) || string(base);
    bank.set(base, b);
    if (how.back) {
      const r = ac.createBuffer(1, b.length, b.sampleRate),
        d = r.getChannelData(0),
        s = b.getChannelData(0),
        N = Math.min(s.length, Math.floor(b.sampleRate * 0.7));
      for (let i = 0; i < N; i++) d[i] = s[N - 1 - i];
      bank.set(key, r);
      b = r;
    }
  }
  const t = ac.currentTime,
    s = ac.createBufferSource(),
    g = ac.createGain(),
    f = ac.createBiquadFilter(),
    p = ac.createStereoPanner ? ac.createStereoPanner() : ac.createGain();
  s.buffer = b;
  const rate = 2 ** ((n - base) / 12);
  s.playbackRate.setValueAtTime(rate, t);
  if (how.bend) s.playbackRate.linearRampToValueAtTime(rate * 2 ** (how.bend / 12), t + 0.7);
  f.type = 'lowpass';
  f.frequency.value = 700 + 6200 * v * v + hz(n) * 1.5;
  if (p.pan) p.pan.value = Math.max(-0.7, Math.min(0.7, (n - 60) / 40));
  g.gain.value = v * 0.55;
  s.connect(f);
  f.connect(g);
  g.connect(p);
  p.connect(out);
  p.connect(wet);
  s.start(t);
  live.get(n)?.gain.setTargetAtTime(0, t, 0.05);
  live.set(n, g);
  if (live.size > 40) live.delete(live.keys().next().value);
}
export function damp(n) {
  const g = live.get(n);
  if (g && ac) {
    g.gain.setTargetAtTime(0, ac.currentTime, 0.09);
    live.delete(n);
  }
}
export function knock(f = 200, v = 0.3, d = 0.08) {
  if (!sound.on) return;
  const t = ac.currentTime,
    s = ac.createBufferSource(),
    q = ac.createBiquadFilter(),
    g = ac.createGain();
  s.buffer = noise;
  q.type = 'bandpass';
  q.frequency.value = f;
  q.Q.value = 1.2;
  g.gain.setValueAtTime(v, t);
  g.gain.exponentialRampToValueAtTime(0.0001, t + d);
  s.connect(q);
  q.connect(g);
  g.connect(out);
  g.connect(wet);
  s.start(t, Math.random());
  s.stop(t + d + 0.05);
}
export function rustle(v) {
  if (whisper && sound.on) whisper.gain.setTargetAtTime(v, ac.currentTime, 0.05);
}
export function bang() {
  if (!sound.on) return;
  knock(70, 2.4, 0.9);
  knock(900, 0.5, 0.3);
  for (const [i, n] of [24, 27, 31, 34, 36, 39, 43].entries())
    setTimeout(() => strike(n, 0.9, { bend: -5 - i }), i * 34);
}
