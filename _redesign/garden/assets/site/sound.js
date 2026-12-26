/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// Sand, wood, a bell in the wind. Made on the spot, and only once somebody asks for it.
export function sounds() {
  let ac = null,
    out = null,
    on = false,
    rub = null,
    brook = null;
  const noise = (d, soft) => {
    const n = Math.ceil(ac.sampleRate * d),
      b = ac.createBuffer(1, n, ac.sampleRate),
      c = b.getChannelData(0);
    let k = 0;
    for (let i = 0; i < n; i++) {
      const w = Math.random() * 2 - 1;
      k = k * 0.94 + w * 0.06;
      c[i] = soft ? k * 3.4 : w;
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
  const bell = (f, g, t = ac.currentTime) => {
    for (const [m, v, d] of [
      [1, 1, 2.8],
      [2.76, 0.45, 1.5],
      [5.4, 0.2, 0.7],
    ]) {
      const o = ac.createOscillator(),
        a = ac.createGain();
      o.frequency.value = f * m;
      a.gain.setValueAtTime(0, t);
      a.gain.linearRampToValueAtTime(g * v, t + 0.006);
      a.gain.exponentialRampToValueAtTime(0.0001, t + d);
      o.connect(a).connect(out);
      o.start(t);
      o.stop(t + d + 0.1);
    }
  };
  const go = () => {
    if (ac) return;
    ac = new (window.AudioContext || window.webkitAudioContext)();
    out = ac.createGain();
    out.gain.value = 0.55;
    out.connect(ac.destination);
    const [, w] = play(noise(6, true), 0, 0.1, 620, 0.5, 'lowpass', true);
    rub = play(noise(3), 0, 0, 3600, 0.7, 'bandpass', true);
    brook = play(noise(5), 0, 0, 1150, 1.1, 'bandpass', true);
    const wind = () => {
      if (on && !document.hidden) {
        w.gain.linearRampToValueAtTime(0.05 + Math.random() * 0.14, ac.currentTime + 2.5);
        if (Math.random() < 0.55) {
          const k = (1 + Math.random() * 3) | 0;
          for (let i = 0; i < k; i++)
            bell(
              [1320, 1568, 1760, 2093][(Math.random() * 4) | 0],
              0.035,
              ac.currentTime + i * (0.18 + Math.random() * 0.3),
            );
        }
      }
      setTimeout(wind, 3200 + Math.random() * 4200);
    };
    wind();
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
    rake: live((v) => {
      const g = Math.min(0.24, v * 0.05),
        t = ac.currentTime;
      rub[1].gain.setTargetAtTime(g, t, 0.04);
      rub[2].frequency.setTargetAtTime(2500 + v * 260, t, 0.06);
    }),
    brook: live((k) => {
      const t = ac.currentTime;
      brook[1].gain.setTargetAtTime(k * (0.045 + 0.02 * Math.sin(t * 5.3) * Math.sin(t * 1.7)), t, 0.12);
      brook[2].frequency.setTargetAtTime(1150 + 260 * Math.sin(t * 3.1), t, 0.1);
    }),
    pour: live(() => {
      const t = ac.currentTime,
        [, a] = play(noise(0.9), t, 0.16, 1500, 0.8);
      a.gain.exponentialRampToValueAtTime(0.002, t + 0.85);
    }),
    tok: live(() => {
      const t = ac.currentTime;
      play(noise(0.03), t, 1.0, 640, 6);
      for (const [f, g, d] of [
        [415, 0.3, 0.1],
        [1010, 0.08, 0.05],
      ]) {
        const o = ac.createOscillator(),
          a = ac.createGain();
        o.frequency.setValueAtTime(f * 1.06, t);
        o.frequency.exponentialRampToValueAtTime(f, t + 0.03);
        a.gain.setValueAtTime(g, t);
        a.gain.exponentialRampToValueAtTime(0.0008, t + d * 2.2);
        o.connect(a).connect(out);
        o.start(t);
        o.stop(t + d * 2.4);
      }
    }),
    knock: live(() => {
      play(noise(0.05), ac.currentTime, 0.9, 900, 5);
      play(noise(0.05), ac.currentTime + 0.16, 0.6, 820, 5);
    }),
    plop: live(() => {
      const t = ac.currentTime,
        o = ac.createOscillator(),
        a = ac.createGain();
      o.frequency.setValueAtTime(240, t);
      o.frequency.exponentialRampToValueAtTime(520, t + 0.07);
      a.gain.setValueAtTime(0.09, t);
      a.gain.exponentialRampToValueAtTime(0.001, t + 0.12);
      o.connect(a).connect(out);
      o.start(t);
      o.stop(t + 0.14);
    }),
    wing: live(() => {
      for (let i = 0; i < 9; i++) play(noise(0.13, true), ac.currentTime + i * 0.29, 0.9, 700, 0.8);
    }),
    click: live(() => {
      play(noise(0.03), ac.currentTime, 0.7, 1700, 4);
      bell(1046, 0.05);
    }),
    bang: live(() => {
      const t = ac.currentTime,
        [, a] = play(noise(2, true), t, 2.6, 240, 0.5, 'lowpass');
      a.gain.exponentialRampToValueAtTime(0.001, t + 1.9);
      play(noise(0.2), t, 0.5, 2600, 0.8);
      for (let i = 0; i < 26; i++)
        play(noise(0.02), t + 0.5 + Math.random() * 1.6, 0.12, 3000 + Math.random() * 3000, 3);
    }),
    bell: live(() => bell(660, 0.16)),
  };
}
