/* Morphogen. The page is one sheet of skin run by a Gray-Scott reaction-diffusion simulation (WebGL2, no libraries).
   u is food, v eats it: u' = Du lap u - uvv + F(1 - u),  v' = Dv lap v + uvv - (F + k)v.
   Every section feeds and kills at a different rate, so the same sheet makes coral, spots, mazes and stripes.
   Letters are held alive, copy is held bare, and the pattern has to grow round both. */

// A tab opened in the background can start with no size. Wait until there's something to measure.
if (!innerWidth || !innerHeight) await new Promise(go => { const look = () => { if (innerWidth && innerHeight) { removeEventListener('resize', look); go(); } }; addEventListener('resize', look); });
const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
const root = document.documentElement, still = new URLSearchParams(location.search).has('still') || matchMedia('(prefers-reduced-motion: reduce)').matches;
const front = document.body.classList.contains('front'), narrow = () => innerWidth < 700;

/* feed, kill, size of the marks, stretch 0..1, grain angle, threshold of the mark, inner ring, gloss; then skin, mark, inner mark, letters */
const SKINS = {
  coral:    { F: .0545, k: .062,  size: 1,    pull: 0,   ang: 0,   edge: .17, ring: .3,  gloss: .55, cut: 0,   c: ['#a5ecdf', '#ff7a66', '#ffb39c', '#f1283b'] },
  ladybird: { F: .0345, k: .0648, size: 1.9,  pull: 0,   ang: 0,   edge: .13, ring: 9,   gloss: 1,   cut: 0,   c: ['#cf1408', '#14090a', '#14090a', '#fff4e6'] },
  puffer:   { F: .029,  k: .057,  size: .95,  pull: 0,   ang: 0,   edge: .17, ring: 9,   gloss: .35, cut: 0,   c: ['#ffdc4a', '#4a3d10', '#4a3d10', '#1f1a05'] },
  slug:     { F: .058,  k: .0628, size: 1.35, pull: 0,   ang: 0,   edge: .1,  ring: .2,  gloss: .8,  cut: 0,   c: ['#1a36dc', '#070b2e', '#ffcb14', '#ffcb14'] },
  zebra:    { F: .031,  k: .0572,  size: 1.5,  pull: .78, ang: 1.2, edge: .16, ring: 9,   gloss: .12, cut: 0,   c: ['#ffffff', '#0f0f12', '#0f0f12', '#0f0f12'] },
  leopard:  { F: .036, k: .0637, size: 1.75, pull: 0,   ang: 0,   edge: .09, ring: .27, gloss: .14, cut: 1, c: ['#f0b04a', '#2a1507', '#b96a1c', '#2a1507'] },
  giraffe:  { F: .0385, k: .0578, size: 1.75, pull: 0,   ang: 0,   edge: .2,  ring: 9,   gloss: .14, cut: 0,   c: ['#94390f', '#ffe3b4', '#ffe3b4', '#ffe3b4'] },
  frog:     { F: .0222, k: .0538, size: 1.6,  pull: 0,   ang: 0,   edge: .15, ring: 9,   gloss: 1,   cut: 0,   c: ['#25cf8f', '#07120f', '#07120f', '#04150e'] },
};
const rgb = h => [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16) / 255);

