/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// Painted things as cut-outs. Each is painted once, on a plain canvas, into a corner of one large picture on the graphics card.
// From then on a scene only says where they are: all of them together are one draw, back to front.
//
//   const s = sheets(kit, { light });                       `kit` from card.js, `light` from lantern.js or none
//   const horse = s.paint(480, 360, (c) => …, { fine: 1.25 });   480 by 360 px of the page, 0, 0 in its middle
//   s.put(horse, x, y, { size, turn, tilt, bend, z, alpha, add, lit, solid });
//   s.plate(target, x, y, w, h, { alpha, soft, lit });      a whole picture of its own, such as a place that never changes
//   s.draw(W, H);                                           what was put since the last time
//   s.draw(W, H, { solid: true });                          only what stands in the way of light, for lantern.js: before the other
//
// x and y are px of the window. With `z` a thing is that many px further away, or nearer when it is below 0, and gets smaller
// or bigger around `eye`. `tilt` turns it like a door, `bend` curls it (radians from end to end), `add` lights up what is
// behind it, `lit` is how much the light changes it, `solid` how much it stands in the way of light, and `front` how many px
// of the way to the light are its own: a ball is not in its own way. A `ghost` is not seen itself and only throws a shadow.
//
// A plate can have `relief`: what is in front on it is painted solid and the rest half see-through (`half` does that between the
// two), and then only what is in front throws shadows, and is not in its own way for `front` px. So a place needs one picture.
//
//   s.clip(x, y, r, wide)     from here on only inside this circle of the window, `wide` times as wide as high, until s.clip()
//   s.look(x, y, z, turn)     from here on 0, 0 is at x, y and everything is z times as big: for a place seen from further off
//   s.canvas(w, h, paint)     a whole picture painted in pieces, for plate(). `yield*` it in ahead.js
//
// A plate that covers only a part of the window costs only that part. With `cut` it leaves out the window from [x0, y0] to
// [x1, y1], for something else that covers it anyway.
//
// 40 of them that cover the window about twice fit the light level. See-through dots cost as much as painted ones, so
// don't leave empty borders. There is room for `pages` pictures of `side` by `side` dots, and each takes four bytes a dot.
const ACROSS = 6, // pieces that a bent sheet is made of
  SIZE = 20, // numbers for each
  GAP = 2, // px between two of them in the large picture
  FOCUS = 900, // px from the eye to the window
  PIECE = 98000, // dots of a whole picture that are painted and sent in one go
  PLATE = 90; // where a page number would be, for a whole picture. One more, and it has `relief`
const NONE = [0, 0, 0, 1];
const PLACES = ['at', 'where', 'shape', 'part', 'kind', 'tint'];

const VERTEX = `#version 300 es
precision highp float;
in vec2 at;
in vec4 where, shape, part, kind, tint;
uniform vec4 view; // the window's width and height, and the eye
out vec2 uv, q, p;
out vec4 colour;
flat out vec4 how;
void main() {
  vec2 d = (at - 0.5) * shape.xy;
  if (abs(shape.w) > 0.001) {
    float r = shape.x / shape.w, a = shape.w * (at.x - 0.5);
    d = vec2(sin(a) * (r - d.y), r - cos(a) * (r - d.y));
  }
  float deep = ${FOCUS}.0 + where.z + d.x * sin(shape.z);
  d.x *= cos(shape.z);
  float s = sin(where.w), c = cos(where.w), k = deep / ${FOCUS}.0;
  p = view.zw + (where.xy + mat2(c, s, -s, c) * d - view.zw) / k;
  uv = part.xy + at * part.zw;
  q = at;
  how = kind;
  colour = tint;
  gl_Position = vec4((p / view.xy * 2.0 - 1.0) * vec2(1.0, -1.0) * k, 0.0, k);
}`;
const LOOK = `#version 300 es
precision highp float;
precision highp sampler2DArray;
uniform sampler2DArray pages;
uniform sampler2D whole;
uniform vec4 hole;
in vec2 uv, q, p;
in vec4 colour;
flat in vec4 how; // which picture and how solid, how much light changes it and px in front, how much it adds, a soft edge
out vec4 o;
vec4 look() {
  return how.x < ${PLATE}.0 ? textureLod(pages, vec3(uv, floor(how.x)), 0.0) : textureLod(whole, uv, 0.0);
}
`;
const PAINT = (light) => `${LOOK}
${light}
void main() {
  if (hole.z > 0.0 && length((p - hole.xy) / vec2(hole.w, 1.0)) > hole.z) discard;
  vec4 t = look() * vec4(colour.rgb, 1.0);
  float front = floor(how.y);
  if (how.x > ${PLATE}.95) {
    front *= max(0.0, t.a * 2.0 - 1.0);
    t = vec4(t.rgb / t.a, 1.0);
  }
  t *= colour.a;
  if (how.w > 0.0) {
    vec2 e = min(q, 1.0 - q);
    t *= smoothstep(0.0, how.w, min(e.x, e.y));
  }
  float lit = fract(how.y) / 0.99;
  if (lit > 0.0 && t.a > 0.003) t.rgb = mix(t.rgb, shine(t.rgb / t.a, p, front) * t.a, lit);
  o = vec4(t.rgb, t.a * (1.0 - how.z));
}`;
const SOLID = `${LOOK}
void main() {
  if (hole.z > 0.0 && length((p - hole.xy) / vec2(hole.w, 1.0)) > hole.z) discard;
  float a = look().a;
  if (how.x > ${PLATE}.95) a = a * 2.0 - 1.0;
  o = vec4(smoothstep(0.35, 0.9, a * colour.a) * fract(how.x) / 0.9);
}`;
const PLAIN = 'vec3 shine(vec3 c, vec2 p, float front) { return c; }';

