/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// Where everything lies inside its window. Measured in dots from the middle of the window: x to the right, z down.
import { clamp } from '../page.js';

// how much a window shows at a stop. p: pixels from dot to dot; FW, FH: the window in dots; cols, rows: the lattice that fits; M: a round one
export function base(W, H, tall) {
  const p = tall ? W / clamp(W / 39, 10, 14) : H / 11.6,
    FW = W / p,
    FH = H / p,
    odd = (v) => Math.floor((v - 0.9) / 2 - 0.5) * 2 + 1,
    cols = odd(FW),
    rows = tall ? odd(FH) : 11,
    mx = (cols - 1) / 2,
    mz = (rows - 1) / 2;
  return {
    W,
    H,
    tall,
    flat: !tall && p < 45,
    slim: tall && FH < 20, // a phone with little height
    p,
    FW,
    FH,
    cols,
    rows,
    mx,
    mz,
    X: mx + 0.4,
    Z: mz + 0.4,
    M: !tall ? 11 : FH > 19 ? 9 : 7,
  };
}
// Leave a full line of selector buttons beside the two of them. The same
// left edge sizes the little yard in which Botch and Fetch stand.
const words = (o) => Math.min(4.7 - o.mx * 0.54, o.mx - 0.65 - Math.min(294, o.W * 0.55) / o.p);
// how wide the words may be at each stop
export function widths(o) {
  const { mx, FW, W, p, flat, tall, slim } = o;
  if (tall)
    return {
      work: 2 * mx - 1.8,
      talk: 2 * mx - 0.6,
      studio: slim ? FW - 1.2 : 2 * mx - 1.04,
      leaf: 2 * mx - 1.05,
      blog: 2 * mx - 1,
      draw: FW - 0.9,
    };
  return {
    work: 6.1,
    talk: flat ? 14 : 4.5,
    studio: Math.min(flat ? 99 : 10.5, mx - 0.65 - words(o)),
    leaf: flat ? 2 * mx - 2.6 : Math.min(16, 2 * mx - 3.4),
    blog: 4.4,
    draw: FW / 2 - 5.75 - Math.min(48, Math.max(16, W * 0.024)) / p,
  };
}
// need: how much room the words take, in pixels. many: how many plates there are (index.html puts out six at most, and on a sideways phone they fit too)
export function arrange(o, need, many) {
  const w = widths(o),
    n = {};
  for (const k in need) n[k] = need[k] / o.p;
  o.work = o.tall ? { rx: o.mx - 0.45, rz: clamp(n.work / 2 + 2.1, 3, o.mz - 2.4) } : { rx: 3.55, rz: 3.55 };
  if (o.tall) plates1(o, n, w, many);
  else plates(o, n, w, many);
  studio(o, n, w);
  writing(o, n, w);
  drawing(o, n, w);
  return o;
}
// brass plates in one row, or in two
function plates(o, n, w, many) {
  const { p, mx, FH, FW, flat } = o,
    rows = many > 3 ? 2 : 1,
    top = Math.ceil(many / rows),
    foot = 5.55;
  o.talk = { x: 0, z: flat ? -FH / 2 + 0.25 + n.talk / 2 : -4.55, w: w.talk, h: n.talk };
  let r, step;
  if (rows === 1) {
    r = flat ? clamp(124 / p, 2.5, (FW - 1.8) / 6) : 2.5;
    step = flat ? 2 * r + 0.35 : clamp((mx + 0.4) * 0.66, 5.5, 7.2);
  } else {
    const head = flat ? o.talk.z + n.talk / 2 + 0.15 : -3.4;
    r = Math.min((foot - head - 0.2) / 4, (FW - 0.8) / top / 2 - 0.1);
    step = Math.min(2 * r + 1.1, (FW - 0.8 - 2 * r) / Math.max(1, top - 1));
  }
  o.plates = Array.from({ length: many }, (_, i) => {
    const row = i < top ? 0 : 1,
      k = row ? i - top : i,
      m = row ? many - top : top;
    return {
      x: (k - (m - 1) / 2) * step,
      z: rows === 1 ? (flat ? 5.45 - r : 0.5) : foot - r - (1 - row) * (2 * r + 0.2),
      r,
    };
  });
}
// the same on a phone held upright: from side to side on the way down, and close together when there are many
function plates1(o, n, w, many) {
  const { FW, FH } = o,
    top = -FH / 2 + 0.4,
    z0 = top + n.talk + 0.2,
    room = FH / 2 - 0.45 - z0;
  o.talk = { x: 0, z: top + n.talk / 2, w: w.talk, h: n.talk };
  let r,
    step = 0,
    off = 0;
  if (many > 3) {
    const rows = Math.ceil(many / 2);
    r = Math.min(FW / 4 - 0.12, room / (2 * rows + 0.9));
    o.plates = Array.from({ length: many }, (_, i) => ({
      x: (i % 2 ? 1 : -1) * (FW / 4 - 0.02),
      z: z0 + r + Math.floor(i / 2) * (2 * r + 0.1) + (i % 2) * r * 0.9,
      r,
    }));
    return;
  }
  for (r = Math.min(3.15, room / 2); r > 2.2; r -= 0.05) {
    if (many < 2) break;
    step = Math.min((room - 2 * r) / (many - 1), 2 * r + 0.6);
    off = Math.max(
      Math.min(1.1, FW / 2 - r - 0.15),
      Math.sqrt(Math.max(0, (2 * r + 0.12) ** 2 - step * step)) / 2,
    );
    if (off <= FW / 2 - r - 0.08) break;
  }
  const spare = (room - 2 * r - step * (many - 1)) / 2;
  o.plates = Array.from({ length: many }, (_, k) => ({
    x: many < 2 ? 0 : k % 2 ? off : -off,
    z: z0 + spare + r + k * step,
    r,
  }));
}
// the studio: the picture, Botch beside it and Fetch below it. The words stand next to them, or under them on a phone
function studio(o, n, w) {
  const { mx, mz, FW, FH, tall, slim } = o;
  let y;
  if (tall) {
    const z1 = mz - 0.8,
      z0 = z1 - n.studio;
    o.say = { x: 0, z: (z0 + z1) / 2, w: w.studio, h: n.studio };
    y = {
      x0: -FW / 2 + (slim ? 0.7 : 1.75),
      x1: FW / 2 - 0.3,
      z0: -FH / 2 + (slim ? 0.8 : 1.35),
      z1: z0 - 0.35,
    };
  } else {
    const x0 = words(o);
    o.say = { x: x0 + w.studio / 2, z: o.flat ? 0.12 : 0, w: w.studio, h: n.studio };
    y = { x0: -mx + 0.95, x1: x0 - 0.55, z0: -mz + 0.6, z1: mz - 0.6 };
  }
  o.yard = y;
  crowd(o, y, tall);
}
// k: the size of Botch or Fetch, from one of its own dots to the next
function crowd(o, y, tall) {
  const W = y.x1 - y.x0,
    H = y.z1 - y.z0,
    k = Math.min(H / 12.6, W * 0.06),
    r = Math.min(H * (tall ? 0.21 : 0.25), W * 0.31),
    under = Math.min((H - 2 * r - 0.35) / 8.6, (W - 8.9 * k) / 10.8);
  o.robot = { x: y.x0 + 4.5 * k, z: y.z1, k };
  o.mark = { x: y.x1 - r - 0.1, z: y.z0 + r + 0.1, r };
  o.dog = { x: y.x1 - 6 * under, z: y.z1, k: under };
  // where there is little height, the dog stands between the robot and the picture
  const R = H * 0.36,
    beside = Math.min((H - 0.1) / 9.4, (W - 8.9 * k - 2 * R - 0.2) / 10.8);
  o.beside = tall && beside > under;
  if (!o.beside) return;
  o.mark = { x: y.x1 - R - 0.1, z: y.z1 - R - 0.05, r: R };
  o.dog = { x: y.x1 - 2 * R - 0.2 - 6 * beside, z: y.z1, k: beside };
}
function writing(o, n, w) {
  const { mz, tall, flat } = o;
  if (tall) {
    const rest = 2 * mz + 0.7 - n.blog - n.leaf,
      t = clamp(Math.round(rest * 0.56), 1, 4),
      z = -mz - 0.4 + t;
    o.blog = { x: 0, z: z + n.blog / 2, w: w.blog, h: n.blog };
    o.leaf = { x: 0, z: z + n.blog + 0.1 + n.leaf / 2, w: w.leaf, h: n.leaf };
    return;
  }
  const h = Math.max(flat ? 6.2 : 5.1, n.leaf);
  o.leaf = { x: 0, z: flat ? mz + 0.1 - h / 2 : Math.min(0.5, mz - 0.7 - h / 2), w: w.leaf, h };
  o.blog = { x: 0, z: flat ? -4.75 : -4.45, w: 4.4, h: n.blog };
}
function drawing(o, n, w) {
  const { FW, FH, M, tall } = o;
  if (!tall) {
    o.drawn = { z: 0 };
    return;
  }
  const all = n.draw + M + n.bowls + 0.9,
    z = -FH / 2 + Math.max(0.35, (FH - all) / 2);
  o.drawn = {
    say: { x: 0, z: z + n.draw / 2, w: w.draw },
    z: z + n.draw + 0.45 + M / 2,
    free: FH / 2 - z - all,
    bowls: { x: 0, z: z + n.draw + M + 0.9 + n.bowls / 2, w: FW - 0.6 },
  };
}
// where the line leaves the stone bare, stop by stop: (x, z) in dots, true inside
export function bare(o) {
  const { tall, flat } = o,
    boxed = (b, x, z, a = 0.5, c = a) => Math.abs(x - b.x) < b.w / 2 + a && Math.abs(z - b.z) < b.h / 2 + c,
    title = (x, z) => Math.abs(x) < 2.1 && z < -3.4;
  return {
    work: (x, z) => Math.hypot(x / o.work.rx, z / o.work.rz) < 1,
    talks: (x, z) =>
      o.plates.some((q) => Math.hypot(x - q.x, z - q.z) < q.r + 0.12) ||
      (tall || flat ? z < o.talk.z + o.talk.h / 2 + 0.3 && Math.abs(x) < o.talk.w / 2 + 0.2 : title(x, z)),
    writing: (x, z) =>
      boxed(o.leaf, x, z, tall ? 0.15 : 0.12, 0.1) || (tall ? boxed(o.blog, x, z, 0.1, 0.1) : title(x, z)),
    // with little height the pattern is only under the words, so that they can be as wide as the window
    studio: (x, z) =>
      (o.slim && z < o.say.z + o.say.h / 2 + 0.3) ||
      (x > o.yard.x0 - 0.1 &&
        x < o.yard.x1 + (tall ? 0.1 : 0.4) &&
        z > o.yard.z0 - 0.1 &&
        z < o.yard.z1 + 0.1) ||
      boxed(o.say, x, z, 0.28, 0.32),
  };
}
