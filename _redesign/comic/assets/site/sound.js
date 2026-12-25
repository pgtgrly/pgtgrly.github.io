// Noises, only after the Sound button. All made here.
let c,
  out,
  on = false,
  nz;
const env = (g, a, d, v = 1, t = c.currentTime) => {
    g.gain.setValueAtTime(0.0001, t);
    g.gain.linearRampToValueAtTime(v, t + a);
    g.gain.exponentialRampToValueAtTime(0.0001, t + a + d);
  },
  noise = (f, q, a, d, v, t = c.currentTime, type = 'bandpass', to = f) => {
    const s = c.createBufferSource(),
      b = c.createBiquadFilter(),
      g = c.createGain();
    s.buffer = nz;
    s.loop = true;
    b.type = type;
    b.frequency.setValueAtTime(f, t);
    b.frequency.exponentialRampToValueAtTime(to, t + a + d);
    b.Q.value = q;
    env(g, a, d, v, t);
    s.connect(b).connect(g).connect(out);
    s.start(t, Math.random());
    s.stop(t + a + d + 0.05);
  },
  tone = (f, to, a, d, v, type = 'sine', t = c.currentTime) => {
    const o = c.createOscillator(),
      g = c.createGain();
    o.type = type;
    o.frequency.setValueAtTime(f, t);
    o.frequency.exponentialRampToValueAtTime(to, t + a + d);
    env(g, a, d, v, t);
    o.connect(g).connect(out);
    o.start(t);
    o.stop(t + a + d + 0.05);
  };
const N = {
  clang() {
    for (const f of [523, 1370, 2210, 3180]) tone(f, f * 0.99, 0.002, 0.7, 0.09, 'triangle');
    noise(3000, 1, 0.001, 0.06, 0.4);
  },
  ting() {
    tone(2637, 2630, 0.002, 0.9, 0.12);
    tone(5274, 5270, 0.002, 0.4, 0.05);
  },
  fuse() {
    noise(5200, 0.8, 0.02, 0.9, 0.16);
  },
  tap() {
    for (let i = 0; i < 6; i++) noise(900, 3, 0.002, 0.05, 0.4, c.currentTime + i * 0.13);
  },
  clap() {
    for (let i = 0; i < 46; i++)
      noise(1100 + Math.random() * 900, 1.6, 0.001, 0.05, 0.12, c.currentTime + Math.random() * 2.3);
  },
  pop() {
    tone(300, 900, 0.004, 0.09, 0.25);
  },
  paper() {
    for (let i = 0; i < 5; i++) noise(3800, 0.7, 0.03, 0.12, 0.14, c.currentTime + i * 0.09);
  },
  pff() {
    noise(1800, 0.8, 0.01, 0.3, 0.3, c.currentTime, 'bandpass', 300);
  },
  scratch() {
    for (let i = 0; i < 4; i++) noise(4200, 2, 0.02, 0.07, 0.035, c.currentTime + i * 0.1);
  },
  boom() {
    tone(120, 28, 0.004, 1.5, 0.9);
    noise(900, 0.4, 0.003, 1.4, 0.8, c.currentTime, 'lowpass', 60);
  },
};
export const play = (n) => {
  if (on && c?.state === 'running') N[n]?.();
};
export function toggle() {
  if (!c) {
    c = new (window.AudioContext || window.webkitAudioContext)();
    out = c.createDynamicsCompressor();
    const v = c.createGain();
    v.gain.value = 0.55;
    out.connect(v).connect(c.destination);
    nz = c.createBuffer(1, c.sampleRate * 2, c.sampleRate);
    const d = nz.getChannelData(0);
    for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
  }
  on = !on;
  if (on) c.resume().then(() => play('ting'));
  else c.suspend();
  return on;
}
