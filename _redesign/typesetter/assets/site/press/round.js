/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// A round line through some places, as many small pieces of 4 px: [x, y, which way it goes]
export function round(places) {
  const out = [];
  let owed = 0,
    was = places[0];
  for (let i = 0; i < places.length - 1; i++) {
    const [a, b, c, d] = [
      places[i - 1] ?? places[i],
      places[i],
      places[i + 1],
      places[i + 2] ?? places[i + 1],
    ];
    for (let k = 1; k <= 60; k++) {
      const t = k / 60,
        to = [0, 1].map(
          (n) =>
            0.5 *
            (2 * b[n] +
              (c[n] - a[n]) * t +
              (2 * a[n] - 5 * b[n] + 4 * c[n] - d[n]) * t * t +
              (3 * b[n] - a[n] - 3 * c[n] + d[n]) * t ** 3),
        );
      owed += Math.hypot(to[0] - was[0], to[1] - was[1]);
      if (owed >= 4) {
        owed = 0;
        out.push([...to, Math.atan2(to[1] - was[1], to[0] - was[0])]);
      }
      was = to;
    }
  }
  return out;
}
