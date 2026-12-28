/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// A brass terrestrial globe. Longitude turns under the meridian while a geared carrier drives the little moon.

import { PI, TAU, min, max, sin, cos, abs, ease, oval, place, line, wash, bloom } from './paintbox.js';
import {
  gold,
  rose,
  silver,
  lake,
  pearl,
  garnet,
  shade,
  ivory,
  night,
  sheet,
  sphere,
  bolt,
  lens,
  arm,
  plate,
  turn,
  rim,
  marks,
  alloy,
  dash,
  sparkle,
} from './forge.js';
import { transmission } from './wheels.js';
import { planet } from './planets.js';

const R = 242,
  tilt = 0.36,
  quarter = PI * 0.5,
  degree = PI / 180;

// Lines of longitude and latitude scribed by hand for a small globe. Divide
// the long runs so even a coastline on the far limb curves with the sphere.
const outlines = [
  [
    -168, 67, -163, 72, -145, 70, -128, 68, -114, 72, -105, 68, -98, 70, -95, 78, -85, 68, -82, 64, -94, 61,
    -84, 54, -78, 57, -74, 63, -65, 59, -52, 48, -67, 46, -63, 42, -72, 41, -76, 35, -83, 28, -81, 25, -86,
    27, -90, 30, -96, 28, -99, 23, -96, 18, -91, 18, -88, 21, -85, 16, -79, 9, -77, 9, -84, 8, -93, 14, -100,
    16, -108, 21, -116, 30, -121, 36, -126, 48, -132, 54, -142, 60, -151, 58, -155, 55, -161, 56, -166, 62,
    -161, 65,
  ],
  [-76, 77, -64, 83, -31, 82, -15, 79, -18, 71, -29, 69, -42, 60, -48, 61, -56, 69, -62, 74],
  [-83, 72, -81, 77, -74, 75, -64, 69, -66, 65, -72, 67],
  [
    -78, 8, -72, 11, -66, 10, -60, 7, -53, 5, -50, 0, -42, -2, -34, -7, -36, -14, -39, -17, -42, -23, -47,
    -25, -55, -34, -62, -40, -67, -47, -66, -53, -71, -55, -75, -49, -74, -43, -72, -39, -73, -32, -70, -22,
    -74, -15, -81, -6, -80, 0,
  ],
  [
    -17, 14, -13, 23, -9, 29, -6, 35, 10, 37, 16, 32, 25, 32, 31, 31, 37, 19, 43, 12, 51, 11, 49, 5, 42, -2,
    41, -14, 36, -19, 32, -29, 25, -34, 16, -34, 12, -25, 10, -19, 12, -10, 8, -4, 9, 4, 3, 6, -3, 5, -10, 4,
    -15, 11,
  ],
  [44, -23, 45, -17, 49, -13, 50, -16, 47, -25],
  [
    -9, 37, -8, 44, -2, 44, -5, 49, 4, 52, 9, 54, 16, 55, 18, 61, 7, 58, 5, 62, 14, 68, 27, 71, 42, 68, 39,
    63, 50, 66, 55, 69, 71, 71, 82, 73, 103, 75, 114, 73, 128, 72, 140, 68, 132, 58, 133, 51, 139, 47, 139,
    42, 127, 40, 124, 37, 127, 35, 122, 32, 122, 28, 115, 22, 108, 21, 106, 13, 105, 9, 100, 12, 103, 4, 102,
    2, 97, 7, 96, 16, 92, 22, 84, 21, 80, 12, 77, 8, 73, 14, 71, 20, 64, 25, 57, 24, 53, 27, 51, 25, 57, 20,
    48, 14, 43, 13, 36, 29, 36, 35, 28, 38, 23, 42, 19, 41, 16, 37, 12, 42, 8, 45, 3, 42, -2, 38,
  ],
  [130, 69, 148, 72, 160, 69, 173, 68, 179, 65, 164, 60, 158, 50, 155, 56, 147, 59, 134, 57],
  [-7, 50, -3, 54, -6, 57, -2, 59, 0, 55, 2, 52, -2, 50],
  [-10, 51, -9, 55, -6, 54, -7, 51],
  [129, 33, 135, 36, 141, 40, 143, 45, 144, 41, 139, 35, 133, 33],
  [96, 5, 102, 2, 110, -6, 116, -8, 107, -8, 100, -5],
  [111, 4, 118, 6, 120, 1, 117, -4, 111, -3],
  [130, -1, 142, -4, 150, -8, 145, -10, 139, -8],
  [
    114, -23, 121, -19, 129, -14, 134, -12, 138, -17, 143, -12, 145, -16, 153, -26, 151, -33, 146, -38, 140,
    -36, 132, -32, 126, -32, 116, -35, 114, -29,
  ],
  [167, -46, 172, -41, 174, -36, 178, -38, 176, -42, 170, -47],
  [145, -41, 149, -41, 147, -44, 145, -43],
];
function station(outline) {
  let low = 360,
    high = -360;
  const points = [];
  for (let i = 0; i < outline.length; i += 2) {
    const lon = outline[i],
      lat = outline[i + 1];
    low = min(low, lon);
    high = max(high, lon);
    const dx = outline[(i + 2) % outline.length] - lon,
      dy = outline[(i + 3) % outline.length] - lat;
    const n = Math.ceil(max(abs(dx), abs(dy)) / 3.2);
    for (let j = 0; j < n; j++) {
      const p = degree * (lat + (j * dy) / n);
      points.push({ a: degree * (lon + (j * dx) / n), k: R * cos(p), y: -R * sin(p) });
    }
  }
  return { points, center: degree * (high + low) * 0.5, span: degree * (high - low) * 0.5 };
}
function shore(c, roll, maps) {
  const land = new Path2D();
  for (const { points, center, span } of maps) {
    let temp = roll;
    temp += TAU * Math.round((center - temp) / TAU);
    if (abs(center - temp) > quarter + span) continue;
    let start = true;
    for (const { a, k, y } of points) {
      const x = sin(max(-quarter, min(quarter, a - temp))) * k;
      if (start) land.moveTo(x, y);
      else land.lineTo(x, y);
      start = false;
    }
    land.closePath();
  }
  c.save();
  c.translate(2.3, 4.5);
  c.fillStyle = '#582e10';
  c.fill(land);
  line(c, land, shade, 2.5);
  c.restore();
  c.fillStyle = wash(
    c,
    -177,
    -170,
    188,
    201,
    '#ffe788',
    '#fff6ca',
    '#ffc261',
    '#d59440',
    '#b3732a',
    '#f7c36d',
  );
  c.fill(land);
  line(c, land, ivory, 1.95);
}
function latitude(c, roll) {
  const lines = new Path2D();
  for (let j = 0; j < 12; j++) {
    const lon = ((j * PI) / 12 - roll) % PI;
    const t = sin(lon - PI * Math.round(lon / PI));
    const w = abs(t) * R;
    if (w < 0.01) {
      lines.moveTo(0, -R);
      lines.lineTo(0, R);
    } else {
      lines.moveTo(0, -R);
      lines.ellipse(0, 0, w, R, 0, -quarter, quarter, t < 0);
    }
  }
  for (let j = -5; j <= 5; j++) {
    const p = (j * PI) / 12;
    lines.moveTo(-R * cos(p), -R * sin(p));
    lines.lineTo(R * cos(p), -R * sin(p));
  }
  line(c, lines, '#130d1c84', 2.1);
  c.save();
  c.translate(-1, -1);
  line(c, lines, '#fff3b97a', 1.23);
  c.restore();
  dash(c, -R, 0, R, 0, ivory, 2.15);
}
function enamel(c) {
  sphere(
    c,
    0,
    0,
    R,
    bloom(c, -82, -116, R * 1.38, '#ffffff00', '#fff5d000', '#171c363f', '#00092684', '#000817dd'),
  );
  sphere(
    c,
    0,
    0,
    R,
    bloom(c, 0, 0, R, '#40558e00', '#40558e00', '#132f5400', '#06395c0a', '#3fa8d013', '#79c7f74d'),
  );
  oval(c, -91, -125, 71, 41, wash(c, -89, -184, -75, -77, '#e3fffdcf', '#dbffff23', '#bce8ef00'), -0.56);
  sphere(c, 0, 0, R, null, turn(c, 0, 0, silver), 3.1);
}
function pedestal(c) {
  // A vertical post and a rack of fluted bronze feet.
  arm(c, 0, 117, 0, 387, 79);
  for (const n of [-1, 1]) {
    arm(c, n * 331, 30, n * 216, 387, 31, rose);
    arm(c, n * 316, 49, n * 16, 358, 48);
    lens(c, n * 316, 49, 24, lake);
    arm(c, n * 213, 383, n * 248, 383, 46);
  }
  for (let j = 0; j < 3; j++) {
    const x = 177 + j * 17;
    plate(c, -x, 337 + 17 * j, x * 2, 19, 6, alloy(c, -x, 234, x, 359), shade, 2);
  }
  plate(c, -153, 349, 306, 27, 5, night, ivory, 2.5);
  for (let j = -7; j <= 7; j++) bolt(c, j * 19, 362, 8, j * 0.18);
  lens(c, 0, 361, 22, garnet);
}
function meridian(c) {
  rim(c, 0, 0, 273, 42);
  rim(c, 0, 0, 253, 5, rose);
  sphere(c, 0, 0, 272, null, night, 19);
  marks(c, 264, 15, 288, 6, ivory, 1.35);
  for (let j = 0; j < 16; j++) {
    const a = (j * PI) / 8;
    lens(c, 272 * cos(a), 272 * sin(a), j % 4 ? 8 : 16, j % 2 ? pearl : lake);
  }
  for (const i of [-1, 1]) {
    arm(c, 0, i * 242, 0, i * 321, 31);
    bolt(c, 0, i * 252, 15, 0.46);
    lens(c, 0, i * 311, 21, garnet);
  }
}
export function globe() {
  const maps = outlines.map(station);
  const stand = sheet(758, 848, pedestal);
  const frame = sheet(690, 690, meridian);
  const ocean = planet('teal', R + 2, 0.87);
  const glaze = sheet(500, 500, enamel);
  const satellite = planet('pearl', 37);
  const transmissionWheel = transmission(
    [
      [-1, 0, 74, 10, gold, garnet],
      [0, 0.78, 37, 7, rose, lake],
      [0, PI - 0.78, 37, 7, rose, lake],
    ],
    8,
    0.94,
  );
  let last = -6,
    count = 0,
    previous = 0;
  function travel(s) {
    if (s.calm) return count;
    return previous + (count - previous) * ease((s.t - last) / 1.84);
  }
  return {
    press(s) {
      previous = travel(s);
      last = s.t;
      count++;
    },
    draw(s) {
      const { c } = s;
      const t = s.calm ? 0 : s.t;
      const roll = 0.14 + 0.082 * t + travel(s) * 1.74;
      place(c, 0, -36, 0, 1, () => {
        transmissionWheel(c, 0, 0, -roll * 0.72);
        stand(c);
        arm(c, 0, 0, 0, 287, 32, rose);
        const a = 0.84 + roll * 2.1;
        const x = 378 * cos(a),
          y = 318 * sin(a);
        arm(c, 0, 0, x, y, 17, silver);
        rim(c, x, y, 38, 8);
        satellite(c, x, y);
        place(c, 0, 0, tilt, 1, () => {
          frame(c);
          ocean(c);
          c.save();
          c.beginPath();
          c.arc(0, 0, R, 0, TAU);
          c.clip();
          shore(c, roll, maps);
          latitude(c, roll);
          glaze(c);
          c.restore();
        });
        // The tilted hoop crosses the front half, then disappears behind the map.
        place(c, 0, 0, -0.44, 1, () => {
          const ring = new Path2D();
          ring.ellipse(0, 0, 326, 81, 0, 0, PI);
          line(c, ring, shade, 19);
          line(c, ring, alloy(c, -309, 15, 312, 27), 14);
          line(c, ring, ivory, 2.2);
          for (let j = 0; j < 5; j++) {
            const a = (j * PI) / 4;
            lens(c, 326 * cos(a), 81 * sin(a), j % 4 ? 9 : 17, j % 2 ? garnet : lake);
          }
        });
        sparkle(c, -113, -148, 16 + 10 * sin(0.77 * t), false);
      });
    },
  };
}
