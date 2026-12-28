/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// Small signal-specific embroideries move with the clew and the pull of the wind.
import { sin, cos, place, oval, brush, TAU } from './paintbox.js';
import { ink, blue, gold, lemon, sun, wake, sail, vermillion, gleam, dash } from './ink.js';

// The field pulls ring fasteners into the two ends of the magnet.
function rings(c, t, gust) {
  for (let j = 0; j < 8; j++) {
    const side = j % 2 ? -1 : 1;
    const p = (t * 0.53 + 0.309 * j) % 1;
    const a = (1 - p) ** 2;
    const x = side * (81 + 85 * a);
    const y = -91 + a * (135 + 90 * sin(j * 0.99)) + 34 * gust * sin(j) - 35 * sin(p * 3.6);
    const r = (6 + 8 * sin(j + 1) ** 2) * (0.18 + 0.82 * sin(p * 3.14));
    oval(c, x, y, r, r * 0.85, lemon, 3 * p, ink, 3.2);
    oval(c, x, y, r * 0.43, r * 0.37, vermillion, 3 * p, ink, 1.6);
  }
  for (const side of [-1, 1]) {
    const d = 7 + 4 * cos(4 * t);
    dash(c, side * 106, -142, side * (116 + d), -153, lemon, 5);
    dash(c, side * 66, -137, side * 66, -144 - d, lemon, 5);
  }
}
// The stitched path is carried by the sail. The slider rides around it.
function starboard(c, t, gust) {
  const a = t * 1.42 + 0.32 * gust;
  place(c, 0, 1, -0.49, 1, () => {
    c.setLineDash([7, 9]);
    oval(c, 0, 0, 164, 129, null, 0, wake, 2.9);
    c.setLineDash([]);
    const x = 164 * cos(a),
      y = 129 * sin(a);
    oval(c, x, y, 13, 13, sun, 0, sail, 3);
    gleam(c, x - 4, y - 3, 10, sail);
  });
  for (let j = 0; j < 12; j++) {
    const a = 0.13 + (j * TAU) / 12;
    const r = 139 + 19 * sin(5 * j);
    gleam(c, r * cos(a), r * sin(a), 5.6 + 3.7 * cos(3 * t + j), sail);
  }
}
// Droplets ricochet off the slope of the sand. Two small rolls wash
// behind the big drop, which keeps its own silhouette above them.
function shower(c, t, gust) {
  for (let j = 0; j < 14; j++) {
    const side = j % 2 ? 1 : -1;
    const p = (0.57 * t + j * 0.417) % 1;
    const x = side * (68 + 47 * sin(j * 9) ** 2 + 44 * p);
    const y = -119 + 236 * p * p - 35 * gust * sin(j);
    const r = 0.24 + 0.84 * sin(p * 3.14);
    place(c, x, y, 0.19 * side, r, () => {
      brush(c, 'M0-14Q-12 2-9 8Q0 19 9 8Q12 2 0-14Z', j % 3 ? wake : sun, ink, 1.8);
      oval(c, -3, 5, 2.2, 3.8, sail);
    });
  }
  for (const side of [-1, 1]) {
    const y = 100 + 7 * cos(2 * t + side);
    dash(c, side * 113, y, side * 169, y, wake, 7.3);
    dash(c, side * 125, y + 12, side * 149, y + 12, lemon, 4);
  }
}
function sparks(c, t, gust) {
  for (let j = 0; j < 10; j++) {
    const a = -2.97 + j * 0.397;
    const beat = sin(3 * t + 0.65 * j);
    const r = 143 + 6 * beat + 12 * gust;
    const d = r + 12 + 11 * beat;
    dash(c, r * cos(a), r * sin(a), d * cos(a), d * sin(a), j % 3 ? sail : vermillion, 6);
  }
  for (const side of [-1, 1]) gleam(c, 137 * side, 63 + 11 * side, 14 + 5 * cos(t * 5 + side), lemon);
}
const trim = { attract: rings, orbit: starboard, pour: shower, pop: sparks };
export function embroidery(c, app, t, gust) {
  trim[app?.motion]?.(c, t, gust);
}
// New apps without a supplied device carry a ship's compass on the
// shared circular mark. Each has its own course through the harbour.
let previous, bearing;
export function bearingRose(c, app, t) {
  if (previous !== app) {
    const label = app.slug || app.name || '';
    let n = 9;
    for (const ch of label) n = (n * 19 + ch.codePointAt(0)) % 307;
    bearing = (n * TAU) / 307;
    previous = app;
  }
  for (let i = 0; i < 16; i++) {
    const a = (i * TAU) / 16;
    const r = i % 4 ? 98 : 83;
    dash(c, 109 * cos(a), 109 * sin(a), r * cos(a), r * sin(a), ink, i % 4 ? 3 : 7);
  }
  place(c, 0, 0, bearing + 0.12 * cos(2 * t), 1, () => {
    brush(c, 'M-95 0L0-26L95 0L0 26Z', blue, ink, 5);
    brush(c, 'M95 0L0-26V26Z', vermillion, ink, 5);
    brush(c, 'M0-26L95 0H0Z', gold);
    oval(c, 0, 0, 16, 16, sun, 0, ink, 4);
  });
}
