// The clock's sounds, made on the spot. Nothing plays until somebody asks for it.
export function sounds() {
  let ac = null,
    out = null,
    on = false;
  const go = () => {
    if (ac) return;
    ac = new (window.AudioContext || window.webkitAudioContext)();
    out = ac.createDynamicsCompressor();
    const g = ac.createGain();
    g.gain.value = 0.5;
    out.connect(g).connect(ac.destination);
  };
  const tone = (f, t, g, d, type = 'sine') => {
    const o = ac.createOscillator(),
      a = ac.createGain();
    o.type = type;
    o.frequency.value = f;
    a.gain.setValueAtTime(0, t);
    a.gain.linearRampToValueAtTime(g, t + 0.003);
    a.gain.exponentialRampToValueAtTime(1e-4, t + d);
    o.connect(a).connect(out);
    o.start(t);
    o.stop(t + d + 0.05);
  };
  const noise = (t, d, g, f, q = 1, type = 'bandpass') => {
    const n = Math.ceil(ac.sampleRate * d),
      b = ac.createBuffer(1, n, ac.sampleRate),
      c = b.getChannelData(0);
    for (let i = 0; i < n; i++) c[i] = (Math.random() * 2 - 1) * (1 - i / n) ** 2;
    const s = ac.createBufferSource(),
      a = ac.createGain(),
      k = ac.createBiquadFilter();
    s.buffer = b;
    k.type = type;
    k.frequency.value = f;
    k.Q.value = q;
    a.gain.value = g;
    s.connect(k).connect(a).connect(out);
    s.start(t);
  };
  const if_ =
    (f) =>
    (...a) => {
      if (on && ac?.state === 'running' && !document.hidden) f(...a);
    };
  let odd = 0,
    busy = 0;
  return {
    toggle() {
      go();
      on = !on;
      on ? ac.resume() : ac.suspend();
      return on;
    },
    tick: if_((loud = 0) => {
      odd ^= 1;
      noise(ac.currentTime, 0.025, loud ? 0.5 : 0.16, odd ? 3100 : 2500, 4);
    }),
    tap: if_(() => {
      noise(ac.currentTime, 0.05, 0.35, 2600, 3);
      tone(1870, ac.currentTime, 0.06, 0.16);
    }),
    latch: if_(() => {
      noise(ac.currentTime, 0.05, 0.3, 900, 2);
      noise(ac.currentTime + 0.07, 0.04, 0.22, 1500, 2);
    }),
    bell: if_(() => {
      const t = ac.currentTime;
      for (const [k, g, d] of [
        [0.5, 0.16, 4.5],
        [1, 0.3, 3.6],
        [1.19, 0.13, 2.6],
        [1.5, 0.1, 2],
        [2, 0.16, 1.7],
        [2.74, 0.08, 1],
        [3.76, 0.05, 0.6],
      ])
        tone(392 * k, t, g, d);
      noise(t, 0.03, 0.3, 2400, 1);
    }),
    bang: if_(() => {
      const t = ac.currentTime;
      noise(t, 1.2, 1.4, 300, 0.6, 'lowpass');
      noise(t, 0.2, 0.7, 1800, 0.7);
      tone(55, t, 0.8, 0.6);
      for (let i = 0; i < 6; i++)
        tone(700 + Math.random() * 2400, t + 0.15 + Math.random() * 0.7, 0.05, 0.3, 'triangle');
    }),
    tune: if_(() => {
      const t = ac.currentTime + 0.1;
      if (t < busy) return;
      const n = [0, 4, 7, 12, 11, 7, 9, 5, 4, 7, 12, 16, 14, 11, 12];
      busy = t + n.length * 0.24 + 1;
      n.forEach((k, i) => {
        const f = 523.25 * 2 ** (k / 12);
        tone(f, t + i * 0.24, 0.16, 1.4);
        tone(f * 4.1, t + i * 0.24, 0.03, 0.3);
      });
    }),
  };
}
