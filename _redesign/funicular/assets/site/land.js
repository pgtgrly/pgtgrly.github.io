/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// The mountain. A graphics card works it out once, at the start, from a dozen ridges: how high it is, which way it slopes, and
// for each place how high the sun has to stand to be seen from there. So its shadows are true and can move all day, for one
// look into a picture. After that it is a net of triangles that never changes.
import { HEAD } from './stage/card.js';
import { BACK, CREST, GORGE, LINE, lineX, lineY, TUNNEL } from './rail.js';
import { AIR, LIT, SEA } from './light.js';

const WIDE = 230, // metres to either side of the line
  FRONT = 130,
  REAR = -250,
  CLOSE = 12; // the net is finest within so many metres of the line
export const REACH = Math.asinh(WIDE / CLOSE);
const SIZES = { full: [896, 1152, 176, 380], light: [448, 640, 96, 200], still: [448, 640, 96, 200] }; // dots, then squares of the net
const TILE = 256,
  STRIPS = 12,
  ORDER = [...Array(STRIPS).keys()];

// [x, z, height] from … to …: the crest, the spurs that come down from it, and what stands further back
const RIDGES = [
  [-24, -186, 212, -56, -188, 166],
  [-56, -188, 166, -92, -192, 126],
  [-92, -192, 126, -140, -186, 112],
  [-140, -186, 112, -240, -176, 60],
  [-24, -186, 212, 20, -194, 168],
  [20, -194, 168, 62, -194, 138],
  [62, -194, 138, 112, -190, 112],
  [112, -190, 112, 154, -200, 124],
  [154, -200, 124, 240, -180, 58],
  [-24, -186, 212, 6, -148, 152],
  [-92, -192, 126, -74, -110, 72],
  [-74, -110, 72, -78, -20, 20],
  [-140, -186, 112, -136, -70, 42],
  [112, -190, 112, 84, -104, 66],
  [84, -104, 66, 92, -16, 18],
  [154, -200, 124, 164, -80, 40],
];
const list = (n) => RIDGES.map((r) => `vec3(${r.slice(n, n + 3).map((v) => v.toFixed(1))})`).join(',');

// where a place of the picture is on the map, and the other way round
export const MAP = `${LINE}
float across(float u) { return ${CLOSE}. * sinh((u * 2. - 1.) * ${REACH.toFixed(5)}); }
vec2 mapped(vec2 q) { return vec2(asinh((q.x - lineX(q.y)) / ${CLOSE}.) / ${REACH.toFixed(5)} * .5 + .5, (q.y - ${REAR}.) / ${FRONT - REAR}.); }
float back(float v) { return ${REAR}. + v * ${FRONT - REAR}.; }
`;

