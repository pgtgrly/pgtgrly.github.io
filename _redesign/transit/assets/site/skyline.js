/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// The last train passes the broadcast tower on a riveted iron viaduct above the city.

import { min, max, sin, cos, random, ease, place, wash, bloom, line, brush } from './paintbox.js';
import {
  night,
  black,
  navy,
  dark,
  ivory,
  gold,
  orange,
  pink,
  copper,
  silver,
  honey,
  point,
  box,
  rule,
  signal,
  print,
  grain,
} from './press.js';
import { cars } from './rolling.js';

const W = 1422,
  H = 940;
function windows(c, x, y, w, h, r, light) {
  const a = 9 + r() * 8,
    b = 6 + r() * 11;
  for (let i = x + 6; i < x + w - 8; i += a) {
    for (let j = y + 7; j < y + h - 5; j += b) {
      const ink = r() > light ? (r() > 0.6 ? '#ffce52' : '#ff895b') : '#211f4676';
      c.fillStyle = ink;
      c.fillRect(i, j, a - 3.82, b - 4.14);
    }
  }
}
function tower(c, x, y, w, r, tint, side) {
  box(c, x, y, w, 330 - y, 0, tint, night, 2.84);
  brush(
    c,
    'M' +
      x +
      ' ' +
      y +
      ' l' +
      0.231 * w +
      ' ' +
      -0.21 * w +
      ' h' +
      w +
      ' l' +
      -0.23 * w +
      ' ' +
      0.21 * w +
      'Z',
    '#9d5875',
    night,
    2.2,
  );
  const X = x + w;
  brush(c, 'M' + X + ' ' + y + ' l' + 0.23 * w + ' ' + -0.211 * w + ' V314 H' + X + 'Z', side, night, 3.16);
  windows(c, x, y, w, 318 - y, r, 0.54 + 0.25 * r());
  const k = x + w * 0.68;
  if (r() > 0.38) {
    box(c, k - 23, y - 25, 37, 18, 2, side, night, 2.9);
    rule(c, k, y - 22, k, y - 67, night, 3.52);
    point(c, k, y - 71, 3.81, copper);
    if (r() > 0.61) rule(c, k - 13, y - 56, k + 13, y - 56, night, 2.37);
  }
  rule(c, x + 3.81, y + 3, x + 3.81, 199, '#ff895f', 2.36);
}
function stationTower(c, x, y) {
  place(c, x, y, 0, 1, () => {
    for (const d of [-1, 1]) {
      rule(c, 87 * d, 470, 19 * d, 2, night, 21);
      rule(c, 87 * d, 470, 19 * d, 2, '#bc4550', 10);
    }
    for (let j = 0; j < 7; j++) {
      const x = 24 + j * 9,
        y = 16 + j * 56;
      for (const d of [-1, 1]) rule(c, d * x, y, -d * (x + 9), y + 56, night, 5.24);
      rule(c, -x, y, x, y, night, 11.3);
      rule(c, -x, y, x, y, orange, 5.74);
    }
    rule(c, 0, -36, 0, -153, night, 11.43);
    for (let j = 0; j < 8; j++) box(c, -5, -143 + j * 13.4, 10, 7.08, 0, ivory);
    box(c, -44, -63, 88, 38, 8, pink, night, 5.63);
    box(c, -75, -22, 150, 53, 8, ivory, night, 6.63);
    box(c, -73, -12, 146, 24, 0, night);
    for (let j = 0; j < 13; j++) box(c, -67 + j * 10.6, -8, 8, 16, 1, j % 3 ? gold : orange);
    for (const d of [-1, 1]) rule(c, d * 63, 34, d * 30, 54, night, 10.24);
    box(c, -31, 37, 62, 29, 0, pink, night, 5);
  });
}
function dusk(c) {
  box(
    c,
    -W / 2,
    -H / 2,
    W,
    H,
    0,
    wash(c, 0, -421, 0, 288, '#243977', '#985177', '#f56b54', '#ffcb69', '#d74367'),
  );
  point(c, -144, -154, 303, bloom(c, -144, -154, 303, '#ffd64d', '#ff9d4282', '#fb7b4a00'));
  point(c, -144, -154, 128, '#ffe976');
  const r = random(799);
  for (let j = 0; j < 121; j++) {
    const x = W * (r() - 0.5),
      y = r() * 297 - 379;
    box(c, x, y, 67 + 151 * r(), 1.42 + 4.83 * r(), 4, j % 4 ? '#f2815773' : '#ffd67495');
  }
  for (let j = 0; j < 166; j++) point(c, r() * W - W * 0.5, r() * 206 - 462, 0.64 + 1.83 * r(), '#fff7d9c2');
  for (let i = 0; i < 2; i++) {
    for (let x = -754; x < 711;) {
      const w = 24 + 69 * r();
      const y = 61 - (124 + 72 * i) * r();
      box(c, x, y, w, 322, 0, i ? '#99597d' : '#b86877');
      box(c, x + w * 0.41, y - 18, w * 0.38, 44, 0, i ? '#99597d' : '#b86877');
      x += w - 3;
    }
  }
  for (let x = -773; x < 746;) {
    const w = 34 + 82 * r();
    const y = 97 - (243 + 104 * sin(x * 0.01)) * r();
    tower(c, x, y, w, r, '#354375', '#1f2952');
    x += w * 1.24;
  }
  stationTower(c, 191, -214);
  for (let x = -781; x < 731;) {
    const w = 46 + 95 * r();
    const y = (r() - 0.47) * 249 + 128;
    tower(c, x, y, w, r, night, black);
    x += w * 1.16;
  }
  grain(c, -W / 2, -H / 2, W, H, r, 71049, 0.14);
  box(c, -W / 2, 306, W, H, 0, night);
}
// Extend the town in a wide view. The west clock and east tank are on
// their own plates and never occupy image memory on a narrow phone.
const wingWidth = 1046;
const pier = 297;
const L = 0.668;
export const cityScale = (w, h) => max(w / (W + 2 * wingWidth - 6), h / (H - 2));
function tank(c, x) {
  place(c, x, -186, 0.034, 1, () => {
    for (const d of [-1, 1]) {
      rule(c, d * 88, 365, d * 41, 0, night, 14);
      for (let j = 0; j < 4; j++)
        rule(c, d * (46 + 10 * j), j * 78, -d * (56 + 10 * j), 78 + j * 78, night, 7);
    }
    box(c, -79, -79, 158, 113, 16, wash(c, -73, -65, 65, 52, '#dd7854', '#863952', night), black, 6);
    for (let i = -7; i <= 7; i++) rule(c, i * 10, -72, i * 10, 31, '#2c223e', 2.78);
    for (const y of [-69, -45, 10, 26]) rule(c, -79, y, 79, y, night, 8);
    brush(c, 'M-97 -78L0 -137L96 -78Z', '#602955', black, 6);
    line(c, 'M-93 -78L-1 -133', '#f28851', 4.6);
    rule(c, -101, 32, 101, 32, night, 18);
    for (const d of [-1, 1]) signal(c, 94 * d, 32, 9, true, gold);
    rule(c, 0, -128, 0, -171, night, 6);
    point(c, 0, -172, 6.8, orange);
  });
}
function clock(c, x) {
  place(c, x, -220, 0, 1, () => {
    box(c, -67, -67, 134, 389, 6, '#65345e', black, 5.2);
    for (const d of [-1, 1]) {
      box(c, d * 51 - 11, -62, 22, 332, 0, '#432752', night, 4);
      rule(c, d * 51 - 9, -61, d * 51 - 9, 239, '#d46d5e', 3);
    }
    for (let j = 0; j < 6; j++) {
      const y = 74 + j * 36;
      for (const i of [-1, 0, 1]) box(c, 21 * i - 6, y, 13, 21, 6, i === 0 ? gold : night, black, 3);
    }
    brush(c, 'M-83 -76 L-45 -91 L-40 -111 H40 L45 -91 L83 -76Z', night, black, 5);
    box(c, -79, -73, 158, 13, 0, orange, night, 5);
    point(c, 0, 0, 55, ivory, night, 9);
    for (let j = 0; j < 12; j++) {
      const a = (Math.PI * j) / 6;
      rule(c, 46 * cos(a), 46 * sin(a), 40 * cos(a), 40 * sin(a), night, 4);
    }
    line(c, 'M-23 -10L0 0L11 -33', night, 6.5);
    point(c, 0, 0, 6, pink);
    rule(c, 0, -114, 0, -155, night, 7.6);
    point(c, 0, -158, 5, gold);
  });
}
function district(c, index) {
  const edge = wingWidth * 0.5;
  const r = random(6149 + index);
  const mist = wash(c, 0, -421, 0, 288, '#243977', '#985177', '#f56b54', '#ffcb69', '#d74367');
  box(c, -edge, -H / 2, wingWidth, H, 0, mist);
  for (let j = 0; j < 109; j++) {
    const x = wingWidth * (r() - 0.5);
    point(c, x, r() * 206 - 462, 0.64 + 1.83 * r(), '#fff7d9bf');
    box(c, x, r() * 286 - 386, 72 + 113 * r(), 1.63 + 4 * r(), 3, j % 4 ? '#f2815773' : '#ffd67495');
  }
  const block = (depth, front, side) => {
    for (let x = -edge - 41; x < edge + 6;) {
      const w = 42 + 105 * r();
      const y = depth + 139 * (r() - 0.5) + 73 * sin(0.014 * x);
      tower(c, x, y, w, r, front, side);
      x += w * (0.86 + 0.24 * r());
    }
  };
  block(-62, '#8d5375', '#623462');
  block(17, '#343b71', '#1f2952');
  if (index) tank(c, -298);
  else clock(c, 302);
  block(138, night, black);
  box(c, -edge, 306, wingWidth, 384, 0, night);
  grain(c, -edge, -H / 2, wingWidth, 791, r, 35471, 0.123);
}
function arch(c) {
  c.translate(-142, -240);
  brush(c, 'M-32 131 H331 V356 H265 V286 Q155 101 31 286 V356 H-32Z', night, black, 6);
  line(c, 'M31 324 V286 Q153 102 265 286 V332', '#dd5c46', 5.33);
  for (let j = 0; j < 3; j++) rule(c, -24, 227 + j * 19, 24, 227 + j * 19, '#393864', 7.2);
  box(c, -52, 173, 104, 61, 3, dark, night, 5.14);
  rule(c, -52, 189, 51, 189, black, 6.32);
  signal(c, 0, 215, 7.48, true, gold);
  // The join is over the crown of a pier, underneath the next section.
  box(c, -2, 125, pier + 4, 55, 0, navy, black, 6.71);
  rule(c, -2, 132, pier + 2, 132, gold, 5.86);
  rule(c, -2, 163, pier + 2, 163, black, 7.16);
  for (let j = 0; j < 6; j++) {
    const x = (j * pier) / 6;
    rule(c, x + 2, 163, x + 24, 136, '#ad5955', 5.7);
    rule(c, x + 24, 136, x + 45, 163, '#ad5955', 5.7);
    point(c, x + 24, 172, 3.5, silver);
  }
  rule(c, -2, 123, pier + 2, 123, ivory, 3.5);
}
function flock(c, t, width) {
  const n = Math.ceil(width / 242);
  for (let j = 0; j < n; j++) {
    const x = ((t * 31 + 192 + 53 * j) % (width + 82)) - width / 2 - 41;
    const y = -271 + 36 * sin(j * 3.79 + t * 0.81);
    const wing = 8 + 6 * sin(t * 5.16 + j * 0.791);
    c.strokeStyle = black;
    c.lineWidth = 3.39;
    c.beginPath();
    c.moveTo(x - 16, y - wing);
    c.quadraticCurveTo(x - 5, y - wing, x, y);
    c.quadraticCurveTo(x + 4, y - wing, x + 16, y - wing);
    c.stroke();
  }
}
function wires(c, span) {
  for (const x of [-1539, -1119, -708, -481, 346, 708, 1102, 1537]) {
    if (Math.abs(x) > span / 2 + 115) continue;
    rule(c, x, 178, x, -153, night, 12);
    rule(c, x - 103, -125, x + 93, -125, night, 8);
    rule(c, x, -43, x - 72, -123, night, 7);
    for (let i = -1; i <= 1; i++) signal(c, x + i * 69, -126, 7.21, true, ivory);
  }
  rule(c, -span / 2, -39, span / 2, -39, night, 4);
}
function beam(c, t) {
  const power = 0.44 + 0.19 * sin(5 * t);
  const bulb = bloom(c, 431, 17, 119, '#ffc94cba', '#ffa63743', '#ff8e4600');
  point(c, 431, 17, 119, bulb);
  brush(c, 'M436 10 L777 -4 V67 L436 25 Z', 'rgba(255,227,128,' + power * 0.37 + ')');
}
export function skyline() {
  const view = print(W, H, dusk, 0.97);
  let wings,
    live = false;
  const vault = print(402, 254, arch, 1.15);
  const { main, following, collector } = cars();
  let when = -100,
    count = 0,
    from = 0;
  const position = (s) => (s.calm ? count % 2 : from + (count - from) * ease((s.t - when) / 3.16));
  return {
    press(s) {
      from = position(s);
      count++;
      when = s.t;
    },
    resize(w, h) {
      if (live && w / cityScale(w, h) < W - 2) {
        wings.release();
        live = false;
      }
    },
    draw(s, w, h) {
      const { c } = s,
        t = s.calm ? 0 : s.t;
      const k = cityScale(w, h);
      const span = w / k;
      const shift = position(s) % 1;
      place(c, 0, 0, 0, k, () => {
        if (span > W - 2) {
          wings ??= print(wingWidth, H, district, 0.789, 2, 4);
          const pos = (W + wingWidth) / 2 - 2;
          wings(c, -pos, 0, 0);
          wings(c, pos, 0, 1);
          live = true;
        }
        view(c);
        const y = -367 + 1.57 * sin(t * 3.2);
        const flicker = 0.5 + 0.5 * cos(3.72 * t);
        point(c, 191, y, 6.07, orange);
        point(c, 191, y, 14 + 12 * flicker, bloom(c, 191, y, 14 + 12 * flicker, '#ffa032bd', '#fc914500'));
        flock(c, t, span);
        wires(c, span);
        const pitch = span + 2820 * L;
        const home = min(217, 0.14 * span, span / 2 - 524 * L);
        const swift = s.calm ? (count % 2) * (span * 0.49 - home + 72) : shift * pitch;
        for (let j = -1; j < 1; j++) {
          const x = swift + j * pitch + home;
          if (x + 777 * L < -span / 2 || x - 2320 * L > span / 2) continue;
          place(c, x, 70 + sin(79 * shift) * 0.82, 0, L, () => {
            main(c);
            collector(c, 137, 0.2 + 0.4 * sin(29 * shift));
            following(c, -919);
            following(c, -1838);
            beam(c, t);
          });
        }
        const n = Math.ceil((span / 2 + 52) / pier);
        for (let i = -n; i <= n; i++) vault(c, i * pier + 142, 240);
        for (let j = 0; j < span / 122; j++) {
          const x = -span / 2 + ((j * 131 + t * 29) % span);
          point(c, x, 263 + (j % 3) * 21, 2.6, j % 2 ? pink : honey);
        }
      });
    },
  };
}
