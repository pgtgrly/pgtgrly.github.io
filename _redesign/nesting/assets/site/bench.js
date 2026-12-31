/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// The turner's bench: shapes on one side, places on the other. Whatever a scene puts here is drawn in that order, and the same
// shape several times in a row is one draw.
//
//   const b = bench(kit, { side });
//   const cup = b.shape(turned(…));            its corners go to the card once. b.shape(turned(…), cup) puts new ones in
//   b.put(cup, m, look);                       m is twelve numbers from place.js, look says how it is painted
//   b.draw(values);                            all of it, with what lacquer.js wants to know about the light
//   b.skin(layer, canvas, y)                   a strip of a painted skin
//
// A look: { layer, cell: [u, v, du, dv], dye: [r, g, b], wood: [r, g, b], marks, shine, far, soft, glow, hall }
// `far` is haze from 0 to 1, and from there to 2 a thing fades away. `soft` lets its outline melt into what is behind.
// `hall` says which light it is in: 0, 1, or 2 for a shell between the two
import { VERTEX, SOLID, THIN, PLACES } from './lacquer.js';
import { NUMBERS } from './lathe.js';

const EACH = 28, // numbers for one thing
  MOST = 700; // things in a picture
const WHOLE = [0, 0, 1, 1],
  WHITE = [1, 1, 1];

