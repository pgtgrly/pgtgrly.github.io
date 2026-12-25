// Mridangam, cymbals and a drone, all made here. Nothing plays until somebody asks.
export const TALA = 'D.tkD.tkN.tkDktkD.tkN.tkDtktN.N.'; // one round, four strokes to a beat
export class Drums {
  constructor() {
    this.on = false;
  }
  start() {
    const a = (this.a ||= new (window.AudioContext || window.webkitAudioContext)());
    a.resume();
    this.on = true;
    if (!this.out) {
      this.out = a.createGain();
      const c = a.createDynamicsCompressor();
      this.out.connect(c);
      c.connect(a.destination);
      const n = a.createBuffer(1, a.sampleRate, a.sampleRate),
        d = n.getChannelData(0);
      for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
      this.noise = n;
      this.drone = a.createGain();
      this.drone.gain.value = 0.035;
      const f = a.createBiquadFilter();
      f.type = 'lowpass';
      f.frequency.value = 700;
      this.drone.connect(f);
      f.connect(this.out);
      for (const [h, v] of [
        [110, 1],
        [165.2, 0.7],
        [220.6, 0.6],
        [330.8, 0.25],
      ]) {
        const o = a.createOscillator(),
          g = a.createGain();
        o.type = 'sawtooth';
        o.frequency.value = h;
        g.gain.value = v;
        o.connect(g);
        g.connect(this.drone);
        o.start();
      }
    }
    this.out.gain.setTargetAtTime(0.8, a.currentTime, 0.1);
  }
  stop() {
    this.on = false;
    this.out?.gain.setTargetAtTime(0, this.a.currentTime, 0.1);
  }
  tone(f0, f1, len, vol, type = 'sine', at = 0) {
    const a = this.a,
      t = a.currentTime + at,
      o = a.createOscillator(),
      g = a.createGain();
    o.type = type;
    o.frequency.setValueAtTime(f0, t);
    o.frequency.exponentialRampToValueAtTime(f1, t + len * 0.5);
    g.gain.setValueAtTime(vol, t);
    g.gain.exponentialRampToValueAtTime(0.0008, t + len);
    o.connect(g);
    g.connect(this.out);
    o.start(t);
    o.stop(t + len + 0.02);
  }
  hiss(freq, q, len, vol, type = 'bandpass') {
    const a = this.a,
      t = a.currentTime,
      s = a.createBufferSource(),
      f = a.createBiquadFilter(),
      g = a.createGain();
    s.buffer = this.noise;
    f.type = type;
    f.frequency.value = freq;
    f.Q.value = q;
    g.gain.setValueAtTime(vol, t);
    g.gain.exponentialRampToValueAtTime(0.0008, t + len);
    s.connect(f);
    f.connect(g);
    g.connect(this.out);
    s.start(t, Math.random() * 0.5, len + 0.05);
  }
  stroke(c, v = 1) {
    if (!this.on) return;
    if (c === 'D') {
      this.tone(132, 84, 0.42, 0.55 * v);
      this.hiss(320, 1, 0.05, 0.3 * v);
    } else if (c === 'N') {
      this.tone(294, 290, 0.34, 0.3 * v);
      this.tone(588, 584, 0.2, 0.13 * v);
      this.hiss(2400, 2, 0.03, 0.22 * v);
    } else if (c === 't') this.hiss(1700, 3, 0.045, 0.3 * v);
    else if (c === 'k') this.hiss(1000, 3, 0.05, 0.24 * v);
  }
  bell(v = 1) {
    if (!this.on) return;
    for (const [f, g] of [
      [2093, 0.1],
      [3151, 0.07],
      [4480, 0.04],
    ])
      this.tone(f, f * 0.998, 0.7, g * v);
  }
  boom() {
    if (!this.on) return;
    this.tone(120, 28, 1.3, 1);
    this.hiss(420, 0.5, 1.1, 0.8, 'lowpass');
    this.bell(1.6);
  }
}
