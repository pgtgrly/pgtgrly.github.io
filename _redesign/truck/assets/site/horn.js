// Truck horns play tunes. These are short ones made up for this page: two brass reeds a third apart, a little out of tune, in a tin bell.
const TUNES = [
  [
    [0, 1],
    [4, 1],
    [7, 1],
    [12, 2],
    [7, 1],
    [12, 3],
  ],
  [
    [12, 1],
    [11, 1],
    [12, 1],
    [7, 2],
    [4, 1],
    [7, 1],
    [0, 3],
  ],
  [
    [0, 1],
    [0, 1],
    [7, 1],
    [7, 1],
    [9, 1],
    [7, 2],
    [5, 1],
    [4, 1],
    [0, 3],
  ],
  [
    [7, 1],
    [8, 1],
    [11, 1],
    [12, 2],
    [11, 1],
    [8, 1],
    [7, 1],
    [5, 1],
    [4, 3],
  ],
];
export const horn = {
  on: false,
  wake() {
    this.a ||= new (window.AudioContext || window.webkitAudioContext)();
    this.a.resume();
    this.on = true;
  },
  play(n) {
    if (!this.on) return;
    const a = this.a,
      out = a.createGain(),
      f = a.createBiquadFilter(),
      g2 = a.createWaveShaper(),
      c = new Float32Array(257);
    for (let i = 0; i < 257; i++) {
      const x = i / 128 - 1;
      c[i] = Math.tanh(x * 2.6);
    }
    g2.curve = c;
    f.type = 'peaking';
    f.frequency.value = 1500;
    f.Q.value = 1.2;
    f.gain.value = 9;
    out.gain.value = 0.11;
    f.connect(g2);
    g2.connect(out);
    out.connect(a.destination);
    let t = a.currentTime + 0.02;
    for (const [k, l] of TUNES[n % TUNES.length]) {
      const d = l * 0.115;
      for (const [q, v] of [
        [0, 0.5],
        [4, 0.32],
        [0.12, 0.3],
      ]) {
        const o = a.createOscillator(),
          e = a.createGain();
        o.type = 'sawtooth';
        o.frequency.setValueAtTime(311 * 2 ** ((k + q) / 12) * 0.97, t);
        o.frequency.exponentialRampToValueAtTime(311 * 2 ** ((k + q) / 12), t + 0.03);
        e.gain.setValueAtTime(0, t);
        e.gain.linearRampToValueAtTime(v, t + 0.012);
        e.gain.setValueAtTime(v, t + d * 0.8);
        e.gain.linearRampToValueAtTime(0, t + d * 0.98);
        o.connect(e);
        e.connect(f);
        o.start(t);
        o.stop(t + d + 0.02);
      }
      t += d;
    }
  },
};
