/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// Rain on glass, made on the spot. Nothing plays until somebody asks for it.
export function sounds() {
  let ac = null,
    out = null,
    on = false,
    last = 0;
  const hiss = (d, q = 1) => {
    const n = Math.ceil(ac.sampleRate * d),
      b = ac.createBuffer(1, n, ac.sampleRate),
      c = b.getChannelData(0);
    let k = 0;
    for (let i = 0; i < n; i++) {
      const w = Math.random() * 2 - 1;
      k = k * 0.92 + w * 0.08;
      c[i] = q ? w : k * 3;
    }
    return b;
  };
  const play = (buf, t, g, f, Q, type = 'bandpass', loop = false) => {
    const s = ac.createBufferSource(),
      a = ac.createGain(),
      k = ac.createBiquadFilter();
    s.buffer = buf;
    s.loop = loop;
    k.type = type;
    k.frequency.value = f;
    k.Q.value = Q;
    a.gain.value = g;
    s.connect(k).connect(a).connect(out);
    s.start(t);
    return [s, a, k];
  };
  const go = () => {
    if (ac) return;
    ac = new (window.AudioContext || window.webkitAudioContext)();
    out = ac.createGain();
    out.gain.value = 0.5;
    out.connect(ac.destination);
    play(hiss(4), 0, 0.05, 5200, 0.5, 'highpass', true);
    play(hiss(5, 0), 0, 0.5, 420, 0.4, 'lowpass', true);
    const tap = () => {
      if (on && !document.hidden)
        play(hiss(0.03), ac.currentTime, 0.05 + Math.random() * 0.16, 1400 + Math.random() * 3600, 6);
      setTimeout(tap, 40 + Math.random() * 190);
    };
    tap();
  };
  const live =
    (f) =>
    (...a) => {
      if (on && ac?.state === 'running' && !document.hidden) f(...a);
    };
  return {
    toggle() {
      go();
      on = !on;
      on ? ac.resume() : ac.suspend();
      return on;
    },
    squeak: live((l) => {
      const t = ac.currentTime;
      if (t - last < 0.07 || l < 0.004) return;
      last = t;
      const o = ac.createOscillator(),
        a = ac.createGain();
      o.type = 'triangle';
      o.frequency.setValueAtTime(900 + l * 9000 + Math.random() * 200, t);
      o.frequency.linearRampToValueAtTime(1200 + l * 14000, t + 0.06);
      a.gain.setValueAtTime(0, t);
      a.gain.linearRampToValueAtTime(0.025, t + 0.02);
      a.gain.linearRampToValueAtTime(0, t + 0.08);
      o.connect(a).connect(out);
      o.start(t);
      o.stop(t + 0.1);
    }),
    breath: live(() => {
      const [, a] = play(hiss(1.6), ac.currentTime, 0, 900, 0.6);
      a.gain.linearRampToValueAtTime(0.2, ac.currentTime + 0.4);
      a.gain.linearRampToValueAtTime(0, ac.currentTime + 1.5);
    }),
    siren: live(() => {
      const t = ac.currentTime,
        o = ac.createOscillator(),
        a = ac.createGain();
      o.frequency.value = 600;
      for (let i = 0; i < 12; i++) o.frequency.linearRampToValueAtTime(i % 2 ? 610 : 900, t + i * 0.9);
      a.gain.setValueAtTime(0, t);
      a.gain.linearRampToValueAtTime(0.02, t + 6);
      a.gain.linearRampToValueAtTime(0, t + 11);
      o.connect(a).connect(out);
      o.start(t);
      o.stop(t + 11.2);
    }),
    thunder: live((late) => {
      const t = ac.currentTime + late;
      for (const [g, f, d] of [
        [1.5, 130, 5],
        [0.5, 420, 2.2],
      ]) {
        const [, k] = play(hiss(d, 0), t, 0, f, 0.5, 'lowpass');
        k.gain.setValueAtTime(0, t);
        k.gain.linearRampToValueAtTime(g, t + 0.12);
        k.gain.linearRampToValueAtTime(g * 0.4, t + d * 0.3);
        k.gain.linearRampToValueAtTime(g * 0.6, t + d * 0.42);
        k.gain.linearRampToValueAtTime(0, t + d);
      }
    }),
    sash: live(() => {
      const t = ac.currentTime,
        [, a, k] = play(hiss(1.1, 0), t, 0, 300, 1.2);
      a.gain.linearRampToValueAtTime(1.6, t + 0.1);
      a.gain.linearRampToValueAtTime(0.9, t + 0.6);
      a.gain.linearRampToValueAtTime(0, t + 0.95);
      k.frequency.linearRampToValueAtTime(620, t + 0.9);
      play(hiss(0.05, 0), t + 0.92, 2.2, 210, 2);
    }),
    wings: live((n) => {
      const t = ac.currentTime;
      for (let i = 0; i < 9 * n; i++)
        play(
          hiss(0.03),
          t + (i * 0.042) / Math.sqrt(n) + Math.random() * 0.02,
          0.16 * (1 - i / 10 / n),
          900 + Math.random() * 500,
          1.4,
        );
    }),
    tap: live(() => play(hiss(0.012), ac.currentTime, 0.8, 2600, 5)),
    chirp: live((far = 0) => {
      const t = ac.currentTime,
        n = (1 + Math.random() * 3) | 0,
        f0 = 3100 + Math.random() * 1300;
      for (let i = 0; i < n; i++) {
        const o = ac.createOscillator(),
          a = ac.createGain(),
          s = t + i * (0.13 + Math.random() * 0.05);
        o.frequency.setValueAtTime(f0 * 0.86, s);
        o.frequency.exponentialRampToValueAtTime(f0 * 1.28, s + 0.022);
        o.frequency.exponentialRampToValueAtTime(f0 * 0.8, s + 0.085);
        a.gain.setValueAtTime(0, s);
        a.gain.linearRampToValueAtTime(far ? 0.012 : 0.035, s + 0.012);
        a.gain.exponentialRampToValueAtTime(0.0004, s + 0.095);
        o.connect(a).connect(out);
        o.start(s);
        o.stop(s + 0.1);
      }
    }),
    bang: live(() => {
      const t = ac.currentTime;
      const [, a] = play(hiss(1.8, 0), t, 2.4, 260, 0.5, 'lowpass');
      a.gain.exponentialRampToValueAtTime(0.001, t + 1.8);
      play(hiss(0.25), t, 0.5, 3200, 1);
      for (let i = 0; i < 5; i++)
        play(hiss(0.05), t + 0.2 + Math.random(), 0.35, 2500 + Math.random() * 3000, 3);
    }),
  };
}
