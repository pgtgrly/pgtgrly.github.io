// What a room this size sounds like: threads that ping, things that land, one bomb. All worked out here, nothing is played back.
export function make() {
  const A = new (window.AudioContext || window.webkitAudioContext)(),
    out = A.createGain(),
    wet = A.createGain(),
    hall = A.createConvolver(),
    R = A.sampleRate,
    L = (R * 2.6) | 0,
    b = A.createBuffer(2, L, R);
  for (let c = 0; c < 2; c++) {
    const d = b.getChannelData(c);
    let s = 0;
    for (let i = 0; i < L; i++) {
      const t = i / R;
      s += (Math.random() * 2 - 1 - s) * (0.55 * Math.exp(-t * 0.9) + 0.05);
      d[i] = s * Math.exp(-t * 2.3);
    }
  }
  hall.buffer = b;
  out.gain.value = 0;
  wet.gain.value = 0.55;
  out.connect(A.destination);
  out.connect(hall);
  hall.connect(wet);
  wet.connect(A.destination);
  const nb = A.createBuffer(1, R, R),
    nd = nb.getChannelData(0);
  for (let i = 0; i < R; i++) nd[i] = Math.random() * 2 - 1;
  let busy = 0,
    winch = null;
  const env = (g, v, a, d) => {
      const t = A.currentTime;
      g.gain.setValueAtTime(0, t);
      g.gain.linearRampToValueAtTime(v, t + a);
      g.gain.exponentialRampToValueAtTime(1e-4, t + a + d);
    },
    tone = (f, v, d, type = 'sine', to = f) => {
      const o = A.createOscillator(),
        g = A.createGain();
      o.type = type;
      o.frequency.value = f;
      if (to !== f) o.frequency.exponentialRampToValueAtTime(to, A.currentTime + d);
      env(g, v, 0.003, d);
      o.connect(g).connect(out);
      o.start();
      o.stop(A.currentTime + d + 0.1);
    },
    hiss = (f, q, v, d, type = 'bandpass') => {
      const s = A.createBufferSource(),
        k = A.createBiquadFilter(),
        g = A.createGain();
      s.buffer = nb;
      s.loop = true;
      k.type = type;
      k.frequency.value = f;
      k.Q.value = q;
      env(g, v, 0.004, d);
      s.connect(k).connect(g).connect(out);
      s.start(0, Math.random());
      s.stop(A.currentTime + d + 0.1);
    };
  return {
    on(q) {
      A.resume();
      out.gain.setTargetAtTime(q ? 0.5 : 0, A.currentTime, 0.08);
    },
    tick(r) {
      const n = performance.now();
      if (n - busy < 45) return;
      busy = n;
      const f = [523, 587, 659, 784, 880, 1047, 1175][Math.min(6, (0.9 / r) | 0)];
      tone(f * 2, 0.035, 0.7, 'triangle');
      tone(f * 5.4, 0.008, 0.25);
    },
    thud(r, v) {
      const n = performance.now();
      if (n - busy < 22) return;
      busy = n;
      const k = Math.min(1, v / 8);
      tone(170 / (r + 0.35), 0.22 * k, 0.16, 'sine', 60 / (r + 0.3));
      hiss(900 / (r + 0.25), 2.5, 0.2 * k, 0.07);
      if (r < 0.3) tone(1400 + Math.random() * 1600, 0.035 * k, 0.22, 'triangle');
    },
    click(j) {
      const k = 1 + ((j * 7) % 5) * 0.11;
      hiss(2900 * k, 5, 0.13, 0.03);
      tone(720 * k, 0.05, 0.05, 'triangle');
      tone(190, 0.06, 0.05);
    },
    lock() {
      [392, 587.3, 783.99, 1174.7].forEach((f, i) =>
        setTimeout(() => tone(f, 0.055, 1.8 - i * 0.2, 'triangle'), i * 45),
      );
      tone(98, 0.16, 0.5);
    },
    wind(v) {
      if (!v && !winch) return;
      if (!winch) {
        const s = A.createBufferSource(),
          k = A.createBiquadFilter(),
          g = A.createGain(),
          q = A.createOscillator(),
          m = A.createGain();
        s.buffer = nb;
        s.loop = true;
        k.type = 'bandpass';
        k.frequency.value = 640;
        k.Q.value = 3;
        g.gain.value = 0;
        q.type = 'sawtooth';
        q.frequency.value = 23;
        m.gain.value = 0.5;
        const am = A.createGain();
        am.gain.value = 0.6;
        q.connect(m).connect(am.gain);
        s.connect(k).connect(am).connect(g).connect(out);
        s.start();
        q.start();
        winch = { g, k, q };
      }
      const t = A.currentTime;
      winch.g.gain.setTargetAtTime(v * 0.16, t, 0.12);
      winch.k.frequency.setTargetAtTime(480 + v * 620, t, 0.15);
      winch.q.frequency.setTargetAtTime(9 + v * 26, t, 0.15);
    },
    snip() {
      hiss(5200, 3, 0.16, 0.035);
      setTimeout(() => hiss(3600, 3, 0.18, 0.04), 60);
    },
    fuse(s) {
      hiss(6500, 0.8, 0.14, s);
    },
    boom() {
      tone(95, 0.9, 1.6, 'sine', 24);
      hiss(240, 0.6, 0.9, 1.5, 'lowpass');
      hiss(1800, 0.7, 0.3, 0.5);
    },
  };
}
