/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// The eye. It never turns, it only looks through a shifted window, so what stands upright stays upright. The plane z = 0 is
// the page: a thing there is exactly where the words are, in px, with x from the middle of the window and y down below zero.
export function view(W, H) {
  const D = 1.35 * Math.max(H, 0.8 * W),
    near = D * 0.045,
    far = D * 60;
  const v = {
    W,
    H,
    D,
    low: 0.12 * H, // how far below the window's upper edge the eye is
    get eye() {
      return [0, -v.low, D];
    },
    rows() {
      const a = 1 - (2 * v.low) / H;
      return [
        ...[(2 * D) / W, 0, 0, 0],
        ...[0, (2 * D) / H, -a, a * D + (2 * D * v.low) / H],
        ...[
          0,
          0,
          -(far + near) / (far - near),
          ((far + near) / (far - near)) * D - (2 * far * near) / (far - near),
        ],
        ...[0, 0, -1, D],
      ];
    },
    // from the place to the window, and back again onto the plane z
    see(x, y, z) {
      const k = D / (D - z);
      return [W / 2 + x * k, v.low + (-y - v.low) * k, k];
    },
    meets(sx, sy, z = 0) {
      const k = D / (D - z);
      return [(sx - W / 2) / k, -(v.low + (sy - v.low) / k), z];
    },
    // the height that is seen at sy, for something at z
    height: (sy, z) => -(v.low + (sy - v.low) * (1 - z / D)),
    // moved away from the eye by k: it looks the same from here
    away: (y, k) => -v.low + (y + v.low) * k,
  };
  return v;
}
