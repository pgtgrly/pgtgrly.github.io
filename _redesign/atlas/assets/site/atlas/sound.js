/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// Wind over the sheet, rain when it rains, and stone moving. Everything is made from noise.
export function sound() {
  const c = new AudioContext(),
    out = c.createGain();
  out.gain.value = 0;
  out.connect(c.destination);
  out.gain.linearRampToValueAtTime(0.5, c.currentTime + 1.2);
  const n = c.sampleRate * 3,
    b = c.createBuffer(1, n, c.sampleRate),
    d = b.getChannelData(0);
  for (let i = 0; i < n; i++) d[i] = Math.random() * 2 - 1;
  const bed = (type, f, q, g) => {
    const s = c.createBufferSource(),
      l = c.createBiquadFilter(),
      a = c.createGain();
    s.buffer = b;
    s.loop = true;
    l.type = type;
    l.frequency.value = f;
    l.Q.value = q;
    a.gain.value = g;
    s.connect(l).connect(a).connect(out);
    s.start(0, Math.random() * 3);
    return { l, a };
  };
  const wind = bed('bandpass', 340, 1.1, 0.05),
    rain = bed('highpass', 2600, 0.4, 0),
    stone = bed('lowpass', 75, 1.2, 0);
  let t = 0;
  const hit = (f, to, len, g, type = 'sine') => {
    const o = c.createOscillator(),
      a = c.createGain(),
      t = c.currentTime;
    o.type = type;
    o.frequency.setValueAtTime(f, t);
    o.frequency.exponentialRampToValueAtTime(to, t + len);
    a.gain.setValueAtTime(g, t);
    a.gain.exponentialRampToValueAtTime(0.0008, t + len);
    o.connect(a).connect(out);
    o.start(t);
    o.stop(t + len);
  };
  return {
    tick(dt, s) {
      t += dt;
      wind.l.frequency.value = 330 + 130 * Math.sin(t * 0.31) + 60 * Math.sin(t * 0.83);
      rain.a.gain.setTargetAtTime(s.rain * 0.12, c.currentTime, 0.3);
      stone.a.gain.setTargetAtTime(s.rising ? 0.9 : 0, c.currentTime, 0.15);
    },
    drop: () => hit(900, 1700, 0.09, 0.07),
    boom() {
      hit(120, 28, 1.6, 0.9);
      hit(60, 24, 2.2, 0.7, 'triangle');
    },
    flap: () => hit(240, 160, 0.08, 0.1, 'triangle'),
    off() {
      out.gain.linearRampToValueAtTime(0, c.currentTime + 0.3);
      setTimeout(() => c.close(), 500);
    },
  };
}
