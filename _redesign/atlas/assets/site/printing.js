/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// How the sheet is printed: the land, its lines and letters, the paper, and the islands with the game’s letters.
import { state } from './state.js';
import { CELL } from './atlas/stamps.js';
import { clamp, TAU } from './kit/shape.js';
import { before, mixed, tiles as LETTERS } from './speller.js';
import { calm, cv, g, gl, pHeight, pPrint, pPaper, pLine, pStamp, pCalm, art, s, at } from './stage.js';
import { seaAt } from './land.js';
import { life } from './life.js';
import { plate } from './atoll.js';

// ---------------------------------------------------------------- printing
const sunDir = () => {
  const a = Math.PI * 1.25 + s.sun + s.lean,
    z = 0.6;
  const r = Math.sqrt(1 - z * z);
  return [Math.cos(a) * r, Math.sin(a) * r, z];
};
function eye() {
  // what the canvas shows, in units
  const z = s.z / state.L.k,
    o = state.over * (s.z === 1 ? 1 : 1);
  return { x: s.cx, y: s.cy - o * z, z: z / state.scale };
}
const drawn = () => {
  const b = new Float32Array(4 * Math.max(1, LETTERS.length)),
    r = new Float32Array(b.length / 2);
  tiles().forEach((t, i) => {
    b.set(
      [
        t.x,
        t.y - Math.sin(Math.min(1, t.p) * Math.PI) * state.L.P.half * 0.9 * t.hop,
        state.L.P.half,
        LETTERS[i].late ? 2 : 1,
      ],
      i * 4,
    );
    const a = t.a + Math.sin(Math.min(1, t.p) * TAU) * 0.12 * t.hop;
    r.set([Math.cos(a), Math.sin(a)], i * 2);
  });
  const [vx, vy, R] = state.L.P.vol,
    F = [
      [0.15, -0.33],
      [0.18, -0.4],
      [0.22, -0.47],
      [0.28, -0.525],
      [0.34, -0.55],
      [0.4, -0.55],
      [0.45, -0.535],
      [0.476, -0.524],
    ],
    f = new Float32Array(16);
  F.forEach((p, i) => f.set([vx + p[0] * R, vy + p[1] * R], i * 2));
  return {
    uVol: [vx, vy, R],
    uFuse: f,
    uStar: [vx + 0.476 * R, vy - 0.524 * R],
    uTile: b,
    uTurn: r,
    uUp: new Float32Array(s.up),
    uBurn: s.burn > 0 ? 1 : 0,
    uBroke: s.broke,
    ...plate(state.L.P),
    uFloe: state.L.P.floe,
  };
};
// the letter islands, and the orders they come in: the short word, the long one, then mixed up
export const ORDERS = [
    LETTERS.slice(0, before.length).map((l) => l.i),
    ...[0, 1, 2, 3].map((order) => mixed(order)),
  ],
  TILT = [-0.05, 0.04, -0.03, 0.06];
