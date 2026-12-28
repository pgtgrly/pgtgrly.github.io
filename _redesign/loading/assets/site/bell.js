/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// What the glass sounds like: ten letters, ten notes, lower when there is more in them. Silent until you ask for sound.
import { output } from './sound/page.js';
const NOTE = [0, 2, 4, 7, 9, 12, 14, 16, 19, 21];
export class Bell {
  constructor() {
    this.on = false;
  }
  turn() {
    this.on = !this.on;
    if (this.on) {
      this.c ||= output();
      this.c.resume();
      this.out ||= (() => {
        const g = this.c.createGain();
        g.gain.value = 0.5;
        g.connect(this.c.destination);
        return g;
      })();
      this.ring(4, 0.3, 0);
    } else this.c?.suspend();
    return this.on;
  }
  ring(k, full, pan) {
    if (!this.on || document.hidden) return;
    const c = this.c,
      t = c.currentTime,
      f = 523.25 * 2 ** ((NOTE[k] - full * 5) / 12),
      p = c.createStereoPanner?.() || c.createGain();
    if (p.pan) p.pan.value = pan;
    p.connect(this.out);
    for (const [m, a, d] of [
      [1, 0.32, 1.8],
      [2.76, 0.15, 0.8],
      [5.4, 0.07, 0.35],
      [8.9, 0.03, 0.16],
    ]) {
      const o = c.createOscillator(),
        g = c.createGain();
      o.frequency.value = f * m;
      g.gain.setValueAtTime(0, t);
      g.gain.linearRampToValueAtTime(a, t + 0.003);
      g.gain.exponentialRampToValueAtTime(0.0004, t + d * (1.15 - 0.4 * full));
      o.connect(g).connect(p);
      o.start(t);
      o.stop(t + d + 0.1);
    }
  }
  hiss(t, d, a, f0, f1) {
    const c = this.c,
      b = c.createBuffer(1, c.sampleRate * d, c.sampleRate),
      x = b.getChannelData(0);
    for (let i = 0; i < x.length; i++) x[i] = Math.random() * 2 - 1;
    const s = c.createBufferSource(),
      g = c.createGain(),
      f = c.createBiquadFilter();
    s.buffer = b;
    f.type = 'bandpass';
    f.Q.value = 0.8;
    f.frequency.setValueAtTime(f0, t);
    f.frequency.exponentialRampToValueAtTime(f1, t + d);
    g.gain.setValueAtTime(a, t);
    g.gain.exponentialRampToValueAtTime(0.0005, t + d);
    s.connect(f).connect(g).connect(this.out);
    s.start(t);
  }
  fuse() {
    if (!this.on || document.hidden) return;
    const t = this.c.currentTime;
    this.hiss(t, 2.2, 0.12, 5200, 3800);
    this.hiss(t + 2.2, 0.5, 0.5, 700, 180);
    [0, 4, 7, 12].forEach((n, i) => setTimeout(() => this.ring(4 + i, 0, 0), 2350 + i * 90));
  }
  cork() {
    if (!this.on || document.hidden) return;
    const t = this.c.currentTime,
      o = this.c.createOscillator(),
      g = this.c.createGain();
    o.frequency.setValueAtTime(260, t);
    o.frequency.exponentialRampToValueAtTime(900, t + 0.06);
    g.gain.setValueAtTime(0.5, t);
    g.gain.exponentialRampToValueAtTime(0.001, t + 0.12);
    o.connect(g).connect(this.out);
    o.start(t);
    o.stop(t + 0.15);
  }
}
