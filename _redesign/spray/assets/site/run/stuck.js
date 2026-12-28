/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// What is stuck or painted on top of a piece: papers, stickers, and the visitor’s own.
import { now } from './now.js';
import { gl, picture, square, mix } from '../spray/gl.js';
import { Art, cut, letters, at } from '../spray/art.js';
import { FAT } from '../spray/letters.js';
import { CELLS } from '../spray/press.js';
import { PAINTS } from '../spray/tins.js';
import { W, H } from './room.js';
import { G, dust, blank, under, mine, drawn, hand } from './sheets.js';
import { pasteAll } from './posters.js';
import { splat, get, base } from './layers.js';

const over = (f) => {
  gl.enable(gl.BLEND);
  gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA);
  f();
  gl.disable(gl.BLEND);
};
export const turn = (w, h, a) => [Math.cos(a) * w, Math.sin(a) * w, -Math.sin(a) * h, Math.cos(a) * h];
export function stick(
  n,
  tex,
  c,
  x,
  y,
  w,
  h,
  a,
  { kind = 0, stuff = [0.34, 0.16, 0, 0], seed = 0, thin = 0 } = {},
) {
  const m = mine[n],
    calm = get(n).calm;
  gl.bindFramebuffer(gl.FRAMEBUFFER, m.f);
  gl.viewport(0, 0, m.w, m.h);
  over(() => {
    const b = under[n];
    G.stick.use({
      uSize: [W, H],
      uAt: [x, y],
      uTurn: turn(w, h, a),
      uCell: c.slice(0, 4),
      uArt: tex,
      uOldC: (b.t || blank.t)[0],
      uOldM: (b.t || blank.t)[1],
      uDust: dust.t[0],
      uKind: kind,
      uCalm: calm,
      uThin: thin,
      uSeed: seed,
      uStuff: stuff,
    });
    square();
  });
}
export const pour = (n) => {
  if (!hand.out.length) return;
  const m = mine[n];
  gl.bindFramebuffer(gl.FRAMEBUFFER, m.f);
  gl.viewport(0, 0, m.w, m.h);
  over(() => splat(hand.out, G.spray, { uCalm: get(n).calm }));
  hand.out.length = 0;
};
export const blankSheet = (n) => {
  mine[n].size(W * now.S, H * now.S).begin([0, 0, 0, 0], [0, 0, 0, 0]);
};
export function fill(n) {
  // put the visitor's things for stop n back on the wall
  if (drawn[n] != null) return;
  const list = hand.walls[n] || [],
    own = n === 1 || (n === 5 && now.B.slaps.length);
  if (!list.length && !own) {
    drawn[n] = 0;
    return;
  }
  blankSheet(n);
  drawn[n] = 1;
  if (n === 1) pasteAll();
  if (n === 5)
    now.B.slaps.forEach((s, i) =>
      stick(5, now.art, CELLS['slap' + (i % 5)], s[0], s[1], s[2], s[2] / 1.6, s[3], {
        stuff: [0.3, 0.72, 0, 0],
      }),
    );
  const runs = hand.runs;
  hand.runs = [];
  for (const s of list) {
    if (s.k === 9) {
      pour(n);
      hand.runs.forEach(() => 0);
      base(n);
      stick(
        n,
        now.art,
        [0, 0, 1, 1],
        (s.p[0] / 1e4) * W,
        (s.p[1] / 1e4) * now.B.ground,
        (s.p[2] / 1e4) * W,
        (s.p[2] / 1e4) * W,
        0,
        { kind: 1, seed: (s.p[0] % 97) / 97 },
      );
    } else if (s.k === 8) {
      pour(n);
      letter(n, s);
    } else hand.again(s);
  }
  for (let i = 0; i < 700 && hand.runs.length; i++) hand.flow(0.05);
  pour(n);
  hand.runs = runs;
  hand.box = null;
}
const cache = {};
export function letter(n, s) {
  // one fat letter from the keyboard
  const c = PAINTS[s.c][1],
    id = s.t + s.c,
    z = (s.p[2] / 1e4) * W;
  if (!cache[id]) {
    const A = new Art(200, 200, 1, 3),
      L = [cut(s.t, at(38, 48, 1, 1, ((s.t.charCodeAt(0) % 5) - 2) * 0.05), FAT)];
    const dark = PAINTS[s.c][0] === 'Black';
    letters(A, L, {
      line: 11,
      block: [7, 9],
      side: () => (dark ? '#8a8a90' : '#17161c'),
      shine: 5,
      fill(x, b) {
        x.fillStyle = c;
        x.fillRect(0, 0, 200, 200);
        x.fillStyle = 'rgba(255,255,255,.16)';
        x.fillRect(0, 0, 200, 90);
      },
    });
    const y = A.f,
      m = A.l.getImageData(0, 0, 200, 200),
      d = y.getImageData(0, 0, 200, 200),
      e = d.data,
      i0 = dark ? 235 : 18;
    for (let i = 0; i < e.length; i += 4) {
      const a = m.data[i] / 255,
        g = m.data[i + 1] / 255;
      for (let j = 0; j < 3; j++) e[i + j] = mix(mix(e[i + j], i0, a), 255, g);
      e[i + 3] = Math.max(e[i + 3], m.data[i], m.data[i + 1]);
    }
    y.putImageData(d, 0, 0);
    cache[id] = picture(A.fill);
  }
  stick(n, cache[id], [0, 0, 1, 1], (s.p[0] / 1e4) * W, (s.p[1] / 1e4) * now.B.ground, z * 2, z * 2, 0, {
    stuff: [0.22, 0.5, PAINTS[s.c][2], 0],
    seed: 0.3,
    thin: 0.62,
  });
  return z;
}
