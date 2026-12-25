// The noises: bricks clicking, rattling and falling. Nothing plays until the button is pressed.
export function noises(button) {
  let ac,
    out,
    on = false,
    noise;
  const last = {};
  const start = () => {
    ac = new AudioContext();
    out = ac.createGain();
    out.gain.value = 0.55;
    const c = ac.createDynamicsCompressor();
    out.connect(c).connect(ac.destination);
    noise = ac.createBuffer(1, ac.sampleRate * 2, ac.sampleRate);
    const d = noise.getChannelData(0);
    for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
  };
  button?.addEventListener('click', () => {
    on = !on;
    button.setAttribute('aria-pressed', on);
    button.textContent = on ? 'Sound on' : 'Sound off';
    if (on && !ac) start();
    on ? ac.resume() : ac?.suspend();
    if (on) S.click(1);
  });
  const hiss = (t, len, f, q, g, to = f, type = 'bandpass') => {
    if (!on) return;
    const s = ac.createBufferSource(),
      b = ac.createBiquadFilter(),
      a = ac.createGain(),
      T = ac.currentTime + t;
    s.buffer = noise;
    b.type = type;
    b.Q.value = q;
    b.frequency.setValueAtTime(f, T);
    b.frequency.exponentialRampToValueAtTime(to, T + len);
    a.gain.setValueAtTime(g, T);
    a.gain.exponentialRampToValueAtTime(0.0004, T + len);
    s.connect(b).connect(a).connect(out);
    s.start(T, Math.random());
    s.stop(T + len + 0.03);
  };
  const tone = (t, len, f, to, g, type = 'sine') => {
    if (!on) return;
    const o = ac.createOscillator(),
      a = ac.createGain(),
      T = ac.currentTime + t;
    o.type = type;
    o.frequency.setValueAtTime(f, T);
    o.frequency.exponentialRampToValueAtTime(to, T + len);
    a.gain.setValueAtTime(g, T);
    a.gain.exponentialRampToValueAtTime(0.0004, T + len);
    o.connect(a).connect(out);
    o.start(T);
    o.stop(T + len + 0.03);
  };
  const often = (k, gap) => {
    const n = performance.now();
    if (n - (last[k] || 0) < gap) return false;
    last[k] = n;
    return true;
  };
  const S = {
    click(v = 1, t = 0) {
      const p = 0.85 + Math.random() * 0.35;
      hiss(t, 0.012, 5200 * p, 0.8, 0.9 * v);
      hiss(t + 0.006, 0.03, 2300 * p, 7, 1.1 * v);
      tone(t + 0.004, 0.045, 760 * p, 420 * p, 0.22 * v, 'triangle');
    },
    clicks(n) {
      if (!often('c', 24)) return;
      for (let i = 0; i < Math.min(4, 1 + n / 14); i++)
        S.click(0.12 + Math.min(0.16, n / 200), Math.random() * 0.045);
    },
    rattle(n) {
      if (!often('r', 26)) return;
      for (let i = 0; i < Math.min(5, 1 + n / 10); i++) {
        const p = 0.7 + Math.random() * 0.8;
        hiss(Math.random() * 0.04, 0.035, 1900 * p, 3, 0.22);
        tone(Math.random() * 0.04, 0.04, 520 * p, 300 * p, 0.07, 'triangle');
      }
    },
    pull() {
      hiss(0, 0.02, 3000, 2, 0.5);
      tone(0, 0.05, 380, 640, 0.14, 'triangle');
    },
    key() {
      S.click(0.5);
      hiss(0.02, 0.05, 900, 2, 0.4);
    },
    ding() {
      tone(0, 1.1, 2093, 2080, 0.16);
      tone(0, 0.7, 4186, 4170, 0.05);
    },
    squeak() {
      tone(0, 0.12, 700, 1250, 0.1, 'triangle');
    },
    creak() {
      tone(0, 0.6, 90, 150, 0.12, 'sawtooth');
      hiss(0, 0.6, 500, 6, 0.3, 1400);
    },
    fuse() {
      hiss(0, 1.15, 5200, 1.2, 0.3, 8200);
    },
    bang() {
      tone(0, 0.9, 120, 32, 1.1);
      hiss(0, 0.7, 900, 0.5, 1.3, 120, 'lowpass');
    },
    clap() {
      for (let i = 0; i < 34; i++) hiss(Math.random() * 1.3, 0.02, 1400 + Math.random() * 1600, 2, 0.22);
    },
    launch() {
      for (let i = 0; i < 3; i++) tone(i * 0.9, 0.12, 660, 660, 0.14);
      tone(2.7, 0.5, 990, 990, 0.14);
      hiss(1.8, 5.4, 160, 0.5, 1.1, 420, 'lowpass');
    },
  };
  return S;
}