const MAKE = `${HEAD}${MAP}
uniform float tile;
const int N = ${RIDGES.length};
const vec3 A[N] = vec3[N](${list(0)});
const vec3 B[N] = vec3[N](${list(3)});
float dice(ivec2 p) { uint h = uint(p.x) * 374761393u + uint(p.y) * 668265263u; h = (h ^ (h >> 13u)) * 1274126177u; return float((h ^ (h >> 16u)) & 65535u) / 65535.; }
float soft(vec2 p, int round) {
  ivec2 i = ivec2(floor(p)); vec2 f = fract(p); f = f * f * (3. - 2. * f);
  ivec2 a = i & (round - 1), b = (i + 1) & (round - 1);
  return mix(mix(dice(a), dice(ivec2(b.x, a.y)), f.x), mix(dice(ivec2(a.x, b.y)), dice(b), f.x), f.y);
}
float many(vec2 p, int round) { float s = 0., k = .5; for (int i = 0; i < 4; i++) { s += k * soft(p, round); p *= 2.; round *= 2; k *= .5; } return s / .94; }
float fold(float x) { return abs(fract(x) - .5) * 2.; }
float high(vec2 q) {
  float w = many(q * .021 + 9., 4096), w2 = soft(q * .085 + 4., 4096), w3 = soft(q * .3, 4096), h = -60.;
  for (int i = 0; i < N; i++) {
    vec2 d = B[i].xy - A[i].xy, p = q - A[i].xy;
    float l = length(d), t = clamp(dot(p, d) / (l * l), 0., 1.), far = length(p - d * t);
    float run = t * l + float(i) * 13.7 + (w - .5) * 46. + (w2 - .5) * 7.;
    float y = mix(A[i].z, B[i].z, t) - .7 * far - 34. * (1. - exp(-far / 30.)) - 80. * smoothstep(-75., 25., q.y);
    // ribs that run down from the crest, with narrow ones between them
    y += (fold(run / 31.) - .55) * min(far * .5, 17.) + (fold(run / 11.7) - .5) * min(far * .24, 5.);
    y += (w3 - .5) * 9. * exp(-far / 9.) + (w2 - .5) * 9. * exp(-far / 26.);
    h = max(h, y);
  }
  // the ground at the foot, with its own soft hills
  float floor1 = 1.5 + (w - .5) * 16. + smoothstep(20., -60., q.y) * 14. - smoothstep(4., 60., q.y) * 9.;
  // it falls away before the lower station, so that the whole line can be seen from out there
  floor1 -= 17. * smoothstep(0., 34., q.y) * exp(-pow((q.x + 2.) / 38., 2.));
  h = max(h, floor1) + 3. * exp(-abs(h - floor1) / 5.);
  // the bed of the line, cut into the rock or heaped up, and the gorge that it crosses
  float t = -q.y / ${BACK}., off = q.x - lineX(q.y), wide = 6. + 5. * exp(-pow((t - .5) / .13, 2.));
  float along1 = smoothstep(-.13, -.03, t) * (1. - smoothstep(1.02, 1.12, t));
  float near = (1. - smoothstep(wide, wide * 1.7 + 11., abs(off + (w2 - .5) * 3.))) * along1;
  h = mix(h, lineY(q.y) - .55 + (w3 - .5) * .5 * smoothstep(2., 5., abs(off)), near);
  float g = t + off * .0009 + (w - .5) * .03;
  float open = .02 * max(0., off - 3.);
  h -= 27. * smoothstep(${GORGE.from} - open, ${GORGE.from + 0.035} - open, g) * (1. - smoothstep(${GORGE.to - 0.035}, ${GORGE.to}, g)) * (1. - .75 * smoothstep(26., 80., abs(off)));
  // a rib of rock lies across the line, and the tunnel goes through it
  float over = smoothstep(${TUNNEL.from - 0.004}, ${TUNNEL.from + 0.006}, t) * (1. - smoothstep(${TUNNEL.to - 0.006}, ${TUNNEL.to + 0.004}, t));
  h = mix(h, max(h, lineY(q.y) + 12.5 + (w2 - .5) * 5. - .02 * off * off), over * step(abs(off), 30.));
  // further up it runs on a crest, and the land falls away on both sides
  float crest = smoothstep(${CREST.from - 0.03}, ${CREST.from + 0.09}, t) * (1. - smoothstep(${CREST.to - 0.08}, ${CREST.to + 0.02}, t));
  float side = lineY(q.y) - .55 - max(0., abs(off) - 5.) * 1.5 + (w2 - .5) * 6. * smoothstep(6., 20., abs(off)) + (fold(q.y / 13. + w) - .5) * min(5., max(0., abs(off) - 6.) * .3);
  h = mix(h, min(h, side), crest * (1. - smoothstep(40., 85., abs(off))));
  return h + (w3 - .5) * .7 * (1. - near);
}
void main() {
  if (tile > .5) {
    o = vec4(many(v * 8., 8), many(v * 8. + 31., 8), soft(v * 64., 64) * .6 + .4 * soft(v * 128., 128), many(v * vec2(32., 4.) + 3., 4));
    o.b = clamp((o.b - .5) * 1.5 + .5, 0., 1.);
    return;
  }
  float z = back(v.y), x = lineX(z) + across(v.x), e = .3 + .003 * abs(x - lineX(z));
  float h = high(vec2(x, z));
  o = vec4(h - lineY(z), (high(vec2(x + e, z)) - h) / e, (high(vec2(x, z + e)) - h) / e, 1.);
}`;

