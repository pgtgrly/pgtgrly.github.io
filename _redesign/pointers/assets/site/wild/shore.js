/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// The flats: sky, far shore, rippled sand and the film of water that mirrors everything. The camera looks level and shifts its lens, the way you photograph birds from a hide.
import { gl, soft, Program, WHOLE, cover } from './gl.js';
export const VIEW = `uniform vec4 uCam; uniform vec2 uRes; uniform float uT; uniform sampler2D uNoise; uniform vec4 uGnd; uniform vec4 uSpot; uniform vec3 uFog; uniform float uK;
// sunlight comes through the cloud in patches; one patch is always kept for whoever is being photographed
float beam(vec2 q){ float n = textureLod(uNoise, q * vec2(.0052, .0040) + vec2(uT * .0011, 0.), 1.).r, l = smoothstep(.50, .60, n); vec2 d = (q - uSpot.xy) / uSpot.zw; l = max(l * .8, smoothstep(1.35, .55, length(d + (n - .5) * .8))); return mix(1., l, uGnd.x); }
vec3 haze(vec3 c, float z){ return mix(uFog, c, exp(-z * uGnd.w)); }`;
const SKY = `uniform vec3 uTop, uMid, uHor, uSun; uniform vec4 uSky; uniform vec4 uOrb;
float h1(vec2 p){ return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }
vec3 sky(float ax, float e, bool deep){ float k = 1. - exp(-e * uOrb.w); vec3 c = mix(uHor, uMid, smoothstep(0., .5, k)); c = mix(c, uTop, smoothstep(.35, 1., k)); float o = 1. / (e + .055); vec2 p = vec2((ax + uCam.x * .0012) * o * 1.5, o * .55); vec2 dr = vec2(uT * .004, uT * .0012);
  float a = textureLod(uNoise, p * .11 + dr, 0.).r, b = textureLod(uNoise, p * .23 + dr * 1.6 + .37, 0.).g, d = a * .68 + b * .32; float lit = textureLod(uNoise, p * .11 + dr + vec2(.018, .03), 0.).r * .68 + textureLod(uNoise, p * .23 + dr * 1.6 + .37 + vec2(.02, .035), 0.).g * .32; float cov = smoothstep(.62 - uSky.x * .34, .80 - uSky.x * .22, d), side = clamp((d - lit) * 7. + .5, 0., 1.); vec3 under = mix(uTop * .62, uMid * .8, .35), over = mix(uMid, uHor + uSun * .32 * (1. - uSky.y * 1.1), .55); c = mix(c, mix(under, over, side * side), cov * smoothstep(.0, .10, e) * min(1., uSky.x * 1.7));
  c += uSun * (uOrb.z) * (exp(-length(vec2(ax - uOrb.x, (e - uOrb.y) * 1.2)) * 9.) * .55 + smoothstep(.0135, .0120, length(vec2(ax - uOrb.x, e - uOrb.y))) * 1.6);
  if (uSky.y > 0.) { float r = textureLod(uNoise, vec2((ax + e * .16 + uCam.x * .0012) * 1.9, e * .12 + .2), 0.).g, s = textureLod(uNoise, vec2((ax + e * .16) * 9., e * .3 - uT * .03), 0.).b; c = mix(c, mix(uTop, uMid, .55), uSky.y * smoothstep(.44, .80, r) * (.62 + .38 * s) * smoothstep(.34, .02, e)); }
  if (uSky.w > 0.) { float R = length(vec2(ax - .06, e + .16)), t = (R - .245) / .030; if (t > 0. && t < 1.) { vec3 w = clamp(vec3(1.5 - abs(t - .92) * 4., 1.4 - abs(t - .55) * 4., 1.4 - abs(t - .18) * 4.), 0., 1.); w = mix(w, vec3(dot(w, vec3(.33))), .35); c += w * uSky.w * smoothstep(0., .4, t) * smoothstep(1., .6, t) * (.35 + .65 * smoothstep(.28, .0, e)); } }
  if (uSky.z > 0. && deep) { vec2 g = vec2(ax, e) * 95., i = floor(g); float s = h1(i); vec2 o2 = vec2(h1(i + 7.), h1(i + 19.)) - .5; if (s > .80) c += vec3(.8, .9, 1.) * uSky.z * smoothstep(.10, .0, length(fract(g) - .5 - o2 * .7)) * (s - .8) * 6. * (1. - cov) * smoothstep(.02, .12, e); }
  float hill = .0045 + .010 * textureLod(uNoise, vec2((ax + uCam.x * .0016) * .55, .13), 1.).r + .0022 * textureLod(uNoise, vec2((ax + uCam.x * .0016) * 6., .7), 0.).b; hill *= smoothstep(-.42, .1, sin(ax * 3.1 + uCam.x * .005 + 1.)) ; c = mix(c, mix(uTop * .55, uFog, .52), smoothstep(hill + .0012, hill - .0012, e)); return c; }`;
