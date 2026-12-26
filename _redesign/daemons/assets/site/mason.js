/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
/* The mason's tools: ways to put a lamp, a pit of slime, a crate, a door or a wall that is not one into a plan. */
import { TINT as T } from './pal.js';
import { wall as W, floor as F } from './signs.js';
export function mason(M, doors) {
  const lamp = (x, y, z, r = 260, p = 22, tint = T.sodium) =>
    M.lamps.push([x, y, z, r * 1.12, p * 1.08, tint]);
  // ways to dress a room
  const lampAbove = (room, S, a, c, l = 110, w = 56, o = {}) => {
    M.room(S.box(a, c - w / 2, l, w), {
      ...room,
      loops: undefined,
      walls: undefined,
      within: room,
      c: room.c + 12,
      cs: F('lamp'),
      cl: 31,
      up: W('edge'),
      ...o,
    });
    const p = S.P(a + l / 2, c);
    lamp(p[0], p[1], room.f + 120, o.r || 300, o.p ?? 26, o.tint ?? T.sodium);
  };
  const inset = (room, pts, o) =>
    M.room(pts, {
      f: room.f,
      c: room.c,
      fs: room.fs,
      cs: room.cs,
      light: room.light,
      tint: room.tint,
      wall: room.wall,
      within: room,
      ...o,
    });
  const slime = (room, pts, d = 12) => {
    const s = inset(room, pts, { f: room.f - d, fs: F('slime0'), light: 17, tint: T.toxic, lo: W('edge') });
    s.slime = true;
    return s;
  };
  const crate = (room, pts, h, tex) => {
    const s = inset(room, pts, { f: room.f + h, fs: F('rusty'), lo: tex, light: room.light });
    s.solid = true;
    return s;
  };
  /* a doorway: a, d are one end and b, c the other. The leaf is in the middle and hums upward */
  const doorway = (a, b, c, d, o) => {
    const m = (p, q, t) => [p[0] + (q[0] - p[0]) * t, p[1] + (q[1] - p[1]) * t],
      f = o.f,
      base = {
        f,
        c: f + 104,
        fs: F('grate'),
        cs: F('roof'),
        light: 15,
        wall: W('iron'),
        up: W('edge'),
        lo: W('step'),
        tie: true,
        ...o,
      };
    M.room([a, m(a, b, 0.4), m(d, c, 0.4), d], { ...base, f: o.f0 ?? f, c: (o.f0 ?? f) + 104 });
    const leaf = M.room([m(a, b, 0.4), m(a, b, 0.6), m(d, c, 0.6), m(d, c, 0.4)], {
      ...base,
      c: f,
      top: f + 100,
      up: o.leaf || W('door'),
      door: true,
    });
    M.room([m(a, b, 0.6), b, c, m(d, c, 0.6)], { ...base, f: o.f1 ?? f, c: (o.f1 ?? f) + 104 });
    doors.push({
      room: leaf,
      open: 0,
      lock: o.lock || null,
      x: (a[0] + b[0] + c[0] + d[0]) / 4,
      y: (a[1] + b[1] + c[1] + d[1]) / 4,
    });
    return leaf;
  };
  // a stretch of wall that is not one
  const hidden = (pts, room, name) => {
    const leaf = M.room(pts, { ...room, c: room.f, top: 108, door: true, up: room.wall, tie: true }),
      [p, , q] = pts;
    doors.push({ room: leaf, open: 0, lock: null, secret: name, x: (p[0] + q[0]) / 2, y: (p[1] + q[1]) / 2 });
  }; /* a G, all seven strokes; own says what is different about each */
  const gee = (Z, o, own = {}) => {
    const g = {},
      r = (n, pts) => (g[n] = M.room(Z(pts), { ...o, ...own[n] }));
    r('tl', [
      [120, 0],
      [250, 0],
      [250, 176],
      [176, 250],
      [0, 250],
      [0, 120],
    ]);
    r('top', [
      [250, 0],
      [660, 0],
      [660, 176],
      [250, 176],
    ]);
    r('left', [
      [0, 250],
      [176, 250],
      [176, 710],
      [0, 710],
    ]);
    r('bl', [
      [0, 710],
      [176, 710],
      [250, 784],
      [250, 960],
      [120, 960],
      [0, 840],
    ]);
    r('bottom', [
      [250, 784],
      [430, 784],
      [430, 960],
      [250, 960],
    ]);
    r('br', [
      [430, 784],
      [504, 710],
      [680, 710],
      [680, 840],
      [560, 960],
      [430, 960],
    ]);
    r('right', [
      [504, 640],
      [680, 640],
      [680, 710],
      [504, 710],
    ]);
    r('tongue', [
      [350, 480],
      [680, 480],
      [680, 640],
      [504, 640],
      [350, 640],
    ]);
    return g;
  };
  return { lamp, lampAbove, inset, slime, crate, doorway, hidden, gee };
}
