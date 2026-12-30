/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// Everything that is seen but the sky, back to front in one draw: painted cut-outs, the lights themselves, and water.
// A cut-out is painted once, flat, in its own colours. How it bulges is worked out from its outline and its veins, and then
// it has a bright side and a shaded one wherever the nearest firefly happens to flash. light.js says where that is.
//
//   const S = cuts(kit, { side, pages, most });
//   const leaf = S.paint(300, 120, (c) => …, { ax: 0, ay: 0.5, fine: 1.25 });    0, 0 is its anchor: the stem, the foot.
//                                                 With `corner: true` it is the upper left corner
//   S.finish();                                 after painting: smaller copies and bulges are wanted
//   S.tend(all);                                before each picture: makes them, for one large sheet or for all
//   S.put(leaf, x, y, size, { turn, flip, bend, lean, far, lit, haze, alpha, tint, glow, z });     px of the window
//   S.spark(x, y, r, [r, g, b], how bright, { soft, far, z });
//   S.draw(W, H, values, behind);               behind(): draws the sky
//
// `bend` curls a thing along its length from the anchor on, `lean` tips an upright one over its foot. `far` is 0 before the
// eye and 1 at the horizon: a light behind a leaf shines through it, one in front of it falls on it. `haze` is how much of the
// air in between is seen instead of the thing. `glow` is what it shines by itself. The order is by `z`, the largest first.
//
// A thing with `lit` below 0 has water in it, wherever it was painted in pure blue, and tint is then [the line it mirrors at
// in px, how much it is stretched, how rough it is].
import { STARS } from './sky.js';
import { max, min } from './paintbox.js';

const ACROSS = 8, // pieces of a strip that can bend
  KINDS = 256, // paintings at most
  SIZE = 24, // numbers for each
  GAP = 6,
  LEVELS = 4,
  STRIP = 256; // lines of a sheet that are tended at a time
const SOLID = '0.9'; // as good as opaque
const PLACES = ['at', 'where', 'shape', 'part', 'kind', 'tint', 'more'];

const VERTEX = `#version 300 es
precision highp float;
in vec2 at;
in vec4 where, shape, part, kind, tint, more;
uniform vec4 view;
uniform float solid;
uniform highp sampler2D hull;
out vec2 uv, p, q;
flat out vec4 how, colour, turned;
flat out vec3 front, back;
invariant gl_Position;
void main() {
  // most paintings leave a lot of their sheet empty: only what lies between its first and its last dot is looked at
  vec2 on = at;
  float flip = more.z < 0.0 ? -1.0 : 1.0;
  if (kind.x >= 0.0) {
    vec2 ends = texelFetch(hull, ivec2(int(at.x * ACROSS.0 + 0.5), int(abs(more.z) - 0.5)), 0).xy;
    on.y = mix(ends.x, ends.y, at.y);
  }
  q = on;
  uv = part.xy + on * part.zw;
  how = kind;
  colour = tint;
  vec2 d = (on - more.xy) * shape.xy;
  if (kind.x < 0.0) {
    turned = shape;
    p = where.xy + (at * 2.0 - 1.0) * shape.x;
  } else {
    if (abs(shape.z) > 0.002) {
      float r = shape.x / shape.z, a = shape.z * (on.x - more.x);
      d = vec2(sin(a) * (r - d.y), r - cos(a) * (r - d.y));
    }
    d.x -= shape.w * d.y;
    float s = sin(where.z), c = cos(where.z);
    turned = vec4(c, s, flip, 0.0);
    d.x *= flip;
    p = where.xy + mat2(c, s, -s, c) * d;
  }
  vec3 off = where.w - vec3(0.86, 0.5, 0.14); // lights far away, half way, and near
  front = smoothstep(-0.3, -0.06, off) * exp(-3.4 * max(vec3(0.0), off));
  back = 1.0 - smoothstep(-0.24, 0.02, off);
  gl_Position = vec4((p / view.xy * 2.0 - 1.0) * vec2(1.0, -1.0), more.w, 1.0);
  // lights, and what shines or is fading, are never solid
  if (solid > 0.5 && (kind.x < 0.0 || kind.w < 0.98 || tint.a > 0.2)) gl_Position = vec4(2.0, 2.0, 2.0, 1.0);
}`
  .replace('SOLID', SOLID)
  .replace('ACROSS', ACROSS);

