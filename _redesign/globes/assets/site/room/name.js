/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// The name on the wall: copper pipe bent into letters, and along it as many globes as there are other worlds.
import * as T from '../kit/three.min.js';
import { write } from '../kit/strokes.js';
import { V, at, can, join, mesh, paint, pipe } from '../kit/geo.js';

// n places spread evenly over the strokes of some written letters: start at the ends, keep taking the point farthest
// from all the others, then let each settle in the middle of the stretch that is nearest to it
export function spread(strokes, n, holes) {
  const P = [];
  for (const s of strokes)
    for (let i = 1; i < s.length; i++) {
      const [[a, b], [c, d]] = [s[i - 1], s[i]];
      const k = Math.max(1, Math.ceil(Math.hypot(c - a, d - b) / 0.06));
      for (let j = i === 1 ? 0 : 1; j <= k; j++) P.push([a + ((c - a) * j) / k, b + ((d - b) * j) / k]);
    }
  // The first number pins these marks to one specific length of
  // copper. A new count of globes, or a different length of pipe,
  // always gets its own full layout.
  const known = holes?.[0] === P.length && holes.length === n + 1;
  const at = known ? holes.slice(1).map((i) => P[i]) : relax(P, n);
  const wide = at.map(([a, b], i) => {
    let d = Infinity;
    for (let k = 0; k < n; k++)
      if (k !== i) {
        const p = at[k];
        d = Math.min(d, (a - p[0]) ** 2 + (b - p[1]) ** 2);
      }
    return Math.sqrt(d) / 2;
  });
  return { at, wide, holes: known ? holes : [P.length, ...at.map((p) => P.indexOf(p))] };
}

// Relax the centres in place. Reuse the accumulators for every pass.
function relax(P, n) {
  const N = P.length,
    near = new Float64Array(N).fill(Infinity);
  const centres = Array(n),
    sx = new Float64Array(n),
    sy = new Float64Array(n),
    counts = new Uint32Array(n);
  let best = 0;
  for (let k = 0; k < n; k++) {
    const [a, b] = (centres[k] = P[best]);
    best = 0;
    for (let i = 0; i < N; i++) {
      const x = P[i][0] - a,
        y = P[i][1] - b;
      near[i] = Math.min(near[i], x * x + y * y);
      if (near[i] > near[best]) best = i;
    }
  }
  for (let round = 0; round < 14; round++) {
    sx.fill(0);
    sy.fill(0);
    counts.fill(0);
    for (const [x, y] of P) {
      let d = Infinity,
        pick = 0;
      for (let j = 0; j < n; j++) {
        const dx = x - centres[j][0],
          dy = y - centres[j][1],
          q = dx * dx + dy * dy;
        if (q < d) {
          d = q;
          pick = j;
        }
      }
      counts[pick]++;
      sx[pick] += x;
      sy[pick] += y;
    }
    let changed = false;
    for (let j = 0; j < n; j++) {
      if (!counts[j]) continue;
      const x = sx[j] / counts[j],
        y = sy[j] / counts[j];
      let d = Infinity,
        pick = 0;
      for (let i = 0; i < N; i++) {
        const dx = x - P[i][0],
          dy = y - P[i][1],
          q = dx * dx + dy * dy;
        if (q < d) {
          d = q;
          pick = i;
        }
      }
      changed ||= centres[j] !== P[pick];
      centres[j] = P[pick];
    }
    if (!changed) break;
  }
  return centres;
}

export const lettering = (name, narrow) => {
  const words = name.toUpperCase().split(/\s+/);
  const text = write(words, {
    height: narrow ? 6 : 5.2,
    gap: narrow ? 0.36 : 0.3,
    lead: narrow ? 1.37 : 1.3,
  });
  // Condense the copper strokes before distributing the glass. The globes stay round.
  const k = Math.min(1, (narrow ? 21.5 : 34) / text.box.w);
  for (const stroke of text.strokes) for (const p of stroke) p[0] *= k;
  for (const c of text.letters) {
    c.x *= k;
    c.w *= k;
  }
  text.box.w *= k;
  return text;
};

export function nameOnTheWall(w, M, name, n, notches) {
  const text = lettering(name, w.narrow);
  const low = 1.9; // how high the last line ends
  const mid = low + text.box.h / 2;
  const holes = notches?.name === name ? notches[w.narrow ? 'narrow' : 'wide'] : null;
  const { at: places, wide } = spread(text.strokes, n, holes);
  const middle = [...wide].sort((a, b) => a - b)[n >> 1];
  const size = wide.map((d) => Math.min(d, middle * 1.16, 0.95) * 0.99); // each as large as its neighbour lets it be
  const copper = text.strokes.map((s) =>
    pipe(
      s.map(([x, y]) => V(x, y + mid, 0.42)),
      0.17,
      w.spare ? 6 : w.phone ? 8 : 10,
      Math.max(6, s.length * 3),
    ),
  );
  const clips = [];
  places.forEach(([x, y], i) => {
    const r = size[i];
    clips.push(
      paint(
        at(
          new T.TorusGeometry(
            r * 0.62,
            0.05,
            w.spare ? 5 : w.phone ? 6 : 8,
            w.spare ? 12 : w.phone ? 16 : 22,
          ),
          x,
          y + mid,
          0.62,
        ),
        '#c9963a',
        0.3,
        1,
      ),
      paint(
        at(can(r * 0.5, r * 0.6, 0.2, w.spare ? 10 : w.phone ? 14 : 18), x, y + mid, 0.52, Math.PI / 2),
        '#a8762c',
        0.36,
        1,
      ),
    );
  });
  const g = new T.Group();
  g.add(
    mesh(paint(join(copper), '#b8623a', 0.3, 1), M.copper),
    mesh(join(clips), M.small, { cast: !w.spare }),
  );
  w.scene.add(g);
  return {
    group: g,
    box: { ...text.box, y: mid },
    globes: places.map(([x, y], i) => ({ x, y: y + mid, z: 0.5 + size[i], r: size[i] })),
  };
}
