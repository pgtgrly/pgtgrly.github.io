/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// Everything you hear is made here, and only after you ask for it. Nothing is ever sudden or loud.
let A,
  out,
  room,
  on = false,
  noise;
const env = (g, t, peak, a, d) => {
  g.gain.setValueAtTime(0.0001, t);
  g.gain.exponentialRampToValueAtTime(peak, t + a);
  g.gain.exponentialRampToValueAtTime(0.0001, t + a + d);
};
const hiss = (t, dur, type, f, q, peak, a = 0.01, pan = 0) => {
  const s = A.createBufferSource(),
    b = A.createBiquadFilter(),
    g = A.createGain(),
    p = A.createStereoPanner();
  s.buffer = noise;
  s.loop = true;
  b.type = type;
  b.frequency.value = f;
  b.Q.value = q;
  p.pan.value = pan;
  env(g, t, peak, a, dur);
  s.connect(b).connect(g).connect(p).connect(out);
  s.start(t, Math.random());
  s.stop(t + a + dur + 0.05);
  return b;
};
const tone = (t, f, dur, peak, type = 'sine', a = 0.01, pan = 0) => {
  const o = A.createOscillator(),
    g = A.createGain(),
    p = A.createStereoPanner();
  o.type = type;
  o.frequency.value = f;
  p.pan.value = pan;
  env(g, t, peak, a, dur);
  o.connect(g).connect(p).connect(out);
  o.start(t);
  o.stop(t + a + dur + 0.05);
  return o;
};
const thud = (t, v = 0.3, pan = 0.4, f = 62) => {
  const o = tone(t, f * 1.7, 0.22, v, 'sine', 0.006, pan);
  o.frequency.exponentialRampToValueAtTime(f * 0.7, t + 0.16);
  hiss(t, 0.07, 'lowpass', 300, 1, v * 0.5, 0.004, pan);
};
const creak = (t, pan = 0) => {
  const n = 26 + Math.random() * 16,
    d = 0.7 + Math.random() * 0.5;
  for (let i = 0; i < n; i++) {
    const k = i / n,
      b = hiss(
        t + k * d + Math.random() * 0.012,
        0.03,
        'bandpass',
        420 + 260 * Math.sin(k * 3.2) + 60 * Math.random(),
        14,
        0.16 * Math.sin(k * 3.14) + 0.01,
        0.003,
        pan,
      );
    b.frequency.value;
  }
};
const breath = (t) => {
  for (let i = 0; i < 2; i++) {
    hiss(t + i * 2.3, 0.8, 'bandpass', 900, 1.2, 0.05, 0.5);
    hiss(t + i * 2.3 + 1.1, 1, 'bandpass', 560, 1.1, 0.07, 0.3);
  }
};
const TUNE = [76, 74, 71, 67, 69, 71, 64]; // a few notes of its own, from a musical box that needs winding
const box = (t) =>
  TUNE.forEach((n, i) => {
    const f = 440 * 2 ** ((n - 69 - i * 0.06) / 12),
      s = t + i * (0.34 + i * 0.035);
    tone(s, f, 1.2, 0.07, 'sine', 0.003, -0.2);
    tone(s, f * 3.01, 0.5, 0.018, 'sine', 0.002, -0.2);
  });
export function toggle() {
  if (!A) {
    A = new (window.AudioContext || window.webkitAudioContext)();
    noise = A.createBuffer(1, A.sampleRate * 2, A.sampleRate);
    const d = noise.getChannelData(0);
    for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
    out = A.createGain();
    const c = A.createDynamicsCompressor();
    c.threshold.value = -20;
    out.connect(c).connect(A.destination);
    out.gain.value = 0;
    room = A.createGain();
    room.gain.value = 0.11;
    const s = A.createBufferSource(),
      l = A.createBiquadFilter(),
      w = A.createOscillator(),
      wg = A.createGain();
    s.buffer = noise;
    s.loop = true;
    l.type = 'lowpass';
    l.frequency.value = 170;
    w.frequency.value = 0.07;
    wg.gain.value = 70;
    w.connect(wg).connect(l.frequency);
    s.connect(l).connect(room).connect(out);
    s.start();
    w.start();
    const h = A.createOscillator(),
      hg = A.createGain();
    h.frequency.value = 50;
    hg.gain.value = 0.006;
    h.connect(hg).connect(out);
    h.start();
    setInterval(() => {
      if (on && !document.hidden)
        for (let i = 0; i < 4; i++)
          hiss(A.currentTime + 0.05 + i, 0.025, 'bandpass', i % 2 ? 2300 : 2900, 9, 0.045, 0.001, -0.5);
    }, 4000);
    document.addEventListener('visibilitychange', () => (document.hidden ? A.suspend() : on && A.resume()));
  }
  on = !on;
  A.resume();
  out.gain.setTargetAtTime(on ? 0.9 : 0, A.currentTime, 0.15);
  return on;
}
export function hear(k, n, what) {
  if (!on) return;
  const t = A.currentTime + 0.06;
  if (what === 'watch') {
    for (let i = 0; i < 4; i++) tone(t + i * 0.49, i % 2 ? 1120 : 980, 0.065, 0.06, 'sine', 0.002);
    if (n % 2) for (const hz of [722, 1449, 2201]) tone(t + 0.11, hz, 1.45, 0.035, 'sine', 0.006);
    return;
  }
  if (what === 'boom') {
    const o = tone(t, 90, 1.6, 0.5, 'sine', 0.02);
    o.frequency.exponentialRampToValueAtTime(26, t + 1.2);
    hiss(t, 1.8, 'lowpass', 240, 1, 0.3, 0.02);
    for (let i = 0; i < 6; i++) thud(t + 0.5 + Math.random() * 0.9, 0.16, Math.random() * 1.6 - 0.8, 90);
    return;
  }
  if (k === 0) {
    creak(t, 0.4);
    if (n) for (let i = 0; i < 3; i++) thud(t + 0.5 + i * 0.62, Math.min(0.34, 0.06 + n * 0.05), 0.45);
    if (n > 3) breath(t + 2.4);
  } else if (k === 1) {
    hiss(t, 0.7, 'bandpass', 2600, 0.7, 0.05, 0.25, -0.2);
    if (n) creak(t + 0.4, -0.4);
  } else if (k === 2) {
    hiss(t, 3.4, 'highpass', 5200, 0.7, 0.028, 0.1);
    box(t + 0.4);
    if (n)
      for (let i = 0; i < 5; i++) hiss(t + i * 0.11, 0.03, 'bandpass', 1500, 4, 0.09, 0.002, -0.6 + i * 0.2);
  } else if (k === 3) {
    if (n % 2 === 0) for (let i = 0; i < 3; i++) thud(t + 0.4 + i * 0.42, 0.32, 0.5, 95);
    else {
      creak(t, 0.5);
      hiss(t + 0.8, 0.05, 'bandpass', 1900, 8, 0.16, 0.002, 0.5);
    }
  } else if (k === 4) breath(t + 0.3);
}
