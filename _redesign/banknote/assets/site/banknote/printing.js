/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// The press: lace first, then the engraving, then the sheet with the light on it, and the loupe over that.
import { gl, Mesh, Target, clamp, cover, picture, raw, smooth } from './gl.js';
import * as cut from './cut.js';
import * as sheet from './sheet.js';
import * as P from './plates.js';
import { FO, NOLINE } from './folding.js';
import { SIDES, cx, live } from './scenes.js';
import { ink, setting } from './type.js';
import { HAND, PI, lamp, lens, mode, note, pose, prints, sparse, tilt, toNote } from './note.js';

const { lin } = P;
export const canvas = document.querySelector('.world');

const creased = cut.crumple();
const buckle = raw(creased.data, creased.N, creased.N);
const moth = cut.moth();
const blank = raw(new Uint8Array(4), 1, 1);
const paper = new Mesh(sparse ? sheet.grid(120, 84) : sheet.grid(200, 128));
// what is worked out for every picture: the lace, the engraving, the sheet's shadow, and the first two again under the loupe
export const U = new Target({ mip: true });
export const I = new Target({ ms: sparse ? 0 : 4, mip: true, depth: true });
const SH = new Target({ mip: true });
const LU = new Target();
const LI = new Target({ ms: sparse ? 0 : 4, depth: true });

const spill = new Float32Array(24);
const creases = new Float32Array(40);
const text = document.createElement('canvas');
const under = document.createElement('canvas');
let textTex = null;
let lensTex = null;

/* ---- printing ---- */
const L3 = () => {
    const x = lamp[0] * 1.5,
      y = lamp[1] * 1.3,
      z = 0.82,
      l = Math.hypot(x, y, z);
    return [x / l, y / l, z / l];
  },
  S = () => (note.tiny ? 3.5 : 4.3);
const common = (px) => ({
  uNz: cx.nz,
  uPx: px,
  uS: S(),
  uL: L3(),
  uT: note.t,
  uLean: [tilt[0] * 0.9, tilt[1] * 0.9],
});
// The six uniforms go straight to GL on this thread. Reuse their
// packing storage for the next face and again under the loupe.
const pairs = [];
const quiet = new Float32Array(16);
const emptyMoth = new Float32Array(28);
const two = (slot, a, b) => {
  const o = (pairs[slot] ??= new Float32Array(a.length * 2));
  o.set(a);
  o.set(b, a.length);
  return o;
};
function ground(target, R, px, i) {
  const s = SIDES[i],
    v = live(i),
    p = s.p,
    A = P.bands(p.sets[v.set % p.sets.length]),
    sh = v.shock,
    B = sh ? P.bands(p.sets[sh.next % p.sets.length]) : A,
    Q = quiet.fill(0);
  p.quiet.forEach((r, j) => Q.set(r, j * 4));
  target.begin(1, 1, 1, 1);
  gl.disable(gl.DEPTH_TEST);
  cx.cut.ground.use(common(px), {
    uR: R,
    uHalf: [note.NW / 2, note.NH / 2],
    uFrame: [note.tiny ? 9 : 13, note.tiny ? 20 : 30, 0, 0],
    uShock: sh ? [sh.x, sh.y, sh.r, (sh.amp || 46) * Math.max(0.25, 1 - sh.r / cx.far)] : [0, 0, 0, 0],
    uA: two(0, A.A, B.A),
    uB: two(1, A.B, B.B),
    uC: two(2, A.C, B.C),
    uQ: Q,
    uI0: lin(s.iris[(v.swap || 0) % 3]),
    uI1: lin(s.iris[(1 + (v.swap || 0)) % 3]),
    uI2: lin(s.iris[(2 + (v.swap || 0)) % 3]),
    uI3: lin(s.k[0]),
    uField: s.field,
    uWave: v.wave || 0,
    uIris: [s.dir[0] / note.NW, s.dir[1] / note.NH],
    uPrint: cx.print.tex,
    uRows: cx.print.n,
    // Before the title has been cut, the inactive watermark still
    // needs a valid sampler. The first visible side can be any one.
    uType: cx.name?.tex ?? cx.print.tex,
    uGhost: [0, 0, 1, 0],
  });
  cover();
  target.end();
}
function engrave(target, R, px, i) {
  target.begin();
  live(i).draw(R, common(px));
  gl.disable(gl.DEPTH_TEST);
  target.end();
}
const inks = (i) => {
  const s = SIDES[i],
    p = s.p;
  return {
    uK0: lin(s.k[0]),
    uK1: lin(s.live?.swap % 3 ? s.k[2] : s.k[1]),
    uK1b: lin(s.k1b || s.k[1]),
    uSplit: p.split || [-9e3, -8e3],
    uK2: lin(s.k[2]),
    uK2b: lin(s.k2b || s.k[2]),
    uSide: p.side || [9e3, 9e3],
    uOvi: i ? 0 : 1,
  };
};

