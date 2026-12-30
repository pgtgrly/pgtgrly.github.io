/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// The old town: narrow houses wall to wall, a flat roof on each, and on the roofs what stands on roofs. It is dealt out once,
// always the same way. The card gets it as boxes and as round things, and as a field of heights for its shadows.
import { random, hypot, max, min, abs, PI } from './paintbox.js';

// what a box is
export const HOUSE = 0,
  WALL = 1,
  CABIN = 2,
  WOOD = 3,
  LEDGE = 4,
  TILES = 5,
  BOARD = 6,
  BRICK = 7,
  STAGE = 8,
  LANE = 9;
// what a round thing is
export const TANK = 0,
  POT = 1,
  DOME = 2,
  POLE = 3,
  TREE = 4,
  TOWER = 5,
  SPIRE = 6,
  DRUM = 7;
export const FIELD = { x: -160, z: -520, w: 320, d: 600, cols: 512, rows: 1024, high: 48 };
export const HOME = 12; // metres: our own roof
const FLOOR = 3.1;

// `low(x, z)`: no roof there may be higher, or the way of the eye would go through a wall
export function town({ fine, low, keep = [] }) {
  const roll = random(1411),
    between = (a, b) => a + (b - a) * roll();
  const boxes = [],
    rounds = [],
    roofs = [],
    cloths = [];
  // x, y (its foot), z, width, height, depth
  const box = (x, y, z, w, h, d, kind, tint = roll(), turn = 0, more = 0) =>
    boxes.push([x, y + h / 2, z, turn, w / 2, h / 2, d / 2, kind, roll(), tint, y, more]);
  const round = (x, y, z, r, h, kind, tint = roll(), lean = 0) =>
    rounds.push([x, y, z, r, h, kind, roll(), tint, lean]);

  function furnish(x, z, w, d, y, near) {
    const t = 0.16,
      p = between(0.75, 1.05),
      kind = roll() < 0.24 ? BRICK : WALL,
      tint = roll();
    box(x, y, z + d / 2 - t / 2, w, p, t, kind, tint);
    box(x - w / 2 + t / 2, y, z, t, p, d, kind, tint);
    box(x + w / 2 - t / 2, y, z, t, p, d, kind, tint);
    box(x, y, z - d / 2 + t / 2, w, p, t, kind, tint);
    // the ledge on it, a little wider
    if (near) box(x, y + p, z + d / 2 - t / 2, w, 0.07, t + 0.1, LEDGE, tint);
    const cw = between(1.9, 2.5),
      cd = between(2.2, 3.1),
      side = roll() < 0.5 ? -1 : 1,
      cx = x + side * (w / 2 - cw / 2 - 0.2),
      cz = z - d / 2 + cd / 2 + between(0.2, max(0.25, d * 0.35)),
      ch = between(2.2, 2.6);
    let free = -side;
    if (roll() < 0.8 && w > 4.6) {
      box(cx, y, cz, cw, ch, cd, CABIN, tint);
      box(cx, y + ch, cz, cw + 0.3, 0.12, cd + 0.3, LEDGE, tint);
      if (roll() < 0.75) round(cx + between(-0.3, 0.3), y + ch + 0.12, cz, between(0.5, 0.68), between(1.0, 1.35), TANK);
    } else if (roll() < 0.6) round(cx, y, cz, 0.62, 1.3, TANK);
    // washing, from wall to wall or between two poles
    if (roll() < (near ? 0.62 : 0.4)) {
      const lz = z + between(-0.1, 0.3) * d,
        high = y + between(1.7, 2.1),
        a = x - w / 2 + 0.35,
        b = x + w / 2 - 0.35;
      for (const e of [a, b]) round(e, y, lz, 0.035, high - y + 0.08, POLE);
      let at = a + 0.2;
      while (at < b - 0.5) {
        const wide = between(0.45, 1.25);
        if (at + wide > b) break;
        if (roll() < 0.8) cloths.push([at + wide / 2, high, lz, wide, between(0.6, 1.45), roll(), roll() * PI]);
        at += wide + between(0.05, 0.3);
      }
    }
    if (near) {
      const n = Math.floor(between(1, 5));
      for (let i = 0; i < n; i++)
        round(x + free * between(0.1, w / 2 - 0.45), y, z + d / 2 - 0.42 - i * 0.1, between(0.13, 0.26), between(0.24, 0.46), roll() < 0.3 ? TREE : POT);
      if (roll() < 0.4) box(x + free * w * 0.2, y + 0.02, z - d * 0.1, 1.5, 0.05, 2.0, BOARD, roll(), between(-0.3, 0.3)); // chillies or a quilt in the sun
    }
    roofs.push({ x, z, w, d, y, p, free });
  } // prettier-ignore

  let z = 34;
  for (let row = 0; z > -500; row++) {
    const deep = between(9.5, 13),
      shift = between(-3, 0),
      far = max(0, 20 - z),
      wide = min(155, (fine ? 46 : 30) + far * (fine ? 0.92 : 0.62));
    let x = -wide + shift,
      lane = Math.floor(between(3, 7)),
      story = roll();
    while (x < wide) {
      const w = far > 210 ? between(8, 15) : between(4.8, 7.6),
        cx = x + w / 2,
        cz = z - deep / 2;
      story = story * 0.45 + roll() * 0.55;
      let floors = story < 0.36 ? 2 : story < 0.74 ? 3 : 4;
      if (roll() < 0.05) floors++;
      let y = floors * FLOOR + between(-0.35, 0.9);
      const top = min(low(cx, cz, w / 2 + 1.5, deep / 2 + 1.5), 99);
      if (y + 1.1 > top) y = max(5, top - 1.1);
      const mine = keep.find(
        (k) => abs(k.x - cx) < (k.w + w) / 2 - 0.1 && abs(k.z - cz) < (k.d + deep) / 2 - 0.1,
      );
      if (!mine) {
        const tiled = roll() < 0.13 && far < 330;
        box(cx, 0, cz, w - 0.05, y, deep, HOUSE, roll(), 0, tiled ? 1 : 0);
        if (tiled) box(cx, y, cz, w + 0.5, between(1.7, 2.3), deep + 0.5, TILES);
        else if (far < (fine ? 210 : 120)) furnish(cx, cz, w - 0.05, deep, y, far < 130);
        else if (roll() < 0.6) box(cx + between(-1, 1), y, cz, w * 0.4, 2.3, 3, CABIN);
      }
      x += w;
      if (--lane <= 0) {
        lane = Math.floor(between(3, 7));
        x += between(1.6, 2.6);
      }
    }
    z -= deep;
    if (row % 2) z -= between(2.4, 3.4);
  }
  // what everybody finds their way by: a mosque with its two towers, a temple, trees between the houses, blocks far out
  const mosque = [-58, -330];
  round(mosque[0], 13, mosque[1], 8.5, 10, DOME, 0.2);
  round(mosque[0] - 14, 12, mosque[1], 5.2, 6.4, DOME, 0.2);
  round(mosque[0] + 14, 12, mosque[1], 5.2, 6.4, DOME, 0.2);
  box(mosque[0], 0, mosque[1], 44, 14, 16, HOUSE, 0.42, 0, 1);
  for (const s of [-1, 1]) round(mosque[0] + s * 24, 0, mosque[1] + 9, 2.1, 44, TOWER, 0.2);
  round(52, 0, -262, 6.4, 38, SPIRE, 0.7);
  round(41, 0, -256, 3.7, 25, SPIRE, 0.7);
  round(-112, 0, -230, 5.4, 30, SPIRE, 0.4);
  round(96, 0, -390, 1.9, 40, TOWER, 0.5);
  for (let i = 0; i < (fine ? 40 : 16); i++) {
    const tz = between(-440, -30),
      tx = between(-1, 1) * (20 + (20 - tz) * 0.5);
    if (hypot(tx, tz) > 40 && low(tx, tz, 5, 5) > 17)
      round(tx, between(5, 9), tz, between(2.6, 4.6), between(5, 8), TREE);
  }
  for (let i = 0; i < 34; i++)
    box(between(-155, 155), 0, between(-512, -470), between(9, 20), between(16, 40), 9, HOUSE, 0.75, 0, 1);

  // the field of heights: red as high as it is, green smoothed over the roofs around
  const { cols, rows, high } = FIELD,
    heights = new Uint8Array(cols * rows * 2);
  const stamp = (x, z, w, d, y) => {
    const a = max(0, Math.round(((x - w / 2 - FIELD.x) / FIELD.w) * cols)),
      b = min(cols, Math.round(((x + w / 2 - FIELD.x) / FIELD.w) * cols)),
      c = max(0, Math.round(((z - d / 2 - FIELD.z) / FIELD.d) * rows)),
      e = min(rows, Math.round(((z + d / 2 - FIELD.z) / FIELD.d) * rows)),
      v = min(255, (y / high) * 255);
    for (let j = c; j < e; j++) for (let i = a; i < b; i++) if (heights[(j * cols + i) * 2] < v) heights[(j * cols + i) * 2] = v;
  }; // prettier-ignore
  const field = () => {
    for (const [x, y, z, , w, h, d, kind] of boxes) if (kind !== BOARD && kind !== LANE) stamp(x, z, max(0.7, w * 2), max(0.7, d * 2), y + h);
    for (const [x, y, z, r, h, kind] of rounds) if (kind !== POLE && kind !== POT) stamp(x, z, r * 1.6, r * 1.6, y + h * (kind === SPIRE ? 0.6 : 1));
    const R = 6,
      line = new Float32Array(max(cols, rows));
    const pass = (from, to, n, step) => {
      let sum = 0;
      for (let i = -R; i <= R; i++) sum += heights[from + min(n - 1, max(0, i)) * step];
      for (let i = 0; i < n; i++) {
        line[i] = sum / (2 * R + 1);
        sum += heights[from + min(n - 1, i + R + 1) * step] - heights[from + max(0, i - R) * step];
      }
      for (let i = 0; i < n; i++) heights[to + i * step] = line[i];
    };
    for (let j = 0; j < rows; j++) pass(j * cols * 2, j * cols * 2 + 1, cols, 2);
    for (let i = 0; i < cols; i++) pass(i * 2 + 1, i * 2 + 1, rows, cols * 2);
    return heights;
  }; // prettier-ignore
  return { boxes, rounds, roofs, cloths, box, round, field };
}
