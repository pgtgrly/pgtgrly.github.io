/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// The hall, the treadmills and the jelly. World units are metres; y = 0 is the floor.
import { gl, soft, Program, Sheet, WHOLE, cover, square, picture } from './gl.js';
import { font, loaded } from '../faces.js';
await loaded;
const LIB = `float h1(float n){ return fract(sin(n * 127.1) * 43758.5453); } float h2(vec2 p){ return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); } float ns(vec2 p){ vec2 i = floor(p), f = fract(p); f = f * f * (3. - 2. * f); return mix(mix(h2(i), h2(i + vec2(1., 0.)), f.x), mix(h2(i + vec2(0., 1.)), h2(i + 1.), f.x), f.y); } float fb(vec2 p){ return ns(p) * .5 + ns(p * 2.03 + 7.) * .27 + ns(p * 4.1 + 3.) * .15 + ns(p * 8.3) * .08; }
uniform vec4 uCam; uniform vec2 uRes; uniform float uT, uTall; vec2 world(vec2 u){ return vec2((u.x - .5) * uRes.x / uCam.z + uCam.x, (uCam.w - (1. - u.y)) * uRes.y / uCam.z); }`;
// late sun through tall windows and a tree outside, falling on plaster
const SUN = `float leaves(vec2 p){ vec2 sway = vec2(sin(uT * .7 + p.y * .8), cos(uT * .53 + p.x)) * .05; p += sway * (.6 + .4 * sin(uT * .21)); float a = 0.; for (int i = 0; i < 3; i++) { float s = 2.1 + float(i) * 1.5; vec2 q = p * s + float(i) * 13.7 + sway * float(i) * 2.; vec2 c = floor(q); float m = 0.; for (int k = 0; k < 4; k++) { vec2 g = c + vec2(k & 1, k >> 1) - .0; float r = h2(g + float(i) * 5.), an = r * 6.28; vec2 d = q - g - vec2(h2(g + 3.), h2(g + 8.)); d = mat2(cos(an), -sin(an), sin(an), cos(an)) * d; m = max(m, smoothstep(.34, .10, length(d * vec2(1., 2.3)))); } a = max(a, m * smoothstep(.35, .62, fb(p * .55 + float(i) * 4.))); } return a; }
float sun(vec2 p){ float x = p.x + p.y * .46, per = 3.3, k = fract(x / per) * per, w = 1.95, e = .05; float in_ = smoothstep(0., e, k) * smoothstep(w, w - e, k); float up = smoothstep(.28, .36, p.y) * smoothstep(uTall, uTall - .15, p.y); if(in_ * up == 0.) return 0.; float bar = 1. - .85 * smoothstep(.045, .022, abs(mod(k, .65) - .0)) * step(.1, k) ; bar *= 1. - .85 * smoothstep(.040, .020, abs(mod(p.y - .3, 1.10))); return in_ * up * bar * (1. - .72 * leaves(vec2(x, p.y) * .9)); }`;
const HALL = `in vec2 vU; out vec4 oC; ${LIB}${SUN}
void main(){ vec2 p = world(vU); float pl = fb(p * 3.), st = fb(p * vec2(.6, .35) + 20.); vec3 c = mix(vec3(.80, .785, .725), vec3(.86, .845, .79), st); c *= .975 + .05 * pl; float dado = smoothstep(.008, .0, p.y - 1.02); c = mix(c, mix(vec3(.55, .635, .60), vec3(.61, .69, .65), st) * (.96 + .08 * pl), dado); c = mix(c, vec3(.30, .34, .33), smoothstep(.018, .012, abs(p.y - 1.03)));
  float px = 1. / uCam.z; vec2 g = abs(fract(p / .1 + .5) - .5) * .1, G = abs(fract(p + .5) - .5); float a = smoothstep(px * 1.1, 0., min(g.x, g.y)) * smoothstep(26., 70., uCam.z) , b = smoothstep(px * 1.5 + .002, px * .3, min(G.x, G.y)); c = mix(c, vec3(.24, .30, .36), a * .10 + b * .26);
  float s = sun(p); vec3 sh = vec3(.70, .755, .83), li = vec3(1.17, 1.09, .94); c *= mix(sh, li, s); c *= 1. - .22 * smoothstep(uTall * .8, uTall * 1.6, p.y);
  if (p.y < .13) { vec3 sk = vec3(.33, .30, .27) * (.9 + .2 * pl); c = mix(c, sk * mix(.8, 1.2, s), smoothstep(.13, .125, p.y)); c *= 1. - .5 * smoothstep(.012, .0, abs(p.y - .127)); }
  oC = vec4(c, 1.); }`;
