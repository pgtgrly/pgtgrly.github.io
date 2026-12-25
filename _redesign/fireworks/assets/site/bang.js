// What a display sounds like from the far bank: the flash first, then, a breath later, the bang and its echo off the buildings.
export class Bang {
  constructor() {
    this.on = false;
  }
  async toggle() {
    this.on = !this.on;
    if (this.on && !this.c) {
      const c = (this.c = new (window.AudioContext || window.webkitAudioContext)()),
        n = (this.noise = c.createBuffer(1, c.sampleRate * 2, c.sampleRate)),
        d = n.getChannelData(0);
      for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
      const out = (this.out = c.createGain()),
        z = c.createDynamicsCompressor();
      out.connect(z).connect(c.destination);
      this.dry = c.createGain();
      this.dry.connect(out);
      for (const [t, g] of [
        [0.21, 0.22],
        [0.43, 0.15],
        [0.78, 0.09],
      ]) {
        const e = c.createDelay(1),
          v = c.createGain(),
          f = c.createBiquadFilter();
        e.delayTime.value = t;
        v.gain.value = g;
        f.type = 'lowpass';
        f.frequency.value = 900;
        this.dry.connect(e).connect(f).connect(v).connect(out);
      }
      this.hiss();
    }
    await (this.on ? this.c?.resume() : this.c?.suspend());
    return this.on;
  }
  hiss() {
    const c = this.c,
      s = c.createBufferSource(),
      f = c.createBiquadFilter(),
      g = (this.fizz = c.createGain());
    s.buffer = this.noise;
    s.loop = true;
    f.type = 'highpass';
    f.frequency.value = 5200;
    g.gain.value = 0;
    s.connect(f).connect(g).connect(this.out);
    s.start();
  }
  burn(k) {
    if (this.on && this.fizz) this.fizz.gain.setTargetAtTime(k * 0.018, this.c.currentTime, 0.3);
  }
  puff(at, len, type, f0, f1, vol, pan = 0, attack = 0.002) {
    const c = this.c,
      t = c.currentTime + at,
      s = c.createBufferSource(),
      f = c.createBiquadFilter(),
      g = c.createGain(),
      p = c.createStereoPanner();
    s.buffer = this.noise;
    f.type = type;
    f.frequency.setValueAtTime(f0, t);
    f.frequency.exponentialRampToValueAtTime(f1, t + len);
    g.gain.setValueAtTime(0, t);
    g.gain.linearRampToValueAtTime(vol, t + attack);
    g.gain.exponentialRampToValueAtTime(0.0004, t + len);
    p.pan.value = Math.max(-0.8, Math.min(0.8, pan));
    s.connect(f).connect(g).connect(p).connect(this.dry);
    s.start(t, Math.random());
    s.stop(t + len + 0.05);
  }
  thump(at, f, len, vol) {
    const c = this.c,
      t = c.currentTime + at,
      o = c.createOscillator(),
      g = c.createGain();
    o.frequency.setValueAtTime(f, t);
    o.frequency.exponentialRampToValueAtTime(f * 0.45, t + len);
    g.gain.setValueAtTime(vol, t);
    g.gain.exponentialRampToValueAtTime(0.0004, t + len);
    o.connect(g).connect(this.dry);
    o.start(t);
    o.stop(t + len + 0.05);
  }
  lift(dist, pan) {
    if (!this.on) return;
    const d = dist / 343;
    this.thump(d, 95, 0.16, 0.2);
    this.puff(d, 0.12, 'lowpass', 500, 120, 0.16, pan);
  }
  burst(dist, pan, big = 1, crack = false) {
    if (!this.on) return;
    const d = dist / 343;
    this.thump(d, 78 / Math.sqrt(big), 0.5 * big, 0.5 * big);
    this.puff(d, 0.55 * big, 'lowpass', 1500, 90, 0.55 * big, pan);
    if (crack)
      for (let i = 0; i < 70; i++)
        this.puff(
          d + 0.7 + Math.random() * 1.1,
          0.02 + Math.random() * 0.02,
          'bandpass',
          2600 + Math.random() * 3000,
          2200,
          0.05 + 0.09 * Math.random(),
          pan + Math.random() * 0.5 - 0.25,
          0.0005,
        );
  }
}