// which dots are solid, and nothing else
const OUTLINE = `#version 300 es
precision highp float;
precision mediump sampler2DArray;
uniform sampler2DArray pages;
in vec2 uv;
flat in vec4 how;
out vec4 o;
void main() {
  if (texture(pages, vec3(uv, how.x), how.y < 0.0 ? -0.5 : 0.0).a * how.w < ${SOLID}) discard;
  o = vec4(0.0);
}`;

const WATER = (deep) => `${STARS}
vec3 lie(sampler2D map, vec2 v) {
  vec2 e = 0.5 / vec2(textureSize(map, 0));
  float a = textureLod(map, v - e, 0.0).r, b = textureLod(map, v + vec2(e.x, -e.y), 0.0).r,
    c = textureLod(map, v + vec2(-e.x, e.y), 0.0).r, d = textureLod(map, v + e, 0.0).r;
  return vec3((a + b + c + d) * 0.25, (b + d - a - c) * 0.5, (c + d - a - b) * 0.5);
}
vec3 water(vec2 v) {
  float line = colour.x, s = max(0.0, p.y - line), rough = colour.z;
  vec3 r = lie(ripple, v);
  // far away ripples lie close together
  float near = s / view.y, k = 1.0 / (0.05 + near);
  vec2 w = vec2(p.x / view.y * k * 0.55, k * 2.4);
  float a = textureLod(noise, w * 0.6 + vec2(time * 0.012, -time * 0.05), 0.0).r + textureLod(noise, w * vec2(1.7, 2.6) - vec2(time * 0.02, time * 0.07), 0.0).g - 1.0;
  vec2 to = vec2(p.x + (a * 26.0 * rough + r.y * 240.0) * (0.3 + near * 2.4), line - s * colour.y - (a * 46.0 * rough + r.z * 300.0) * (0.25 + near * 1.6)) / view.xy;
  vec4 L = textureLod(light, clamp(to, 0.0, 1.0), 0.0), M = textureLod(mist, clamp(to, 0.0, 1.0), 0.0);
  float up = clamp(-to.y * 1.2 + line / view.y * 1.15, 0.0, 1.0);
  vec3 c = mix(low, high, up) * (0.72 + 0.4 * a);
  // the stars lie in it too, drawn out to threads
  vec2 at = vec2(p.x + a * 9.0 * rough + r.y * 90.0, (line - s) * 0.42 + a * 16.0 * rough + r.z * 160.0);
  c += vec3(0.8, 0.9, 1.0) * (stars(at, 17.0, time)${deep ? ' + 0.6 * stars(at + 5.0, 8.0, time)' : ''}) * (0.55 + 0.9 * a) * smoothstep(0.0, 0.09, near);
  float g = dot(L.rgb, vec3(1.0, 0.8, 0.45));
  g /= 1.0 + 0.62 * g;
  c += (spill * g * 0.5 + green * g * g * 0.2) * clamp(0.62 + 1.5 * a, 0.12, 1.5) + warm * (L.a * 0.5 + M.y * 0.3);
  c += (green * M.x * 0.5 + vec3(0.35, 0.5, 0.8) * 0.13) * smoothstep(0.34, 0.8, a + r.x * 2.5 + abs(r.z) * 9.0);
  return c;
}
`;

