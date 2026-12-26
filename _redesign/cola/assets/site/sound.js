/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// The sounds of a cold drink, all made here: a hiss of thousands of tiny pings, ice against glass, a pour, a slurp, a rush.
let ac = null,
  out = null,
  hiss = null,
  rush = null,
  noise = null;
export const sound = { on: false };
function white(sec, shape) {
  const b = ac.createBuffer(1, ac.sampleRate * sec, ac.sampleRate),
    d = b.getChannelData(0);
  for (let i = 0; i < d.length; i++) d[i] = (Math.random() * 2 - 1) * (shape ? shape(i / ac.sampleRate) : 1);
  return b;
}
// fizz is not white noise: it is a great many separate ticks, each a bubble ringing at a note set by its size
function fizz(sec) {
  const n = ac.sampleRate * sec,
    b = ac.createBuffer(1, n, ac.sampleRate),
    d = b.getChannelData(0);
  for (let k = 0; k < sec * 950; k++) {
    const at = (Math.random() * n) | 0,
      f = 2600 + 9000 * Math.random() ** 1.6,
      g = 0.05 + 0.25 * Math.random() ** 5,
      l = (ac.sampleRate * (0.0025 + 0.006 * Math.random())) | 0;
    for (let i = 0; i < l * 3; i++)
      d[(at + i) % n] += Math.sin((i / ac.sampleRate) * f * 6.283) * g * Math.exp(-i / l);
  }
  return b;
}
const loop = (buf, type, f, q = 0.7) => {
  const s = ac.createBufferSource(),
    l = ac.createBiquadFilter(),
    g = ac.createGain();
  s.buffer = buf;
  s.loop = true;
  l.type = type;
  l.frequency.value = f;
  l.Q.value = q;
  g.gain.value = 0;
  s.connect(l);
  l.connect(g);
  g.connect(out);
  s.start();
  return { g, l };
};
export function start() {
  if (!ac) {
    ac = new (window.AudioContext || window.webkitAudioContext)();
    out = ac.createGain();
    const c = ac.createDynamicsCompressor();
    out.connect(c);
    c.connect(ac.destination);
    noise = white(2);
    hiss = loop(fizz(3), 'highpass', 1800);
    rush = loop(noise, 'bandpass', 700, 0.5);
  }
  ac.resume();
  sound.on = true;
  out.gain.setTargetAtTime(0.8, ac.currentTime + 0.5, 0.35); // a can is opened first: see can.js. The glass comes in as it settles
}
export function stop() {
  sound.on = false;
  if (ac) out.gain.setTargetAtTime(0, ac.currentTime, 0.05);
}
export function level(fz, rs, f = 700) {
  if (!sound.on) return;
  const t = ac.currentTime;
  hiss.g.gain.setTargetAtTime(Math.min(0.8, fz), t, 0.12);
  rush.g.gain.setTargetAtTime(Math.min(0.7, rs), t, 0.08);
  rush.l.frequency.setTargetAtTime(f, t, 0.1);
}
const tone = (f, g, d, at = 0, to = f) => {
  const t = ac.currentTime + at,
    o = ac.createOscillator(),
    a = ac.createGain();
  o.frequency.setValueAtTime(f, t);
  if (to !== f) o.frequency.exponentialRampToValueAtTime(to, t + d);
  a.gain.setValueAtTime(0, t);
  a.gain.linearRampToValueAtTime(g, t + 0.002);
  a.gain.exponentialRampToValueAtTime(0.0001, t + d);
  o.connect(a);
  a.connect(out);
  o.start(t);
  o.stop(t + d + 0.03);
};
const burst = (g, d, f, type = 'highpass') => {
  const s = ac.createBufferSource(),
    l = ac.createBiquadFilter(),
    a = ac.createGain(),
    t = ac.currentTime;
  s.buffer = noise;
  l.type = type;
  l.frequency.value = f;
  a.gain.setValueAtTime(g, t);
  a.gain.exponentialRampToValueAtTime(0.0001, t + d);
  s.connect(l);
  l.connect(a);
  a.connect(out);
  s.start(t, Math.random());
  s.stop(t + d);
};
let last = 0;
export const ping = (r) => {
  if (!sound.on || ac.currentTime - last < 0.02) return;
  last = ac.currentTime;
  tone(
    Math.min(9000, Math.max(500, 26 / Math.max(r, 0.003))),
    0.05 + r * 2,
    0.03 + r * 1.5,
    0,
    Math.min(11000, 34 / Math.max(r, 0.003)),
  );
};
export const clink = (v = 1) => {
  if (!sound.on) return;
  const b = 2300 + Math.random() * 900;
  for (const [m, g, d] of [
    [1, 0.1, 0.16],
    [1.71, 0.07, 0.11],
    [2.63, 0.06, 0.08],
    [3.94, 0.04, 0.05],
  ])
    tone(b * m, g * v, d * (0.8 + Math.random() * 0.5));
  burst(0.05 * v, 0.02, 5000);
};
export const crack = () => {
  if (!sound.on) return;
  burst(0.7, 0.05, 2500);
  setTimeout(() => sound.on && burst(0.35, 0.03, 3800), 45 + Math.random() * 60);
  clink(0.6);
};
export const plop = () => {
  if (!sound.on) return;
  tone(210, 0.5, 0.16, 0, 620);
  tone(340, 0.25, 0.12, 0.09, 900);
  burst(0.25, 0.12, 900, 'bandpass');
};
export const glug = () => {
  if (!sound.on) return;
  tone(150 + Math.random() * 90, 0.3, 0.1, 0, 330 + Math.random() * 120);
};
export const bang = () => {
  if (!sound.on) return;
  tone(90, 0.9, 0.6, 0, 34);
  burst(0.8, 0.5, 260, 'lowpass');
};