const LAND = `in vec2 vU; out vec4 oC; uniform sampler2D uMir, uSha, uGrit; uniform vec3 uSand; uniform vec4 uRing[10]; uniform vec4 uPool; uniform vec4 uCalm; uniform float uRip; ${VIEW}${SKY}
void main(){ vec2 s = vec2(vU.x, 1. - vU.y) * uRes; float dy = s.y - uCam.w, ax = (s.x - uRes.x * .5) / uCam.z;
  if (dy < 0.) { oC = vec4(sky(ax, -dy / uCam.z, true), 1.); return; }
  dy = max(dy, .35); float z = uCam.y * uCam.z / dy; vec2 q = vec2(uCam.x + ax * z, z); float foot = z * z / (uCam.y * uCam.z);
  vec4 big = texture(uNoise, q * vec2(.0085, .013)), m = texture(uNoise, q * .055 + .31); float level = big.r * .72 + m.r * .28 - .5; vec2 pd = (q - uPool.xy) / max(uPool.zw, vec2(.01)); float pool = uPool.z > 0. ? 1. - smoothstep(.72, 1.0, length(pd) + (m.r - .5) * .55 + (big.g - .5) * .2) : 0.; level = mix(level, .16, uPool.z > 0. ? smoothstep(2.4, 1.1, length(pd)) * .8 : 0.);
  float water = max(1. - smoothstep(-.035, .035, level - uGnd.y), pool);
  vec2 w = q * vec2(.085, .125) * uRip + (m.rg - .5) * .12 * uRip; vec4 g = texture(uGrit, w), fine = texture(uGrit, q * vec2(.46, .52) * uRip + .37); g.w = mix(g.w, fine.w, .5); g.xy = mix(g.xy, g.xy + (fine.xy - .5) * .30, exp(-foot * 9.)); float amp = uGnd.z * (1. - water) * exp(-foot * .35); vec2 n = (g.xy - .5) * 2. * amp; float ht = mix(.5, g.z, amp > 0. ? 1. : 0.); float film = clamp(water + (1. - smoothstep(.34, .70, ht + (m.g - .5) * .5)) * exp(-foot * .35) + smoothstep(.0, 1., foot) * .55, 0., 1.);
  vec2 nw = (texture(uNoise, q * vec2(.16, .34) + vec2(uT * .013, uT * .021)).ba - .5) * .10 + (texture(uNoise, q * vec2(.45, .9) - vec2(uT * .02, uT * .031)).ba - .5) * .06; nw *= film * uCalm.x * exp(-foot * .15); float crest = 0.;
  for (int i = 0; i < 10; i++) { vec4 r = uRing[i]; if (r.w <= 0.) continue; vec2 d = q - r.xy; d.y *= 1.; float l = length(d) + 1e-3, a = r.z * 2.6, x = (l - a) * 5.; float v = sin(x) * exp(-x * x * .10) * r.w * exp(-r.z * .8) / (1. + l * .25); nw += d / l * v * .42 * (.35 + .65 * film); crest += v * film; }
  n += nw; n.y *= .8; float sinT = clamp(dy / length(vec2(uCam.z, dy)), 0., 1.), fr = mix(.05, 1., pow(1. - sinT, 5.)); fr = clamp(fr * (1. + (1. - water) * -.25), 0., 1.);
  float e = abs(dy / uCam.z + n.y * .34), rx = ax + n.x * .22; vec3 R = sky(rx, e, false); vec2 off = n * vec2(26., 44.) * (uRes.y / 900.) * (.35 + 14. / z); vec4 mir = texture(uMir, vec2(s.x + off.x, uRes.y - s.y - off.y) / uRes); R = R * (1. - mir.a) + mir.rgb;
  float sun = beam(q), sh = texture(uSha, vec2(s.x, uRes.y - s.y) / uRes).a; float ndl = clamp(.84 + n.x * .40 - n.y * .62, 0., 1.6); float speck = texture(uGrit, q * 1.9).w; vec3 bed = uSand * (.80 + .34 * g.w + (speck - .5) * .9 * exp(-foot * 12.) + (big.b - .5) * .34) * mix(1., .40, film) * mix(1., .72, (1. - water) * uCalm.w); vec3 amb = mix(uMid, uHor, .5) * .62 + .04; vec3 dif = bed * (amb + uSun * sun * ndl * (1. - sh * .86));
  if (pool > 0.) { vec2 cq = q * 2.1 + nw * 9.; float ca = 0.; { vec2 i_ = cq; float c_ = 1.; for (int n_ = 0; n_ < 4; n_++) { float t_ = uT * .55 * (1. - 3.5 / float(n_ + 2)) + 11.; i_ = cq + vec2(cos(t_ - i_.x) + sin(t_ + i_.y), sin(t_ - i_.y) + cos(t_ + i_.x)); c_ += 1. / length(vec2(cq.x / (sin(i_.x + t_) / .009), cq.y / (cos(i_.y + t_) / .009)) + 1e-4); } c_ = 1.17 - pow(c_ / 4., 1.4); ca = clamp(pow(abs(c_), 8.), 0., 1.6) * .55; } float dp = smoothstep(0., 1., pool); float bowl = smoothstep(1.02, .25, length(pd) + (m.r - .5) * .4); vec3 deep = mix(bed * .82, uSand * vec3(.13, .52, .58), .25 + .68 * bowl); vec4 pe = texture(uGrit, q * .30 + n * .22); deep *= .74 + .40 * pe.z + .3 * (pe.w - .5); dif = mix(dif, deep * (amb * 1.15 + uSun * sun * (.62 + ca) * (1. - sh * .75)), dp); }
  float mirrorK = fr * mix(.34, 1., film); vec3 c = mix(dif, R, mirrorK) + uSun * sun * max(0., crest) * .28; c += uSun * sun * (1. - film) * pow(clamp(g.w, 0., 1.), 14.) * .35 * exp(-foot * 2.);
  float surf = smoothstep(.62, .80, texture(uNoise, vec2(q.x * .010 + uT * .002, uCalm.y)).r + .16 * sin(q.y * .02 - uT * .25)) ; c = mix(c, uHor * .9 + uSun * .35 * sun, uCalm.z * surf * smoothstep(9., 2., dy) * smoothstep(.6, 2., dy)); oC = vec4(haze(c, z), 1.); }`;
