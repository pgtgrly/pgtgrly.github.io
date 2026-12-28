/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// Every sound is made here, and none of it starts until you ask.
import { output, rhythm } from '../sound/page.js';
export class Noise {
  constructor(w) {
    this.w = w;
    const c = (this.c = output()),
      out = (this.out = c.createGain()),
      lim = c.createDynamicsCompressor();
    out.gain.value = 0;
    out.connect(lim).connect(c.destination);
    this.on = true;
    out.gain.linearRampToValueAtTime(0.8, c.currentTime + 1);
    const n = (this.buf = c.createBuffer(1, c.sampleRate * 3, c.sampleRate)),
      d = n.getChannelData(0);
    let b = 0;
    for (let i = 0; i < d.length; i++) {
      const v = Math.random() * 2 - 1;
      b = b * 0.97 + v * 0.03;
      d[i] = v * 0.35 + b * 2.4;
    }
    const bed = (type, f, q) => {
      const s = c.createBufferSource(),
        k = c.createBiquadFilter(),
        a = c.createGain();
      s.buffer = n;
      s.loop = true;
      k.type = type;
      k.frequency.value = f;
      k.Q.value = q;
      a.gain.value = 0;
      s.connect(k).connect(a).connect(out);
      s.start();
      return a.gain;
    };
    this.fridge = bed('bandpass', 100, 9);
    this.water = bed('lowpass', 260, 0.6);
    const o = c.createOscillator();
    this.tube = c.createGain();
    this.tube.gain.value = 0;
    o.type = 'sawtooth';
    o.frequency.value = 100;
    const k = c.createBiquadFilter();
    k.type = 'bandpass';
    k.frequency.value = 2400;
    k.Q.value = 3;
    o.connect(k).connect(this.tube).connect(out);
    o.start();
    this.next = 0;
    this.repeat = rhythm(160, () => {
      const { c, w } = this,
        t = c.currentTime,
        deep = Math.max(0, 1 - Math.abs(w.u - 2) * 2.2);
      this.fridge.setTargetAtTime(0.5 * (1 - deep), t, 0.3);
      this.water.setTargetAtTime(0.8 * deep, t, 0.3);
      this.tube.gain.setTargetAtTime(0.012 * (1 - deep) * (1 - (w.dark || 0)), t, 0.1);
      if (w.dark > 0.5 && w.t > this.next) {
        this.next = w.t + 1.2 + Math.random();
        this.tone([392, 494, 587, 740, 880][Math.floor(Math.random() * 5)], 2.6, 0.05);
      }
    });
    this.repeat(true);
  }
  tone(f, t, g, at = 0, type = 'sine', f1 = f) {
    if (!this.on || document.hidden) return;
    const { c } = this,
      o = c.createOscillator(),
      a = c.createGain(),
      s = c.currentTime + at;
    o.type = type;
    o.frequency.setValueAtTime(f, s);
    o.frequency.exponentialRampToValueAtTime(Math.max(20, f1), s + t);
    a.gain.setValueAtTime(0, s);
    a.gain.linearRampToValueAtTime(g, s + 0.012);
    a.gain.exponentialRampToValueAtTime(0.0006, s + t);
    o.connect(a).connect(this.out);
    o.start(s);
    o.stop(s + t + 0.05);
  }
  puff(f, q, t, g, at = 0, f1 = f) {
    if (!this.on || document.hidden) return;
    const { c } = this,
      s = c.createBufferSource(),
      k = c.createBiquadFilter(),
      a = c.createGain(),
      n = c.currentTime + at;
    s.buffer = this.buf;
    k.type = 'bandpass';
    k.Q.value = q;
    k.frequency.setValueAtTime(f, n);
    k.frequency.exponentialRampToValueAtTime(f1, n + t);
    a.gain.setValueAtTime(0, n);
    a.gain.linearRampToValueAtTime(g, n + Math.min(0.02, t / 3));
    a.gain.exponentialRampToValueAtTime(0.0006, n + t);
    s.connect(k).connect(a).connect(this.out);
    s.start(n, Math.random() * 2);
    s.stop(n + t + 0.05);
  }
  toggle() {
    this.on = !this.on;
    this.out.gain.cancelScheduledValues(0);
    this.out.gain.setTargetAtTime(this.on ? 0.8 : 0, this.c.currentTime, 0.12);
    this.repeat(this.on);
    if (this.on) this.c.resume();
    return this.on;
  }
  pop() {
    this.tone(260 + Math.random() * 120, 0.16, 0.22, 0, 'sine', 620);
  }
  wipe() {
    const t = this.c.currentTime;
    if (t < (this.gate || 0)) return;
    this.gate = t + 0.07;
    this.puff(1700 + Math.random() * 500, 5, 0.1, 0.12);
    this.tone(300 + Math.random() * 300, 0.12, 0.07, 0.02, 'sine', 700);
  }
  click(off) {
    this.puff(2600, 2, 0.035, 0.6);
    this.puff(900, 1.4, 0.05, 0.5, 0.03);
    if (!off) for (let i = 0; i < 3; i++) this.puff(5200, 6, 0.05, 0.1, 0.08 + i * 0.13);
  }
  grow(n) {
    n.forEach((k, i) => {
      for (let j = 0; j < 5; j++)
        this.tone(
          262 * 2 ** (k / 12) * (1 + j * 0.004),
          0.5 + j * 0.12,
          0.045,
          i * 0.28 + j * 0.05,
          'sine',
          262 * 2 ** ((k + 12) / 12),
        );
    });
  }
  fuse(at = 0) {
    this.puff(5200, 0.8, 2.3, 0.26, at, 7600);
  }
  bang() {
    this.puff(200, 0.4, 2.2, 1.8, 0, 50);
    this.tone(120, 1.6, 1, 0, 'sine', 26);
    this.puff(3400, 1.2, 0.8, 0.3, 0.08, 900);
    this.tone(100, 2.2, 0.14, 0.3, 'sawtooth', 24);
  }
}
