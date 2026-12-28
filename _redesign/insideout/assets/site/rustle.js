/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// Cloth by ear. Satin whispers, foil crackles, rubber squeaks, velvet is nearly silent. Nothing plays until the button is pressed.
import { output } from './sound/page.js';
export function rustle(button) {
  let ac,
    out,
    buf,
    on = false,
    bed = {},
    next = 0;
  const N = () => {
    const s = ac.createBufferSource();
    s.buffer = buf;
    s.loop = true;
    return s;
  };
  const start = () => {
    ac = output();
    out = ac.createGain();
    out.gain.value = 0.6;
    const c = ac.createDynamicsCompressor();
    out.connect(c).connect(ac.destination);
    buf = ac.createBuffer(1, ac.sampleRate * 3, ac.sampleRate);
    const b = buf.getChannelData(0);
    let l = 0;
    for (let i = 0; i < b.length; i++) {
      const w = Math.random() * 2 - 1;
      l = l * 0.6 + w * 0.4;
      b[i] = l * (0.5 + 0.5 * Math.sin(i * 0.0007) * Math.sin(i * 0.00031));
    }
    for (const [k, type, f, q] of [
      ['soft', 'bandpass', 1500, 0.5],
      ['crisp', 'highpass', 4200, 0.5],
      ['low', 'lowpass', 240, 0.7],
    ]) {
      const s = N(),
        a = ac.createBiquadFilter(),
        g = ac.createGain();
      a.type = type;
      a.frequency.value = f;
      a.Q.value = q;
      g.gain.value = 0;
      s.connect(a).connect(g).connect(out);
      s.start(0, Math.random() * 2);
      bed[k] = [g.gain, a.frequency];
    }
  };
  button?.addEventListener('click', () => {
    on = !on;
    button.setAttribute('aria-pressed', on);
    button.textContent = on ? 'Sound off' : 'Sound on';
    if (on && !ac) start();
    on ? ac.resume() : ac?.suspend();
  });
  const hit = (f, q, len, g, type = 'bandpass', d = 0) => {
    const s = N(),
      b = ac.createBiquadFilter(),
      a = ac.createGain(),
      t = ac.currentTime + d;
    b.type = type;
    b.frequency.value = f;
    b.Q.value = q;
    a.gain.setValueAtTime(g, t);
    a.gain.exponentialRampToValueAtTime(0.0005, t + len);
    s.connect(b).connect(a).connect(out);
    s.start(t, Math.random() * 2);
    s.stop(t + len + 0.02);
  };
  const tone = (f0, f1, len, g, type = 'sine', d = 0) => {
    const o = ac.createOscillator(),
      a = ac.createGain(),
      t = ac.currentTime + d;
    o.type = type;
    o.frequency.setValueAtTime(f0, t);
    o.frequency.exponentialRampToValueAtTime(f1, t + len);
    a.gain.setValueAtTime(0.0005, t);
    a.gain.linearRampToValueAtTime(g, t + Math.min(0.02, len * 0.2));
    a.gain.exponentialRampToValueAtTime(0.0005, t + len);
    o.connect(a).connect(out);
    o.start(t);
    o.stop(t + len + 0.02);
  };
  const VOICE = [
    [0.5, 0.12, 0.1, 1500],
    [0.12, 0.6, 0.1, 3000],
    [0.1, 0.02, 0.6, 700],
    [0.22, 0, 0.25, 700],
    [0.5, 0.1, 0.1, 1100],
    [0.3, 0.25, 0, 2400],
    [0.4, 0.1, 0.2, 1000],
  ];
  return {
    step(speed, kind) {
      if (!on) return;
      const t = ac.currentTime,
        v = Math.min(1, speed),
        k = VOICE[kind];
      ['soft', 'crisp', 'low'].forEach((n, i) => {
        bed[n][0].setTargetAtTime(v * k[i], t, 0.08);
      });
      bed.soft[1].setTargetAtTime(k[3] * (0.7 + 0.6 * v), t, 0.1);
      if (v > 0.1 && t > next) {
        next = t + 0.03 + Math.random() * 0.16;
        if (kind === 1) hit(3000 + Math.random() * 5000, 3, 0.03, 0.25 * v);
        else if (kind === 2 && Math.random() < 0.3)
          tone(420 + Math.random() * 300, 700 + Math.random() * 500, 0.09, 0.05 * v, 'triangle');
      }
    },
    poke(kind) {
      if (!on) return;
      kind === 1
        ? hit(5200, 2, 0.05, 0.25)
        : kind === 2
          ? tone(180, 90, 0.14, 0.2)
          : hit(900, 0.8, 0.12, 0.25, 'lowpass');
    },
    stitch() {
      if (on) hit(2600, 6, 0.03, 0.12);
    },
    fuse() {
      if (on)
        for (let i = 0; i < 12; i++) hit(4200 + i * 240, 1.4, 0.13, 0.1 + 0.008 * i, 'bandpass', i * 0.1);
    },
    bang() {
      if (!on) return;
      hit(340, 0.5, 1.5, 1.2, 'lowpass');
      tone(120, 32, 1.1, 0.7);
      hit(2400, 0.8, 0.25, 0.35);
    },
  };
}
