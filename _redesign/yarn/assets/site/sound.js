/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// Soft sounds, all made here: wool, wood, a purr. Nothing plays until the button is pressed.
export function sounds() {
  let ac = null,
    out = null,
    on = false,
    purrG = null;
  const go = () => {
      if (ac) return;
      ac = new (window.AudioContext || window.webkitAudioContext)();
      out = ac.createDynamicsCompressor();
      const g = ac.createGain();
      g.gain.value = 0.8;
      out.connect(g).connect(ac.destination);
    },
    buf = {},
    noise = (s, brown) => {
      const k = s + (brown ? 'b' : '');
      if (buf[k]) return buf[k];
      const b = ac.createBuffer(1, ac.sampleRate * s, ac.sampleRate),
        d = b.getChannelData(0);
      let l = 0;
      for (let i = 0; i < d.length; i++) {
        const w = Math.random() * 2 - 1;
        if (brown) {
          l = (l + 0.03 * w) / 1.03;
          d[i] = l * 3;
        } else d[i] = w;
      }
      return (buf[k] = b);
    };
  const hit = (s, vol, f, q, type = 'bandpass', when = 0) => {
      const t = ac.currentTime + when,
        b = ac.createBufferSource(),
        a = ac.createGain(),
        z = ac.createBiquadFilter();
      b.buffer = noise(s);
      z.type = type;
      z.frequency.value = f;
      z.Q.value = q;
      a.gain.setValueAtTime(vol, t);
      a.gain.exponentialRampToValueAtTime(0.0008, t + s);
      b.connect(z).connect(a).connect(out);
      b.start(t);
    },
    tone = (f, vol, len, to = f, type = 'sine', when = 0) => {
      const t = ac.currentTime + when,
        o = ac.createOscillator(),
        a = ac.createGain();
      o.type = type;
      o.frequency.setValueAtTime(f, t);
      o.frequency.exponentialRampToValueAtTime(to, t + len);
      a.gain.setValueAtTime(0.0001, t);
      a.gain.exponentialRampToValueAtTime(vol, t + 0.012);
      a.gain.exponentialRampToValueAtTime(0.0008, t + len);
      o.connect(a).connect(out);
      o.start(t);
      o.stop(t + len + 0.02);
    };
  const live =
    (f) =>
    (...a) => {
      if (on && ac?.state === 'running' && !document.hidden) f(...a);
    };
  let last = 0;
  return {
    toggle() {
      go();
      on = !on;
      on ? ac.resume() : ac.suspend();
      return on;
    },
    pop: live((v) => {
      if (ac.currentTime - last < 0.028) return;
      last = ac.currentTime;
      hit(0.045, 0.1 + v * 0.08, 500 + Math.random() * 500, 3);
      tone(190 + Math.random() * 120, 0.05, 0.05, 90);
    }),
    click: live(() => {
      hit(0.03, 0.28, 2100 + Math.random() * 500, 9);
      hit(0.05, 0.16, 900, 6, 'bandpass', 0.012);
    }),
    fizz: live(() => {
      hit(1.0, 0.1, 5200, 0.8, 'highpass');
    }),
    bang: live(() => {
      hit(0.5, 1.1, 170, 0.6, 'lowpass');
      tone(150, 0.5, 0.4, 42);
      for (let i = 0; i < 16; i++)
        hit(0.07, 0.13, 260 + Math.random() * 300, 2, 'bandpass', 0.15 + Math.random() * 1.2);
    }),
    boing: live(() => tone(210, 0.12, 0.28, 460, 'triangle')),
    baa: live(() => {
      const t = ac.currentTime,
        o = ac.createOscillator(),
        a = ac.createGain(),
        l = ac.createOscillator(),
        lg = ac.createGain(),
        z = ac.createBiquadFilter();
      o.type = 'sawtooth';
      o.frequency.value = 330 + Math.random() * 90;
      l.frequency.value = 11;
      lg.gain.value = 24;
      l.connect(lg).connect(o.frequency);
      z.type = 'bandpass';
      z.frequency.value = 1100;
      z.Q.value = 1.4;
      a.gain.setValueAtTime(0.0001, t);
      a.gain.linearRampToValueAtTime(0.12, t + 0.06);
      a.gain.linearRampToValueAtTime(0.0001, t + 0.62);
      o.connect(z).connect(a).connect(out);
      o.start(t);
      l.start(t);
      o.stop(t + 0.65);
      l.stop(t + 0.65);
    }),
    mew: live(() => {
      tone(720, 0.07, 0.2, 980, 'triangle');
      tone(960, 0.06, 0.28, 560, 'triangle', 0.18);
    }),
    talk: live((i) =>
      tone(
        [190, 260, 340][i % 3] * (1 + Math.random() * 0.3),
        0.06,
        0.11,
        [170, 230, 380][i % 3],
        'triangle',
      ),
    ),
    purr: live((v) => {
      if (!purrG) {
        const b = ac.createBufferSource(),
          l = ac.createOscillator(),
          lg = ac.createGain(),
          z = ac.createBiquadFilter();
        purrG = ac.createGain();
        purrG.gain.value = 0;
        b.buffer = noise(2, true);
        b.loop = true;
        l.frequency.value = 24;
        lg.gain.value = 0.5;
        const m = ac.createGain();
        m.gain.value = 0.5;
        l.connect(lg).connect(m.gain);
        z.type = 'lowpass';
        z.frequency.value = 260;
        b.connect(z).connect(m).connect(purrG).connect(out);
        b.start();
        l.start();
      }
      purrG.gain.setTargetAtTime(v, ac.currentTime, 0.3);
    }),
  };
}