// one thing drawn in its own rectangle
const RECT = `uniform vec4 uBox, uCam; uniform vec2 uRes; out vec2 vP; void main(){ vec2 c = vec2(gl_VertexID & 1, gl_VertexID >> 1); vP = mix(uBox.xy, uBox.zw, c); vec2 s = vec2((vP.x - uCam.x) * uCam.z / uRes.x + .5, 1. - uCam.w + vP.y * uCam.z / uRes.y); gl_Position = vec4(s * 2. - 1., 0., 1.); }`;
const BELT = `in vec2 vP; out vec4 oC; ${LIB}${SUN} uniform vec4 uAt; uniform vec3 uTint; uniform float uRoll, uNum, uGlow, uPaper, uIce, uBump; uniform sampler2D uDigits, uInk;
float box(vec2 p, vec2 b, float r){ vec2 q = abs(p) - b + r; return length(max(q, 0.)) + min(max(q.x, q.y), 0.) - r; }
void main(){ vec2 q = vP - uAt.xy; float w = uAt.z * .5, px = 1.2 / uCam.z; vec3 c = vec3(0.); float a = 0.; float s = sun(vP + vec2(.12, .1));
  float H = uAt.w; // legs down to what it stands on
  { float d = box(q - vec2(0., -.10 - H * .5), vec2(w * .86, H * .5 + .02), .01); d = max(d, w * .86 - .055 - abs(q.x)); float k = smoothstep(px, -px, d); vec3 m = vec3(.42, .43, .43) * (.7 + .5 * smoothstep(.0, .05, w * .86 - abs(q.x))); c = mix(c, m, k); a = max(a, k); float f = smoothstep(px, -px, box(q - vec2(0., -.10 - H), vec2(w * .9, .014), .01)); c = mix(c, vec3(.25), f); a = max(a, f); }
  float cap = .070; { float d = box(q - vec2(0., -.045), vec2(w, cap), cap); float k = smoothstep(px, -px, d); float edge = smoothstep(.0, .022, -d); float X = q.x - clamp(q.x, -w + cap, w - cap); // rubber wrapped round two rollers
    float tr = q.y > -.045 ? (q.x - X) + atan(X, q.y + .045) * cap : -(q.x - X) * 1. + 9.; vec3 rub = mix(vec3(.105, .11, .115), vec3(.72, .69, .60), uPaper); rub *= .85 + .3 * ns(vec2((tr + uRoll) * 60., q.y * 90.)); c = mix(c, rub * (1. + .55 * s), k); a = max(a, k); }
  { float d = box(q - vec2(0., -.053), vec2(w - .045, .040), .012), k = smoothstep(px, -px, d); float v = (q.y + .053) / .04; vec3 al = mix(vec3(.60, .61, .60), vec3(.90, .90, .87), smoothstep(-.9, .75, v)) * (.93 + .07 * ns(vec2(q.x * 6., q.y * 900.))); al *= mix(.80, 1.10, s); al *= 1. - .55 * smoothstep(.85, 1., abs(v)); c = mix(c, al, k); for (int i = 0; i < 2; i++) { vec2 r = q - vec2(i == 0 ? -w + .078 : w - .078, -.053); float an = -uRoll / cap, l = length(r); float h = smoothstep(px, -px, l - .031); vec2 z = mat2(cos(an), sin(an), -sin(an), cos(an)) * r; float sp = smoothstep(px, -px, abs(z.x) - .0045) + smoothstep(px, -px, abs(z.y) - .0045); c = mix(c, mix(vec3(.16), vec3(.78), min(sp, 1.) * step(l, .026)), h); } }
  { // the strip of belt you can see from above, with its marks
    float yy = (q.y - .0) / .052, k = smoothstep(px, -px, box(q - vec2(0., .012), vec2(w - .03 + .02 * yy, .024), .012)); float X = q.x + uRoll; vec3 r = mix(vec3(.15, .155, .16), vec3(.93, .905, .83), uPaper) * (.90 + .20 * ns(vec2(X * 70., q.y * 60.))); float m = abs(fract(X / .25 + .5) - .5) * .25, M = abs(fract(X + .5) - .5); float ch = smoothstep(.006, .002, m) * .55 + smoothstep(.014, .008, M); r = mix(r, mix(vec3(.86, .84, .78), vec3(.35, .33, .3), uPaper), clamp(ch, 0., 1.) * (.55 + .45 * ns(vec2(X * 90., q.y * 200.)))); r = mix(r, mix(vec3(.55, .72, .80), vec3(.93, .97, .98), .5 + .5 * ns(vec2(X * 3., q.y * 40.))) , uIce * .85); r *= mix(.80, 1.35, s); r += uTint * uGlow * exp(-q.x * q.x * 9.) * .55 * (.4 + r); c = mix(c, r, k); a = max(a, k); }
  if (uBump > 0.) { float X = q.x + uRoll, e = fract(X / 1.6 + .5) * 1.6 - .8; float d = box(vec2(e, q.y - uBump * .5 - .01), vec2(.14, uBump * .5 + .01), .012), k = smoothstep(px, -px, max(d, abs(q.x) - w + .02)); vec3 wd = mix(vec3(.62, .45, .27), vec3(.80, .62, .40), fb(vec2(e * 3., q.y * 60.) + floor(X / 1.6 + .5) * 7.)) * mix(.72, 1.2, s) * (.85 + .25 * smoothstep(.0, uBump, q.y)); c = mix(c, wd, k); a = max(a, k); }
  if (uNum >= 0.) { vec2 z = (q - vec2(0., -.053)) / vec2(.105, .027); if (abs(z.x) < 1. && abs(z.y) < 1.) { vec3 lcd = vec3(.09, .10, .10); float n = uNum; vec2 u = z * .5 + .5; float i = floor(u.x * 4.), dg = i < .5 ? floor(n / 10.) : i < 1.5 ? mod(floor(n), 10.) : i < 2.5 ? 10. : mod(floor(n * 10.), 10.); if (!(i < .5 && n < 10.)) { vec2 t = vec2((dg + .5 + (fract(u.x * 4.) - .5) * .8) / 12., u.y); lcd = mix(lcd, vec3(.97, .93, .80), texture(uDigits, vec2(t.x, 1. - t.y)).r); } c = lcd; } }
  oC = vec4(c * a, a); }`;
