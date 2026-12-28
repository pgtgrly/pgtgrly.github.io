/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// The animals. Every one is a flat shape worked out as distances (white, black outline), given a place, an axis and a side, so it can stand, bank, flap or lie down. Being distances, they go soft out of focus the way a long lens does it.
import { gl, Program, Sheet } from './gl.js';
import { VIEW } from './shore.js';
export const KIND = {
  arrow: 0,
  hand: 1,
  beam: 2,
  star: 3,
  cross: 4,
  wait: 5,
  glass: 6,
  post: 7,
  no: 8,
  egg: 9,
  bomb: 10,
  stretch: 11,
  dot: 12,
  track: 13,
  weed: 14,
  burst: 15,
  robot: 16,
  dog: 17,
  shell: 18,
};
const SIZE = 20;
const VS = `in vec4 aA, aB, aC, aD, aE; out vec2 vP; out vec3 vW; flat out vec4 vD, vE; flat out float vK, vPx; out float vLit; out vec2 vS; flat out vec2 vFace; ${VIEW}
uniform vec4 uSunDir; uniform float uPass; uniform vec2 uFocus;
const vec4 BOX[19] = vec4[19](vec4(0., .33, 0., 1.), vec4(-.52, .52, -.12, 1.06), vec4(-.20, .20, 0., 1.), vec4(-.5, .5, -.5, .5), vec4(-.5, .5, -.5, .5), vec4(-.5, .5, -.5, .5), vec4(-.40, .40, 0., 1.), vec4(-.12, .12, 0., 1.), vec4(-.5, .5, -.5, .5), vec4(-.40, .40, 0., 1.), vec4(-.50, .85, -.02, 1.45), vec4(-1., 1., -.3, .3), vec4(-.5, .5, -.5, .5), vec4(-.5, .5, -.5, .5), vec4(-.5, .5, 0., 1.), vec4(-.55, .55, -.55, .55), vec4(-.44, .52, 0., 1.22), vec4(-.40, .56, 0., 1.16), vec4(-.5,.5,-.5,.5));
void main(){ int v = gl_VertexID, half_ = v / 6; vec2 c = vec2[6](vec2(0, 0), vec2(1, 0), vec2(0, 1), vec2(0, 1), vec2(1, 0), vec2(1, 1))[v % 6]; float kind = floor(aC.w + .5); vK = kind; vD = aD; vE = aE; vec4 b = BOX[int(kind)]; bool bird = kind < .5;
  if (half_ == 1 && !bird) { gl_Position = vec4(9., 9., 9., 1.); return; }
  float z0 = aA.z, px = uCam.z * aA.w / max(z0, .5) * uK, coc = uFocus.y * abs(1. - uFocus.x / max(z0, .5)) * uRes.y / 900. * uK; vPx = max(.55, min(coc, px * .42)); float m = (vPx * 1.3 + 1.5) / px;
  vec2 p = vec2(mix(b.x - (bird ? .012 : m), b.y + m, c.x), mix(b.z - m, b.w + m, c.y)); vP = p; vec3 f = aB.xyz, s = aC.xyz, up = cross(f, s); float side = half_ == 0 ? 1. : -1.; vec3 dir = s; if (bird) dir = s * side * cos(aB.w) + up * sin(aB.w); vec3 w = aA.xyz + aA.w * (f * p.y + dir * p.x); vW = w;
  vec3 n = bird ? cross(f, dir) * side : up; vec3 eye = normalize(vec3(uCam.x, uCam.y, 0.) - w); float fd = dot(n, eye); vFace = vec2(fd, dot(n, normalize(uSunDir.xyz)));
  vLit = beam(vec2(w.x + uSunDir.x * w.y * .5, w.z)); if (uPass > 1.5) { w = vec3(w.x - uSunDir.x / uSunDir.y * w.y, 0., w.z - uSunDir.z / uSunDir.y * w.y); } if (uPass > .5 && uPass < 1.5) w.y = -w.y;
  if (z0 < .8 || w.z < .4) { gl_Position = vec4(9., 9., 9., 1.); return; }
  vec2 sc = vec2(uRes.x * .5 + uCam.z * (w.x - uCam.x) / w.z, uCam.w + uCam.z * (uCam.y - w.y) / w.z); vS = sc; gl_Position = vec4(sc.x / uRes.x * 2. - 1., 1. - sc.y / uRes.y * 2., 0., 1.); }`;