/* ---------- lettering: single-line skeletons. Baseline 0, capitals 14 up. A cx cy rx ry from to is an arc in degrees. ---------- */
const SK = {
  A: [12, 'M0 0L6 -14L12 0M2.2 -4.8L9.8 -4.8'], B: [8.9, 'M0 0L0 -14L4.8 -14A4.8 -10.6 3.4 3.4 -90 90L0 -7.2M4.8 -7.2A4.8 -3.6 4.1 3.6 -90 90L0 0'], C: [12, 'A7 -7 7 7 -44 -316'],
  D: [11, 'M0 0L0 -14L4 -14A4 -7 7 7 -90 90L0 0'], E: [7.8, 'M7.8 -14L0 -14L0 0L7.8 0M0 -7.3L6.8 -7.3'], F: [7.4, 'M7.4 -14L0 -14L0 0M0 -7L6.4 -7'], G: [13.8, 'A7 -7 7 7 -44 -360L8.4 -7'],
  H: [10, 'M0 -14L0 0M10 -14L10 0M0 -7.2L10 -7.2'], I: [0, 'M0 -14L0 0'], J: [6, 'M6 -14L6 -3.8A2.5 -3.8 3.5 3.8 0 160'], K: [9.2, 'M0 -14L0 0M8.8 -14L0 -5.2M3.2 -8.2L9.2 0'], L: [7.2, 'M0 -14L0 0L7.2 0'],
  M: [14, 'M0 0L1.8 -14L7 -2.4L12.2 -14L14 0'], N: [10.4, 'M0 0L0 -14L10.4 0L10.4 -14'], O: [14, 'A7 -7 7 7 -90 -450'], P: [8.6, 'M0 0L0 -14L4.5 -14A4.5 -10 4.1 4 -90 90L0 -6'], Q: [14, 'A7 -7 7 7 -90 -450M8.8 -4.4L14 .6'],
  R: [9, 'M0 0L0 -14L4.5 -14A4.5 -10 4.1 4 -90 90L0 -6M4 -6L9 0'], S: [8.5, 'A4.4 -10.5 3.7 3.5 -30 -270A4.4 -3.5 4.1 3.5 -90 148'], T: [10, 'M0 -14L10 -14M5 -14L5 0'], U: [10, 'M0 -14L0 -5A5 -5 5 5 180 0L10 -14'],
  V: [11, 'M0 -14L5.5 0L11 -14'], W: [17, 'M0 -14L4.3 0L8.5 -13L12.7 0L17 -14'], X: [10, 'M0 -14L10 0M10 -14L0 0'], Y: [10, 'M0 -14L5 -6.6L10 -14M5 -6.6L5 0'], Z: [9.4, 'M.4 -14L9.2 -14L0 0L9.4 0'],
  a: [9.6, 'A4.8 -4.8 4.8 4.8 0 -360M9.6 -9.6L9.6 0'], b: [9.6, 'M0 -15L0 0M0 -4.8A4.8 -4.8 4.8 4.8 180 540'], c: [8.2, 'A4.8 -4.8 4.8 4.8 -44 -316'], d: [9.6, 'A4.8 -4.8 4.8 4.8 0 -360M9.6 -15L9.6 0'], e: [9.6, 'M0 -4.8L9.6 -4.8A4.8 -4.8 4.8 4.8 0 -312'],
  f: [5.4, 'M6 -14.7Q2.6 -15.4 2.6 -11.4L2.6 0M0 -9.4L5.4 -9.4'], g: [9.6, 'A4.8 -4.8 4.8 4.8 0 -360M9.6 -9.6L9.6 .4A4.9 .4 4.7 4.6 0 150'], h: [8.2, 'M0 -15L0 0M0 -5.4A4.1 -5.4 4.1 4.2 180 360L8.2 0'], i: [0, 'M0 -9.6L0 0M0 -13.6L0 -13.5'], j: [2, 'M2 -9.6L2 1.6Q2 5 -1.4 4.8M2 -13.6L2 -13.5'],
  k: [7.6, 'M0 -15L0 0M7 -9.6L0 -3.6M2.6 -5.9L7.6 0'], l: [0, 'M0 -15L0 0'], m: [14, 'M0 -9.6L0 0M0 -6A3.5 -6 3.5 3.6 180 360L7 0M7 -6A10.5 -6 3.5 3.6 180 360L14 0'], n: [8.2, 'M0 -9.6L0 0M0 -5.4A4.1 -5.4 4.1 4.2 180 360L8.2 0'], o: [9.6, 'A4.8 -4.8 4.8 4.8 -90 -450'],
  p: [9.6, 'M0 -9.6L0 5M0 -4.8A4.8 -4.8 4.8 4.8 180 540'], q: [9.6, 'A4.8 -4.8 4.8 4.8 0 -360M9.6 -9.6L9.6 5'], r: [4.8, 'M0 -9.6L0 0M0 -5.2A4.1 -5.2 4.1 4.4 180 292'], s: [6.8, 'A3.5 -7.2 2.9 2.4 -28 -270A3.5 -2.4 3.2 2.4 -90 150'], t: [5.4, 'M2.7 -13.4L2.7 -2.4Q2.7 0 5.4 -.2M0 -9.4L5.4 -9.4'],
  u: [8.2, 'M0 -9.6L0 -4.2A4.1 -4.2 4.1 4.2 180 0L8.2 -9.6M8.2 -4.2L8.2 0'], v: [8.4, 'M0 -9.6L4.2 0L8.4 -9.6'], w: [13, 'M0 -9.6L3.3 0L6.5 -9L9.7 0L13 -9.6'], x: [7.8, 'M0 -9.6L7.8 0M7.8 -9.6L0 0'], y: [8.6, 'M0 -9.6L4.4 -.4M8.6 -9.6L2 5'], z: [7.2, 'M.2 -9.6L7 -9.6L0 0L7.2 0'],
  0: [9, 'A4.5 -7 4.5 7 -90 -450'], 1: [3.4, 'M0 -11.4L3.4 -14L3.4 0'], 2: [8.8, 'A4.3 -9.9 4 4.1 190 395L0 0L8.8 0'], 3: [8.4, 'A4 -10.5 3.6 3.5 205 450A4 -3.7 4.4 3.7 -90 152'], 4: [9.4, 'M7 0L7 -14L0 -4L9.4 -4'], 5: [8.6, 'M7.6 -14L1.6 -14L.9 -8A4 -4.7 4.6 4.7 228 512'],
  6: [9, 'M7 -14L.8 -7A4.5 -4.5 4.5 4.5 212 572'], 7: [8.6, 'M0 -14L8.6 -14L2.6 0'], 8: [8.6, 'A4.3 -10.6 3.5 3.4 -90 -450M4.3 -7.2A4.3 -3.6 4.3 3.6 -90 270'], 9: [9, 'M2 0L8.2 -7A4.5 -9.5 4.5 4.5 32 392'],
  '.': [0, 'M0 -.1L0 0'], ',': [1, 'M1 -.4L0 2.4'], ':': [0, 'M0 -8L0 -7.9M0 -.1L0 0'], ';': [1, 'M1 -8L1 -7.9M1 -.4L0 2.4'], '!': [0, 'M0 -14L0 -4.4M0 -.1L0 0'], '?': [7, 'A3.5 -10.5 3.5 3.5 190 420L3.5 -4.4M3.5 -.1L3.5 0'], "'": [0, 'M0 -14.6L0 -11'], '’': [1, 'M1 -14.6L0 -11.4'], '‘': [1, 'M0 -14.6L1 -11.4'],
  '“': [4, 'M0 -14.6L1 -11.4M3 -14.6L4 -11.4'], '”': [4, 'M1 -14.6L0 -11.4M4 -14.6L3 -11.4'], '"': [3, 'M0 -14.6L0 -11.4M3 -14.6L3 -11.4'], '-': [5, 'M0 -5L5 -5'], '–': [8, 'M0 -5L8 -5'], '—': [11, 'M0 -5L11 -5'], '(': [3.4, 'A9 -6 9 9.6 238 122'], ')': [3.4, 'A-5.6 -6 9 9.6 -58 58'],
  '/': [7, 'M0 2L7 -15'], '+': [8, 'M0 -5L8 -5M4 -9L4 -1'], '#': [9, 'M2.4 0L4.4 -14M6.4 0L8.4 -14M.4 -4.6L8.6 -4.6M1 -9.4L9.2 -9.4'], '&': [11, 'M11 0L2.8 -9.6A4.8 -11 2.7 3 150 385L1.4 -6.4A4.2 -3.7 4.2 3.7 220 60L10.6 -6'], '*': [6, 'M3 -14L3 -8M.4 -12.5L5.6 -9.5M.4 -9.5L5.6 -12.5'],
};
const cut = {};
function glyph(ch, step = 12) { // -> [advance, [[x, y], ...] per stroke]
  const key = ch + step; if (cut[key]) return cut[key]; const g = SK[ch]; if (!g) return null;
  const out = []; let cur = null;
  for (const [, c, n] of g[1].matchAll(/([MLQA])([^MLQA]*)/g)) {
    const v = n.trim().split(/[ ,]+/).map(Number);
    if (c === 'M') out.push(cur = [[v[0], v[1]]]);
    else if (c === 'L') cur.push([v[0], v[1]]);
    else if (c === 'Q') { const [x0, y0] = cur.at(-1), k = Math.max(2, Math.round(72 / step)); for (let i = 1; i <= k; i++) { const t = i / k, s = 1 - t; cur.push([s * s * x0 + 2 * s * t * v[0] + t * t * v[2], s * s * y0 + 2 * s * t * v[1] + t * t * v[3]]); } }
    else { const k = Math.max(2, Math.round(Math.abs(v[5] - v[4]) / step)); for (let i = 0; i <= k; i++) { const a = (v[4] + (v[5] - v[4]) * i / k) * Math.PI / 180, p = [v[0] + Math.cos(a) * v[2], v[1] + Math.sin(a) * v[3]]; if (!i) { if (!cur || Math.hypot(p[0] - cur.at(-1)[0], p[1] - cur.at(-1)[1]) > .6) out.push(cur = [p]); } else cur.push(p); } }
  }
  return cut[key] = [g[0], out];
}
const canSet = t => [...t].every(c => c === ' ' || SK[c]);
/* set text in lines no wider than `max` units; gap is the space between letters */
function setType(text, max, gap, step) {
  const words = [], lines = [];
  for (const w of text.trim().split(/\s+/)) { let x = 0; const g = []; for (const c of w) { const k = glyph(c, step); if (!k) continue; g.push([x, k[1], c]); x += k[0] + gap; } words.push([x - gap, g]); }
  let line = null; for (const [w, g] of words) { if (!line || line.w + 6 + gap + w > max) lines.push(line = { w: 0, g: [] }); const x0 = line.g.length ? line.w + 5 + gap : 0; for (const [x, s, c] of g) line.g.push([x0 + x, s, c]); line.w = x0 + w; }
  return lines;
}

