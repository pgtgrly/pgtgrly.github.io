/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// The same walk for a machine that can't build the city: pictures of it, taken by the city's own code at every place on the way,
// once with the star asleep and once awake (_src/prints.mjs). Each knows how far away everything in it is, so it is hung up as a
// relief in the very place it shows. You can walk into it, the light of the star runs across it from house to house, and the
// water moves. A frame is two such reliefs, some dust, and Fetch.
import { kindle, leave } from './kindle.js';
import { pace } from './pace.js';
import { mix, smooth } from './kit/shape.js';
import { STAR } from './place.js';
import { whileVisible } from './visible.js';
import { FETCH } from './fetch.js';

const root = document.documentElement,
  $$ = (s) => document.querySelectorAll(s),
  { abs, cos, exp, floor, hypot, max, min, sin } = Math,
  still = root.dataset.level === 'still',
  canvas = document.querySelector('canvas.world'),
  HERE = '/assets/site/prints/';
const query = new URLSearchParams(location.search);
let pin = query.has('u') ? +query.get('u') || 0 : null; // held still at one place, for the checks
const SPARE = 1.14, // how much more than the window a picture shows, in height
  MOST = 1.6, // dots to a pixel
  DOTS = 8e5, // and to a frame
  KNOT = 7, // numbers
  TURN = 0.3; // how far into its stretch of the page a place is reached: as in kit/world.js

/* ---- the light ---- */
const VERTEX = `
attribute vec3 at; attribute vec2 uv; attribute float far, water;
uniform mat4 view; uniform vec4 lens; uniform vec2 zoom;
uniform vec4 star; // awake, how far its light has come, how much it stirs, the flash
varying vec3 W; varying vec2 P; varying float D, B, On, Crest;
void main() {
  W = at; P = uv; D = far; B = water;
  // worked out at the knots, so that between a near edge and the far sky nothing stays dark for longer than both
  float d = length(at.xz), e = d - star.y;
  On = star.x * (d + abs(at.y) > 900. ? 1. : smoothstep(star.y + 14., star.y - 6., d));
  Crest = star.x * step(star.y, 850.) * step(d, 850.) * exp(-e * e * .011);
  vec4 v = view * vec4(at, 1.);
  gl_Position = vec4((v.x * lens.x + v.z * lens.z) * zoom.x, (v.y * lens.y + v.z * lens.w) * zoom.y, -v.z - .8, -v.z);
}`;
// `out`: how much of the picture has gone already, what is near first
const FRAGMENT = `
precision highp float;
varying vec3 W; varying vec2 P; varying float D, B, On, Crest;
uniform sampler2D dim, lit, fire;
uniform vec4 star;
uniform float t, gate, gone, calm;
void main() {
  vec2 p = P;
  float wet = B * calm;
  p += wet * vec2(sin(W.z * 1.3 + W.x * .5 + t * 1.5) + .6 * sin(W.z * 3.1 - t * 2.1), .7 * sin(W.x * .9 + W.z * .7 - t * 1.2)) * .0016;
  vec3 a = texture2D(dim, p).rgb, b = texture2D(lit, p).rgb;
  if (gate > 0.) {
    vec3 f = texture2D(fire, p).rgb * (.86 + .14 * sin(t * 1.1) * sin(t * .37 + 1.)) * gate;
    a = 1. - (1. - a) * (1. - f);
  }
  vec3 c = mix(a, b, On);
  c += Crest * vec3(1., .56, .24) * (.12 + 1.1 * max(a, b));
  // the star breathes, and so does whatever is lit by a flame
  float heart = smoothstep(15., 6., length(W - vec3(0., ${STAR[1].toFixed(1)}, 0.)));
  c *= 1. + heart * (.13 * sin(t * 1.1) * sin(t * .37 + 1.) * (1. - star.x) + .9 * star.z * (1. - star.x));
  c *= 1. + .07 * calm * smoothstep(.16, .5, c.r - c.b) * sin(t * 1.7 + W.y * 2.3 + W.x);
  c += c * star.z * (1. - star.x) * vec3(.5, .2, .05) + star.w * vec3(1., .82, .58) * (.25 + c);
  gl_FragColor = vec4(c, 1. - smoothstep(D * .62, D * .62 + .38, gone));
}`;
const CARD_VERTEX = `
attribute vec2 at;
uniform vec4 where, from; varying vec2 P, Q;
void main() { P = from.xy + at * from.zw; Q = at * 2. - 1.; gl_Position = vec4(where.xy + at * where.zw, 0., 1.); }`;
const CARD = `
precision mediump float;
varying vec2 P, Q; uniform sampler2D sheet; uniform vec4 tint; uniform float glow;
void main() {
  if (glow > 0.) { float r = max(0., 1. - length(Q)); gl_FragColor = vec4(tint.rgb * r * r, tint.a * r * min(1., r * 1.8)); }
  else { vec4 c = texture2D(sheet, P); gl_FragColor = vec4(c.rgb * tint.rgb, c.a) * tint.a; }
}`;
// Dust in the light. Each grain has a room of its own that comes round again, however far you walk.
const DUST_VERTEX = `
attribute vec4 seed; uniform vec3 walk; uniform vec2 zoom; uniform float t, dots; varying float A;
void main() {
  vec3 p = fract(seed.xyz + vec3(walk.x + t * .008 * (seed.w - .3), walk.y - t * .006, walk.z)) ;
  float z = 2.5 + p.z * 17.;
  A = smoothstep(0., .14, p.z) * smoothstep(1., .7, p.z) * (.5 + .5 * sin(t * (.6 + seed.w) + seed.x * 40.)) * smoothstep(0., .1, p.y) * smoothstep(1., .9, p.y);
  gl_Position = vec4((p.xy * 2. - 1.) * 1.05, 0., 1.);
  gl_PointSize = clamp(dots * (.012 + .03 * seed.w * seed.w) / z, 1.5, 26.);
}`;
const DUST = `
precision mediump float; uniform vec3 warm; varying float A;
void main() { float r = max(0., 1. - length(gl_PointCoord * 2. - 1.)); gl_FragColor = vec4(warm * r * r * A, 0.); }`;

