/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// What the moon is made of: the ground, the broken plates with their layers, clear slabs that carry words.
import { SPAN } from './moon-bake.js';

export const SHADE = `
vec3 ice_ground(Hit H, vec3 X, mat3 M, vec3 V, vec3 L) {
  vec3 Ll = transpose(M) * L, Vl = transpose(M) * V;
  float w = px * H.t;
  vec3 u = normalize(H.p);
  vec2 q = sheet(u);
  float e = max(w * 1.2, .00035);
  float g = max(w, .75 / uGrid);
  vec2 sl = vec2(land(q + vec2(g, 0.), w) - land(q - vec2(g, 0.), w), land(q + vec2(0., g), w) - land(q - vec2(0., g), w)) / (2. * g);
  float k = max(w, uCut.z * .0040), h0 = fine(q, w) - .0010 * prints(q);
  if (cutd(q) > -.95) sl += vec2(cuts(q + vec2(k, 0.)) - cuts(q - vec2(k, 0.)), cuts(q + vec2(0., k)) - cuts(q - vec2(0., k))) / (2. * k);
  sl += (vec2(fine(q + vec2(e, 0.), w) - .0010 * prints(q + vec2(e, 0.)), fine(q + vec2(0., e), w) - .0010 * prints(q + vec2(0., e))) - h0) / e;
  vec3 tx = normalize(vec3(1., 0., 0.) - u * u.x), ty = normalize(vec3(0., 0., -1.) + u * u.z);
  vec3 n = normalize(u - tx * sl.x - ty * sl.y), N = M * n;
  vec4 rl = textureLod(uRel, q / ${SPAN * 2} + .5, max(0., log2(w / .00176)));
  vec4 nz = textureLod(uN, q * 1.7, max(0., log2(w * 870.)));
  float cd = cutd(q), in_ = smoothstep(-.02, .2, cd);
  float s = dot(u, Ll) > -.12 ? sun(H.p + n * w, X, Ll, L, w) : 0.;
  float dl = max(0., (dot(n, Ll) + .05) / 1.05);
  float bt = w < .002 ? prints(q) : 0.;
  vec3 alb = mix(vec3(.56, .70, .84), vec3(.90, .95, 1.), smoothstep(.3, .7, nz.x));
  alb = mix(alb, vec3(.30, .42, .54), rl.y * .65);
  alb = mix(alb, vec3(.42, .43, .46) * (.6 + rl.z), step(.05, rl.z) * .28);
  alb = mix(alb, vec3(.24, .36, .50), rl.w * .7);
  alb *= (.8 + .4 * nz.z) * (1. - .5 * bt);
  vec3 c = alb * (DAY * 2.5 * dl * s * (1. - .8 * in_) + COLD * (.55 + .45 * n.y) * (1. - .80 * in_) + lampOn(X, N) * (1. + in_));
  float gr = 1. - max(dot(n, -Vl), 0.), fr = .03 + .97 * pow(gr, 5.);
  vec3 R = reflect(V, normalize(mix(N, M * u, rl.w * .75)));
  c += ring(X, R, .25) * fr * (.35 + .9 * rl.w) * mix(.35, 1., s) * step(0., dot(R, M * u)) * .55;
  float sp = pow(max(dot(reflect(V, N), L), 0.), 22.);
  c += WARM * 2.5 * sp * s * .55;
  // the hole's light comes up through the clear ice at the bottom of the letters
  c += smoothstep(.04, .3, cd) * vec3(1., .52, .17) * (.16 + .9 * nz.y * nz.x);
  c += vec3(.05, .20, .34) * rl.y * .10 + in_ * vec3(.02, .10, .17) * .22 * smoothstep(.22, .02, cd);
  vec3 gl = h33(floor(H.p * 2600.));
  c += WARM * 3. * step(.9965, gl.x) * s * smoothstep(.0009, .0002, w) * gl.y;
  return c;
}
vec3 shade(Hit H, vec3 V) {
  vec4 c0 = cell(H.id, 0), a1 = cell(H.id, 1), a2 = cell(H.id, 2), a3 = cell(H.id, 3), a4 = cell(H.id, 4), a5 = cell(H.id, 5);
  mat3 M = mat3(a1.xyz, a2.xyz, a3.xyz);
  vec3 X = c0.xyz + M * (H.p - a4.xyz), L = normalize(uSide - uE * uFar - X), Ll = transpose(M) * L, Vl = transpose(M) * V, c;
  float w = px * H.t;
  if (H.kind < .5) return ice_ground(H, X, M, V, L);
  float np = a2.w, glass = a4.w, edge = 9.;
  vec3 pf = H.p + Vl * H.thick;
  float eb = 9.;
  for (int i = 0; i < 12; i++) {
    if (float(i) >= np) break;
    vec4 P = cell(H.id, 6 + i);
    float k = P.w - dot(P.xyz, H.p);
    if (k > 1e-5 + .0008 * c0.w) edge = min(edge, k);
    k = P.w - dot(P.xyz, pf);
    if (k > .002 * c0.w) eb = min(eb, k);
  }
  float S = H.kind > 1.5 ? .9 : .30 / c0.w;
  vec3 q = H.p + a1.w * .37, nz = tri(q, H.n, S, w), n = rough(q, H.n, S * 2.3, w, H.kind > 1.5 ? .05 : .16);
  float text = 0., cd = -1.;
  if (a5.x > 0. && H.n.z > .8) {
    vec2 b = abs(H.p.xy) - a5.xy;
    text = 1. - smoothstep(-.004, .034, max(b.x, b.y) + (nz.y - .5) * .02);
    if (a5.z > 0.) {
      vec2 t = H.p.xy / a5.xy * .5 + .5;
      if (min(t.x, t.y) > 0. && max(t.x, t.y) < 1.) cd = textureLod(uWords, vec3(t, a5.z), 0.).r * 2. - 1.;
      text = 0.;
    }
  }
  float bev = smoothstep(.055 * c0.w, 0., edge);
  n = normalize(mix(n, H.n, text * .7));
  vec3 N = M * n;
  float dl = max(0., (dot(N, L) + .10) / 1.10);
  bool inner = H.kind > 1.5;
  float dep = inner ? 1. - length(H.p) : 0.;
  vec3 alb = mix(vec3(.22, .36, .52), vec3(.60, .76, .90), smoothstep(.25, .75, nz.x));
  if (glass > .9) alb *= .55;
  if (inner) {
    float st = textureLod(uN, vec2(dep * 5. + nz.z * .05, .37), 1.).x;
    alb = mix(alb, vec3(.90, .94, 1.), smoothstep(.05, .0, dep)) * (.55 + .8 * st);
  }
  if (glass < .1) alb = vec3(.38, .39, .42) * (.5 + nz.x);
  float self = 1.;
  if (!inner && glass < .1 && uLift < .4) self = sun(transpose(uMm) * (X - uMc) * 1.004, X + L * c0.w * 1.2, transpose(uMm) * L, L, w * 3.);
  if (glass > .9) alb = mix(alb, vec3(.88, .94, 1.), smoothstep(.25, .6, H.n.y));
  c = alb * (DAY * 2.5 * dl * self + COLD * (.7 + .4 * N.y) + lampOn(X, N) * (1. - text));
  c += alb * vec3(.45, .62, .9) * bev * (.10 + .5 * dl) * (1. - .6 * text);
  if (glass > .1) {
    float th = H.thick / c0.w * (glass > .9 ? 3.6 + 5. * (nz.z - .4) : 1.);
    if (cd > 0.) th *= mix(1., .05, smoothstep(0., .12, cd));
    vec3 bent = normalize(V - N * .22);
    vec3 behind = ring(X, bent, .55);
    vec3 thru = exp(-th * vec3(3.4, 2.0, 1.55) * 1.6) * (.7 + .6 * nz.y);
    c = c * (1. - .35 * glass) + behind * thru * glass * .85 * (1. - .9 * text);
    c += WARM * exp(-th * 5.) * max(0., dot(V, L)) * glass * .5 * (1. - text);
    c += (behind * .35 + vec3(.05, .12, .22)) * smoothstep(.03 * c0.w, 0., eb) * exp(-th * 1.2) * glass * (1. - text);
    if (cd > -.5 && a5.z > 0.) {
      vec2 g = vec2(textureLod(uWords, vec3((H.p.xy + vec2(.004, 0.)) / a5.xy * .5 + .5, a5.z), 0.).r, textureLod(uWords, vec3((H.p.xy + vec2(0., .004)) / a5.xy * .5 + .5, a5.z), 0.).r) * 2. - 1. - cd;
      float wall = smoothstep(.24, .0, cd) * smoothstep(-.02, .03, cd);
      c *= mix(1., .35, smoothstep(0., .1, cd));
      c += smoothstep(0., .16, cd) * (behind * .55 + vec3(1., .66, .34) * (.20 + .42 * nz.y * nz.x * 2.));
      c += wall * vec3(1., .85, .62) * max(0., dot(normalize(g + 1e-5), vec2(.3, -.95))) * .8;
      c += vec3(.3, .6, .75) * smoothstep(-.14, 0., cd) * step(cd, 0.) * .22;
    }
    c = mix(c, c * .22 + vec3(.004, .012, .024), text * .92);
  } else if (inner) {
    float th = H.thick;
    c += vec3(.04, .16, .30) * exp(-dep * 2.) * .35 + ring(X, V, .8) * exp(-th * vec3(16., 8., 5.5)) * vec3(.8, .95, 1.1) * .8;
  }
  float fr = .04 + .96 * pow(1. - max(dot(n, -Vl), 0.), 5.);
  c += ring(X, reflect(V, N), .45) * fr * .6 * (1. - .85 * text) * self;
  vec3 red = vec3(pow(a5.w, .8), pow(a5.w, 1.6), pow(a5.w, 2.6));
  return c * red;
}
`;