export function bench(kit, { side, layers }) {
  const { gl } = kit;
  const solid = kit.program(SOLID, VERTEX, PLACES),
    thin = kit.program(THIN, VERTEX, PLACES);
  const store = new Float32Array(MOST * EACH),
    places = gl.createBuffer();
  gl.bindBuffer(gl.ARRAY_BUFFER, places);
  gl.bufferData(gl.ARRAY_BUFFER, store.byteLength, gl.DYNAMIC_DRAW);
  const skins = kit.texture(true, gl.LINEAR, gl.TEXTURE_2D_ARRAY);
  const steps = Math.floor(Math.log2(side)) + 1;
  gl.texParameteri(gl.TEXTURE_2D_ARRAY, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR);
  gl.texParameteri(gl.TEXTURE_2D_ARRAY, gl.TEXTURE_WRAP_T, gl.REPEAT);
  gl.texStorage3D(gl.TEXTURE_2D_ARRAY, steps, gl.RGBA8, side, side, layers);
  const above = gl.createFramebuffer(),
    into = gl.createFramebuffer();
  let runs = [],
    used = 0;

  const from = (first) => {
    for (let i = 0; i < 7; i++)
      gl.vertexAttribPointer(3 + i, 4, gl.FLOAT, false, EACH * 4, (first * EACH + i * 4) * 4);
  };
  function put(shape, m, look, flat) {
    if (used >= MOST || !shape?.n) return;
    const last = runs.at(-1);
    if (last && last.shape === shape && last.flat === flat) last.many++;
    else runs.push({ shape, flat, first: used, many: 1 });
    const k = used++ * EACH,
      a = store;
    a.set(m, k);
    a.set(look.dye ?? WHITE, k + 12);
    a[k + 15] = look.layer ?? 0;
    a.set(look.cell ?? WHOLE, k + 16);
    a.set(look.wood ?? WHITE, k + 20);
    a[k + 23] = look.marks ?? 0;
    a[k + 24] = look.shine ?? 1;
    a[k + 25] = look.far ?? 0;
    a[k + 26] = look.soft ?? 0;
    a[k + 27] = (look.hall ?? 0) + Math.min(0.99, (look.glow ?? 0) / 2);
  }

  return {
    side,
    // nothing to see, but whatever is behind it need not be worked out
    screen: (shape, m) => put(shape, m, {}, 'screen'),
    // what is put in layer 0 lies in front of all in layer 1, however far away it is, and so on up to 3
    layer: (k) => void runs.push({ layer: k }),
    shape({ corners, faces }, old) {
      const s = old ?? {
        vao: gl.createVertexArray(),
        corners: gl.createBuffer(),
        faces: gl.createBuffer(),
        n: 0,
      };
      gl.bindVertexArray(s.vao);
      gl.bindBuffer(gl.ARRAY_BUFFER, s.corners);
      gl.bufferData(gl.ARRAY_BUFFER, new Float32Array(corners), gl.STATIC_DRAW);
      for (let i = 0; i < 3; i++) {
        gl.enableVertexAttribArray(i);
        gl.vertexAttribPointer(i, 3, gl.FLOAT, false, NUMBERS * 4, i * 12);
      }
      gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, s.faces);
      gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, new Uint16Array(faces), gl.STATIC_DRAW);
      for (let i = 3; i < PLACES.length; i++) {
        gl.enableVertexAttribArray(i);
        gl.vertexAttribDivisor(i, 1);
      }
      gl.bindVertexArray(null);
      s.n = faces.length;
      return s;
    },
    put: (shape, m, look) => put(shape, m, look, false),
    // shade, glow and dust: `kind` as in lacquer.js, `add` is 1 for light and 0 for shade
    thin(shape, m, { dye, much = 1, kind = 1, add = 1, end = 0 }) {
      if (much < 0.004) return;
      put(shape, m, { dye, marks: much, shine: kind, far: end, soft: add }, true);
    },
    draw(values) {
      gl.bindBuffer(gl.ARRAY_BUFFER, places);
      gl.bufferSubData(gl.ARRAY_BUFFER, 0, store, 0, used * EACH);
      gl.enable(gl.DEPTH_TEST);
      gl.enable(gl.CULL_FACE);
      gl.enable(gl.BLEND);
      gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA);
      const all = { ...values, skins };
      let now = null;
      for (const { shape, flat, first, many, layer } of runs) {
        if (layer !== undefined) {
          gl.depthRange(layer / 4, (layer + 1) / 4);
          continue;
        }
        if (flat !== now) {
          const see = flat !== 'screen';
          kit.use(flat === true ? thin : solid, all);
          gl.colorMask(see, see, see, see);
          gl.depthMask(flat !== true);
          (flat ? gl.disable : gl.enable).call(gl, gl.CULL_FACE);
          now = flat;
        }
        gl.bindVertexArray(shape.vao);
        gl.bindBuffer(gl.ARRAY_BUFFER, places);
        from(first);
        gl.drawElementsInstanced(gl.TRIANGLES, shape.n, gl.UNSIGNED_SHORT, 0, many);
      }
      gl.bindVertexArray(null);
      gl.colorMask(true, true, true, true);
      gl.depthRange(0, 1);
      gl.depthMask(true);
      gl.disable(gl.BLEND);
      gl.disable(gl.CULL_FACE);
      gl.disable(gl.DEPTH_TEST);
      runs = [];
      used = 0;
    },
    skin(layer, x, y, canvas) {
      gl.activeTexture(gl.TEXTURE0);
      gl.bindTexture(gl.TEXTURE_2D_ARRAY, skins);
      gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, false);
      gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, false);
      gl.texSubImage3D(
        gl.TEXTURE_2D_ARRAY,
        0,
        x,
        y,
        layer,
        canvas.width,
        canvas.height,
        1,
        gl.RGBA,
        gl.UNSIGNED_BYTE,
        canvas,
      );
    },
    // colours as bare numbers, four for each dot
    dots(layer, x, y, w, h, list) {
      gl.activeTexture(gl.TEXTURE0);
      gl.bindTexture(gl.TEXTURE_2D_ARRAY, skins);
      gl.texSubImage3D(gl.TEXTURE_2D_ARRAY, 0, x, y, layer, w, h, 1, gl.RGBA, gl.UNSIGNED_BYTE, list);
    },
    // all of one layer in one colour
    flat(layer, ink) {
      gl.bindFramebuffer(gl.FRAMEBUFFER, into);
      gl.clearColor(...ink, 1);
      for (let k = 0; k < steps; k++) {
        gl.framebufferTextureLayer(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, skins, k, layer);
        gl.clear(gl.COLOR_BUFFER_BIT);
      }
      gl.bindFramebuffer(gl.FRAMEBUFFER, null);
    },
    // smaller copies of one layer, once it is painted. The card can only do that for all of them in one go, which takes long
    smooth(layer) {
      const spot = (kind, frame, level) => {
        gl.bindFramebuffer(kind, frame);
        gl.framebufferTextureLayer(kind, gl.COLOR_ATTACHMENT0, skins, level, layer);
      };
      for (let k = 0, w = side; k < steps - 1; k++, w >>= 1) {
        spot(gl.READ_FRAMEBUFFER, above, k);
        spot(gl.DRAW_FRAMEBUFFER, into, k + 1);
        gl.blitFramebuffer(0, 0, w, w, 0, 0, w >> 1, w >> 1, gl.COLOR_BUFFER_BIT, gl.LINEAR);
      }
      gl.bindFramebuffer(gl.FRAMEBUFFER, null);
    },
    get many() {
      return used;
    },
  };
}