const ROLL = `in vec2 vP; out vec4 oC; ${LIB}${SUN} uniform vec4 uAt; uniform float uRoll; void main(){ vec2 q = vP - uAt.xy, hw = uAt.zw * .5; float px = 1. / uCam.z, X = q.x + uRoll; float curl = smoothstep(.30, .0, hw.x - abs(q.x)); vec3 c = vec3(.965, .945, .885) * (.97 + .05 * ns(vP * vec2(9., 60.))); float ln = abs(fract(q.y / .125 + .5) - .5) * .125; c = mix(c, vec3(.58, .72, .86), smoothstep(px * 1.2, 0., ln) * .55); float m = abs(fract(X * 2. + .5) - .5) * .5; c = mix(c, vec3(.92, .60, .56), smoothstep(px * 1.2, 0., m) * .5); float s = sun(vP); c *= mix(vec3(.74, .79, .86), vec3(1.13, 1.06, .93), s); c *= 1. - .45 * curl * curl; float e = min(hw.x - abs(q.x), hw.y - abs(q.y)); oC = vec4(c, 1.) * smoothstep(0., px, e); }`; // a long roll of ruled paper, wound past from right to left
const FIELD = `const int N = 44, MU = 12; uniform int uN, uM; uniform vec4 uS[N], uF[MU]; uniform vec2 uFk[MU]; uniform float uR;
uniform float uG[N];
uniform bool uMould;
// Distance to the skin of a filled shape. Alternating crossings keep the holes clear.
vec3 jellySkin(vec2 p){
  float best=1e9,sign_=1.;
  vec2 g=vec2(0.);
  for(int i=0;i<uN;i++){
    vec2 a=uS[i].xy-p,b=uS[i].zw-p,ab=b-a;
    vec2 o=a-ab*clamp(dot(a,ab)/max(dot(ab,ab),1.e-8),-1.,0.);
    float d=dot(o,o);
    if(d<best){ best=d; g=-o; }
    if((a.y>0.)!=(b.y>0.) && a.x*ab.y*ab.y>a.y*ab.x*ab.y)sign_=-sign_;
  }
  float d=sqrt(best);
  return vec3(uR+sign_*d-.023,sign_*g/max(1e-5,d));
}
// the nearest point of each stroke counts once, and strokes melt into each other where they meet
vec3 field(vec2 p, float k){ if(uMould)return jellySkin(p); float s = 0., best = 1e9, run = uG[0]; vec2 g = vec2(0.), bg = vec2(0.); for (int i = 0; i <= uN; i++) { if (i == uN || uG[i] != run) { float d = sqrt(best), w = exp(-d / k); s += w; g += w * bg / max(d, 1e-4); if (i == uN) break; best = 1e9; run = uG[i]; } vec2 a = uS[i].xy, b = uS[i].zw - a, e = p - a; e -= b * clamp(dot(e, b) / max(dot(b, b), 1e-6), 0., 1.); float d = dot(e, e); if (d < best) { best = d; bg = e; } } return vec3(-k * log(max(s, 1e-30)), g / max(s, 1e-30)); }`;
const SHADE = () =>
  `in vec2 vP; out vec4 oC; ${FIELD}${DISC} uniform vec3 uTint; uniform float uSoft; uniform vec2 uOff; void main(){ float d = field(vP - uOff, .04).x; if (uHub.w > .5) { vec2 e; d = min(d, uR + (disc(vP - uOff, e) - 1.) * .6); } float k = smoothstep(uR + uSoft, uR - uSoft, d), core = smoothstep(uR * .8, 0., d); vec3 m = mix(vec3(1.), mix(vec3(.50, .52, .58), uTint * .55 + .42, .72) + core * uTint * .16, k); oC = vec4(m, 1.); }`;