/* ---- matrices, by columns ---- */
// the way from the city to the eye, for an eye that stands at `m` and is moved and turned a little
function sight(m, move, yaw, pitch) {
  const X = [m[0], m[1], m[2]],
    Y = [m[4], m[5], m[6]],
    Z = [m[8], m[9], m[10]];
  const turn = (a, b, k) => {
    const [c, s] = [cos(k), sin(k)];
    for (let i = 0; i < 3; i++) [a[i], b[i]] = [a[i] * c + b[i] * s, b[i] * c - a[i] * s];
  };
  turn(Z, X, yaw);
  turn(Z, Y, pitch);
  const p = [m[12] + move[0], m[13] + move[1], m[14] + move[2]],
    d = (a) => -(a[0] * p[0] + a[1] * p[1] + a[2] * p[2]);
  return [X[0], Y[0], Z[0], 0, X[1], Y[1], Z[1], 0, X[2], Y[2], Z[2], 0, d(X), d(Y), d(Z), 1];
}

/* ---- the star, asleep and awake: the same course of things as in alive.js ---- */
const star = {
  on: false,
  k: 0,
  wave: 0,
  feed: 0,
  flash: 0,
  t: 0,
  here: 0,
  auto: false,
  words() {
    for (const p of $$('[data-star]')) p.textContent = star.on ? p.dataset.awake : p.dataset.asleep;
    for (const b of $$('[data-wake]')) b.textContent = star.on ? 'Let it sleep' : 'Wake the star';
  },
  turn(on) {
    Object.assign(star, { on, auto: false, t: 0, flash: on && !still ? 1 : 0 });
    if (on) star.k = max(star.k, 0.34);
    if (still) Object.assign(star, { k: +on, wave: on ? 900 : 0, feed: 0 });
    document.querySelector('[data-say]').textContent = on
      ? 'The star is awake. The lights are coming on across the city.'
      : 'The star has gone back to sleep.';
    star.words();
  },
  toggle() {
    if (star.on || still) star.turn(!star.on);
    else star.auto = true;
  },
  update(dt, u) {
    if (star.here < 9 && !star.on) {
      star.here = abs(u - 5) < 0.12 ? star.here + dt : 0;
      // whoever rushes past to the end finds the city lit all the same
      if (star.here > 0.7 || u > 5.2) {
        star.here = 9;
        if (u > 5.2) star.turn(true);
        else star.auto = true;
      }
    }
    star.feed = star.on
      ? max(0, star.feed - dt * 0.8)
      : min(1, max(0, star.feed + (star.auto ? dt / 2.3 : -dt * 0.7)));
    if (star.feed >= 1 && !star.on) star.turn(true);
    star.t += dt;
    star.flash = max(0, star.flash - dt * 1.1);
    star.k = star.on ? min(1, star.k + dt / 2.6) : max(0, star.k - dt / 2.6);
    if (star.on) star.wave = min(900, star.wave + dt * min(60, 9 + star.t * 8));
    else if (!star.k) star.wave = 0;
  },
};

