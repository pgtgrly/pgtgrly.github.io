/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// The few calls to the graphics card that all parts share, on top of stage/card.js: the numbers that every program reads
// (glsl.js), the grain, and the picture of what stands in the way of the light.
import { card } from './stage/card.js';
import { NAMES } from './glsl.js';
import { random } from './paintbox.js';

const GRAIN = 256;

export function glass(gl) {
  const kit = card(gl),
    block = gl.createBuffer(),
    scene = Object.fromEntries(NAMES.map((n) => [n, [0, 0, 0, 0]])),
    numbers = new Float32Array(NAMES.length * 4),
    bound = new WeakSet();
  gl.bindBuffer(gl.UNIFORM_BUFFER, block);
  gl.bufferData(gl.UNIFORM_BUFFER, numbers.byteLength, gl.DYNAMIC_DRAW);
  gl.bindBufferBase(gl.UNIFORM_BUFFER, 0, block);
  const how = {
    [gl.FLOAT]: 'uniform1fv',
    [gl.FLOAT_VEC2]: 'uniform2fv',
    [gl.FLOAT_VEC3]: 'uniform3fv',
    [gl.FLOAT_VEC4]: 'uniform4fv',
  };
  // each kind of picture has its own place, so that they are bound once
  const UNITS = { bones: 1, dark: 2, grain: 3, atlas: 4, field: 5, look: 6, glow: 7 };
  const me = {
    gl,
    scene, // by name, four numbers each. Change them and then send()
    program: kit.program,
    ready: kit.ready,
    fill: kit.fill,
    onto: kit.onto,
    grain: null,
    use(program, values) {
      const { p, where } = program;
      gl.useProgram(p);
      if (!bound.has(p)) {
        const i = gl.getUniformBlockIndex(p, 'Scene');
        if (i !== gl.INVALID_INDEX) gl.uniformBlockBinding(p, i, 0);
        bound.add(p);
        for (const name in UNITS) if (where[name]) gl.uniform1i(where[name].at, UNITS[name]);
      }
      if (where.grain) me.bind('grain', me.grain);
      for (const name in values) {
        const u = where[name];
        if (!u) continue;
        const v = values[name];
        if (UNITS[name]) me.bind(name, v);
        else gl[how[u.type]](u.at, typeof v === 'number' ? [v] : v);
      }
    },
    bind(name, t) {
      gl.activeTexture(gl.TEXTURE0 + UNITS[name]);
      gl.bindTexture(gl.TEXTURE_2D, t);
      gl.activeTexture(gl.TEXTURE0);
    },
    send() {
      NAMES.forEach((n, i) => numbers.set(scene[n], i * 4));
      gl.bindBuffer(gl.UNIFORM_BUFFER, block);
      gl.bufferSubData(gl.UNIFORM_BUFFER, 0, numbers);
    },
    // a picture of depths, that says for itself how much of a place is hidden
    depths(w, h) {
      const t = gl.createTexture(),
        f = gl.createFramebuffer();
      gl.activeTexture(gl.TEXTURE0);
      gl.bindTexture(gl.TEXTURE_2D, t);
      gl.texStorage2D(gl.TEXTURE_2D, 1, gl.DEPTH_COMPONENT16, w, h);
      for (const [k, v] of [
        [gl.TEXTURE_MIN_FILTER, gl.LINEAR],
        [gl.TEXTURE_MAG_FILTER, gl.LINEAR],
        [gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE],
        [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE],
        [gl.TEXTURE_COMPARE_MODE, gl.COMPARE_REF_TO_TEXTURE],
        [gl.TEXTURE_COMPARE_FUNC, gl.LEQUAL],
      ])
        gl.texParameteri(gl.TEXTURE_2D, k, v);
      gl.bindFramebuffer(gl.FRAMEBUFFER, f);
      gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.DEPTH_ATTACHMENT, gl.TEXTURE_2D, t, 0);
      gl.drawBuffers([gl.NONE]);
      gl.readBuffer(gl.NONE);
      gl.bindFramebuffer(gl.FRAMEBUFFER, null);
      return { t, f, w, h };
    },
    // clouds in red, cracks in green, streaks in blue, specks in alpha. All of it goes on without a seam
    *grit() {
      const n = GRAIN,
        data = new Uint8Array(n * n * 4),
        roll = random(77);
      const net = (w, h) => Float32Array.from({ length: w * h }, () => roll());
      const wave = (g, w, h, x, y) => {
        const i = Math.floor(x),
          j = Math.floor(y);
        let a = x - i,
          b = y - j;
        a = a * a * (3 - 2 * a);
        b = b * b * (3 - 2 * b);
        const X = i % w,
          Y = j % h,
          X1 = (X + 1) % w,
          Y1 = (Y + 1) % h;
        return (
          (g[X + Y * w] * (1 - a) + g[X1 + Y * w] * a) * (1 - b) +
          (g[X + Y1 * w] * (1 - a) + g[X1 + Y1 * w] * a) * b
        );
      };
      const clouds = [4, 9, 21, 47].map((k) => [k, k, net(k, k)]),
        streaks = [[64, 5], [120, 11]].map(([w, h]) => [w, h, net(w, h)]), // prettier-ignore
        C = 13,
        spots = net(C * 2, C),
        fine = net(128, 128);
      for (let y = 0; y < n; y++) {
        for (let x = 0; x < n; x++) {
          const u = x / n,
            v = y / n,
            k = (x + y * n) * 4;
          let r = 0,
            part = 0.5;
          for (const [w, h, g] of clouds) {
            r += wave(g, w, h, u * w, v * h) * part;
            part *= 0.5;
          }
          let b = 0;
          for (const [w, h, g] of streaks) b += wave(g, w, h, u * w, v * h) * 0.5;
          // the nearest seed and the next: thin where two cells meet
          const cx = Math.floor(u * C),
            cy = Math.floor(v * C);
          let d1 = 9,
            d2 = 9;
          for (let j = -1; j < 2; j++)
            for (let i = -1; i < 2; i++) {
              const X = (cx + i + C) % C,
                Y = (cy + j + C) % C,
                q = X + Y * C;
              const dx = cx + i + 0.12 + 0.76 * spots[q * 2] - u * C,
                dy = cy + j + 0.12 + 0.76 * spots[q * 2 + 1] - v * C,
                d = Math.hypot(dx, dy);
              if (d < d1) {
                d2 = d1;
                d1 = d;
              } else if (d < d2) d2 = d;
            }
          data[k] = Math.min(255, r * 272);
          data[k + 1] = Math.min(255, (d2 - d1) * 255);
          data[k + 2] = b * 255;
          data[k + 3] = 255 * wave(fine, 128, 128, u * 128, v * 128);
        }
        if (y % 32 === 31) yield;
      }
      const t = kit.texture();
      me.grain = t;
      gl.bindTexture(gl.TEXTURE_2D, t);
      gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, false);
      gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, false);
      gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA8, n, n, 0, gl.RGBA, gl.UNSIGNED_BYTE, data);
      gl.generateMipmap(gl.TEXTURE_2D);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.REPEAT);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.REPEAT);
    },
    putAway() {
      kit.putAway();
      gl.deleteBuffer(block);
    },
  };
  return me;
}
