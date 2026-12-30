/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// Pictures that are made once, before anything is seen: the garden all round at five hours of the day, the row of colours of
// a thin skin, a tile of grain, the net in a wing, and the pits, grooves and letters on the back of the big one.
import { HEAD } from './stage/card.js';

const HASH = `
float h1(vec2 p) { vec3 q = fract(vec3(p.xyx) * .1031); q += dot(q, q.yzx + 33.33); return fract((q.x + q.y) * q.z); }
vec2 h2(vec2 p) { vec3 q = fract(vec3(p.xyx) * vec3(.1031, .1030, .0973)); q += dot(q, q.yzx + 33.33); return fract((q.xx + q.yz) * q.zy); }
float h3(vec3 p) { p = fract(p * .1031); p += dot(p, p.zyx + 31.32); return fract((p.x + p.y) * p.z); }
float soft(vec3 p) {
  vec3 i = floor(p), f = fract(p); f = f * f * (3. - 2. * f);
  return mix(mix(mix(h3(i), h3(i + vec3(1, 0, 0)), f.x), mix(h3(i + vec3(0, 1, 0)), h3(i + vec3(1, 1, 0)), f.x), f.y),
    mix(mix(h3(i + vec3(0, 0, 1)), h3(i + vec3(1, 0, 1)), f.x), mix(h3(i + vec3(0, 1, 1)), h3(i + vec3(1, 1, 1)), f.x), f.y), f.z);
}
float cloudy(vec3 p) { return .5 * soft(p) + .25 * soft(p * 2.03 + 7.1) + .14 * soft(p * 4.1 + 3.3) + .08 * soft(p * 8.3 + 1.7); }
`;
// The garden as somebody sees it who stands in its middle, by hour. y is up, the sun rises at -z.
export const HOURS = 5;
const SKY = `${HEAD}
uniform vec3 mid, right, up;
uniform float hour;
${HASH}
// something dark grows up to this height, soft at the edge
float grown(vec3 d, float low, float high, float fine) {
  float round = atan(d.x, -d.z);
  vec3 a = vec3(cos(round), sin(round), 0.) * fine;
  float top = low + (high - low) * pow(cloudy(a * 2.2 + 5.), 1.6) * 1.7 + .05 * (soft(a * 11.) - .5);
  return smoothstep(.02, -.02, d.y - top);
}
// lights that are out of focus
vec3 spots(vec3 d, float many, float size, float seed) {
  vec3 q = d * many, i = floor(q), s = vec3(0.);
  for (int x = 0; x < 2; x++) for (int y = 0; y < 2; y++) for (int z = 0; z < 2; z++) {
    vec3 c = i + vec3(x, y, z); float r = h3(c + seed);
    if (r < .55) continue;
    vec3 at = c + .25 + .5 * vec3(h3(c + 3.1), h3(c + 7.7), h3(c + 1.3)) - .5;
    s += smoothstep(size, size * .72, length(q - at - .0)) * (.3 + r) * vec3(h3(c + 9.), h3(c + 11.), r);
  }
  return s;
}
vec3 dawn(vec3 d, float later) {
  float h = max(d.y, 0.), front = pow(max(0., dot(normalize(vec3(d.x, 0., d.z)), vec3(0., 0., -1.))), 2.);
  vec3 c = mix(mix(vec3(.14, .30, .46), vec3(.62, .34, .38), later), mix(vec3(.010, .055, .20), vec3(.05, .13, .42), later), smoothstep(0., .5, h));
  vec3 glow = mix(vec3(2.1, .66, .24), vec3(2.7, .98, .24), later);
  c += glow * (exp(-h * mix(7., 6., later)) * .8 + exp(-h * 3.4) * mix(.13, .16, later)) * (.18 + .82 * front);
  // long thin clouds that are lit from below
  float bar = cloudy(vec3(d.x / (h + .22) * 1.1, h * 13., d.z / (h + .22) * .5) + 2.);
  bar = smoothstep(.53, .76, bar) * smoothstep(.02, .16, h) * smoothstep(.85, .35, h);
  c = mix(c, mix(vec3(.80, .27, .27), vec3(1.9, .62, .40), later) * (.2 + .9 * front) + vec3(.05, .07, .13), bar * .75);
  if (later > 0.) { float s = max(0., dot(d, normalize(vec3(-.10, .13, -1.)))); c += vec3(4., 2.4, .9) * (pow(s, 900.) * 3. + pow(s, 40.) * .5 + pow(s, 8.) * .10); }
  float far1 = grown(d, -.02, .14, 1.), near = grown(d, -.12, .30, 2.4);
  c = mix(c, mix(vec3(.085, .16, .20), vec3(.42, .36, .36), later) + glow * front * .13, far1 * .9);
  c = mix(c, mix(vec3(.006, .032, .034), vec3(.05, .085, .05), later), near * smoothstep(.45, -.15, d.y));
  c = mix(c, mix(vec3(.004, .022, .022), vec3(.03, .05, .028), later) * (.6 + cloudy(d * 6.)), smoothstep(.0, -.35, d.y));
  return c;
}
vec3 morning(vec3 d) {
  float h = d.y, s = max(0., dot(d, normalize(vec3(-.55, .62, -.55))));
  // the sun comes through leaves: bright holes in green
  float leaf = cloudy(d * 3.2 + 4.), fine = cloudy(d * 9.);
  vec3 c = mix(vec3(.035, .10, .016), vec3(.34, .52, .07), smoothstep(-.45, .75, h + (leaf - .5) * .9));
  c = mix(c, vec3(1.7, 1.75, .62), smoothstep(.55, .72, leaf + h * .12) * smoothstep(-.1, .5, h));
  c = mix(c, vec3(.010, .045, .018), smoothstep(.56, .34, leaf + fine * .2 + h * .08) * .9);
  c += vec3(3., 2.5, 1.3) * (pow(s, 5.) * .22 + pow(s, 60.) * 1.4);
  c += spots(d, 5.5, .40, 2.) * vec3(.9, .85, .4) * smoothstep(-.4, .3, h) * .8;
  c += spots(d + .3, 4., .30, 9.) * vec3(1.1, .22, .5) * smoothstep(.35, -.25, h) * .4;
  c = mix(c, vec3(.02, .05, .018), smoothstep(-.35, -.95, h));
  return c;
}
vec3 dusk(vec3 d) {
  // the last of the sun stands low between the leaves, and somebody has put lights in the garden
  float h = d.y, front = pow(max(0., dot(normalize(vec3(d.x, 0., d.z) + 1e-4), vec3(.51, 0., -.86))), 2.);
  vec3 c = mix(vec3(.30, .085, .15), vec3(.026, .040, .15), smoothstep(-.05, .55, h));
  c += vec3(3., .92, .20) * exp(-abs(h - .03) * 6.5) * (.10 + .90 * front);
  float leaf = cloudy(d * 3.4 + 2.), fine = cloudy(d * 10.);
  c = mix(c, vec3(.008, .028, .030), smoothstep(.55, .40, leaf + fine * .16 + h * .1) * .93);
  c = mix(c, vec3(.010, .024, .020), smoothstep(.05, -.3, h) * .9);
  c += spots(d, 6., .36, 4.) * vec3(1.9, .75, .16) * smoothstep(.45, -.1, h) * .6;
  c += spots(d + .4, 8.5, .28, 8.) * vec3(.35, .9, .45) * smoothstep(.25, -.2, h) * .3;
  c += vec3(3.4, 1.7, .6) * pow(max(0., dot(d, normalize(vec3(.35, .6, .72)))), 30.) * .7; // seen in the brass only
  return c;
}
vec3 night(vec3 d) {
  float h = d.y, m = max(0., dot(d, normalize(vec3(.42, .62, -.66))));
  vec3 c = mix(vec3(.030, .040, .110), vec3(.006, .012, .050), smoothstep(-.1, .8, h));
  float cloud = cloudy(d * vec3(2., 4., 2.) + 3.);
  c += vec3(.10, .13, .26) * smoothstep(.45, .85, cloud) * (.3 + pow(m, 6.) * 2.5);
  c += vec3(.9, 1.05, 1.5) * (pow(m, 700.) * 3. + pow(m, 22.) * .16);
  float star = h3(floor(d * 60.));
  c += smoothstep(.994, 1., star) * vec3(.7, .8, 1.) * smoothstep(.0, .3, h) * .8;
  c = mix(c, vec3(.004, .010, .016), grown(d, -.05, .42, 1.8));
  c += spots(d, 7., .30, 5.) * vec3(1., .5, .12) * smoothstep(.12, -.2, h) * .5;
  c = mix(c, vec3(.010, .010, .014), smoothstep(-.3, -.9, h));
  return c;
}
void main() {
  vec2 e = v * 2. - 1.;
  vec3 d = normalize(mid + right * e.x + up * e.y);
  vec3 c = hour < .5 ? dawn(d, 0.) : hour < 1.5 ? morning(d) : hour < 2.5 ? dusk(d) : hour < 3.5 ? night(d) : dawn(d, 1.);
  o = vec4(sqrt(clamp(c, 0., 4.) / 4.), 1.);
}`;
// pits (rg their slopes), soft clouds (b), fibres (a). It repeats
const GRAIN = `${HEAD}
${HASH}
const float N = 14.;
float pit(vec2 q) {
  vec2 i = floor(q), f = fract(q); float s = 0.;
  for (int x = -1; x < 2; x++) for (int y = -1; y < 2; y++) {
    vec2 c = vec2(x, y), k = mod(i + c, N), r = h2(k);
    float d = length(f - c - .22 - r * .56), w = .17 + .16 * h1(k + 9.);
    s = max(s, (1. - smoothstep(w * .3, w, d)) * (.5 + .5 * r.y));
  }
  return -s;
}
float loop(vec2 q, vec2 n, float seed) {
  vec2 i = floor(q), f = fract(q); f = f * f * (3. - 2. * f);
  return mix(mix(h1(mod(i, n) + seed), h1(mod(i + vec2(1, 0), n) + seed), f.x), mix(h1(mod(i + vec2(0, 1), n) + seed), h1(mod(i + 1., n) + seed), f.x), f.y);
}
void main() {
  vec2 q = v * N; float e = .06, m = pit(q);
  vec2 s = vec2(pit(q + vec2(e, 0.)) - m, pit(q + vec2(0., e)) - m) / e * .16;
  float b = .5 * loop(v * 8., vec2(8.), 1.) + .3 * loop(v * 19., vec2(19.), 4.) + .2 * loop(v * 47., vec2(47.), 7.);
  float a = .4 * loop(v * vec2(31., 2.), vec2(31., 2.), 3.) + .35 * loop(v * vec2(83., 5.), vec2(83., 5.), 5.) + .25 * loop(v * vec2(190., 9.), vec2(190., 9.), 8.);
  o = vec4(s + .5, b, a);
}`;
// The net of a wing. r: a rib is here, g: the shade of its cell, b: how thick the skin is
const VEINS = `${HEAD}
${HASH}
float line(float d, float w) { float f = fwidth(d); return smoothstep(w + f, w - f, abs(d)); }
void main() {
  float u = v.x, w = v.y, r = 0.;
  // the thick ones run out from the shoulder and bend back to the edge behind
  float fan = w + .26 * u * u * (1. - w) - .05 * sin(u * 7. + w * 5.);
  float k = pow(fan, .82) * 7.5, id = floor(k + .5), d = (k - id) / 7.5;
  r = max(r, line(d, .010 * (1.25 - u) + .0025) * step(.5, id));
  r = max(r, smoothstep(.045, .030, w)); // the strong front edge
  r = max(r, smoothstep(.986, .994, w) * .7);
  // thin ones across, each cell at its own place
  float cell = floor(k), across = u * 13. + h1(vec2(cell, 3.)) * 1.7 + .4 * sin(fract(k) * 3.14159), c = floor(across + .5);
  float here = step(.25, h1(vec2(cell, c)));
  r = max(r, line((across - c) / 13., .0028) * here * step(.10, u) * .8);
  // the dark spot at the front edge, as many of them have it
  r = max(r, smoothstep(1., .8, length((v - vec2(.66, .06)) / vec2(.045, .05))) * .9);
  vec3 s = vec3(v * vec2(5., 4.), 1.);
  float thick = cloudy(s) * .75 + .25 * soft(vec3(v * vec2(26., 14.), 4.));
  o = vec4(r, h1(vec2(cell, c + 4.)), thick, 1.);
}`;