/* ---- what has to come from the network ---- */
const tall = () => innerWidth / innerHeight < 0.9;
// one thing at a time, so that the page never stands still
const breath = (ms = 0) => new Promise((go) => setTimeout(go, ms));
async function picture(url) {
  const answer = await fetch(url);
  if (!answer.ok) throw new Error(`${url} ${answer.status}`);
  const data = await answer.blob();
  try {
    return await createImageBitmap(data);
  } catch {
    const image = new Image();
    image.src = URL.createObjectURL(data);
    await image.decode();
    return image;
  }
}
const asked = {};
const places = (way) => (asked[way] ??= readPlaces(way));
async function readPlaces(way) {
  const answer = await fetch(`${HERE}${way}.bin`);
  if (!answer.ok) throw new Error(`${way} ${answer.status}`);
  const data = await new Response(answer.body.pipeThrough(new DecompressionStream('gzip'))).arrayBuffer(),
    size = new DataView(data).getUint32(0, true),
    all = JSON.parse(new TextDecoder().decode(new Uint8Array(data, 4, size)));
  let from = 4 + size + (size % 2);
  for (const p of all) {
    const n = (p.nx + 1) * (p.ny + 1),
      steps = new Int16Array(data, from, n);
    from += n * 2;
    p.far = new Float32Array(n);
    let v = 0;
    steps.forEach((d, i) => (p.far[i] = exp((v += d) / 4000)));
  }
  return all;
}

/* ---- a relief: the net of a picture, every knot as far away as what it shows ---- */
function relief({ u, nx, ny, p, m, far }) {
  // one more row all round, that shows the edge once more as a mirror does, for a glance past the picture
  const w = nx + 3,
    h = ny + 3,
    data = new Float32Array(w * h * KNOT),
    OVER = 0.5,
    BEHIND = 14, // metres
    BESIDE = 9;
  const sorted = [...far].sort((a, b) => a - b),
    near = Math.log(sorted[floor(sorted.length * 0.02)]),
    wide = Math.log(max(sorted[floor(sorted.length * 0.9)], 20)) - near;
  // in front of the gate everything is as far away as the gate, so that it and its mirror image grow alike
  const least = u ? 0 : far[floor(ny * 0.62) * (nx + 1) + floor(nx / 2)];
  for (let j = 0, q = 0; j < h; j++)
    for (let i = 0; i < w; i++) {
      const a = min(nx, max(0, i - 1)),
        b = min(ny, max(0, j - 1)),
        real = far[b * (nx + 1) + a],
        d = max(least, real),
        [ox, oy] = [i ? (i === w - 1 ? OVER : 0) : -OVER, j === h - 1 ? OVER : 0],
        x = (((a / nx) * 2 - 1 + ox + p[8]) / p[0]) * d,
        y = (((b / ny) * 2 - 1 + oy + p[9]) / p[5]) * d,
        high = m[13] + (m[5] * y - m[9] * d) * (real / d);
      // what lies at your feet goes on under you and behind you
      const under = j ? 0 : BEHIND / hypot(m[8], m[10]),
        beside = ox * 2 * BESIDE;
      for (let k = 0; k < 3; k++)
        data[q++] =
          m[k] * (x + beside) + m[4 + k] * y - m[8 + k] * d + m[12 + k] + (k === 1 ? 0 : under * m[8 + k]);
      data[q++] = a / nx - ox / 2;
      data[q++] = 1 - b / ny + oy / 2 - (j ? 0 : 0.16);
      data[q++] = min(1, max(0, (Math.log(d) - near) / wide));
      data[q++] = 1 - smooth(0.12, 0.3, abs(high)); // it's water
    }
  const index = new Uint16Array((w - 1) * (h - 1) * 6);
  for (let j = 0, q = 0; j < h - 1; j++)
    for (let i = 0; i < w - 1; i++) {
      const a = j * w + i;
      // cut each mesh the way that keeps an edge an edge
      const f = (x, y) => far[min(ny, max(0, j + y - 1)) * (nx + 1) + min(nx, max(0, i + x - 1))],
        other = abs(f(0, 0) - f(1, 1)) > abs(f(1, 0) - f(0, 1));
      for (const k of other ? [0, 1, w, 1, w + 1, w] : [0, 1, w + 1, 0, w + 1, w]) index[q++] = a + k;
    }
  return { data, index, middle: exp(near + wide * 0.62) };
}

