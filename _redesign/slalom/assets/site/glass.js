/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// The few calls to the graphics card that all parts share, on top of stage/card.js: the numbers that every program reads
// (glsl.js), the small picture that the cloud is drawn into, and the grain of the snow.
import { card } from './stage/card.js';
import { NAMES } from './glsl.js';
import { random } from './paintbox.js';

const GRAIN = 256;
// each kind of picture has its own place, so that it is bound once
const UNITS = { grain: 1, cloud: 2, rays: 3, puffs: 4, range: 5, from: 6, bright: 7 };

export function glass(gl) {
  const kit = card(gl),
    block = gl.createBuffer(),
    scene = Object.fromEntries(NAMES.map((n) => [n, [0, 0, 0, 0]])),
    numbers = new Float32Array(NAMES.length * 4),
    ready = new WeakSet();
  gl.bindBuffer(gl.UNIFORM_BUFFER, block);
  gl.bufferData(gl.UNIFORM_BUFFER, numbers.byteLength, gl.DYNAMIC_DRAW);
  gl.bindBufferBase(gl.UNIFORM_BUFFER, 0, block);
  const how = {
    [gl.FLOAT]: 'uniform1fv',
    [gl.FLOAT_VEC2]: 'uniform2fv',
    [gl.FLOAT_VEC3]: 'uniform3fv',
    [gl.FLOAT_VEC4]: 'uniform4fv',
  };
  const me = {
    gl,
    kit,
    scene, // by name, four numbers each. Change them and then send()
    program: kit.program,
    ready: kit.ready,
    fill: kit.fill,
    use(program, values = {}) {
      const { p, where } = program;
      gl.useProgram(p);
      if (!ready.has(p)) {
        const i = gl.getUniformBlockIndex(p, 'Scene');
        if (i !== gl.INVALID_INDEX) gl.uniformBlockBinding(p, i, 0);
        ready.add(p);
        for (const name in UNITS) if (where[name]) gl.uniform1i(where[name].at, UNITS[name]);
      }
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
      gl.bindTexture(gl.TEXTURE_2D, t?.t ?? t);
      gl.activeTexture(gl.TEXTURE0);
    },
    send() {
      NAMES.forEach((n, i) => numbers.set(scene[n], i * 4));
      gl.bindBuffer(gl.UNIFORM_BUFFER, block);
      gl.bufferSubData(gl.UNIFORM_BUFFER, 0, numbers);
    },
    // a picture out of numbers, four for each dot. `round`: it goes on without a seam
    picture(w, h, data, { round = false, small = false, reuse } = {}) {
      const t = reuse ?? kit.texture();
      gl.activeTexture(gl.TEXTURE0);
      gl.bindTexture(gl.TEXTURE_2D, t);
      gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, false);
      gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, false);
      gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA8, w, h, 0, gl.RGBA, gl.UNSIGNED_BYTE, data);
      if (small) {
        gl.generateMipmap(gl.TEXTURE_2D);
        gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR);
      }
      if (round) {
        gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.REPEAT);
        gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.REPEAT);
      }
      return t;
    },
    // Snow that the wind has been at: which way it slopes in red and green, how high it is in blue, loose crystals in alpha
    *grit() {
      const n = GRAIN,
        high = new Float32Array(n * n),
        data = new Uint8Array(n * n * 4),
        roll = random(77),
        nets = [5, 11, 23, 53].map((k) => [k, Float32Array.from({ length: k * k }, () => roll())]);
      const wave = ([k, g], u, v) => {
        const x = u * k,
          y = v * k,
          i = Math.floor(x),
          j = Math.floor(y);
        let a = x - i,
          b = y - j;
        a = a * a * (3 - 2 * a);
        b = b * b * (3 - 2 * b);
        const X = ((i % k) + k) % k,
          Y = ((j % k) + k) % k,
          X1 = (X + 1) % k,
          Y1 = ((Y + 1) % k) * k,
          Y0 = Y * k;
        return (g[X + Y0] * (1 - a) + g[X1 + Y0] * a) * (1 - b) + (g[X + Y1] * (1 - a) + g[X1 + Y1] * a) * b;
      };
      for (let y = 0; y < n; y++) {
        for (let x = 0; x < n; x++) {
          const u = x / n,
            v = y / n,
            a = wave(nets[0], u, v),
            b = wave(nets[1], u, v);
          // drifts lie across the wind: steep on one side, long on the other
          let r = v * 9 + (a - 0.5) * 3.2 + (b - 0.5) * 0.9;
          r -= Math.floor(r);
          const drift = r < 0.72 ? r / 0.72 : (1 - r) / 0.28;
          high[x + y * n] = a * 0.36 + b * 0.18 + wave(nets[2], u, v) * 0.09 + wave(nets[3], u, v) * 0.05 + drift * drift * 0.3 * (0.35 + 0.65 * b); // prettier-ignore
        }
        if (y % 16 === 15) yield;
      }
      for (let y = 0; y < n; y++) {
        for (let x = 0; x < n; x++) {
          const h = (i, j) => high[((x + i + n) % n) + ((y + j + n) % n) * n],
            k = (x + y * n) * 4;
          data[k] = Math.max(0, Math.min(255, 128 + (h(1, 0) - h(-1, 0)) * 1500));
          data[k + 1] = Math.max(0, Math.min(255, 128 + (h(0, 1) - h(0, -1)) * 1500));
          data[k + 2] = h(0, 0) * 255;
          data[k + 3] = roll() ** 6 * 255;
        }
        if (y % 32 === 31) yield;
      }
      me.bind('grain', me.picture(n, n, data, { round: true, small: true }));
    },
    putAway() {
      kit.putAway();
      gl.deleteBuffer(block);
    },
  };
  return me;
}
