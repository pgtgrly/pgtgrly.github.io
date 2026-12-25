// Small wet sounds, made here, and only after you ask for them.
export function sounds() {
  let c = null,
    out,
    on = false,
    nb,
    breath;
  const osc = (f0, f1, t, v, type = 'sine', w = 0) => {
      if (!on) return;
      const o = c.createOscillator(),
        g = c.createGain(),
        n = c.currentTime + w;
      o.type = type;
      o.frequency.setValueAtTime(f0, n);
      o.frequency.exponentialRampToValueAtTime(f1, n + t);
      g.gain.setValueAtTime(0, n);
      g.gain.linearRampToValueAtTime(v, n + 0.004);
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
      s.start(n);
      s.stop(n + t);
    };
  return {
    toggle() {
      on = !on;
      if (on && !c) {
        c = new AudioContext();
        out = c.createGain();
        out.gain.value = 0.5;
        out.connect(c.destination);
        nb = c.createBuffer(1, c.sampleRate, c.sampleRate);
        const d = nb.getChannelData(0);
        for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
        const s = c.createBufferSource(),
          f = c.createBiquadFilter();
        s.buffer = nb;
        s.loop = true;
        f.type = 'bandpass';
        f.frequency.value = 620;
        f.Q.value = 0.7;
        breath = c.createGain();
        breath.gain.value = 0;
        s.connect(f).connect(breath).connect(out);
        s.start();
      }
      if (c) on ? c.resume() : c.suspend();
      return on;
    },
    hush() {
      if (breath) breath.gain.value = 0;
    },
    blow(k) {
      if (breath) breath.gain.setTargetAtTime(k && on ? 0.1 : 0, c.currentTime, 0.12);
    },
    pop(s = 0.5) {
      hiss(0.03 + s * 0.05, 0.22, 2600 - s * 1500, 0.8);
      osc(900 - s * 520, 160, 0.07 + s * 0.06, 0.16);
    },
    free(r) {
      osc(1500 - r * 9 > 300 ? 700 - r * 3 : 300, 1200 - r * 5 > 400 ? 1100 - r * 5 : 420, 0.12, 0.1);
    },
    join(r) {
      osc(520, 760, 0.06, 0.05);
    },
    fizz() {
      for (let i = 0; i < 26; i++)
        hiss(0.04, 0.1, 3000 + Math.random() * 3000, 4, i * 0.07 + Math.random() * 0.03);
    },
    boom() {
      osc(170, 40, 0.7, 0.5);
      hiss(0.5, 0.4, 700, 0.5);
      for (let i = 0; i < 18; i++)
        osc(500 + Math.random() * 900, 200, 0.06, 0.08, 'sine', 0.2 + Math.random() * 0.9);
    },
    win() {
      [659, 784, 988, 1175, 1319].forEach((f, i) => osc(f, f, 0.5, 0.06, 'sine', i * 0.13));
    },
  };
}
