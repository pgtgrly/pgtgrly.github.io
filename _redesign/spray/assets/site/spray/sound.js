/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// Everything you hear is noise, filtered: the hiss of the can, the ball inside it, rain, a slap of paste, one bang.
import { output } from '../sound/page.js';
export function sounds() {
  let c,
    out,
    on = false,
    hiss,
    rain,
    hum,
    noise;
  const say = {
    get on() {
      return on;
    },
    toggle() {
      on = !on;
      if (on && !c) {
        c = output();
        out = c.createGain();
        out.gain.value = 0;
        out.connect(c.destination);
        noise = c.createBuffer(1, c.sampleRate * 2, c.sampleRate);
        const d = noise.getChannelData(0);
        for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
        hiss = loop('bandpass', 5200, 0.7);
        rain = loop('lowpass', 1500, 0.3);
        hum = c.createOscillator();
        const g = c.createGain();
        g.gain.value = 0;
        hum.type = 'sawtooth';
        hum.frequency.value = 100;
        const f = c.createBiquadFilter();
        f.type = 'lowpass';
        f.frequency.value = 260;
        hum.connect(f).connect(g).connect(out);
        hum.start();
        hum.g = g;
      }
      if (on) c.resume();
      if (out) out.gain.linearRampToValueAtTime(on ? 0.5 : 0, c.currentTime + 0.12);
      return on;
    },
    spray(v, cap = 0, far = 1) {
      if (!on) return;
      hiss.f.frequency.setTargetAtTime(cap ? 7600 : [3900, 5000, 6400][far], c.currentTime, 0.03);
      hiss.g.gain.setTargetAtTime(v * (cap ? 0.16 : 0.26), c.currentTime, 0.025);
    },
    air(r, h) {
      if (!on) return;
      rain.g.gain.setTargetAtTime(r * 0.16, c.currentTime, 0.5);
      hum.g.gain.setTargetAtTime(h * 0.012, c.currentTime, 0.5);
    },
    ball() {
      for (let i = 0; i < 7; i++)
        burst(i * 0.075 + Math.random() * 0.02, 0.035, 2600 + Math.random() * 1700, 9, 0.5);
    },
    slap() {
      burst(0, 0.09, 420, 1, 0.9);
      burst(0.01, 0.05, 2100, 1, 0.25);
    },
    scrape() {
      burst(0, 0.16, 3100, 1.6, 0.3);
    },
    spit() {
      burst(0, 0.05, 4300, 1, 0.3);
    },
    bang() {
      burst(0, 1.3, 95, 0.7, 3.2);
      burst(0, 0.35, 900, 0.6, 1.4);
      for (let i = 0; i < 14; i++)
        burst(0.3 + Math.random() * 1.2, 0.04, 1500 + Math.random() * 2600, 4, 0.24);
    },
  };
  const loop = (t, f0, q) => {
    const s = c.createBufferSource(),
      f = c.createBiquadFilter(),
      g = c.createGain();
    s.buffer = noise;
    s.loop = true;
    f.type = t;
    f.frequency.value = f0;
    f.Q.value = q;
    g.gain.value = 0;
    s.connect(f).connect(g).connect(out);
    s.start();
    return { f, g };
  };
  const burst = (at, len, f0, q, v) => {
    if (!on) return;
    const t = c.currentTime + at,
      s = c.createBufferSource(),
      f = c.createBiquadFilter(),
      g = c.createGain();
    s.buffer = noise;
    f.type = f0 < 200 ? 'lowpass' : 'bandpass';
    f.frequency.value = f0;
    f.Q.value = q;
    g.gain.setValueAtTime(v, t);
    g.gain.exponentialRampToValueAtTime(0.001, t + len);
    s.connect(f).connect(g).connect(out);
    s.start(t, Math.random());
    s.stop(t + len + 0.02);
  };
  return say;
}
