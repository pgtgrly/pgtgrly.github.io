/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// Curved patches share edges. Store one vertex per grid point and only the small index list twice around each quad.
export function clay() {
  const data = [],
    indices = [];
  function grid(nx, ny, f) {
    const base = data.length / 10;
    for (let y = 0; y <= ny; y++) {
      for (let x = 0; x <= nx; x++) {
        const a = base + x + (nx + 1) * y;
        const [p, n, uv, joint = 1, clay = 0] = f(x / nx, y / ny, x, y);
        data.push(...p, ...n, ...uv, joint, clay);
        if (x && y) {
          const b = a - nx - 1;
          indices.push(b - 1, b, a, a, a - 1, b - 1);
        }
      }
    }
  }
  return { grid, data, indices };
}

export function tile() {
  const mesh = clay();
  mesh.grid(1, 1, (u, v) => [
    [u * 2 - 1, v * 2 - 1, 0],
    [0, 0, 1],
    [u, v],
  ]);
  return mesh;
}