/* ---------- shaders ---------- */
const MAXS = 9;
const HEAD = `#version 300 es
precision highp float; precision highp int; precision highp sampler2D;
uniform ivec2 N; uniform float oy, cell; uniform int nS; uniform vec4 A[${MAXS}], B[${MAXS}];
float wob(float x) { return 7. * sin(x * .031 + 1.) + 5. * sin(x * .083 + 2.) + 2. * sin(x * .21); }
int sec(vec2 d) { float y = d.y + wob(d.x); int k = 0; for (int i = 1; i < nS; i++) if (y > A[i].x) k = i; return k; }
float h1(vec2 p) { p = fract(p * vec2(.1031, .11369)); p += dot(p, p.yx + 19.19); return fract((p.x + p.y) * p.x); }
float ns(vec2 p) { vec2 i = floor(p), f = fract(p); f = f * f * (3. - 2. * f); return mix(mix(h1(i), h1(i + vec2(1, 0)), f.x), mix(h1(i + vec2(0, 1)), h1(i + 1.), f.x), f.y); }
`;
const SIM = HEAD + `
uniform sampler2D S, M; uniform vec4 P, Q, X; uniform vec2 W; out vec2 o;
vec2 s(ivec2 p) { return texelFetch(S, (p + N) % N, 0).rg; }
void main() {
  ivec2 p = ivec2(gl_FragCoord.xy); float ny = float(N.y);
  vec2 d = vec2(float(p.x) + .5, oy + mod(float(p.y) - mod(oy, ny) + ny, ny) + .5), uv = (d - vec2(0, oy)) / vec2(N);
  vec4 m = texture(M, uv); int i = sec(d); vec4 a = A[i], b = B[i]; float F = a.y, K = a.z; if (X.z > .5) { F = X.x; K = X.y; }
  vec2 c = s(p), e = s(p + ivec2(1, 0)), w = s(p - ivec2(1, 0)), n = s(p + ivec2(0, 1)), t = s(p - ivec2(0, 1)), ne = s(p + 1), sw = s(p - 1), nw = s(p + ivec2(-1, 1)), se = s(p + ivec2(1, -1));
  vec2 lap = (4. * (e + w + n + t) + ne + sw + nw + se - 20. * c) / 6.;
  if (b.x > 0.) {
    float th = b.y + 1.5 * (ns(d * .011) - .5) + .5 * sin(d.x * .017);
    vec2 q = 9. / vec2(N), g = vec2(textureLod(M, uv + vec2(q.x, 0), 4.5).g - textureLod(M, uv - vec2(q.x, 0), 4.5).g, textureLod(M, uv + vec2(0, q.y), 4.5).g - textureLod(M, uv - vec2(0, q.y), 4.5).g);
    vec2 r = vec2(cos(th), sin(th)), f = vec2(-g.y, g.x); if (dot(f, r) < 0.) f = -f; r = normalize(r + f * 9.);
    lap = mix(lap, r.x * r.x * (e + w - 2. * c) + r.y * r.y * (n + t - 2. * c) + r.x * r.y * .5 * (ne + sw - nw - se), b.x);
  }
  float R = a.w, uvv = c.x * c.y * c.y;
  vec2 v = c + vec2(.2097, .105) * lap + R * vec2(-uvv + F * (1. - c.x), uvv - (F + K) * c.y);
  if (P.w > 0.) { vec2 ab = Q.xy - P.xy, ap = d - P.xy; float h = clamp(dot(ap, ab) / max(dot(ab, ab), 1e-4), 0., 1.); if (length(ap - ab * h) < P.z) v = mix(v, vec2(.4, .34), P.w); }
  if (X.w > .5) v = mix(v, vec2(.4, .34), m.b);
  if (d.y > W.x && d.y < W.y) v = vec2(1, 0);
  float L = clamp(m.r * 1.15 - .05, 0., 1.), O = m.g * (1. - L);
  v = mix(v, vec2(.35, .42), L * .5); v = mix(v, vec2(1, 0), O * .35);
  o = clamp(v, 0., 1.);
}`;
const SHOW = HEAD + `
uniform sampler2D S, M; uniform vec2 res; uniform vec3 C[${MAXS * 4}]; uniform vec4 G[${MAXS}]; out vec4 o;
float at(ivec2 p);
float li(vec2 g) { g -= .5; vec2 f = fract(g); ivec2 i = ivec2(floor(g)); return mix(mix(at(i), at(i + ivec2(1, 0)), f.x), mix(at(i + ivec2(0, 1)), at(i + 1), f.x), f.y); }
float at(ivec2 p) { return texelFetch(S, ivec2(clamp(p.x, 0, N.x - 1), ((p.y % N.y) + N.y) % N.y), 0).g; }
vec4 bw(float t) { float s = 1. - t; return vec4(s * s * s, 3. * t * t * t - 6. * t * t + 4., 3. * s * s * s - 6. * s * s + 4., t * t * t) / 6.; }
vec4 dw(float t) { float s = 1. - t; return vec4(-s * s, 3. * t * t - 4. * t, -3. * s * s + 4. * s, t * t) / 2.; }
vec3 bi(vec2 g) { g -= .5; vec2 f = fract(g); ivec2 i = ivec2(floor(g)); vec4 wx = bw(f.x), wy = bw(f.y), dx = dw(f.x), dy = dw(f.y); vec3 r = vec3(0);
  for (int y = 0; y < 4; y++) { vec4 q = vec4(at(i + ivec2(-1, y - 1)), at(i + ivec2(0, y - 1)), at(i + ivec2(1, y - 1)), at(i + ivec2(2, y - 1))); r += vec3(dot(q, wx) * wy[y], dot(q, dx) * wy[y], dot(q, wx) * dy[y]); } return r; }
uniform vec3 V; // px per cell, first visible row, 0
void main() {
  vec2 d = vec2(gl_FragCoord.x, res.y - gl_FragCoord.y) / V.x + vec2(0, V.y);
  int i = sec(d); vec3 c0 = C[i * 4], c1 = C[i * 4 + 1], c2 = C[i * 4 + 2], c3 = C[i * 4 + 3]; vec4 g = G[i];
  vec3 b = bi(d); vec2 uv = (d - vec2(0, oy)) / vec2(N); vec4 m = texture(M, uv); float px = .75 / V.x;
  float slope = max(length(b.yz), .004), L = mix(smoothstep(.34, .66, m.r), smoothstep(.12, .3, m.r), smoothstep(.5, .9, m.g)), bare = smoothstep(.55, .9, m.g) * (1. - L);
  float e = g.x;
  float v = b.x * (1. - bare), k = clamp(.5 + (v - e) / (slope * px * 2.), 0., 1.), r = clamp(.5 + (v - g.y) / (slope * px * 2.), 0., 1.);
  if (g.w > 0.) c1 = mix(c1, mix(c2, c0, .55), smoothstep(.56, .6, ns(d * .11 + 7.)) * (1. - L)); // a rosette is a ring with bites out of it
  // light from the upper left: marks stand proud of the skin
  float pore = ns(d * 1.9) * .6 + ns(d * 4.3) * .4; vec2 dn = -b.yz * 9.; dn += (vec2(ns(d * 1.9 + 3.) - .5, ns(d * 1.9 + 11.) - .5)) * mix(.16, .06, g.z);
  vec3 n = normalize(vec3(dn * mix(.35, 1., k), 1.)), l = normalize(vec3(-.5, -.62, .75)), hv = normalize(l + vec3(0, 0, 1));
  float lam = clamp(dot(n, l) / l.z, 0., 1.6), sp = pow(max(dot(n, hv), 0.), 46.);
  float sh = smoothstep(e - .06, e + .08, .5 * li(d - vec2(1.4, 1.8)) + .5 * li(d - vec2(2., 2.5))) * (1. - k) * (1. - bare);
  vec3 skin = c0 * (.965 + .07 * pore) * mix(.93, 1.02, clamp(lam - .4, 0., 1.)); skin *= 1. - .26 * sh;
  vec3 mark = mix(c1, c2, r); mark = mix(mark, c3, L); mark *= .82 + .2 * lam + .06 * (pore - .5); mark += sp * g.z * vec3(.5, .52, .55);
  vec3 col = mix(skin, mark, max(k, 0.));
  o = vec4(col, 1);
}`;