export const SHAPES = `float cap(vec2 p, vec2 a, vec2 b, float r){ vec2 d = b - a; return length(p - a - d * clamp(dot(p - a, d) / max(dot(d, d), 1e-6), 0., 1.)) - r; } float bx(vec2 p, vec2 c, vec2 h, float r){ p = abs(p - c) - h + r; return length(max(p, 0.)) + min(max(p.x, p.y), 0.) - r; } float seg(vec2 p, vec2 a, vec2 b){ return cap(p, a, b, 0.); } float smin(float a, float b, float k){ float h = max(k - abs(a - b), 0.) / k; return min(a, b) - h * h * k * .25; }
float arrow(vec2 p){ p.x = abs(p.x); vec2 T = vec2(0., 1.), B = vec2(.307, .262), N = vec2(.066, .362), E = vec2(.066, 0.); float d = min(min(seg(p, T, B), seg(p, B, N)), min(seg(p, N, E), seg(p, E, vec2(0.)))); float up = 1. - p.x * (.738 / .307), lo = p.x > .066 ? .362 - (p.x - .066) * (.100 / .241) : 0.; return (p.y < up && p.y > lo && p.x < .307) ? -d : d; }
float tri(vec2 p, vec2 tip, vec2 dir, float l, float w){ vec2 q = tip - p; float a = dot(q, dir), b = abs(dot(q, vec2(-dir.y, dir.x))); return max(a - l, (b - a * w / l) * l / length(vec2(l, w))); }`;
const FS = (
  glass,
) => `in vec2 vP; in vec3 vW; flat in vec4 vD, vE; flat in float vK, vPx; in float vLit; in vec2 vS; flat in vec2 vFace; out vec4 oC; ${VIEW}${SHAPES}
uniform vec3 uMid, uHor, uSun, uTop; uniform float uPass; uniform sampler2D uGlyph, uShell; uniform vec4 uInk; ${glass ? 'uniform sampler2D uSee;' : ''}
void main(){ if (vW.y < (vK == 10. && uPass < .5 ? -1.4 : -.012) && vK != 3. && vK != 13.) discard; if (uPass < .5 && vK == 6. && ${glass ? 'false' : 'true'}) discard; int k = int(vK + .5); vec2 p = vP; float fw = length(vec2(length(dFdx(p)), length(dFdy(p)))) * .7071, e = fw * vPx, t = max(.052, min(.076, fw * .9)), A = vE.x; vec3 col = vec3(0.); float cov = 0., white = 0., soft_ = 0.; vec3 base = vec3(.93, .935, .93); float inner = 0., eyes = 1e3;
  float d = 1e3;
  if (k == 0) d = arrow(p);
  else if (k == 1) { float a = vD.x; vec2 K = vec2(-.105, .47), I = K + vec2(sin(a), cos(a)) * (.44 - .30 * vD.w); float cl = vD.y; float palm = bx(p, vec2(.055, .30), vec2(.255, .225), .13); d = min(palm, bx(p, vec2(.06, .06), vec2(.185, .14), .05)); d = min(d, cap(p, K, I, .078)); d = min(d, cap(p, vec2(.055, .44), vec2(.055, .545 + cl * .20), .076)); d = min(d, cap(p, vec2(.19, .43), vec2(.192, .520 + cl * .17), .073)); d = min(d, cap(p, vec2(.305, .37), vec2(.312, .455 + cl * .12), .062)); d = min(d, cap(p, vec2(-.16, .22), vec2(-.36, .43 + .05 * sin(vD.z * .7)), .075)); inner = min(min(seg(p, vec2(.120, .36), vec2(.120, .52)), seg(p, vec2(.254, .35), vec2(.254, .49))), min(seg(p, vec2(-.02, .36), vec2(-.022, .50)), seg(p, vec2(-.10, .135), vec2(.21, .135)))) - t * .42;
    float L = vD.z; float legs = 1e3; for (int i = 0; i < 3; i++) { float fi = float(i), u = sin(L + fi * 2.1) * .045, h = max(0., cos(L + fi * 2.1)) * .05; vec2 r = vec2(.20 + fi * .02, .10 - fi * .035); legs = min(legs, min(seg(p, r, vec2(.36 + fi * .045 + u, .08 - fi * .02 + h)), seg(p, vec2(.36 + fi * .045 + u, .08 - fi * .02 + h), vec2(.41 + fi * .03 + u, -.075)))); legs = min(legs, min(seg(p, vec2(-.10 - fi * .02, r.y), vec2(-.26 - fi * .045 - u, .08 - fi * .02 + h)), seg(p, vec2(-.26 - fi * .045 - u, .08 - fi * .02 + h), vec2(-.31 - fi * .03 - u, -.075)))); } soft_ = 1. - smoothstep(-e, e, legs - .017); }
  else if (k == 2) { float bend = vD.y * p.y * p.y; p.x -= bend; vec2 q = vec2(abs(p.x), p.y); float c = min(cap(q, vec2(0., .03), vec2(0., .97), .017), min(cap(q, vec2(0., .955), vec2(.125, .985), .017), cap(q, vec2(0., .045), vec2(.125, .015), .017))); d = c - .030; white = -1.; inner = c; A *= vD.x; }
  else if (k == 3) { vec2 q = p; float r = length(q), an = atan(q.y, q.x) + vD.x * r * r * 2.2; q = r * vec2(cos(an), sin(an)); vec2 a = abs(q); if (a.y > a.x) a = a.yx; d = min(bx(a, vec2(.18, 0.), vec2(.20, .042), .01), tri(a, vec2(.485, 0.), vec2(1., 0.), .165, .150)); d = smin(d, r - .07, .06); }
  else if (k == 4) { vec2 a = abs(p); if (a.y > a.x) a = a.yx; d = bx(a, vec2(.29, 0.), vec2(.19, .034), .008); d = min(d, length(p) - .05); }
  else if (k == 5) { float r = length(p), an = atan(p.y, p.x), n = 12., s = floor((an + 3.14159) / 6.28319 * n); float a0 = (s + .5) / n * 6.28319 - 3.14159; vec2 u = vec2(cos(a0), sin(a0)); d = cap(p, u * (.25 + vD.y), u * (.42 + vD.y), .042); float ph = fract((s / n) - vD.x); base = mix(vec3(.93), vec3(.12), ph * ph); }
  else if (k == 6) { vec2 C = vec2(0., .635); p.x /= max(.12, abs(vD.x)); float ring = abs(length(p - C) - .30) - .046; d = min(ring, cap(p, vec2(0., .02), vec2(0., .30), .052)); if (length(p - C) < .30) { ${glass ? `vec2 mid_ = vS - (p - C) * vec2(max(.12, abs(vD.x)) * sign(vD.x + 1e-4), -1.) * vD.w; vec2 g = (p - C) / .30; float rr = dot(g, g), zoom = mix(.40, .62, rr * rr); vec2 at = mid_ + vD.yz + (vS - mid_) * zoom; vec3 s = texture(uSee, vec2(at.x, uRes.y - at.y) / uRes).rgb; float lid = smoothstep(-.02, .02, g.y - 1. + vE.w * 2.); vec3 c = s * 1.16 + uSun * .015; c += uHor * .55 * smoothstep(.10, .0, abs(length(g - vec2(.12, -.10)) - .82)) * smoothstep(.1, .9, dot(normalize(g + 1e-4), vec2(-.7, .7))) * .7; c += uHor * .06; c = mix(c, base * (uHor * .5 + uMid * .4), lid); col = c; soft_ = 1.;` : 'col = uMid * .5; soft_ = .35;'} } }
  else if (k == 7) { float w = .085 * (1. + .10 * sin(p.y * 17. + vD.x) * .4); d = bx(p, vec2(sin(p.y * 2. + vD.x) * .012, .49), vec2(w, .50), .03); white = -2.; }
  else if (k == 8) { d = abs(length(p) - .37) - .085; float bar = bx(vec2(dot(p, vec2(.7071)), dot(p, vec2(-.7071, .7071))), vec2(0.), vec2(.33, .070), 0.); d = min(d, bar); }
  else if (k == 9) { float yy = p.y - .44, w = yy > 0. ? .54 : .43; vec2 q = vec2(p.x / .335, yy / w); d = (length(q) - 1.) * .335; float zig = .56 + abs(fract(p.x * 5.5 + .2) - .5) * .16; if (vD.y > 1.5) d = max(d, zig - p.y); else if (vD.y > .5) d = max(d, p.y - zig); inner = abs(p.y - zig) / 1.6 + (p.x > -.34 + vD.z * .7 ? 1. : 0.) - .012; }
  else if (k == 10) { float body = length(p - vec2(0., .47)) - .43, neck = bx(p - vec2(.0, .0), vec2(.30, .88), vec2(.13, .11), .03); vec2 q = p - vec2(.30, .88); q = vec2(q.x * .80 + q.y * .60, -q.x * .60 + q.y * .80); neck = bx(q, vec2(.02, 0.), vec2(.11, .135), .03); float L = vD.x; vec2 a = vec2(.36, .97), b = vec2(.44, 1.22), c = vec2(.66, 1.20); float fu = 1e3; vec2 pr = a, tip = a; for (int i = 1; i <= 7; i++) { float u = float(i) / 7. * L; vec2 z = mix(mix(a, b, u), mix(b, c, u), u); fu = min(fu, seg(p, pr, z)); pr = z; tip = z; } fu -= .022; d = min(min(body, neck), fu) - .035; white = -3.; inner = min(min(body, neck), fu); if (vD.y > 0.) { vec2 z = p - tip; float an = atan(z.y, z.x), r = length(z) / (.10 + .07 * abs(sin(an * 4. + vD.z * 9.)) + .03 * sin(vD.z * 23.)); soft_ = 1. - smoothstep(.75, 1., r); col = mix(vec3(1., .42, .06), vec3(1., .92, .55), 1. - r) * 2.6; } }
  else if (k == 11) { float L = vD.x; vec2 a = vec2(abs(p.x), p.y - vD.y * cos(p.x / L * 1.5708)); d = min(bx(a, vec2(L * .4, 0.), vec2(L * .45, .040), 0.), tri(a, vec2(L, 0.), vec2(1., 0.), .17, .165)); }
  else if (k == 12) { d = length(p) - .5; white = -4.; col = vD.rgb; }
  else if (k == 15) { float an = atan(p.y, p.x) + vD.x, sp = 13., f = abs(fract(an / 6.28319 * sp) - .5) * 2., n = .5 + .5 * sin(floor(an / 6.28319 * sp) * 2.4 + vD.x * 3.); d = (length(p) - mix(.27, .40 + .11 * n, f)) * .72; float in2 = (length(p) - mix(.15, .25 + .07 * n, f)) * .72; base = mix(vec3(1.25, .92, .22), vec3(1.5, 1.42, 1.15), 1. - smoothstep(-e, e, in2)); }
  else if (k == 16) { vec2 q = vec2(abs(p.x), p.y); d = min(bx(p, vec2(0., .80), vec2(.32, .215), .08), bx(p, vec2(0., .38), vec2(.225, .20), .08)); d = min(d, cap(q, vec2(.115, .07), vec2(.115, .24), .068)); d = min(d, cap(p, vec2(-.21, .46), vec2(-.34, .27), .058)); vec2 hand = vec2(.40 + .05 * sin(vD.x), .66 + .07 * cos(vD.x)); d = min(d, cap(p, vec2(.21, .46), hand, .058)); d = min(d, cap(p, vec2(0., 1.), vec2(0., 1.12), .030)); d = min(d, length(p - vec2(0., 1.13)) - .066); inner = bx(p, vec2(0., .80), vec2(.225, .118), .05); eyes = bx(q, vec2(.092, .80), vec2(.030, .058 * vD.y), .02); }
  else if (k == 17) { vec2 q = vec2(abs(p.x), p.y); d = smin(length((p - vec2(0., .25)) / vec2(1., 1.15)) - .20, cap(p, vec2(0., .3), vec2(0., .55), .12), .08); d = min(d, cap(q, vec2(.12, .065), vec2(.10, .30), .066)); d = min(d, bx(p, vec2(0., .76), vec2(.255, .20), .08)); d = min(d, bx(q, vec2(.285, .73), vec2(.055, .155), .04)); vec2 z = p - vec2(.17, .15); float g = -.62 + .22 * vD.x; z = vec2(z.x * cos(g) - z.y * sin(g), z.x * sin(g) + z.y * cos(g)); d = min(d, min(cap(z, vec2(0.), vec2(0., .24), .034), arrow((z - vec2(0., .20)) / .28) * .28)); d = min(d, cap(p, vec2(0., .95), vec2(0., 1.07), .030)); d = min(d, length(p - vec2(0., 1.08)) - .058); inner = bx(p, vec2(0., .79), vec2(.17, .095), .045); eyes = bx(q, vec2(.07, .79), vec2(.026, .048 * vD.y), .018); inner = min(inner, length((p - vec2(0., .645)) / vec2(1.4, 1.)) - .030); }
  else if(k==18){
    // A pearly shell. The ink outline and the nacre share one mask.
    vec4 shell=texture(uShell,vec2(.5+p.x,.5-p.y));
    A*=shell.a; d=-1.; white=-7.; inner=shell.r;
  }
  else if (k == 13) { vec2 q = vec2(abs(p.x), p.y); d = min(cap(q, vec2(0., .4), vec2(.26, -.05), .05), cap(q, vec2(0., .4), vec2(0., -.3), .05)); white = -5.; }
  else if (k == 14) { float sway = vD.x * p.y * p.y; d = 1e3; for (int i = 0; i < 5; i++) { float fi = float(i) - 2.; vec2 r = vec2(fi * .05, 0.), t2 = vec2(fi * .16 + sway + vD.y * .1 * sin(fi * 3.), .98 - abs(fi) * .16); vec2 a = mix(r, t2, clamp(p.y / t2.y, 0., 1.)); float bow = fi * .06 * sin(clamp(p.y / t2.y, 0., 1.) * 3.1416); d = min(d, max(abs(p.x - a.x + bow) - .013 * (1. - p.y / t2.y * .85), p.y - t2.y)); } white = -6.; }
  cov = 1. - smoothstep(-e, e, d);
  if (uPass > 1.5) { float a = max(cov, k == 6 ? 0. : soft_ * (k == 10 ? 0. : 1.)) * A * (white == -4. ? .5 : 1.); oC = vec4(a * smoothstep(-.02, .02, vW.y + (k == 3 ? 1. : 0.))); return; }
  // light: white things take the sun, the far side of a wing is dark, and everything stands in the light of the sky
  vec3 amb = mix(uMid, uHor, .55) * .80 + .05, L = amb + uSun * vLit * (.62 + .38 * max(0., vFace.y)) * .92; vec3 dark = vec3(.012, .014, .018) + amb * .035; vec3 c;
  if (white == 0.) { float w = 1. - smoothstep(-e, e, d + t); if (k == 1 || k == 9) { float li = 1. - smoothstep(-e, e, inner); if (k == 9) li *= step(vD.y, .5) * step(.001, vD.z); w *= 1. - li; } if (k > 15) w = max(w * smoothstep(-e, e, inner), 1. - smoothstep(-e, e, eyes)); vec3 b = base * (1. - .13 * smoothstep(.55, 0., p.y) * (k == 0 ? 1. : .6)); if (k == 9) { vec2 q = p - vec2(0., .43); b *= 1. - .40 * smoothstep(-.1, .55, length(q - vec2(-.12, .20))); if (vD.x >= 0. && vD.y < 1.5) { vec2 g = q / .46 + .5; if (all(greaterThan(g, vec2(0.))) && all(lessThan(g, vec2(1.)))) w *= 1. - texture(uGlyph, vec2((vD.x + g.x) / 8., 1. - g.y)).a; } } vec3 on = b * L, of = dark; if (k == 0 && vFace.x < 0.) { of = b * L * .55; on = vec3(.045, .05, .06) + amb * .06; } if (k == 0 && vD.x > .5) { on = of = dark; } c = mix(of, on, w); }
  else if (white == -1.) { float w = 1. - smoothstep(-e, e, inner); c = mix(base * L, dark, w); }
  else if (white == -2.) { float x = p.x / .09; vec3 wood = vec3(.115, .095, .08) * (.7 + .6 * textureLod(uNoise, vec2(p.x * 1.4 + vD.x, p.y * .35), 0.).b); wood = mix(wood, vec3(.05, .07, .045), smoothstep(.42, .1, p.y + .1 * sin(p.x * 30.))); c = wood * (amb * 1.4 + uSun * vLit * (.3 + .7 * smoothstep(1., -1., x))) + uHor * .10 * smoothstep(.72, 1., abs(x)); }
  else if (white == -3.) { float w = 1. - smoothstep(-e, e, inner); vec2 q = p - vec2(-.13, .62); float hl = smoothstep(.10, .06, length(q * vec2(1., 1.35))) + .5 * smoothstep(.045, .02, abs(length(p - vec2(0., .47)) - .345)) * smoothstep(.2, .9, dot(normalize(p - vec2(0., .47)), vec2(.75, -.66))) * .35; c = mix(base * L, dark * 1.4 + base * L * hl, w); }
  else if (white == -4.) { float w = 1. - smoothstep(-e, e, d + max(.10, fw * 1.1)); c = mix(dark, vD.rgb * L * (.86 + .3 * smoothstep(.3, .0, length(p - vec2(-.14, .16)))), w); }
  else if(white==-7.){
    float tide=p.x*1.75+p.y-.74*sin(vD.x*1.45);
    float r=length(p-vec2(.17,.42));
    float vein=.5+.5*cos(146.*r+.6*sin(21.*p.x));
    float pearl=.25+.18*sin(18.*r-.28*sin(vD.x))+.11*vein;
    vec3 glint=mix(vD.yzw,vec3(1.,.95,.74),pearl)*L*.68
      +vec3(.51,.54,.63)*exp(-170.*tide*tide);
    glint+=vec3(.21,.19,.12)*smoothstep(.86,.99,vein)*smoothstep(.25,.9,r);
    c=mix(dark,glint,inner);
  }
  else if (white == -5.) { c = vec3(.02, .02, .02); A *= .55; }
  else { c = mix(vec3(.03, .035, .03), vec3(.16, .15, .09) * L, smoothstep(0., 1., p.y)); }
  float a = cov; c = c * a; if (k == 1) { a = max(a, soft_); } else if (k == 6 || k == 10) { c += col * soft_ * (1. - a); a += soft_ * (1. - a); }
  c = haze(c / max(a, 1e-4), max(vW.z, 1.)) * a; if (uPass > .5) { c *= .86; } if (k == 10 && vW.y < .02 && uPass < .5) { float dp = clamp(-vW.y, 0., 1.4); c = mix(c * vec3(.13, .30, .30), uMid * vec3(.03, .16, .13) * a, .25 + .55 * dp); float al = smoothstep(1.25, .25, dp) * .92; oC = vec4(c, a) * al * A; oC.rgb += uHor * .35 * smoothstep(.05, .0, abs(vW.y)) * a; return; } oC = vec4(c, a) * A * smoothstep(-.012, .02, vW.y + (k == 3 || k == 13 ? 1. : 0.)); }`;
