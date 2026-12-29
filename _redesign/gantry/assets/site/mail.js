/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// A stop on the harbour railway. The pointsman clears a mail train
// over the short span. Tie rods and brake shoes follow the driving wheels.
import { brush, line, bloom, oval, paper, place, random, clip, ease, sin, cos } from './paintbox.js';
import { rect, block, bar, face, axle, girder, stripe, paint, ink, ice } from './steel.js';
const rust = paint.red,
  gold = paint.yellow;
function viaduct(c) {
  c.translate(477, 282);
  for (const side of [-1, 1]) {
    const x = side * 308;
    oval(c, x + 15, 177, 110, 29, '#0e637b60');
    block(c, x - 65, 160, 119, 95, 88, ['#829397', '#bbc1a9', '#476580', '#a5b7ad'], 3);
    block(c, x - 74, 77, 140, 43, 88, paint.dark);
    rect(c, x - 27, 80, 75, 77, '#526a74');
    for (let i = 0; i < 3; i++) {
      rect(c, x - 47 + i * 31, 137, 9, 28, '#10466496');
      rect(c, x - 84 + i * 24, 165 + i * 8, 47, 5, '#a5ead567');
    }
  }
  // The compression members and both chords follow the same arch.
  const n = 10;
  const edge = (x) => -195 + 230 * (x / 393) ** 2;
  for (let i = 0; i < n; i++) {
    const x = -393 + i * 78.6;
    const X = x + 78.6;
    girder(c, x + 29, edge(x) - 33, X + 29, edge(X) - 33, 22, paint.red);
    girder(c, x, edge(x), X, edge(X), 12, paint.orange);
    girder(c, x, edge(x), x + 29, edge(x) - 33, 9, paint.orange);
    if (i) {
      bar(c, x, edge(x) + 11, x, 31, 4.6, ink);
      rect(c, x - 4, edge(x) + 7, 9, 18, paint.yellow[0], ink);
    }
  }
  block(c, -437, 65, 838, 41, 88, paint.dark);
  rect(c, -426, 30, 812, 7, '#628a8e');
  rect(c, -430, 52, 800, 8, ink);
  for (let i = 0; i < 37; i++) {
    const x = -414 + i * 22;
    bar(c, x, 21, x + 43, -19, 8.4, '#463633');
    rect(c, x - 2, 34, 9, 30, '#3c5a63', ink, 1);
  }
  for (let i = 0; i < 2; i++) {
    const x = -426 + i * 37,
      y = 11 - i * 27;
    rect(c, x, y, 817, 8, ink);
    rect(c, x, y, 817, 2.7, '#d9deb1');
  }
}
function stamp(c, x, y, size) {
  place(c, x, y, 0, size, () => {
    rect(c, -61, -34, 122, 70, ice, ink, 4);
    line(c, 'M-57 30L-12 -4Q0 -11 15 -4L58 30', '#955a2c', 4);
    brush(c, 'M-61 -34L-14 2Q0 13 14 2L61 -34Z', '#ffde94', ink, 4);
    oval(c, 0, 5, 10, 10, '#db3327', 0, '#9b2c23', 2);
  });
}
function van(c, x) {
  c.save();
  c.translate(x, 0);
  block(c, -106, -21, 218, 50, 66, paint.dark);
  block(c, -106, -52, 213, 79, 71, paint.blue);
  block(c, -109, -124, 219, 15, 68, paint.pearl);
  stripe(c, -99, -34, 55, 11);
  for (let i = 0; i < 4; i++) {
    rect(c, -97 + 38 * i, -114, 25, 20, '#7ad6c9', ink, 2);
    bar(c, -95 + i * 38, -98, -85 + i * 38, -112, 4, '#c4efcf');
  }
  rect(c, 62, -119, 35, 75, '#19566b', ink, 3);
  rect(c, 69, -104, 21, 25, ice, ink, 2);
  rect(c, 72, -72, 13, 4, ice);
  stamp(c, -66, -72, 0.4);
  rect(c, -27, -77, 60, 6, '#fdb23a');
  rect(c, -27, -67, 34, 4, '#e0e4b2');
  c.restore();
}
function engine(c) {
  c.translate(326, 213);
  block(c, -282, -21, 292, 21, 64, paint.dark, 4);
  block(c, -293, -35, 246, 67, 79, gold, 3.7);
  block(c, -235, -81, 97, 79, 78, rust, 4);
  block(c, -242, -157, 108, 13, 86, paint.dark, 3);
  for (let i = 0; i < 2; i++) {
    const x = -224 + 42 * i;
    rect(c, x, -145, 35, 45, paint.teal[2], ink, 4);
    face(c, [x + 2, -118, x + 11, -143, x + 29, -143, x + 17, -103, x + 2, -103], '#85ded1');
    bar(c, x + 12, -103, x + 28, -143, 3, ice);
  }
  face(c, [-133, -151, -98, -180, -99, -131, -134, -105], paint.teal[2], ink, 4);
  face(c, [-129, -142, -102, -167, -100, -142, -129, -119], paint.teal[1]);
  // Steep bonnet over the motor and a snowplough in front.
  block(c, -139, -36, 148, 61, 74, gold, 4);
  face(c, [7, -97, 54, -135, 82, -88, 52, -35, 7, -35], paint.orange[0], ink, 4);
  face(c, [9, -97, 53, -135, 71, -112, 25, -79], paint.orange[1], ink, 3);
  for (let j = 0; j < 6; j++) rect(c, -121 + j * 17, -85, 9, 30, ink);
  stripe(c, -270, -50, 277, 11);
  face(c, [25, -20, 81, -56, 95, -21, 37, 7, 7, 4], ink, ink, 4);
  face(c, [28, -21, 75, -52, 77, -37, 32, -8], gold[0]);
  for (let i = 0; i < 2; i++) {
    const x = 30 + i * 28,
      y = -64 - i * 21;
    oval(c, x, y, 9, 12, ice, 0.47, ink, 4);
    oval(c, x, y, 16, 17, '#fff9465e');
  }
  for (let j = 0; j < 3; j++) {
    const x = -103 + j * 19;
    rect(c, x, -122, 12, 21, ink);
    rect(c, x - 3, -129, 19, 8, paint.dark[3], ink, 2);
  }
  bar(c, -179, -178, -179, -208, 4, ink);
  oval(c, -179, -208, 6, 6, ice, 0, ink, 1.7);
}
function wheels(c, X, n, angle) {
  let ax = X;
  const x = 10 * cos(angle),
    y = 10 * sin(angle);
  for (let i = 0; i < n; i++) {
    ax = X + i * 54;
    axle(c, ax, -7, 23);
    bar(c, ax - 14 * cos(angle), -7 - 14 * sin(angle), ax + x, -7 + y, 3.1, '#9eaba0');
  }
  bar(c, X + x, -7 + y, ax + x, -7 + y, 8, ink);
  bar(c, X + x, -7 + y, ax + x, -7 + y, 4.8, '#f77737');
  for (let i = 0; i < n; i++) oval(c, X + i * 54 + x, -7 + y, 4, 4, ice);
}
function semaphore(c, x, y, k) {
  c.save();
  c.translate(x, y);
  block(c, -19, 56, 43, 22, 29, rust, 3);
  rect(c, -5, -184, 13, 219, ice, ink, 3);
  rect(c, -5, -152, 13, 27, rust[0]);
  rect(c, -5, -71, 13, 36, rust[0]);
  rect(c, -5, 6, 13, 20, rust[0]);
  place(c, 0, -152, -0.92 * k, 1, () => {
    rect(c, -21, -14, 127, 28, rust[0], ink, 4);
    rect(c, 72, -12, 19, 24, ice);
  });
  oval(c, 0, -152, 24, 25, ink);
  oval(c, 0, -152, 16, 16, k > 0.5 ? '#84efa8' : '#ff5e24');
  oval(c, 0, -152, 37, 37, bloom(c, 0, -152, 37, k > 0.5 ? '#80ffbdc7' : '#ee471fba', '#ffbd3400'));
  c.restore();
}
let track,
  loco,
  wagon,
  last = -66,
  yard = 0,
  begin = 0;