// the plan has five places in a row. Five letters fill them; more of them stand closer and are smaller
export function row(P) {
  const n = LETTERS.length,
    few = Math.min(1, 5 / Math.max(1, n)),
    [a, , mid, , b] = P.slots,
    wave = P.slots.map((p) => p[1]);
  P.half *= few;
  P.slots = LETTERS.map(({ i }) => [mid[0] + (i - (n - 1) / 2) * ((b[0] - a[0]) / 4) * few, wave[i % 5]]);
}
const slot = (i) => {
  const k = ORDERS[s.spell].indexOf(i);
  return k < 0 ? i : k;
};
export const tiles = () => {
  if (!s.tiles || s.tiles.of !== state.L.P.slots) {
    s.tiles = LETTERS.map(({ i }) => {
      const [x, y] = state.L.P.slots[slot(i)];
      return { x, y, x0: x, y0: y, x1: x, y1: y, a: TILT[i % 4], p: 1, hop: 0 };
    });
    s.tiles.of = state.L.P.slots;
  }
  return s.tiles;
};
export function respell(k) {
  tiles();
  s.spell = k;
  LETTERS.forEach(({ i }) => {
    const t = s.tiles[i],
      [x, y] = state.L.P.slots[slot(i)];
    t.x0 = t.x;
    t.y0 = t.y;
    t.x1 = x;
    t.y1 = y;
    t.p = calm ? 1 : -i * 0.14;
    t.hop = Math.hypot(x - t.x, y - t.y) > 4 ? 1 : 0;
    s.upTo[i] = ORDERS[k].includes(i) ? 1 : 0;
    if (calm) {
      t.x = x;
      t.y = y;
      s.up[i] = s.upTo[i];
    }
  });
  state.all = true;
}
export const sheetOf = () => {
  const l = state.L.P.slots,
    h = state.L.P.half * 2.6;
  return l.length ? [l[0][0] - h, l[0][1] - h, l.at(-1)[0] + h, l.at(-1)[1] + h] : [0, 0, 0, 0];
};
function press(box, heights = true) {
  // make the picture of the land again, all of it or only a box
  const c = [at.x, at.y, at.z, 0],
    w = cv.width,
    h = cv.height;
  gl.viewport(0, 0, w, h);
  gl.disable(gl.BLEND);
  if (box) {
    const x0 = Math.floor((box[0] - at.x) / at.z),
      x1 = Math.ceil((box[2] - at.x) / at.z),
      y0 = Math.floor((box[1] - at.y) / at.z),
      y1 = Math.ceil((box[3] - at.y) / at.z),
      X = clamp(x0, 0, w),
      Y = clamp(h - y1, 0, h),
      X1 = clamp(x1, 0, w),
      Y1 = clamp(h - y0, 0, h);
    if (X1 <= X || Y1 <= Y) return;
    gl.enable(gl.SCISSOR_TEST);
    gl.scissor(X, Y, X1 - X, Y1 - Y);
  }
  const D = drawn(),
    base = { ...D, uView: c, uRes: [w, h], uT: s.t };
  if (heights) {
    gl.bindFramebuffer(gl.FRAMEBUFFER, state.hT.f);
    pHeight.use({ ...base, uLand: state.land, uGrid: [state.L.P.gw, state.L.P.gh], uCell: 4, uInv: s.inv });
    g.cover();
  }
  gl.bindFramebuffer(gl.FRAMEBUFFER, state.aT.f);
  pPrint.use({
    ...base,
    uH: state.hT.t[0],
    uM: state.hT.t[1],
    uSun: sunDir(),
    uSea: s.sea,
    uIce: s.ice,
    uSlide: s.slide,
    uRain: s.rain,
    uInk: 1,
    uDense: s.dense * (state.L.small ? 1.7 : 1),
  });
  g.cover();
  gl.enable(gl.BLEND);
  gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA);
  for (const b of [...Object.values(state.batches), ...state.streams]) {
    pLine.use({
      uView: c,
      uRes: [w, h],
      uSwell: 1 + s.rain * 1.1,
      uGrow: b.grow,
      uH: state.hT.t[0],
      uM: state.hT.t[1],
      uSea: seaAt(),
      uMask: b.mask,
    });
    b.mesh.draw();
  }
  if (state.clear && s.wholeTo < 0.5 && s.whole < 0.4) {
    pCalm.use({ uView: c, uRes: [w, h] });
    state.clear.draw();
  }
  gl.disable(gl.BLEND);
  gl.disable(gl.SCISSOR_TEST);
}
export const stamp = (n, x, y, w, { turn = 0, flip = 1, alpha = 1, cut = 1 } = {}) => {
  const v = cur;
  if (
    alpha <= 0 ||
    x + w < v.x ||
    y + w < v.y ||
    x - w > v.x + v.z * cv.width ||
    y - w > v.y + v.z * cv.height
  )
    return;
  const c = CELL[n];
  pStamp.use({
    uView: [v.x, v.y, v.z, 0],
    uRes: [cv.width, cv.height],
    uBox: [x, y, w, w],
    uCell: flip < 0 ? [c[0] + c[2], c[1], c[2], -1] : [c[0], c[1], c[2], 1],
    uTurn: [Math.cos(turn), Math.sin(turn)],
    uArt: art,
    uAlpha: alpha,
    uCut: cut,
  });
  g.cover6();
};
const six = g.mesh([2], new Float32Array(12), new Uint32Array([0, 1, 2, 3, 4, 5]));
g.cover6 = () => six.draw();
export const moving = g.mesh([2, 2, 4, 4], new Float32Array(12), new Uint32Array(3), true);
export let cur = at;
export function draw() {
  if (state.dead || !state.W) return;
  cur = eye();
  const snap = cur.z;
  cur.x = Math.round(cur.x / snap) * snap;
  cur.y = Math.round(cur.y / snap) * snap;
  const moved = cur.x !== at.x || cur.y !== at.y || cur.z !== at.z || at.w !== cv.width || at.h !== cv.height;
  if (moved || state.all) {
    Object.assign(at, { x: cur.x, y: cur.y, z: cur.z, w: cv.width, h: cv.height });
    press(null);
  } else {
    if (state.dirty.length)
      press(
        state.dirty.reduce((a, b) => [
          Math.min(a[0], b[0]),
          Math.min(a[1], b[1]),
          Math.max(a[2], b[2]),
          Math.max(a[3], b[3]),
        ]),
      );
    if (s.lick) {
      const [x, y, R] = state.L.P.vol;
      press([x - R, y - R, x + R, y + R], false);
    }
  }
  state.all = false;
  state.dirty = [];
  s.lick = 0;
  gl.bindFramebuffer(gl.FRAMEBUFFER, null);
  gl.viewport(0, 0, cv.width, cv.height);
  pPaper.use({
    uArt: state.aT.t[0],
    uH: state.hT.t[0],
    uView: [cur.x, cur.y, cur.z, 0],
    uRes: [cv.width, cv.height],
    uSheet: state.L.sheet,
    uFrame: [0, 0, state.L.SW, state.L.SH],
    uFold: state.L.fold,
    uSun: sunDir(),
    uT: s.t,
    uRain: s.rain,
    uSlip: s.slip,
    uFlash: s.flash,
    uSea: seaAt(),
    uCloud: calm ? 0.5 : 0.85,
    uTick: state.L.small ? 60 : 48,
    uRing: s.ring,
  });
  g.cover();
  gl.enable(gl.BLEND);
  gl.blendFunc(gl.DST_COLOR, gl.ZERO);
  life();
  gl.disable(gl.BLEND);
}
