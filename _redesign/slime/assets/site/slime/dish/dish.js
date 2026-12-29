/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// The plate, on the graphics chip: the crowd that makes the tissue, what lies on the plate, and the light that shows both.
import { options, lowPower } from '../page.js';
import { FLAT } from '../glsl.js';
import { bench } from '../bench.js';
import { trail } from './trail.js';
import { LOOK } from './look.glsl.js';
import { BIT_V, BIT_F, DUST_V, DUST_F } from './bits.glsl.js';

const CROWD = {
  most: [1152, 1024],
  small: [640, 512],
  band: [512, 512],
  soft: [512, 384],
  softStill: [512, 512],
  light: [384, 288],
  strip: [256, 192],
};

const chip = (canvas) => {
  const gl = canvas.getContext('webgl2', options);
  if (!gl) throw new Error('no 3D here');
  if (!gl.getExtension('EXT_color_buffer_float')) throw new Error('no pictures of exact numbers here');
  gl.getExtension('EXT_float_blend');
  const card = gl.getExtension('WEBGL_debug_renderer_info'),
    soft =
      lowPower ||
      /swiftshader|llvmpipe|software|basic render/i.test(
        gl.getParameter(card ? card.UNMASKED_RENDERER_WEBGL : gl.RENDERER),
      );
  return { gl, soft };
};

export function dish(canvas, { small, band, full }) {
  const { gl, soft } = chip(canvas),
    tools = bench(gl),
    { make, use, tex, fbo, drop, on, buf, vao } = tools,
    // The smaller simulation compensates with denser trails in
    // plate/lines. Save both ping-pong textures on a small GPU.
    crowd = lowPower
      ? band
        ? CROWD.strip
        : CROWD.light
      : CROWD[soft ? (full ? 'softStill' : 'soft') : small ? 'small' : band ? 'band' : 'most'],
    run = trail(gl, tools, crowd);
  make('look', FLAT, LOOK);
  make('bit', BIT_V, BIT_F);
  make('dust', DUST_V, DUST_F);
  const box = buf(new Float32Array([-1, -1, 1, -1, -1, 1, 1, 1])),
    whole = vao(buf(new Float32Array([-1, -1, 3, -1, -1, 3])), 2),
    bitB = buf(),
    bitV = vao(box, 2, bitB),
    dustB = buf(),
    dustV = vao(null, 0, dustB);
  let props = null,
    cw = 0,
    ch = 0;
  const me = { gl, soft, crowd, run };
  // nx, ny: the trail, in dots. w, h: the canvas, in real pixels
  me.size = (nx, ny, w, h) => {
    run.size(nx, ny);
    if (w === cw && h === ch) return;
    cw = canvas.width = w;
    ch = canvas.height = h;
    drop(props);
    props = fbo(tex(gl.RGBA8, w, h, gl.RGBA, gl.UNSIGNED_BYTE));
  };
  // Oats, crumbs and dust share a packing area between uploads.
  let scratch = new Float32Array(256);
  const load = (b, d) => {
    if (scratch.length < d.length) scratch = new Float32Array(d.length * 2);
    scratch.set(d);
    gl.bindBuffer(gl.ARRAY_BUFFER, b);
    gl.bufferData(gl.ARRAY_BUFFER, scratch, gl.DYNAMIC_DRAW, 0, d.length);
    return d.length / 8;
  };
  const lay = (C, bits, from, time, uFilm) => {
    if (!bits.length) return;
    const n = load(bitB, bits);
    gl.enable(gl.BLEND);
    gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA);
    gl.bindVertexArray(bitV);
    use('bit', { ...C, uLd: from, uTime: time, uFilm });
    gl.drawArraysInstanced(gl.TRIANGLE_STRIP, 0, 4, n);
    gl.disable(gl.BLEND);
  };
  // bits lie under the tissue, tops on it, dust flies over both
  me.show = ({ O, S, time, light, cam, center, radius, wake, bits, tops, dust, hex, zap, screen, dpr }) => {
    const C = { uE: cam.eye, uB: [cam.c, cam.s, cam.f, 0], uScr: screen },
      lx = light[0] - center[0],
      ly = light[1] - center[1],
      lq = 0.6 / (Math.hypot(lx, ly) + 1),
      from = [lx * lq, ly * lq];
    on(1, run.now);
    gl.generateMipmap(gl.TEXTURE_2D);
    on(4, null);
    gl.disable(gl.DEPTH_TEST);
    gl.bindFramebuffer(gl.FRAMEBUFFER, props.f);
    gl.viewport(0, 0, cw, ch);
    gl.clearColor(0, 0, 0, 0);
    gl.clear(gl.COLOR_BUFFER_BIT);
    lay(C, bits, from, time, 0);
    gl.bindFramebuffer(gl.FRAMEBUFFER, null);
    gl.viewport(0, 0, cw, ch);
    gl.clear(gl.DEPTH_BUFFER_BIT);
    on(2, run.hint);
    on(3, run.flow);
    on(4, props.t);
    gl.bindVertexArray(whole);
    use('look', {
      ...C,
      uT: 1,
      uG: 2,
      uFl: 3,
      uP: 4,
      uN: run.N,
      uO: O,
      uS: S,
      uC: center,
      uR: radius,
      uTime: time,
      uBright: 1,
      uWake: wake,
      uL: light,
      uHx: hex,
      uZap: zap,
    });
    gl.drawArrays(gl.TRIANGLES, 0, 3);
    lay(C, tops, from, time, 1);
    if (dust.length) {
      const n = load(dustB, dust);
      gl.enable(gl.BLEND);
      gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA);
      gl.bindVertexArray(dustV);
      use('dust', { ...C, uDpr: dpr });
      gl.drawArrays(gl.POINTS, 0, n);
      gl.disable(gl.BLEND);
    }
    gl.bindVertexArray(null);
  };
  return me;
}
