/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// A pen that lays down cut-outs. draw.js hands its shapes over to it, so a trail, a burst or the light itself is written once
// and drawn at both levels. Beside shapes it knows films: a figure painted in a few poses, of which one is shown.
//
//   const p = pen(S);                 S from stage/sheets.js. p.paint() first: it makes the shapes, white, to be tinted
//   disc(p, x, y, r, '#ffd257');      like on a canvas. save, translate, rotate, scale and globalAlpha work as well
//   p.how({ lit: 1, solid: 1 });      for everything from here on: see sheets.js
//   const dog = p.film({ w, h, x, y, n, draw: (c, i) => … });      x, y is the middle of its box in its own measure
//   p.show(dog, 3, x, y, { turn, flip, size });
import { disc, ring, slab, twinkle } from '../draw.js';
import { radial } from '../finish.js';

const RINGS = [0.06, 0.16, 0.42]; // how thick a ring is painted, in radii

const seen = new Map();
// '#rrggbb' or 'rgba(…)' to [r, g, b, a], each from 0 to 1
export function rgb(colour) {
  let v = seen.get(colour);
  if (v) return v;
  if (colour[0] === '#') v = [1, 3, 5].map((i) => parseInt(colour.slice(i, i + 2), 16) / 255).concat(1);
  else {
    v = colour.match(/[\d.]+/g).map(Number);
    v = [v[0] / 255, v[1] / 255, v[2] / 255, v[3] ?? 1];
  }
  if (seen.size > 900) seen.clear();
  seen.set(colour, v);
  return v;
}