// two tiles baked once: weather noise, and rippled sand (slope, height, grain)
const NOISE = `in vec2 vU; out vec4 oC; uniform float uKind; float h(vec2 p, float m, float s){ p = mod(p, m); return fract(sin(dot(p + s, vec2(127.1, 311.7))) * 43758.5453123); } float v(vec2 p, float m, float s){ vec2 i = floor(p), f = fract(p); f = f * f * f * (f * (f * 6. - 15.) + 10.); return mix(mix(h(i, m, s), h(i + vec2(1, 0), m, s), f.x), mix(h(i + vec2(0, 1), m, s), h(i + vec2(1), m, s), f.x), f.y); }
float fbm(vec2 p, float m, float s){ float a = .5, r = 0.; for (int i = 0; i < 6; i++) { r += a * v(p * m, m, s + float(i) * 17.); m *= 2.; a *= .5; } return r / .984; }
float rip(vec2 p){ vec2 w = vec2(fbm(p, 4., 3.), fbm(p, 4., 9.)) - .5, w2 = vec2(fbm(p, 10., 21.), fbm(p, 10., 29.)) - .5; float t = p.y * 13. + w.x * 2.7 + w2.x * .75 + sin(p.x * 6.2831853) * .5, c = fract(t); float r = c < .68 ? smoothstep(0., .68, c) : 1. - smoothstep(.68, 1., c); return r * (.72 + .5 * w.y) + (fbm(p, 24., 40.) - .5) * .30; }
void main(){ if (uKind < .5) { oC = vec4(smoothstep(.18, .82, fbm(vU, 4., 1.)), smoothstep(.18, .82, fbm(vU, 6., 50.)), smoothstep(.2, .8, fbm(vU, 12., 90.)), smoothstep(.2, .8, fbm(vU, 12., 130.))); return; } float e = 1. / 700., a = rip(vU), x = rip(vU + vec2(e, 0.)), y = rip(vU + vec2(0., e)); vec2 n = vec2(a - x, a - y) / e * .030; oC = vec4(clamp(n * .5 + .5, 0., 1.), clamp(a, 0., 1.), fbm(vU, 170., 7.)); }`;
export class Shore {
  constructor() {
    this.land = new Program(WHOLE, LAND);
    this.bake = new Program(WHOLE, NOISE);
  }
  prepare() {
    const bake = this.bake;
    const tile = (n, kind) => {
      const t = gl.createTexture(),
        f = gl.createFramebuffer();
      gl.bindTexture(gl.TEXTURE_2D, t);
      gl.texStorage2D(gl.TEXTURE_2D, Math.log2(n) + 1, gl.RGBA8, n, n);
      gl.bindFramebuffer(gl.FRAMEBUFFER, f);
      gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, t, 0);
      gl.viewport(0, 0, n, n);
      gl.disable(gl.BLEND);
      bake.use({ uKind: kind });
      cover();
      gl.bindTexture(gl.TEXTURE_2D, t);
      gl.generateMipmap(gl.TEXTURE_2D);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
      const x = !soft && gl.getExtension('EXT_texture_filter_anisotropic');
      if (x && kind) gl.texParameterf(gl.TEXTURE_2D, x.TEXTURE_MAX_ANISOTROPY_EXT, 4);
      gl.deleteFramebuffer(f);
      return t;
    };
    this.noise = tile(soft ? 256 : 512, 0);
    this.grit = tile(soft ? 512 : 1024, 1);
    // Only the two mip chains are used for the rest of the visit.
    gl.deleteProgram(bake.p);
    this.bake = null;
  }
  draw(u) {
    gl.disable(gl.BLEND);
    this.land.use(u, { uNoise: this.noise, uGrit: this.grit });
    cover();
  }
}