// the bomb is solid: how far its skin is from its middle, all the way round
const DISC = `uniform float uDisc[12]; uniform vec4 uHub; float disc(vec2 p, out vec2 e){ e = p - uHub.xy; float l = length(e), a = fract((atan(e.y, e.x) - uHub.z) / 6.2831853) * 12.; int i = int(a) % 12, j = (i + 1) % 12; float f = a - floor(a); e /= max(l, 1e-4); return l / (mix(uDisc[i], uDisc[j], f * f * (3. - 2. * f)) + uR); }`;
const JELLY = `in vec2 vP; out vec4 oC; ${LIB}${SUN}${FIELD}${DISC} uniform sampler2D uBack; uniform vec3 uTint; uniform float uGhost, uSeed;
vec3 back(vec2 w){ vec2 u = vec2((w.x - uCam.x) * uCam.z / uRes.x + .5, 1. - uCam.w + w.y * uCam.z / uRes.y); return textureLod(uBack, u, 0.).rgb; }
void main(){ vec3 f = field(vP, .024); float d = f.x, px = 1. / uCam.z; float in_ = smoothstep(px * .8, -px * .8, d - uR); float q = clamp(d / uR, -1., .999); q = max(q, 0.); vec2 g = f.yz; float ln = length(g); g = ln > 1e-3 ? g / ln : vec2(0.); float z = sqrt(1. - q * q), big = uR; if (uHub.w > .5) { vec2 e; float Q = disc(vP, e), Z = sqrt(max(1. - Q * Q, 0.)), T = .5; if (Q < 1. && T * Z > uR * z * step(0., uR - d)) { q = Q; z = Z; g = e; ln = 1.; big = .20 + .08 * Z; in_ = 1.; } } if (in_ <= 0.) discard; vec3 n = normalize(vec3(g * q * smoothstep(0., .9, ln + .25), z)); float th = 2. * big * z;
  vec2 bend = -n.xy * uR * (.75 + .5 * q); vec3 bg = (back(vP + bend) * 2. + back(vP + bend * 1.25 + vec2(.012, 0.)) + back(vP + bend * .8 - vec2(0., .012))) * .25; vec3 sig = -log(clamp(uTint, .02, .98)); vec3 c = bg * exp(-sig * th * 4.3);
  float s = sun(vP + vec2(.2, .15)), lit = .55 + .75 * s; // light goes in at the upper left and gathers on the far side
  vec2 L = normalize(vec2(-.62, .78)); float gather = pow(clamp(dot(n.xy, -L) * .5 + .5, 0., 1.), 2.2) * (1. - .35 * q); c += uTint * (uTint + .10) * gather * .52 * lit; c += uTint * .07 * lit * (1. - q * q);
  // muscles, seen through the jelly
  vec2 mp = vP - n.xy * uR * .22; for (int i = 0; i < uM; i++) { vec2 a = uF[i].xy, b = uF[i].zw - a, e = mp - a; float l = length(b), h = clamp(dot(e, b) / (l * l), 0., 1.); if (h < .04 || h > .96) continue; vec2 o = e - b * h; float w = length(o), fat = .021 * uFk[i].x * pow(sin(3.14159 * h), .55) * (1. + 2.2 * uFk[i].y); if (w > fat + px) continue; float sd = dot(o, vec2(-b.y, b.x) / l) / fat; float k = smoothstep(fat + px, fat - px, w); float fib = .82 + .18 * sin(sd * 9. + h * 3.) ; vec3 m = mix(vec3(.50, .07, .09), vec3(.83, .20, .17), clamp(uFk[i].y * 3. + .35, 0., 1.)) * fib * (.62 + .5 * sqrt(max(1. - sd * sd, 0.))); m = mix(m, vec3(.93, .86, .78), smoothstep(.16, .05, min(h, 1. - h)) * .75); c = mix(c, m * mix(vec3(1.), uTint, .35) * (.70 + .45 * s), k * .80); }
  // the wet skin: two tall windows and a pale floor in it
  vec3 r = reflect(vec3(0., 0., -1.), n); float fr = .035 + .965 * pow(1. - z, 4.2); float wx = r.x * 1.6 + .62, wy = r.y * 1.5 - .55; float win = smoothstep(.30, .24, abs(wx)) * smoothstep(.52, .44, abs(wy)) * (1. - .8 * smoothstep(.05, .03, abs(wx))) * (1. - .8 * smoothstep(.05, .03, abs(wy + .06))); float win2 = smoothstep(.11, .07, abs(wx + .52)) * smoothstep(.5, .4, abs(wy)); vec3 env = mix(vec3(.42, .43, .42), vec3(.86, .85, .80), smoothstep(-.5, .8, r.y)); c = mix(c, env, clamp(fr, 0., 1.) * .75); c += vec3(1.05, 1.02, .95) * (win * .88 + win2 * .35) * smoothstep(1., .9, q) * (.7 + .4 * s);
  c *= 1. - .25 * smoothstep(.93, 1., q); oC = vec4(c * in_, in_); }`;
