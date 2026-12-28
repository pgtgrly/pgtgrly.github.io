/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// Pieces, and the wall under each of them.
import { now } from './now.js';
import { gl, soft, Sheet, picture, cover, clamp, mix, hex } from '../spray/gl.js';
import { PIECES, PAST } from '../pieces/pieces.js';
import { W, H, N } from './room.js';
import { G, dabs, wall, dust, blank, under, known, made, mine, drawn } from './sheets.js';
import { bomb } from './alive.js';
import { stencil, printing } from './stencil.js';
import { fill } from './stuck.js';

export const splat = (list, prog, extra) => {
    prog.use({ uSize: [W, H], uS: now.S, ...extra });
    dabs.draw(list);
  },
  drop = (p) => {
    if (!p) return;
    gl.deleteTexture(p.fill);
    gl.deleteTexture(p.line);
    p.when.free();
    p.rolls.free();
  };
// Keep the wet coat and one neighbour in each direction. The flattened
// colour/relief sheets below remember the paint once it dries.
export function prune(n) {
  for (let i = 0; i < made.length; i++) {
    if (made[i] && Math.abs(i - 1 - n) > 1) {
      drop(made[i]);
      made[i] = null;
    }
  }
}
export function get(n) {
  // the pictures of one piece, made when they are needed; n -1 is what was there before
  if (made[n + 1]) return made[n + 1];
  const s = Math.min(now.S, soft ? 1 : 1.5),
    p = (n < 0 ? PAST : PIECES[n])(W, H, s, now.B),
    A = p.A;
  p.big = Math.log2(s);
  p.colours = new Float32Array(p.ink.flatMap((c) => hex(c)));
  p.calm = new Float32Array(32);
  [...(now.B.words[n] || []).slice(0, 7), now.B.nav].forEach((r, i) =>
    p.calm.set([(r[0] + r[2]) / 2, (r[1] + r[3]) / 2, (r[2] - r[0]) / 2 + 10, (r[3] - r[1]) / 2 + 8], i * 4),
  );
  p.fill = picture(A.fill);
  p.line = picture(A.line, { flat: true });
  const half = Math.min(1, now.S * 0.6);
  p.when = new Sheet('four', 'four').size(W * half, H * half);
  p.rolls = new Sheet('col').size(W * half, H * half);
  const L = [];
  p.way = [[], [], [], []];
  for (const w of A.ways) {
    let sum = 0;
    const len = w.pts.map((q, i) =>
      i ? (sum += Math.hypot(q[0] - w.pts[i - 1][0], q[1] - w.pts[i - 1][1])) : 0,
    );
    for (let i = 1; i < w.pts.length; i++) {
      const a = w.pts[i - 1],
        b = w.pts[i],
        t0 = mix(w.t0, w.t1, len[i - 1] / (sum || 1)),
        t1 = mix(w.t0, w.t1, len[i] / (sum || 1));
      L.push(a[0], a[1], b[0], b[1], t0, t1, w.w, w.soft, w.kind, ...(w.rgb || [0, 0, 0]));
      if (w.w > 9) p.way[w.kind].push([t0, t1, a, b, w.w, w.rgb]);
    }
  }
  p.when.begin([99, 0, 99, 0], [99, 0, 99, 0]);
  gl.enable(gl.BLEND);
  gl.blendEquation(gl.MIN);
  gl.blendFunc(gl.ONE, gl.ONE);
  splat(L, G.when);
  gl.blendEquation(gl.FUNC_ADD);
  gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA);
  p.rolls.begin([0, 0, 0, 0]);
  const R = [];
  for (let i = 0; i < L.length; i += 12) if (L[i + 8] === 0) R.push(...L.slice(i, i + 12));
  splat(R, G.roll, { uS: half });
  gl.disable(gl.BLEND);
  p.way.forEach((l) => l.sort((a, b) => a[0] - b[0]));
  A.fill.width = A.line.width = 0;
  return (made[n + 1] = p);
}
const shift = (n) => [
    n & 1 ? -1 : 1,
    n & 2 ? -1 : 1,
    (((n * 5) % 7) - 3) * 0.022,
    (((n * 3) % 5) - 2) * 0.034,
  ],
  blastOf = (n) => (n === 1 && bomb.r > 0 ? [now.B.disc[0], now.B.disc[1], bomb.r, 1] : [0, 0, 0, 0]);
export function lay(to, from, n, at, box = null) {
  const p = get(n),
    v = n >= 0 && at >= 1 && drawn[n] ? mine[n] : null;
  to.begin();
  if (box) {
    gl.enable(gl.SCISSOR_TEST);
    const x0 = clamp(Math.floor(box[0] * now.S), 0, to.w),
      y0 = clamp(Math.floor(box[1] * now.S), 0, to.h);
    gl.scissor(
      x0,
      y0,
      clamp(Math.ceil(box[2] * now.S), 0, to.w) - x0,
      clamp(Math.ceil(box[3] * now.S), 0, to.h) - y0,
    );
  }
  const print = n === 1 && printing() ? stencil() : null;
  const [cx, cy, r] = now.B.disc;
  G.lay.use({
    uCard: print ? [cx, cy, 2 * r] : [0, 0, 0],
    uC: from.t[0],
    uM: from.t[1],
    uWall: wall.t[1],
    uDust: dust.t[0],
    uFill: p.fill,
    uLine: print ? print.texture : p.line,
    uTA: p.when.t[0],
    uTB: p.when.t[1],
    uRoll: p.rolls.t[0],
    uVC: (v || blank).t[0],
    uVM: (v || blank).t[1],
    uRaw: wall.t[0],
    uOldC: (known[0] ? under[0] : from).t[0],
    uOldM: (known[0] ? under[0] : from).t[1],
    uS: [to.w / W, to.h / H],
    uQ: at,
    uMetal: p.metal,
    uFluo: p.fluo,
    uPeel: p.peel,
    uHasV: v ? 1 : 0,
    uAfter: n === 1 && bomb.r > 0 ? 1 : 0,
    uBig: p.big,
    uSize: [W, H],
    uShift: shift(n + 2),
    uInk: print ? print.ink : p.colours,
    uBlast: blastOf(n),
    uCalm: p.calm,
  });
  cover();
  gl.disable(gl.SCISSOR_TEST);
}
export function base(n) {
  // what the wall looked like before piece n
  if (known[n]) return under[n];
  // The next coat softens the old paint. Keep the original wall and
  // lights sharp, and store old pigment at most once per CSS pixel.
  const u = under[n],
    density = Math.min(now.S, 1, Math.sqrt(1.2e6 / (W * H)));
  if (!n) {
    u.size(W * density, H * density);
    lay(u, { t: [wall.t[0], blank.t[1]] }, -1, 1.3);
    drop(made[0]);
    made[0] = null;
  } else {
    const b = base(n - 1);
    fill(n - 1);
    u.size(W * density, H * density);
    lay(u, b, n - 1, 1.3);
    if (n < now.piece) {
      drop(made[n]);
      made[n] = null;
    }
  }
  known[n] = 1;
  return u;
}
export const forget = (n) => {
  for (let k = n + 1; k < N; k++) known[k] = 0;
};