/* ---- the words, when they have to be ink ---- */
export const settings = {};
const which = (i) =>
    i + '/' + [...prints[i].querySelectorAll('.app')].findIndex((e) => !e.closest('[inert]')),
  lines = (i) => (settings[which(i)] ||= setting(prints[i]));
export function inkText(i) {
  if (note.textOf === which(i)) return;
  note.textOf = which(i);
  const k = Math.min(sparse ? 1.25 : 2, Math.max(1.2, note.pr * 1.3));
  text.width = note.NW * k;
  text.height = note.NH * k;
  ink(text, lines(i), 0, 0, k);
  textTex = picture(text, { old: textTex });
}

export function draw() {
  const px = U.w / note.NW,
    whole = [0, 0, note.NW / 2, note.NH / 2],
    i = note.shown,
    v = live(i),
    p = SIDES[i].p;
  if (note.stale !== i) {
    ground(U, whole, px, i);
    note.stale = i;
  }
  if (Math.abs(Math.abs(pose.ang) - PI / 2) > 0.03 || note.act) engrave(I, whole, I.w / note.NW, i);
  const torch = [HAND.x, HAND.y, (note.tiny ? 0.42 : 0.24) * Math.max(note.W, note.H)],
    light = {
      uLamp: [lamp[0] * note.W * 0.75, lamp[1] * note.H * 0.8, note.D * 0.42],
      uLampC: [1.02, 0.965, 0.87],
      uTorch: torch,
      uBack: mode.back,
      uUV: mode.uv,
      uCo: cx.nz,
      uNote: [note.NW, note.NH],
      uView: [note.W, note.H],
      uD: note.D,
      uM: pose.m,
      uT: note.t,
      uUp: [0, 0],
    };
  const mark = (p.moth && live(2)) || null;
  spill.fill(0);
  note.spills
    .slice(-6)
    .forEach((b, j) => spill.set([b.x, b.y, b.R * (1 - Math.pow(1 - clamp(b.t / 1.7), 3)), b.s], j * 4));
  const cr = creases.fill(0);
  note.creases.forEach((c, j) => cr.set(c, j * 4));
  let zoom = null;
  const lensOn = lens.seen > 0.01 && !note.act;
  if (lensOn) {
    const c = lens.calm ? [lens.x * 0.5, lens.y * 0.5] : toNote(lens.x + note.W / 2, note.H / 2 - lens.y),
      span = lens.R / lens.zoom,
      n = Math.min(sparse ? 448 : 960, Math.round(lens.R * 2 * note.pr)),
      R = [c[0], c[1], span, span];
    LU.size(n, n);
    LI.size(n, n);
    ground(LU, R, n / (2 * span), i);
    engrave(LI, R, n / (2 * span), i);
    let has = 0;
    if (!lens.calm) {
      const k = n / (2 * span);
      under.width = under.height = n;
      ink(under, lines(i), c[0] - span + note.NW / 2, note.NH / 2 - c[1] - span, k);
      lensTex = picture(under, { old: lensTex, mip: false });
      has = 1;
    }
    zoom = { uAt: c, uSpan: span, uHasX: has };
  } else if (LI.t && Math.abs(note.uNow - 4) > 1.12) {
    // These supersampled engravings are useful only while the lens is in view.
    LU.free();
    LI.free();
  }
  const bent = {
    uCr: buckle,
    uBall: FO.ball,
    uLimp: 0,
    uBend: [pose.bend[0], pose.bend[1], 11, note.t],
    uF: FO.F,
    uK: FO.K,
    uLine: note.act?.lines
      ? (note.act.bundle ??= new Float32Array(note.act.lines.flat().concat([0, 0, 0, 0])))
      : NOLINE,
    uSnap: note.act?.lines ? Math.max(note.NW / 200, note.NH / 128) * 0.62 : 0,
  };
  const edge = sparse ? 208 : 360;
  SH.size(edge, Math.round((edge * note.H) / note.W)).begin();
  gl.disable(gl.DEPTH_TEST);
  cx.shade.use(light, bent);
  paper.draw();
  SH.end();
  gl.bindFramebuffer(gl.FRAMEBUFFER, null);
  gl.viewport(0, 0, canvas.width, canvas.height);
  gl.clearColor(0, 0, 0, 1);
  gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);
  gl.enable(gl.DEPTH_TEST);
  const slip = v.slip || [0, 0];
  cx.face.use(light, inks(i), bent, {
    uSlip: [slip[0] / note.NW, slip[1] / note.NH],
    uU: U,
    uI: I,
    uHair: cx.hair,
    uFoil: p.strip?.[3] ? 1 - mode.back : 0,
    uStrip: p.strip || [0, 0, 0, 0],
    uWorn: note.worn,
    uCrease: cr,
    uCreaseN: note.creases.length,
    uSpill: spill,
    uDim: 1,
    uInkH: 1.1,
    uText: note.inked ? 1 : 0,
    uMarkAt: [0, 0, 0, p.thread ?? -9999],
    uPrint: cx.print.tex,
    uRows: cx.print.n,
    uTx: note.inked && textTex ? textTex : blank,
    uMark: moth,
    uMoth: mark ? mark.at : emptyMoth,
    uMothK: mark ? mark.k : emptyMoth,
    uHush: p.quiet[0] || [0, 0, -99, -99],
  });
  paper.draw();
  gl.depthFunc(gl.LEQUAL);
  cx.desk.use(light, { uShade: SH, uLift: pose.lift });
  cover();
  gl.depthFunc(gl.LESS);
  gl.disable(gl.DEPTH_TEST);
  if (zoom) {
    gl.enable(gl.BLEND);
    gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA);
    const e = lens.calm ? 1 : 0.8 + 0.2 * smooth(0, 1, lens.seen);
    cx.lens.use(light, inks(i), zoom, {
      uSlip: slip.map((v) => v / (2 * zoom.uSpan)),
      uLU: LU,
      uLI: LI,
      uLX: zoom.uHasX ? lensTex : blank,
      uLens: [lens.x, lens.y, lens.R * e, 0],
      uInkH: 2.6,
      uCalm: lens.calm ? 1 : 0,
      uSeen: smooth(0, 1, lens.seen),
      uThread: p.thread ?? -9999,
      uPrint: cx.print.tex,
      uRows: cx.print.n,
      uMark: moth,
      uMoth: mark ? mark.at : emptyMoth,
      uMothK: mark ? mark.k : emptyMoth,
      uSpill: spill,
      uWorn: 0,
      uCr: buckle,
      uHair: cx.hair,
    });
    gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
    gl.disable(gl.BLEND);
  }
  if (note.ledger) return;
  // An ordinary plane at rest on touch devices, without perspective
  // text rasterisation or an off-pixel translation. Turning, folding
  // and crumpling carry the same ink on the mesh instead.
  if (note.stillInk) {
    if (note.under !== i) {
      prints.forEach((el, j) => el.classList.toggle('on', j === i));
      note.under = i;
    }
    return;
  }
  const f = (v) => +v.toFixed(5),
    css = `perspective(${note.D}px) matrix3d(${[...pose.m].map((v, j) => f((j % 4 === 1) !== (j >> 2 === 1) ? -v : v)).join()})`;
  prints.forEach((e, j) => {
    const on = j === i && !(j === 3 && mode.uv < 0.5) && !(j === 4 && lens.big < 0.3);
    e.classList.toggle('on', on);
    if (!on) return;
    if (j === 4) e.style.transform = `translate(-50%, -50%) translate(${f(lens.x)}px, ${f(-lens.y)}px)`;
    else e.style.transform = `translate(-50%, -50%) ${css}`;
    const hole = zoom && !lens.calm;
    if (hole || e.masked) {
      e.masked = hole;
      const c = zoom?.uAt || [0, 0];
      e.style.maskImage = e.style.webkitMaskImage = hole
        ? `radial-gradient(circle ${f(lens.R + 2)}px at ${f(c[0] + note.NW / 2)}px ${f(note.NH / 2 - c[1])}px, transparent 98%, #000)`
        : '';
    }
  });
}
