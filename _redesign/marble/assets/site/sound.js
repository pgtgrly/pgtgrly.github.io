// The sound of it, made on the spot: steel, wood and glass. Silent until somebody asks.
export class Sound {
  constructor(w) {
    this.w = w;
    this.on = false;
    this.busy = 0;
  }
  toggle() {
    this.on = !this.on;
    if (this.on && !this.c) {
      const c = (this.c = new (window.AudioContext || window.webkitAudioContext)()),
        out = (this.out = c.createGain()),
        k = c.createDynamicsCompressor(),
        room = c.createConvolver(),
        wet = c.createGain(),
        n = (c.sampleRate * 1.3) | 0,
        b = c.createBuffer(2, n, c.sampleRate);
      for (let ch = 0; ch < 2; ch++) {
        const d = b.getChannelData(ch);
        for (let i = 0; i < n; i++) d[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / n, 4);
      }
      room.buffer = b;
      wet.gain.value = 0.22;
      out.connect(k);
      out.connect(room);
      room.connect(wet);
      wet.connect(k);
      k.connect(c.destination);
      const m = c.sampleRate * 2,
        nb = c.createBuffer(1, m, c.sampleRate),
        d = nb.getChannelData(0);
      let l = 0;
      for (let i = 0; i < m; i++) {
        l = l * 0.96 + (Math.random() * 2 - 1) * 0.04;
        d[i] = l * (0.6 + 0.4 * Math.sin(i / 900) * Math.sin(i / 2300));
      }
      this.noise = nb;
      const s = c.createBufferSource(),
        f = c.createBiquadFilter(),
        g = (this.roll = c.createGain());
      s.buffer = nb;
      s.loop = true;
      f.type = 'bandpass';
      f.frequency.value = 900;
      f.Q.value = 0.5;
      g.gain.value = 0.35;
      s.connect(f);
      f.connect(g);
      g.connect(out);
      s.start();
    }
    if (this.c) {
      this.c.resume();
      this.out.gain.linearRampToValueAtTime(this.on ? 0.8 : 0, this.c.currentTime + 0.15);
    }
    return this.on;
  }
  ring(
    f,
    vol = 0.2,
    long = 1.2,
    parts = [
      [1, 1],
      [2.76, 0.35],
      [5.4, 0.12],
    ],
    pan = 0,
  ) {
    if (!this.on || this.busy > 26) return;
    const c = this.c,
      t = c.currentTime,
      p = c.createStereoPanner();
    p.pan.value = Math.max(-1, Math.min(1, pan));
    p.connect(this.out);
    for (const [m, a] of parts) {
      const o = c.createOscillator(),
        g = c.createGain();
      o.frequency.value = f * m;
      g.gain.setValueAtTime(0, t);
      g.gain.linearRampToValueAtTime(vol * a, t + 0.003);
      g.gain.exponentialRampToValueAtTime(1e-4, t + long / m ** 0.6);
      o.connect(g);
      g.connect(p);
      o.start(t);
      o.stop(t + long);
      this.busy++;
      o.onended = () => this.busy--;
    }
  }
  wood(f = 220, vol = 0.25) {
    this.ring(f, vol, 0.16, [
      [1, 1],
      [2.4, 0.5],
      [3.9, 0.2],
    ]);
  }
  glass(v = 5) {
    this.ring(2300 + Math.random() * 1500, Math.min(0.09, v * 0.006), 0.12, [
      [1, 1],
      [1.7, 0.5],
    ]);
  }
  bang() {
    if (!this.on) return;
    const c = this.c,
      t = c.currentTime,
      s = c.createBufferSource(),
      f = c.createBiquadFilter(),
      g = c.createGain();
    s.buffer = this.noise;
    f.type = 'lowpass';
    f.frequency.setValueAtTime(2600, t);
    f.frequency.exponentialRampToValueAtTime(90, t + 0.8);
    g.gain.setValueAtTime(5, t);
    g.gain.exponentialRampToValueAtTime(0.001, t + 1.2);
    s.connect(f);
    f.connect(g);
    g.connect(this.out);
    s.start(t);
    s.stop(t + 1.3);
    this.ring(62, 0.7, 0.7, [[1, 1]]);
  }
}
