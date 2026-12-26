/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// A numbering machine, the kind that gives every note its own number: wheels with six faces, the frame they turn in, and a
// plate to jump on.
import { TAU } from './gl.js';
import { box, pile, skin, spin } from './forms.js';

// kind 3 is a face for a letter. Which letter is on it can change while nobody can see it, so the face only knows its place
const face = (o, i, w, h, z, a) => {
  const [c, s, st] = [Math.cos(a), Math.sin(a), o.v.length / 12];
  for (const [x, y] of [
    [-1, -1],
    [1, -1],
    [1, 1],
    [-1, 1],
  ]) {
    const Y = (y * h) / 2;
    o.v.push(
      (x * w) / 2,
      Y * c + z * s,
      z * c - Y * s,
      0,
      s,
      c,
      (x * w) / 2,
      Y,
      3,
      i,
      x / 2 + 0.5,
      y / 2 + 0.5,
    );
  }
  o.i.push(st, st + 2, st + 1, st, st + 3, st + 2);
};
export const FACES = 6;
export const STEP = TAU / FACES;
export const drum = (a) => {
  const o = pile();
  for (let i = 0; i < FACES; i++) face(o, i, a * 0.99, a * 0.99, a * 0.866, i * STEP);
  for (const s of [-1, 1])
    skin(
      o,
      (u, v) => {
        const t = -v * TAU + TAU / 12;
        return [s * a * 0.5, Math.cos(t) * a * u * 0.999, Math.sin(t) * a * u * 0.999];
      },
      5,
      6,
      { tone: 0.8, flip: s < 0 },
    );
  return o;
};
// a letter that has come off its wheel
export const tile = (a, late) => {
  const o = pile();
  face(o, 0, a, a, a * 0.21, 0);
  face(o, 0, a, a, a * 0.21, Math.PI);
  box(o, [0, 0, 0], [a * 0.9, a * 0.9, a * 0.4], { kind: late ? 0 : 1, tone: 1.1 }, a * 0.12);
  return o;
};
export const wide = (a, n) => a * (n * 1.02 + 0.02);
export const PLATE = 1.3; // the middle of the plate, from the end of the wheels, in wheels
export const housing = (a, n) => {
  const o = pile();
  const w = wide(a, n);
  const y = -a * 1.14;
  for (const s of [-1, 1]) {
    box(o, [s * (w / 2 + a * 0.13), -a * 0.06, 0], [a * 0.24, a * 2.12, a * 1.5], { tone: 0.92 }, a * 0.06);
    spin(
      o,
      [
        [0, 0],
        [0, 0.3],
        [0.05, 0.33],
        [0.12, 0.3],
        [0.14, 0.12],
        [0.24, 0.1],
        [0.24, 0],
      ].map((p) => p.map((v) => v * a)),
      [s * (w / 2 + a * 0.25), 0, a * 0.1],
      [s, 0, 0],
      { tone: 0.8 },
      26,
    );
    // two bolts through the top
    spin(
      o,
      [
        [0, 0],
        [0, 0.1],
        [0.08, 0.1],
        [0.1, 0.07],
        [0.1, 0],
      ].map((p) => p.map((v) => v * a)),
      [s * (w / 2 + a * 0.13), a * 1.12, a * 0.3],
      [0, 1, 0],
      { tone: 0.7 },
      14,
    );
  }
  box(o, [0, y, a * 0.1], [w + a * 0.92, a * 0.22, a * 1.9], { tone: 0.85 }, a * 0.06);
  box(o, [0, a * 1.06, a * 0.2], [w + a * 0.62, a * 0.15, a * 0.9], { tone: 0.95 }, a * 0.05);
  box(o, [0, a * 1.142, a * 0.36], [a * 0.95, a * 0.012, a * 0.12], { kind: 8 }, 1); // a slot for coins
  for (const s of [-1, 1])
    box(o, [0, s * a * 0.6, a * 0.93], [w, a * 0.1, a * 0.08], { tone: 1.05 }, a * 0.03);
  box(o, [w / 2 + a * 1.3, y, a * 0.1], [a * 1.72, a * 0.22, a * 1.5], { tone: 0.85 }, a * 0.06);
  return o;
};
// where somebody stands to make the wheels turn. Its top is at 0
export const plate = (a) => {
  const o = pile();
  box(o, [0, -a * 0.08, a * 0.1], [a * 1.5, a * 0.16, a * 1.3], { tone: 0.95 }, a * 0.05);
  const post = [
    [0, a * 0.2],
    [a * 0.3, a * 0.2],
  ];
  spin(o, post, [0, -a * 0.46, a * 0.1], [0, 1, 0], { tone: 0.65 }, 18);
  return o;
};
