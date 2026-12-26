/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// A few noises, made on the spot, and only after you ask for them.
let ac,
  out,
  on = false,
  buf;
const noise = () => {
  if (buf) return buf;
  buf = ac.createBuffer(1, ac.sampleRate, ac.sampleRate);
  const d = buf.getChannelData(0);
  for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
  return buf;
};
export const toggle = () => {
  on = !on;
  if (on && !ac) {
    ac = new (window.AudioContext || window.webkitAudioContext)();
    out = ac.createGain();
    out.gain.value = 0.5;
    out.connect(ac.destination);
  }
  if (on) {
    ac.resume();
    play('knock');
  }
  return on;
};
const hit = (t, f, q, len, g, type = 'bandpass') => {
  const s = ac.createBufferSource(),
    b = ac.createBiquadFilter(),
    v = ac.createGain();
  s.buffer = noise();
  s.loop = true;
  b.type = type;
  b.frequency.value = f;
  b.Q.value = q;
  v.gain.setValueAtTime(g, t);
  v.gain.exponentialRampToValueAtTime(0.0008, t + len);
  s.connect(b).connect(v).connect(out);
  s.start(t, Math.random());
  s.stop(t + len);
};
const tone = (t, f0, f1, len, g, type = 'sine') => {
  const o = ac.createOscillator(),
    v = ac.createGain();
  o.type = type;
  o.frequency.setValueAtTime(f0, t);
  o.frequency.exponentialRampToValueAtTime(f1, t + len);
  v.gain.setValueAtTime(g, t);
  v.gain.exponentialRampToValueAtTime(0.0008, t + len);
  o.connect(v).connect(out);
  o.start(t);
  o.stop(t + len);
};
export function play(k) {
  if (!on || !ac || ac.state !== 'running') return;
  const t = ac.currentTime;
  if (k === 'knock')
    for (const d of [0, 0.14]) {
      hit(t + d, 620, 5, 0.09, 0.9);
      tone(t + d, 210, 130, 0.09, 0.5);
    }
  if (k === 'step') {
    hit(t, 320 + Math.random() * 120, 3, 0.06, 0.22);
  }
  if (k === 'thud') {
    hit(t, 160, 0.8, 0.4, 1.1, 'lowpass');
    tone(t, 95, 42, 0.32, 0.9);
  }
  if (k === 'bang') {
    hit(t, 1400, 0.5, 0.7, 1.3, 'lowpass');
    tone(t, 130, 30, 0.8, 1.2);
    hit(t + 0.05, 3200, 0.8, 0.3, 0.4);
  }
  if (k === 'zip') {
    tone(t, 260, 900, 0.42, 0.12, 'triangle');
    hit(t, 2400, 3, 0.4, 0.16);
  }
  if (k === 'creak')
    for (let i = 0; i < 7; i++)
      tone(t + i * 0.045 + Math.random() * 0.02, 190 + i * 14, 170 + i * 12, 0.04, 0.16, 'sawtooth');
  if (k === 'lamp') {
    hit(t, 2600, 4, 0.04, 0.5);
    tone(t, 320, 180, 0.05, 0.3);
  }
}
