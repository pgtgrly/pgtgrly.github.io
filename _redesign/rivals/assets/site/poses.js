// The key drawings. Each is a change from REST; the names are what an animator would write on the edge of the sheet.
import { REST } from './cat.js';
const f = o => ({ ...REST, ...o });
export const POSE = {
  stand: f({}),
  proud: f({ px: -2, cx: 1, cy: 58, bend: 5, hx: 1, hy: 25, hr: .16, eo: .42, lt: .35, sm: 1, a1x: -10, a1y: -15, a1b: -1.2, a2x: 12, a2y: -17, a2b: 1.3, ta: 2.1, tc: -.22, l1x: -8, l2x: 11 }),
  sly: f({ px: -3, py: 27, cx: 3, cy: 48, bend: -5, hx: 9, hy: 20, hr: -.12, yaw: .6, eo: .52, lt: .55, ps: .8, lx: .8, sm: 1, a1x: 9, a1y: -7, a1b: 1, a2x: 15, a2y: -5, a2b: -1, ta: 2.7, tc: -.28 }),
  peer: f({ px: -7, py: 32, cx: 9, cy: 47, bend: -5, hx: 14, hy: 10, hr: -.72, yaw: .8, ly: -.9, lx: .5, eo: 1.05, sm: -.1, a1x: -14, a1y: -9, a1b: -1.2, a2x: -6, a2y: -14, a2b: -1, ta: 2.0, tc: -.15 }),
  lookup: f({ cy: 56, hx: -3, hy: 24, hr: .6, yaw: .7, ly: .9, lx: .5, sm: -.3, bend: 4, a1x: -13, a1y: -18, ta: 2.9 }),
  crouch: f({ px: -6, py: 14, cx: 8, cy: 29, bend: -4, hx: 12, hy: 13, hr: -.06, yaw: .75, eo: .8, lt: .3, ps: 1.2, lx: .8, sm: .4, a1x: -2, a1y: -24, a2x: 9, a2y: -25, a2b: -1, l1x: -8, l2x: 5, k1: 1.2, k2: 1.2, ta: 2.75, tc: .1, e1: .1, e2: .1 }),
  leap: f({ px: -8, py: 36, cx: 11, cy: 54, bend: 3, hx: 15, hy: 13, hr: .12, yaw: .9, eo: 1.1, a1x: 31, a1y: -13, a2x: 37, a2y: -7, a1b: -.6, a2b: -.6, l1x: -28, l1y: 12, l1r: -1.1, l2x: -20, l2y: 5, l2r: -1.2, ta: 3.5, tc: .06, sm: .2, mo: .35 }),
  windup: f({ px: 2, py: 28, cx: -6, cy: 49, bend: -4, hx: 2, hy: 22, hr: -.1, yaw: .8, eo: .75, lt: .7, lx: .8, sm: -.2, a1x: 14, a1y: -2, a1b: 1, a2x: -29, a2y: 20, a2b: 1, l1x: -12, l2x: 12, ta: 1.9, tc: .16, e1: .5, e2: .5 }),
  swipe: f({ px: 2, py: 25, cx: 14, cy: 44, bend: 2, hx: 13, hy: 17, hr: -.18, yaw: .95, eo: .75, lt: .8, sm: -.2, mo: .6, a1x: -20, a1y: -4, a1b: 1, a2x: 34, a2y: -17, a2b: -.6, l1x: -17, l2x: 17, ta: 2.9, tc: -.05, e1: .7, e2: .7 }),
  fright: f({ px: -13, py: 44, cx: 11, cy: 42, bend: -15, hx: 13, hy: 13, hr: .05, yaw: .55, eo: 1.2, ps: .42, sm: -1, mo: .8, a1x: 2, a1y: -35, a1b: -1, a2x: 11, a2y: -35, a2b: 1, l1x: -18, l2x: -9, k1: -1, k2: -1, ta: 1.75, tc: -.02, puff: 1, wsk: 1, e1: .1, e2: .1 }),
  laugh: f({ px: 2, py: 30, cx: -5, cy: 52, bend: 5, hx: -5, hy: 24, hr: .42, yaw: .4, eo: .02, sm: .8, mo: 1, mw: 1.05, a1x: 11, a1y: -16, a1b: 1, a2x: 13, a2y: -12, a2b: -1.1, ta: 2.5, tc: -.2 }),
  laugh2: f({ px: 4, py: 25, cx: -1, cy: 45, bend: 2, hx: 1, hy: 23, hr: .12, yaw: .5, eo: .02, sm: .8, mo: .7, mw: 1.05, a1x: 12, a1y: -13, a1b: 1, a2x: 15, a2y: -10, a2b: -1.1, ta: 2.7, tc: -.2 }),
  carry: f({ px: -4, py: 31, cx: -3, cy: 54, bend: 4, hx: -1, hy: 25, hr: .1, yaw: .5, lx: .6, ly: -.5, a1x: 17, a1y: -10, a1b: 1, a2x: 23, a2y: -8, a2b: 1, ta: 2.7, tc: -.16, sm: .5 }),
  hold: f({ px: -4, py: 31, cx: -3, cy: 55, bend: 5, hx: -1, hy: 25.5, hr: .08, yaw: .5, eo: .6, lt: .3, a1x: 18, a1y: -12, a1b: -1, a2x: 26, a2y: -10, a2b: -1, ta: 2.5, tc: -.2, sm: .9 }),
  toss: f({ px: 3, py: 34, cx: 9, cy: 58, bend: 3, hx: 6, hy: 25, hr: .22, yaw: .85, a1x: 26, a1y: 14, a1b: 1, a2x: 31, a2y: 10, a2b: 1, l1x: -14, l1y: 1, l1r: -.5, l2x: 10, ta: 3, tc: -.05, sm: .4, mo: .2 }),
  dip: f({ px: -6, py: 24, cx: -8, cy: 45, bend: -3, hx: 1, hy: 24, hr: .1, yaw: .8, a1x: 14, a1y: -20, a1b: -1, a2x: 22, a2y: -18, a2b: -1, l1x: -10, l2x: 9, ta: 2.6, tc: .02, sm: .2, eo: .9, lt: .4 }),
  reach: f({ px: 0, py: 35, cx: 7, cy: 60, bend: 2, hx: 4, hy: 24, hr: .3, yaw: .7, ly: .8, a1x: 17, a1y: 30, a1b: 1, a2x: 26, a2y: 27, a2b: -1, l1x: -9, l1r: -.35, l1y: 1.5, l2x: 7, l2r: -.3, l2y: 1.5, ta: 2.8, tc: -.1, eo: 1.1, mo: .25 }),
  rage: f({ px: -1, py: 28, cx: 5, cy: 50, bend: -3, hx: 6, hy: 22, hr: -.1, yaw: .6, eo: .7, lt: .95, ps: .7, sm: -.9, mo: .55, a1x: -15, a1y: -15, a1b: -1.1, a2x: 18, a2y: -13, a2b: 1.1, l1x: -11, l2x: 13, ta: 2.0, tc: .1, puff: .35, e1: .8, e2: .8 }),
  flat: f({ py: 26, cy: 48, hx: 2, hy: 22, yaw: .1, eo: .5, ps: .5, sm: -.6, a1x: -20, a1y: -16, a2x: 21, a2y: -16, l1x: -14, l2x: 15, sq: .5, e1: 1, e2: 1, ta: 3.1 }),
  blown: f({ px: -4, py: 30, cx: -2, cy: 53, hx: 1, hy: 25, hr: .06, yaw: .25, eo: 1.15, ps: .55, sm: -.3, a1x: 19, a1y: -8, a1b: -1, a2x: 24, a2y: -6, a2b: -1, ta: 1.8, tc: .05, puff: .8, wsk: 1.4, e1: .5, e2: .2 }),
  yank: f({ px: -6, py: 27, cx: -9, cy: 50, bend: -3, hx: 1, hy: 24, hr: .15, yaw: .6, eo: .7, lt: .4, sm: 1, a1x: 9, a1y: -20, a1b: -1, a2x: 13, a2y: -26, a2b: -1, l1x: -16, l2x: 9, ta: 2.4, tc: -.1 }),
  read: f({ px: -5, py: 11, cx: -4, cy: 35, bend: 3, hx: 3, hy: 24.5, hr: -.1, yaw: .6, lx: .6, ly: -.7, lt: 0, eo: .8, sm: .5, a1x: 15, a1y: -10, a1b: -1, a2x: 24, a2y: -8, a2b: -1, l1x: 12, l1y: 0, l1r: .15, l2x: 19, l2r: .1, k1: 1.2, k2: 1.2, ta: 2.2, tc: -.2 }),
  cover: f({ px: -2, py: 23, cx: 3, cy: 43, bend: -4, hx: 4, hy: 22, hr: -.14, yaw: .5, eo: .02, lt: -.5, sm: -.5, a1x: -17, a1y: 26, a1b: -1.1, a2x: 26, a2y: 24, a2b: 1.1, l1x: -10, l2x: 10, ta: 3.05, tc: .0, e1: .6, e2: .6 }),
  peek: f({ px: -2, py: 23, cx: 3, cy: 43, bend: -4, hx: 1, hy: 23, hr: .1, yaw: -.75, eo: .85, lx: 1, ps: .8, sm: -.2, a1x: -17, a1y: 26, a1b: -1.1, a2x: 26, a2y: 24, a2b: 1.1, l1x: -10, l2x: 10, ta: 3.05, tc: .0, e1: .4, e2: .2 }),
  heart: f({ px: 0, py: 11, cx: 3, cy: 35, bend: 1, hx: 3, hy: 25, hr: .1, yaw: .5, eo: .02, sm: 1, a1x: 5, a1y: -31, a1b: -.4, a2x: 11, a2y: -31, a2b: .4, l1x: 4, l2x: 9, k1: 1.2, k2: 1.2, ta: 1.95, tc: -.17 }),
  shrug: f({ cy: 54, hy: 22, hr: -.12, yaw: .1, eo: .55, lb: .25, sm: -.4, a1x: -25, a1y: 2, a1b: 1.1, a2x: 26, a2y: 3, a2b: -1.1, ta: 2.4 }),
  sit: f({ px: -4, py: 11, cx: 0, cy: 35, bend: 1, hx: 3, hy: 25, a1x: 5, a1y: -31, a1b: -.4, a2x: 11, a2y: -31, a2b: .4, l1x: 1, l1y: 0, l2x: 6, k1: 1.2, k2: 1.2, ta: 3.1, tc: -.06 }),
  flop: f({ px: -4, py: 10, cx: -8, cy: 32, bend: 3, hx: -5, hy: 22, hr: .3, yaw: .2, a1x: -15, a1y: -26, a1b: -1, a2x: 12, a2y: -26, a2b: 1, l1x: 17, l1y: 1, l1r: .9, l2x: 23, l2y: 1, l2r: 1.0, k1: .4, k2: .4, eo: .5, sm: -.6, ta: 3.2, tc: .02, e1: .9, e2: .5 }),
  hang: f({ px: 0, py: 30, cx: 0, cy: 57, hx: 3, hy: 20, hr: .1, yaw: .4, ly: -.7, a1x: -4, a1y: 40, a1b: 1, a2x: 5, a2y: 44, a2b: -1, l1x: -9, l1y: -9, l1r: -.8, l2x: 6, l2y: -11, l2r: -.7, ta: 4.3, tc: .1, eo: 1.1, ps: .7, sm: -.5 }),
  tip1: f({ px: -1, py: 30, cx: 6, cy: 51, bend: -3, hx: 10, hy: 21, yaw: .8, lx: .8, eo: .9, a1x: 11, a1y: -5, a1b: 1, a2x: 18, a2y: -3, a2b: 1, l1x: -13, l1y: 2, l1r: -.55, l2x: 15, l2y: 13, l2r: .1, k1: 1, k2: 1.3, ta: 2.8, tc: -.22, sm: .5 }),
  tip2: f({ px: 1, py: 35, cx: 7, cy: 58, bend: -2, hx: 9, hy: 22, yaw: .8, lx: .8, eo: .9, a1x: 12, a1y: -7, a1b: 1, a2x: 17, a2y: -6, a2b: 1, l1x: 5, l1y: 11, l1r: -.5, l2x: 2, l2y: 0, l2r: 0, k1: 1.3, ta: 2.6, tc: -.22, sm: .5 }),
};
// a gallop on four legs, by phase 0 to 1
export function gallop(t) { const a = t * Math.PI * 2, st = Math.cos(a), o = f({ px: -16 - 3 * st, py: 27 + 3 * Math.sin(a + 1.9), cx: 14 + 5 * st, cy: 28 + 3 * Math.sin(a + .4), bend: -6 * (st < 0 ? -st : 0) + 3 * Math.max(0, st), hx: 15, hy: 12, hr: .02 + .05 * st, yaw: 1, lx: .6, eo: .95, sm: .1, a1b: -.6, a2b: -.6, k1: -.7, k2: -.7, ta: 2.9 + .25 * Math.sin(a), tc: .03, e1: .55, e2: .55 }), paw = (q, r, mid) => { const s = Math.sin(a + q), c = Math.cos(a + q); return [mid + c * r, Math.max(0, s * 11)]; }, A = paw(0, 20, 6), B = paw(-.55, 20, 6), C = paw(2.7, 19, -2), D = paw(2.15, 19, -2); o.a1x = A[0]; o.a1y = A[1] - o.cy; o.a2x = B[0]; o.a2y = B[1] - o.cy; o.l1x = o.px + 14 + C[0]; o.l1y = C[1]; o.l1r = -C[1] * .06; o.l2x = o.px + 14 + D[0]; o.l2y = D[1]; o.l2r = -D[1] * .06; return o; }