function prepare(s) {
  const d = s.low ? 0.81 : 1.27;
  track ??= paper(968, 495, viaduct, d);
  loco ??= paper(435, 245, engine, d);
  wagon ??= paper(
    292,
    206,
    (c) => {
      c.translate(117, 193);
      van(c, 0);
    },
    d,
  );
}
function amount(s) {
  return s.calm ? yard : begin + (yard - begin) * ease((s.t - last - 0.21) / 2.11);
}
function tap(s) {
  begin = amount(s);
  yard = 1 - yard;
  last = s.t;
}
const smoke = (() => {
  const r = random(5307);
  return Array.from({ length: 9 }, () => ({ x: r() * 29, y: r() * 20, t: r() }));
})();
function draw(s) {
  prepare(s);
  const { c, t } = s;
  const u = amount(s);
  const step = clip((t - last) * 0.4);
  const clear = s.calm ? yard : sin(step * 3.14);
  const X = 116 + 174 * u;
  c.save();
  c.translate(-23, 47);
  c.transform(1, -0.19, 0, 1, 0, 0);
  c.drawImage(track, -477, -282, 968, 495);
  c.save();
  c.translate(X, 0);
  bar(c, -304, -30, -229, -30, 14, ink);
  wheels(c, -231, 5, X / 24);
  wheels(c, -475, 4, X / 24);
  c.drawImage(wagon, -511, -193, 292, 206);
  c.drawImage(loco, -326, -213, 435, 245);
  for (let i = 0; i < smoke.length; i++) {
    const f = smoke[i],
      a = (t * 0.39 + f.t) % 1;
    const z = 4 + 14 * a + 8 * clear;
    oval(c, -96 - a * 94 + f.x, -138 - 72 * a - f.y, z, z * 0.82, '#faffe46f');
  }
  c.restore();
  semaphore(c, -322, 0, clear);
  c.restore();
}
export const mail = { prepare, tap, draw };
