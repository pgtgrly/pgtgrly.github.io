/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// Where everything stands, for a window of this size. One unit is a white key at the front of the piano; the paper hangs at depth 0.
import { clamp } from './kit/shape.js';
import { TRACKS } from './pictures.js';

export const D = 24, // how far the eye is from the paper
  YK = -9.6, // how high the keys are, below the eye
  ZB = 1.5; // the front of the board over the keys

export function place(W, H, band) {
  // Across a short screen move the works to the sides. The narrow
  // upright layout would put its two spools on top of each other.
  const compact = !band && W > H && H <= 640,
    phone = !compact && (W < 700 || W < H * 0.82),
    U = band
      ? Math.min(W / 24, 46)
      : compact
        ? Math.min(W / 25, H / 18.5)
        : phone
          ? clamp(W / 13, 26, 46)
          : Math.min(W / 28.8, H / 17.6),
    // Each die sits about 0.8 key widths behind the front lip in
    // perspective. Leave that row clear of the fixed 52 px nameboard.
    front = band ? H + 60 : H - Math.max(phone ? 12 : U * 0.5, 56 - U * 0.735),
    eye = front - ((9.6 * D) / (D - 7.7)) * U,
    yl = YK + (phone ? 1.45 : 0.86), // the ledge
    ly = eye - yl * U,
    l1 = eye - (yl * U * D) / (D - ZB),
    PW = Math.round(
      compact
        ? Math.min(W - Math.max(4.8 * U, 72), 614)
        : phone
          ? Math.min(W - 26, 640)
          : Math.min(W * 0.64, (ly - 40) * 1.62),
    ),
    hp = PW / 2 / U,
    under = phone ? 66 : 0, // on a phone the hammers show in a strip below the paper
    by = phone ? ly - under - U : ly - U * 0.62,
    bar = phone ? 8 : U * 0.22,
    yr = (phone ? 26 : U * 0.62) + (phone ? 30 : U * 1.02),
    mar = phone ? 7 : 20;
  const at = (sx, sy, z) => [(((sx - W / 2) / U) * (D - z)) / D, (((eye - sy) / U) * (D - z)) / D, z];
  const p = {
    W,
    H,
    phone,
    compact,
    U,
    eye,
    yl,
    ly,
    l1,
    PW,
    PL: Math.round((W - PW) / 2),
    hp,
    ty: phone ? 26 : U * 0.62, // the upper spool
    by, // and the lower one
    bar,
    yr, // the brass bar that reads the holes
    mar,
    pit: (PW - mar * 2) / TRACKS,
    ya: at(0, phone ? ly - 40 : ly - U * 3.1, -2.5)[1],
    yp: phone ? 99 : at(0, U * 2.7, -5.3)[1],
    base: -(phone ? 10 : U * 0.3),
    // how far the page can still go when the paper has run out: down to the pedals
    deep: band ? 0 : Math.round(Math.min(H * 0.74, eye + (21.1 * U * D) / (D - 6) - H)),
  };
  candles(p, at, band);
  boxes(p, under);
  return p;
}
function candles(p, at, band) {
  const { W, U, phone, ly, hp } = p,
    w = W / 2 / U,
    a = hp + 1.18,
    b = w - 0.95,
    stand = phone || band,
    size = U * (phone ? 0.46 : band ? 0.52 : 0.6),
    cx = phone ? w - 0.72 : (a + b) / 2,
    cy = stand ? ly + 6 - size * 4.27 : U * 3.9;
  p.side = [a, b];
  p.flames = [-1, 1].map((s) => [W / 2 + s * cx * U, cy, size]);
  p.lights = p.flames.map(([x, y]) => at(x, y - size * 0.9, phone ? 4 : 4.6));
  p.arm = stand || b - a < 1.4 ? 0 : ((cx - a + 0.3) * U) / size;
}
// the parts of the window that each picture has to fill
function boxes(p, under) {
  const { W, H, U, phone, ly, l1, hp, side } = p,
    [a, b] = side;
  p.boxes = {
    works: phone
      ? [[0, ly - under, W, ly]]
      : b > a
        ? [
            [W / 2 - b * U, 0, W / 2 - a * U, ly],
            [W / 2 + a * U, 0, W / 2 + b * U, ly],
          ]
        : [],
    paper: [
      phone ? 0 : W / 2 - (hp + 0.3) * U,
      0,
      phone ? W : W / 2 + (hp + 0.3) * U,
      phone ? ly - under : ly,
    ],
    keys: [0, l1, W, H],
  };
}
// the same places, told to the stylesheet
export function tell(p, style) {
  const { U, eye, l1, by, yr, bar, ly, PL, PW } = p,
    seen = (y, z) => eye - (y * U * D) / (D - z);
  for (const [k, v] of Object.entries({
    pl: PL,
    pw: PW,
    wt: yr + bar * 0.74,
    wb: by,
    wh: by - yr - bar * 0.74,
    bt: l1,
    bh: seen(YK, ZB) - l1,
    ky: seen(YK + 0.5, ZB),
    lk: ly,
    sy: Math.max(p.H, eye + (10.42 * U * D) / (D - 8.1)),
    sh: (2.28 * U * D) / (D - 8.1),
  }))
    style.setProperty(`--${k}`, `${v.toFixed(1)}px`);
}
