/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// Every sound is made here, and none of it starts until you ask.
import { output } from '../sound/page.js';
import { clamp, mix } from '../kit/shape.js';
const midi = (n) => 440 * 2 ** ((n - 69) / 12);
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
      return { a: a.gain, f: k.frequency, max: g };
    };
    this.beds = {
      city: bed('lowpass', 320, 0.4, 0.5),
      wet: bed('bandpass', 5200, 0.5, 0.05),
      hum: bed('bandpass', 118, 6, 0.5),
      train: bed('lowpass', 210, 0.8, 1.5),
      rail: bed('bandpass', 1900, 3, 0.3),
      hush: bed('lowpass', 520, 0.3, 0.13),
      river: bed('bandpass', 700, 0.6, 0.16),
    };
    // a piano two floors up, playing something slow
    this.room = c.createBiquadFilter();
    this.room.type = 'lowpass';
    this.room.frequency.value = 1500;
    this.keys = c.createGain();
    this.keys.gain.value = 0.2;
    const dl = c.createDelay(1),
      fb = c.createGain();
    dl.delayTime.value = 0.31;
    fb.gain.value = 0.34;
    this.keys.connect(this.room).connect(out);
    this.room.connect(dl);
    dl.connect(fb).connect(dl);
    fb.connect(out);
    this.bar = 0;
    this.next = c.currentTime + 1;
  }
  hit(f0, f1, t, g, type = 'sine', at = 0) {
    const { c } = this,
      o = c.createOscillator(),
      a = c.createGain(),
      s = c.currentTime + at;
    o.type = type;
    o.frequency.setValueAtTime(f0, s);
    o.frequency.exponentialRampToValueAtTime(Math.max(20, f1), s + t);
    a.gain.setValueAtTime(0, s);
    a.gain.linearRampToValueAtTime(g, s + 0.008);
    a.gain.exponentialRampToValueAtTime(0.0008, s + t);
    o.connect(a).connect(this.out);
    o.start(s);
    o.stop(s + t + 0.05);
  }
  puff(f, q, t, g, at = 0, f1 = f) {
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
    s.connect(k).connect(a).connect(this.out);
    s.start(n, Math.random() * 2);
    s.stop(n + t + 0.05);
  }
  note(n, at, len, g) {
    const { c } = this,
      f = midi(n),
      a = c.createGain(),
      s = Math.max(c.currentTime, at);
    a.gain.setValueAtTime(0, s);
    a.gain.linearRampToValueAtTime(g, s + 0.012);
    a.gain.exponentialRampToValueAtTime(g * 0.3, s + 0.35);
    a.gain.exponentialRampToValueAtTime(0.0006, s + len);
    for (const [k, v] of [
      [1, 1],
      [2.001, 0.28],
      [3.01, 0.08],
    ]) {
      const o = c.createOscillator(),
        b = c.createGain();
      o.frequency.value = f * k;
      b.gain.value = v;
      o.connect(b).connect(a);
      o.start(s);
      o.stop(s + len + 0.05);
    }
    a.connect(this.keys);
  }
  tune() {
    const { c } = this;
    if (this.next < c.currentTime - 0.5) this.next = c.currentTime + 0.02;
    while (this.next < c.currentTime + 0.5) {
      const B = [
          [50, 65, 69, 72, 76],
          [43, 65, 69, 71, 76],
          [48, 64, 67, 71, 74],
          [45, 61, 67, 70, 76],
          [50, 65, 69, 72, 77],
          [44, 60, 66, 70, 73],
          [48, 64, 67, 69, 74],
          [48, 64, 67, 71, 79],
        ][this.bar % 8],
        t = this.next,
        L = 2.5;
      this.note(B[0], t, 2.4, 0.5);
      B.slice(1).forEach((n, i) =>
        this.note(n, t + 0.02 + i * 0.025 + (this.bar % 2 ? L * 0.33 : 0), 2, 0.2),
      );
      const S = [74, 76, 77, 79, 81, 72, 71, 69];
      for (let i = 0; i < 4; i++)
        if (Math.random() < 0.5)
          this.note(
            S[Math.floor(Math.random() * 8)] + (Math.random() < 0.15 ? 12 : 0),
            t + L * (i / 4 + (Math.random() < 0.5 ? 0.08 : 0)),
            1.5,
            0.2 + Math.random() * 0.12,
          );
      this.next += L;
      this.bar++;
    }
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
    const { w, beds: B, c } = this,
      t = c.currentTime,
      s = (b, k, v = 0.3) => b.a.setTargetAtTime(b.max * k, t, v),
      under = u > 1.55 && u < 2.55 ? 1 : 0,
      snow = u > 2.55 ? 1 : 0,
      end = clamp((u - 3.4) * 2),
      dark = w.dark || 0,
      T = w.train;
    s(B.city, (under ? 0.12 : snow ? 0.3 : 1) * (1 - dark * 0.7));
    s(B.wet, under || snow ? 0 : 1);
    s(B.hum, (under ? 0.5 : 0.12) * (1 - dark));
    s(B.hush, snow);
    s(B.river, end);
    const near = T && under ? Math.max(0, 1 - Math.abs(T.z + 100) / 190) : 0;
    s(B.train, near * Math.min(1, (T?.v || 0) / 16), 0.12);
    s(B.rail, near * near * Math.min(1, (T?.v || 0) / 24), 0.1);
    if (T) B.rail.f.setTargetAtTime(1500 + (T.v || 0) * 40, t, 0.1);
    this.room.frequency.setTargetAtTime(under ? 260 : dark > 0.3 ? 320 : mix(1500, 2600, end), t, 0.5);
    this.keys.gain.setTargetAtTime(dark > 0.3 ? 0 : under ? 0.1 : 0.2, t, 0.4);
    this.tune();
  }
  horn(low = 0) {
    if (!this.on || document.hidden) return;
    const f = low ? 296 : 372;
    for (const k of [1, 1.26]) {
      const { c } = this,
        o = c.createOscillator(),
        a = c.createGain(),
        b = c.createBiquadFilter(),
        s = c.currentTime;
      o.type = 'sawtooth';
      o.frequency.value = f * k;
      b.type = 'lowpass';
      b.frequency.value = 1500;
      a.gain.setValueAtTime(0, s);
      a.gain.linearRampToValueAtTime(0.11, s + 0.02);
      a.gain.setValueAtTime(0.11, s + 0.24);
      a.gain.linearRampToValueAtTime(0, s + 0.32);
      o.connect(b).connect(a).connect(this.out);
      o.start(s);
      o.stop(s + 0.4);
    }
  }
  zap() {
    if (!this.on || document.hidden) return;
    this.puff(3200, 2, 0.16, 0.3);
    this.hit(120, 60, 0.18, 0.16, 'square');
  }
  fuse() {
    this.puff(5200, 0.8, 2.3, 0.28, 0, 7600);
  }
  bang() {
    if (!this.on || document.hidden) return;
    this.puff(220, 0.4, 1.9, 1.7, 0, 60);
    this.hit(130, 28, 1.3, 0.9);
    this.puff(3600, 1.4, 0.7, 0.24, 0.1, 1500);
    this.hit(240, 30, 2.6, 0.12, 'sawtooth', 0.5);
  }
  back() {
    for (let i = 0; i < 9; i++) {
      this.puff(2600 + i * 300, 3, 0.06, 0.13, i * 0.17 + Math.random() * 0.1);
    }
    this.hit(58, 118, 1.6, 0.16, 'sawtooth');
  }
  train() {}
  doors() {
    this.hit(660, 658, 0.5, 0.13);
    this.hit(523, 522, 0.8, 0.13, 'sine', 0.34);
    this.puff(1400, 0.8, 0.5, 0.2, 0.8, 700);
  }
  squeak() {
    for (let i = 0; i < 3; i++) this.hit(2600 + i * 300, 3300, 0.07, 0.06, 'sine', i * 0.1);
  }
  wings() {
    for (let i = 0; i < 12; i++) this.puff(900 + Math.random() * 500, 1.2, 0.07, 0.2, i * 0.055);
  }
  click() {
    if (!this.on || document.hidden) return;
    this.puff(2300, 3, 0.04, 0.4);
  }
  splash() {
    this.puff(1500, 0.5, 5, 0.26, 0, 2600);
  }
  flump() {
    this.puff(420, 0.7, 0.5, 0.35, 0, 180);
  }
  hop() {
    this.hit(420, 760, 0.16, 0.12);
  }
}
