/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// Draws the sheet, the wall of type and the ink rollers, and makes the pages they are read from. What the numbers mean stands
// in shaders.js.
//
//   const r = relief(kit);
//   r.size(W, H);
//   const page = yield* r.bake(w, h, paint, dots);     paint(c, y0, y1) puts letters down: red, green or blue for the three inks
//   r.paper(page, box, { … });  r.metal(page, box, { … });  r.roll(box, { … });
//   r.touch(page, x, y, { across, turn, paw, much, drag });       and whoever looks at this page again finds it there
import { BAKE, METAL, PAPER, PLATE, ROLL, TOUCH } from './shaders.js';

const FLAT = [0, 0, 0, 0],
  MESH = 10, // pieces a hanging sheet is made of, each way
  STRIPS = 4, // a page is worked out in so many goes
  PIECE = 128; // dots of the piece of a page that a thumb is written into

export function relief(kit) {
  const { gl } = kit,
    bake = kit.program(BAKE),
    paper = kit.program(PAPER, PLATE),
    metal = kit.program(METAL, PLATE),
    roll = kit.program(ROLL, PLATE),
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
    else gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
    gl.disable(gl.DEPTH_TEST);
    gl.disable(gl.BLEND);
    gl.bindVertexArray(null);
  }
  return {
    size(w, h, eye = [w / 2, h / 2]) {
      values.view = [w, h, ...eye];
    },
    // `mask` is a picture of the letters, from S.canvas in stage/sheets.js. In strips, so that a weak card can breathe
    *bake(mask, w, h, dots, old = null) {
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
        if (i < STRIPS - 1) yield;
      }
      return page;
    },
    paper: (page, box, part, how) =>
      draw(paper, box, part, how, { relief: page, size: [page.wide, page.high] }),
    metal: (page, box, part, how) =>
      draw(metal, box, part, how, { relief: page, size: [page.wide, page.high] }),
    roll: (box, how) => draw(roll, box, [0, 0, box[2], box[3]], how, { size: [box[2], box[3]] }),
    touch(page, x, y, { across, turn = 0, paw = false, much = 1, drag = [0, 0] }) {
      const side = Math.min(PIECE, Math.ceil(across * page.dots * 1.3)),
        left = Math.round(x * page.dots - side / 2),
        top = Math.round(y * page.dots - side / 2),
        // near the edge of a page the piece is cut off
        [x0, y0] = [Math.max(0, left), Math.max(0, top)],
        [x1, y1] = [Math.min(page.w, left + side), Math.min(page.h, top + side)];
      if (x1 - x0 < 4 || y1 - y0 < 4) return;
      kit.onto(page);
      gl.activeTexture(gl.TEXTURE0);
      gl.bindTexture(gl.TEXTURE_2D, piece.t);
      gl.copyTexSubImage2D(gl.TEXTURE_2D, 0, x0 - left, y0 - top, x0, y0, x1 - x0, y1 - y0);
      gl.viewport(left, top, side, side);
      kit.use(touch, { was: piece, share: side / PIECE, mark: [across, turn, paw ? 1 : 0, much], drag });
      kit.fill();
    },
    putAway() {
      gl.deleteBuffer(mesh);
      gl.deleteVertexArray(all);
    },
  };
}