const LINE = `layout(location = 0) in vec4 aA; layout(location = 1) in vec4 aB; uniform vec4 uCam; uniform vec2 uRes; out vec3 vL; out float vA; void main(){ vec2 c = vec2(gl_VertexID & 1, gl_VertexID >> 1) * 2. - 1.; vec2 a = aA.xy, b = aA.zw, d = b - a; float l = length(d); d = l > 1e-5 ? d / l : vec2(1., 0.); float r = aB.x + 1.5 / uCam.z; vec2 p = mix(a, b, c.x * .5 + .5) + d * c.x * r + vec2(-d.y, d.x) * c.y * r; vL = vec3((c.x * .5 + .5) * l + c.x * r, c.y * r, l); vA = aB.y; vec2 s = vec2((p.x - uCam.x) * uCam.z / uRes.x + .5, 1. - uCam.w + p.y * uCam.z / uRes.y); gl_Position = vec4(s * 2. - 1., 0., 1.); }`;
const LINK = `in vec3 vL; in float vA; out vec4 oC; uniform vec4 uCam; uniform vec3 uTint; uniform float uW; void main(){ float x = vL.x < 0. ? vL.x : vL.x > vL.z ? vL.x - vL.z : 0.; float d = length(vec2(x, vL.y)), k = smoothstep(uW + 1. / uCam.z, uW - .5 / uCam.z, d) * vA; oC = vec4(uTint * k, k); }`;
const FINAL = `in vec2 vU; out vec4 oC; ${LIB}${SUN} uniform sampler2D uScene; uniform float uGrain, uLong; void main(){ vec2 p = world(vU); vec3 c = textureLod(uScene, vU, 0.).rgb; if (p.y < 0.) { float dep = -p.y; vec2 q = vec2(p.x, dep * 1.05); float bl = .010 + dep * .06; vec3 r = vec3(0.); for (int i = -2; i <= 2; i++) for (int j = -1; j <= 1; j++) { vec2 w = q + vec2(float(i) * bl * .5, (float(j) + .5 * float(i & 1)) * bl * 1.6); vec2 u = vec2((w.x - uCam.x) * uCam.z / uRes.x + .5, 1. - uCam.w + w.y * uCam.z / uRes.y); r += textureLod(uScene, u, 0.).rgb; } r /= 15.; vec2 fl = vec2((p.x - uCam.x) / (1. + dep * .9) + uCam.x, dep); vec3 b = mix(vec3(.40, .365, .32), vec3(.47, .43, .38), fb(vec2(fl.x * 1.5, 1. / (dep + .35) * 5.))); float sx = fract((fl.x - dep * 1.2) / 3.3) * 3.3; float patch_ = smoothstep(0., .1, sx) * smoothstep(1.9, 1.8, sx) * smoothstep(.10, .22, dep) * smoothstep(1.7, 1.3, dep); b *= mix(vec3(.72, .78, .86), vec3(1.55, 1.42, 1.2), patch_ > 0. ? patch_ * (1. - .6 * leaves(vec2(sx, dep * 1.4))) : 0.); float fr = mix(.50, .20, smoothstep(0., 1.4, dep)); c = mix(b, r, fr); c *= 1. - .45 * smoothstep(.05, 0., dep);
    if (uLong > .5) { float m = abs(fract(fl.x + .5) - .5), y = smoothstep(.10, .13, dep) * smoothstep(.62, .58, dep); c = mix(c, vec3(.92, .90, .84), smoothstep(.014, .008, m) * y * .7); } }
  vec2 v = vU - vec2(.42, .60); c *= 1.06 - .42 * dot(v, v); c = c / (1. + .16 * c) * 1.10; c = mix(c, c * c * (3. - 2. * c), .35); float gr = h2(gl_FragCoord.xy + fract(uT) * 71.) - .5; c += gr * uGrain; oC = vec4(c, 1.); }`;

