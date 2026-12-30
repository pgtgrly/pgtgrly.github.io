/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// Everything goes to the card from here. Things are put on a list, the lamp looks at them once, and then we do.
//
//   const shop = workshop(kit, full);
//   const thing = shop.make(gather);             corners to the card, once. shop.make(gather, thing) puts other ones in
//   const thing = yield* shop.build(gather);      the same with breaks, for a job in ahead.js
//   shop.put(thing, place, { left, glow, haze, dim, air }); each picture. `dim` false: it throws no shadow. `air`: it is only
//                                                light or shade, and hides nothing behind it
//   shop.dim(look)                               the lamp's picture: { toLamp, at, wide }
//   shop.solid(values)                           all that was put. `bare`: nothing throws a shadow on it
//   shop.start()                                 an empty list again
import { FINISH, VERTEX, SOLID, DIM_VERTEX, DIM, PLACES, SAND_VERTEX, SAND, SAND_PLACES } from './glsl.js';
import { BYTES, at as placeAt } from './solids.js';
import { TILE } from './timber.js';
import { hypot, clip } from './paintbox.js';

const HERE = placeAt(0, 0, 0),
  NOWHERE = [0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 3]; // behind all that the lamp has looked at: nothing stands in its way
export const cross = (a, b) => [
  a[1] * b[2] - a[2] * b[1],
  a[2] * b[0] - a[0] * b[2],
  a[0] * b[1] - a[1] * b[0],
];

