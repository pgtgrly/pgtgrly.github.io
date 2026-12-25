// Rain on glass, a clock in a book, paper, a purr. All made here, and only after someone asks for it.
let C,
  out,
  rain,
  tickAt = 0,
  wing;
const noise = (s) => {
  const b = C.createBuffer(1, C.sampleRate * s, C.sampleRate),
    d = b.getChannelData(0);
  for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
  return b;
};
export const sound = {
  on: false,
  toggle() {
    if (!C) {
      C = new (window.AudioContext || window.webkitAudioContext)();
      out = C.createGain();
      out.gain.value = 0;
      out.connect(C.destination);
      const n = C.createBufferSource();
      n.buffer = noise(4);
      n.loop = true;
      const lo = C.createBiquadFilter();
      lo.type = 'lowpass';
      lo.frequency.value = 900;
      const hi = C.createBiquadFilter();
      hi.type = 'highpass';
      hi.frequency.value = 180;
      rain = C.createGain();
      rain.gain.value = 0.11;
      n.connect(lo).connect(hi).connect(rain).connect(out);
      n.start();
      const drops = C.createBuffer(1, C.sampleRate * 5, C.sampleRate),
        d = drops.getChannelData(0);
      for (let k = 0; k < 420; k++) {
        const a = (Math.random() * d.length) | 0,
          f = 900 + Math.random() * 2600,
          g = Math.random() ** 3 * 0.5;
        for (let i = 0; i < 700 && a + i < d.length; i++)
          d[a + i] += Math.sin((i / C.sampleRate) * 6.283 * f) * Math.exp(-i / 90) * g;
      }
      const m = C.createBufferSource();
      m.buffer = drops;
      m.loop = true;
      m.connect(rain);
      m.start();
    }
    this.on = !this.on;
    C.resume();
    out.gain.setTargetAtTime(this.on ? 0.8 : 0, C.currentTime, 0.3);
    return this.on;
  },
  hit(len, f, q, g, type = 'bandpass', to) {
    if (!this.on) return;
    const s = C.createBufferSource(),
      b = C.createBiquadFilter(),
      a = C.createGain(),
      t = C.currentTime;
    s.buffer = noise(len);
    b.type = type;
    b.frequency.setValueAtTime(f, t);
    if (to) b.frequency.exponentialRampToValueAtTime(to, t + len);
    b.Q.value = q;
    a.gain.setValueAtTime(0, t);
    a.gain.linearRampToValueAtTime(g, t + len * 0.15);
    a.gain.exponentialRampToValueAtTime(0.0008, t + len);
    s.connect(b).connect(a).connect(out);
    s.start();
  },
  /* so many covers beating at once */
  wings(k) {
    if (!this.on) return;
    if (!wing) {
      const n = C.createBufferSource(),
        f = C.createBiquadFilter(),
        l = C.createOscillator(),
        g = C.createGain();
      wing = C.createGain();
      wing.gain.value = 0;
      n.buffer = noise(3);
      n.loop = true;
      f.type = 'bandpass';
      f.frequency.value = 950;
      f.Q.value = 0.6;
      l.frequency.value = 11;
      g.gain.value = 0.5;
      const a = C.createGain();
      a.gain.value = 0.6;
      l.connect(g).connect(a.gain);
      n.connect(f).connect(a).connect(wing).connect(out);
      n.start();
      l.start();
    }
    wing.gain.setTargetAtTime(k * 0.5, C.currentTime, 0.12);
  },
  page() {
    this.hit(0.45, 1800, 0.7, 0.22, 'bandpass', 5200);
  },
  slide() {
    this.hit(0.35, 420, 0.8, 0.3);
  },
  thunder() {
    this.hit(3.6, 140, 0.3, 0.9, 'lowpass', 50);
  },
  bang() {
    this.hit(1.8, 900, 0.4, 1.3, 'lowpass', 45);
  },
  tick(t, loud) {
    if (!this.on || t - tickAt < 0.5) return;
    tickAt = t;
    this.k = !this.k;
    this.hit(0.03, this.k ? 2600 : 2100, 9, loud);
  },
  meow() {
    if (!this.on) return;
    const o = C.createOscillator(),
      l = C.createOscillator(),
      lg = C.createGain(),
      f = C.createBiquadFilter(),
      a = C.createGain(),
      t = C.currentTime;
    o.type = 'sawtooth';
    o.frequency.value = 27;
    l.frequency.value = 0.7;
    lg.gain.value = 0.12;
    l.connect(lg).connect(a.gain);
    f.type = 'lowpass';
    f.frequency.value = 210;
    a.gain.setValueAtTime(0.18, t);
    a.gain.setTargetAtTime(0, t + 2.2, 0.3);
    o.connect(f).connect(a).connect(out);
    o.start();
    l.start();
    o.stop(t + 3.4);
    l.stop(t + 3.4);
  },
};
