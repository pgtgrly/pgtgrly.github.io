/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// Heard from inside a glass box: a hall full of murmurs, wheels on marble, knuckles on the pane. All made here, and only after you ask.
export class Sound {
  set(on) {
    if (on && !this.a) this.make();
    if (!this.a) return;
    this.on = on;
    if (on) this.a.resume();
    this.out.gain.setTargetAtTime(on ? 0.8 : 0, this.a.currentTime, 0.15);
  }
  make() {
    const a = (this.a = new (window.AudioContext || window.webkitAudioContext)()),
      n = a.sampleRate * 3,
      b = (this.noise = a.createBuffer(1, n, a.sampleRate)),
      d = b.getChannelData(0);
    let l = 0;
    for (let i = 0; i < n; i++) {
      l = l * 0.97 + (Math.random() * 2 - 1) * 0.03;
      d[i] = l * 9;
    }
    this.out = a.createGain();
    this.out.gain.value = 0;
    this.glass = a.createBiquadFilter();
    this.glass.type = 'lowpass';
    this.glass.frequency.value = 900;
    this.glass.connect(this.out);
    this.out.connect(a.destination);
    const len = a.sampleRate * 2.6,
      r = a.createBuffer(2, len, a.sampleRate);
    for (const c of [0, 1]) {
      const x = r.getChannelData(c);
      for (let i = 0; i < len; i++) x[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / len, 3.2);
    }
    this.hall = a.createConvolver();
    this.hall.buffer = r;
    const wet = a.createGain();
    wet.gain.value = 0.35;
    this.hall.connect(wet).connect(this.glass);
    const loop = (f, q, g) => {
      const s = a.createBufferSource(),
        k = a.createBiquadFilter(),
        v = a.createGain();
      s.buffer = b;
      s.loop = true;
      k.type = 'bandpass';
      k.frequency.value = f;
      k.Q.value = q;
      v.gain.value = g;
      s.connect(k).connect(v);
      s.start(0, Math.random() * 2);
      return v;
    };
    this.room = loop(180, 0.4, 0.1);
    this.room.connect(this.glass);
    this.wheels = loop(95, 1.4, 0);
    this.wheels.connect(this.out);
    this.rattle = loop(1400, 3, 0);
    this.rattle.connect(this.out);
    this.next = 0;
  }
  // a voice: soft, round, no words in it that we would know
  voice(low, k) {
    const a = this.a,
      t = a.currentTime + 0.02,
      o = a.createOscillator(),
      f = a.createBiquadFilter(),
      g = a.createGain(),
      n = 2 + Math.floor(Math.random() * 5);
    o.type = 'sawtooth';
    f.type = 'bandpass';
    f.Q.value = 5;
    g.gain.value = 0;
    let u = t;
    for (let i = 0; i < n; i++) {
      const d = 0.1 + Math.random() * 0.16,
        p = low * (1 + (Math.random() - 0.4) * 0.35);
      o.frequency.setTargetAtTime(p, u, 0.03);
      f.frequency.setTargetAtTime(320 + Math.random() * 620, u, 0.04);
      g.gain.setTargetAtTime(0.1 * k, u, 0.03);
      g.gain.setTargetAtTime(0.012 * k, u + d * 0.7, 0.04);
      u += d;
    }
    g.gain.setTargetAtTime(0, u, 0.06);
    o.connect(f).connect(g);
    g.connect(this.hall);
    g.connect(this.glass);
    o.start(t);
    o.stop(u + 0.5);
  }
  knock(n = 2, pitch = 1) {
    if (!this.on) return;
    const a = this.a;
    for (let i = 0; i < n; i++) {
      const t = a.currentTime + 0.02 + i * 0.16,
        o = a.createOscillator(),
        g = a.createGain(),
        s = a.createBufferSource(),
        h = a.createGain(),
        f = a.createBiquadFilter();
      o.frequency.setValueAtTime(330 * pitch, t);
      o.frequency.exponentialRampToValueAtTime(150 * pitch, t + 0.07);
      g.gain.setValueAtTime(0.4, t);
      g.gain.exponentialRampToValueAtTime(0.001, t + 0.16);
      o.connect(g).connect(this.out);
      o.start(t);
      o.stop(t + 0.2);
      s.buffer = this.noise;
      f.type = 'highpass';
      f.frequency.value = 1500;
      h.gain.setValueAtTime(0.35, t);
      h.gain.exponentialRampToValueAtTime(0.001, t + 0.03);
      s.connect(f).connect(h).connect(this.out);
      s.start(t, Math.random());
      s.stop(t + 0.05);
    }
  }
  live(dt, w) {
    if (!this.on) return;
    const t = this.a.currentTime,
      r = Math.min(1, w.roll / 5);
    this.wheels.gain.setTargetAtTime(r * 0.55, t, 0.08);
    this.rattle.gain.setTargetAtTime(r * 0.05, t, 0.05);
    this.room.gain.setTargetAtTime([0.12, 0.16, 0.05, 0.15, 0.04][w.room] ?? 0.1, t, 0.5);
    this.next -= dt;
    if (this.next < 0) {
      this.voice([110, 150, 210, 300, 180, 95, 260][Math.floor(Math.random() * 7)], 0.3 + w.keen * 0.7);
      this.next = (0.25 + Math.random() * 1.6) / (0.3 + w.crowd * w.keen * 1.6);
    }
  }
}
