/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// The part that talks to the graphics card. It is given lumps of clay, the pipe and the soft letters, and draws them twice:
// once as the sun sees them, for the shadows, and once as the visitor does.
import { DARK, GOLD, LOOK, PIPE, ROOMS, SOLID } from './finish.js';
import { STRIDE } from './clay.js';
import { CELLS, FINE } from './gold.js';
import { cross, unit } from './lens.js';
import { soft } from './soft.js';
import { max } from './paintbox.js';

const BONES = 512, // things that move by themselves
  DEEP = 640; // px before the wall that can throw shadows
export const LIVE = [256, 128];
const squared = (list) => list.map((v) => (v / 255) ** 2);
const mixed = (hex, k = 1) =>
  squared([1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16))).map((v) => v * k);

export function engine(kit, { sides, shade: [SW, SH], sharp = 1, quick }) {
  const { gl } = kit;
  const define = (text, ...names) =>
    text
      .replace(
        'precision highp float;',
        'precision highp float;\n' + names.map((n) => `#define ${n}\n`).join(''),
      )
      .replace(/ROOMS/g, ROOMS);
  const look = (...names) =>
    define(LOOK, `BLUR ${((quick ? 1.5 : 2.2) / SW).toFixed(5)}`, quick ? 'QUICK' : 'FINE', ...names);
  const text = (t) => t.replace('ROOMS', ROOMS);
  const slice = ['at', 'p0', 'n0', 't0', 'a0', 'b0', 'p1', 'n1', 't1', 'a1', 'b1'],
    lump = ['at', 'face', 'colour', 'kind', 'cut', 'bone'];
  const solid = kit.program(look('SOLID'), text(SOLID), lump),
    pipe = kit.program(look('PIPE'), text(PIPE), slice),
    gold = kit.program(look('GOLD'), text(GOLD), ['at', 'face']),
    solidDark = kit.program(DARK, text(SOLID), lump),
    pipeDark = kit.program(DARK, define(PIPE, 'DARKEN'), slice),
    goldDark = kit.program(DARK, text(GOLD), ['at', 'face']);

  // without smooth edges of its own the card gets some help
  const rub = gl.getContextAttributes().antialias ? null : soft(kit);

  // what the sun sees
  const depth = kit.texture(false, gl.LINEAR);
  gl.bindTexture(gl.TEXTURE_2D, depth);
  gl.texStorage2D(gl.TEXTURE_2D, 1, gl.DEPTH_COMPONENT24, SW, SH);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_COMPARE_MODE, gl.COMPARE_REF_TO_TEXTURE);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_COMPARE_FUNC, gl.LEQUAL);
  const shadow = gl.createFramebuffer();
  gl.bindFramebuffer(gl.FRAMEBUFFER, shadow);
  gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.DEPTH_ATTACHMENT, gl.TEXTURE_2D, depth, 0);
  gl.bindFramebuffer(gl.FRAMEBUFFER, null);

  const data = (w, h) => {
    const t = kit.texture(false, gl.NEAREST);
    gl.bindTexture(gl.TEXTURE_2D, t);
    gl.texStorage2D(gl.TEXTURE_2D, 1, gl.RGBA32F, w, h);
    return t;
  };
  const bones = data(4, BONES),
    bone = new Float32Array(BONES * 16),
    net = data(13, 16),
    knots = new Float32Array(13 * 16 * 4);
  for (let i = 0; i < BONES; i++) bone.set([1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 0], i * 16);

  // where a bone is: three rows, then what is added to its colour. null puts it away
  const nowhere = new Array(16).fill(0);
  function set(i, m, more) {
    if (!m) return bone.set(nowhere, i * 16);
    bone.set(m, i * 16);
    bone.set(more ?? [0, 0, 0, 0], i * 16 + 12);
  }
  const away = (i) => bone[i * 16] === 0 && bone[i * 16 + 5] === 0 && bone[i * 16 + 3] === 0;
  function lumps({ vertices, corners }) {
    const box = gl.createVertexArray(),
      [a, b] = [gl.createBuffer(), gl.createBuffer()];
    gl.bindVertexArray(box);
    gl.bindBuffer(gl.ARRAY_BUFFER, a);
    gl.bufferData(gl.ARRAY_BUFFER, vertices, gl.STATIC_DRAW);
    gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, b);
    gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, corners, gl.STATIC_DRAW);
    [
      [3, gl.FLOAT, false, 0],
      [4, gl.BYTE, true, 12],
      [4, gl.UNSIGNED_BYTE, true, 16],
      [4, gl.UNSIGNED_BYTE, true, 20],
      [2, gl.UNSIGNED_SHORT, true, 24],
      [1, gl.UNSIGNED_SHORT, false, 28],
    ].forEach(([n, type, whole, at], i) => {
      gl.enableVertexAttribArray(i);
      gl.vertexAttribPointer(i, n, type, whole, STRIDE, at);
    });
    gl.bindVertexArray(null);
    return {
      box,
      count: corners.length,
      drop() {
        gl.deleteBuffer(a);
        gl.deleteBuffer(b);
        gl.deleteVertexArray(box);
      },
    };
  }

  /* ---- the pipe: a ring that is drawn once for each slice ---- */
  const round = gl.createBuffer(),
    still = gl.createBuffer(),
    moving = gl.createBuffer(),
    tube = gl.createVertexArray();
  const strip = [];
  for (let i = 0; i <= sides; i++) strip.push(i / sides, 0, i / sides, 1);
  gl.bindBuffer(gl.ARRAY_BUFFER, round);
  gl.bufferData(gl.ARRAY_BUFFER, new Float32Array(strip), gl.STATIC_DRAW);
  let slices = 0,
    apart = 1,
    state = new Float32Array(0);
  function lay({ slices: list, step }) {
    slices = list.length;
    apart = step;
    const fixed = new Float32Array(slices * 12);
    list.forEach((s, i) => fixed.set([...s.p, s.wide, ...s.n, s.room, ...s.t, s.glass], i * 12));
    state = new Float32Array(slices * 8);
    for (let i = 0; i < slices; i++) state.set([1, 0, -1, 0, 0, 0, 0, 1], i * 8);
    gl.bindBuffer(gl.ARRAY_BUFFER, still);
    gl.bufferData(gl.ARRAY_BUFFER, fixed, gl.STATIC_DRAW);
    gl.bindBuffer(gl.ARRAY_BUFFER, moving);
    gl.bufferData(gl.ARRAY_BUFFER, state, gl.DYNAMIC_DRAW);
    return state;
  }
  function rings(from) {
    gl.bindVertexArray(tube);
    gl.enableVertexAttribArray(0);
    gl.bindBuffer(gl.ARRAY_BUFFER, round);
    gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0);
    for (const end of [0, 1])
      for (let k = 0; k < 5; k++) {
        const place = 1 + end * 5 + k,
          [buffer, size, at] = k < 3 ? [still, 48, k * 16] : [moving, 32, (k - 3) * 16];
        gl.bindBuffer(gl.ARRAY_BUFFER, buffer);
        gl.enableVertexAttribArray(place);
        gl.vertexAttribPointer(place, 4, gl.FLOAT, false, size, (from + end) * size + at);
        gl.vertexAttribDivisor(place, 1);
      }
  }

  /* ---- the letters ---- */
  const sheet = kit.texture(false, gl.LINEAR),
    many = gl.TEXTURE_2D_ARRAY,
    slopes = kit.texture(false, gl.LINEAR, many);
  let word = null;
  function letters(list, order) {
    const side = Math.sqrt(list[0].relief.length / 4),
      all = new Uint8Array((side * CELLS) ** 2 * 4);
    list.forEach((l, i) => {
      for (let y = 0; y < side; y++)
        all.set(
          l.relief.subarray(y * side * 4, (y + 1) * side * 4),
          (((i / CELLS) | 0) * side + side - 1 - y) * side * CELLS * 4 + (i % CELLS) * side * 4,
        );
    });
    gl.activeTexture(gl.TEXTURE0);
    gl.bindTexture(gl.TEXTURE_2D, sheet);
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA8, side * CELLS, side * CELLS, 0, gl.RGBA, gl.UNSIGNED_BYTE, all);
    gl.generateMipmap(gl.TEXTURE_2D);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR);
    gl.bindTexture(many, slopes);
    gl.texStorage3D(many, 5, gl.RGBA8, FINE, FINE, order.length);
    gl.texParameteri(many, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR);
    order.forEach((k, i) =>
      gl.texSubImage3D(many, 0, 0, 0, i, FINE, FINE, 1, gl.RGBA, gl.UNSIGNED_BYTE, list[k].slopes),
    );
    gl.generateMipmap(many);
    const places = [],
      faces = [],
      ends = [];
    order.forEach((k, i) => {
      const { places: p, faces: f } = list[k].skin,
        first = places.length / 7;
      for (let j = 0; j < p.length; j += 7)
        places.push(p[j], p[j + 1], p[j + 2], i, p[j + 4], p[j + 5], p[j + 6]);
      for (const q of f) faces.push(q + first);
      ends.push(faces.length);
    });
    const box = gl.createVertexArray();
    gl.bindVertexArray(box);
    gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array(places), gl.STATIC_DRAW);
    gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, gl.createBuffer());
    gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, new Uint16Array(faces), gl.STATIC_DRAW);
    gl.enableVertexAttribArray(0);
    gl.vertexAttribPointer(0, 4, gl.FLOAT, false, 28, 0);
    gl.enableVertexAttribArray(1);
    gl.vertexAttribPointer(1, 3, gl.FLOAT, false, 28, 16);
    gl.bindVertexArray(null);
    word = { box, ends };
  }

  // a small sheet for what changes: sand, and the numbers on the gates
  const live = kit.texture(false, gl.LINEAR);
  gl.bindTexture(gl.TEXTURE_2D, live);
  gl.texStorage2D(gl.TEXTURE_2D, 1, gl.RGBA8, ...LIVE);
  function lively(x, y, w, h, pixels) {
    gl.activeTexture(gl.TEXTURE0);
    gl.bindTexture(gl.TEXTURE_2D, live);
    gl.texSubImage2D(gl.TEXTURE_2D, 0, x, y, w, h, gl.RGBA, gl.UNSIGNED_BYTE, pixels);
  }

  /* ---- a picture ---- */
  const mood = { up: [], down: [], ray: [], holes: [] };
  let light;
  function rooms(list, sun) {
    light = unit(sun);
    for (let i = 0; i < ROOMS; i++) {
      const r = list[Math.min(i, list.length - 1)];
      mood.up.push(...mixed(r.up, r.air ?? 1));
      mood.down.push(...mixed(r.down, r.air ?? 1));
      mood.ray.push(...mixed(r.sun, r.strong ?? 2));
      mood.holes.push(...r.holes);
    }
  }
  // the sun's own view of what is in the window, `[left, right, low, high]` on the wall
  function sunny([l, r, b, t]) {
    const side = unit(cross([0, 1, 0], light)),
      up = cross(light, side);
    const corners = [];
    for (const x of [l, r]) for (const y of [b, t]) for (const z of [-60, DEEP]) corners.push([x, y, z]);
    const row = (a) => {
      const all = corners.map((p) => p[0] * a[0] + p[1] * a[1] + p[2] * a[2]);
      // in whole steps, so that the edges of shadows don't crawl when the page moves
      const [lo, hi] = [Math.min(...all), Math.max(...all)];
      return [a[0], a[1], a[2], -(lo + hi) / 2].map((v) => (v * 2) / (hi - lo));
    };
    return [row(side), row(up), row(light.map((v) => -v)), [0, 0, 0, 1]].flat();
  }
  function draw(eye, view) {
    const { batches, from, to, haze, prints, blinds, around, back } = view;
    gl.activeTexture(gl.TEXTURE0);
    gl.bindTexture(gl.TEXTURE_2D, bones);
    gl.texSubImage2D(gl.TEXTURE_2D, 0, 0, 0, 4, BONES, gl.RGBA, gl.FLOAT, bone);
    gl.bindTexture(gl.TEXTURE_2D, net);
    gl.texSubImage2D(gl.TEXTURE_2D, 0, 0, 0, 13, 16, gl.RGBA, gl.FLOAT, knots);
    const some = max(0, Math.min(slices - 1, to) - from);
    gl.bindBuffer(gl.ARRAY_BUFFER, moving);
    if (some) gl.bufferSubData(gl.ARRAY_BUFFER, from * 32, state, from * 8, (some + 1) * 8);
    const shadeRows = sunny(view.area);
    rings(from);
    const all = (programs, values) => {
      const tubes = () => {
        kit.use(programs[1], values);
        bind(programs[1]);
        gl.bindVertexArray(tube);
        gl.drawArraysInstanced(gl.TRIANGLE_STRIP, 0, sides * 2 + 2, some);
      };
      // glass comes last, and so do soft edges. Otherwise the pipe is first, since it covers so much
      const early = some && quick && !view.glass;
      if (early) tubes();
      if (view.letters.length) {
        kit.use(programs[2], values);
        bind(programs[2]);
        gl.bindVertexArray(word.box);
        for (const i of view.letters)
          gl.drawElements(
            gl.TRIANGLES,
            word.ends[i] - (word.ends[i - 1] ?? 0),
            gl.UNSIGNED_SHORT,
            (word.ends[i - 1] ?? 0) * 2,
          );
      }
      kit.use(programs[0], values);
      bind(programs[0]);
      for (const b of batches) {
        gl.bindVertexArray(b.box);
        gl.drawElements(gl.TRIANGLES, b.count, gl.UNSIGNED_INT, 0);
      }
      if (some && !early) tubes();
    };
    const bind = (p) => {
      if (!p.where.shade) return;
      gl.activeTexture(gl.TEXTURE0 + 7);
      gl.bindTexture(gl.TEXTURE_2D, depth);
      gl.uniform1i(p.where.shade.at, 7);
    };
    gl.enable(gl.DEPTH_TEST);
    gl.depthMask(true);
    gl.disable(gl.BLEND);
    gl.activeTexture(gl.TEXTURE0 + 7);
    gl.bindTexture(gl.TEXTURE_2D, null);
    gl.bindFramebuffer(gl.FRAMEBUFFER, shadow);
    gl.viewport(0, 0, SW, SH);
    gl.clear(gl.DEPTH_BUFFER_BIT);
    all([solidDark, pipeDark, goldDark], { rows: shadeRows, bones, net, puff: view.puff, apart });
    if (rub) rub.begin(view.fast);
    else kit.onto(null);
    gl.clearColor(...back, 1);
    gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);
    gl.enable(gl.BLEND);
    gl.blendFuncSeparate(gl.SRC_ALPHA, gl.ONE_MINUS_SRC_ALPHA, gl.ONE, gl.ONE);
    all([solid, pipe, gold], {
      rows: eye.rows.flat(),
      eye: eye.at,
      sun: light,
      ...mood,
      shadeRows,
      haze,
      around,
      print: prints,
      blinds,
      relief: sheet,
      slopes,
      live,
      bones,
      net,
      puff: view.puff,
      time: view.time,
      apart,
    });
    rub?.end();
  }
  return { lumps, away, lay, letters, rooms, draw, set, lively, knots, sharp, BONES };
}
