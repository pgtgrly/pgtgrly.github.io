/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// Where we look from, and the geometry of two eyes: both look straight ahead and never cross. What makes them meet at the glass is only that each picture is moved sideways, so nothing is ever higher in one eye than in the other.
import { LINES } from './tube.js';

const APART = 0.064; // metres between two eyes
const MOST = 0.04; // of a picture's width: nothing far away may stand further apart than this

/** A turn first round the upright axis, then up or down, then to one side. As three rows: what is to the right of us, above us, and ahead. */
export function turned(yaw = 0, pitch = 0, roll = 0) {
  const [cy, sy, cp, sp, cr, sr] = [yaw, pitch, roll].flatMap((a) => [Math.cos(a), Math.sin(a)]);
  const right = [cy, 0, -sy];
  const up = [-sy * sp, cp, -cy * sp];
  const ahead = [sy * cp, sp, cy * cp];
  return [right.map((v, i) => v * cr + up[i] * sr), up.map((v, i) => v * cr - right[i] * sr), ahead];
}

/**
 * at: [x, y, z] of the head; way: turned(…); lens: half the height of the picture at distance 1; columns: how many the picture has.
 * ratio: how wide a lamp is for its height. push, lift: how far the middle of the view is moved to the right and down, in parts of the picture.
 * side: -1 the left eye, 1 the right one, 0 between them. glass: how far away the glass seems to be. unit: metres to one unit, which says how large the world is.
 */
export function eyeAt({
  at,
  way,
  lens,
  columns,
  ratio = 0.6,
  side = 0,
  glass = 4,
  unit = 1,
  lift = 0,
  push = 0,
}) {
  const fy = LINES / 2 / lens;
  const fx = fy / ratio;
  // half the distance of the eyes: as in life, but never more than what is comfortable
  const half = Math.min(APART / unit / 2, ((MOST * columns) / fx / 2) * glass);
  const off = half * side;
  return {
    at: at.map((v, i) => v + way[0][i] * off),
    way,
    fx,
    fy,
    cx: columns / 2 + (off * fx) / glass + push * columns,
    cy: LINES / 2 + lift * LINES,
    half,
  };
}

/** Things have a frame of their own: this one says where a place in it is for the eye. */
export function seenBy(eye, { at = [0, 0, 0], way = null, grow = 1 } = {}) {
  const o = at.map((v, i) => v - eye.at[i]);
  const rows = eye.way.map((e) => {
    const m = way
      ? [0, 1, 2].map((i) => (e[0] * way[i][0] + e[1] * way[i][1] + e[2] * way[i][2]) * grow)
      : e.map((v) => v * grow);
    return [...m, e[0] * o[0] + e[1] * o[1] + e[2] * o[2]];
  });
  const [r, u, a] = rows;
  return (p) => [
    r[0] * p[0] + r[1] * p[1] + r[2] * p[2] + r[3],
    u[0] * p[0] + u[1] * p[1] + u[2] * p[2] + u[3],
    a[0] * p[0] + a[1] * p[1] + a[2] * p[2] + a[3],
  ];
}
/** Something that hangs on something else: where it stands once that has been put in its place. */
export function nest(on, { at = [0, 0, 0], way = null, grow = 1 }) {
  const { at: o = [0, 0, 0], way: w = turned(), grow: g = 1 } = on;
  const mix = (v) => [0, 1, 2].map((i) => v[0] * w[0][i] + v[1] * w[1][i] + v[2] * w[2][i]);
  return { at: mix(at).map((v, i) => o[i] + v * g), way: way ? way.map(mix) : w, grow: g * grow };
}
