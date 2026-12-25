// What a stagehand can do. Each move sets a pose for this instant; jobs are made of moves.
import { clamp, mix, smooth, TAU } from './kit/shape.js';
export const wave = (t, n = 1, p = 0) => Math.sin(t * n * TAU + p), pulse = (t, a, b, c, d) => smooth(a, b, t) * (1 - smooth(c, d, t));
export const loop = (t, len) => ((t % len) + len) % len;
// sit on something s high. knees in front, feet hanging or on the floor
export const sit = (f, s, { out = .24, feet = null, lean = -.04, apart = .07 } = {}) => { f.set({ hy: s + .075 - .47, lf: lean }); const y = feet ?? Math.max(0, s - .2); f.fl[0] = apart; f.fr[0] = -apart; f.fl[2] = f.fr[2] = out; f.fl[1] = f.fr[1] = y; return f; };
export const swing = (f, t, k = .06) => { f.fl[2] += wave(t, .55, f.seed * 9) * k; f.fr[2] -= wave(t, .55, f.seed * 9 + .5) * k; f.fl[1] += Math.abs(wave(t, .55, f.seed * 9)) * k * .3; };
// hold a bar over the head. down says how far the load has come down on you
export const lift = (f, L, R, t, { down = 0, near = .05 } = {}) => { f.gl = L; f.gr = R; const q = wave(t, .23, f.seed * 30) * .012; f.set({ hy: -.03 - down * 1.0 + q, hz: near, lf: .04 + down * .5, ls: wave(t, .17, f.seed * 11) * .035, np: .25, brow: -.55 - down, mouth: -.7, wide: down * 2 }); f.fl[0] = .115 + down * .3; f.fr[0] = -.115 - down * .3; f.fl[2] = .05; f.fr[2] = -.05; };
// lean back on a rope
export const haul = (f, L, R, t, { pull = 0, back = 1 } = {}) => { f.gl = L; f.gr = R; f.set({ hy: -.09 - pull * .1, hz: -.12 * back - pull * .12, lf: -.24 * back - pull * .25, brow: -.4 - pull * .5, mouth: -.5, np: .1 }); f.fl[2] = .17; f.fr[2] = -.02; f.fl[0] = .09; f.fr[0] = -.1; f.elbow = [-.3, -.3]; };
// weight on one leg, arms where they are comfortable
export const idle = (f, t, k = 0) => { const s = wave(t, .06, f.seed * 40); f.set({ hx: .025 * s, ls: -.05 * s, ly: .43, ry: .43, tw: .08 * wave(t, .05, f.seed * 20) }); if (k === 1) f.set({ lx: .13, ly: .5, lz: .12, rx: -.13, ry: .5, rz: .1, lf: .02 }); if (k === 2) f.set({ lx: .21, ly: .5, lz: .02, rx: -.21, ry: .5, rz: .02 }); };
export const folded = f => { f.set({ lx: -.07, ly: .63, lz: .17, rx: .08, ry: .6, rz: .16 }); f.elbow = [.25, .25]; };
export const drink = (f, t, len = 7, at = 4) => { const q = pulse(loop(t + f.seed * len, len), at, at + .5, at + 1.6, at + 2.1); f.set({ rx: mix(-.2, -.035, q), ry: mix(.6, .9, q), rz: mix(.2, .19, q), np: .3 * q, mouth: .4 }); if (q > .7) f.lid = .7; return q; };
export const shove = (f, L, R, t, { k = .6 } = {}) => { f.gl = L; f.gr = R; f.set({ hz: -.06 - .1 * k, hy: -.03 - .07 * k, lf: .22 + .32 * k, brow: -.6 * k, mouth: -.4 }); };
export const climb = (f, h, rung = .24, z = .16) => { const n = h / rung, k = Math.floor(n), q = n - k, s = q * q * (3 - 2 * q), o = k % 2, a = [(k + (o ? 0 : s)) + (o ? s : 0), 0]; const up = i => { const e = Math.floor((k + 1 + i) / 2) * 2 - i, g = Math.floor((k + i) / 2) * 2 - i; return mix(g, Math.max(g, e), k % 2 === i % 2 ? s : 0); }; const L = up(0), R = up(1), base = n; f.fl[1] = Math.max(0, (L - base) * rung + .12); f.fr[1] = Math.max(0, (R - base) * rung + .12); f.fl[2] = f.fr[2] = z - .02; f.fl[0] = .08; f.fr[0] = -.08; f.set({ hz: .0, hy: -.02, lf: .1, lx: .13, ly: .78 + (R - base) * rung, lz: z, rx: -.13, ry: .78 + (L - base) * rung, rz: z, np: .2, ls: (o ? 1 : -1) * .05 * Math.sin(q * Math.PI) }); return a; };
