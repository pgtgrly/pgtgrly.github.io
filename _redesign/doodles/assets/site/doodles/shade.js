/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// The biro. Every pixel works out which doodle it is in and draws that part of it.
const SAME = `
uniform ivec2 uSize; const int SLOTS = 512, MAIN = 480, SMALL = 16, OWN = 511;
uvec3 mixed(ivec2 p, int c){ uvec3 v = uvec3(uint(p.x), uint(p.y), uint(c)) * 1664525u + 1013904223u; v.x += v.y * v.z; v.y += v.z * v.x; v.z += v.x * v.y; v ^= v >> 16u; v.x += v.y * v.z; v.y += v.z * v.x; v.z += v.x * v.y; return v; }
ivec3 whose(ivec2 c){ ivec2 a = (c >> 2) << 2, b = (c >> 1) << 1; if ((mixed(a, 4).x >> 8u) % 100u < 5u) return ivec3(a, 4); if ((mixed(b, 2).x >> 8u) % 100u < 34u) return ivec3(b, 2); return ivec3(c, 1); }
float rnd(uint h, int k){ return float((h >> uint(k)) & 1023u) / 1023.; }`;
export const VIEW =
  SAME +
  `
in vec2 vU; out vec4 col;
uniform ivec2 uC; uniform vec2 uF, uRes; uniform float uZ, uT, uCell, uBoil, uLife, uGrid, uFar, uDpr;
uniform sampler2D uAtlas, uHatch, uTone, uPatch; uniform vec4 uRect[2]; // name and studio pictures, in squares
uniform vec4 uCalm[12]; uniform float uQuiet[12]; uniform vec3 uMouse; uniform vec4 uRing; uniform vec4 uMine, uPick; uniform float uCats; uniform float uSay[12]; uniform vec4 uWalk[6], uWalkTo[6];
const vec3 PAPER = vec3(.984, .980, .957), BLUE = vec3(.098, .172, .588), BLACK = vec3(.086, .086, .125), RED = vec3(.785, .090, .128), GREEN = vec3(.020, .420, .255);
float box(vec2 p, vec4 r, float e){ vec2 c = (r.xy + r.zw) * .5, h = (r.zw - r.xy) * .5; vec2 d = abs(p - c) - h + e; return length(max(d, 0.)) + min(max(d.x, d.y), 0.) - e; }
// 0 where doodles may be, 1 where there are words
float calm(vec2 px, float soft, float wild){ float k = 0.; for (int i = 0; i < 12; i++) { if (uQuiet[i] <= 0.) continue; float d = box(px, uCalm[i], 26. * uDpr) + wild; k = max(k, uQuiet[i] * (1. - smoothstep(0., uSay[i] > 0. ? min(soft, 9. * uDpr) : soft, d))); } return k; }
// the picture the doodles add up to: how dark, how red, how green (both means black)
vec3 tone(vec2 p, float lod){ vec3 t = textureLod(uTone, p / vec2(uSize), lod).rgb; for (int i = 0; i < 2; i++) { vec2 q = (p - uRect[i].xy) / (uRect[i].zw - uRect[i].xy); if (q.x > 0. && q.y > 0. && q.x < 1. && q.y < 1.) { q.y = (q.y + float(i)) * .5; float s = float(textureSize(uPatch, 0).x) / (uRect[i].z - uRect[i].x) / uZ; vec4 c = textureLod(uPatch, q, max(0., log2(s))); vec2 e = min(q, 1. - q); return mix(t, c.rgb, c.a); } } return t; }
// speech bubbles: how far a pixel is from the edge of the nearest one, with its tail
float bubble(vec2 px, out float a){ float m = 1e5; a = 0.; for (int i = 0; i < 12; i++) if (uSay[i] > 0. && uQuiet[i] > 0.) { vec4 r = uCalm[i]; vec2 c = (r.xy + r.zw) * .5, h = (r.zw - r.xy) * .5, to = uRes * vec2(.5, .62) - c, n = normalize(to), e = c + n * min(h.x / max(abs(n.x), .01), h.y / max(abs(n.y), .01)) * .93; e.x = clamp(e.x, r.x + 50. * uDpr, r.z - 50. * uDpr); float L = 52. * uDpr; vec2 v = px - e, b = normalize(mix(n, vec2(0., sign(n.y)), .35)); float k = clamp(dot(v, b) / L, 0., 1.), tail = length(v - b * L * k) - mix(17., 0., k) * uDpr; float d = min(box(px, r, 30. * uDpr), tail); if (d < m) { m = d; a = uQuiet[i]; } } return m; }
vec3 pen(vec3 t){ float k = min(t.g, t.b); return mix(mix(mix(BLUE, RED, clamp(t.g - k, 0., 1.)), GREEN, clamp(t.b - k, 0., 1.)), BLACK, k); }
vec4 cubic(vec2 uv, vec2 size){ uv = uv * size - .5; vec2 i = floor(uv), f = uv - i, f2 = f * f, f3 = f2 * f, w0 = (1. - f) * (1. - f) * (1. - f) / 6., w1 = (4. - 6. * f2 + 3. * f3) / 6., w3 = f3 / 6., w2 = 1. - w0 - w1 - w3, g0 = w0 + w1, g1 = w2 + w3, a = (i - .5 + w1 / g0) / size, b = (i + 1.5 + w3 / g1) / size;
  return g0.y * (g0.x * textureLod(uAtlas, a, 0.) + g1.x * textureLod(uAtlas, vec2(b.x, a.y), 0.)) + g1.y * (g0.x * textureLod(uAtlas, vec2(a.x, b.y), 0.) + g1.x * textureLod(uAtlas, b, 0.)); }
// slot n of the drawings at q (-.5 to .5); per = how many texels one pixel covers. gives line, body for the frame wanted
vec2 slot(int n, vec2 q, float per, int f, float fat){ if (abs(q.x) > .5 || abs(q.y) > .5) return vec2(0); vec2 S = vec2(textureSize(uAtlas, 0)), uv = (vec2(n % 32, n / 32) + .5 + q * .985) / vec2(32., 16.); vec4 a = per < .6 ? cubic(uv, S) : textureLod(uAtlas, uv, max(0., log2(per))); vec2 v = f == 1 ? a.yw : a.xz; float w = clamp(per * .42, .03, .5), th = mix(.60, .30, fat); vec2 hard = smoothstep(vec2(th - w, .5 - w), vec2(th + w, .5 + w), v), easy = clamp(v * (.95 + fat * .6), 0., 1.); return mix(hard, easy, smoothstep(.8, 1.7, per)); }
void main(){
  vec2 px = vec2(gl_FragCoord.x, uRes.y - gl_FragCoord.y), q = (px - .5 * uRes) / uZ + uF, P = q + vec2(uC); ivec2 c = uC + ivec2(floor(q)); vec2 f = fract(q);
  bool on = c.x >= 0 && c.y >= 0 && c.x < uSize.x && c.y < uSize.y; float lodT = max(0., log2(float(textureSize(uTone, 0).x) / float(uSize.x) / uZ)); vec3 T = tone(P, lodT), paper = PAPER;
  // which pen the shading is done with: where two are mixed, stroke by stroke
  float mixn = textureLod(uHatch, vec2(P.x + P.y, (P.x - P.y) * 9.) * .0058, 1.).a; vec2 two = T.gb; float edge = mix(.10, .5, uFar); two = mix(smoothstep(vec2(mixn - edge), vec2(mixn + edge), two * 1.3 - .13), two, uFar); vec3 shade = pen(vec3(T.r, two)), ink = shade; float cover = 0., line = 0., white = 0.;
  // the squares on the paper
  float g = uZ * .5, ga = smoothstep(5., 12., g) * uGrid; if (ga > 0.) { vec2 h = abs(fract(q * 2. + .5) - .5) * g; float l = 1. - smoothstep(.35 * uDpr, .95 * uDpr, min(h.x, h.y)); paper = mix(paper, vec3(.62, .77, .90), l * ga * .55); }
  float quietpx = calm(px, 30. * uDpr, 6. * uDpr * sin(px.x * .031 / uDpr + px.y * .017 / uDpr));
  if (uFar < 1. && on) {
    ivec3 d = whose(c); float s = float(d.z), sp = uZ * s; vec2 mid = (vec2(d.xy - uC) + .5 * s - uF), mpx = mid * uZ + .5 * uRes, l = (q - uF - mid) / s; uvec3 h = mixed(d.xy, 8 + d.z); vec3 D = tone(vec2(d.xy) + .5 * s, lodT + max(0., log2(sp / 2.) - lodT - 6.));
    int n = int(h.x % uint(MAIN)); float amp = .035, r = 0., big = mix(.84, 1.02, rnd(h.y, 0)), live = uLife * smoothstep(16., 40., sp / uDpr), ph = rnd(h.y, 10) * 6.283, near = 0.; vec2 jit = (vec2(rnd(h.y, 20), rnd(h.z, 0)) - .5) * .15;
    // the visitor's own doodle, and the copies of it that spread
    bool mine = false; if (uMine.w > 0.) { vec2 e = vec2(d.xy) + .5 * s - uMine.xy; float far = length(e); if (d.x == int(uMine.x) && d.y == int(uMine.y)) { mine = true; amp = 0.; r = 0.; } else if (far < uMine.z && rnd(h.z, 20) < .72 * (1. - far / (uMine.z + 1.))) { mine = true; amp = .02 + far * .009; r = far * .03; } if (mine) n = OWN; }
    if (uCats > 0. && !mine) { float e = length(mpx - uRing.xy) / uDpr; if (e < uCats && rnd(h.z, 12) < .8) n = int(h.x % 6u) * 74; }
    float gone = 0.; for (int i = 0; i < 6; i++) if (uWalkTo[i].w > 0. && ivec2(uWalkTo[i].xy) == d.xy) gone = 1.;
    float turn = (rnd(h.z, 10) - .5) * (.34 + r * 2.); bool flip = (h.z >> 21u & 1u) == 1u && !mine;
    // hops: now and then by itself, near the pointer, and when a wave goes through
    float hop = 0., act = 0.; if (live > 0.) { float beat = fract(uT * .11 + ph); hop = beat < .07 ? abs(sin(beat / .07 * 6.283)) : 0.; float md = length(mpx - uMouse.xy) / uDpr; near = uMouse.z * (1. - smoothstep(20., 60. + .7 * sp / uDpr, md)); act = near; hop = max(hop, near * abs(sin(uT * 9. + ph))); }
    if (uRing.z > 0.) { float e = length(mpx - uRing.xy) / uDpr, w = exp(-pow((e - uRing.z) / 70., 2.)) * uRing.w; hop = max(hop, w * 1.3); big *= 1. - .35 * w; turn += w * 1.6 * (rnd(h.y, 5) - .5); act = max(act, w); }
    float pick = d.xy == ivec2(uPick.xy) ? uPick.w : 0.; hop = mix(hop, uPick.z, pick);
    jit.y -= hop * .075; big *= 1. + .04 * near; float squash = 1. + .06 * hop;
    float quiet = calm(mpx, max(46. * uDpr, sp * .35), 14. * uDpr * (rnd(h.z, 3) - .5) + sp * -.12); big *= max(0., 1. - quiet) * (1. - gone);
    int frame = live > 0. ? int(floor(uT * mix(uBoil, 7., max(act, pick)) + ph)) & 1 : int(h.z >> 30u) & 1;
    vec2 u = l - jit; float cs = cos(turn), sn = sin(turn); u = vec2(cs * u.x - sn * u.y, sn * u.x + cs * u.y) / max(big, .001) * vec2(squash, 1. / squash); if (flip) u.x = -u.x;
    u += amp * vec2(sin(u.y * mix(3., 9., rnd(h.x, 9)) + ph * 3.), sin(u.x * mix(3., 9., rnd(h.x, 19)) + ph * 5.));
    float per = uCell / (sp * max(big, .05)); float fat = clamp(D.r * 1.25 + (rnd(h.y, 15) - .5) * .5, 0., 1.); vec2 a = big > .03 ? slot(n, u * .985, per, frame, mix(fat, .35, smoothstep(.6, .8, D.r))) : vec2(0);
    // behind and around it: hatching, then crossed hatching, then solid scribble
    vec3 H = textureLod(uHatch, P / 8., max(0., log2(64. / uZ))).rgb; float A = (1. - quietpx), bg = max(max(H.r * smoothstep(.22, .42, T.r) * .8, H.g * smoothstep(.42, .62, T.r) * .9), H.b * smoothstep(.58, .82, T.r)) * A;
    float dark = smoothstep(.52, .62, T.r) * A, full = mix(1., 0., smoothstep(.86, .97, T.r)); // on a dark ground the drawing is what is left white
    cover = mix(bg * (1. - a.y), max(bg * (1. - a.y * full) * (1. - a.x * (1. - full)), 0.), dark); line = a.x * mix(1., full, dark);
    // each doodle has its own pen: mostly blue, now and then somebody picked up another
    float other = rnd(h.x, 14), r2 = rnd(h.y, 3); ink = pen(vec3(0., step(r2, D.gb))); if (D.r > .6 || abs(D.g - .5) > .45 && abs(D.b - .5) > .45 && D.g + D.b > .5) ink = shade; else if (D.r < .5 && D.g + D.b < .3) ink = other < .075 ? RED : other < .13 ? GREEN : other < .20 ? BLACK : ink; if (mine) ink = other < .5 ? RED : other < .75 ? GREEN : BLUE;
    // little things in the gaps between four doodles
    vec2 kq = floor(q + .5); ivec2 k = uC + ivec2(kq); if (whose(k) != whose(k - 1) && uZ > 5.) { uvec3 e = mixed(k, 77); vec2 off = (vec2(rnd(e.x, 6), rnd(e.x, 16)) - .5) * .13, mp = (kq - uF) * uZ + .5 * uRes; float w = .15 * (.75 + .6 * rnd(e.y, 0)) * (1. - calm(mp, 40. * uDpr, 0.)); if (w > .02 && rnd(e.y, 10) < .68) { float t = rnd(e.z, 0) * 6.283; vec2 v = q - kq - off; v = vec2(cos(t) * v.x - sin(t) * v.y, sin(t) * v.x + cos(t) * v.y) / (2. * w); float m = slot(MAIN + int(e.x % uint(SMALL)), v, uCell / (uZ * 2. * w), 0, .5).x; cover = mix(cover, cover * (1. - m), dark); if (m > line && dark < .5) { ink = pen(vec3(0., step(.5, D.gb))); line = m * .9; } } }
  }
  float gr = textureLod(uHatch, P / 3.1, max(0., log2(165. / uZ))).a, press = mix(1., .66 + .5 * gr, .9);
  if (uFar > 0.) { float n = rnd(mixed(c, 5).x, 3); float t = clamp(T.r * .94 + (n - .5) * .10 * (1. - uFar * .6) * step(.02, T.r), 0., 1.) * (1. - quietpx); cover = mix(cover, on ? t : 0., uFar); line *= 1. - uFar; press = mix(press, 1., uFar); }
  float cb = clamp(cover * press, 0., 1.), cl = clamp(line * press, 0., 1.); col = vec4(mix(mix(paper, mix(shade, shade * .72, clamp(cb - .8, 0., 1.)), cb * .95), ink, cl * .95), 1.);
  // doodles that got up and are walking about
  if (uFar < 1.) for (int i = 0; i < 6; i++) { if (uWalkTo[i].w <= 0.) continue; vec4 w = uWalk[i]; vec2 l = (q - w.xy) / uWalkTo[i].w; if (abs(l.x) > .7 || abs(l.y) > .7) continue; float cs = cos(w.z), sn = sin(w.z); vec2 u = vec2(cs * l.x - sn * l.y, sn * l.x + cs * l.y); float who = abs(w.w) - 1.; if (w.w < 0.) u.x = -u.x; vec2 a = slot(int(who) >> 1, u, uCell / (uZ * uWalkTo[i].w), int(who) & 1, .55); float sh = (1. - smoothstep(.0, .11, length(l * vec2(.5, 2.4) - vec2(.0, .98)))) * .16; col.rgb = mix(col.rgb, col.rgb * .7, sh); col.rgb = mix(col.rgb, PAPER, a.y); col.rgb = mix(col.rgb, uWalkTo[i].z < 1. ? BLUE : uWalkTo[i].z < 2. ? RED : uWalkTo[i].z < 3. ? GREEN : BLACK, a.x * .95); }
  float ba, bd = bubble(px + vec2(sin(px.y * .045 / uDpr), cos(px.x * .038 / uDpr)) * 1.6 * uDpr, ba); if (bd < 40. * uDpr) { float inside = (1. - smoothstep(-.7, .7, bd / uDpr)) * ba; col.rgb = mix(col.rgb, paper, inside); float w = 2.1 * uDpr, o = 1. - smoothstep(w - .7 * uDpr, w + .7 * uDpr, abs(bd + sin(px.x * .02 / uDpr + px.y * .013 / uDpr) * 1. * uDpr)); col.rgb = mix(col.rgb, BLACK, o * ba * press); }
  // the desk the sheet lies on
  if (!on) { vec2 w = P / 900., e = max(max(-P, P - vec2(uSize)), 0.); float n = textureLod(uHatch, vec2(w.x * .55, w.y * 6.), 2.).a, m = textureLod(uHatch, vec2(w.x * .21 + .3, w.y * 1.9), 2.).a, l = textureLod(uHatch, vec2(w.x * 1.4, w.y * 31.), 1.).a, seam = fract(P.y / 640. + .37);
    vec3 wood = mix(vec3(.62, .44, .28), vec3(.80, .63, .44), n * .55 + m * .45); wood *= .90 + .16 * l; wood *= mix(.55, 1., smoothstep(0., .008, min(seam, 1. - seam))); vec2 o = max(max(-(P - vec2(18., 26.)), P - vec2(18., 26.) - vec2(uSize)), 0.); wood *= 1. - .62 * exp(-length(o) / 26.) - .22 * exp(-length(o) / 110.); col.rgb = wood; }
}`;