// how high the sun has to stand to be seen, for the morning's side in r and the evening's in g; how open the place is in b;
// and in a how much light the lamps along the line give it
const SEE = `${HEAD}${MAP}
uniform sampler2D land;
uniform vec4 ways, spots[16];
float at(vec2 q) { return texture(land, mapped(q)).r + lineY(q.y); }
float rise(vec2 q, float h, vec2 way) {
  float most = -.6, s = .8;
  for (int i = 0; i < 42; i++) { most = max(most, (at(q + way * s) - h - .12) / s); s *= 1.125; }
  return atan(most) / 1.5708;
}
void main() {
  float z = back(v.y);
  vec2 q = vec2(lineX(z) + across(v.x), z);
  float h = at(q), low = 0.;
  for (int i = 0; i < 8; i++) { float a = float(i) * .785; low += at(q + vec2(cos(a), sin(a)) * 7.) - h; }
  o = vec4(max(0., rise(q, h, ways.xy)), max(0., rise(q, h, ways.zw)), clamp(.5 - low / 8. * .11, 0., 1.), 0.);
  for (int i = 0; i < 16; i++) { vec3 d = vec3(q.x, h, q.y) - spots[i].xyz; float r = dot(d, d); o.a += spots[i].w * (.8 * exp(-r / 9.) + .3 * exp(-r / 60.)); }
}`;

const VERTEX = `#version 300 es
precision highp float;
in vec2 at;
uniform sampler2D land;
uniform vec4 rows[4];
out vec3 p;
out vec2 uv;
${MAP}
void main() {
  uv = at;
  float z = back(at.y);
  p = vec3(lineX(z) + across(at.x), textureLod(land, at, 0.).r + lineY(z), z);
  vec4 q = vec4(p, 1.);
  gl_Position = vec4(dot(rows[0], q), dot(rows[1], q), dot(rows[2], q), dot(rows[3], q));
}`;
const PAINT = `#version 300 es
precision highp float;
in vec3 p;
in vec2 uv;
out vec4 o;
uniform sampler2D land, seen, grain;
${LINE}${LIT}${AIR}${SEA}
void main() {
  // the way into the tunnel
  float off = p.x - lineX(p.z), over = p.y - lineY(p.z), t = -p.z / ${BACK}.;
  if (abs(off) < ${TUNNEL.wide.toFixed(1)} && over > -.4 && over < ${TUNNEL.high.toFixed(1)} && t > ${TUNNEL.from - 0.02} && t < ${TUNNEL.to + 0.02}) discard;
  vec4 g = texture(land, uv), s = texture(seen, uv), r = texture(grain, p.xz * .09), w = texture(grain, p.xz * .0173 + .37);
  vec3 n = normalize(vec3(-g.y + (r.x - .5) * .9, 1., -g.z + (r.y - .5) * .9));
  float steep = 1. - 1. / sqrt(1. + g.y * g.y + g.z * g.z), speck = (r.z - .5);
  float high = p.y + (w.x - .5) * 44. + (r.x - .5) * 15.;
  float bed = exp(-off * off / 121.) * 60.;
  float snow = max(smoothstep(-1.5, 1.5, high + bed - snowline - (steep - .27) * 95. + speck * 5.), .85 * smoothstep(.5, .54, w.x + speck * .1) * smoothstep(.34, .28, steep));
  float wood = smoothstep(2., -2., high + bed - 66. + (steep - .3) * 60. + speck * 7.);
  vec3 rock = mix(vec3(.30, .345, .43), vec3(.46, .47, .52), smoothstep(.42, .62, r.w + speck * .3));
  vec3 grass = mix(vec3(.20, .36, .31), vec3(.34, .47, .32), smoothstep(.4, .7, w.y + speck * .3));
  vec3 dye = mix(mix(rock, grass, smoothstep(.36, .3, steep + speck * .05) * smoothstep(72., 40., high)), vec3(.17, .33, .33), wood);
  dye = mix(dye, vec3(.955, .965, .955), snow);
  // the wind has drawn waves into the snow, and somebody has been skiing beside the line
  float wave = texture(grain, p.xz * vec2(.012, .067) + w.xy * .05).y, far = length(p - eye), aside = abs(off), lane = floor(p.z / 8.);
  float track = abs(abs(p.z - (lane + .5) * 8. - 2.3 * sin(aside * .46 + lane * 2.4)) - .3);
  track = (1. - smoothstep(.07, .15, track)) * smoothstep(6., 7., aside) * smoothstep(75., 45., aside) * smoothstep(90., 60., far);
  track *= step(${(TUNNEL.to + 0.03).toFixed(3)}, t) * step(t, 1.);
  dye *= mix(vec3(1.), vec3(.8, .89, .97), snow * max(track, .5 * smoothstep(.56, .575, wave) * smoothstep(160., 60., far)));
  float open = see(s.rg) * edge(p, w.x);
  vec3 c = shine(dye, n, open, speck, s.b);
  float warm = s.a + speck * .1 * s.a;
  c += dye * WARM * lamps * (.35 * smoothstep(.06, .1, warm) + .4 * smoothstep(.3, .36, warm) + .5 * warm);
  o = vec4(sea(air(c, p), p, layer.z > 0. ? texture(grain, p.xz * .031).x - .5 : 0.), 1.);
}`;

