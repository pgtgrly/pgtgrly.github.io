// Glass in oil: short, dull chimes, and one bang. All of it is worked out here.
let ac = null,
  out = null,
  last = 0;
export const sound = { on: false };
export function start() {
  if (!ac) {
    ac = new (window.AudioContext || window.webkitAudioContext)();
    out = ac.createGain();
    const c = ac.createDynamicsCompressor();
    out.connect(c);
    c.connect(ac.destination);
  }
  ac.resume();
  sound.on = true;
  out.gain.setTargetAtTime(0.7, ac.currentTime, 0.02);
}
export function stop() {
  sound.on = false;
  if (ac) out.gain.setTargetAtTime(0, ac.currentTime, 0.04);
}
export function chime(v = 0.3, f = 0) {
  if (!sound.on) return;
  const t = ac.currentTime;
  if (t - last < 0.045) return;
  last = t;
  const b = f || [1318, 1568, 1760, 2093, 2349, 2637, 3136][(Math.random() * 7) | 0];
  for (const [m, g, d] of [
    [1, 1, 0.5],
    [2.76, 0.5, 0.22],
    [5.4, 0.25, 0.1],
  ]) {
    const o = ac.createOscillator(),
      a = ac.createGain();
    o.frequency.value = b * m * (1 + Math.random() * 0.004);
    a.gain.setValueAtTime(0, t);
    a.gain.linearRampToValueAtTime(0.09 * v * g, t + 0.003);
    a.gain.exponentialRampToValueAtTime(0.0001, t + d);
    o.connect(a);
    a.connect(out);
    o.start(t);
    o.stop(t + d + 0.05);
  }
}
export function bang() {
  if (!sound.on) return;
  const t = ac.currentTime,
    n = ac.createBuffer(1, ac.sampleRate, ac.sampleRate),
    d = n.getChannelData(0);
  let p = 0;
  for (let i = 0; i < d.length; i++) {
    p += (Math.random() * 2 - 1 - p) * 0.12;
    d[i] = p * Math.exp((-i / ac.sampleRate) * 7) * 4;
  }
  const s = ac.createBufferSource();
  s.buffer = n;
  s.connect(out);
  s.start();
  const o = ac.createOscillator(),
    a = ac.createGain();
  o.frequency.setValueAtTime(120, t);
  o.frequency.exponentialRampToValueAtTime(32, t + 0.5);
  a.gain.setValueAtTime(0.9, t);
  a.gain.exponentialRampToValueAtTime(0.001, t + 0.7);
  o.connect(a);
  a.connect(out);
  o.start();
  o.stop(t + 0.8);
  for (let i = 0; i < 14; i++)
    setTimeout(
      () => {
        last = 0;
        chime(0.7, 1800 + Math.random() * 4200);
      },
      90 + i * 55,
    );
}
