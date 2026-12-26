/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// The shapes every model here is built from: a rounded box (also a ball, a pill, a plate), a can, a bowl and a thin stick.
// Every point is a corner of the shape and a direction; the size and the roundness come later, one set for each part.

const TURNS = 36;

function box() {
  const at = [];
  const steps = [
    [-1, -1],
    [-1, -0.66],
    [-1, -0.33],
    [-1, 0],
    [1, 0],
    [1, 0.33],
    [1, 0.66],
    [1, 1],
  ]; // which corner, and how far round it (in eighths of a turn)
  const n = steps.length;
  for (let axis = 0; axis < 3; axis++)
    for (const side of [-1, 1]) {
      const grid = steps.map(([cv, v]) =>
        steps.map(([cu, u]) => {
          const p = [0, 0, 0];
          const c = [0, 0, 0];
          p[axis] = side;
          c[axis] = side;
          p[(axis + 1) % 3] = Math.tan((u * Math.PI) / 4);
          p[(axis + 2) % 3] = Math.tan((v * Math.PI) / 4);
          c[(axis + 1) % 3] = cu;
          c[(axis + 2) % 3] = cv;
          const l = Math.hypot(...p);
          return [...c, ...p.map((q) => q / l)];
        }),
      );
      for (let j = 0; j < n - 1; j++)
        for (let i = 0; i < n - 1; i++) {
          const [a, b, c, d] = [grid[j][i], grid[j][i + 1], grid[j + 1][i + 1], grid[j + 1][i]];
          at.push(...(side > 0 ? [a, b, c, a, c, d] : [a, c, b, a, d, c]));
        }
    }
  return at.flat();
}

// a line turned round the upright axis: each stop is [how far out, how high, which way it faces: out, up]
function turned(line, turns = TURNS) {
  const at = [];
  const put = ([r, y, out, up], k) => {
    const [c, s] = [Math.cos((k / turns) * 2 * Math.PI), Math.sin((k / turns) * 2 * Math.PI)];
    return [r * c, y, r * s, out * c, up, out * s];
  };
  for (let i = 0; i < line.length - 1; i++)
    for (let k = 0; k < turns; k++) {
      const [a, b, c, d] = [
        put(line[i], k),
        put(line[i], k + 1),
        put(line[i + 1], k + 1),
        put(line[i + 1], k),
      ];
      at.push(a, c, b, a, d, c);
    }
  return at.flat();
}

function can() {
  const bend = (y) =>
    [0, 0.25, 0.5, 0.75, 1].map((q) => [1, y, Math.cos((q * Math.PI) / 2), y * Math.sin((q * Math.PI) / 2)]);
  return turned([[0, -1, 0, -1], ...bend(-1).reverse(), ...bend(1), [0, 1, 0, 1]]);
}

// a thin rod with six sides, for long lines of light
function stick() {
  return turned(
    [
      [0, -1, 0, -1],
      [1, -1, 1, 0],
      [1, 1, 1, 0],
      [0, 1, 0, 1],
    ],
    6,
  );
}

function bowl() {
  const rings = Array.from({ length: 11 }, (_, i) => i / 10);
  const inside = rings.map((r) => [r, r * r, -2 * r, 1]);
  const outside = rings.map((r) => [r, r * r - 0.05, 2 * r, -1]);
  return turned([...inside].reverse()).concat(turned(outside));
}

export const SHAPES = ['box', 'can', 'bowl', 'stick'];

export function points() {
  const all = [box(), can(), bowl(), stick()];
  let first = 0;
  const from = {};
  SHAPES.forEach((s, i) => {
    from[s] = { first, count: all[i].length / 6 };
    first += from[s].count;
  });
  return { data: new Float32Array(all.flat()), from };
}
