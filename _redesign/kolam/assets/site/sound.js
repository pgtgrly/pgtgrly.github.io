// Made as it plays: crickets, then birds; flour, flame, fuse, water. Silent until somebody asks for it.
export default function sound(w) {
  let c = null,
    out,
    noise,
    on = false,
    night,
    chirp = 0,
    bird = 0;
  const button = document.querySelector('[data-sound]');
  const start = () => {
    c = new (window.AudioContext || window.webkitAudioContext)();
    out = c.createGain();
    out.gain.value = 0;
    const lim = c.createDynamicsCompressor();
    out.connect(lim).connect(c.destination);
    noise = c.createBuffer(1, c.sampleRate * 2, c.sampleRate);
    const d = noise.getChannelData(0);
    for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
    night = c.createGain();
    night.gain.value = 0;
    const s = c.createBufferSource();
    s.buffer = noise;
    s.loop = true;
    const f = c.createBiquadFilter();
    f.type = 'bandpass';
    f.frequency.value = 4700;
    f.Q.value = 9;
    s.connect(f).connect(night).connect(out);
    s.start();
  };
  const hiss = (len, f0, f1, vol, q = 1, type = 'bandpass', wait = 0) => {
    if (!on) return;
    const t = c.currentTime + wait,
      s = c.createBufferSource();
    s.buffer = noise;
    const f = c.createBiquadFilter(),
      g = c.createGain();
    f.type = type;
    f.Q.value = q;
    f.frequency.setValueAtTime(f0, t);
    f.frequency.exponentialRampToValueAtTime(f1, t + len);
    g.gain.setValueAtTime(0, t);
    g.gain.linearRampToValueAtTime(vol, t + Math.min(0.02, len * 0.2));
    g.gain.exponentialRampToValueAtTime(0.0008, t + len);
    s.connect(f).connect(g).connect(out);
    s.start(t, Math.random());
    s.stop(t + len + 0.02);
  };
  const tone = (f0, f1, len, vol, type = 'sine', wait = 0) => {
    if (!on) return;
    const t = c.currentTime + wait,
      o = c.createOscillator(),
      g = c.createGain();
    o.type = type;
    o.frequency.setValueAtTime(f0, t);
    o.frequency.exponentialRampToValueAtTime(f1, t + len);
    g.gain.setValueAtTime(0, t);
    g.gain.linearRampToValueAtTime(vol, t + 0.006);
    g.gain.exponentialRampToValueAtTime(0.0006, t + len);
    o.connect(g).connect(out);
    o.start(t);
    o.stop(t + len + 0.02);
  };
  let last = 0;
  const api = {
    pour(l) {
      if (!on || c.currentTime - last < 0.05) return;
      last = c.currentTime;
      hiss(0.12, 5200, 3600, Math.min(0.1, 0.03 + l * 1.4), 0.7);
    },
    light() {
      hiss(0.35, 900, 300, 0.1, 0.6);
      hiss(0.05, 3000, 2000, 0.1, 1, 'highpass');
    },
    fuse(s) {
      hiss(s, 6000, 7600, 0.16, 0.8);
      for (let i = 0; i < 26; i++)
        hiss(0.03, 4000, 2500, 0.14 * Math.random(), 2, 'bandpass', Math.random() * s);
    },
    bang() {
      hiss(0.05, 5000, 2000, 0.9, 0.5, 'highpass');
      hiss(1.4, 1600, 60, 1.1, 0.4, 'lowpass');
      tone(130, 34, 0.7, 0.9);
      for (let i = 0; i < 22; i++) hiss(0.05, 5200, 3600, 0.1, 2, 'bandpass', 0.25 + Math.random() * 1.1);
    },
    splash(big) {
      hiss(big ? 3.2 : 0.7, 1500, 500, big ? 0.4 : 0.3, 0.5);
      hiss(big ? 1.4 : 0.4, 4200, 1400, 0.2, 0.6, 'bandpass', 0.06);
    },
    chime(wait = 0) {
      [659, 784, 988, 1175, 1319].forEach((f, i) => {
        tone(f, f, 0.9, 0.12, 'sine', wait + i * 0.5);
        tone(f * 2.76, f * 2.76, 0.4, 0.03, 'sine', wait + i * 0.5);
      });
    },
    bell() {
      for (const t of [0, 0.16, 0.5, 0.66]) {
        tone(2350, 2340, 0.4, 0.12, 'sine', t);
        tone(3720, 3700, 0.3, 0.06, 'sine', t);
      }
    },
    peck() {
      hiss(0.02, 3800, 2600, 0.05, 3);
    },
    wings() {
      for (let i = 0; i < 7; i++) hiss(0.03, 1400, 900, 0.1, 1, 'bandpass', i * 0.034);
    },
  };
  w.every.push((dt) => {
    if (!on) return;
    const dark = 1 - w.ease(0.35, 0.62, w.u),
      t = w.time.value;
    night.gain.value =
      dark * 0.05 * (0.5 + 0.5 * Math.sign(Math.sin(t * 34)) * (Math.sin(t * 1.9) > -0.2 ? 1 : 0));
    bird -= dt;
    if (bird < 0 && w.u > 0.55) {
      bird = 0.25 + Math.random() * (w.peeps ? 0.9 : 2.6);
      const f = 3400 + Math.random() * 1500,
        n = 1 + ((Math.random() * 3) | 0);
      for (let i = 0; i < n; i++)
        tone(f, f * (Math.random() < 0.5 ? 0.72 : 1.25), 0.07, 0.05, 'sine', i * 0.1);
    }
  });
  document.addEventListener('visibilitychange', () => {
    if (c) document.hidden ? c.suspend() : on && c.resume();
  });
  button?.addEventListener('click', () => {
    if (!c) start();
    on = !on;
    if (on) c.resume();
    out.gain.setTargetAtTime(on ? 0.8 : 0, c.currentTime, 0.05);
    button.textContent = on ? 'Sound on' : 'Sound off';
    button.setAttribute('aria-pressed', on);
  });
  return api;
}
