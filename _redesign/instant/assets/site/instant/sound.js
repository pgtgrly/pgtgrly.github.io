// The sound of the second, worked out once, then played back at whatever speed the page is scrolled, in either direction.
import { HIT } from './second.js';
let ctx, out, fore, aft, last = 0; const LEN = 1.6;
const bake = rate => { const n = rate * LEN | 0, d = new Float32Array(n); let seed = 7; const rnd = () => (seed = seed * 16807 % 2147483647) / 1073741823.5 - 1;
  const add = (t, len, f) => { const a = Math.max(0, t * rate | 0), m = Math.min(n - a, len * rate | 0); for (let i = 0; i < m; i++) d[a + i] += f(i / rate, i); };
  const noise = (t, len, vol, fall, cut) => { let y = 0; add(t, len, s => { y += (rnd() - y) * cut; return y * vol * Math.exp(-s * fall) * Math.min(1, s * 900); }); };
  const ring = (t, f, vol, fall, bend = 0) => add(t, Math.min(1.2, 7 / fall), s => Math.sin(6.2832 * f * (s + bend * s * s)) * vol * Math.exp(-s * fall) * Math.min(1, s * 1500));
  noise(0, LEN, .012, .2, .06); // the room
  noise(HIT.balloon, .06, 1.1, 90, .9); ring(HIT.balloon, 240, .5, 45, -2); noise(HIT.balloon + .02, .35, .7, 11, .22); for (let i = 0; i < 26; i++) ring(.09 + i * .017 + rnd() * .008, 700 + 900 * Math.abs(rnd()), .05, 60, 6);
  ring(HIT.milk, 150, .5, 20, 3); noise(HIT.milk, .4, .55, 9, .14); for (let i = 0; i < 30; i++) ring(.22 + i * .02 + rnd() * .01, 420 + 800 * Math.abs(rnd()), .05, 45, 7);
  noise(HIT.toast, .05, .5, 80, .5); ring(HIT.toast, 1720, .16, 9); ring(HIT.toast, 2610, .10, 12); ring(HIT.toast + .004, 96, .4, 22);
  for (const f of [1890, 3120, 4770, 6400]) ring(HIT.glass, f, .16, 12); noise(HIT.glass, .3, .4, 14, .3);
  ring(HIT.jar, 640, .3, 26); ring(HIT.jar, 1480, .16, 18); add(HIT.jar + .1, .55, s => rnd() * .07 * Math.sin(Math.PI * s / .55));
  noise(HIT.bulb, .09, .9, 60, .95); for (const f of [3300, 5200, 7100, 8800]) ring(HIT.bulb + .004, f, .10, 16);
  add(HIT.leap + .02, .5, s => { const f = 620 + 520 * Math.sin(Math.min(1, s / .3) * 2.6) - 500 * s, w = 6.2832 * f * s; return (Math.sin(w) + .5 * Math.sin(2 * w) + .35 * Math.sin(3 * w)) * .10 * Math.sin(Math.PI * Math.min(1, s / .5)); }); // the cat has something to say
  noise(HIT.bomb, .9, 2.4, 5, .10); ring(HIT.bomb, 62, 1.1, 5, -.5); noise(HIT.bomb, .05, 1.2, 60, .9); ring(.985, 1420, .05, 6);
  let y = 0; for (let i = 0; i < n; i++) d[i] = Math.tanh(d[i] * .9) * .8; return d; };
export const sound = { on: false,
  async start() { ctx ||= new (window.AudioContext || window.webkitAudioContext)(); await ctx.resume(); if (!fore) { out = ctx.createGain(); out.gain.value = .55; out.connect(ctx.destination); const d = bake(ctx.sampleRate), make = a => { const b = ctx.createBuffer(1, a.length, ctx.sampleRate); b.copyToChannel(a, 0); return b; }; fore = make(d); aft = make(d.slice().reverse()); } this.on = true; },
  stop() { this.on = false; ctx?.suspend(); },
  whole() { if (!this.on) return; const s = ctx.createBufferSource(); s.buffer = fore; s.connect(out); s.start(); return () => { try { s.stop(); } catch {} }; },
  rub(t, dt, real) { // a short piece of the second from where the page is now
    if (!this.on || Math.abs(dt) < 2e-5 || ctx.currentTime - last < .028) return; last = ctx.currentTime; const back = dt < 0, s = ctx.createBufferSource(), g = ctx.createGain(), len = .085, now = ctx.currentTime; s.buffer = back ? aft : fore; s.playbackRate.value = Math.min(1.15, Math.max(.35, Math.abs(dt / real) * 4)); const v = Math.min(1, .25 + Math.abs(dt / real) * 3);
    g.gain.setValueAtTime(0, now); g.gain.linearRampToValueAtTime(v, now + .02); g.gain.linearRampToValueAtTime(0, now + len); s.connect(g).connect(out); s.start(now, Math.max(0, back ? LEN - t - .01 : t), len); } };
