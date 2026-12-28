/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// The sound of the second, worked out once, then played back at whatever speed the page is scrolled, in either direction.
import { output } from '../sound/page.js';
import { HIT } from './second.js';
let ctx,
  out,
  fore,
  aft,
  last = 0;
const LEN = 1.6;
const bake = (rate) => {
  const n = (rate * LEN) | 0,
    d = new Float32Array(n);
  let seed = 7;
  const rnd = () => (seed = (seed * 16807) % 2147483647) / 1073741823.5 - 1;
  const add = (t, len, f) => {
    const a = Math.max(0, (t * rate) | 0),
      m = Math.min(n - a, (len * rate) | 0);
    for (let i = 0; i < m; i++) d[a + i] += f(i / rate, i);
  };
  const noise = (t, len, vol, fall, cut) => {
    let y = 0;
    add(t, len, (s) => {
      y += (rnd() - y) * cut;
      return y * vol * Math.exp(-s * fall) * Math.min(1, s * 900);
    });
  };
  const ring = (t, f, vol, fall, bend = 0) =>
    add(
      t,
      Math.min(1.2, 7 / fall),
      (s) => Math.sin(6.2832 * f * (s + bend * s * s)) * vol * Math.exp(-s * fall) * Math.min(1, s * 1500),
    );
  noise(0, LEN, 0.012, 0.2, 0.06); // the room
  noise(HIT.balloon, 0.06, 1.1, 90, 0.9);
  ring(HIT.balloon, 240, 0.5, 45, -2);
  noise(HIT.balloon + 0.02, 0.35, 0.7, 11, 0.22);
  for (let i = 0; i < 26; i++)
    ring(0.09 + i * 0.017 + rnd() * 0.008, 700 + 900 * Math.abs(rnd()), 0.05, 60, 6);
  ring(HIT.milk, 150, 0.5, 20, 3);
  noise(HIT.milk, 0.4, 0.55, 9, 0.14);
  for (let i = 0; i < 30; i++) ring(0.22 + i * 0.02 + rnd() * 0.01, 420 + 800 * Math.abs(rnd()), 0.05, 45, 7);
  noise(HIT.toast, 0.05, 0.5, 80, 0.5);
  ring(HIT.toast, 1720, 0.16, 9);
  ring(HIT.toast, 2610, 0.1, 12);
  ring(HIT.toast + 0.004, 96, 0.4, 22);
  for (const f of [1890, 3120, 4770, 6400]) ring(HIT.glass, f, 0.16, 12);
  noise(HIT.glass, 0.3, 0.4, 14, 0.3);
  ring(HIT.jar, 640, 0.3, 26);
  ring(HIT.jar, 1480, 0.16, 18);
  add(HIT.jar + 0.1, 0.55, (s) => rnd() * 0.07 * Math.sin((Math.PI * s) / 0.55));
  noise(HIT.bulb, 0.09, 0.9, 60, 0.95);
  for (const f of [3300, 5200, 7100, 8800]) ring(HIT.bulb + 0.004, f, 0.1, 16);
  add(HIT.leap + 0.02, 0.5, (s) => {
    const f = 620 + 520 * Math.sin(Math.min(1, s / 0.3) * 2.6) - 500 * s,
      w = 6.2832 * f * s;
    return (
      (Math.sin(w) + 0.5 * Math.sin(2 * w) + 0.35 * Math.sin(3 * w)) *
      0.1 *
      Math.sin(Math.PI * Math.min(1, s / 0.5))
    );
  }); // the cat has something to say
  noise(HIT.bomb, 0.9, 2.4, 5, 0.1);
  ring(HIT.bomb, 62, 1.1, 5, -0.5);
  noise(HIT.bomb, 0.05, 1.2, 60, 0.9);
  ring(0.985, 1420, 0.05, 6);

  for (let i = 0; i < n; i++) d[i] = Math.tanh(d[i] * 0.9) * 0.8;
  return d;
};
export const sound = {
  on: false,
  async start() {
    ctx ||= output();
    this.on = true;
    await ctx.resume();
    if (!this.on) return;
    if (!fore) {
      out = ctx.createGain();
      out.gain.value = 0.55;
      out.connect(ctx.destination);
      const d = bake(ctx.sampleRate),
        make = (a) => {
          const b = ctx.createBuffer(1, a.length, ctx.sampleRate);
          b.copyToChannel(a, 0);
          return b;
        };
      fore = make(d);
      aft = make(d.slice().reverse());
    }
  },
  stop() {
    this.on = false;
    ctx?.suspend();
  },
  whole() {
    if (!this.on || !fore) return;
    const s = ctx.createBufferSource();
    s.buffer = fore;
    s.connect(out);
    s.start();
    return () => {
      try {
        s.stop();
      } catch {}
    };
  },
  rub(t, dt, real) {
    // a short piece of the second from where the page is now
    if (!this.on || !fore || Math.abs(dt) < 2e-5 || ctx.currentTime - last < 0.028) return;
    last = ctx.currentTime;
    const back = dt < 0,
      s = ctx.createBufferSource(),
      g = ctx.createGain(),
      len = 0.085,
      now = ctx.currentTime;
    s.buffer = back ? aft : fore;
    s.playbackRate.value = Math.min(1.15, Math.max(0.35, Math.abs(dt / real) * 4));
    const v = Math.min(1, 0.25 + Math.abs(dt / real) * 3);
    g.gain.setValueAtTime(0, now);
    g.gain.linearRampToValueAtTime(v, now + 0.02);
    g.gain.linearRampToValueAtTime(0, now + len);
    s.connect(g).connect(out);
    s.start(now, Math.max(0, back ? LEN - t - 0.01 : t), len);
  },
};