export function land(kit, now, ways, spots) {
  const { gl } = kit,
    [W, H, across, down] = SIZES[now],
    make = kit.program(MAKE),
    see = kit.program(SEE),
    paint = kit.program(PAINT, VERTEX);
  const picture = (w, h, inner, kind, wrap) => {
    const t = kit.texture(wrap);
    gl.texImage2D(gl.TEXTURE_2D, 0, inner, w, h, 0, gl.RGBA, kind, null);
    if (wrap) gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.REPEAT);
    const f = gl.createFramebuffer();
    gl.bindFramebuffer(gl.FRAMEBUFFER, f);
    gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, t, 0);
    return { t, f, w, h };
  };
  let net,
    count = 0,
    heights;
  const own = { grain: null };

  // in strips, so that a weak card is never kept busy for long
  function* strips(q, program, values, many) {
    for (let i = 0; i < many; i++) {
      kit.onto(q);
      gl.disable(gl.BLEND);
      gl.disable(gl.DEPTH_TEST);
      gl.enable(gl.SCISSOR_TEST);
      const from = Math.floor((q.h * i) / many);
      gl.scissor(0, from, q.w, Math.floor((q.h * (i + 1)) / many) - from);
      kit.use(program, values);
      kit.fill();
      gl.disable(gl.SCISSOR_TEST);
      if (i < many - 1) yield;
    }
  }
  function* build() {
    const map = picture(W, H, gl.RGBA16F, gl.HALF_FLOAT);
    yield* strips(map, make, { tile: 0 }, 10);
    yield;
    // the heights come back when the card has them. The page doesn't stand still for that
    const all = new Float32Array(W * H * 4),
      tray = gl.createBuffer();
    kit.onto(map);
    gl.bindBuffer(gl.PIXEL_PACK_BUFFER, tray);
    gl.bufferData(gl.PIXEL_PACK_BUFFER, all.byteLength, gl.STREAM_READ);
    gl.readPixels(0, 0, W, H, gl.RGBA, gl.FLOAT, 0);
    gl.bindBuffer(gl.PIXEL_PACK_BUFFER, null);
    const there = gl.fenceSync(gl.SYNC_GPU_COMMANDS_COMPLETE, 0);
    gl.flush();
    for (let i = 0; i < 700 && gl.clientWaitSync(there, 0, 0) === gl.TIMEOUT_EXPIRED; i++) yield;
    gl.deleteSync(there);
    gl.bindBuffer(gl.PIXEL_PACK_BUFFER, tray);
    gl.getBufferSubData(gl.PIXEL_PACK_BUFFER, 0, all);
    gl.bindBuffer(gl.PIXEL_PACK_BUFFER, null);
    gl.deleteBuffer(tray);
    heights = all;
    yield;
    const seen = picture(W, H, gl.RGBA8, gl.UNSIGNED_BYTE);
    yield* strips(seen, see, { land: map, ways, spots }, 8);
    const tile = picture(TILE, TILE, gl.RGBA8, gl.UNSIGNED_BYTE, true);
    yield* strips(tile, make, { tile: 1 }, 1);
    gl.bindTexture(gl.TEXTURE_2D, tile.t);
    gl.generateMipmap(gl.TEXTURE_2D);
    gl.texParameteri(
      gl.TEXTURE_2D,
      gl.TEXTURE_MIN_FILTER,
      now === 'full' ? gl.LINEAR_MIPMAP_LINEAR : gl.LINEAR_MIPMAP_NEAREST,
    );
    Object.assign(own, { land: map, seen, grain: tile });
    yield;
    // the net, row by row from the front to the back
    const points = new Float32Array((across + 1) * (down + 1) * 2),
      order = new Uint32Array(across * down * 6);
    let n = 0;
    for (let j = 0; j <= down; j++)
      for (let i = 0; i <= across; i++) points.set([i / across, 1 - j / down], 2 * n++);
    n = 0;
    for (let j = 0; j < down; j++)
      for (let i = 0; i < across; i++) {
        const a = j * (across + 1) + i,
          b = a + across + 1;
        order.set([a, a + 1, b, a + 1, b + 1, b], n);
        n += 6;
      }
    count = n;
    net = gl.createVertexArray();
    gl.bindVertexArray(net);
    gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
    gl.bufferData(gl.ARRAY_BUFFER, points, gl.STATIC_DRAW);
    gl.enableVertexAttribArray(0);
    gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0);
    gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, gl.createBuffer());
    gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, order, gl.STATIC_DRAW);
    gl.bindVertexArray(null);
  }
  // [height, slope along x, slope along z]
  function at(x, z) {
    const u = (Math.asinh((x - lineX(z)) / CLOSE) / REACH) * 0.5 + 0.5,
      v = (z - REAR) / (FRONT - REAR);
    const a = Math.min(W - 1.001, Math.max(0, u * W - 0.5)),
      b = Math.min(H - 1.001, Math.max(0, v * H - 0.5)),
      i = Math.floor(a),
      j = Math.floor(b),
      s = a - i,
      t = b - j,
      k = (j * W + i) * 4,
      out = [0, 0, 0];
    for (let c = 0; c < 3; c++)
      out[c] =
        (heights[k + c] * (1 - s) + heights[k + 4 + c] * s) * (1 - t) +
        (heights[k + W * 4 + c] * (1 - s) + heights[k + W * 4 + 4 + c] * s) * t;
    out[0] += lineY(z);
    return out;
  }
  return {
    build,
    at,
    pictures: own,
    draw(values) {
      kit.use(paint, { ...own, ...values });
      // the far sides of the slopes are behind the near ones
      gl.enable(gl.CULL_FACE);
      gl.bindVertexArray(net);
      // strips across the line, the nearest first, whichever way the eye looks: so what is hidden isn't painted
      const here = ((FRONT - values.eye[2]) / (FRONT - REAR)) * STRIPS - 0.5,
        row = count / down;
      for (const c of [...ORDER].sort((a, b) => Math.abs(a - here) - Math.abs(b - here))) {
        const from = Math.floor((down * c) / STRIPS),
          to = Math.floor((down * (c + 1)) / STRIPS);
        gl.drawElements(gl.TRIANGLES, (to - from) * row, gl.UNSIGNED_INT, from * row * 4);
      }
      gl.disable(gl.CULL_FACE);
      gl.bindVertexArray(null);
    },
  };
}
