/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// A broad ripple travels across the grain of the maple. Fine growth
// lines run the long way. The same small height field can be turned,
// reflected at a centre joint and printed on other species of timber.
import { abs, cos, sin, min, TAU, random, paper, place, oval, brush, line, wash, bloom } from './paintbox.js';
export const bark = '#381c18',
  wine = '#541c1a',
  ebony = '#160f13',
  ink = '#1f1620',
  honey = '#d37621',
  gold = '#ebaa44',
  flax = '#ffde91',
  milk = '#fff3ce',
  silk = '#fffef2',
  lake = '#24534d';
export const metal = (c, x, y, w, h) =>
  wash(
    c,
    x,
    y,
    x + w,
    y + h,
    '#6b3513',
    '#a15e22',
    '#ffe6a0',
    '#fffbd8',
    '#d99a3e',
    '#875024',
    '#54260e',
    '#b47732',
  );
export const pearl = (c, x, y, w, h) =>
  wash(c, x, y, x + w, y + h, '#cbb890', '#fffcef', '#c1d9bd', '#fff6db', '#f8d2bc', '#faf3c4', '#abc8b0');
export const bright = (c, x, y, w, h) =>
  wash(c, x, y, x + w, y + h, '#4c4241', '#9fa0a6', '#c6dcdf', '#ffffe2', '#646675', '#313744', '#c8c4a8');
export const black = (c, x, y, w, h) =>
  wash(c, x, y, x + w, y + h, '#402422', '#1a0e10', '#3d2527', '#120d0d', '#2e211d');
