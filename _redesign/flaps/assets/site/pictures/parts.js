/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// Shapes that more than one picture needs.
export const TAU = Math.PI * 2;

export const gem = (k, X, Y, s, t = 0) =>
  k.at(X, Y, t, s, () => {
    const top = [
      [-0.62, -0.42],
      [-0.3, -0.72],
      [0.3, -0.72],
      [0.62, -0.42],
    ];
    k.poly([...top, [0, 0.72]], 'wine');
    k.poly(
      [
        [-0.62, -0.42],
        [-0.3, -0.72],
        [-0.18, -0.42],
      ],
      'coral',
    )
      .poly(
        [
          [-0.3, -0.72],
          [0.3, -0.72],
          [0.18, -0.42],
          [-0.18, -0.42],
        ],
        'peach',
      )
      .poly(
        [
          [0.3, -0.72],
          [0.62, -0.42],
          [0.18, -0.42],
        ],
        'coral',
      )
      .poly(
        [
          [-0.62, -0.42],
          [-0.18, -0.42],
          [0, 0.72],
        ],
        'rust',
      )
      .poly(
        [
          [-0.18, -0.42],
          [0.18, -0.42],
          [0, 0.72],
        ],
        'coral',
      )
      .poly(
        [
          [0.18, -0.42],
          [0.62, -0.42],
          [0, 0.72],
        ],
        'wine',
      );
  });
export const sunrays = (k, X, Y, r0, r1, n, c, t, w = 0.5) => {
  for (let i = 0; i < n; i++) {
    const a = ((i + t) / n) * TAU,
      d = (Math.PI / n) * w;
    k.poly(
      [
        [X + Math.cos(a - d) * r0, Y + Math.sin(a - d) * r0],
        [X + Math.cos(a - d) * r1, Y + Math.sin(a - d) * r1],
        [X + Math.cos(a + d) * r1, Y + Math.sin(a + d) * r1],
        [X + Math.cos(a + d) * r0, Y + Math.sin(a + d) * r0],
      ],
      c,
    );
  }
};
export const cog = (k, X, Y, r, n, t, c, face, hub) => {
  const p = [];
  for (let i = 0; i < n; i++)
    for (const [a, q] of [
      [-0.27, 1],
      [-0.17, 1.16],
      [0.17, 1.16],
      [0.27, 1],
    ]) {
      const b = ((i + a + t) / n) * TAU;
      p.push([X + Math.cos(b) * r * q, Y + Math.sin(b) * r * q]);
    }
  k.poly(p, c);
  k.disc(X, Y, r * 0.74, face);
  for (let i = 0; i < 5; i++) {
    const b = (i / 5 + t / n) * TAU;
    k.disc(X + Math.cos(b) * r * 0.47, Y + Math.sin(b) * r * 0.47, r * 0.155, hub);
  }
  k.disc(X, Y, r * 0.2, hub);
};
