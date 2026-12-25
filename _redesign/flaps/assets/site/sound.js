// Every sound is made here, from noise and a few oscillators, and only after somebody asks for it.
const TAU = Math.PI * 2;
export function noises() {
  const a = new (window.AudioContext || window.webkitAudioContext)(),
    out = a.createDynamicsCompressor(),
    n = a.createBuffer(4, (a.sampleRate * 0.06) | 0, a.sampleRate);
  out.connect(a.destination);
  for (let c = 0; c < 4; c++) {
    const d = n.getChannelData(c);
    for (let i = 0; i < d.length; i++) {
      const t = i / a.sampleRate;
      d[i] =
        (Math.random() * 2 - 1) * Math.exp(-t * (190 + c * 60)) * 0.8 +
        Math.sin(t * TAU * (900 + c * 340)) * Math.exp(-t * 240) * 0.4 +
        (t > 0.012 && t < 0.03 ? (Math.random() - 0.5) * 0.25 * Math.exp(-(t - 0.012) * 260) : 0);
    }
  }
  const bufs = [0, 1, 2, 3].map((c) => {
    const b = a.createBuffer(1, n.length, a.sampleRate);
    b.copyToChannel(n.getChannelData(c), 0);
    return b;
  });
  let next = 0;
  const one = (t, v) => {
    const s = a.createBufferSource(),
      g = a.createGain(),
      p = a.createStereoPanner();
    s.buffer = bufs[(Math.random() * 4) | 0];
    s.playbackRate.value = 0.75 + Math.random() * 0.7;
    g.gain.value = v;
    p.pan.value = Math.random() * 1.4 - 0.7;
    s.connect(g).connect(p).connect(out);
    s.start(t);
  };
  return {
    clack(c) {
      const k = Math.min(9, Math.ceil(c / 9));
      for (let i = 0; i < k; i++) one(a.currentTime + Math.random() * 0.03, Math.min(0.35, 0.08 + c * 0.004));
    },
    boom() {
      const s = a.createBufferSource(),
        b = a.createBuffer(1, a.sampleRate * 1.6, a.sampleRate),
        d = b.getChannelData(0),
        f = a.createBiquadFilter();
      for (let i = 0; i < d.length; i++) d[i] = (Math.random() * 2 - 1) * Math.exp((-i / a.sampleRate) * 3.4);
      s.buffer = b;
      f.type = 'lowpass';
      f.frequency.setValueAtTime(1800, a.currentTime);
      f.frequency.exponentialRampToValueAtTime(60, a.currentTime + 1.3);
      s.connect(f).connect(out);
      s.start();
    },
    chime(k) {
      for (let i = 0; i < k; i++) {
        const o = a.createOscillator(),
          g = a.createGain(),
          t = a.currentTime + i * 0.07;
        o.type = 'triangle';
        o.frequency.value = 520 * 2 ** ([0, 4, 7, 11, 12][i] / 12);
        g.gain.setValueAtTime(0.2, t);
        g.gain.exponentialRampToValueAtTime(0.001, t + 0.5);
        o.connect(g).connect(out);
        o.start(t);
        o.stop(t + 0.5);
      }
    },
    yawn() {
      const t = a.currentTime,
        g = a.createGain(),
        f = a.createBiquadFilter();
      f.type = 'lowpass';
      f.frequency.setValueAtTime(300, t);
      f.frequency.linearRampToValueAtTime(900, t + 1);
      f.frequency.linearRampToValueAtTime(220, t + 2.6);
      g.gain.setValueAtTime(0, t);
      g.gain.linearRampToValueAtTime(0.22, t + 0.9);
      g.gain.linearRampToValueAtTime(0, t + 2.8);
      f.connect(g).connect(out);
      for (const k of [1, 1.51, 2.02]) {
        const o = a.createOscillator();
        o.type = 'sawtooth';
        o.frequency.setValueAtTime(74 * k, t);
        o.frequency.linearRampToValueAtTime(118 * k, t + 1.1);
        o.frequency.linearRampToValueAtTime(52 * k, t + 2.8);
        const w = a.createOscillator(),
          wg = a.createGain();
        w.frequency.value = 23;
        wg.gain.value = 9 * k;
        w.connect(wg).connect(o.frequency);
        o.connect(f);
        o.start(t);
        w.start(t);
        o.stop(t + 2.9);
        w.stop(t + 2.9);
      }
    },
    stop() {
      a.close();
    },
  };
}