const FACES = [
  [[1, 0, 0], [0, 0, -1], [0, -1, 0]],
  [[-1, 0, 0], [0, 0, 1], [0, -1, 0]],
  [[0, 1, 0], [1, 0, 0], [0, 0, 1]],
  [[0, -1, 0], [1, 0, 0], [0, 0, -1]],
  [[0, 0, 1], [1, 0, 0], [0, -1, 0]],
  [[0, 0, -1], [-1, 0, 0], [0, -1, 0]],
]; // prettier-ignore
// the colours of a thin skin, from short waves to long ones and round again. As they are seen, 0 to 1
const ROW = [
  [0, [0.5, 0.12, 0.7]],
  [0.1, [0.24, 0.26, 0.86]],
  [0.2, [0.05, 0.48, 0.88]],
  [0.29, [0.0, 0.7, 0.72]],
  [0.4, [0.02, 0.76, 0.34]],
  [0.5, [0.46, 0.84, 0.12]],
  [0.59, [0.95, 0.82, 0.18]],
  [0.68, [1.0, 0.6, 0.16]],
  [0.77, [1.0, 0.36, 0.16]],
  [0.86, [0.92, 0.14, 0.3]],
  [0.93, [0.72, 0.06, 0.55]],
  [1, [0.5, 0.12, 0.7]],
];

