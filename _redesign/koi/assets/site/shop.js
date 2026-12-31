/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// Everything solid goes to the card from here. Things are put on a list, the sun looks at them once, and then we do.
//
//   const shop = workshop(kit, full);
//   const thing = shop.make(gather);             corners to the card, once. shop.make(gather, thing) puts other ones in
//   const thing = yield* shop.build(gather);     the same with breaks
//   shop.put(thing, place, { left, glow, dim })  each picture. `left` how much of it is there, `dim` false: it throws no shadow
//   shop.crowd(thing, rows, n)                   the same thing in n places: 16 numbers each
//   shop.dim(sun, at, wide, more)                the sun's picture. more(program) draws what is no solid thing
//   shop.solid(values)                           all that was put
//   shop.start()                                 an empty list again
import { HEAD, RIVER, WATER, LIT, FINISH, PLACE, cut } from './glsl.js';
import { BYTES, at as placeAt } from './solids.js';
import { hypot } from './paintbox.js';

export const PLACES = ['at', 'face', 'dye', 'made', 'plank', 'grew', 'own0', 'own1', 'own2', 'own3'];
const HERE = placeAt(0, 0, 0);
const VERTEX = `${HEAD}
in vec3 at, face, plank, grew;
in vec4 dye, made;
in vec4 own0, own1, own2, own3; // three rows of its place, then: how much of it is left, how much it shines, sway, its own number
${RIVER}
out vec3 p, n, wood, fibre;
out vec4 colour, stuffed;
flat out vec4 mine;
${PLACE}
void main() {
  vec4 q = vec4(at, 1.0);
  p = vec3(dot(own0, q), dot(own1, q), dot(own2, q));
  n = vec3(dot(own0.xyz, face), dot(own1.xyz, face), dot(own2.xyz, face));
  fibre = vec3(dot(own0.xyz, grew), dot(own1.xyz, grew), dot(own2.xyz, grew));
  p = swims(p);
  wood = plank;
  colour = dye;
  stuffed = made;
  mine = own3;
  gl_Position = seen(p);
}`;
const FRAGMENT = `${HEAD}
in vec3 p, n, wood, fibre;
in vec4 colour, stuffed;
flat in vec4 mine;
out vec4 o;
uniform sampler2D sheet;
${RIVER}
${WATER}
${LIT}
${FINISH}
void main() {
  int kind = int(stuffed.w * 255.0 + 0.5);
  vec3 c = colour.rgb * colour.rgb;
  float gloss = stuffed.x, alpha = mine.x;
  if (kind == 2) { o = give(c * (1.6 + mine.y * 3.0), alpha); return; }
  vec3 v = eye - p;
  float far = length(v);
  v /= far;
  vec3 N = normalize(n), F = normalize(fibre);
  if (!gl_FrontFacing) N = -N;
  float damp = 0.0;
  if (kind == 0) {
    // rock: its colour runs through it, moss where rain stays
    vec3 w = abs(N);
    vec2 a = w.y > max(w.x, w.z) ? wood.xz : w.x > w.z ? wood.zy : wood.xy;
    vec4 r = texture(stuff, a * 0.17), f = texture(stuff, a * 0.61 + 0.3);
    c *= 0.45 + 0.75 * r.a + 0.5 * (f.b - 0.5);
    c = mix(c, c * vec3(1.35, 1.2, 0.95), smoothstep(0.55, 0.8, r.b));
    N = normalize(N + (vec3(r.b, r.a, f.a) - 0.5) * 0.42);
    damp = smoothstep(0.42, 0.06, p.y + (f.b - 0.5) * 0.25);
    float moss = smoothstep(0.35, 0.85, N.y + (r.b - 0.5) * 0.8) * smoothstep(0.35, 0.9, p.y + (f.b - 0.5) * 0.9) * stuffed.z * 2.0;
    vec4 fuzz = texture(stuff, p.xz * 1.1);
    c = mix(c, vec3(0.06, 0.125, 0.022) * (0.4 + 1.6 * fuzz.b), min(0.95, moss));
    gloss = mix(0.15, 0.85, damp) * (1.0 - moss) * min(1.0, stuffed.x * 20.0); // slate that was made without any stays dull
    c *= 1.0 - 0.45 * damp;
  } else if (kind == 1) {
    // wood: long years, seen from the side
    float g = stuffed.y * 2.0;
    vec4 r = texture(stuff, vec2(wood.x * 0.9 + wood.z * 0.9, wood.y * 0.045)), f = texture(stuff, vec2(wood.x + wood.z, wood.y * 0.06) * 0.29);
    float line = 0.5 + 0.5 * sin((wood.x + 0.6 * wood.z) * 17.0 + f.b * 26.0);
    c *= 1.0 - g * (0.34 * line * line + 0.5 * (0.6 - r.b));
    N = normalize(N + cross(F, N) * (r.b - 0.5) * 0.22 * g);
    damp = smoothstep(0.26, 0.04, p.y);
    c *= 1.0 - 0.4 * damp;
    gloss = max(gloss, damp * 0.8);
  } else if (kind == 5) {
    vec4 t = texture(sheet, wood.xy);
    c *= t.rgb * t.rgb;
    alpha *= t.a;
    if (alpha < 0.02) discard;
  }
  float sun = shade(p + N * 0.05), thin = kind == 3 ? 1.0 : kind == 4 ? 0.35 : 0.0;
  vec3 c2;
  if (kind == 7) {
    vec3 h = normalize(v + sunDir);
    c2 = c * (sky(reflect(-v, N), p.xz) * 1.3 + sunCol * sun * (0.25 * max(0.0, dot(N, sunDir)) + pow(max(0.0, dot(N, h)), 80.0) * 2.0) + horizon * 0.12) * (0.4 + 0.6 * colour.a);
  } else c2 = lit(c, p, N, v, sun, gloss, thin, colour.a);
  c2 += c * mine.y;
  c2 = wet(c2, p, v, sun);
  o = give(haze(c2, p), alpha);
}`;
// what the sun sees: only how far away things are
const DIM_VERTEX = `${HEAD}
in vec3 at;
in vec4 own0, own1, own2, own3;
uniform vec3 dim[3], dimAt;
void main() {
  vec4 q = vec4(at, 1.0);
  vec3 p = vec3(dot(own0, q), dot(own1, q), dot(own2, q));
  gl_Position = vec4((vec3(dot(dim[0], p), dot(dim[1], p), dot(dim[2], p)) + dimAt) * 2.0 - 1.0, 1.0);
}`;
export const DIM = `${HEAD}
out vec4 o;
void main() { o = vec4(1.0); }`;

