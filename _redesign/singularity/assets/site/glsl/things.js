/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// Things that fly round the hole: the bomb, the letters, an app's picture made of gas, and Botch and Fetch.
// Each is met where a ray passes closest to it, so the bent light does with them what it does with the stars:
// a second small picture on the far side of the hole, and a whole ring when one is straight behind it.
import { CELLS, LAYER } from '../space/letters.js';

export const THINGS = 16; // room for that many
export const ROPE = 14; // points along the line that the bomb hangs on
export const KIND = { bomb: 0, letter: 1, late: 2, mark: 3, crew: 4 };

export const FLY = `
uniform int uCount;
uniform vec4 uWhere[${THINGS}]; // where, and how large
uniform vec4 uIs[${THINGS}]; // which kind, which one of them, how red the hole makes it, how bright
uniform vec4 uHow[${THINGS}]; // turned two ways, drawn out towards the hole, and the hand of its clock
uniform vec4 uRope[${ROPE}]; // on the screen: place, brightness, width
uniform float uRopes;
uniform sampler2D uCrew, uMarks;

float seg(vec2 p, vec2 a, vec2 b) {
  vec2 q = p - a, v = b - a;
  return length(q - v * clamp(dot(q, v) / dot(v, v), 0., 1.));
}
float star6(vec2 p, float r) {
  float d = 9.;
  for (int i = 0; i < 3; i++) {
    float a = float(i) * PI / 3. + PI / 6.;
    vec2 v = vec2(cos(a), sin(a));
    d = min(d, length(p - v * clamp(dot(p, v), -r, r)) - r * .34);
  }
  return d;
}
void over(inout vec4 under, vec3 c, float a) {
  under = vec4(mix(under.rgb, c, a), max(under.a, a));
}
// a clock with ten seconds on it. turns: how often the hand has been round
vec3 dial(vec2 q, float turns, float aw) {
  float r = length(q), a = fract(atan(q.x, q.y) / TAU), hand = fract(turns), mark = abs(fract(a * 10. + .5) - .5) * r * .628;
  vec3 c = vec3(.86, .83, .72);
  c = mix(c, vec3(1., .24, .03), smoothstep(.01, 0., a - hand) * smoothstep(.80 + aw, .80 - aw, r));
  c = mix(c, vec3(.05, .05, .08), smoothstep(aw, -aw, mark - .035) * step(.74, r));
  vec2 tip = vec2(sin(hand * TAU), cos(hand * TAU)) * .72;
  return mix(c, vec3(.03, .03, .06), smoothstep(aw, -aw, min(seg(q, vec2(0.), tip) - .055, r - .13)));
}
vec4 bomb(vec2 l, vec3 to, float blink, float turns, float aw) {
  float q2 = dot(l, l);
  vec3 N = vec3(l, sqrt(max(0., 1. - q2))), Li = normalize(vec3(to.xy, to.z * .6 + .25));
  float lit = max(dot(N, Li), 0.), shine = pow(max(dot(reflect(vec3(0., 0., -1.), N), Li), 0.), 38.);
  vec3 c = vec3(.012, .012, .016) + vec3(1., .55, .26) * (lit * lit * .16 + shine * 2.6);
  c += vec3(.5, .7, 1.) * .3 * pow(1. - N.z, 3.) + vec3(.6, .75, 1.) * .35 * smoothstep(.13, .06, length(l - vec2(-.56, .60)));
  vec4 b = vec4(c, smoothstep(1. + aw, 1. - aw, sqrt(q2)));
  float face = length(l) - .62;
  b.rgb = mix(b.rgb, vec3(.42, .20, .07), smoothstep(aw, -aw, face - .07));
  b.rgb = mix(b.rgb, dial(l / .62, turns, aw * 1.6) * 1.15, smoothstep(aw, -aw, face));
  float cap = max(abs(dot(l, vec2(.55, .835)) - 1.05) - .13, abs(dot(l, vec2(.835, -.55))) - .30);
  float fuse = min(seg(l, vec2(.62, .95), vec2(.86, 1.34)), seg(l, vec2(.86, 1.34), vec2(1.18, 1.52))) - .075;
  float star = star6(l - vec2(1.42, 1.72), .30), glow = exp(-max(star, 0.) * 5.5) * blink;
  over(b, vec3(.15, .10, .066), smoothstep(aw, -aw, cap) * (1. - b.a));
  over(b, vec3(.34, .22, .12), smoothstep(aw, -aw, fuse) * (1. - b.a * .3));
  over(b, vec3(1., .82, .55) * (2.5 + 5. * blink), smoothstep(aw, -aw, star));
  b.rgb += vec3(1., .82, .55) * glow * .9 * step(0., star);
  b.a = max(b.a, clamp(glow * .55, 0., 1.));
  return b;
}
// a block with a letter cut into its face, turning in the light of the hole
vec4 block(vec2 l, vec3 to, vec2 turned, float cell, bool late, float aw) {
  float a = cos(turned.x), b = sin(turned.x), c = cos(turned.y), d = sin(turned.y);
  mat3 M = mat3(a, 0., -b, 0., 1., 0., b, 0., a) * mat3(1., 0., 0., 0., c, d, 0., -d, c);
  vec3 p = vec3(l, 1.6) * M, v = vec3(0., 0., -1.) * M, box = vec3(.66, .66, .16), q;
  float s = 0., e = 0., near = 9.;
  for (int i = 0; i < 14; i++) {
    q = abs(p + v * s) - box;
    e = length(max(q, 0.)) + min(max(q.x, max(q.y, q.z)), 0.) - .2;
    near = min(near, e);
    if (e < .004 || s > 3.2) break;
    s += e;
  }
  float al = smoothstep(aw, -aw, near - aw);
  if (al < .003) return vec4(0.);
  p += v * s;
  vec3 N = normalize(max(abs(p) - box, 0.) * sign(p) + 1e-5), L = to * M;
  float lit = max(dot(N, L), 0.), shine = pow(max(dot(reflect(v, N), L), 0.), 18.);
  vec3 body = late ? vec3(.72, .88, 1.) : vec3(1., .56, .05);
  float ink = texture(uWords, vec3((p.x * .60 + .5 + cell) / ${CELLS}., p.y * .30 + .5, ${LAYER.tiles}.)).r * 2. - 1.;
  float cut = step(.3, p.z) * step(max(abs(p.x), abs(p.y)), .82) * smoothstep(-max(.05, aw * 2.), max(.05, aw * 2.), ink);
  vec3 col = body * (.46 + vec3(1., .80, .58) * 1.35 * lit + .12 * N.y) + vec3(1., .85, .66) * shine * .7;
  col += body * vec3(.3, .4, .6) * pow(1. - abs(dot(N, v)), 2.) * .6;
  return vec4(mix(col, vec3(.010, .014, .05), cut), al);
}
// an app's own picture, out of the same hot gas as the disc
vec4 gasmark(vec2 l,float cell,float kind) {
  vec2 t = l * .5 + .5;
  if (min(t.x, t.y) < .01 || max(t.x, t.y) > .99) return vec4(0.);
  float d = texture(uMarks, vec2((t.x + cell) * .5, t.y)).r * 2. - 1., in_ = smoothstep(-.06, .10, d);
  vec2 flow = l * vec2(.35, 1.1) + vec2(uT * .02, d * .25);
  vec3 gas=vec3(1.,.8,.52);
  if(kind==1.){
    flow.x=abs(l.x)*.54+uT*.062;
    gas=vec3(1.46,.31,.16);
  }else if(kind==2.){
    flow=vec2(atan(l.y,l.x)*.21-uT*.048,length(l)*.84+d*.12);
    gas=vec3(.69,.48,1.57);
  }else if(kind==3.){
    flow.y+=uT*.077;
    gas=vec3(.21,1.02,1.42);
  }
  vec4 a = textureLod(uN, flow * .5, 1.), b = textureLod(uN, flow * 1.9 + a.xz * .2, 1.);
  float thread = pow(clamp(b.y * 1.5 - .3, 0., 1.), 2.);
  vec3 c = heat(4300. + 2600. * thread) * (.34 + 1.7 * thread + .5 * a.x) * in_;
  c*=mix(gas,vec3(1.),thread*.65);
  float edge=(d-.06)*8.;
  c+=mix(gas,vec3(1.),.58)*exp(-edge*edge)*1.68;
  float halo = smoothstep(-1., 0., d) * .16 * (1. - in_);
  return vec4(c+gas*halo*.96, max(in_ * .94, halo));
}
vec4 crew(vec2 l, float cell) {
  vec2 t = l * .5 + .5;
  if (min(t.x, t.y) < .01 || max(t.x, t.y) > .99) return vec4(0.);
  vec4 c = texture(uCrew, vec2((t.x + cell) * .5, t.y));
  return vec4(c.rgb / max(c.a, 1e-3), c.a);
}
// what stands before the first crossing of the disc, between the first two, and behind; the nearest thing comes first in the list
void fly(float first, out vec4 held[3]) {
  held[0] = held[1] = held[2] = vec4(0.);
  vec3 way = cross(uE, n);
  for (int i = 0; i < uCount; i++) {
    vec4 O = uWhere[i], B = uIs[i], F = uHow[i];
    float ro = length(O.xyz);
    vec3 od = O.xyz / ro;
    if (ro * abs(dot(od, way)) > O.w * (B.x < .5 ? 3.2 : 1.5) * max(F.z, 1.)) continue;
    float at = atan(dot(n, od), dot(uE, od)), ahead = smoothstep(.75, .35, acos(clamp(dot(uE, od), -1., 1.)));
    if (ahead > 0.) at = mix(at, asin(min(1., uFar * sin(th) / ro)) - th, ahead); // right before the hole: where this ray is as near to it as the thing
    if (at < 0.) at += TAU;
    float u = uAt(at), u2 = uAt(at + .02);
    if (u <= 0. || u2 <= 0.) continue;
    float r = 1. / u;
    if (abs(r - ro) > ro * .8) continue;
    // the ray near the thing, as a straight line, and the place on the thing where it goes by
    vec3 up = cos(at) * uE + sin(at) * n, on = -sin(at) * uE + cos(at) * n, T = normalize((1. / u2 - r) / .02 * up + r * on);
    vec3 M = up * r - O.xyz;
    M -= dot(M, T) * T;
    vec3 Y = normalize(uU - dot(uU, T) * T), X = cross(T, Y), to = vec3(dot(-od, X), dot(-od, Y), dot(od, T));
    vec2 l = vec2(dot(M, X), dot(M, Y)) / O.w;
    if (F.z > 1.) { // drawn out along the way in, and thinner for it
      vec2 g = normalize(to.xy + 1e-5);
      l = g * dot(l, g) / F.z + vec2(-g.y, g.x) * dot(l, vec2(-g.y, g.x)) * sqrt(F.z);
    }
    float aw = px * length(O.xyz - uE * uFar) / O.w * 1.2 + .004;
    vec4 c;
    if (B.x < .5) c = bomb(l, to, B.y, F.w, aw);
    else if (B.x < 2.5) c = block(l, to, F.xy, B.y, B.x > 1.5, aw);
    else if (B.x < 3.5) c = gasmark(l,B.y,F.w);
    else c = crew(l, B.y);
    if (c.a < .003) continue;
    c.rgb *= vec3(pow(B.z, 1.4), pow(B.z, 3.), pow(B.z, 4.6)) * B.w;
    int k = at < first ? 0 : at < first + PI ? 1 : 2;
    held[k] += (1. - held[k].a) * vec4(c.rgb * c.a, c.a);
  }
}
// the line between the two clocks
vec4 rope() {
  vec4 best = vec4(0.);
  float near = 9.;
  if (uRopes > 0.) for (int i = 1; i < ${ROPE}; i++) {
    vec4 a = uRope[i - 1], b = uRope[i];
    vec2 q = s0 - a.xy, v = b.xy - a.xy;
    float k = clamp(dot(q, v) / max(dot(v, v), 1e-6), 0., 1.), d = length(q - v * k), w = mix(a.w, b.w, k), one = 2. / uRes.y;
    if (d - w < near) {
      near = d - w;
      best = vec4(mix(vec3(1., .30, .10), vec3(1., .86, .66), mix(a.z, b.z, k)) * (.25 + .95 * mix(a.z, b.z, k)), smoothstep(one, -one * .5, near) * uRopes);
    }
  }
  return best;
}
`;
