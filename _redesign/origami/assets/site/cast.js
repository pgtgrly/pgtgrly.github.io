/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// How Botch and Fetch are folded. Each part is a square sheet of its own; only Botch's head is the big one that the whole page is about.
// The screens are the back of the paper: fold the edges of a sheet over and it has a frame in its other colour.
import { Sheet } from './fold.js';

const HALF = Math.SQRT1_2, // half the side of a sheet that lies straight
  OUT = 0.99; // a place near the edge of the paper
const flat = () => new Sheet(-1, 45), // inside up, straight
  both = (f) => [1, -1].forEach(f);

// a fold right across, at x or at y, of everything outside it. way: 1 over the front, -1 behind
const across = (o, y, way) => o.beyond([0, y * 2], [-1, y], [1, y], way),
  down = (o, x, way) => o.beyond([x * 2, 0], [x, -1], [x, 1], way),
  // the four corners of a box w by h, cut off by c
  corners = (o, w, h, c, way = -1) =>
    both((i) => both((j) => o.beyond([i * w, j * h], [i * (w - c), j * h], [i * w, j * (h - c)], way)));

// the paper bends a little, so that it does not lie dead flat
const round = (s, list, tag = 'round') =>
  s.step((o) => {
    for (const [x, a] of list)
      both((q) => o.beyond([q * OUT, 0], [q * x, 0], [q * x, 1], -1, 'over', a, tag));
  });

/* a box with a frame: w, h: how big it is, half of it. hem: how wide the frame is at the top and at the sides. c: its corners */
function framed(w, h, [top, side], c) {
  const s = flat(),
    roll = (cut, at, hem) => (o) => both((q) => HALF - at > hem + 0.02 && cut(o, q * (at + hem), 1));
  if (HALF - h > top + 0.02) s.step(roll(across, h, top));
  s.step((o) => both((q) => across(o, q * h, 1)));
  if (HALF - w > side + 0.02) s.step(roll(down, w, side));
  s.step((o) => both((q) => down(o, q * w, 1)));
  return s.step((o) => corners(o, w, h, c));
}

export const CAST = {
  // Botch: his screen has the navy side of the sheet, his face an orange frame
  botch: () =>
    round(framed(0.6, 0.5, [0.115, 0.107], 0.15), [
      [0.44, 11],
      [0.2, 8],
    ]),
  tummy: () =>
    round(framed(0.4, 0.46, [0.12, 0.13], 0.2), [
      [0.22, 14],
      [0.08, 9],
    ]),
  // an ear, a foot or a paw: a small sheet with its corners tucked behind it
  pad() {
    const s = new Sheet(1, 45);
    s.step((o) => corners(o, HALF, HALF, 0.42));
    return s.step((o) => o.fold([0, 0.05], [-1, 0.02], [1, 0.02], -1));
  },
  // a strip with a bend in it: an arm, a tail, an antenna
  strip() {
    const s = flat();
    s.step((o) => both((q) => down(o, q * 0.4, 1)));
    s.step((o) => both((q) => down(o, q * 0.12, 1)));
    return s.step((o) => o.beyond([0, 0.7], [-0.5, -0.12], [0.5, 0.22], -1));
  },
  // the paper cup everybody has folded once
  cup() {
    const s = new Sheet(-1),
      rim = 2 - Math.SQRT2, // how high its edge is
      foot = 0.1716; // half as wide as its bottom
    s.step((o) => o.fold([0, -OUT], [-1, 0], [1, 0], 1));
    for (const q of [1, -1]) s.step((o) => o.beyond([q, 0], [q * foot, 0], [q * (1 - rim), rim], 1));
    return s.step((o) => o.fold([0, -OUT], [-1, rim], [1, rim], 1).fold([0, OUT], [-1, rim], [1, rim], -1));
  },
  // Fetch sitting: a kite, blunt at both ends
  coat() {
    const s = new Sheet(-1);
    s.step((o) => both((q) => o.beyond([q, 0], [0, 1], [q * 0.4142, 0], 1)));
    s.step((o) => o.beyond([0, 1], [-1, 0.42], [1, 0.42], -1));
    s.step((o) => o.beyond([0, -1], [-1, -0.42], [1, -0.42], -1));
    return round(s, [
      [0.2, 12],
      [0.07, 9],
    ]);
  },
  // his ear hangs: a triangle, folded over at the top
  ear() {
    const s = new Sheet(1);
    s.step((o) => both((q) => o.beyond([q, 0], [0, -1], [q * 0.42, 0], -1)));
    s.step((o) => o.beyond([0, -1], [-1, -0.66], [1, -0.66], -1));
    return s.step((o) => o.beyond([0, 1], [-1, 0.36], [1, 0.2], 1));
  },
  fetch: () =>
    round(framed(0.5, 0.42, [0.09, 0.1], 0.13), [
      [0.36, 11],
      [0.14, 8],
    ]),
};
