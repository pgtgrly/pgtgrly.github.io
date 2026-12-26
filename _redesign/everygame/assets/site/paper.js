/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// What the machines without a graphics chip share: a small field of dots laid over the window, and drawings written as text.
// A grid of square dots, `per` of them to one block of the name, so that letters and dots always line up. The middle of the court is an edge between two dots.
// With `cell`, the field is made of squares of that many dots, and the letters start on the edge of one.
export function grid(view, per, cell = 1) {
  const dot = view.name.bw / per;
  const w = Math.ceil(view.W / dot / 2 / cell) * 2 * cell + 2 * cell;
  const h = (Math.ceil(view.H / dot / cell) + 1) * cell;
  const x = view.cx - (w / 2) * dot;
  // rows start where the name starts
  const up = Math.ceil(view.name.y / dot / cell) * cell;
  const y = view.name.y - up * dot;
  return {
    dot,
    w,
    h,
    x,
    y,
    col: (px) => (px - x) / dot,
    row: (py) => (py - y) / dot,
    // where that field lies on the window
    cover: { x, y, w: w * dot, h: h * dot, cols: w, rows: h },
  };
}
// how many dots make one block of the name: fewer when all ten letters share a narrow screen
export const per = (view, usual, narrow) => (view.strips && view.tall > 0.5 ? narrow : usual);
export const sharp = Math.round;

// a drawing: rows of signs. Kept as numbers, 0 where nothing is.
export const drawing = (text, signs) => {
  const rows = text.trim().split(/\s*\n\s*/);
  const w = Math.max(...rows.map((r) => r.length));
  const px = new Uint8Array(w * rows.length);
  rows.forEach((r, y) => [...r].forEach((c, x) => (px[y * w + x] = Math.max(0, signs.indexOf(c)))));
  return { w, h: rows.length, px };
};
