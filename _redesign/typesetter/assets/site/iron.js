/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// Cast enamel, cut teeth and turned metal. Repeated fittings come from the same small set of impressions.
import {
  dry,
  paper,
  proof,
  random,
  place,
  brush,
  line,
  wash,
  bloom,
  oval,
  PI,
  TAU,
  sin,
  cos,
  min,
} from './paintbox.js';

export const low = document.documentElement.hasAttribute('data-low-power');
// Printed and cast parts are drawn at their original physical dimensions.
// Thin out only the backing of the larger parts on a modest machine.
// `read`: paint looks at its own colours on the way.
export function impression(w, h, paint, detail = 1, read = false) {
  const side = Math.max(w, h);
  const cap = side > 530 ? 0.76 : side > 236 ? 0.92 : detail;
  const d = low ? min(detail, cap) : detail;
  return read ? dry(proof(w, h, paint, d)) : paper(w, h, paint, d);
}

export const NIGHT = '#071312',
  DARK = '#101d1a',
  SILK = '#fff0ca',
  RED = '#be3718';
export const gold = ['#6c3718', '#cc8335', '#fff7b1', '#c2863f', '#815326', '#edb355', '#563313'];
export const copper = ['#61230f', '#bf5a2b', '#ffbf75', '#dc6b38', '#6a2a16', '#ee9358', '#401e11'];
export const nickel = ['#3a3325', '#b8b09a', '#fffde3', '#adaf9d', '#28372e', '#e0cf9d', '#34372c'];
export const green = ['#071d1a', '#1b4942', '#498774', '#31574e', '#102e25', '#1d483c', '#051712'];
export const red = ['#451609', '#b42f12', '#ff8456', '#b73819', '#4d180b', '#ca4a1f', '#571905'];
export const black = ['#0c100d', '#373932', '#7e8281', '#292f2d', '#050a08', '#343834', '#040605'];