export function workshop(kit, full) {
  const { gl } = kit,
    side = full ? 2048 : 640;
  const cut = (text) => (full ? text.replace('#version 300 es', '#version 300 es\n#define FULL') : text);
  const solid = kit.program(cut(SOLID), VERTEX, PLACES),
    dim = kit.program(DIM, DIM_VERTEX, PLACES),
    sand = kit.program(SAND, SAND_VERTEX, SAND_PLACES);
  // the lamp's picture: how far each ray gets
  const dark = kit.texture(false, gl.LINEAR);
  gl.texImage2D(
    gl.TEXTURE_2D,
    0,
    gl.DEPTH_COMPONENT24,
    side,
    side,
    0,
    gl.DEPTH_COMPONENT,
    gl.UNSIGNED_INT,
    null,
  );
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_COMPARE_MODE, gl.COMPARE_REF_TO_TEXTURE);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_COMPARE_FUNC, gl.LEQUAL);
  const room = gl.createFramebuffer();
  gl.bindFramebuffer(gl.FRAMEBUFFER, room);
  gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.DEPTH_ATTACHMENT, gl.TEXTURE_2D, dark, 0);
  gl.drawBuffers([gl.NONE]);
  gl.bindFramebuffer(gl.FRAMEBUFFER, null);

  const wood = kit.texture(true, gl.LINEAR);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.REPEAT);
  const skew = gl.getExtension('EXT_texture_filter_anisotropic');
  const smooth = (t) => {
    gl.bindTexture(gl.TEXTURE_2D, t);
    gl.generateMipmap(gl.TEXTURE_2D);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR);
    if (skew) gl.texParameterf(gl.TEXTURE_2D, skew.TEXTURE_MAX_ANISOTROPY_EXT, full ? 8 : 2);
  };
  gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA8, 1, 1, 0, gl.RGBA, gl.UNSIGNED_BYTE, new Uint8Array([20, 128, 128, 140])); // prettier-ignore
  const holes = kit.texture(false, gl.LINEAR);
  gl.texImage2D(
    gl.TEXTURE_2D,
    0,
    gl.RGBA8,
    1,
    1,
    0,
    gl.RGBA,
    gl.UNSIGNED_BYTE,
    new Uint8Array([0, 0, 0, 255]),
  );
  const sheet = kit.texture(false, gl.LINEAR),
    wide = full ? 2048 : 1024;
  gl.texStorage2D(gl.TEXTURE_2D, Math.log2(wide) + 1, gl.RGBA8, wide, wide);

  const waves = kit.texture(false, gl.LINEAR);
  gl.texImage2D(gl.TEXTURE_2D, 0, gl.R16F, 41, 71, 0, gl.RED, gl.FLOAT, null);

  let list = [],
    dimRows = NOWHERE,
    front = null, // the page's own canvas, or something else for a while
    band = null; // the part of the window that can be seen, when something will lie over the rest
  const trim = (on) => {
    if (!on || !band || front) return gl.disable(gl.SCISSOR_TEST);
    gl.enable(gl.SCISSOR_TEST);
    gl.scissor(...band);
  };

  // until the card has done all that it was asked for, without the page having to wait for it
  async function idle() {
    const done = gl.fenceSync(gl.SYNC_GPU_COMMANDS_COMPLETE, 0),
      from = performance.now();
    gl.flush();
    while (gl.clientWaitSync(done, 0, 0) === gl.TIMEOUT_EXPIRED && performance.now() - from < 1500)
      await new Promise((go) => setTimeout(go, 12));
    gl.deleteSync(done);
  }

  function points() {
    const point = (i, size, type, norm, from) => {
      gl.enableVertexAttribArray(i);
      gl.vertexAttribPointer(i, size, type, norm, BYTES, from);
    };
    point(0, 3, gl.FLOAT, false, 0);
    point(1, 3, gl.BYTE, true, 12);
    point(2, 4, gl.UNSIGNED_BYTE, true, 16);
    point(3, 4, gl.UNSIGNED_BYTE, true, 20);
    point(4, 3, gl.FLOAT, false, 24);
    point(5, 3, gl.BYTE, true, 36);
  }
  function make(gathered, old) {
    const { data, index, n } = gathered.done ? gathered.done() : gathered;
    const t = old ?? { all: gl.createVertexArray(), corners: gl.createBuffer(), faces: gl.createBuffer() };
    gl.bindVertexArray(t.all);
    gl.bindBuffer(gl.ARRAY_BUFFER, t.corners);
    gl.bufferData(gl.ARRAY_BUFFER, data, t.often ? gl.DYNAMIC_DRAW : gl.STATIC_DRAW);
    points();
    gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, t.faces);
    gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, index, gl.STATIC_DRAW);
    t.many = null;
    gl.bindVertexArray(null);
    t.kind = index instanceof Uint32Array ? gl.UNSIGNED_INT : gl.UNSIGNED_SHORT;
    t.n = n;
    t.data = data;
    return t;
  }
  // the corners have moved, their number is the same
  function again(t) {
    gl.bindBuffer(gl.ARRAY_BUFFER, t.corners);
    gl.bufferSubData(gl.ARRAY_BUFFER, 0, t.data);
  }

  // The place of a thing goes with its corners: one for all of them, or a list, one for each of many
  const placed = (own) => {
    for (let i = 0; i < 4; i++) gl.vertexAttrib4fv(6 + i, own.subarray(i * 4, i * 4 + 4));
  };
  function crowd(thing) {
    if (!thing.many) {
      thing.many = gl.createVertexArray();
      thing.places = gl.createBuffer();
      gl.bindVertexArray(thing.many);
      gl.bindBuffer(gl.ARRAY_BUFFER, thing.corners);
      points();
      gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, thing.faces);
      gl.bindBuffer(gl.ARRAY_BUFFER, thing.places);
      for (let i = 0; i < 4; i++) {
        gl.enableVertexAttribArray(6 + i);
        gl.vertexAttribPointer(6 + i, 4, gl.FLOAT, false, 64, i * 16);
        gl.vertexAttribDivisor(6 + i, 1);
      }
      gl.bindVertexArray(null);
    }
  }
  function draw({ thing, own, n }) {
    if (n) {
      gl.bindVertexArray(thing.many);
      gl.drawElementsInstanced(gl.TRIANGLES, thing.n, thing.kind, 0, n);
      return;
    }
    placed(own);
    gl.bindVertexArray(thing.all);
    gl.drawElements(gl.TRIANGLES, thing.n, thing.kind, 0);
  }
  const values = { timber: wood, holes, sheet, waves };
  function* build(gathered, old) {
    const bytes = yield* gathered.work();
    yield;
    return make(bytes, old);
  }
  return {
    full,
    make,
    build,
    again,
    wide,
    put(
      thing,
      place = HERE,
      { left = 1, glow = 0, haze = 0, swing = 0, dim = true, two = false, air = false } = {},
    ) {
      if (!thing?.n || left < 0.004) return;
      const own = new Float32Array(16);
      own.set(place);
      own.set([left, glow, haze, swing], 12);
      list.push({ thing, own, dim: dim && !air && left > 0.5, clear: air || left < 1, two });
    },
    // the same thing in many places: rows of 16 numbers, n of them
    crowd(thing, places, n, { dim = true } = {}) {
      if (!n) return;
      crowd(thing);
      gl.bindBuffer(gl.ARRAY_BUFFER, thing.places);
      gl.bufferData(gl.ARRAY_BUFFER, places.subarray(0, n * 16), gl.DYNAMIC_DRAW);
      list.push({ thing, n, dim, clear: false });
    },
    start() {
      list = [];
    },
    // `at` is the middle of what the lamp looks at, `wide` how much of it, both in units
    dim({ toLamp, at, wide, deep = wide * 1.6 }) {
      const x = unit(cross([0, 1, 0], toLamp)),
        y = cross(toLamp, x),
        dot = (a) => a[0] * at[0] + a[1] * at[1] + a[2] * at[2],
        k = 2 / wide,
        d = -1 / deep;
      dimRows = [
        ...[...x.map((v) => v * k), -dot(x) * k],
        ...[...y.map((v) => v * k), -dot(y) * k],
        ...[...toLamp.map((v) => v * d), -dot(toLamp) * d],
      ];
      trim(false);
      gl.bindFramebuffer(gl.FRAMEBUFFER, room);
      gl.viewport(0, 0, side, side);
      gl.enable(gl.DEPTH_TEST);
      gl.depthMask(true);
      gl.clear(gl.DEPTH_BUFFER_BIT);
      gl.enable(gl.POLYGON_OFFSET_FILL);
      gl.polygonOffset(1.6, 3);
      kit.use(dim, { dim: dimRows });
      for (const q of list) {
        if (!q.dim) continue;
        draw(q);
      }
      gl.disable(gl.POLYGON_OFFSET_FILL);
      kit.onto(front);
      trim(true);
    },
    solid(more) {
      const { bare, ...rest } = more;
      Object.assign(values, rest, { dim: bare ? NOWHERE : dimRows });
      kit.use(solid, values);
      // card.js doesn't know this kind of picture
      gl.activeTexture(gl.TEXTURE7);
      gl.bindTexture(gl.TEXTURE_2D, dark);
      gl.uniform1i(solid.where.dark.at, 7);
      gl.enable(gl.DEPTH_TEST);
      gl.enable(gl.BLEND);
      gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA);
      gl.enable(gl.CULL_FACE);
      gl.depthMask(true);
      // what was put last stands nearest and is drawn first, so that little is painted twice. Light and shade come after it
      for (const q of [...list.filter((q) => !q.clear).reverse(), ...list.filter((q) => q.clear)]) {
        const { clear, two } = q;
        if (two) gl.disable(gl.CULL_FACE);
        if (clear) gl.depthMask(false);
        draw(q);
        if (two) gl.enable(gl.CULL_FACE);
        if (clear) gl.depthMask(true);
      }
      gl.bindVertexArray(null);
      gl.disable(gl.CULL_FACE);
    },
    // grains: `g` is from quads() in stage/swarm.js, n of them
    sand(g, n, more, again) {
      kit.use(sand, { ...values, ...more });
      gl.enable(gl.DEPTH_TEST);
      gl.depthMask(false);
      gl.enable(gl.BLEND);
      gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA);
      g.draw(n, again);
      gl.depthMask(true);
    },
    // only what lies between these is drawn from here on, in parts of the window. Nothing: all of it
    only(y0 = 0, y1 = 1, x0 = 0, x1 = 1) {
      const { width, height } = gl.canvas,
        low = Math.floor(clip(1 - y1) * height),
        left = Math.floor(clip(x0) * width),
        high = Math.ceil(clip(1 - y0) * height) - low,
        wideAs = Math.ceil(clip(x1) * width) - left;
      band = high < height || wideAs < width ? [left, low, Math.max(0, wideAs), Math.max(0, high)] : null;
      trim(true);
    },
    // what comes now stands in front of all that was drawn
    nearer() {
      gl.depthMask(true);
      gl.clear(gl.DEPTH_BUFFER_BIT);
    },
    idle,
    // A card builds the last part of its programs when it draws with them for the first time. So the first picture is drawn
    // once very small, while nobody sees it
    async rehearse(draw) {
      await idle();
      front = { w: 45, h: 80 };
      draw();
      front = null;
      await idle();
    },
    clear([r, g, b]) {
      kit.onto(front);
      gl.clearColor(r, g, b, 1);
      gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);
    },
    waves(field) {
      gl.activeTexture(gl.TEXTURE0);
      gl.bindTexture(gl.TEXTURE_2D, waves);
      gl.pixelStorei(gl.UNPACK_ALIGNMENT, 4);
      gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, false);
      gl.texSubImage2D(gl.TEXTURE_2D, 0, 0, 0, 41, 71, gl.RED, gl.FLOAT, field);
    },
    timber(dots) {
      gl.activeTexture(gl.TEXTURE0);
      gl.bindTexture(gl.TEXTURE_2D, wood);
      gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, false);
      gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, false);
      gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA8, TILE, TILE, 0, gl.RGBA, gl.UNSIGNED_BYTE, dots);
      smooth(wood);
    },
    holes(w, h, dots) {
      gl.activeTexture(gl.TEXTURE0);
      gl.bindTexture(gl.TEXTURE_2D, holes);
      gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA8, w, h, 0, gl.RGBA, gl.UNSIGNED_BYTE, dots);
    },
    // a painted piece for the sheet of pictures, at x, y in its dots
    picture(canvas, x, y) {
      gl.activeTexture(gl.TEXTURE0);
      gl.bindTexture(gl.TEXTURE_2D, sheet);
      gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, false);
      gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, false);
      gl.texSubImage2D(
        gl.TEXTURE_2D,
        0,
        x,
        y,
        canvas.width,
        canvas.height,
        gl.RGBA,
        gl.UNSIGNED_BYTE,
        canvas,
      );
    },
    pictures: () => smooth(sheet),
  };
}
const unit = (v) => {
  const n = hypot(...v) || 1;
  return v.map((q) => q / n);
};
export { FINISH };