export function workshop(kit, full) {
  const { gl } = kit,
    side = full ? 2048 : 768;
  const solid = kit.program(cut(FRAGMENT, kit.hdr), VERTEX, PLACES),
    dim = kit.program(DIM, DIM_VERTEX, PLACES);
  const dark = kit.texture(false, gl.LINEAR);
  gl.texImage2D(gl.TEXTURE_2D, 0, gl.DEPTH_COMPONENT24, side, side, 0, gl.DEPTH_COMPONENT, gl.UNSIGNED_INT, null); // prettier-ignore
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_COMPARE_MODE, gl.COMPARE_REF_TO_TEXTURE);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_COMPARE_FUNC, gl.LEQUAL);
  // while the sun's picture is being painted nobody can look at it. Programs that would like to get this one instead
  const none = kit.texture(false, gl.LINEAR);
  gl.texImage2D(gl.TEXTURE_2D, 0, gl.DEPTH_COMPONENT24, 1, 1, 0, gl.DEPTH_COMPONENT, gl.UNSIGNED_INT, null);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_COMPARE_MODE, gl.COMPARE_REF_TO_TEXTURE);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_COMPARE_FUNC, gl.LEQUAL);
  let painting = false;
  const room = gl.createFramebuffer();
  gl.bindFramebuffer(gl.FRAMEBUFFER, room);
  gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.DEPTH_ATTACHMENT, gl.TEXTURE_2D, dark, 0);
  gl.drawBuffers([gl.NONE]);
  gl.bindFramebuffer(gl.FRAMEBUFFER, null);
  // painted things: letters, faces, signs
  const sheet = kit.texture(false, gl.LINEAR),
    wide = 1024;
  gl.texStorage2D(gl.TEXTURE_2D, 11, gl.RGBA8, wide, wide);

  let list = [];
  const rows = { dim: [], dimAt: [0, 0, 0] };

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
    gl.bufferData(gl.ARRAY_BUFFER, data, gl.STATIC_DRAW);
    points();
    gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, t.faces);
    gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, index, gl.STATIC_DRAW);
    gl.bindVertexArray(null);
    t.kind = index instanceof Uint32Array ? gl.UNSIGNED_INT : gl.UNSIGNED_SHORT;
    t.n = n;
    return t;
  }
  function* build(gathered, old) {
    const bytes = yield* gathered.work();
    yield;
    return make(bytes, old);
  }
  // The place of a thing goes with its corners: one for all of them, or a list, one for each of many
  function crowd(thing, key) {
    thing.many ??= {};
    if (thing.many[key]) return thing.many[key];
    const m = (thing.many[key] = { all: gl.createVertexArray(), places: gl.createBuffer() });
    gl.bindVertexArray(m.all);
    gl.bindBuffer(gl.ARRAY_BUFFER, thing.corners);
    points();
    gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, thing.faces);
    gl.bindBuffer(gl.ARRAY_BUFFER, m.places);
    for (let i = 0; i < 4; i++) {
      gl.enableVertexAttribArray(6 + i);
      gl.vertexAttribPointer(6 + i, 4, gl.FLOAT, false, 64, i * 16);
      gl.vertexAttribDivisor(6 + i, 1);
    }
    gl.bindVertexArray(null);
    return m;
  }
  function draw({ thing, own, n, many }) {
    if (n) {
      gl.bindVertexArray(many.all);
      gl.drawElementsInstanced(gl.TRIANGLES, thing.n, thing.kind, 0, n);
      return;
    }
    for (let i = 0; i < 4; i++) gl.vertexAttrib4fv(6 + i, own.subarray(i * 4, i * 4 + 4));
    gl.bindVertexArray(thing.all);
    gl.drawElements(gl.TRIANGLES, thing.n, thing.kind, 0);
  }
  return {
    make,
    build,
    wide,
    rows,
    put(thing, place = HERE, { left = 1, glow = 0, dim = true, seed = 0 } = {}) {
      if (!thing?.n || left < 0.004) return;
      const own = new Float32Array(16);
      own.set(place);
      own.set([left, glow, 0, seed], 12);
      list.push({ thing, own, dim: dim && left > 0.5, clear: left < 1 });
    },
    // `same`: these places were already sent under this name
    crowd(thing, places, n, { dim = true, key = 'one', same = false } = {}) {
      if (!n) return;
      const many = crowd(thing, key);
      if (!same) {
        gl.bindBuffer(gl.ARRAY_BUFFER, many.places);
        gl.bufferData(gl.ARRAY_BUFFER, places.subarray(0, n * 16), gl.DYNAMIC_DRAW);
      }
      list.push({ thing, n, dim, clear: false, many });
    },
    start() {
      list = [];
    },
    // `at` is the middle of what the sun looks at, `wide` how much of it, in units
    dim(sun, at, wideAs, more) {
      const x = unit([sun[2], 0, -sun[0]]),
        y = [sun[1] * x[2] - sun[2] * x[1], sun[2] * x[0] - sun[0] * x[2], sun[0] * x[1] - sun[1] * x[0]],
        k = 1 / wideAs,
        d = -1 / (wideAs * 2.2),
        dot = (a, by) => a[0] * at[0] * by + a[1] * at[1] * by + a[2] * at[2] * by;
      // whole dots, or the edges of shadows crawl while the page moves
      const dots = (v) => Math.round(v * side) / side;
      rows.dim = [...x.map((v) => v * k), ...y.map((v) => v * k), ...sun.map((v) => v * d)];
      rows.dimAt = [0.5 + dots(-dot(x, k)), 0.5 + dots(-dot(y, k)), 0.5 - dot(sun, d)];
      gl.bindFramebuffer(gl.FRAMEBUFFER, room);
      gl.viewport(0, 0, side, side);
      gl.enable(gl.DEPTH_TEST);
      gl.depthMask(true);
      gl.clear(gl.DEPTH_BUFFER_BIT);
      gl.enable(gl.POLYGON_OFFSET_FILL);
      gl.polygonOffset(1.8, 4);
      kit.use(dim, rows);
      for (const q of list) if (q.dim) draw(q);
      painting = true;
      more?.();
      painting = false;
      gl.disable(gl.POLYGON_OFFSET_FILL);
      gl.bindVertexArray(null);
    },
    // the sun's picture, for any program that asks it. card.js doesn't know this kind of picture
    shadow({ where }) {
      if (!where.dark) return;
      gl.activeTexture(gl.TEXTURE9);
      gl.bindTexture(gl.TEXTURE_2D, painting ? none : dark);
      gl.uniform1i(where.dark.at, 9);
    },
    solid(values) {
      kit.use(solid, { ...values, sheet });
      this.shadow(solid);
      gl.enable(gl.DEPTH_TEST);
      gl.enable(gl.BLEND);
      gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA);
      gl.depthMask(true);
      for (const q of [...list.filter((q) => !q.clear), ...list.filter((q) => q.clear)]) draw(q);
      gl.bindVertexArray(null);
    },
    // a painted piece for the sheet of pictures, at x, y in its dots
    picture(canvas, x, y) {
      gl.activeTexture(gl.TEXTURE0);
      gl.bindTexture(gl.TEXTURE_2D, sheet);
      gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, false);
      gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, false);
      gl.texSubImage2D(gl.TEXTURE_2D, 0, x, y, canvas.width, canvas.height, gl.RGBA, gl.UNSIGNED_BYTE, canvas); // prettier-ignore
    },
    pictures() {
      gl.activeTexture(gl.TEXTURE0);
      gl.bindTexture(gl.TEXTURE_2D, sheet);
      gl.generateMipmap(gl.TEXTURE_2D);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR);
    },
  };
}
const unit = (v) => {
  const n = hypot(...v) || 1;
  return v.map((q) => q / n);
};