export function fill(c, x, y, w, h, pigment) {
  c.fillStyle = pigment;
  c.fillRect(x, y, w, h);
}
export function reed(c, x, y, r, colour) {
  oval(c, x, y, r, r, colour);
}
export function highlight(c, x, y, r, ink = '#ffe68a86') {
  fill(c, x - r, y - r, r + r, r + r, bloom(c, x, y, r, ink, ink.slice(0, 7) + '00'));
}
export function screw(c, x, y, r = 9) {
  oval(c, x, y + 2, r + 1, r + 2, ebony);
  reed(c, x, y, r, metal(c, x - r, y - r, r * 2, r * 2));
  place(c, x, y, 0.027 * x - 0.033 * y, r / 10, () => {
    line(c, 'M-7 0H7', bark, 2.9);
    line(c, 'M-6 1H6', flax, 1);
  });
}
function workTape(low) {
  const W = low ? 320 : 552,
    H = low ? 241 : 408;
  const roll = Math.floor(W / 13.3),
    rng = random(47911);
  return paper(W, H, (c) => {
    const paint = c.createImageData(W, H),
      map = paint.data;
    const light = new Float32Array(2048);
    for (let i = 0; i < 2048; i++) light[i] = sin((TAU * i) / 2048);
    // X and Y are independent fibre phases before bending at a ripple.
    const warp = new Float32Array(W);
    for (let i = 0; i < W; i++) {
      const x = i / W;
      warp[i] = 14.36 * x + 1.81 * sin(8.3 * x) + 0.174 * sin(x * 53.4) + 0.055 * sin(x * 141);
    }
    const pitch = new Float32Array(H);
    for (let j = 0; j < H; j++) {
      const y = j / H;
      pitch[j] = roll * 2 * y + 0.87 * sin(21.73 * y) + 0.26 * sin(63 * y) + 0.09 * sin(238 * y);
    }
    let idx = 0;
    for (let j = 0; j < H; j++) {
      const y = j / H;
      const turn = sin(11 * y) * 0.26 + 0.064 * sin(28.31 * y) + 0.019 * sin(y * 94);
      const shear = cos(4.4 * y) * 87;
      const slow = rng() - 0.49;
      const ref = pitch[j] * 2048;
      for (let i = 0; i < W; i++) {
        const knot = warp[i];
        const fl = light[(2048 * (knot + turn) + shear * light[(i * 23 + j * 3) & 2047]) & 2047];
        const wave = light[(ref + 97 * knot + 123 * fl) & 2047];
        const ring = light[(ref * 0.49 + knot * 13 + 74 * wave) & 2047];
        const shade =
          0.91 * fl - 0.37 * fl * wave + 0.42 * wave + slow * 0.71 + ring * 0.314 + (rng() - 0.49) * 0.77;
        const lit = shade > 0;
        map[idx++] = lit ? 255 : 69;
        map[idx++] = lit ? 242 : 29;
        map[idx++] = lit ? 180 : 20;
        map[idx++] = min(113, abs(shade) * 74);
      }
    }
    c.putImageData(paint, 0, 0);
  });
}
let surface;
export function grain(low) {
  if (!surface) surface = workTape(low);
}
const woods = {
  spruce: ['#be6c23', '#f7c86e', '#ffdf9c', '#ffdc88', '#e9ac63', '#e4a24b', '#bf7129'],
  maple: ['#96401c', '#dc7426', '#f7b34d', '#fedca0', '#eb983f', '#d0681d', '#8f381c'],
  nut: ['#401714', '#692d16', '#97502c', '#703113', '#85341b', '#4e231b', '#2c1715'],
  rose: ['#2b1312', '#79311e', '#a8441d', '#893415', '#5e201a', '#3c1a1b', '#210f17'],
  ebony: ['#100c0b', '#23161a', '#351d1c', '#231315', '#321a17', '#140d11', '#21171c'],
  teal: ['#0b2021', '#1d4d4c', '#31837a', '#286859', '#1d454b', '#0e2028'],
};
export function texture(c, x, y, w, h, amount = 1, join = false) {
  c.save();
  c.globalAlpha *= amount;
  if (join) {
    c.translate(x, y + h / 2);
    c.drawImage(surface, 0, 0, w, h / 2 + 1);
    c.scale(1, -1);
    c.drawImage(surface, 0, 0, w, h / 2);
  } else c.drawImage(surface, x, y, w, h);
  c.restore();
}
export function wood(c, path, x, y, w, h, kind = 'maple', power = 0.85, centre = false) {
  const shape = typeof path === 'string' ? new Path2D(path) : path;
  brush(c, shape, wash(c, x + w * 0.41, y, x + w * 0.62, y + h, ...woods[kind]));
  c.save();
  c.clip(shape);
  texture(c, x, y, w, h, power, centre);
  if (centre) fill(c, x, y + h * 0.5, w, 1.77, '#7f331842');
  c.restore();
}
export function ray(c, x, y, w, h, turn, opacity = 0.4) {
  const size = w * 0.5;
  c.save();
  c.translate(x, y);
  c.rotate(turn);
  c.globalAlpha *= opacity;
  c.fillStyle = wash(c, -size, 0, size, 0, '#ffebaf00', '#ffe9b34e', '#ffffd977', '#fff3db21', '#fff2e300');
  c.fillRect(-size, -h / 2, w, h);
  c.restore();
}
// A thin string of pearl dots along a purfling channel.
export function beads(c, x, y, d, n, r, ink) {
  c.fillStyle = ink;
  c.beginPath();
  for (let i = 0; i < n; i++) {
    c.moveTo(x + i * d + r, y);
    c.arc(x + i * d, y, r, 0, TAU);
  }
  c.fill();
}
// Each detailed surface has an explicit lifetime. Turning the phone or
// leaving the bench releases the old cutouts before fitting new ones.
export function bench(instrument, d, low) {
  const sheets = [];
  const make = (w, h, paint, x = w / 2, y = h / 2, k = d) => {
    const q = paper(
      w,
      h,
      (c) => {
        c.translate(x, y);
        paint(c);
      },
      k,
    );
    sheets.push(q);
    return (c, left = 0, top = 0, a = 0, r = 1) => {
      c.save();
      c.translate(left, top);
      if (a) c.rotate(a);
      if (r !== 1) c.scale(r, r);
      c.drawImage(q, -x, -y, w, h);
      c.restore();
    };
  };
  make.spare = (w, h) => {
    const q = paper(w, h, () => {}, d);
    sheets.push(q);
    return q;
  };
  const show = instrument(make, low, d);
  return {
    d,
    show,
    release() {
      for (const q of sheets) q.width = q.height = 1;
      sheets.length = 0;
    },
  };
}
