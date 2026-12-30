/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// Pigment, brush strokes and the small sheets used to print repeating details.
export const { sin, cos, hypot, PI, atan2, min, max, abs } = Math;
export const TAU = PI * 2;
export function random(seed) {
  let value = seed;
  return () => (value = (Math.imul(1664525, value) + 1013904223) >>> 0) / 4294967296;
}
export const clip = (x) => min(1, max(0, x));
export const mix = (a, b, t) => a + (b - a) * t;
export const ease = (t) => clip(t) ** 2 * (3 - 2 * clip(t));
function tiled(w, h, paint, d, options) {
  const tile = document.createElement('canvas');
  tile.width = Math.ceil(w * d);
  tile.height = Math.ceil(h * d);
  const c = tile.getContext('2d', options);
  c.scale(d, d);
  c.lineJoin = c.lineCap = 'round';
  paint(c);
  return tile;
}
// A tile that is painted once and drawn again and again. It must not ask for willReadFrequently: that keeps it in ordinary
// memory, and then it is sent to the graphics card again each time it is drawn, whole, also as a pattern.
export const paper = (w, h, paint, d = 1) => tiled(w, h, paint, d);
// A tile whose colours are read back with getImageData, there or in `paint`. If it is drawn afterwards as well, dry() it.
export const proof = (w, h, paint, d = 1) => tiled(w, h, paint, d, { willReadFrequently: true });
export function dry(tile) {
  const { width, height } = tile;
  const copy = tiled(width, height, (c) => c.drawImage(tile, 0, 0), 1);
  releasePaper(tile);
  return copy;
}
// A discarded drawing can keep its full backing store until the next
// garbage collection. Release the pixels on eviction and on resize.
export function releasePaper(tile) {
  if (tile) tile.width = tile.height = 0;
}

export function backedBy(draw, ...tiles) {
  draw.release = () => tiles.forEach(releasePaper);
  return draw;
}

// A crossfade needs both pages. Keep the most recently used one when
// preparing its neighbour so a quick reversal can reuse it immediately.
export function paperPair(paint) {
  let current, previous;
  function use(i) {
    if (current?.index === i) return current.tile;
    let next = previous;
    if (next?.index !== i) {
      // If the next paint fails, the released tile cannot be reused.
      previous = null;
      releasePaper(next?.tile);
      next = { index: i, tile: paint(i) };
    }
    previous = current;
    current = next;
    return current.tile;
  }
  use.release = () => {
    releasePaper(current?.tile);
    releasePaper(previous?.tile);
    current = previous = null;
  };
  return use;
}

export function place(c, x, y, a, k, draw) {
  c.save();
  c.translate(x, y);
  c.rotate(a);
  c.scale(k, k);
  draw();
  c.restore();
}
function colours(g, pigment) {
  pigment.forEach((p, i) => g.addColorStop(i / (pigment.length - 1), p));
  return g;
}
export const wash = (c, x, y, X, Y, ...inks) => colours(c.createLinearGradient(x, y, X, Y), inks);
export const bloom = (c, x, y, r, ...inks) => colours(c.createRadialGradient(x, y, 0, x, y, r), inks);
export function oval(c, x, y, rx, ry, fill, a = 0, edge, thick = 0.7) {
  c.beginPath();
  c.ellipse(x, y, rx, ry, a, 0, TAU);
  if (fill) {
    c.fillStyle = fill;
    c.fill();
  }
  if (edge) {
    c.lineWidth = thick;
    c.strokeStyle = edge;
    c.stroke();
  }
}
// Drawing the next frame should not mean parsing the same outline again.
// Keep short paths local to this page. Long lists of points and already
// built paths go through without a retained copy. Never hand a cached path
// to a caller that could add to it.
const paths = new Map();
const OUTLINES = 96;
function outline(shape) {
  if (typeof shape !== 'string') return shape;
  if (shape.length > 256) return new Path2D(shape);
  let path = paths.get(shape);
  if (!path) {
    path = new Path2D(shape);
    if (paths.size >= OUTLINES) paths.delete(paths.keys().next().value);
    paths.set(shape, path);
  }
  return path;
}
// Stroke the current path. Animated curves can change their control points
// each frame without building a new SVG string or retaining a Path2D.
export function stroke(c, ink, w = 1) {
  c.strokeStyle = ink;
  c.lineWidth = w;
  c.stroke();
}
export function line(c, shape, ink, w = 1) {
  c.strokeStyle = ink;
  c.lineWidth = w;
  c.stroke(outline(shape));
}
export function brush(c, shape, ink, edge, thick = 1) {
  const path = outline(shape);
  c.fillStyle = ink;
  c.fill(path);
  if (edge) line(c, path, edge, thick);
}
export function shadow(c, blur, x, y, colour = '#001a23a8') {
  c.shadowColor = colour;
  c.shadowBlur = blur;
  c.shadowOffsetX = x;
  c.shadowOffsetY = y;
}
export function spray(c, r, n, x, y, w, h, ink, radius) {
  c.fillStyle = ink;
  c.beginPath();
  for (let i = 0; i < n; i++) {
    const xx = x + w * r(),
      yy = y + h * r(),
      q = r() * radius;
    c.moveTo(xx, yy);
    c.arc(xx, yy, q, 0, TAU);
    // Limit the intersections a rasteriser has to sort before it can draw
    // the first specks. The large sheets may hold thousands of them.
    if ((i & 127) === 127) {
      c.fill();
      c.beginPath();
    }
  }
  c.fill();
}