/* ---------- the sheet ---------- */
const cv = $('canvas.hide'), gl = cv && cv.getContext('webgl2', { alpha: false, antialias: false, powerPreference: 'high-performance' });
const floatOK = gl && gl.getExtension('EXT_color_buffer_float'), halfOK = gl && !floatOK && gl.getExtension('EXT_color_buffer_half_float');
if (gl && (floatOK || halfOK)) start(); else root.classList.remove('live');

function prog(fs) {
  const p = gl.createProgram(); for (const [t, s] of [[gl.VERTEX_SHADER, '#version 300 es\nvoid main(){vec2 p=vec2((gl_VertexID<<1)&2,gl_VertexID&2);gl_Position=vec4(p*2.-1.,0,1);}'], [gl.FRAGMENT_SHADER, fs]]) { const h = gl.createShader(t); gl.shaderSource(h, s); gl.compileShader(h); if (!gl.getShaderParameter(h, gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(h)); gl.attachShader(p, h); }
  gl.linkProgram(p); const u = {}; for (let i = 0, n = gl.getProgramParameter(p, gl.ACTIVE_UNIFORMS); i < n; i++) { const q = gl.getActiveUniform(p, i).name; u[q.replace('[0]', '')] = gl.getUniformLocation(p, q); } return { p, u };
}
function start() {
  root.classList.add('live'); gl.bindVertexArray(gl.createVertexArray());
  const sim = prog(SIM), show = prog(SHOW), mc = document.createElement('canvas'), mx = mc.getContext('2d', { willReadFrequently: false });
  let W, H, cell, Nx, Ny, dpr, tex = [], fb = [], cur = 0, mt, oy = 0, secs = [], heads = [], bares = [], dirty = true, its = still ? 0 : 14, awake = 1e9, over = null, wash = null;
  const top = () => front ? scrollY : 0, margin = () => front ? .32 : 0;

  function letters() { // set every heading, reserve its height, keep the real text for everyone who needs it
    for (const el of $$('[data-grow], [data-title]')) {
      const text = el.textContent; if (!canSet(text)) continue; el.classList.remove('set'); el.style.height = '';
      const size = parseFloat(getComputedStyle(el).fontSize), u = size * .72 / 14, max = el.clientWidth / u, inner = !front && size < 100;
      const heavy = inner ? 2.5 : 3.05, gap = heavy + (inner ? 1.9 : 1.5), src = el.dataset.lines && el.dataset.lines.split('|');
      let lines = src ? src.flatMap(t => setType(t, 1e9, gap)) : setType(text, max - heavy, gap), s = u; const wide = Math.max(...lines.map(l => l.w)) + heavy * 1.4; if (wide > max) s = u * max / wide;
      const lead = inner ? 23.5 : 22.6, h = heads.find(q => q.el === el) || { el, p: still ? 1 : 0, free: still || heads.length ? 1 : 0 }; Object.assign(h, { lines, s, heavy, lead }); if (!heads.includes(h)) heads.push(h);
      el.style.height = ((lines.length - 1) * lead + 15 + heavy + 7) * s + 'px'; el.classList.add('set');
    }
  }
  function size() {
    W = root.clientWidth; const mast = !front && $('.mast'); letters(); H = front ? innerHeight : mast.offsetHeight; if (!front) cv.style.height = H + 'px';
    dpr = Math.min(devicePixelRatio || 1, narrow() ? 2 : 1.5); cv.width = Math.round(W * dpr); cv.height = Math.round(H * dpr);
    const c = narrow() ? 2.5 : Math.max(2.8, Math.sqrt(W * H / 160000)); const nx = Math.ceil(W / c), ny = Math.ceil(H * (1 + 2 * margin()) / c) + 2;
    if (nx !== Nx || ny !== Ny) { Nx = nx; Ny = ny; cell = c; make(); }
    cell = c; const y0 = top() - (front ? 0 : 0), rel = r => ({ x: r.left / c, y: (r.top + (front ? scrollY : scrollY)) / c, w: r.width / c, h: r.height / c });
    secs = front ? $$('[data-skin]').map(e => ({ y: rel(e.getBoundingClientRect()).y, s: SKINS[e.dataset.skin], n: e.dataset.skin })) : [{ y: -99, s: SKINS[pick()], n: pick() }];
    if (!front) { const s = secs[0].s; mast.style.setProperty('--skin', s.c[0]); mast.dataset.skin = secs[0].n; }
    for (const h of heads) h.box = rel(h.el.getBoundingClientRect());
    bares = $$('[data-bare]' + (front ? '' : ', .mast .nav, .mast .meta')).map(e => { const r = rel(e.getBoundingClientRect()), px = narrow() ? 16 : 30, py = narrow() ? 14 : 24; return [r.x - px / c, r.y - py / c, r.w + 2 * px / c, r.h + 2 * py / c, 26 / c]; });
    dirty = true; wake();
  }
  function pick() { const t = document.title; if (document.body.classList.contains('index')) return 'giraffe'; if (document.body.classList.contains('lost')) return 'zebra'; let h = 7; for (const c of t) h = (h * 31 + c.charCodeAt(0)) >>> 0; return ['coral', 'ladybird', 'puffer', 'slug', 'leopard', 'frog'][h % 6]; }
  function make() {
    tex.forEach(t => gl.deleteTexture(t)); tex = []; fb = []; cur = 0; const d = new Float32Array(Nx * Ny * 2); let q = 9; const rnd = () => (q = (q * 16807) % 2147483647) / 2147483647;
    for (let i = 0; i < Nx * Ny; i++) d[i * 2] = 1;
    const y0 = still ? 0 : Math.round((front && scrollY < 50 ? 1.02 * H : 0) / cell), n = Nx * Ny / 420; // the first screen starts bare and grows from the name; everything below is already seeded
    for (let i = 0; i < n; i++) { const x = rnd() * Nx | 0, y = y0 + rnd() * (Ny - y0) | 0, r = 2 + rnd() * 3; for (let b = -5; b <= 5; b++) for (let a = -5; a <= 5; a++) if (a * a + b * b < r * r) { const j = (((y + b + Ny) % Ny) * Nx + (x + a + Nx) % Nx) * 2; d[j] = .45; d[j + 1] = .32; } }
    for (let i = 0; i < 2; i++) { const t = gl.createTexture(); gl.bindTexture(gl.TEXTURE_2D, t); gl.texImage2D(gl.TEXTURE_2D, 0, f32 ? gl.RG32F : gl.RG16F, Nx, Ny, 0, gl.RG, gl.FLOAT, d); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.NEAREST); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.NEAREST); const f = gl.createFramebuffer(); gl.bindFramebuffer(gl.FRAMEBUFFER, f); gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, t, 0); tex.push(t); fb.push(f); if (f32 && gl.checkFramebufferStatus(gl.FRAMEBUFFER) !== gl.FRAMEBUFFER_COMPLETE) { f32 = false; return make(); } } // some phones only draw to half floats
    if (mt) gl.deleteTexture(mt); mc.width = Nx; mc.height = Ny; mt = gl.createTexture(); gl.bindTexture(gl.TEXTURE_2D, mt); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE); warm = still ? 2000 : 0;
  }
  var f32 = !!floatOK; let warm = still ? 2000 : 0;

  function mask() { // red holds letters alive, green holds skin bare
    mx.setTransform(1, 0, 0, 1, 0, 0); mx.globalCompositeOperation = 'source-over'; mx.fillStyle = '#000'; mx.fillRect(0, 0, Nx, Ny); mx.globalCompositeOperation = 'lighter'; mx.lineCap = mx.lineJoin = 'round';
    for (const [x, y, w, h, r] of bares) { if (y + h < oy || y > oy + Ny) continue; mx.fillStyle = '#0f0'; mx.beginPath(); mx.roundRect(x, y - oy, w, h, r); mx.fill(); }
    if (fresh) { // skin that has just come into the bath is sprinkled with a few live cells so it never stays bald
      mx.fillStyle = '#00f'; const [a, b] = fresh, q = narrow() ? 19 : 25; for (let j = Math.floor(a / q); j * q < b; j++) for (let i = 0; i * q < Nx; i++) { const r = Math.abs(Math.sin(i * 127.1 + j * 311.7) * 43758.5453) % 1, r2 = Math.abs(Math.sin(i * 269.5 + j * 183.3) * 28001.8384) % 1; mx.beginPath(); mx.ellipse((i + r) * q, (j + r2) * q - oy, 3 + r2 * 2, 2.6 + r * 2, r * 3, 0, 7); mx.fill(); }
    }
    for (const h of heads) {
      if (!h.p || h.box.y > oy + Ny || h.box.y + h.box.h < oy) continue; const s = h.s / cell;
      for (const [col, grow] of [[`rgb(0,${Math.round(255 * h.free)},0)`, h.heavy < 2.8 ? 1.9 : 2.3], ['#f00', 0]]) {
        mx.strokeStyle = col; mx.beginPath(); let li = 0;
        for (const l of h.lines) { const by = h.box.y - oy + (15 + h.heavy / 2 + li++ * h.lead) * s, bx = h.box.x + h.heavy * .6 * s;
          let gi = 0; for (const [x, strokes] of l.g) { const p = Math.min(1, Math.max(0, h.p * (1 + l.g.length * .12) - gi++ * .12)); if (!p) continue;
            for (const st of strokes) { let len = 0; for (let i = 1; i < st.length; i++) len += Math.hypot(st[i][0] - st[i - 1][0], st[i][1] - st[i - 1][1]); let left = len * p; mx.moveTo(bx + (x + st[0][0]) * s, by + st[0][1] * s);
              for (let i = 1; i < st.length && left > 0; i++) { const a = st[i - 1], b = st[i], q = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1e-6, t = Math.min(1, left / q); left -= q; mx.lineTo(bx + (x + a[0] + (b[0] - a[0]) * t) * s, by + (a[1] + (b[1] - a[1]) * t) * s); } } } }
        mx.lineWidth = (h.heavy + grow * 2) * s; mx.stroke();
      }
    }
    gl.activeTexture(gl.TEXTURE1); gl.bindTexture(gl.TEXTURE_2D, mt); gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, false); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, mc); gl.generateMipmap(gl.TEXTURE_2D); dirty = false;
  }
  const flat = f => new Float32Array(secs.flatMap(f));
  function common({ p, u }) {
    gl.useProgram(p); gl.activeTexture(gl.TEXTURE1); gl.bindTexture(gl.TEXTURE_2D, mt); gl.uniform1i(u.S, 0); gl.uniform1i(u.M, 1); gl.uniform2i(u.N, Nx, Ny); gl.uniform1f(u.oy, oy); gl.uniform1i(u.nS, secs.length);
    const z = 3 / cell; // keep the marks the same size on screen whatever the grid
    gl.uniform4fv(u.A, flat(q => { const s = q.s.size * z * (narrow() ? .78 : 1); return [q.y, q.s.F, q.s.k, Math.min(1, 1 / (s * s))]; })); if (u.B) gl.uniform4fv(u.B, flat(q => [q.s.pull, q.s.ang, 0, 0]));
  }
  let ptr = null, last = null, fresh = null;
  function step(n) {
    common(sim); const { u } = sim; gl.viewport(0, 0, Nx, Ny); gl.uniform4f(u.X, over ? over[0] : 0, over ? over[1] : 0, over ? 1 : 0, fresh ? 1 : 0); gl.activeTexture(gl.TEXTURE0);
    gl.uniform2f(u.W, wash ? wash[0] : 0, wash ? wash[1] : 0);
    for (let i = 0; i < n; i++) { const p = i < 2 ? ptr : null; gl.uniform4f(u.P, p ? p[0] : 0, p ? p[1] : 0, p ? p[4] : 0, p ? .9 : 0); gl.uniform4f(u.Q, p ? p[2] : 0, p ? p[3] : 0, 0, 0); if (wash && i === 2) gl.uniform2f(u.W, 0, 0); if (fresh && i === 1) gl.uniform4f(u.X, over ? over[0] : 0, over ? over[1] : 0, over ? 1 : 0, 0); gl.bindTexture(gl.TEXTURE_2D, tex[cur]); cur ^= 1; gl.bindFramebuffer(gl.FRAMEBUFFER, fb[cur]); gl.drawArrays(gl.TRIANGLES, 0, 3); }
    ptr = null; wash = null; fresh = null;
  }
  function draw() {
    common(show); const { u } = show; gl.bindFramebuffer(gl.FRAMEBUFFER, null); gl.viewport(0, 0, cv.width, cv.height); gl.activeTexture(gl.TEXTURE0); gl.bindTexture(gl.TEXTURE_2D, tex[cur]);
    gl.uniform2f(u.res, cv.width, cv.height); gl.uniform3f(u.V, cv.width / W * cell, top() / cell, 0); gl.uniform3fv(u.C, new Float32Array(secs.flatMap(q => q.s.c.flatMap(rgb)))); gl.uniform4fv(u.G, flat(q => [q.s.edge, q.s.ring, q.s.gloss, q.s.cut])); gl.drawArrays(gl.TRIANGLES, 0, 3);
  }

  /* ---------- time ---------- */
  let raf = 0, t0 = 0, slow = 0, seen = -1, seedAt = 0, wipeY = -1;
  const wake = (ms = 14000) => { awake = Math.max(awake === 1e9 ? 0 : awake, performance.now() + ms); if (!raf && !document.hidden) { t0 = performance.now(); raf = requestAnimationFrame(tick); } };
  const more = n => { warm = Math.max(warm, n); if (!raf) raf = requestAnimationFrame(tick); };
  function place() { const want = Math.max(0, Math.round((top() - margin() * H) / cell)); if (want !== oy) { fresh = want > oy ? [Math.max(oy + Ny, want), want + Ny] : [want, Math.min(oy, want + Ny)]; oy = want; dirty = true; } }
  function tick(t) {
    raf = 0; const dt = Math.min(60, t - t0); t0 = t; place();
    for (const h of heads) if (h.p < 1 && h.box.y * cell < top() + H * .86) { h.p = Math.min(1, h.p + dt / 1500); dirty = true; }
    const h0 = heads[0]; if (h0 && h0.p === 1 && h0.free < 1 && (h0.wait = (h0.wait || 0) + dt) > 1600) { h0.free = Math.min(1, h0.free + dt / 700); dirty = true; } // the name feeds the first growth, then shakes itself loose
    if (wipeY >= 0) { const a = wipeY; wipeY += dt * .0022; wash = [top() / cell + a * H / cell - 2, top() / cell + wipeY * H / cell]; if (wipeY > 1) wipeY = -1; }
    if (t > seedAt && !ptr) { seedAt = t + 260; const y = (Math.random() < .5 ? -.2 : 1.2) * H / cell + top() / cell; const x = Math.random() * Nx; ptr = [x, y, x + 2, y, 2.6]; }
    if (dirty) mask(); 
    if (warm > 0) { const n = Math.min(warm, 24); step(n); gl.finish(); warm -= n; if (warm > 0) { if (warm % 600 < 24 && warm < 2100) draw(); raf = requestAnimationFrame(tick); return; } } else if (!still) step(its);
    draw();
    slow = slow * .92 + (dt > 24 ? .08 : 0); if (slow > .5 && its > 5) { its--; slow = .2; } else if (slow < .02 && its < 18) its += .05;
    if (front) lab(); if (t < awake && !still) raf = requestAnimationFrame(tick);
  }

  /* ---------- hands ---------- */
  const pt = e => [e.clientX / cell, (e.clientY + (front ? scrollY : scrollY)) / cell];
  addEventListener('pointermove', e => { if (e.pointerType === 'touch' || still) return; const p = pt(e); if (last && Math.hypot(p[0] - last[0], p[1] - last[1]) < 90) { ptr = [...last, ...p, e.buttons ? 5 : 2.2]; wake(9000); } last = p; }, { passive: true });
  addEventListener('pointerdown', e => { if (e.target.closest('a, button, .lab')) return; const p = pt(e); last = p; ptr = [p[0], p[1], p[0] + .1, p[1], 7]; seedAt = performance.now() + 300; if (still) more(500); else wake(); }, { passive: true });
  addEventListener('scroll', () => { if (still) return more(600); wake(); if (over && Math.abs(scrollY - over[2]) > H * .6) over = null; }, { passive: true });
  document.addEventListener('visibilitychange', () => { if (!document.hidden) wake(); else if (raf) { cancelAnimationFrame(raf); raf = 0; } });
  let rz; new ResizeObserver(() => { clearTimeout(rz); rz = setTimeout(size, 120); }).observe(document.body);
  cv.addEventListener('webglcontextlost', e => { e.preventDefault(); cancelAnimationFrame(raf); root.classList.remove('live'); });

  /* ---------- the chemistry pad: kill runs across, feed runs up. The curve is where the reaction can keep itself alive: k = sqrt(F) / 2 - F ---------- */
  const box = $('.lab'), K0 = .045, K1 = .07, F1 = .075; let pad, dot, read;
  if (box) {
    box.hidden = false; pad = $('.pad'); dot = $('i', pad); read = $('[data-read]'); const c = $('canvas', pad), g = c.getContext('2d'), X = k => (k - K0) / (K1 - K0) * c.width, Y = f => (1 - f / F1) * c.height;
    g.fillStyle = '#dfe9e6'; g.fillRect(0, 0, c.width, c.height); g.fillStyle = '#8fd8c8'; g.beginPath(); g.moveTo(0, c.height); for (let f = 0; f <= F1; f += .001) g.lineTo(X(Math.sqrt(f) / 2 - f), Y(f)); g.lineTo(0, 0); g.fill();
    for (const s of Object.values(SKINS)) { g.fillStyle = s.c[1]; g.strokeStyle = '#fff'; g.lineWidth = 3; g.beginPath(); g.arc(X(s.k), Y(s.F), 9, 0, 7); g.stroke(); g.fill(); }
    const set = (f, k) => { over = [Math.min(F1 - .002, Math.max(.006, f)), Math.min(K1 - .001, Math.max(K0 + .001, k)), scrollY]; if (still) more(700); else wake(); };
    const drag = e => { const r = pad.getBoundingClientRect(); set((1 - (e.clientY - r.top) / r.height) * F1, K0 + (e.clientX - r.left) / r.width * (K1 - K0)); };
    pad.addEventListener('pointerdown', e => { pad.setPointerCapture(e.pointerId); drag(e); }); pad.addEventListener('pointermove', e => { if (e.buttons) drag(e); });
    pad.addEventListener('keydown', e => { const d = { ArrowUp: [.002, 0], ArrowDown: [-.002, 0], ArrowRight: [0, .0006], ArrowLeft: [0, -.0006] }[e.key]; if (!d) return; e.preventDefault(); const [f, k] = now(); set(f + d[0], k + d[1]); });
    $('[data-wash]').addEventListener('click', () => { if (still) { wash = [0, 1e6]; more(2000); } else { wipeY = 0; wake(20000); } });
  }
  const now = () => { if (over) return over; const y = (top() + H * .5) / cell; let k = secs[0]; for (const q of secs) if (y > q.y) k = q; return [k.s.F, k.s.k]; };
  let shown = ''; function lab() { if (!box) return; const [f, k] = now(), s = `feed ${f.toFixed(3)}`; dot.style.left = (k - K0) / (K1 - K0) * 100 + '%'; dot.style.top = (1 - f / F1) * 100 + '%'; if (s !== shown) read.textContent = shown = s; }

  size(); window.__morphogen = { step: n => { place(); if (dirty) mask(); step(n); draw(); }, state: () => ({ warm, Nx, Ny, cell, its, oy, over, awake: awake - performance.now(), raf }), mean() { const a = new Float32Array(Nx * Ny * 4); gl.bindFramebuffer(gl.FRAMEBUFFER, fb[cur]); gl.readPixels(0, 0, Nx, Ny, gl.RGBA, gl.FLOAT, a); let m = 0, bad = 0; for (let i = 1; i < a.length; i += 4) { m += a[i]; if (!(a[i] >= 0)) bad++; } return [m / Nx / Ny, bad]; } };
}
