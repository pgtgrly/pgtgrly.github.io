/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// The press: cuts bodies into a plate, and lays the finished sheets on the page.
import { prepared } from '../linking.js';
import { Bench, numbers, program } from './gl.js';
import { SHELL_V, SKIN_F, SKIN_V } from './burin.js';
import { COPPER_F, ENDS_F, GUARD_F, GUARD_V, LEAF_F, LEAF_V, LENS_F } from './paper.js';
import { way } from './body.js';
import { clamp, dice, mix } from './sums.js';

export const GAP = 2.7; // points of the page from one line to the next
const SUN = [-0.52, 0.58, 0.627];
export const INK = [0.085, 0.066, 0.055];
const HOLES = [0, 1, 2, 3, 4, 5, 6, 7];
const UNIT = { ink: 0, dye: 1, grain: 2, joints: 3, coat: 4, coat2: 5, rag: 6 };
const RINGS = { us: 56, vs: 440, inner: 40, lip: 4 }; // how finely a shell is made

// one square of noise, for paper, for the wobble of a hand and for rocked copper
function grain() {
  const N = 256;
  const r = dice(7);
  const out = new Float32Array(N * N);
  const e = (t) => t * t * (3 - 2 * t);
  for (const [cells, loud] of [
    [8, 0.4],
    [16, 0.25],
    [32, 0.18],
    [64, 0.1],
    [128, 0.07],
  ]) {
    const g = Float32Array.from({ length: cells * cells }, r);
    for (let y = 0; y < N; y++)
      for (let x = 0; x < N; x++) {
        const [a, b] = [(x / N) * cells, (y / N) * cells];
        const [i, j, u, v] = [Math.floor(a), Math.floor(b), e(a % 1), e(b % 1)];
        const p = (m, n) => g[((j + n) % cells) * cells + ((i + m) % cells)];
        out[y * N + x] += loud * mix(mix(p(0, 0), p(1, 0), u), mix(p(0, 1), p(1, 1), u), v);
      }
  }
  const s = Float32Array.from(out).sort();
  const [lo, hi] = [s[Math.floor(N * N * 0.01)], s[Math.floor(N * N * 0.99)]];
  return { data: Uint8Array.from(out, (v) => clamp((v - lo) / (hi - lo)) * 255), wide: N, tall: N };
}
// the corners of a shell carry only where they are on it; the rule does the rest on the card
function whorls(gl) {
  const at = [];
  const corners = [];
  [
    [RINGS.vs, 0],
    [RINGS.inner, 1],
    [RINGS.lip, 2],
  ].forEach(([vs, skin]) => {
    const start = at.length / 3;
    for (let j = 0; j <= vs; j++) for (let i = 0; i <= RINGS.us; i++) at.push(i / RINGS.us, j / vs, skin);
    for (let j = 0; j < vs; j++)
      for (let i = 0; i < RINGS.us; i++) {
        const a = start + j * (RINGS.us + 1) + i;
        const [b, c, d] = [a + 1, a + RINGS.us + 1, a + RINGS.us + 2];
        corners.push(...(skin === 1 ? [a, c, b, b, c, d] : [a, b, c, b, d, c]));
      }
  });
  const vao = gl.createVertexArray();
  gl.bindVertexArray(vao);
  gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
  gl.bufferData(gl.ARRAY_BUFFER, new Float32Array(at), gl.STATIC_DRAW);
  gl.enableVertexAttribArray(0);
  gl.vertexAttribPointer(0, 3, gl.FLOAT, false, 0, 0);
  gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, gl.createBuffer());
  gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, new Uint32Array(corners), gl.STATIC_DRAW);
  gl.bindVertexArray(null);
  return { vao, many: corners.length };
}