export function made(kit) {
  const { gl } = kit,
    sky = kit.program(SKY),
    grain = kit.program(GRAIN),
    veins = kit.program(VEINS);
  const f = gl.createFramebuffer();
  // a sheet that is painted once and then looked at from near and far
  function sheet(program, w, h, round) {
    const t = kit.texture(round, gl.LINEAR);
    gl.texStorage2D(gl.TEXTURE_2D, Math.floor(Math.log2(Math.max(w, h))) + 1, gl.RGBA8, w, h);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR);
    if (round) gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.REPEAT);
    gl.bindFramebuffer(gl.FRAMEBUFFER, f);
    gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, t, 0);
    gl.viewport(0, 0, w, h);
    if (program) {
      kit.use(program, {});
      kit.fill();
      gl.bindTexture(gl.TEXTURE_2D, t);
      gl.generateMipmap(gl.TEXTURE_2D);
    }
    return t;
  }
  return {
    sheet,
    colours() {
      const n = 256,
        d = new Uint8Array(n * 4);
      for (let i = 0; i < n; i++) {
        const x = i / n,
          k = ROW.findLastIndex(([a]) => a <= x),
          [a, from] = ROW[k],
          [b, to] = ROW[k + 1],
          t = (x - a) / (b - a),
          s = t * t * (3 - 2 * t);
        for (let j = 0; j < 3; j++) d[i * 4 + j] = 255 * (from[j] + (to[j] - from[j]) * s);
        d[i * 4 + 3] = 255;
      }
      const t = kit.texture(true, gl.LINEAR);
      gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA8, n, 1, 0, gl.RGBA, gl.UNSIGNED_BYTE, d);
      return t;
    },
    grain: (size) => sheet(grain, size, size, true),
    veins: (w, h) => sheet(veins, w, h, false),
    // one hour, seen all round, in six steps
    *sky(hour, size) {
      const t = gl.createTexture();
      gl.bindTexture(gl.TEXTURE_CUBE_MAP, t);
      gl.texStorage2D(gl.TEXTURE_CUBE_MAP, Math.log2(size) + 1, gl.RGBA8, size, size);
      gl.texParameteri(gl.TEXTURE_CUBE_MAP, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR);
      gl.texParameteri(gl.TEXTURE_CUBE_MAP, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
      for (let i = 0; i < 6; i++) {
        gl.disable(gl.BLEND);
        gl.disable(gl.DEPTH_TEST);
        gl.bindFramebuffer(gl.FRAMEBUFFER, f);
        gl.framebufferTexture2D(
          gl.FRAMEBUFFER,
          gl.COLOR_ATTACHMENT0,
          gl.TEXTURE_CUBE_MAP_POSITIVE_X + i,
          t,
          0,
        );
        gl.viewport(0, 0, size, size);
        const [mid, right, up] = FACES[i];
        kit.use(sky, { mid, right, up, hour });
        kit.fill();
        yield;
      }
      gl.bindTexture(gl.TEXTURE_CUBE_MAP, t);
      gl.generateMipmap(gl.TEXTURE_CUBE_MAP);
      return t;
    },
  };
}
