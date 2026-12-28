/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
import { output } from '../sound/page.js';
// Every sound is made here, and none of it starts until you ask.
export class Noise {
  constructor(w) {
    this.w = w;
    const c = (this.c = output()),
      out = (this.out = c.createGain()),
      lim = c.createDynamicsCompressor();
    out.gain.value = 0;
    out.connect(lim).connect(c.destination);
    this.on = true;
    out.gain.linearRampToValueAtTime(0.8, c.currentTime + 1.2);
    const n = (this.buf = c.createBuffer(1, c.sampleRate * 3, c.sampleRate)),
      d = n.getChannelData(0);
    let b = 0;
    for (let i = 0; i < d.length; i++) {
      const v = Math.random() * 2 - 1;
      b = b * 0.97 + v * 0.03;
      d[i] = v * 0.35 + b * 2.4;
    }
    const bed = (type, f, q, g) => {
      const s = c.createBufferSource(),
        k = c.createBiquadFilter(),
        a = c.createGain();
      s.buffer = n;
      s.loop = true;
      s.playbackRate.value = 0.8 + Math.random() * 0.4;
      k.type = type;
      k.frequency.value = f;
      k.Q.value = q;
      a.gain.value = 0;
      s.connect(k).connect(a).connect(out);
      s.start();
      return { a: a.gain, max: g, source: s };
    };
    this.beds = {
      city: bed('lowpass', 300, 0.4, 0.55),
      talk: bed('bandpass', 620, 1.1, 0.3),
      wet: bed('bandpass', 5200, 0.5, 0.06),
      hum: bed('bandpass', 120, 7, 0.4),
      air: bed('lowpass', 480, 0.3, 0.3),
    };
    // music from a shop door across the road
    this.door = c.createBiquadFilter();
    this.door.type = 'lowpass';
    this.door.frequency.value = 420;
    this.band = c.createGain();
    this.band.gain.value = 0.22;
    this.band.connect(this.door).connect(out);
    this.next = c.currentTime + 0.6;
    this.bar = 0;
    this.car = 3;
  }
  hit(f0, f1, t, g, type = 'sine', at = 0, to = this.out) {
    if (!this.on || document.hidden) return;
    const { c } = this,
      o = c.createOscillator(),
      a = c.createGain(),
      s = Math.max(c.currentTime, c.currentTime + at);
    o.type = type;
    o.frequency.setValueAtTime(f0, s);
    o.frequency.exponentialRampToValueAtTime(Math.max(20, f1), s + t);
    a.gain.setValueAtTime(0, s);
    a.gain.linearRampToValueAtTime(g, s + 0.008);
    a.gain.exponentialRampToValueAtTime(0.0008, s + t);
    o.connect(a).connect(to);
    o.start(s);
    o.stop(s + t + 0.05);
  }
  puff(f, q, t, g, at = 0, f1 = f, to = this.out) {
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
    a.gain.exponentialRampToValueAtTime(0.0008, n + t);
    s.connect(k).connect(a).connect(to);
    s.start(n, Math.random() * 2);
    s.stop(n + t + 0.05);
  }
  tune() {
    const { c } = this;
    this.next = Math.max(this.next, c.currentTime);
    while (this.next < c.currentTime + 0.4) {
      const at = this.next - c.currentTime,
        B = 0.52,
        k = this.bar % 16,
        root = [45, 41, 36, 43][Math.floor(this.bar / 16) % 4],
        hz = (n) => 440 * 2 ** ((n - 69) / 12);
      if (k % 2 === 0) this.hit(120, 44, 0.2, 0.9, 'sine', at, this.band);
      if (k % 4 === 2) this.puff(1900, 0.8, 0.16, 0.8, at, 1500, this.band);
      if ([0, 3, 6, 7, 10, 13].includes(k))
        this.hit(hz(root + (k === 7 ? 12 : 0)), hz(root), 0.3, 0.6, 'triangle', at, this.band);
      if (k === 0)
        for (const q of [12, 15, 19, 22])
          this.hit(hz(root + q), hz(root + q), 2.6, 0.1, 'sawtooth', at, this.band);
      this.next += B / 2;
      this.bar++;
    }
  }
  stop() {
    this.on = false;
    for (const { source } of Object.values(this.beds)) source.stop();
    this.out.disconnect();
  }
  toggle() {
    this.on = !this.on;
    this.out.gain.cancelScheduledValues(0);
    this.out.gain.setTargetAtTime(this.on ? 0.8 : 0, this.c.currentTime, 0.15);
    if (this.on) this.c.resume();
    return this.on;
  }
  tick(u) {
    if (!this.on) return;
    const { c, beds: B, w } = this,
      t = c.currentTime,
      p = w.stuff.u.uPower.value,
      high = Math.max(0, Math.min(1, (u - 3.4) * 2)),
      s = (b, k) => b.a.setTargetAtTime(b.max * k, t, 0.3);
    s(B.city, 1 - high * 0.5);
    s(B.talk, 1 - high * 0.6);
    s(B.wet, 1 - high);
    s(B.hum, p * (1 - high * 0.7));
    s(B.air, high);
    this.door.frequency.setTargetAtTime(p < 0.5 ? 90 : 300 + 900 * Math.max(0, 1 - Math.abs(u - 2)), t, 0.4);
    this.tune();
    if ((this.car -= 1 / 60) < 0) {
      this.car = 5 + Math.random() * 11;
      this.horn(0.035, Math.random() < 0.3);
    }
  }
  horn(g = 0.11, twice) {
    if (!this.on || document.hidden) return;
    const f = 290 + Math.random() * 110;
    for (const s0 of twice ? [0, 0.3] : [0])
      for (const k of [1, 1.26]) {
        const { c } = this,
          o = c.createOscillator(),
          a = c.createGain(),
          b = c.createBiquadFilter(),
          s = c.currentTime + s0;
        o.type = 'sawtooth';
        o.frequency.value = f * k;
        b.type = 'lowpass';
        b.frequency.value = 1500;
        a.gain.setValueAtTime(0, s);
        a.gain.linearRampToValueAtTime(g, s + 0.02);
        a.gain.setValueAtTime(g, s + 0.22);
        a.gain.linearRampToValueAtTime(0, s + 0.3);
        o.connect(b).connect(a).connect(this.out);
        o.start(s);
        o.stop(s + 0.4);
      }
  }
  zap() {
    this.puff(3200, 2, 0.16, 0.3);
    this.hit(120, 60, 0.18, 0.16, 'square');
  }
  fuse() {
    this.puff(5200, 0.8, 2.4, 0.28, 0, 7600);
  }
  bang() {
    this.puff(220, 0.4, 2.2, 1.8, 0, 55);
    this.hit(120, 26, 1.6, 1);
    this.puff(3600, 1.4, 0.7, 0.24, 0.1, 1500);
    this.hit(240, 30, 2.6, 0.12, 'sawtooth', 0.5);
  }
  back() {
    for (let i = 0; i < 9; i++) this.puff(2600 + i * 300, 3, 0.06, 0.13, i * 0.17 + Math.random() * 0.1);
    this.hit(58, 118, 1.6, 0.16, 'sawtooth');
  }
  wings() {
    for (let i = 0; i < 12; i++) this.puff(900 + Math.random() * 500, 1.2, 0.07, 0.2, i * 0.055);
  }
  splash() {
    this.puff(1500, 0.5, 5, 0.26, 0, 2600);
  }
  hop() {
    this.hit(420, 760, 0.16, 0.12);
    this.hit(520, 900, 0.16, 0.1, 'sine', 0.22);
  }
  pop() {
    this.hit(300, 90, 0.25, 0.3);
    this.puff(900, 0.8, 0.5, 0.3, 0, 300);
  }
  bounce(v) {
    const g = Math.min(1, v / 16);
    this.hit(150 + 60 * Math.random(), 60, 0.5, 0.5 * g, 'triangle');
    this.puff(500, 0.6, 0.35, 0.6 * g, 0, 160);
  }
  beep(n) {
    this.hit(n > 3 ? 660 : 880, n > 3 ? 658 : 878, 0.22, 0.16, 'square');
  }
  shutter(k) {
    this.puff(k ? 2400 : 3000, 2.4, 0.05, 0.5);
    this.puff(1700, 2, 0.06, 0.35, 0.07);
  }
  cheer() {
    for (let i = 0; i < 40; i++)
      this.puff(
        700 + Math.random() * 900,
        2,
        1 + Math.random() * 2,
        0.12,
        Math.random() * 3,
        900 + Math.random() * 900,
      );
    this.puff(1100, 0.4, 7, 0.5, 0.1, 800);
    for (const [i, n] of [523, 659, 784, 1047].entries()) this.hit(n, n, 2.4, 0.1, 'triangle', i * 0.11);
  }
}