const LAKE = `
  float w = clamp((c.b - max(c.r, c.g)) * 2.4 - 0.5, 0.0, 1.0);
  vec3 land = c * (night * 0.9 + spill * dot(L.rgb, vec3(0.9)) * 1.5 + spill * M.x * 0.5 + warm * L.a);
  c = mix(land, w > 0.0 ? water(v) * still : land, w);
`;
const LEAF = (deep) => `
  c *= colour.rgb;
  vec3 f = textureLod(form, vec3(uv, how.x), 0.0).rgb;
  vec2 n = (f.xy - 0.5) * 2.0;
  n.x *= turned.z;
  n = vec2(turned.x * n.x - turned.y * n.y, turned.y * n.x + turned.x * n.y);
  vec2 to = M.zw; // where most of the light is
  float side = dot(n, to), up = -n.y;
  float F = dot(front, L.rgb), B = dot(back, L.rgb) + M.x * 0.3 * back.x;
  float wide = 0.22 * (1.0 - back.x * 0.6); // what the wet air throws back on everything around
  float grey = dot(c, vec3(0.3, 0.55, 0.15));
  vec3 body = c;
  // at night there is no colour: only starlight from above, in blue
  vec3 dark = mix(vec3(grey), c, 0.42) * night * (0.62 + 0.75 * max(0.0, up) + 0.3 * f.z);
  float lit = (F + wide * M.x) * (0.5 + 0.75 * max(0.0, side) + 0.3 * max(0.0, up)) * (1.0 - 0.45 * max(0.0, -side));
  c = dark + body * (green * lit + warm * L.a * (0.55 + 0.9 * max(0.0, side)));
  // what shines through a leaf from behind, and the bright line round whatever stands before a light
  float thin = 1.0 - f.z;
  c += body * body * spill * B * (0.35 + 1.1 * thin) * 1.5;
  c += (mix(spill, green, 0.6) * (B * 0.75 + F * 0.35) + warm * L.a * 0.5) * thin * thin * max(0.0, side + 0.25) * 0.85;
  c = mix(dark, c, how.y);
  ${deep ? 'c += (green * F + warm * L.a) * pow(max(0.0, side * 0.7 + up * 0.5), 6.0) * 0.5 * how.y;' : ''}
  c = mix(c, haze, how.z);
  c = mix(c, body, colour.a);
  // a letter in the jar is no letter of theirs: it goes out behind them
  if (colour.a > 0.2) t.a *= 1.0 - 0.94 * behind(p, 14.0);
`;

// `wet`: for things with water in them, and for nothing else. Two short programs are quicker than one long one
const PAINT = (deep, wet) => `#version 300 es
precision highp float;
precision mediump sampler2DArray;
uniform sampler2DArray pages, form;
uniform sampler2D light, mist, noise, ripple;
uniform vec4 view, words[2];
uniform vec3 night, air, green, warm, spill, high, low;
uniform float time, hush;
in vec2 uv, p, q;
flat in vec4 how, colour, turned;
flat in vec3 front, back;
out vec4 o;

// the page has words here: whatever flashes behind them does it quietly
float behind(vec2 p, float reach) {
  float m = 0.0;
  for (int i = 0; i < 2; i++) {
    vec2 d = max(words[i].xy - p, p - words[i].zw);
    m = max(m, 1.0 - smoothstep(-4.0, reach, length(max(d + 4.0, 0.0))));
  }
  return m;
}
${wet ? WATER(deep) : ''}
void main() {
  if (how.x < 0.0) {
    // a light: a white-hot heart, a green body, and a wide faint veil. Out of focus it is a disc
    vec2 d = q * 2.0 - 1.0;
    float r = dot(d, d), soft = turned.z;
    float k = max(0.0, 1.0 - r);
    vec3 c = colour.rgb * (k * k * k * 0.34 + exp(-r * 26.0) * 0.9) + vec3(1.0, 1.0, 0.86) * exp(-r * 95.0) * 1.3;
    if (soft > 0.0) c = mix(c, colour.rgb * smoothstep(1.0, 0.72, r) * (0.34 + 0.3 * r), soft);
    o = vec4(c * how.w, 0.0);
    return;
  }
  vec4 t = texture(pages, vec3(uv, how.x), how.y < 0.0 ? -0.5 : 0.0);
  // most of a leaf's sheet is empty, and nothing has to be worked out for that
  if (t.a * how.w < 0.006) discard;
  if (how.w > 0.98 && t.a * how.w >= ${SOLID}) t = vec4(t.rgb / t.a, 1.0);
  vec3 c = t.rgb / max(t.a, 0.004);
  float still = 1.0 - hush * behind(p, clamp(view.x * 0.13, 84.0, 210.0));
  ${
    wet
      ? ''
      : `// what shines by itself needs no light
  if (colour.a > 0.98) {
    c *= colour.rgb;
    float top = max(c.r, max(c.g, c.b));
    if (top > 0.86) c *= (0.86 + (1.0 - exp((0.86 - top) * 1.6)) * 0.2) / top;
    o = vec4(c, 1.0) * t.a * how.w * still * still;
    return;
  }`
  }
  vec2 v = p / view.xy;
  vec4 L = textureLod(light, v, 0.0), M = textureLod(mist, v, 0.0);
  // many lamps in one place don't add up to daylight
  L /= 1.0 + 0.5 * L;
  M.xy /= 1.0 + 0.6 * M.xy;
  L *= still;
  M.xy *= mix(1.0, still, 0.7);
  vec3 haze = air + spill * M.x * 0.6 + warm * M.y * 0.5;
  ${wet ? LAKE : LEAF(deep)}
  // too bright goes towards white and keeps its colour on the way
  float most = max(c.r, max(c.g, c.b));
  if (most > 0.86) c *= (0.86 + (1.0 - exp((0.86 - most) * 1.6)) * 0.2) / most;
  o = vec4(c, 1.0) * (t.a > 0.999 && how.w > 0.98 ? 1.0 : t.a * how.w);
}`;