export function pen(S, kit, next, fine = 1) {
  let shapes = null,
    m = [1, 0, 0, 0, 1], // cosine and sine of the turn, x, y, how big; flipped when `mirror` is -1
    mirror = 1,
    alpha = 1;
  const stack = [],
    o = { lit: 0, solid: 0, front: 0, add: 0, soft: 0 };
  function place(q, x, y, w, h, turn, tint, a) {
    const [c, s, tx, ty, z] = m;
    x *= mirror;
    o.wide = (w * z) / (q.fw ?? q.w); // what is painted in it may be a little smaller than its box
    o.tall = (h * z) / (q.fh ?? q.h);
    o.turn = Math.atan2(s, c) + turn * mirror;
    o.tint = tint;
    o.alpha = alpha * a;
    if (quiet || o.alpha < 0.004) return;
    S.put(q, tx + (x * c - y * s) * z, ty + (x * s + y * c) * z, o);
  }
  const shape = (q, x, y, w, h, turn, colour) => {
    const k = rgb(colour);
    place(q, x, y, w, h, turn, k, k[3]);
  };
  const stamp = {
    disc: (x, y, r, colour) => shape(shapes.dot, x, y, r * 2, r * 2, 0, colour),
    oval: (x, y, a, b, colour, turn) => shape(shapes.dot, x, y, a * 2, b * 2, turn, colour),
    slab(x, y, w, h, r, colour) {
      const round = Math.min(r, w / 2, h / 2);
      if (round < Math.min(w, h) * 0.3) return shape(shapes.bar, x + w / 2, y + h / 2, w, h, 0, colour);
      const k = Math.min(w, h),
        long = Math.max(w, h) - k;
      if (long < k * 0.7) return shape(shapes.slab, x + w / 2, y + h / 2, w, h, 0, colour);
      const [ax, ay, bx, by] =
        w > h
          ? [x + k / 2, y + h / 2, x + w - k / 2, y + h / 2]
          : [x + w / 2, y + k / 2, x + w / 2, y + h - k / 2];
      stamp.line(
        [
          [ax, ay],
          [bx, by],
        ],
        k,
        colour,
      );
    },
    line(points, width, colour) {
      const k = rgb(colour),
        round = width * m[4] > 2.4 && k[3] > 0.8;
      for (let i = 0; i < points.length; i++) {
        const [x, y] = points[i];
        if (round) place(shapes.dot, x, y, width, width, 0, k, k[3]);
        if (!i) continue;
        const [ax, ay] = points[i - 1],
          long = Math.hypot(x - ax, y - ay) || 0.01;
        // on a canvas the round ends of short pieces lie over each other, and that makes a thin colour thicker
        const thick = k[3] > 0.8 ? k[3] : 1 - (1 - k[3]) ** (1 + Math.min(4, width / long));
        place(shapes.bar, (ax + x) / 2, (ay + y) / 2, long, width, Math.atan2(y - ay, x - ax), k, thick);
      }
    },
    ring(x, y, r, width, colour) {
      const i = width / r < 0.1 ? 0 : width / r < 0.28 ? 1 : 2,
        d = r * (2 + RINGS[i]);
      shape(shapes.rings[i], x, y, d, d, 0, colour);
    },
    glow: (x, y, r, colour, strength) => {
      const k = rgb(colour);
      place(shapes.soft, x, y, r * 2, r * 2, 0, k, strength);
    },
    twinkle: (x, y, r, colour) => shape(shapes.star, x, y, r * 2, r * 2, 0, colour),
  };
  // things that are painted the first time somebody wants to see them. `rehearse` lets a place ask for them beforehand
  const known = new Map(),
    family = new Map(),
    pictures = new Map();
  let quiet = false,
    at = 0;
  function learn(key, w, h, bx, by, paint, size, keep, n) {
    const big = Math.max(size * m[4], Math.max(keep * 0.8, 8) / Math.max(w, h)),
      film = own.film({
        w: w * big,
        h: h * big,
        x: bx * big,
        y: by * big,
        n,
        draw(c, i) {
          c.scale(big, big);
          paint(c, i);
        },
      });
    film.big = big;
    known.set(key, film);
    next.add(() => film.make(), { at });
    return film;
  }
  stamp.figure = (key, [w, h, bx = 0, by = 0], paint, x, y, size, { keep, pose, poses, like, ...how }) => {
    const f = known.get(key) ?? learn(key, w, h, bx, by, paint, size, keep, poses);
    if (quiet) return;
    if (like && f.q[0]) family.set(like, f);
    const film = f.q[0] ? f : family.get(like);
    if (film) own.show(film, pose, x, y, { ...how, size: size / film.big });
  };
  // a small picture that changes all the time, such as sand
  stamp.picture = (data, x, y, w, h) => {
    if (quiet) return;
    const { gl } = kit,
      key = `${data.width} ${data.height}`;
    let t = pictures.get(key);
    if (!t) {
      pictures.set(key, (t = kit.texture(false, gl.NEAREST)));
      gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA8, data.width, data.height, 0, gl.RGBA, gl.UNSIGNED_BYTE, null);
    }
    gl.activeTexture(gl.TEXTURE0);
    gl.bindTexture(gl.TEXTURE_2D, t);
    gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, false);
    gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, true);
    gl.texSubImage2D(gl.TEXTURE_2D, 0, 0, 0, gl.RGBA, gl.UNSIGNED_BYTE, data);
    const [tx, ty, z] = [m[2], m[3], m[4]];
    S.plate({ t }, tx + x * z, ty + y * z, w * z, h * z, { lit: o.lit, solid: 0 });
  };
  const own = {
    stamp,
    get quiet() {
      return quiet;
    },
    clip: (...circle) => S.clip(...circle),
    // everything that `f` draws gets painted before it is needed, at stop `u`
    rehearse(u, f) {
      quiet = true;
      at = u;
      f();
      quiet = false;
    },
    at(u) {
      at = u;
    },
    how(what) {
      Object.assign(o, { lit: 0, solid: 0, front: 0, add: 0, soft: 0 }, what);
    },
    paint() {
      const white = '#ffffff';
      shapes = {
        dot: S.paint(64, 64, (c) => disc(c, 0, 0, 31.4, white), { fine: 1 }),
        slab: S.paint(48, 48, (c) => slab(c, -23.5, -23.5, 47, 47, 15, white), { fine: 1 }),
        // its ends go to the very edge, so that a long one is as long as it says
        bar: S.paint(12, 32, (c) => slab(c, -12, -15.4, 24, 30.8, 0.1, white), { fine: 1 }),
        star: S.paint(64, 64, (c) => twinkle(c, 0, 0, 31, white), { fine: 1 }),
        soft: S.paint(
          128,
          128,
          (c) => {
            c.fillStyle = radial(
              c,
              0,
              0,
              0,
              63,
              [0, white],
              [0.3, white],
              [0.5, white, 0.5],
              [0.72, white, 0.17],
              [1, white, 0],
            );
            c.fillRect(-64, -64, 128, 128);
          },
          { fine: 1 },
        ),
        rings: RINGS.map((k) => {
          const r = 63 / (1 + k / 2);
          return S.paint(128, 128, (c) => ring(c, 0, 0, r, r * k, white), { fine: 1 });
        }),
      };
      shapes.dot.fw = shapes.dot.fh = 62.8;
      shapes.bar.fh = 30.8;
      shapes.slab.fw = shapes.slab.fh = 47;
      shapes.star.fw = shapes.star.fh = 62;
    },
    save: () => stack.push([m, mirror, alpha]),
    restore: () => ([m, mirror, alpha] = stack.pop()),
    translate(x, y) {
      const [c, s, tx, ty, z] = m;
      x *= mirror;
      m = [c, s, tx + (x * c - y * s) * z, ty + (x * s + y * c) * z, z];
    },
    rotate(a) {
      const [c, s, tx, ty, z] = m,
        [p, q] = [Math.cos(a * mirror), Math.sin(a * mirror)];
      m = [c * p - s * q, s * p + c * q, tx, ty, z];
    },
    // the same both ways: x may be below 0, which turns it round
    scale(x) {
      m = [m[0], m[1], m[2], m[3], m[4] * Math.abs(x)];
      if (x < 0) mirror = -mirror;
    },
    set globalAlpha(a) {
      alpha = a;
    },
    get globalAlpha() {
      return alpha;
    },
    film({ w, h, x = 0, y = 0, n = 1, fine: dots = fine, draw }) {
      const q = Array(n);
      return {
        w,
        h,
        x,
        y,
        n,
        q,
        // one pose for each step, so that a long film never holds anything up
        *make() {
          for (let i = 0; i < n; i++) {
            q[i] = S.paint(
              w,
              h,
              (c) => {
                c.translate(-x, -y);
                draw(c, i);
              },
              { fine: dots },
            );
            if (i < n - 1) yield;
          }
        },
      };
    },
    // a pose that isn't there yet is the first one that is
    show(
      film,
      i,
      x,
      y,
      { turn = 0, flip = false, size = 1, wide = 1, tall = 1, tint = null, alpha: a = 1 } = {},
    ) {
      const q = film.q[((Math.floor(i) % film.n) + film.n) % film.n] ?? film.q.find(Boolean);
      if (!q) return;
      const side = flip ? -1 : 1,
        [c, s] = [Math.cos(turn), Math.sin(turn)],
        [px, py] = [film.x * side * size * wide, film.y * size * tall];
      place(
        q,
        x + px * c - py * s,
        y + px * s + py * c,
        film.w * size * wide * side * mirror,
        film.h * size * tall,
        turn,
        tint,
        a,
      );
    },
  };
  return own;
}

// where a painter wants to put down what burns: here it burns in its own sheet
const nothing = () => {};
export const none = {
  stamp: {
    disc: nothing,
    oval: nothing,
    slab: nothing,
    line: nothing,
    ring: nothing,
    glow: nothing,
    twinkle: nothing,
  },
  save: nothing,
  restore: nothing,
  translate: nothing,
  rotate: nothing,
  scale: nothing,
  show: nothing,
  globalAlpha: 1,
};