// between what is far and what is in front, for a plate with `relief`
export function half(c, w, h) {
  c.save();
  c.setTransform(1, 0, 0, 1, 0, 0);
  c.globalCompositeOperation = 'destination-out';
  c.fillStyle = 'rgba(0,0,0,.5)';
  c.fillRect(0, 0, w, h);
  c.restore();
}

// the parts of the window that a plate has to be painted in, or null when that is all of it
function pieces({ box, cut }, W, H) {
  const [x0, y0, x1, y1] = [
    Math.max(0, box[0]),
    Math.max(0, box[1]),
    Math.min(W, box[2]),
    Math.min(H, box[3]),
  ];
  if (x1 <= x0 || y1 <= y0) return [];
  if (!cut) return x1 - x0 >= W && y1 - y0 >= H ? null : [[x0, y0, x1, y1]];
  const [a, b, c, d] = [
    Math.max(x0, cut[0]),
    Math.max(y0, cut[1]),
    Math.min(x1, cut[2]),
    Math.min(y1, cut[3]),
  ];
  if (a >= c || b >= d) return [[x0, y0, x1, y1]];
  return [
    [x0, y0, x1, b],
    [x0, d, x1, y1],
    [x0, b, a, d],
    [c, b, x1, d],
  ];
}

export function sheets(kit, { light = null, side = 1024, pages: many = 4, most = 900, fine = 1 } = {}) {
  const { gl } = kit;
  const paint = kit.program(PAINT(light?.glsl ?? PLAIN), VERTEX, PLACES),
    solid = light && kit.program(SOLID, VERTEX, PLACES);
  const numbers = new Float32Array(most * SIZE);
  const buffer = gl.createBuffer(),
    mesh = gl.createBuffer(),
    vao = gl.createVertexArray();
  gl.bindVertexArray(vao);
  gl.bindBuffer(gl.ARRAY_BUFFER, mesh);
  // first a plain rectangle, for whole pictures, then the strip that can bend
  const strip = [0, 0, 0, 1, 1, 0, 1, 1];
  for (let i = 0; i <= ACROSS; i++) strip.push(i / ACROSS, 0, i / ACROSS, 1);
  gl.bufferData(gl.ARRAY_BUFFER, new Float32Array(strip), gl.STATIC_DRAW);
  gl.enableVertexAttribArray(0);
  gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0);
  gl.bindBuffer(gl.ARRAY_BUFFER, buffer);
  gl.bufferData(gl.ARRAY_BUFFER, numbers.byteLength, gl.DYNAMIC_DRAW);
  for (let i = 1; i < PLACES.length; i++) {
    gl.enableVertexAttribArray(i);
    gl.vertexAttribDivisor(i, 1);
  }
  gl.bindVertexArray(null);
  const from = (first) => {
    for (let i = 1; i < PLACES.length; i++)
      gl.vertexAttribPointer(i, 4, gl.FLOAT, false, SIZE * 4, (first * SIZE + (i - 1) * 4) * 4);
  };

  /* ---- the large pictures, filled from the top in rows ---- */
  const book = kit.texture(false, gl.LINEAR, gl.TEXTURE_2D_ARRAY),
    pages = Array.from({ length: many }, (_, i) => ({ i, rows: [], y: 0 }));
  gl.texStorage3D(gl.TEXTURE_2D_ARRAY, 1, gl.RGBA8, side, side, many);
  function room(w, h) {
    for (const page of pages) {
      let row = page.rows.find((r) => r.h >= h && r.h <= h * 1.35 && r.x + w <= side);
      if (!row) {
        if (page.y + h > side) continue;
        page.rows.push((row = { x: 0, y: page.y, h }));
        page.y += h;
      }
      const at = { i: page.i, x: row.x, y: row.y };
      row.x += w;
      return at;
    }
    throw new Error('no room for another sheet');
  }
  const canvas = document.createElement('canvas');
  function send(at, w, h, draw, scale) {
    canvas.width = w;
    canvas.height = h;
    const c = canvas.getContext('2d');
    c.translate(w / 2, h / 2);
    c.scale(scale, scale);
    draw(c);
    gl.activeTexture(gl.TEXTURE0);
    gl.bindTexture(gl.TEXTURE_2D_ARRAY, book);
    gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, false);
    gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, true);
    gl.texSubImage3D(gl.TEXTURE_2D_ARRAY, 0, at.x, at.y, at.i, w, h, 1, gl.RGBA, gl.UNSIGNED_BYTE, canvas);
    canvas.width = canvas.height = 1;
  }

  let n = 0,
    sent = 0,
    runs = [],
    hole = null, // [x, y, r, how wide]: only what is inside is seen
    view = [0, 0, 1, 0, 1, 0]; // x, y, how big, turned by, and the cosine and sine of that
  const plates = new Set(),
    white = { t: kit.texture(), w: 1, h: 1 }; // for a plate of one colour
  gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA8, 1, 1, 0, gl.RGBA, gl.UNSIGNED_BYTE, new Uint8Array(4).fill(255));
  const own = {}; // a plain draw
  function add(page, u, v, uw, vh, w, h, x, y, o) {
    if (n >= most) return;
    const k = n * SIZE,
      a = numbers,
      [vx, vy, zoom, turn, cos, sin] = view,
      size = (o.size ?? 1) * zoom;
    a[k] = vx + (x * cos - y * sin) * zoom;
    a[k + 1] = vy + (x * sin + y * cos) * zoom;
    a[k + 2] = o.z ?? 0;
    a[k + 3] = (o.turn ?? 0) + turn;
    a[k + 4] = w * size * (o.flip ? -1 : 1) * (o.wide ?? 1);
    a[k + 5] = h * size * (o.tall ?? 1);
    a[k + 6] = o.tilt ?? 0;
    a[k + 7] = o.bend ?? 0;
    a[k + 8] = u;
    a[k + 9] = v;
    a[k + 10] = uw;
    a[k + 11] = vh;
    a[k + 12] = page + 0.9 * (o.solid ?? 1);
    a[k + 13] = 0.99 * (o.lit ?? 1) + Math.min(400, Math.floor((o.front ?? 0) * zoom));
    a[k + 14] = o.add ?? 0;
    a[k + 15] = o.soft ?? 0;
    const tint = o.tint;
    a[k + 16] = tint ? tint[0] : 1;
    a[k + 17] = tint ? tint[1] : 1;
    a[k + 18] = tint ? tint[2] : 1;
    a[k + 19] = o.alpha ?? 1;
    n++;
  }

  return {
    white,
    // `fine` is how many dots it gets for each px of the page
    paint(w, h, draw, how = own) {
      const scale = Math.min(how.fine ?? fine, (side - GAP * 2) / Math.max(w, h)),
        W = Math.ceil(w * scale),
        H = Math.ceil(h * scale),
        at = room(W + GAP, H + GAP);
      send(at, W, H, draw, scale);
      return {
        w,
        h,
        i: at.i,
        u: at.x / side,
        v: at.y / side,
        uw: W / side,
        vh: H / side,
        again: (other) => send(at, W, H, other, scale), // the same place, painted anew
      };
    },
    put(q, x, y, o = own) {
      const last = runs.at(-1),
        ghost = !!o.ghost;
      if (!last || last.t || last.ghost !== ghost || last.hole !== hole)
        runs.push({ t: null, ghost, hole, first: n, count: 0 });
      add(q.i, q.u, q.v, q.uw, q.vh, q.w, q.h, x, y, o);
      const run = runs.at(-1);
      run.count = n - run.first;
    },
    // `part` is the piece of it that is shown: [x, y, w, h] in shares of the whole. A target of card.js is upside down
    plate(q, x, y, w, h, o = own, [px, py, pw, ph] = [0, 0, 1, 1]) {
      const first = n;
      add(
        o.relief ? PLATE + 1 : PLATE,
        px,
        q.f ? 1 - py : py,
        pw,
        q.f ? -ph : ph,
        w,
        h,
        x + w / 2,
        y + h / 2,
        o,
      );
      if (n === first) return;
      const [cx, cy, z, turn, wide, high, tilt, bent] = numbers.subarray(first * SIZE, first * SIZE + 8),
        box = z || turn || tilt || bent ? null : [cx - wide / 2, cy - high / 2, cx + wide / 2, cy + high / 2];
      runs.push({ t: q.t ?? q, ghost: !!o.ghost, relief: o.relief, hole, first, count: 1, box, cut: o.cut });
    },
    clip(x, y, r, wide = 1) {
      hole = r ? [view[0] + x * view[2], view[1] + y * view[2], r * view[2], wide] : null;
    },
    look(x = 0, y = 0, z = 1, turn = 0) {
      view = [x, y, z, turn, Math.cos(turn), Math.sin(turn)];
    },
    // `scale` is how many dots a px gets. In pieces, because one of a whole window would hold up a weak phone
    *canvas(w, h, draw, { scale = fine, solid = true } = {}) {
      const W = Math.max(1, Math.ceil(w * scale)),
        H = Math.max(1, Math.ceil(h * scale)),
        t = kit.texture(),
        high = Math.min(H, Math.floor(PIECE / W)),
        sheet = document.createElement('canvas');
      plates.add(t);
      gl.texImage2D(
        gl.TEXTURE_2D,
        0,
        solid ? gl.RGB8 : gl.RGBA8,
        W,
        H,
        0,
        solid ? gl.RGB : gl.RGBA,
        gl.UNSIGNED_BYTE,
        null,
      );
      for (let y = 0; y < H; y += high) {
        sheet.width = W;
        sheet.height = Math.min(high, H - y);
        const c = sheet.getContext('2d', { alpha: !solid });
        c.setTransform(scale, 0, 0, scale, 0, -y);
        draw(c, y / scale, (y + sheet.height) / scale);
        gl.activeTexture(gl.TEXTURE0);
        gl.bindTexture(gl.TEXTURE_2D, t);
        gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, false);
        gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, true);
        gl.texSubImage2D(gl.TEXTURE_2D, 0, 0, y, solid ? gl.RGB : gl.RGBA, gl.UNSIGNED_BYTE, sheet);
        if (y + high < H) yield;
      }
      sheet.width = sheet.height = 1;
      return { t, w, h };
    },
    // room for new ones, when all of them have to be painted again
    empty() {
      for (const page of pages) Object.assign(page, { rows: [], y: 0 });
    },
    drop(q) {
      if (!q || !plates.delete(q.t)) return;
      kit.drop(q);
    },
    draw(W, H, { solid: only = false, eye = [W / 2, H / 2] } = {}) {
      if (!n) return;
      gl.bindVertexArray(vao);
      gl.bindBuffer(gl.ARRAY_BUFFER, buffer);
      if (n > sent) gl.bufferSubData(gl.ARRAY_BUFFER, 0, numbers, 0, n * SIZE);
      sent = n;
      const values = { pages: book, view: [W, H, ...eye], hole: NONE };
      values.whole = runs.find((r) => r.t)?.t ?? white;
      if (!only && light) Object.assign(values, light.values);
      const program = only ? solid : paint;
      kit.use(program, values);
      let shut = null;
      gl.enable(gl.BLEND);
      gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA);
      let bound = values.whole.t ?? values.whole;
      for (const run of runs) {
        if (only ? run.t && !run.ghost && !run.relief : run.ghost) continue;
        if (run.hole !== shut) gl.uniform4fv(program.where.hole.at, (shut = run.hole) ?? NONE);
        if (run.t && run.t !== bound) {
          gl.activeTexture(gl.TEXTURE0 + 1);
          gl.bindTexture(gl.TEXTURE_2D, (bound = run.t));
        }
        from(run.first);
        if (run.t) {
          const parts = run.box && pieces(run, W, H);
          if (!parts) gl.drawArraysInstanced(gl.TRIANGLE_STRIP, 0, 4, 1);
          else {
            const [, , vw, vh] = gl.getParameter(gl.VIEWPORT);
            gl.enable(gl.SCISSOR_TEST);
            for (const [x0, y0, x1, y1] of parts) {
              const [l, r] = [Math.round((x0 / W) * vw), Math.round((x1 / W) * vw)],
                [b, t] = [Math.round((1 - y1 / H) * vh), Math.round((1 - y0 / H) * vh)];
              if (r <= l || t <= b) continue;
              gl.scissor(l, b, r - l, t - b);
              gl.drawArraysInstanced(gl.TRIANGLE_STRIP, 0, 4, 1);
            }
            gl.disable(gl.SCISSOR_TEST);
          }
        } else gl.drawArraysInstanced(gl.TRIANGLE_STRIP, 4, ACROSS * 2 + 2, run.count);
      }
      gl.disable(gl.BLEND);
      gl.bindVertexArray(null);
      if (only) return; // they are drawn once more, to be seen
      n = sent = 0;
      runs = [];
    },
    get used() {
      return pages.map((p) => p.y / side);
    },
    putAway() {
      gl.deleteBuffer(buffer);
      gl.deleteBuffer(mesh);
      gl.deleteVertexArray(vao);
    },
  };
}