// Which way a thing bulges, from its outline and from what is lighter on it, and how thick it is there
const FORM = `#version 300 es
precision highp float;
precision mediump sampler2DArray;
uniform sampler2DArray pages;
uniform float page, dot1;
uniform vec2 strip;
in vec2 v;
out vec4 o;
float high(vec2 q) {
  vec4 a = textureLod(pages, vec3(q, page), 1.0);
  return dot(a.rgb, vec3(0.35, 0.5, 0.15));
}
float full(vec2 q) { return textureLod(pages, vec3(q, page), 3.0).a; }
void main() {
  vec2 at = vec2(v.x, strip.x + v.y * strip.y);
  float e = dot1 * 1.5, w = dot1 * 7.0;
  vec2 fine = vec2(high(at - vec2(e, 0.0)) - high(at + vec2(e, 0.0)), high(at - vec2(0.0, e)) - high(at + vec2(0.0, e)));
  vec2 bulge = vec2(full(at - vec2(w, 0.0)) - full(at + vec2(w, 0.0)), full(at - vec2(0.0, w)) - full(at + vec2(0.0, w)));
  vec2 n = -(fine * 2.6 + bulge * 1.05);
  n /= max(1.0, length(n));
  float thick = 0.25 * (full(at - vec2(w)) + full(at + vec2(w)) + full(at + vec2(w, -w)) + full(at + vec2(-w, w)));
  o = vec4(n * 0.5 + 0.5, smoothstep(0.35, 1.0, thick), 1.0);
}`;

