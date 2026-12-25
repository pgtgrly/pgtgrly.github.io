// Dry small sounds, made here, and only after you ask for them.
export function sounds() {
  let c = null,
    out,
    on = false,
    nb,
    sweep,
    sf,
    air,
    wind;
  const osc = (f0, f1, t, v, type = 'sine', w = 0) => {
      if (!on) return;
      const o = c.createOscillator(),
        g = c.createGain(),
        n = c.currentTime + w;
      o.type = type;
      o.frequency.setValueAtTime(f0, n);
      o.frequency.exponentialRampToValueAtTime(f1, n + t);
      g.gain.setValueAtTime(0, n);
      g.gain.linearRampToValueAtTime(v, n + 0.005);
      g.gain.exponentialRampToValueAtTime(1e-4, n + t);
      o.connect(g).connect(out);
      o.start(n);
      o.stop(n + t);
    },
    hiss = (t, v, f, q = 1, w = 0) => {
      if (!on) return;
      const s = c.createBufferSource(),
        b = c.createBiquadFilter(),
        g = c.createGain(),
        n = c.currentTime + w;
      s.buffer = nb;
      s.loop = true;
      b.type = 'bandpass';
      b.frequency.value = f;
      b.Q.value = q;
      g.gain.setValueAtTime(v, n);
      g.gain.exponentialRampToValueAtTime(1e-4, n + t);
      s.connect(b).connect(g).connect(out);
      s.start(n, Math.random());
      s.stop(n + t);
    };
  const bed = (f, q, type = 'bandpass') => {
    const s = c.createBufferSource(),
      b = c.createBiquadFilter(),
      g = c.createGain();
    s.buffer = nb;
    s.loop = true;
    b.type = type;
    b.frequency.value = f;
    b.Q.value = q;
    g.gain.value = 0;
    s.connect(b).connect(g).connect(out);
    s.start();
    return [g, b];
  };
  return {
    toggle() {
      on = !on;
      if (on && !c) {
        c = new AudioContext();
        out = c.createGain();
        out.gain.value = 0.5;
        out.connect(c.destination);
        nb = c.createBuffer(1, c.sampleRate * 2, c.sampleRate);
        const d = nb.getChannelData(0);
        for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
        [sweep, sf] = bed(2600, 0.7);
        [air] = bed(520, 0.8);
        [wind] = bed(240, 0.5);
      }
      if (on) {
        c.resume();
        wind.gain.setTargetAtTime(0.05, c.currentTime, 1);
      } else c.suspend();
      return on;
    },
    hush() {
      if (c && on) sweep.gain.value = air.gain.value = 0;
    },
    brush(v, hard) {
      if (!on) return;
      sweep.gain.setTargetAtTime(Math.min(0.3, v * 0.00022), c.currentTime, 0.04);
      sf.frequency.setTargetAtTime(hard ? 900 : 2300 + v * 0.6, c.currentTime, 0.05);
    },
    blow(a) {
      if (on) air.gain.setTargetAtTime(a ? 0.32 : 0, c.currentTime, 0.08);
    },
    dig() {
      hiss(0.16, 0.3, 700, 1.2);
      osc(180, 90, 0.08, 0.1, 'triangle');
    },
    step(s) {
      osc(90, 38, 0.22, 0.3 * s);
      hiss(0.12, 0.12 * s, 500, 1);
      osc(1500, 900, 0.04, 0.02, 'square', 0.03);
    },
    rattle() {
      for (let i = 0; i < 12; i++)
        osc(900 + Math.random() * 1100, 500, 0.05, 0.07, 'triangle', i * 0.05 + Math.random() * 0.03);
      hiss(0.9, 0.14, 3000, 0.8);
    },
    fuse() {
      hiss(1.9, 0.22, 5200, 0.6);
    },
    boom() {
      osc(130, 24, 1.3, 0.9);
      hiss(1.6, 0.7, 240, 0.5);
      hiss(0.4, 0.5, 1700, 0.6);
    },
    knock(i = 0) {
      osc(620 + i * 130, 420 + i * 90, 0.12, 0.16, 'triangle');
      osc(1900, 1300, 0.03, 0.05, 'square');
    },
    win() {
      [523, 659, 784, 1047].forEach((f, i) => osc(f, f, 0.4, 0.12, 'triangle', i * 0.1));
    },
  };
}
