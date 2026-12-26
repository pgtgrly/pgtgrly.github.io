/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// The meshes that everything on the ground is bent out of. Each corner is [along, round, part], and the shaders do the rest.
const flat = (list) => new Float32Array(list.flat(2));

// a skin of rows times n squares. at: the corner at (row, column)
const skin = (rows, n, at) => {
  const out = [];
  for (let i = 0; i < rows; i++)
    for (let j = 0; j < n; j++)
      out.push(at(i, j), at(i + 1, j), at(i, j + 1), at(i, j + 1), at(i + 1, j), at(i + 1, j + 1));
  return out;
};
const tube = (part, rows, n) => skin(rows, n, (a, b) => [a / rows, (b / n) * Math.PI * 2, part]);
const ball = skin(10, 14, (a, b) => {
  const f = (a / 10) * Math.PI,
    t = (b / 14) * Math.PI * 2;
  return [Math.sin(f) * Math.cos(t), Math.sin(f) * Math.sin(t), Math.cos(f)];
});
const cube = [0, 1, 2].flatMap((x) =>
  [-1, 1].flatMap((side) =>
    skin(1, 1, (u, v) => {
      const p = [0, 0, 0];
      p[x] = side;
      p[(x + 1) % 3] = u * 2 - 1;
      p[(x + 2) % 3] = v * 2 - 1;
      return p;
    }),
  ),
);
export const shapes = (small) => ({
  oat: flat(tube(1, small ? 44 : 64, small ? 60 : 88)),
  flake: flat(tube(1, 22, 30)),
  body: flat([tube(0, 8, 8), tube(1, small ? 20 : 30, small ? 28 : 42)].flat()), // a stalk and a head
  far: flat([tube(0, 4, 6), tube(1, 12, 18)].flat()), // the same, further away
  bead: flat(tube(1, 12, 16)),
  ball: flat(ball),
  cube: flat(cube),
  cord: flat(tube(1, 200, 16)),
});
// the net that the ground is made of: nx wide, ny deep. The shader sets the rows further apart the further away they are
export const net = (nx, ny) => {
  const points = new Float32Array((nx + 1) * (ny + 1) * 2),
    order = new Uint32Array(nx * ny * 6);
  for (let j = 0, k = 0; j <= ny; j++)
    for (let i = 0; i <= nx; i++) {
      points[k++] = (i / nx) * 2 - 1;
      points[k++] = j / ny;
    }
  for (let j = 0, k = 0; j < ny; j++)
    for (let i = 0; i < nx; i++, k += 6) {
      const a = j * (nx + 1) + i,
        b = a + nx + 1;
      order.set([a, a + 1, b, a + 1, b + 1, b], k);
    }
  return { points, order };
};