export class Hall {
  constructor() {
    this.hall = new Program(WHOLE, HALL);
    this.belt = new Program(RECT, BELT);
    this.shade = new Program(RECT, SHADE());
    this.jelly = new Program(RECT, JELLY);
    this.line = new Program(LINE, LINK);
    this.final = new Program(WHOLE, FINAL);
    this.roll = new Program(RECT, ROLL);
    this.back = new Sheet('col');
    this.scene = new Sheet('col');
    const c = document.createElement('canvas');
    c.width = 768;
    c.height = 96;
    const x = c.getContext('2d');
    x.fillStyle = '#000';
    x.fillRect(0, 0, 768, 96);
    x.fillStyle = '#fff';
    x.font = font(84, 600);
    x.textAlign = 'center';
    x.textBaseline = 'middle';
    [...'0123456789.'].forEach((d, i) => x.fillText(d, i * 64 + 32, 50));
    this.digits = picture(c, { mip: true });
    c.width = c.height = 1;
    this.vao = gl.createVertexArray();
    this.buf = gl.createBuffer();
    gl.bindVertexArray(this.vao);
    gl.bindBuffer(gl.ARRAY_BUFFER, this.buf);
    for (let i = 0; i < 2; i++) {
      gl.enableVertexAttribArray(i);
      gl.vertexAttribPointer(i, 4, gl.FLOAT, false, 32, i * 16);
      gl.vertexAttribDivisor(i, 1);
    }
    gl.bindVertexArray(null);
    this.S = new Float32Array(176);
    this.F = new Float32Array(48);
    this.K = new Float32Array(24);
    this.R = new Float32Array(44);
    this.strokes = new Float32Array(512);
  }
  size(w, h) {
    this.back.size(w, h);
    this.scene.size(w, h);
  }
  // everything in one picture. belts: { x, y, w, legs, roll, num, tint, glow, paper }, bodies: { b (Body), dx, dy, tint, r }, lines: [{ list, tint, w }], ghosts
  draw({
    cam,
    W,
    H,
    t,
    rolls = [],
    belts = [],
    bodies = [],
    lines = [],
    long = 0,
    tall = 3.75,
    target = null,
    w,
    h,
  }) {
    const u = { uCam: [cam.x, 0, cam.s, cam.f], uRes: [W, H], uT: t, uTall: tall };
    this.back.begin();
    gl.disable(gl.BLEND);
    this.hall.use(u);
    cover();
    gl.enable(gl.BLEND);
    gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA);
    for (const o of rolls) {
      this.roll.use(u, {
        uBox: [o.x - o.w / 2, o.y - o.h / 2, o.x + o.w / 2, o.y + o.h / 2],
        uAt: [o.x, o.y, o.w, o.h],
        uRoll: o.roll % 1000,
      });
      square();
    }
    gl.blendFunc(gl.DST_COLOR, gl.ZERO);
    this.shade.use(u);
    for (const o of bodies)
      this.one(this.shade, o, { uSoft: 0.055, uOff: [0.2, -0.13], uTint: o.tint }, 0.55);
    gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA);
    for (const l of lines.filter((l) => l.back)) this.lines(l, u);
    this.belt.use(u, { uDigits: this.digits });
    for (const b of belts) {
      this.belt.set({
        uBox: [
          b.x - b.w / 2 - 0.02,
          b.y - 0.16 - (b.legs ?? 0.1),
          b.x + b.w / 2 + 0.02,
          b.y + Math.max(0.06, (b.bump || 0) + 0.04),
        ],
        uAt: [b.x, b.y, b.w, b.legs ?? 0.1],
        uRoll: b.roll % 1000,
        uNum: b.num ?? -1,
        uTint: b.tint || [1, 0.5, 0.4],
        uGlow: b.glow || 0,
        uPaper: b.paper || 0,
        uIce: b.ice || 0,
        uBump: b.bump || 0,
      });
      square();
    }
    for (const l of lines.filter((l) => !l.back && !l.front)) this.lines(l, u);
    this.scene.begin();
    gl.bindFramebuffer(gl.READ_FRAMEBUFFER, this.back.f);
    gl.blitFramebuffer(
      0,
      0,
      this.back.w,
      this.back.h,
      0,
      0,
      this.back.w,
      this.back.h,
      gl.COLOR_BUFFER_BIT,
      gl.NEAREST,
    );
    gl.bindFramebuffer(gl.FRAMEBUFFER, this.scene.f);
    this.jelly.use(u, { uBack: this.back });
    for (const o of bodies) this.one(this.jelly, o, { uTint: o.tint }, 0.16);
    for (const l of lines.filter((l) => l.front)) this.lines(l, u);
    gl.disable(gl.BLEND);
    gl.bindFramebuffer(gl.FRAMEBUFFER, target);
    gl.viewport(0, 0, w, h);
    this.final.use(u, { uScene: this.scene, uGrain: 0.03, uLong: long });
    cover();
  }
  one(prog, o, more, pad) {
    const b = o.b,
      p = b.p,
      dx = o.dx || 0,
      dy = o.dy || 0,
      S = this.S,
      F = this.F,
      K = this.K,
      R = this.R;
    let x0 = 1e9,
      y0 = 1e9,
      x1 = -1e9,
      y1 = -1e9;
    for (let i = 0; i < p.n; i++) {
      const x = b.x[i] + dx,
        y = b.y[i] + dy;
      if (x < x0) x0 = x;
      if (x > x1) x1 = x;
      if (y < y0) y0 = y;
      if (y > y1) y1 = y;
    }
    const cut = o.fine ?? (soft ? 2 : 3);
    let k = 0;
    const put = (a, b, c, d) => {
      if (k < 44) {
        S[k * 4] = a;
        S[k * 4 + 1] = b;
        S[k * 4 + 2] = c;
        S[k * 4 + 3] = d;
        R[k] = run;
        k++;
      }
    };
    let run = 0;
    for (const w of p.runs) {
      run++;
      const n = w.length,
        ring = w[0] === w[n - 1] && n > 3;
      for (let i = 0; i < n - 1; i++) {
        const q = (j) => (ring ? w[((j % (n - 1)) + n - 1) % (n - 1)] : w[j < 0 ? 0 : j >= n ? n - 1 : j]),
          a = q(i - 1),
          c = w[i],
          d = w[i + 1],
          e = q(i + 2);
        let px = b.x[c],
          py = b.y[c];
        for (let m = 1; m <= cut; m++) {
          const u = m / cut,
            u2 = u * u,
            u3 = u2 * u,
            A = -0.5 * u + u2 - 0.5 * u3,
            B = 1 - 2.5 * u2 + 1.5 * u3,
            C = 0.5 * u + 2 * u2 - 1.5 * u3,
            D = -0.5 * u2 + 0.5 * u3,
            X = A * b.x[a] + B * b.x[c] + C * b.x[d] + D * b.x[e],
            Y = A * b.y[a] + B * b.y[c] + C * b.y[d] + D * b.y[e];
          put(px + dx, py + dy, X + dx, Y + dy);
          px = X;
          py = Y;
        }
      }
    }
    if (!k) put(b.x[0] + dx, b.y[0] + dy, b.x[0] + dx + 1e-3, b.y[0] + dy);
    const hub = [0, 0, 0, 0],
      D = (this.D ||= new Float32Array(12));
    if (p.letter === '*') {
      for (let i = 0; i < 12; i++) {
        hub[0] += b.x[i] / 12;
        hub[1] += b.y[i] / 12;
      }
      const a0 = Math.atan2(b.y[0] - hub[1], b.x[0] - hub[0]);
      for (let i = 0; i < 12; i++) D[i] = Math.hypot(b.x[i] - hub[0], b.y[i] - hub[1]);
      hub[0] += dx;
      hub[1] += dy;
      hub[2] = a0;
      hub[3] = 1;
    }
    const show = o.show || p.show,
      m = Math.min(12, show.length);
    for (let j = 0; j < m; j++) {
      const q = show[j],
        s = p.springs[q];
      F[j * 4] = b.x[s.a] + dx;
      F[j * 4 + 1] = b.y[s.a] + dy;
      F[j * 4 + 2] = b.x[s.b] + dx;
      F[j * 4 + 3] = b.y[s.b] + dy;
      K[j * 2] = 1;
      K[j * 2 + 1] = Math.max(-0.3, -b.pull[q] * 1.5);
    }
    prog.set(
      {
        uBox: [x0 - pad, y0 - pad, x1 + pad, y1 + pad],
        uN: k,
        uM: m,
        uS: S,
        uG: R,
        uF: F,
        uFk: K,
        uR: o.r || 0.115,
        uMould: p.mould ? 1 : 0,
        uHub: hub,
        uDisc: D,
      },
      more,
    );
    square();
  }
  lines({ list, tint, w }, u) {
    const n = list.length / 8;
    if (!n) return;
    this.line.use(u, { uTint: tint, uW: w });
    gl.bindVertexArray(this.vao);
    gl.bindBuffer(gl.ARRAY_BUFFER, this.buf);
    // Histories and trails have fixed sample limits. Share one staging
    // array across their ink colours and send only the occupied floats.
    if (this.strokes.length < list.length)
      this.strokes = new Float32Array(2 ** Math.ceil(Math.log2(list.length)));
    this.strokes.set(list);
    gl.bufferData(gl.ARRAY_BUFFER, this.strokes, gl.DYNAMIC_DRAW, 0, list.length);
    gl.drawArraysInstanced(gl.TRIANGLE_STRIP, 0, 4, n);
  }
}
