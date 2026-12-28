/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// The same plate seen from the mould's own height. The veins become a landscape: their thickness is a map of heights round the lens,
// a fine net of triangles is lifted by it, and light comes through it from a low lamp ahead.
import { FLAT } from '../glsl.js';
import { bench } from '../bench.js';
import { LAND_V, LAND_F } from './ground.glsl.js';
import { OAT_V, OAT_F, BODY_V, BODY_F, BLOB_V, BLOB_F, CORD_V, CORD_F } from './things.glsl.js';
import { SKY_F, DUST_V, DUST_F, LENS } from './air.glsl.js';
import { heights } from './maps.js';
import { screen } from './screen.js';
import { shapes, net } from './shapes.js';
import { pen } from './pen.js';

const FAR_OFF = 9e3, // as far as the lens is told that nothing is
  DARK = 0.62; // towards the corners

export function land(gl, { small, soft, full }) {
  const tools = bench(gl),
    { make, use, on, buf, vao } = tools,
    light = soft && !full; // a machine without a graphics chip
  const maps = heights(gl, tools, { small, n: light ? 512 : small ? 640 : 1024 }),
    pic = screen(gl, tools, soft ? 0 : small ? 2 : 4),
    nx = light ? 180 : small ? 200 : 360,
    ny = light ? 260 : small ? 460 : 720;
  make('land', LAND_V, LAND_F);
  make('oat', OAT_V, OAT_F);
  make('body', BODY_V, BODY_F);
  make('blob', BLOB_V, BLOB_F);
  make('sky', FLAT, SKY_F);
  make('cord', CORD_V, CORD_F);
  make('dust', DUST_V, DUST_F);
  make('lens', FLAT, LENS);
  const { points, order } = net(nx, ny),
    ground = vao(buf(points), 2),
    dustB = buf(),
    dustV = vao(null, 0, dustB),
    { mesh, load, put, whole, start } = pen(gl, tools, maps.whole, shapes(small));
  gl.bindVertexArray(ground);
  gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, gl.createBuffer());
  gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, order, gl.STATIC_DRAW);
  gl.bindVertexArray(null);
  // the wet floor mirrors what stands on it
  const mirror = (C, all) => {
    const { f, w, h } = pic.mirror,
      M = { ...C, uFlip: -1 };
    start(f, w, h);
    gl.disable(gl.DEPTH_TEST);
    whole('sky', M);
    gl.enable(gl.DEPTH_TEST);
    put('oat', mesh.oat, M);
    load(mesh.far, all.bodies.concat(all.few));
    put('body', mesh.far, M);
    load(mesh.far, all.few);
    put('blob', mesh.ball, M);
  };
  const scene = (C) => {
    const U = { ...C, uFlip: 1 };
    start(pic.smooth.f, pic.w, pic.h);
    gl.disable(gl.DEPTH_TEST);
    whole('sky', U);
    gl.enable(gl.DEPTH_TEST);
    put('oat', mesh.oat, U);
    put('oat', mesh.flake, U);
    put('body', mesh.body, U);
    put('body', mesh.far, U);
    put('blob', mesh.ball, U);
    put('blob', mesh.cube, U);
    put('cord', mesh.cord, C);
    maps.bind(2);
    on(3, pic.mirror.t);
    gl.bindVertexArray(ground);
    use('land', { ...C, uH: 2, uM: 3, uK: maps.where, uPix: [1 / pic.w, 1 / pic.h], uRows: 1 / ny });
    gl.drawElements(gl.TRIANGLES, order.length, gl.UNSIGNED_INT, 0);
    put('body', mesh.bead, U);
  };
  const flying = (C, dust, uDpr) => {
    if (!dust.length) return;
    gl.enable(gl.BLEND);
    gl.blendFunc(gl.ONE, gl.ONE);
    gl.depthMask(false);
    gl.bindBuffer(gl.ARRAY_BUFFER, dustB);
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array(dust), gl.DYNAMIC_DRAW);
    gl.bindVertexArray(dustV);
    use('dust', { ...C, uDpr });
    gl.drawArrays(gl.POINTS, 0, dust.length / 8);
    gl.depthMask(true);
    gl.disable(gl.BLEND);
  };
  // a close lens: little is sharp. mixed: how much of the plate seen from above it has replaced
  const print = ({ cam, focus, words, time, mixed, sun, wide }) => {
    const { w, h } = pic,
      tall = h / 900;
    gl.disable(gl.DEPTH_TEST);
    pic.flatten();
    on(1, pic.flat.t);
    gl.generateMipmap(gl.TEXTURE_2D);
    gl.bindFramebuffer(gl.FRAMEBUFFER, null);
    gl.viewport(0, 0, w, h);
    gl.enable(gl.BLEND);
    gl.blendFunc(gl.SRC_ALPHA, gl.ONE_MINUS_SRC_ALPHA);
    whole('lens', {
      uS: 1,
      uC: [focus, 2300 * tall * (((cam.f / 1000) * 900) / cam.H), Math.min(17, 15 * tall) * wide, 0],
      uQ: words,
      uPx: [1 / w, 1 / h],
      uTime: time,
      uMix: mixed,
      uVg: DARK,
      uSun: sun,
    });
    gl.disable(gl.BLEND);
    gl.bindVertexArray(null);
  };
  return {
    size: pic.size,
    veins: maps.veins,
    bake: maps.bake,
    // everything that is in view. high: we are still falling, and see only the strands we fall past
    show(all) {
      pic.prepare();
      const { cam, time, light: uL, dim, row, slide, dust, dpr } = all,
        C = {
          uE: cam.E,
          uR: cam.R,
          uU: cam.U,
          uF: cam.F,
          uB: [cam.f, 5, cam.W / 2, cam.H / 2],
          uGr: cam.grid,
          uL,
          uTime: time,
          uDim: dim,
          uRow: row,
          uSlide: slide,
        };
      gl.disable(gl.BLEND);
      gl.clearColor(0, 0, 0, 0);
      gl.depthMask(true);
      gl.depthFunc(gl.LEQUAL);
      load(mesh.cord, all.cords);
      if (all.mixed <= 0) {
        start(pic.smooth.f, pic.w, pic.h);
        gl.clearBufferfv(gl.COLOR, 0, [0, 0, 0, FAR_OFF]);
        gl.enable(gl.DEPTH_TEST);
        put('cord', mesh.cord, C);
        return print(all);
      }
      load(mesh.oat, all.oats);
      load(mesh.flake, all.flakes);
      load(mesh.body, all.bodies);
      load(mesh.bead, all.beads);
      load(mesh.ball, all.blobs);
      load(mesh.cube, all.cubes);
      mirror(C, all);
      scene(C);
      flying(C, dust, dpr);
      print(all);
    },
  };
}
