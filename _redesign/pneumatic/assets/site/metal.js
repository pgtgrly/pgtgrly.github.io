/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// Eastern light on rolled brass, patinated copper and glazed stone.
import { wash, bloom, oval, brush, TAU, min } from './paintbox.js';

export const night = '#102d39',
  petrol = '#17515a',
  jade = '#208681',
  sea = '#a7d8bd',
  ivory = '#ffefba';
export const rust = '#8a4130',
  amber = '#f29a47',
  red = '#df5934';

export const brass = (c, x, y, w, h) =>
  wash(
    c,
    x,
    y,
    x + w,
    y + h,
    '#612f24',
    '#c47a3b',
    '#ffce72',
    '#fff0ae',
    '#ffdd84',
    '#cd753f',
    '#965031',
    '#622f29',
    '#d98950',
  );
export const copper = (c, x, y, w, h) =>
  wash(
    c,
    x,
    y,
    x + w,
    y + h,
    '#572839',
    '#a9432e',
    '#ff9e55',
    '#ffd898',
    '#ef9552',
    '#b14f33',
    '#773229',
    '#4c2730',
    '#dc7344',
  );
export const enamel = (c, x, y, w, h) =>
  wash(
    c,
    x,
    y,
    x + w,
    y + h,
    '#0c333d',
    '#1b6168',
    '#31867f',
    '#51aa94',
    '#80be96',
    '#297870',
    '#104e59',
    '#09293a',
    '#216365',
  );
export const stone = (c, y, h) => wash(c, 0, y, 0, y + h, '#c98254', '#edb475', '#f4ca8c', '#e3a777');

export function plate(c, x, y, w, h, pigment, r = 0, rim = null, n = 1) {
  if (!r && !rim) {
    c.fillStyle = pigment;
    c.fillRect(x, y, w, h);
    return;
  }
  c.beginPath();
  c.roundRect(x, y, w, h, r);
  c.fillStyle = pigment;
  c.fill();
  if (rim) {
    c.strokeStyle = rim;
    c.lineWidth = n;
    c.stroke();
  }
}
export function bolt(c, x, y, r) {
  oval(c, x + 1.5, y + r * 0.45, r * 1.11, r * 1.04, '#091d2f9c');
  oval(c, x, y, r, r, bloom(c, x - r * 0.35, y - r * 0.46, r * 1.43, ivory, amber, '#652926'));
  c.beginPath();
  c.moveTo(x - r * 0.52, y + r * 0.37);
  c.lineTo(x + r * 0.52, y - r * 0.37);
  c.strokeStyle = '#572732d9';
  c.lineWidth = r * 0.32;
  c.stroke();
}
export function rail(c, x, y, w, h, patina = false) {
  plate(c, x, y, w, h, (patina ? enamel : brass)(c, x, y, 0, h), h * 0.07, night, 1.2);
  plate(c, x + 1, y + 1, w - 2, h * 0.088, patina ? '#99cab680' : '#ffebb6a3');
  plate(c, x + 1, y + h * 0.64, w - 2, h * 0.091, '#4824315c');
}
export function reed(c, x, y, w, h, metal = copper) {
  plate(c, x, y, w, h, metal(c, x, y, w, 0), w * 0.16, night, 1.4);
  plate(c, x + w * 0.34, y + 2, w * 0.053, h - 4, '#ffefbb87', w * 0.016);
}

// The four folds of an air letter. The red wax seal sits above the flaps.
export function letter(c, w, paper = ivory) {
  const a = w / 2,
    b = w * 0.306;
  c.save();
  c.scale(a, b);
  plate(c, -1, -1, 2, 2, paper, 0.055, rust, 0.043);
  brush(c, 'M-1 -1L0 .44L1 -1V1H-1Z', '#7547312d');
  brush(c, 'M-1 1L0 -.23L1 1Z', paper, rust, 0.026);
  brush(c, 'M-1 -.94L-.09 .34Q0 .41 .09 .34L1 -.94Z', '#fff3c0', rust, 0.037);
  c.restore();
  oval(c, 0, 0.21 * b, a * 0.15, a * 0.15, red);
}

// Copper wing feathers step up to either side of the central cartouche.
export function wings(c, x, y, k = 1) {
  c.save();
  c.translate(x, y);
  c.scale(k, k);
  for (const side of [-1, 1]) {
    c.save();
    c.scale(side, 1);
    for (let i = 4; i >= 0; i--) {
      const top = -41 + i * 17,
        l = 185 - i * 27;
      c.beginPath();
      c.moveTo(0, top + 3);
      c.lineTo(l, top - 20);
      c.lineTo(l - 25, top + 6);
      c.lineTo(0, top + 43);
      c.closePath();
      c.fillStyle = wash(c, 0, top - 20, 4, top + 38, ivory, '#e99946', '#ac562f', '#71332b');
      c.fill();
      c.strokeStyle = '#693b2a';
      c.lineWidth = 1.15;
      c.stroke();
      c.beginPath();
      c.moveTo(43, top - 1);
      c.lineTo(l - 6, top - 18);
      c.lineWidth = 2.48;
      c.strokeStyle = '#fff1b5';
      c.stroke();
    }
    c.restore();
  }
  oval(c, 0, 2, 70, 70, night);
  oval(c, 0, -2, 69, 69, brass(c, -57, -67, 110, 137));
  oval(c, 0, -2, 60, 60, enamel(c, -68, 5, 122, -10), 0, night, 1.5);
  oval(c, 0, -2, 49, 49, null, 0, ivory, 1.4);
  letter(c, 78);
  c.restore();
}
export function lamp(c, x, y, r, on) {
  oval(c, x, y, r * 1.3, r * 1.3, brass(c, x - r, y - r, 2 * r, 2 * r));
  oval(c, x, y, r, r, on ? '#e13e23' : '#1a484c', 0, night, 1);
  if (on) oval(c, x, y, r * 2.5, r * 2.5, bloom(c, x, y, r * 2.5, '#ffeb7c', '#ff5e1c44', '#f84a1000'));
  oval(c, x - r * 0.29, y - r * 0.46, r * 0.33, r * 0.145, on ? '#fff9dc' : '#7bbbaa', -0.5);
}
export function gauge(c, x, y, r, lit = true) {
  c.save();
  c.translate(x, y);
  oval(c, 1, 3, r * 1.04, r * 1.04, '#0d2f3e9f');
  oval(c, 0, 0, r, r, brass(c, -r, -r, r * 2, r * 2), 0, night, 1.2);
  oval(c, 0, 0, r * 0.86, r * 0.86, lit ? '#ffeeba' : night, 0, rust, 1.5);
  c.strokeStyle = lit ? night : ivory;
  for (let i = -10; i <= 10; i++) {
    c.save();
    c.rotate((i * TAU) / 30);
    if (i > 7) c.strokeStyle = red;
    c.beginPath();
    c.moveTo(0, -r * 0.77);
    c.lineTo(0, -r * (i % 2 ? 0.67 : 0.57));
    c.lineWidth = min(2.1, r * 0.035);
    c.stroke();
    c.restore();
  }
  c.restore();
}
export function needle(c, x, y, r, a) {
  c.save();
  c.translate(x, y);
  c.rotate(a);
  c.scale(r, r);
  brush(c, 'M-.061 .23L-.025 -.62L0 -.77L.025 -.62L.061 .23Z', red, '#9a281a', 0.013);
  oval(c, 0, 0, 0.111, 0.111, night);
  c.restore();
}