export function cuts(kit, { side = 1024, pages: many = 4, most = 900, fine = 1, deep = false } = {}) {
  const { gl } = kit,
    leaf = kit.program(PAINT(deep, false), VERTEX, PLACES),
    lake = kit.program(PAINT(deep, true), VERTEX, PLACES),
    outline = kit.program(OUTLINE, VERTEX, PLACES),
    form = kit.program(FORM);
  const numbers = new Float32Array(most * SIZE),
    sorted = new Float32Array(most * SIZE),
    turnedRound = new Float32Array(most * SIZE), // the same, the nearest first
    order = new Uint16Array(most),
    deepness = new Float32Array(most);
  const strip = gl.createBuffer(),
    buffer = gl.createBuffer(),
    vaos = [gl.createVertexArray(), gl.createVertexArray()];
  const corners = [];
  for (let i = 0; i <= ACROSS; i++) corners.push(i / ACROSS, 0, i / ACROSS, 1);
  gl.bindBuffer(gl.ARRAY_BUFFER, strip);
  gl.bufferData(gl.ARRAY_BUFFER, new Float32Array(corners), gl.STATIC_DRAW);
  gl.bindBuffer(gl.ARRAY_BUFFER, buffer);
  gl.bufferData(gl.ARRAY_BUFFER, numbers.byteLength * 2, gl.DYNAMIC_DRAW);
  // the next draw starts with this one
  const begin = (which) => {
    for (let i = 1; i < PLACES.length; i++)
      gl.vertexAttribPointer(i, 4, gl.FLOAT, false, SIZE * 4, (which * SIZE + (i - 1) * 4) * 4);
  };
  vaos.forEach((vao, half) => {
    gl.bindVertexArray(vao);
    gl.bindBuffer(gl.ARRAY_BUFFER, strip);
    gl.enableVertexAttribArray(0);
    gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0);
    gl.bindBuffer(gl.ARRAY_BUFFER, buffer);
    for (let i = 1; i < PLACES.length; i++) {
      gl.enableVertexAttribArray(i);
      gl.vertexAttribDivisor(i, 1);
    }
    begin(half * most);
  });
  gl.bindVertexArray(null);

  /* ---- the large pictures that everything is painted on, filled from the top in rows ---- */
  const book = kit.texture(false, gl.LINEAR, gl.TEXTURE_2D_ARRAY);
  gl.texParameteri(
    gl.TEXTURE_2D_ARRAY,
    gl.TEXTURE_MIN_FILTER,
    deep ? gl.LINEAR_MIPMAP_LINEAR : gl.LINEAR_MIPMAP_NEAREST,
  );
  gl.texStorage3D(gl.TEXTURE_2D_ARRAY, LEVELS, gl.RGBA8, side, side, many);
  const bulges = kit.texture(false, gl.LINEAR, gl.TEXTURE_2D_ARRAY),
    half = side / 2,
    frame = gl.createFramebuffer(),
    from = gl.createFramebuffer();
  gl.texStorage3D(gl.TEXTURE_2D_ARRAY, 1, gl.RGBA8, half, half, many);
  const sheets = Array.from({ length: many }, (_, i) => ({
    i,
    rows: [],
    y: 0,
    top: side,
    low: 0,
    due: false,
  }));
  // what is new on a sheet lies between these two lines
  const fresh = (page, y, h) => {
    page.top = min(page.top, y);
    page.low = max(page.low, y + h);
  };
  function room(w, h, loose = 1.4) {
    for (const page of sheets) {
      let row = page.rows.find((r) => r.h >= h && r.h <= h * loose && r.x + w <= side);
      if (!row) {
        if (page.y + h > side) continue;
        page.rows.push((row = { x: 0, y: page.y, h }));
        page.y += h;
      }
      const at = { i: page.i, x: row.x, y: row.y };
      row.x += w;
      fresh(page, at.y, h);
      return at;
    }
    return loose < 99 ? room(w, h, 99) : null;
  }
  // drawn by hand: the browser would make the smaller copies of all of them again. One strip at a time
  function one(tall) {
    const page = sheets.find((p) => p.due);
    if (!page) return false;
    const y = page.top & ~(STRIP - 1),
      h = min(tall, side - y);
    page.top = y + h;
    if (page.top >= page.low) Object.assign(page, { top: side, low: 0, due: false });
    gl.disable(gl.BLEND);
    gl.bindFramebuffer(gl.READ_FRAMEBUFFER, from);
    gl.bindFramebuffer(gl.DRAW_FRAMEBUFFER, frame);
    for (let l = 1; l < LEVELS; l++) {
      gl.framebufferTextureLayer(gl.READ_FRAMEBUFFER, gl.COLOR_ATTACHMENT0, book, l - 1, page.i);
      gl.framebufferTextureLayer(gl.DRAW_FRAMEBUFFER, gl.COLOR_ATTACHMENT0, book, l, page.i);
      // a little further down than the strip: the bulges look a few dots around them
      const [a, b, c] = [side, y, min(side, y + h + 64)].map((v) => v >> (l - 1));
      gl.blitFramebuffer(0, b, a, c, 0, b >> 1, a >> 1, c >> 1, gl.COLOR_BUFFER_BIT, gl.LINEAR);
    }
    gl.bindFramebuffer(gl.FRAMEBUFFER, frame);
    gl.viewport(0, y / 2, half, h / 2);
    gl.framebufferTextureLayer(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, bulges, 0, page.i);
    kit.use(form, { pages: book, page: page.i, dot1: 1 / side, strip: [y / side, h / side] });
    kit.fill();
    gl.bindFramebuffer(gl.FRAMEBUFFER, null);
    return true;
  }
  const canvas = document.createElement('canvas'),
    spare = [];

  /* ---- where each painting begins and ends, from left to right ---- */
  const ends = new Uint8Array((ACROSS + 1) * KINDS * 4).fill(255),
    hull = kit.texture(false, gl.NEAREST);
  gl.texStorage2D(gl.TEXTURE_2D, 1, gl.RGBA8, ACROSS + 1, KINDS);
  let kinds = 0,
    told = false;
  function edges(id, c, W, H) {
    const above = new Array(ACROSS).fill(c ? H : 0),
      below = new Array(ACROSS).fill(c ? 0 : H);
    if (c) {
      // every other dot will do, row by row from both ends until there is something
      const dots = new Uint32Array(c.getImageData(0, 0, W, H).data.buffer);
      for (let i = 0; i < ACROSS; i++) {
        const a = (((i * W) / ACROSS) | 0) + (i & 1),
          b = ((i + 1) * W) / ACROSS;
        const empty = (y) => {
          for (let x = a, k = y * W; x < b; x += 2) if (dots[k + x] > 0x03000000) return false;
          return true;
        };
        let y = 0;
        while (y < H && empty(y)) y += 2;
        above[i] = y;
        y = H - 1;
        while (y > above[i] && empty(y)) y -= 2;
        below[i] = y;
      }
    }
    for (let i = 0; i <= ACROSS; i++) {
      const a = min(above[max(0, i - 1)], above[min(ACROSS - 1, i)]) - 5,
        b = max(below[max(0, i - 1)], below[min(ACROSS - 1, i)]) + 6,
        k = (id * (ACROSS + 1) + i) * 4;
      ends[k] = max(0, Math.floor((a / H) * 255));
      ends[k + 1] = max(ends[k], min(255, Math.ceil((b / H) * 255)));
    }
    told = false;
  }
  function tell() {
    told = true;
    gl.activeTexture(gl.TEXTURE0);
    gl.bindTexture(gl.TEXTURE_2D, hull);
    gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, false);
    gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, false);
    gl.texSubImage2D(gl.TEXTURE_2D, 0, 0, 0, ACROSS + 1, KINDS, gl.RGBA, gl.UNSIGNED_BYTE, ends);
  }

  let n = 0;
  const plain = {};
  function next(z) {
    deepness[n] = z;
    order[n] = n;
    return n++ * SIZE;
  }
  return {
    fine,
    paint(w, h, draw, { ax = 0.5, ay = 0.5, fine: how = fine, corner = false } = {}) {
      let scale = Math.min(how, (side - GAP * 2) / Math.max(w, h)) / 0.8,
        at = null,
        W,
        H;
      // when it gets crowded, a little coarser
      while (!at) {
        scale *= 0.8;
        W = Math.ceil(w * scale);
        H = Math.ceil(h * scale);
        at = room(W + GAP, H + GAP);
      }
      canvas.width = W;
      canvas.height = H;
      const c = canvas.getContext('2d', { willReadFrequently: true });
      c.lineCap = c.lineJoin = 'round';
      c.setTransform(scale, 0, 0, scale, corner ? 0 : W * ax, corner ? 0 : H * ay);
      draw(c);
      const id = kinds++ % KINDS;
      edges(id, c, W, H);
      gl.activeTexture(gl.TEXTURE0);
      gl.bindTexture(gl.TEXTURE_2D_ARRAY, book);
      gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, false);
      gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, true);
      gl.texSubImage3D(gl.TEXTURE_2D_ARRAY, 0, at.x, at.y, at.i, W, H, 1, gl.RGBA, gl.UNSIGNED_BYTE, canvas);
      canvas.width = canvas.height = 1;
      return { id, w, h, ax, ay, i: at.i, u: at.x / side, v: at.y / side, uw: W / side, vh: H / side };
    },
    // the same piece with something else on it. `quick`: a small one for every picture, without its bulges
    redo(s, draw, quick = false) {
      const W = Math.round(s.uw * side),
        H = Math.round(s.vh * side),
        k = W / s.w;
      if (!spare.length || spare[0].canvas.width !== W || spare[0].canvas.height !== H) {
        const c = document.createElement('canvas');
        Object.assign(c, { width: W, height: H });
        spare[0] = c.getContext('2d', { willReadFrequently: true });
      }
      const c = spare[0];
      c.setTransform(1, 0, 0, 1, 0, 0);
      c.clearRect(0, 0, W, H);
      c.lineCap = c.lineJoin = 'round';
      c.setTransform(k, 0, 0, k, W * s.ax, H * s.ay);
      draw(c);
      gl.activeTexture(gl.TEXTURE0);
      gl.bindTexture(gl.TEXTURE_2D_ARRAY, book);
      gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, false);
      gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, true);
      gl.texSubImage3D(
        gl.TEXTURE_2D_ARRAY,
        0,
        Math.round(s.u * side),
        Math.round(s.v * side),
        s.i,
        W,
        H,
        1,
        gl.RGBA,
        gl.UNSIGNED_BYTE,
        c.canvas,
      );
      if (!quick) fresh(sheets[s.i], Math.round(s.v * side), H);
      if (!s.anew) edges(s.id);
      s.anew = true;
    },
    finish() {
      for (const page of sheets) page.due = page.low > page.top;
    },
    // before each picture: a strip of one of the large ones, or all of them when there is no time to wait. Gives back
    // whether there was anything to do
    tend(all) {
      const any = one(all ? side : STRIP);
      while (all && one(side));
      return any;
    },
    put(s, x, y, size = 1, o = plain) {
      if (n >= most || !s) return;
      const k = next(o.z ?? 0),
        a = numbers,
        tint = o.tint;
      a[k] = x;
      a[k + 1] = y;
      a[k + 2] = o.turn ?? 0;
      a[k + 3] = o.far ?? 0.5;
      a[k + 4] = s.w * size;
      a[k + 5] = s.h * size * (o.tall ?? 1);
      a[k + 6] = o.bend ?? 0;
      a[k + 7] = o.lean ?? 0;
      a[k + 8] = s.u;
      a[k + 9] = s.v;
      a[k + 10] = s.uw;
      a[k + 11] = s.vh;
      a[k + 12] = s.i;
      a[k + 13] = o.lit ?? 1;
      a[k + 14] = o.haze ?? 0;
      a[k + 15] = o.alpha ?? 1;
      a[k + 16] = tint ? tint[0] : 1;
      a[k + 17] = tint ? tint[1] : 1;
      a[k + 18] = tint ? tint[2] : 1;
      a[k + 19] = o.glow ?? 0;
      a[k + 20] = s.ax;
      a[k + 21] = s.ay;
      a[k + 22] = (o.flip ? -1 : 1) * (s.id + 1);
    },
    spark(x, y, r, colour, bright, o = plain) {
      if (n >= most || bright < 0.004) return;
      const k = next(o.z ?? 0),
        a = numbers;
      a[k] = x;
      a[k + 1] = y;
      a[k + 3] = o.far ?? 0.5;
      a[k + 4] = a[k + 5] = r;
      a[k + 6] = o.soft ?? 0;
      a[k + 7] = 0;
      a[k + 12] = -1;
      a[k + 13] = 0;
      a[k + 14] = 0;
      a[k + 15] = bright;
      a[k + 16] = colour[0];
      a[k + 17] = colour[1];
      a[k + 18] = colour[2];
      a[k + 19] = 0;
    },
    // First only how near the solid things are, so that nobody works out the colours of what is covered anyway. `behind` draws
    // what is seen where nothing is; then come all the cut-outs, the farthest first
    draw(W, H, values, behind) {
      if (!told) tell();
      const list = order.subarray(0, n).sort((a, b) => deepness[b] - deepness[a] || a - b);
      for (let i = 0; i < n; i++) {
        const from = list[i] * SIZE,
          a = i * SIZE,
          b = (n - 1 - i) * SIZE;
        for (let j = 0; j < 23; j++) sorted[a + j] = turnedRound[b + j] = numbers[from + j];
        sorted[a + 23] = turnedRound[b + 23] = 1 - (2 * (i + 1)) / (n + 1);
      }
      gl.bindBuffer(gl.ARRAY_BUFFER, buffer);
      gl.bufferSubData(gl.ARRAY_BUFFER, 0, sorted, 0, n * SIZE);
      gl.bufferSubData(gl.ARRAY_BUFFER, numbers.byteLength, turnedRound, 0, n * SIZE);
      const all = { pages: book, hull, view: [W, H, 0, 0], ...values, form: bulges };
      gl.enable(gl.DEPTH_TEST);
      gl.depthMask(true);
      gl.depthFunc(gl.LESS);
      gl.clear(gl.DEPTH_BUFFER_BIT);
      gl.disable(gl.BLEND);
      gl.colorMask(false, false, false, false);
      kit.use(outline, { ...all, solid: 1 });
      gl.bindVertexArray(vaos[1]);
      gl.drawArraysInstanced(gl.TRIANGLE_STRIP, 0, ACROSS * 2 + 2, n);
      gl.colorMask(true, true, true, false);
      gl.depthMask(false);
      gl.depthFunc(gl.LEQUAL);
      gl.depthRange(1, 1);
      behind();
      gl.depthRange(0, 1);
      kit.use(leaf, { ...all, solid: 0 });
      // the other one has something else at that place, and both should be ready at once
      gl.activeTexture(gl.TEXTURE7);
      gl.bindTexture(gl.TEXTURE_2D_ARRAY, bulges);
      gl.uniform1i(leaf.where.form.at, 7);
      kit.use(lake, { ...all, solid: 0 });
      gl.enable(gl.BLEND);
      gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA);
      gl.bindVertexArray(vaos[0]);
      // as many in one go as there are between two sheets of water. Lights go with either
      let from = 0,
        wet = null;
      const go = (to) => {
        if (to === from) return;
        gl.useProgram((wet ? lake : leaf).p);
        begin(from);
        gl.drawArraysInstanced(gl.TRIANGLE_STRIP, 0, ACROSS * 2 + 2, to - from);
        from = to;
      };
      for (let i = 0; i < n; i++) {
        const k = i * SIZE;
        if (sorted[k + 12] < 0) continue;
        const now = sorted[k + 13] < 0;
        if (now !== wet) {
          if (wet !== null) go(i);
          wet = now;
        }
      }
      go(n);
      gl.colorMask(true, true, true, true);
      gl.disable(gl.BLEND);
      gl.disable(gl.DEPTH_TEST);
      gl.bindVertexArray(null);
      n = 0;
    },
    empty() {
      for (const page of sheets) Object.assign(page, { rows: [], y: 0, top: side, low: 0, due: false });
      kinds = 0;
    },
    get used() {
      return [sheets.map((p) => +(p.y / side).toFixed(2)), n];
    },
    putAway() {
      gl.deleteFramebuffer(frame);
      gl.deleteFramebuffer(from);
      gl.deleteBuffer(strip);
      gl.deleteBuffer(buffer);
      for (const v of vaos) gl.deleteVertexArray(v);
    },
  };
}