/* ---- where Fetch waits: place, [x, height, z], how he gets there and how he goes on, as seen from there ---- */
const DOG = {
  1: { at: [1.15, 0.38, 155.5], come: [0.2, 0, 7], go: [-0.5, 0, -16] },
  2: { at: [-1.2, 0.38, 120.8], come: [0, 0, 9], go: [0, 0, -9], side: true },
  3: { at: [40.2, 0.04, 97.4], come: [-9, 0, 0], go: [0, 0, -9], side: true },
  5: { at: [1.2, 0.38, 67], come: [0, 0, 11], go: [0, 0, -14], star: true },
};
const FOOT = [240, 340, 134]; // in his cells of 480 x 440: where he stands, and how many dots are a metre

export async function hang() {
  const gl = canvas.getContext('webgl', { alpha: false, antialias: false, powerPreference: 'low-power' });
  if (!gl) return false;
  gl.pixelStorei(gl.UNPACK_COLORSPACE_CONVERSION_WEBGL, gl.NONE);
  gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, false);
  const program = (vertex, fragment) => {
    const p = gl.createProgram();
    for (const [kind, text] of [
      [gl.VERTEX_SHADER, vertex],
      [gl.FRAGMENT_SHADER, fragment],
    ]) {
      const s = gl.createShader(kind);
      gl.shaderSource(s, text);
      gl.compileShader(s);
      gl.attachShader(p, s);
    }
    ['at', 'uv', 'far', 'seed', 'water'].forEach((name, i) => gl.bindAttribLocation(p, i, name));
    gl.linkProgram(p);
    return p;
  };
  const made = [program(VERTEX, FRAGMENT), program(CARD_VERTEX, CARD), program(DUST_VERTEX, DUST)];
  // whoever asks for a program before it is made stands still until it is
  const making = gl.getExtension('KHR_parallel_shader_compile');
  places(tall() ? 'up' : 'wide').catch(() => {}); // on its way meanwhile
  for (let n = 0; making && n < 300; n++) {
    if (made.every((p) => gl.getProgramParameter(p, making.COMPLETION_STATUS_KHR))) break;
    await breath(16);
  }
  const [WALL, CARDS, MOTES] = made.map((p) => {
    if (!gl.getProgramParameter(p, gl.LINK_STATUS)) throw new Error(gl.getProgramInfoLog(p) || 'no program');
    const u = {};
    for (let i = gl.getProgramParameter(p, gl.ACTIVE_UNIFORMS); i--;) {
      const { name } = gl.getActiveUniform(p, i);
      u[name] = gl.getUniformLocation(p, name);
    }
    return { p, u };
  });
  const buffer = (data, kind = gl.ARRAY_BUFFER) => {
    const b = gl.createBuffer();
    gl.bindBuffer(kind, b);
    gl.bufferData(kind, data, gl.STATIC_DRAW);
    return b;
  };
  const texture = (image, format = gl.RGB) => {
    const t = gl.createTexture();
    gl.bindTexture(gl.TEXTURE_2D, t);
    gl.texImage2D(gl.TEXTURE_2D, 0, format, format, gl.UNSIGNED_BYTE, image);
    for (const [k, v] of [
      [gl.TEXTURE_MIN_FILTER, gl.LINEAR],
      [gl.TEXTURE_MAG_FILTER, gl.LINEAR],
      [gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE],
      [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE],
    ])
      gl.texParameteri(gl.TEXTURE_2D, k, v);
    image.close?.();
    return t;
  };
  const square = buffer(new Float32Array([0, 0, 1, 0, 0, 1, 1, 1])),
    GRAINS = 56,
    dust = buffer(
      Float32Array.from({ length: GRAINS * 4 }, (_, i) => (sin((i + 1) * 127.1) * 43758.5453) % 1).map(abs),
    );

  /* everything on the way, for an upright window or a wide one */
  let walls = [],
    fire,
    pup,
    way,
    turn = 0;
  async function load(first) {
    const mine = ++turn,
      now = tall() ? 'up' : 'wide',
      done = (() => {
        let n = 0;
        return (of) => first && kindle(0.12 + (0.86 * ++n) / of);
      })();
    const dusk = matchMedia('(min-aspect-ratio: 9/10)').matches
      ? '-wide'
      : matchMedia('(min-aspect-ratio: 3/5)').matches
        ? '-mid'
        : '';
    const all = (await places(now)).filter((p) => p.u || (p.name === 'mid') === (dusk === '-mid'));
    if (mine !== turn) return;
    const made = [];
    const asks = [
      [`/assets/site/dusk${dusk}.webp`, (t) => (made[0].dim = t)],
      [`/assets/site/fire${dusk}.webp`, (t) => (fire = t)],
      [`${HERE}fetch.webp`, (t) => (pup = t), gl.RGBA],
      ...all.slice(1).map((p, i) => {
        const [state] = p.states;
        return [`${HERE}${now}-${p.name}-${state}.webp`, (t) => (made[i + 1][state] = t)];
      }),
      [`${HERE}${now}-5-lit.webp`, (t) => (made.find((p) => p.u === 5).lit = t)],
    ];
    const coming = asks.map(([url]) => picture(url));
    for (const image of coming) image.catch(() => {}); // it is heard of below
    for (const p of all) {
      const { data, index, middle } = relief(p);
      made.push({
        ...p,
        far: null,
        middle,
        data: buffer(data),
        index: buffer(index, gl.ELEMENT_ARRAY_BUFFER),
        n: index.length,
      });
      await breath();
    }
    if (mine !== turn) return;
    for (const [i, [, put, format]] of asks.entries()) {
      put(texture(await coming[i], format));
      done(asks.length);
      await breath();
      if (mine !== turn) return;
    }
    for (const p of walls) for (const t of [p.dim, p.lit]) if (t) gl.deleteTexture(t);
    [walls, way] = [made, now];
    // the way back, with the lights on, can come later
    (async () => {
      await window.loading?.opened;
      await breath(900); // the first frames have the card to themselves
      for (const p of made) {
        if (p.lit || mine !== turn) continue;
        await breath(250);
        const image = await picture(`${HERE}${now}-${p.name}-lit.webp`);
        // not while somebody is walking: handing a picture over takes a moment
        for (let n = 0; n < 12 && u !== null && abs(where() - u) > 0.003; n++) await breath(150);
        if (mine === turn) p.lit = texture(image);
        ask();
      }
    })().catch(() => {});
  }

  /* one frame */
  let W = 0,
    H = 0,
    u = null,
    time = 4,
    run = 0,
    paw = 0,
    fine = 1,
    slow = 0;
  function size() {
    const dpr = min(
      devicePixelRatio || 1,
      MOST,
      Math.sqrt((DOTS * fine) / max(1, canvas.clientWidth * canvas.clientHeight)),
    );
    W = max(1, Math.round(canvas.clientWidth * dpr));
    H = max(1, Math.round(canvas.clientHeight * dpr));
    if (canvas.width !== W || canvas.height !== H) [canvas.width, canvas.height] = [W, H];
  }
  // how much of a picture this window shows, so that it is always covered
  function zoom({ p, u }) {
    const high = u ? SPARE : 1,
      across = p[5] / p[0] / (W / H); // picture against window, when both are equally high
    const k = max(high, (u ? 1.05 : 1) / across);
    return [across * k, k];
  }
  // how far into a picture you can walk, in parts of its middle distance, before it stretches: in at the gate more than half way,
  // hardly at all where you only look over at the star in passing
  const bears = (u, way) =>
    !u ? 0.62 : u > 2 && u < 4 && u % 1 ? 0.05 : way < 0 ? (u === 5 ? 0.05 : 0.1) : 0.22;
  // Where the eye is. s: from 0, at the place of this picture, to 1, gone from there. You always walk ahead, out of the last
  // picture and up to the next, and lean a little to where the other one lies, as far as the relief bears it.
  function stand(p, s, to, way) {
    const calm = still ? 0 : 1,
      { m, middle } = p,
      d = [0, 1, 2].map((i) => to.m[12 + i] - m[12 + i]),
      along = (i) => d[0] * m[i] + d[1] * m[i + 1] + d[2] * m[i + 2],
      hold = (v, k) => max(-k * middle, min(k * middle, v)) * s * calm,
      ahead = min(middle * bears(p.u, way), max(5, hypot(...d) * 0.6)) * s * way * calm,
      side = hold(along(0), 0.035),
      up = hold(along(4), p.u > 4.9 ? 0.12 : 0.03),
      turn = -(to.m[8] * m[0] + to.m[9] * m[1] + to.m[10] * m[2]);
    return sight(
      m,
      [0, 1, 2].map((i) => m[i] * side + m[4 + i] * up - m[8 + i] * ahead),
      calm * (-0.07 * s * turn * way + 0.004 * sin(time * 0.43)),
      calm * 0.0016 * sin(time * 0.57),
    );
  }
  function wall(p, view, gone, z) {
    const { p: prog, u: at } = WALL;
    gl.useProgram(prog);
    gl.uniformMatrix4fv(at.view, false, view);
    gl.uniform4f(at.lens, p.p[0], p.p[5], p.p[8], p.p[9]);
    gl.uniform2f(at.zoom, ...z);
    const k = smooth(0, 1, star.k);
    gl.uniform4f(at.star, k, star.wave, smooth(0, 1, star.feed), star.flash * star.flash * 0.7);
    gl.uniform1f(at.t, time);
    gl.uniform1f(at.calm, still ? 0 : 1);
    gl.uniform1f(at.gone, gone);
    gl.uniform1f(at.gate, p.u ? 0 : 1);
    [p.dim ?? p.lit, p.lit ?? p.dim, fire].forEach((t, i) => {
      gl.activeTexture(gl.TEXTURE0 + i);
      gl.bindTexture(gl.TEXTURE_2D, t);
      gl.uniform1i(at[['dim', 'lit', 'fire'][i]], i);
    });
    gl.bindBuffer(gl.ARRAY_BUFFER, p.data);
    for (const [i, n, o] of [
      [0, 3, 0],
      [1, 2, 12],
      [2, 1, 20],
      [4, 1, 24],
    ]) {
      gl.enableVertexAttribArray(i);
      gl.vertexAttribPointer(i, n, gl.FLOAT, false, KNOT * 4, o);
    }
    gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, p.index);
    gl.drawElements(gl.TRIANGLES, p.n, gl.UNSIGNED_SHORT, 0);
  }
  const card = (where, from, tint, glow) => {
    const { u: at } = CARDS;
    const [x, y, w, h] = where,
      left = floor(((min(x, x + w) + 1) / 2) * W),
      foot = floor(((y + 1) / 2) * H);
    gl.scissor(left, foot, Math.ceil((abs(w) / 2) * W) + 1, Math.ceil((h / 2) * H) + 1);
    gl.uniform4f(at.where, ...where);
    gl.uniform4f(at.from, ...from);
    gl.uniform4f(at.tint, ...tint);
    gl.uniform1f(at.glow, glow ? 1 : 0);
    gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
  };
  function dog(p, view, z, s, coming, dt, alpha) {
    const me = DOG[p.u];
    if (!me || alpha <= 0.01) return;
    const by = coming ? me.come : me.go,
      far = smooth(0, 1, s),
      [x, y, d] = [0, 1, 2].map((i) => me.at[i] + by[i] * far);
    const eye = [0, 1, 2].map((i) => view[i] * x + view[4 + i] * y + view[8 + i] * d + view[12 + i]);
    if (eye[2] > -1.5) return;
    const cx = ((eye[0] * p.p[0]) / -eye[2] - p.p[8]) * z[0],
      cy = ((eye[1] * p.p[5]) / -eye[2] - p.p[9]) * z[1],
      up = (p.p[5] / -eye[2]) * z[1], // a metre, in halves of the window
      along = (up * H) / W;
    // he trots as fast as you scroll
    const moved = abs(far - run);
    run = far;
    paw += moved * hypot(...by) * 1.9;
    let f, flip;
    const steps = floor(paw) % 8,
      going = far > 0.02 && !still;
    if (going && me.side && !coming) {
      f = 8 + steps;
      flip = view[0] * by[0] + view[8] * by[2] < 0;
    } else if (going && (me.side || p.u === 3) && coming) {
      f = 8 + steps;
      flip = view[0] * by[0] + view[8] * by[2] > 0;
    } else if (going) f = steps;
    else if (me.star) f = star.on ? 22 + (floor(time * 8) % 6) : 20 + (floor(time * 1.6) % 2);
    else f = 16 + (floor(time * 1.3) % 4);
    if (me.star && star.on && star.t > 9 && !going) f = 16 + (floor(time * 1.3) % 4);
    const [sx, sy, sw, sh, l, t, w, h] = FETCH[f],
      m = 1 / FOOT[2],
      left = (flip ? FOOT[0] - l : l - FOOT[0]) * m,
      where = [cx + left * along, cy + (FOOT[1] - t - h) * m * up, (flip ? -w : w) * m * along, h * m * up];
    const night = smooth(0.2, 1, star.k) * (star.wave > hypot(x, d) ? 1 : 0),
      flick = 0.88 + 0.12 * sin(time * 11) * sin(time * 2.7),
      side = f < 8 || f === 20 || f === 21 ? 0 : f < 16 ? (flip ? -1.25 : 1.25) : 0.12,
      high = f > 21 ? 0.55 : f > 15 ? 0.95 : 1.12;
    gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA);
    card(
      [cx - 0.95 * along, cy - 0.2 * up, 1.9 * along, 0.42 * up],
      [0, 0, 1, 1],
      [0, 0, 0, 0.62 * alpha],
      true,
    );
    // the pool of light that he stands in
    gl.blendFunc(gl.ONE, gl.ONE);
    const pool = 0.42 * flick * alpha * mix(1, 0.6, night);
    card(
      [cx - 3.4 * along, cy - 0.75 * up, 6.8 * along, 1.6 * up],
      [0, 0, 1, 1],
      [pool, pool * 0.52, pool * 0.2, 0],
      true,
    );
    gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA);
    card(
      where,
      [sx / 1024, (sy + sh) / 1024, sw / 1024, -sh / 1024],
      [mix(1.12, 1, night), mix(0.96, 0.93, night), mix(0.86, 0.84, night), alpha],
    );
    gl.blendFunc(gl.ONE, gl.ONE);
    const halo = 0.85 * flick * alpha * (f < 8 || f === 20 || f === 21 ? 0.25 : 1);
    card(
      [cx + (side - 0.8) * along, cy + (high - 0.8) * up, 1.6 * along, 1.6 * up],
      [0, 0, 1, 1],
      [halo, halo * 0.55, halo * 0.18, 0],
      true,
    );
  }
  function draw(dt) {
    let i = walls.length - 2;
    while (i > 0 && u < walls[i].u) i--;
    const a = walls[i],
      b = walls[i + 1],
      s = min(1, max(0, (u - a.u) / (b.u - a.u)));
    gl.bindFramebuffer(gl.FRAMEBUFFER, null);
    gl.viewport(0, 0, W, H);
    gl.clearColor(0.09, 0.06, 0.09, 1);
    gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);
    gl.enable(gl.DEPTH_TEST);
    gl.disable(gl.BLEND);
    const cut = still ? +(s > 0.5) : smooth(0.3, 0.72, s),
      show = [];
    if (cut > 0) {
      const v = stand(b, 1 - s, a, -1),
        z = zoom(b);
      wall(b, v, 0, z);
      show.push([b, v, z, 1 - s, true, smooth(0.35, 0.75, cut)]);
    }
    if (cut < 1) {
      if (cut > 0) {
        gl.clear(gl.DEPTH_BUFFER_BIT);
        gl.enable(gl.BLEND);
        gl.blendFunc(gl.SRC_ALPHA, gl.ONE_MINUS_SRC_ALPHA);
      }
      const v = stand(a, s, b, 1),
        z = zoom(a);
      wall(a, v, cut, z);
      show.push([a, v, z, s, false, 1 - smooth(0.2, 0.6, cut)]);
    }
    gl.disable(gl.DEPTH_TEST);
    gl.enable(gl.BLEND);
    gl.useProgram(CARDS.p);
    gl.activeTexture(gl.TEXTURE0);
    gl.bindTexture(gl.TEXTURE_2D, pup);
    gl.uniform1i(CARDS.u.sheet, 0);
    gl.bindBuffer(gl.ARRAY_BUFFER, square);
    gl.disableVertexAttribArray(1);
    gl.disableVertexAttribArray(2);
    gl.disableVertexAttribArray(4);
    gl.enableVertexAttribArray(0);
    gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0);
    gl.enable(gl.SCISSOR_TEST);
    for (const o of show) dog(...o.slice(0, 5), dt, o[5]);
    gl.disable(gl.SCISSOR_TEST);
    if (!still) {
      gl.useProgram(MOTES.p);
      gl.blendFunc(gl.ONE, gl.ONE);
      gl.uniform1f(MOTES.u.t, time);
      gl.uniform1f(MOTES.u.dots, H);
      gl.uniform3f(MOTES.u.walk, 0, u * 0.13, -u * 0.9);
      const k = smooth(0, 1, star.k);
      gl.uniform3f(MOTES.u.warm, 1, mix(0.62, 0.8, k), mix(0.3, 0.5, k));
      gl.bindBuffer(gl.ARRAY_BUFFER, dust);
      gl.disableVertexAttribArray(0);
      gl.enableVertexAttribArray(3);
      gl.vertexAttribPointer(3, 4, gl.FLOAT, false, 0, 0);
      gl.drawArrays(gl.POINTS, 0, GRAINS);
      gl.disableVertexAttribArray(3);
    }
  }

  /* the page */
  const stops = [...$$('.stop')];
  let tops = [];
  function measure() {
    size();
    tops = stops.map((s) => s.getBoundingClientRect().top + scrollY);
    tops.push(tops.at(-1) + stops.at(-1).offsetHeight);
  }
  function where() {
    if (pin !== null) return pin;
    let i = stops.length - 1;
    while (i > 0 && scrollY < tops[i]) i--;
    // the last stop ends where the page does
    const end = i === stops.length - 1 ? tops[i + 1] - innerHeight : tops[i + 1],
      p = i + min(1, max(0, (scrollY - tops[i]) / max(1, end - tops[i]))),
      v = min(6, p < 1 ? p * (1 - TURN) : p - TURN);
    return still ? Math.round(v) : pace(v);
  }
  let frames = 0;
  function step(dt) {
    const to = where();
    u = u === null || still || abs(to - u) > 1.6 || pin !== null ? to : u + (to - u) * (1 - exp(-7.5 * dt));
    if (abs(to - u) < 1e-4) u = to;
    star.update(dt, u);
    time += dt;
    draw(dt);
    frames++;
    // where even this is too much, fewer dots
    slow = max(0, slow + (dt > 0.045 ? 1 : -0.5));
    if (slow > 24 && fine > 0.4) {
      fine *= 0.6;
      slow = 0;
      size();
    }
  }
  let ask = () => {};
  size(); // later it would have to wait for all the pictures on their way to the card
  await load(true);
  measure();
  star.words();
  if (pin !== null) {
    // for the checks: the picture at one place, and at another when they ask for it
    window.photograph = (at, warm = 4) => {
      pin = min(6, max(0, at));
      const p = pin < 1 - TURN ? pin / (1 - TURN) : pin + TURN,
        i = floor(p);
      measure();
      scrollTo({ top: tops[i] + (tops[i + 1] - tops[i]) * (p - i), behavior: 'instant' });
      for (let n = 0; n < max(1, warm); n++) step(1 / 60);
    };
    window.photograph(pin, +(query.get('warm') ?? 4));
    return true;
  }
  step(0);
  addEventListener('resize', () => {
    measure();
    if ((tall() ? 'up' : 'wide') !== way) load(false).then(ask, () => {});
    ask();
  });
  new ResizeObserver(() => {
    measure();
    ask();
  }).observe(document.body);
  for (const b of $$('[data-wake]')) b.addEventListener('click', () => (star.toggle(), ask()));
  for (const a of $$('a[href="#top"]'))
    a.addEventListener('click', (e) => {
      e.preventDefault();
      scrollTo({ top: 0, behavior: still ? 'instant' : 'smooth' });
    });
  // a tap on the star at the gate or in front of it
  canvas.addEventListener('click', ({ clientX: x, clientY: y }) => {
    const p = walls.find((p) => p.u === Math.round(u));
    if (!p || ![0, 1, 5].includes(p.u) || star.on) return;
    const v = stand(p, 0, p, 1),
      z = zoom(p),
      e = [0, 1, 2].map((i) => v[4 + i] * STAR[1] + v[12 + i]),
      at = [
        ((((e[0] * p.p[0]) / -e[2] - p.p[8]) * z[0] + 1) / 2) * innerWidth,
        ((1 - ((e[1] * p.p[5]) / -e[2] - p.p[9]) * z[1]) / 2) * canvas.clientHeight,
      ],
      r = ((9 * p.p[5]) / -e[2]) * z[1] * 0.5 * canvas.clientHeight;
    if (hypot(x - at[0], y - at[1]) < r * (p.u ? 1.5 : 2.6)) (star.toggle(), ask());
  });
  canvas.addEventListener('webglcontextlost', leave);
  if (still) {
    let due = 0;
    ask = () => (due ||= requestAnimationFrame(() => ((due = 0), step(1))));
    addEventListener('scroll', ask, { passive: true });
  } else {
    let last = null;
    whileVisible(
      (now) => {
        const dt = last === null ? 0.016 : min(0.1, (now - last) / 1000);
        last = now;
        step(dt);
      },
      { pause: () => (last = null) },
    );
  }
  canvas.prints = { star, step, frames: () => frames };
  return true;
}

if (await hang()) {
  root.classList.add('lit');
  kindle(1);
  // the light in the first picture has to reach the top of the name before that picture goes
  setTimeout(() => root.classList.add('drawn'), still || pin !== null ? 0 : 750);
  if (pin !== null) document.title += ' ready';
} else leave();