export class Press {
  constructor(gl) {
    this.gl = gl;
    this.skin = program(gl, SKIN_V, SKIN_F);
    this.shell = program(gl, SHELL_V, SKIN_F);
    this.leaf = program(gl, LEAF_V, LEAF_F);
    this.copper = program(gl, LEAF_V, COPPER_F);
    this.guard = program(gl, GUARD_V, GUARD_F);
    this.brass = program(gl, LEAF_V, LENS_F);
    this.ends = program(gl, LEAF_V, ENDS_F);
    this.bench = new Bench(gl);
    this.empty = gl.createVertexArray();
    this.whorls = whorls(gl);
    numbers(gl, UNIT.grain, grain());
    this.blank = numbers(gl, UNIT.coat, { data: new Uint8Array(4), wide: 2, tall: 2 }).t;
    this.bind(UNIT.coat2, this.blank);
    this.bind(UNIT.rag, this.blank);
  }
  // All programs, including those for the endpaper, are on their way before any lookup.
  async ready() {
    const { gl } = this;
    await prepared(gl);
    for (const p of [this.skin, this.shell, this.leaf, this.copper, this.guard, this.brass, this.ends]) {
      gl.useProgram(p.p);
      for (const [name, unit] of [
        ['uInk', UNIT.ink],
        ['uDye', UNIT.dye],
        ['uGrain', UNIT.grain],
        ['uJoints', UNIT.joints],
        ['uCoat', UNIT.coat],
        ['uCoat2', UNIT.coat2],
        ['uRag', UNIT.rag],
      ])
        if (p.at[name]) gl.uniform1i(p.at[name], unit);
    }
  }
  bind(unit, t) {
    const { gl } = this;
    gl.activeTexture(gl.TEXTURE0 + unit);
    gl.bindTexture(gl.TEXTURE_2D, t);
  }

  // cut these onto a print. wide, tall: the plate, in points of the page. D: dots to a point.
  // area: only this part again. from: where the print starts on the plate. big: seen through a glass
  cut(print, items, { wide, tall, D, area, from = [0, 0], big = 1 }) {
    const { gl, bench } = this;
    const [w, h] = [Math.round(wide * D), Math.round(tall * D)];
    if (print.fit(w, h)) area = null;
    bench.fit(w, h);
    let box = [0, 0, w, h];
    if (area) {
      const [x0, y0] = [Math.floor((area[0] - from[0]) * D), Math.floor((area[1] - from[1]) * D)];
      const [x1, y1] = [
        Math.ceil((area[0] + area[2] - from[0]) * D),
        Math.ceil((area[1] + area[3] - from[1]) * D),
      ];
      const [l, t, r, b] = [clamp(x0, 0, w), clamp(y0, 0, h), clamp(x1, 0, w), clamp(y1, 0, h)];
      if (r <= l || b <= t) return;
      box = [l, h - b, r - l, b - t];
    }
    gl.bindFramebuffer(gl.FRAMEBUFFER, bench.into);
    gl.viewport(0, 0, w, h);
    gl.enable(gl.SCISSOR_TEST);
    gl.scissor(...box);
    gl.disable(gl.BLEND);
    gl.enable(gl.DEPTH_TEST);
    gl.clearBufferfv(gl.COLOR, 0, [0, 0, 0, 0]);
    gl.clearBufferfv(gl.COLOR, 1, [1, 1, 1, 1]);
    for (const it of items) {
      if (it.hidden) continue;
      if (area && it.box && !meet(it.box, area)) continue;
      const [x, y, s, z] = it.put;
      if (it.box && big === 1 && !meet(it.box, [from[0], from[1], wide, tall])) continue;
      gl.clear(gl.DEPTH_BUFFER_BIT); // whoever comes later stands in front
      this.one(it, [(x - from[0]) * big, (y - from[1]) * big, s * big, z], [wide, tall], D);
    }
    gl.disable(gl.SCISSOR_TEST);
    gl.disable(gl.CULL_FACE);
    gl.disable(gl.DEPTH_TEST);
    print.take(bench, box);
    gl.bindFramebuffer(gl.FRAMEBUFFER, null);
  }
  one(it, put, page, D) {
    const { gl } = this;
    const { p, at } = it.rule ? this.shell : this.skin;
    const body = it.rule ? this.whorls : it.body.mesh;
    gl.useProgram(p);
    gl.uniform2f(at.uPage, ...page);
    gl.uniform1f(at.uGap, (it.gap ?? GAP) * Math.max(1, D * 0.86));
    gl.uniform3f(at.uSun, ...SUN);
    gl.uniform4f(at.uPut, ...put);
    gl.uniformMatrix4fv(at.uPlace, false, it.m);
    const [a, b, c] = way(it.m, it.rule ? it.ends : it.body.ends, it.way);
    gl.uniform4f(at.uCut, a, b, c, it.cut ?? 1);
    gl.uniform1f(at.uWet, it.wet ?? 1);
    gl.uniform1f(at.uGrow, it.grow ?? 9);
    gl.uniform4f(at.uGlow, ...(it.glow ?? [0, 1, 0, 0]));
    gl.uniform3f(at.uMark, ...(it.mark ?? [0.42, 0.19, 0.1]));
    gl.uniform3f(at.uGold, ...(it.gold ?? [0.95, 0.78, 0.36]));
    gl.uniform4f(at.uCoatWay, ...(it.coatWay ?? [2 / 64, 1.15 / 330, 0, 0]));
    gl.uniform1f(at.uMix, it.mix ?? 0);
    gl.uniform1f(at.uHollow, it.hollow ? 1 : 0);
    this.bind(UNIT.coat, it.coat ?? this.blank);
    this.bind(UNIT.coat2, it.coat2 ?? this.blank);
    if (it.rule) {
      gl.uniform4f(at.uRule, ...it.rule);
      gl.uniform4f(at.uTrim, ...it.trim);
      gl.uniform4f(at.uLip, ...it.lip);
      gl.uniform3fv(at.uTint, it.tint);
    } else {
      it.body.at(it.t ?? 0, it.act ?? 0, it.more);
      this.bind(UNIT.joints, it.body.tex.t);
    }
    gl.bindVertexArray(body.vao);
    for (const hull of it.bare ? [0] : [1, 0]) {
      gl.uniform1f(at.uHull, hull ? 1.15 : 0);
      if (hull) (gl.enable(gl.CULL_FACE), gl.cullFace(gl.FRONT));
      else gl.disable(gl.CULL_FACE);
      gl.drawElements(gl.TRIANGLES, body.many, body.type ?? gl.UNSIGNED_INT, 0);
    }
    gl.bindVertexArray(null);
  }