export class Beasts {
  constructor(max) {
    this.max = max;
    this.n = 0;
    this.d = new Float32Array(max * SIZE);
    this.o = new Float32Array(max * SIZE);
    this.next = new Int32Array(max);
    this.head = new Int32Array(512);
    this.all = new Program(VS, FS(false));
    this.see = new Program(VS, FS(true));
    this.lens = new Float32Array(40 * SIZE);
    this.lenses = 0;
    const make = (n) => {
      const vao = gl.createVertexArray(),
        b = gl.createBuffer();
      gl.bindVertexArray(vao);
      gl.bindBuffer(gl.ARRAY_BUFFER, b);
      gl.bufferData(gl.ARRAY_BUFFER, n * SIZE * 4, gl.DYNAMIC_DRAW);
      for (let i = 0; i < 5; i++) {
        gl.enableVertexAttribArray(i);
        gl.vertexAttribPointer(i, 4, gl.FLOAT, false, SIZE * 4, i * 16);
        gl.vertexAttribDivisor(i, 1);
      }
      gl.bindVertexArray(null);
      return { vao, b };
    };
    this.main = make(max);
    this.extra = make(40);
    this.mirror = new Sheet('four');
    this.shade = new Sheet('col');
  }
  clear() {
    this.n = 0;
    this.lenses = 0;
  }
  // place, size, axis, fold, side, kind, four numbers of its own, how solid
  put(
    x,
    y,
    z,
    size,
    fx,
    fy,
    fz,
    fold,
    sx,
    sy,
    sz,
    kind,
    a = 0,
    b = 0,
    c = 0,
    d = 0,
    solid = 1,
    seed = 0,
    e = 0,
    f = 0,
  ) {
    const glass = kind === 6;
    if (glass) {
      if (this.lenses >= 40) return;
    }
    if (this.n >= this.max) return;
    const w = (D) => {
      const D_ = D === this.lens ? this.lenses : this.n;
      let i = D_ * SIZE;
      D[i++] = x;
      D[i++] = y;
      D[i++] = z;
      D[i++] = size;
      D[i++] = fx;
      D[i++] = fy;
      D[i++] = fz;
      D[i++] = fold;
      D[i++] = sx;
      D[i++] = sy;
      D[i++] = sz;
      D[i++] = kind;
      D[i++] = a;
      D[i++] = b;
      D[i++] = c;
      D[i++] = d;
      D[i++] = solid;
      D[i++] = seed;
      D[i++] = e;
      D[i] = f;
    };
    w(this.d);
    this.n++;
    if (glass) {
      w(this.lens);
      this.lenses++;
    }
  }
  // furthest first, by dropping them into 512 boxes
  sort() {
    const { head, next, d, o, n } = this;
    head.fill(-1);
    for (let i = 0; i < n; i++) {
      const z = d[i * SIZE + 2],
        k = d[i * SIZE + 11],
        b = Math.max(
          0,
          Math.min(511, (Math.log2(Math.max(0.5, z + (k === 13 || k === 3 ? 0.6 : 0))) * 56) | 0),
        );
      next[i] = head[b];
      head[b] = i;
    }
    let j = 0;
    for (let b = 511; b >= 0; b--)
      for (let i = head[b]; i >= 0; i = next[i]) {
        const s = i * SIZE,
          t = j++ * SIZE;
        for (let k = 0; k < SIZE; k++) o[t + k] = d[s + k];
      }
    gl.bindBuffer(gl.ARRAY_BUFFER, this.main.b);
    gl.bufferSubData(gl.ARRAY_BUFFER, 0, o.subarray(0, n * SIZE));
  }
  size(w, h, k) {
    this.mirror.size(w * k, h * k);
    this.shade.size(w * k, h * k);
  }
  go(p, u, pass, set, n) {
    p.use(u, { uPass: pass });
    gl.bindVertexArray(set.vao);
    gl.drawArraysInstanced(gl.TRIANGLES, 0, 12, n);
  }
  before(u) {
    this.sort();
    gl.enable(gl.BLEND);
    gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA);
    this.mirror.begin([0, 0, 0, 0]);
    this.go(this.all, u, 1, this.main, this.n);
    this.shade.begin([0, 0, 0, 0]);
    gl.blendEquation(gl.MAX);
    gl.blendFunc(gl.ONE, gl.ONE);
    this.go(this.all, u, 2, this.main, this.n);
    gl.blendEquation(gl.FUNC_ADD);
    gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA);
    gl.disable(gl.BLEND);
  }
  draw(u) {
    gl.enable(gl.BLEND);
    gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA);
    this.go(this.all, u, 0, this.main, this.n);
    gl.disable(gl.BLEND);
  }
  glasses(u, see) {
    if (!this.lenses) return;
    gl.bindBuffer(gl.ARRAY_BUFFER, this.extra.b);
    gl.bufferSubData(gl.ARRAY_BUFFER, 0, this.lens.subarray(0, this.lenses * SIZE));
    gl.enable(gl.BLEND);
    gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA);
    this.go(this.see, { ...u, uSee: see }, 0, this.extra, this.lenses);
    gl.disable(gl.BLEND);
  }
}
