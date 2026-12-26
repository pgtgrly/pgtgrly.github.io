/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// The disc of hot gas round the hole, the broken ice that winds into it, and the two thin jets.
const EDGE = 17; // how far out the gas reaches

export const GAS = `
uniform vec2 uRub; // how much of the moon has come down, and from where
uniform float uJet;
const float ROUT = ${EDGE.toFixed(1)}, THICK = .042;
// the disc of hot gas. P is a place in it; returns light and how solid it is
vec4 gas(vec3 P, float lod, float H) {
  float r = length(P.xz), a = atan(P.z, P.x), z = P.y / H, lr = log(r);
  vec4 n = vec4(0.);
  float om = 7.2 * pow(r, -1.5), per = 9.;
  for (int k = 0; k < 2; k++) {
    float ph = fract(uT / per + float(k) * .5), w = 1. - abs(2. * ph - 1.), an = a / TAU - om * (ph - .5) * per * .035 - uT * .012 + float(k) * .37;
    vec2 c = vec2(an * 2. + lr * .55, lr * 1.55 + float(k) * .31);
    vec4 A = textureLod(uN, c, lod), B = textureLod(uN, vec2(an * 7. + lr * 2.1, lr * 6.3 + .4) + A.xz * .06, lod + 2.), C = textureLod(uN, vec2(an * 22. + lr * 6., lr * 21.) + B.xy * .05, lod + 3.4), D4 = textureLod(uN, vec2(an * 40. + lr * 9., lr * 74.) + C.xy * .03, lod + 4.);
    C = mix(C, D4, .45 * smoothstep(7., 12., r));
    n += w * vec4(A.x * .52 + B.x * .33 + C.x * .15, A.y * .4 + B.y * .38 + C.y * .22, A.z, B.w);
  }
  float fil = pow(clamp(n.y * 1.5 - .34, 0., 1.), 2.6), body = smoothstep(.36, .66, n.x + .10 * (n.z - .5)), edge = smoothstep(5.0, 6.5, r) * (1. - smoothstep(ROUT * .52, ROUT, r + (n.x - .5) * 13.)), up = exp(-z * z * (1.1 + 4. * n.w * n.w));
  float rho = edge * up * (.05 + .85 * body + 2.6 * fil);
  rho += .16 * smoothstep(3.2, 5.8, r) * (1. - smoothstep(5.8, 6.8, r)) * fil * up;
  return vec4(rho, .035 + 1.5 * fil * (.35 + .65 * body) + .22 * body * body, r, 1. - .72 * smoothstep(.52, .36, n.z));
}
// broken ice on its way in: one long arm of blocks winding from where the moon was down into the gas
vec4 rubble(vec3 P, float w) {
  float r = length(P.xz), a = mod(uRub.y - atan(P.z, P.x), TAU), d = log(r / (19.5 * exp(-.155 * a))) / (.045 + .012 * a), k = exp(-d * d) * smoothstep(uRub.x * 7.6, uRub.x * 7.6 - 1.4, a) * smoothstep(0., .12, a);
  vec4 c = vec4(0.);
  if (k < .02) return c;
  for (int j = 0; j < 3; j++) {
    float fj = float(j), S = 1.5 + 1.7 * fj;
    vec2 g = vec2((a + uT * .006) * 11. * S, log(r) * 11. * S + sin(a * 9. + fj * 2.) * .8 + sin(a * 23.) * .4) + fj * 7.3;
    g.x += 7. * h11(floor(g.y) + fj * 31.);
    vec2 id = floor(g);
    vec3 h = h33(vec3(id, fj + 1.));
    if (h.x > k * (.42 + .5 * h11(floor(g.x * .21) + 3.))) continue;
    vec2 f = (g - id - .3 - .4 * h.yz) * r / (11. * S);
    float R = (.016 + .30 * pow(h.y, 6.)) * (1.3 - .3 * fj), an = h.z * 6.3 + uT * .1, ca = cos(an), sa = sin(an);
    vec2 q = mat2(ca, sa, -sa, ca) * f;
    float e = max(abs(q.x) + abs(q.y) * .55, abs(q.y) * 1.25) - R, al = smoothstep(w, -w, e) * min(1., R / w);
    float lit = smoothstep(-.3, .9, -f.y / R + q.x / R * .6) * (.35 + .65 * step(.3, fract(h.z * 7.)));
    c = mix(c, vec4(mix(vec3(.05, .09, .16), vec3(1.7, 1.15, .68), lit) * (.6 + .6 * h.z), 1.), al);
  }
  return c;
}

// one crossing of the disc, k of three: T is the light that is left, L what has been gathered
void cross_disc(int k, float p, float tilt, float jit, inout vec3 L, inout float T) {
  float u = uAt(p);
  if (u <= 0.) return;
  float r = 1. / u;
  vec3 side = cos(p) * uE + sin(p) * n;
  if (uRub.x > 0. && r > 5. && r < 23.) {
    vec4 I = rubble(r * side, px * length(r * side - uE * uFar) / max(tilt, .25));
    L += T * I.a * I.rgb;
    T *= 1. - I.a;
  }
  if (r < 2.4 || (r > ROUT * 1.3 && tilt > .2)) return;
  float half_ = asin(clamp(2.3 * THICK / max(tilt, .02), 0., .92)), way = cross(uE, n).y;
  int steps = k == 0 ? 14 : k == 1 ? 7 : 2;
  for (int i = 0; i < 14; i++) {
    if (i >= steps || T < .02) break;
    float f = (float(i) + (k == 2 ? .5 : jit)) / float(steps) * 2. - 1., pp = p + half_ * f, uu = uAt(pp);
    if (uu <= 0.) continue;
    float rr = 1. / uu;
    if (rr > ROUT * 1.05 || rr < 3.1) continue;
    vec3 P = rr * (cos(pp) * uE + sin(pp) * n);
    float H = THICK * rr;
    if (abs(P.y) > H * 2.3) continue;
    float lod = clamp(log2(px * length(P - uE * uFar) / (rr * .0013)) - .8 + float(k) * 1.5, 0., 7.);
    vec4 G = gas(P, lod, H);
    if (G.x < .004) continue;
    // the gas races round: towards you it is bluer and brighter, away from you redder and dimmer
    float om = pow(rr, -1.5), ut = rr > 3.4 ? 1. / sqrt(1. - 3. / rr) : 2.9, gd = min(1. / (ut * max(E - om * Lz * way, .08)), 1.9);
    float Tk = 4300. * pow(6. / rr, .7), ds = rr * half_ * 2. / float(steps) / max(H, .001) * .5;
    vec3 c = heat(Tk * gd) * G.y * pow(gd, 2.4) * pow(6.4 / rr, 1.5) * 1.5 * G.w;
    if (k == 2) c *= pow(clamp(.0022 / px, 0., 1.), 2.);
    float ab = 1. - exp(-G.x * ds * 1.15);
    L += T * ab * c;
    T *= 1. - ab;
  }
}
vec3 jets(float tilt) {
  vec3 c = vec3(0.);
  if (uJet > 0.) for (int k = 0; k < 2; k++) {
    float sg = k == 0 ? 1. : -1., pj = atan(n.y * sg, uE.y * sg);
    if (pj < 0.) pj += TAU;
    float u = uAt(pj);
    if (u <= 0.) continue;
    float r = 1. / u, off = r * sqrt(max(0., 1. - tilt * tilt)), w = .12 + .045 * r;
    vec4 nz = texture(uN, vec2(r * .035 - uT * .11, off / w * .10 + sg * .3));
    float j = exp(-off * off / (w * w)) * smoothstep(2.2, 6., r) * exp(-r * .10) * (.35 + 1.5 * nz.y * nz.x);
    c += vec3(.30, .55, 1.) * j * uJet * .75;
  }
  return c;
}
`;