export function block(c, x, y, w, h, r, body, rim, edge = 1) {
  c.beginPath();
  c.roundRect(x, y, w, h, r);
  if (body) {
    c.fillStyle = body;
    c.fill();
  }
  if (rim) {
    c.strokeStyle = rim;
    c.lineWidth = edge;
    c.stroke();
  }
}
export function rod(c, x, y, w, h, tone = nickel, v = false) {
  c.fillStyle = v ? wash(c, x, y, x + w, y, ...tone) : wash(c, x, y, x, y + h, ...tone);
  c.fillRect(x, y, w, h);
}
export function seat(c, x, y, w, h, r = 10, light = '#356858', deep = '#0d2721', thick = 5) {
  const cut = min(w * 0.18, h * 0.18, thick);
  block(c, x + 2, y + cut, w, h + cut * 0.6, r, '#030c0aca');
  block(c, x, y, w, h, r, wash(c, x, y, x, y + h, light, deep, '#061512'), NIGHT, 1.27);
  block(
    c,
    x + cut,
    y + cut,
    w - cut * 2,
    h - cut * 2,
    Math.max(1, r - cut),
    wash(c, x, y, x + w * 0.19, y + h, deep, light, deep),
    '#f1d58949',
    1.06,
  );
}
export function scratch(c, x, y, w, h, count, seed = 357) {
  const r = random(seed);
  for (let j = 0; j < 4; j++) {
    c.lineWidth = 0.42 + 0.3 * j;
    c.strokeStyle = ['#fcf7c579', '#10151376', '#ffdfab24', '#0d070c25'][j];
    c.beginPath();
    for (let i = 0; i < count * 0.25; i++) {
      const a = x + w * r(),
        b = y + h * r(),
        f = 0.34 + r() ** 7 * 12;
      c.moveTo(a, b);
      c.lineTo(a + f, b + (r() - 0.46) * f * 0.45);
    }
    c.stroke();
  }
}
export function screw(c, x, y, r = 6, a = 0, tone = nickel) {
  oval(c, x + 0.12 * r, y + 0.25 * r, r * 1.26, r * 1.24, '#040c0caa');
  oval(c, x, y, r, r, wash(c, x - r, y - r, x + 0.87 * r, y + r, ...tone), 0, '#150f08', 0.72);
  oval(
    c,
    x - 0.1 * r,
    y - 0.19 * r,
    r * 0.78,
    r * 0.78,
    wash(c, x, y - r, x + r, y + r, tone[1], tone[2], tone[3], tone[4]),
  );
  place(c, x, y, a, r, () => {
    line(c, 'M-.76 -.12H.76', '#3c2614', 0.235);
    line(c, 'M-.76 0H.76', '#fff4bc9c', 0.085);
  });
}
export function nut(c, x, y, r, tone = gold, a = 0) {
  place(c, x, y, a, r, () => {
    const path = 'M-1 0L-.5 -.87H.5L1 0L.5 .87H-.5Z';
    c.save();
    c.translate(0.08, 0.21);
    brush(c, path, '#090c08c9');
    c.restore();
    brush(c, path, wash(c, -0.6, -1, 0.42, 1, ...tone), '#1b1712', 0.055);
    oval(c, 0, 0, 0.47, 0.47, '#0c1412', 0, tone[2], 0.071);
    oval(c, 0, 0, 0.37, 0.37, wash(c, -0.36, -0.36, 0.41, 0.34, ...nickel));
  });
}
export function ticks(c, x, y, n, pitch, ink = '#ecc583', vertical = false) {
  c.save();
  c.translate(x, y);
  if (vertical) c.rotate(PI * 0.5);
  c.beginPath();
  for (let i = 0; i < n; i++) {
    const d = i * pitch,
      len = i % 10 === 0 ? 2.45 : i % 5 === 0 ? 1.78 : 0.91;
    c.moveTo(d, 0);
    c.lineTo(d, pitch * len);
  }
  c.strokeStyle = ink;
  c.lineWidth = Math.max(0.57, pitch * 0.16);
  c.stroke();
  c.restore();
}
function gear(n, tone, solid) {
  const ring = new Path2D();
  for (let i = 0; i < n; i++) {
    for (const [t, r] of [
      [0, 122],
      [0.21, 122],
      [0.3, 135],
      [0.68, 135],
      [0.78, 122],
    ]) {
      const a = ((i + t) * TAU) / n;
      ring.lineTo(cos(a) * r, sin(a) * r);
    }
  }
  ring.closePath();
  if (!solid) {
    ring.moveTo(88, 0);
    ring.arc(0, 0, 88, 0, TAU, true);
  }
  return impression(
    304,
    304,
    (c) => {
      c.translate(152, 149);
      for (let d = 9; d >= 0; d -= 3) {
        c.save();
        c.translate(0, d);
        brush(
          c,
          ring,
          d ? (d === 9 ? '#110d06' : tone[0]) : wash(c, -80, -134, 84, 129, ...tone),
          d ? '#150d08' : tone[1],
          1.1,
        );
        c.restore();
      }
      oval(c, 0, 0, 109, 109, null, 0, tone[0], 5);
      oval(c, 0, 0, 112, 112, null, 0, tone[2], 1.5);
      oval(c, 0, 0, 94, 94, null, 0, tone[2], 1.9);
      if (solid)
        oval(c, 0, 0, 81, 81, wash(c, -69, -56, 70, 80, '#2c3831', '#634328', '#151c16'), 0, tone[2], 2.5);
      for (let i = 0; i < 6; i++)
        place(c, 0, 0, (i * TAU) / 6, 1, () => {
          if (!solid) {
            brush(
              c,
              'M-14 12Q-11 -54 -15 -89L14 -89Q10 -45 17 12Z',
              wash(c, -15, -64, 16, -64, ...tone),
              tone[0],
              1.4,
            );
            line(c, 'M-8 -82V-26', tone[2], 1.05);
            screw(c, 0, -101, 3.8, i * 0.35, tone);
          } else {
            oval(c, 0, -60, 12, 12, '#101512', 0, tone[1], 2);
            oval(c, 0, -58, 10, 10, '#030908');
          }
        });
      oval(c, 0, 0, 36, 36, wash(c, -20, -33, 20, 29, ...tone), 0, NIGHT, 1.6);
      oval(c, 0, 0, 28, 28, '#492d18', 0, tone[2], 1.6);
      nut(c, 0, 0, 21, nickel);
      c.save();
      c.clip(ring);
      scratch(c, -135, -135, 270, 270, 730, 17 * n);
      c.restore();
    },
    1.25,
  );
}
function fly() {
  return impression(
    432,
    432,
    (c) => {
      c.translate(216, 211);
      for (let i = 0; i < 5; i++)
        place(c, 0, 0, (i * TAU) / 5, 1, () => {
          const spoke = 'M-28 5 Q-12 -117 -24 -178H26Q12 -146 29 5Z';
          c.save();
          c.translate(4, 10);
          brush(c, spoke, '#451707');
          c.restore();
          brush(c, spoke, wash(c, -26, -140, 31, -139, ...red), '#3c1b0e', 2);
          line(c, 'M-16 -166Q-10 -109 -18 -21', '#f9b46196', 2);
          line(c, 'M7 -169Q1 -119 9 -34', '#5b1209a1', 4.5);
        });
      oval(c, 0, 10, 178, 178, null, 0, '#331409', 39);
      oval(c, 0, 0, 178, 178, null, 0, wash(c, -125, -181, 154, 183, ...red), 38);
      oval(
        c,
        0,
        -3,
        178,
        178,
        null,
        0,
        wash(c, 130, -182, 70, 178, '#f9622a', '#721309', '#b03613', '#641004'),
        26,
      );
      oval(c, 0, -6, 179, 179, null, 0, wash(c, -50, -170, 31, 172, '#ffe2af', '#fe9454', '#400403'), 3.2);
      oval(c, 0, 0, 158, 158, null, 0, '#ffc576ad', 1.5);
      oval(c, 0, 4, 53, 53, '#46170b');
      oval(c, 0, 0, 51, 51, wash(c, -37, -41, 36, 54, ...red), 0, '#ec8655', 2.1);
      oval(c, 0, 0, 41, 41, '#412016');
      nut(c, 0, 0, 35, nickel, 0.076);
      for (let i = 1; i < 5; i++) screw(c, 178 * sin((i * TAU) / 5), -178 * cos((i * TAU) / 5), 5, i * 0.65);
      c.save();
      c.beginPath();
      c.arc(0, 0, 198, 0, TAU);
      c.arc(0, 0, 160, 0, TAU, true);
      c.clip();
      scratch(c, -198, -198, 396, 396, 905, 211);
      c.restore();
      oval(c, 3, -170, 26, 26, '#5e1b0e');
      oval(c, 0, -177, 26, 26, wash(c, -20, -194, 16, -159, ...nickel));
      oval(c, 0, -177, 22, 22, bloom(c, -7, -185, 24, '#ffeca4', '#a85324', '#280e0c'));
    },
    1.04,
  );
}
const parts = [() => gear(32, gold, false), () => gear(20, copper, true), () => gear(41, nickel, false), fly];
export function wheels() {
  const cast = [];
  return (c, kind, x, y, r, angle = 0) => {
    const f = (cast[kind] ??= parts[kind]());
    place(c, x, y, angle, r, () => c.drawImage(f, -1.12, -1.095, 2.24, 2.24));
  };
}
export function foam(c, r, x, y, w, h) {
  const light = '#ffe3ac54',
    dark = '#020a0849';
  for (let i = 0; i < 120; i++) {
    const u = x + r() * w,
      v = y + r() * h;
    oval(c, u, v, 0.25 + r() * 1.7, 0.3 + r() * 0.55, r() > 0.72 ? light : dark);
  }
}
