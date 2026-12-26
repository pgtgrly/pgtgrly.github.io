/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// What each way of making a picture sounds like: a pencil in the shade, birds in the sun, the café under the lamps, crickets in the moonlight. Made here, and only after a click.
import { clamp } from './gl.js';
export class Sound {
  constructor() {
    const a = (this.a = new (window.AudioContext || window.webkitAudioContext)()),
      n = a.sampleRate * 3,
      b = (this.noise = a.createBuffer(1, n, a.sampleRate)),
      d = b.getChannelData(0);
    let k = 0;
    for (let i = 0; i < n; i++) {
      const w = Math.random() * 2 - 1;
      k = k * 0.6 + w * 0.4;
      d[i] = k * 1.4;
    }
    this.out = a.createGain();
    this.out.gain.value = 0;
    const c = a.createDynamicsCompressor();
    this.out.connect(c).connect(a.destination);
    const hush = (type, f, q) => {
      const s = a.createBufferSource(),
        e = a.createBiquadFilter(),
        g = a.createGain();
      s.buffer = b;
      s.loop = true;
      e.type = type;
      e.frequency.value = f;
      e.Q.value = q;
      g.gain.value = 0;
      s.connect(e).connect(g).connect(this.out);
      s.start(0, Math.random() * 2);
      return { e, g };
    };
    this.pencil = hush('bandpass', 2600, 0.9);
    this.air = hush('lowpass', 520, 0.3);
    this.talk = hush('bandpass', 330, 1.1);
    this.fuse = hush('highpass', 4200, 0.5);
    this.next = { stroke: 0, bird: 0, cup: 0, cricket: 0 };
    this.on = false;
  }
  set(on) {
    this.on = on;
    if (on) this.a.resume();
    this.out.gain.setTargetAtTime(on ? 0.5 : 0, this.a.currentTime, 0.15);
    if (!on)
      setTimeout(() => {
        if (!this.on) this.a.suspend();
      }, 900);
  }
  note(f0, f1, at, len, v, type = 'sine') {
    const a = this.a,
      o = a.createOscillator(),
      g = a.createGain();
    o.type = type;
    o.frequency.setValueAtTime(f0, at);
    o.frequency.exponentialRampToValueAtTime(f1, at + len);
    g.gain.setValueAtTime(0, at);
    g.gain.linearRampToValueAtTime(v, at + len * 0.2);
    g.gain.exponentialRampToValueAtTime(0.0001, at + len);
    o.connect(g).connect(this.out);
    o.start(at);
    o.stop(at + len + 0.02);
  }
  // sun, shade, lamp, moon: how much of each there is. hand: how fast the mirror is moving. burn: the fuse
  tick({ sun, shade, lamp, moon, hand, burn }) {
    if (!this.on) return;
    const t = this.a.currentTime,
      N = this.next,
      r = Math.random,
      to = (g, v, s = 0.12) => g.gain.setTargetAtTime(v, t, s);
    to(this.air.g, 0.05 * sun + 0.02);
    to(this.talk.g, lamp * (0.1 + 0.06 * Math.sin(t * 2.3) * Math.sin(t * 0.9 + 1)), 0.2);
    to(this.fuse.g, burn ? 0.16 : 0, 0.04);
    if (shade > 0.15 && t > N.stroke) {
      const l = 0.07 + r() * 0.16,
        v = (0.05 + 0.16 * clamp(hand)) * shade,
        g = this.pencil.g.gain;
      g.cancelScheduledValues(t);
      g.setValueAtTime(0, t);
      g.linearRampToValueAtTime(v, t + l * 0.3);
      g.linearRampToValueAtTime(0, t + l);
      this.pencil.e.frequency.setValueAtTime(2000 + r() * 1700, t);
      N.stroke = t + l + 0.03 + (r() < 0.16 ? 0.5 + r() * 1.4 : r() * 0.07);
    }
    if (sun > 0.3 && t > N.bird) {
      const f = 2900 + r() * 1500,
        n = (2 + r() * 4) | 0;
      for (let i = 0; i < n; i++)
        this.note(f * (1 + r() * 0.25), f * (0.8 + r() * 0.5), t + i * 0.11, 0.07 + r() * 0.05, 0.035 * sun);
      N.bird = t + 1.2 + r() * 4;
    }
    if (lamp > 0.3 && t > N.cup) {
      const f = 1900 + r() * 900;
      this.note(f, f * 0.995, t, 0.5, 0.03 * lamp);
      this.note(f * 1.53, f * 1.52, t, 0.3, 0.018 * lamp);
      N.cup = t + 1.6 + r() * 5;
    }
    if (moon > 0.3 && t > N.cricket) {
      for (let i = 0; i < 9; i++) this.note(4300, 4250, t + i * 0.034, 0.026, 0.022 * moon);
      N.cricket = t + 0.75 + r() * 0.5;
    }
  }
  boom() {
    if (!this.on) return;
    const t = this.a.currentTime;
    this.note(110, 34, t, 0.9, 0.7);
    this.note(300, 60, t, 0.3, 0.25, 'triangle');
  }
}
