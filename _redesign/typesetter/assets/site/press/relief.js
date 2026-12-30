/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// Draws the sheet, the wall of type and the ink rollers, and makes the pages they are read from. What the numbers mean stands
// in shaders.js.
//
//   const r = relief(kit);
//   r.size(W, H);
//   const page = yield* r.bake(w, h, paint, dots);     paint(c, y0, y1) puts letters down: red, green or blue for the three inks
//   r.paper(page, box, part, { … });  r.metal(page, box, part, { … });
//   r.touch(page, x, y, { across, turn, paw, much, drag });       and whoever looks at this page again finds it there
import { BAKE, FOCUS, HANG, HANGS, METAL, PAPER, PLATE, SMALL, TOUCH } from './shaders.js';

const FLAT = [0, 0, 0, 0],
  MESH = 7, // pieces a hanging sheet is made of, each way
  STRIPS = 12, // a page is worked out in so many goes
  PIECE = 256; // dots of the piece of a page that a thumb is written into

export function relief(kit) {
  const { gl } = kit,
    bake = kit.program(BAKE),
    paper = kit.program(PAPER, PLATE),
    metal = kit.program(METAL, PLATE),
    small = kit.program(SMALL),
    hang = kit.program(HANG, HANGS),
    touch = kit.program(TOUCH);
  // one plain rectangle, and one in small pieces for what can swing
  const points = [0, 0, 1, 0, 0, 1, 1, 1];
  for (let y = 0; y < MESH; y++)
    for (let x = 0; x < MESH; x++) {
      const [a, b, c, d] = [x / MESH, y / MESH, (x + 1) / MESH, (y + 1) / MESH];
      points.push(a, b, c, b, a, d, a, d, c, b, c, d);
    }
  const all = gl.createVertexArray(),
    mesh = gl.createBuffer();
  gl.bindVertexArray(all);
  gl.bindBuffer(gl.ARRAY_BUFFER, mesh);
  gl.bufferData(gl.ARRAY_BUFFER, new Float32Array(points), gl.STATIC_DRAW);
  gl.enableVertexAttribArray(0);
  gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0);
  gl.bindVertexArray(null);

  let tired = false;
  const piece = { t: kit.texture() };
  gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA8, PIECE, PIECE, 0, gl.RGBA, gl.UNSIGNED_BYTE, null);
  const values = { view: [1, 1, 0, 0] };
  function draw(program, box, page, how, own) {
    const air = how.air ?? FLAT;
    kit.use(program, {
      ...own,
      ...how,
      view: values.view,
      box,
      page,
      whole: how.whole ?? box,
      air: how.z ? [air[0], air[1], air[2], air[3] + how.z] : air,
      turn: how.turn ?? 0,
    });
    gl.bindVertexArray(all);
    gl.enable(gl.BLEND);
    gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA);
    if (how.solid) gl.enable(gl.DEPTH_TEST);
    if (air[0] || air[2]) gl.drawArrays(gl.TRIANGLES, 4, MESH * MESH * 6);
    else {
      if (!how.solid) within(box, air[3] + (how.z ?? 0));
      gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
      if (!how.solid) gl.disable(gl.SCISSOR_TEST);
    }
    gl.disable(gl.DEPTH_TEST);
    gl.disable(gl.BLEND);
    gl.bindVertexArray(null);
  }
  // only the piece of the window that it covers is worked on
  function within([x, y, w, h], z) {
    const [W, H, cx, cy] = values.view,
      { width, height } = gl.canvas,
      k = (FOCUS + z) / FOCUS,
      [x0, x1] = [x, x + w].map((q) => Math.min(width, Math.max(0, ((cx + (q - cx) / k) / W) * width))),
      [y0, y1] = [y, y + h].map((q) => Math.min(height, Math.max(0, (1 - (cy + (q - cy) / k) / H) * height)));
    gl.enable(gl.SCISSOR_TEST);
    gl.scissor(
      Math.floor(x0),
      Math.floor(y1),
      Math.ceil(x1) - Math.floor(x0),
      Math.ceil(y0) - Math.floor(y1),
    );
  }
  function finer(page) {
    gl.activeTexture(gl.TEXTURE0);
    gl.bindTexture(gl.TEXTURE_2D, page.t);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR);
    gl.generateMipmap(gl.TEXTURE_2D);
  }
  return {
    size(w, h, eye = [w / 2, h / 2]) {
      values.view = [w, h, ...eye];
    },
    // `mask` is a picture of the letters, from S.canvas in stage/sheets.js. In strips, so that a weak card can breathe
    *bake(mask, w, h, dots, old = null, tell = () => {}) {
      const page = kit.target(Math.round(w * dots), Math.round(h * dots), {
        reuse: old?.t ? old : undefined,
      });
      Object.assign(page, { wide: w, high: h, dots });
      for (let i = 0; i < STRIPS; i++) {
        const [from, to] = [i, i + 1].map((k) => Math.round((k * page.h) / STRIPS));
        kit.onto(page);
        gl.enable(gl.SCISSOR_TEST);
        gl.scissor(0, from, page.w, to - from);
        kit.use(bake, { mask, one: [1 / w, 1 / h] });
        kit.fill();
        gl.disable(gl.SCISSOR_TEST);
        gl.flush();
        tell((i + 1) / STRIPS);
        yield;
      }
      finer(page);
      tired = true;
      return page;
    },
    paper: (page, box, part, how) =>
      draw(paper, box, part, how, { relief: page, size: [page.wide, page.high] }),
    metal: (page, box, part, how) =>
      draw(metal, box, part, how, { relief: page, size: [page.wide, page.high] }),
    // the pages beside and below each other on one small sheet. `parts` are [page, inks, where it is on the sheet in shares of it,
    // what else there is to know: which part of the page, in shares of it, and its flat colour]
    *small(parts, wide, high, stock, old) {
      const sheet = kit.target(wide, high, { reuse: old });
      kit.onto(sheet);
      if (sheet !== old) {
        gl.clearColor(...stock.map((q) => q * 0.97), 1);
        gl.clear(gl.COLOR_BUFFER_BIT);
      }
      for (const [page, inks, [x, y, w, h], how] of parts) {
        kit.onto(sheet);
        gl.viewport(Math.round(x * wide), Math.round(y * high), Math.round(w * wide), Math.round(h * high));
        kit.use(small, { relief: page, inks, stock, ...how });
        kit.fill();
        yield;
      }
      finer(sheet);
      tired = true;
      return sheet;
    },
    // each program draws once, in the way it is going to be used: a card gets it ready the first time, and that isn't to happen in
    // a hit
    *warm(blank, dot) {
      const how = { grain: blank, veil: blank },
        box = [0, 0, 1, 1];
      kit.onto(null);
      draw(metal, box, box, { ...how, solid: true }, { relief: blank });
      yield;
      draw(paper, box, box, how, { relief: blank });
      yield;
      draw(paper, box, box, { ...how, air: [1, 0, 0, 0] }, { relief: blank });
      yield;
      this.hang(blank, [[0, 0, 0, 0]], [1, 1], how);
      yield;
      for (const program of [bake, small, touch]) {
        kit.onto(dot);
        kit.use(program, { relief: blank, mask: blank, was: blank });
        kit.fill();
        yield;
      }
    },
    // a page has just been made ready to be seen from far away. That is the most the card ever has to do at once: leave out a picture
    tired() {
      const was = tired;
      tired = false;
      return was;
    },
    // a page is going to be looked at from further away
    finer: (page) => finer(page),
    // many of those small sheets on their lines, the nearest first
    hang(sheet, spots, size, how) {
      kit.use(hang, { ...how, small: sheet, spots: spots.flat(), size, view: values.view });
      gl.bindVertexArray(all);
      gl.enable(gl.DEPTH_TEST);
      gl.drawArraysInstanced(gl.TRIANGLES, 4, MESH * MESH * 6, spots.length);
      gl.disable(gl.DEPTH_TEST);
      gl.bindVertexArray(null);
    },
    touch(page, x, y, { across, turn = 0, kind = 0, much = 1, drag = [0, 0] }) {
      const side = Math.min(PIECE, Math.max(6, Math.ceil(across * page.dots * 1.3))),
        left = Math.round(x * page.dots - side / 2),
        top = Math.round(y * page.dots - side / 2),
        // near the edge of a page the piece is cut off
        [x0, y0] = [Math.max(0, left), Math.max(0, top)],
        [x1, y1] = [Math.min(page.w, left + side), Math.min(page.h, top + side)];
      if (x1 <= x0 || y1 <= y0) return;
      kit.onto(page);
      gl.activeTexture(gl.TEXTURE0);
      gl.bindTexture(gl.TEXTURE_2D, piece.t);
      gl.copyTexSubImage2D(gl.TEXTURE_2D, 0, x0 - left, y0 - top, x0, y0, x1 - x0, y1 - y0);
      gl.viewport(left, top, side, side);
      kit.use(touch, { was: piece, share: side / PIECE, mark: [across, turn, kind, much], drag });
      kit.fill();
    },
    putAway() {
      gl.deleteBuffer(mesh);
      gl.deleteVertexArray(all);
    },
  };
}