  /* ---- on the page ---- */
  // view: which part of the page the canvas shows, in points. size: the canvas, in dots
  page(view, size, wide) {
    const { gl } = this;
    Object.assign(this, { view, wide });
    gl.bindFramebuffer(gl.FRAMEBUFFER, null);
    gl.viewport(0, 0, ...size);
    gl.disable(gl.BLEND);
    gl.bindVertexArray(this.empty);
  }
  use({ p, at }, piece) {
    const { gl } = this;
    gl.useProgram(p);
    gl.uniform4f(at.uPiece, ...piece);
    gl.uniform4f(at.uView, ...this.view);
    gl.uniform1f(at.uWide, this.wide);
    gl.uniform1f(at.uNarrow, this.wide < 720 ? 1 : 0);
    return at;
  }
  // a piece of paper, and the print on it. curl: rolled up. lens: seen through it. edge: where the paper ends
  // hole, holes: how a worm went through. fold: from where, how far apart, how many
  sheet(
    piece,
    { print, plate, tex, dark = 0, alone, curl, lens, hole, holes, edge, fold, frame, seen = 1 } = {},
  ) {
    const { gl } = this;
    const at = this.use(this.leaf, piece);
    gl.uniform1f(at.uHas, print ? 1 : 0);
    if (print) {
      this.bind(UNIT.ink, print.pictures[0]);
      this.bind(UNIT.dye, print.pictures[1]);
      gl.uniform4f(at.uPlate, ...plate);
      gl.uniform4f(at.uTex, ...(tex ?? plate));
    }
    gl.uniform1f(at.uDark, dark);
    gl.uniform1f(at.uAlone, alone ? 1 : 0);
    gl.uniform4f(at.uLens, ...(lens ?? [0, 0, 0, 1]));
    gl.uniform4f(at.uHole, ...(hole ?? [0, 0, 0, 0]));
    gl.uniform4f(at.uEdge, ...(edge ?? [0, 0, 0, 0]));
    gl.uniform4f(at.uFold, ...(fold ?? [0, 1, 0, 0]));
    gl.uniform4f(at.uFrame, ...(frame ?? [0, 0, 0, 0]));
    if (holes)
      gl.uniform1fv(
        at.uHoles,
        HOLES.map((i) => holes[i] ?? 0),
      );
    gl.uniform1f(at.uSeen, seen);
    gl.uniform1f(at.uBed, curl ? 1 : 0);
    gl.uniform4f(at.uCurl, ...(curl ?? [0, 0, 0, 0]));
    gl.uniform3f(at.uInkIs, ...INK);
    if (alone || lens) this.over();
    gl.drawArrays(gl.TRIANGLE_STRIP, 0, curl ? 322 : 4);
    gl.disable(gl.BLEND);
  }
  over() {
    const { gl } = this;
    gl.enable(gl.BLEND);
    gl.blendFuncSeparate(gl.SRC_ALPHA, gl.ONE_MINUS_SRC_ALPHA, gl.ONE, gl.ONE);
  }
  // the copper: how much is wiped, where the lamp is, and where the sheet leaves it
  bed(piece, { print, plate, clean, lamp, roll, rag }) {
    const { gl } = this;
    const at = this.use(this.copper, piece);
    this.bind(UNIT.ink, print.pictures[0]);
    this.bind(UNIT.rag, rag ?? this.blank);
    gl.uniform4f(at.uCurl, 0, 0, 0, 0);
    gl.uniform4f(at.uPlate, ...plate);
    gl.uniform2f(at.uDot, plate[2] / print.w, plate[3] / print.h);
    gl.uniform4f(at.uPress, 0, 0, ...lamp);
    gl.uniform4f(at.uRoll, ...roll);
    gl.uniform1f(at.uClean, clean);
    gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
  }
  // the endpaper
  marbled(piece, { t, rect, label, top }) {
    const { gl } = this;
    const at = this.use(this.ends, piece);
    this.bind(UNIT.ink, t);
    gl.uniform4f(at.uCurl, 0, 0, 0, 0);
    gl.uniform4f(at.uPlate, ...rect);
    gl.uniform4f(at.uLabel, ...label);
    gl.uniform1f(at.uTop, top);
    gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
  }
  // the tissue: first its shadow, then itself
  tissue(piece, { print, plate, turn, dark = 0, seen = 1 }) {
    const { gl } = this;
    const at = this.use(this.guard, piece);
    this.bind(UNIT.ink, print.pictures[0]);
    gl.uniform4f(at.uPlate, ...plate);
    gl.uniform1f(at.uTurn, turn);
    gl.uniform1f(at.uDark, dark);
    gl.uniform1f(at.uSeen, seen);
    this.over();
    for (const shade of [1, 0]) {
      gl.uniform1f(at.uShade, shade);
      gl.drawArrays(gl.TRIANGLE_STRIP, 0, 82);
    }
    gl.disable(gl.BLEND);
  }
  glass([x, y, r], seen, shade) {
    const { gl } = this;
    const at = this.use(
      this.brass,
      shade
        ? [x - r - 20, y - r - 20, r * 2 + 150, r * 2 + 160]
        : [x - r - 12, y - r - 12, r * 2 + 130, r * 2 + 140],
    );
    gl.uniform4f(at.uCurl, 0, 0, 0, 0);
    gl.uniform4f(at.uLens, shade ? x + 9 : x, shade ? y + 12 : y, r, 1);
    gl.uniform1f(at.uSeen, seen);
    gl.uniform1f(at.uShade, shade ? 1 : 0);
    this.over();
    gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
    gl.disable(gl.BLEND);
  }
}
const meet = (a, b) => a[0] < b[0] + b[2] && b[0] < a[0] + a[2] && a[1] < b[1] + b[3] && b[1] < a[1] + a[3];
