/* Singularity. Every pixel follows a ray of light past a Schwarzschild black hole of mass 1 (so the hole is 2 across the radius).
   The path obeys u'' = 3u^2 - u, with u = 1/r. It is solved on the CPU once per camera distance, for every angle at once, and the
   shader looks the answer up: which word of the sky the ray ends on, and where it cuts the red disc on the way. No libraries. */

// A tab opened in the background can start with no size. Wait until there's something to measure.
if (!innerWidth || !innerHeight) await new Promise(go => { const look = () => { if (innerWidth && innerHeight) { removeEventListener('resize', look); go(); } }; addEventListener('resize', look); });
const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
const PI = Math.PI, rad = PI / 180, clamp = (v, a, b) => Math.min(b, Math.max(a, v)), lerp = (a, b, t) => a + (b - a) * t, ease = t => t * t * (3 - 2 * t);
const root = document.documentElement, front = document.body.classList.contains('front'), still = new URLSearchParams(location.search).has('still') || matchMedia('(prefers-reduced-motion: reduce)').matches;
const V = { add: (a, b) => [a[0] + b[0], a[1] + b[1], a[2] + b[2]], mul: (a, s) => [a[0] * s, a[1] * s, a[2] * s], dot: (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2], cross: (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]], norm: a => V.mul(a, 1 / Math.hypot(...a)) };
const spin = (v, k, a) => { const c = Math.cos(a), s = Math.sin(a); return V.add(V.add(V.mul(v, c), V.mul(V.cross(k, v), s)), V.mul(k, V.dot(k, v) * (1 - c))); };

/* ---------- light ---------- */
const NA = 512, NP = 176, PMAX = 3.4 * PI, DISC = [6, 15], ROWS = 9; // angles, steps of sweep, furthest sweep, disc from the last stable orbit outwards
function geodesics(r0, A = new Float32Array(NA * 2), U = new Float32Array(NA * NP)) {
  const u0 = 1 / r0, s = Math.min(1, 3 * Math.sqrt(3) * Math.sqrt(1 - 2 * u0) * u0), edge = r0 > 3 ? Math.asin(s) : PI - Math.asin(s), sub = 2, dp = PMAX / (NP - 1) / sub, k = Math.sqrt(1 - 2 * u0) * u0, f = u => 3 * u * u - u;
  for (let i = 0; i < NA; i++) {
    const x = i / (NA - 1) * 2 - 1, psi = clamp(x < 0 ? edge * (1 + x * x * x) : edge + (PI - edge) * x * x * x, 1e-4, PI - 1e-4); let u = u0, v = k / Math.tan(psi), end = -1; U[i] = u;
    for (let j = 1; j < NP; j++) { for (let q = 0; q < sub && end < 0; q++) { const a1 = f(u), a2 = f(u + v * dp / 2), v2 = v + a1 * dp / 2, a3 = f(u + v2 * dp / 2), v3 = v + a2 * dp / 2, a4 = f(u + v3 * dp), v4 = v + a3 * dp, nu = u + dp / 6 * (v + 2 * v2 + 2 * v3 + v4), nv = v + dp / 6 * (a1 + 2 * a2 + 2 * a3 + a4);
        if (nu <= 0) end = ((j - 1) * sub + q + u / (u - nu)) * dp; else if (nu > .5) { end = PMAX + 1; u = 1; } else { u = nu; v = nv; } }
      U[j * NA + i] = end < 0 ? u : end > PMAX ? 1 : 0; }
    A[i * 2] = end < 0 ? PMAX : Math.min(end, PMAX); A[i * 2 + 1] = 0; }
  return { r0, edge, A, U };
}
const sweep = (L, psi) => { const x = psi > L.edge ? .5 + .5 * Math.cbrt((psi - L.edge) / (PI - L.edge)) : .5 - .5 * Math.cbrt((L.edge - psi) / L.edge), f = x * (NA - 1), i = Math.min(NA - 2, Math.floor(f)); return lerp(L.A[i * 2], L.A[i * 2 + 2], f - i); };
const bend = (L, h, d) => { const c = V.dot(d, h), p = V.add(d, V.mul(h, -c)), s = Math.hypot(...p), P = sweep(L, Math.atan2(s, c)); return V.add(V.mul(h, -Math.cos(P)), V.mul(p, Math.sin(P) / (s || 1e-9))); }; // where on the sky the ray in direction d really ends

const FS = `#version 300 es
precision highp float; precision highp sampler2D; precision highp samplerCube;
uniform vec2 res, ctr; uniform float F, edge, veil; uniform vec3 h, N, X, Y; uniform mat3 R; uniform sampler2D A, U, name, disc; uniform samplerCube sky; uniform mat3 nm; uniform vec2 nz; uniform vec4 calm[8]; uniform vec2 row[${ROWS}]; 
out vec4 o; const float PI = 3.14159265, PM = ${PMAX.toFixed(6)};
float sweep(float x) { float f = x * ${NA - 1}., i = min(floor(f), ${NA - 2}.); int k = int(i); return mix(texelFetch(A, ivec2(k, 0), 0).r, texelFetch(A, ivec2(k + 1, 0), 0).r, f - i); }
float uAt(float x, float p) { float f = x * ${NA - 1}., g = p / PM * ${NP - 1}.; if (g >= ${NP - 1}.) return 0.; ivec2 i = ivec2(min(floor(f), ${NA - 2}.), min(floor(g), ${NP - 2}.)); vec2 w = vec2(f, g) - vec2(i);
  float a = texelFetch(U, i, 0).r, b = texelFetch(U, i + ivec2(1, 0), 0).r, c = texelFetch(U, i + ivec2(0, 1), 0).r, d = texelFetch(U, i + 1, 0).r; if (a * b * c * d <= 0. || max(max(a, b), max(c, d)) > .6) return 0.; return mix(mix(a, b, w.x), mix(c, d, w.x), w.y); }
void main() {
  vec2 px = vec2(gl_FragCoord.x, res.y - gl_FragCoord.y); vec3 d = normalize(vec3(px.x - ctr.x, ctr.y - px.y, -F));
  float cp = dot(d, h); vec3 e = -h, n = d - cp * h; float sn = length(n); n /= max(sn, 1e-6); float psi = atan(sn, cp);
  float x = psi > edge ? .5 + .5 * pow((psi - edge) / (PI - edge), 1. / 3.) : .5 - .5 * pow((edge - psi) / edge, 1. / 3.), ph = sweep(x), pw = 1. / F * cp * cp + .0004;
  float m = 1.; for (int i = 0; i < 8; i++) { vec4 c = calm[i]; if (c.z <= 0.) continue; vec2 q = abs(px - c.xy) - c.zw; m = min(m, smoothstep(0., 1., (length(max(q, 0.)) + min(max(q.x, q.y), 0.)) / (.05 * res.y))); }
  // the sky
  vec3 s = R * (cos(ph) * e + sin(ph) * n), w = nm * s; float ink = texture(sky, s).r; vec2 q = w.xy / w.z / nz * .5 + .5; vec2 gx = dFdx(q), gy = dFdy(q);
  float nk = textureGrad(name, q, gx, gy).r; ink *= m; if (w.z > 0. && q.x > 0. && q.x < 1. && q.y > 0. && q.y < 1.) ink = max(ink, nk * mix(1., m, veil));
  float hole = smoothstep(edge + pw, edge - pw, psi); vec3 col = mix(vec3(1. - ink), vec3(1. - m), hole);
  // the disc, furthest crossing first so nearer ones lie over it
  float a = dot(e, N), b = dot(n, N), p0 = atan(-a, b); p0 = mod(p0, PI);
  for (int k = 2; k >= 0; k--) { float p = p0 + float(k) * PI, u = uAt(x, p); if (u <= 0.) continue; float r = 1. / u; if (r < ${DISC[0]}. || r > ${DISC[1]}.) continue;
    vec3 P = r * (cos(p) * e + sin(p) * n); float th = atan(dot(P, X), dot(P, Y)), g = (r - ${DISC[0]}.) / ${((DISC[1] - DISC[0]) / ROWS).toFixed(5)}; int i = int(min(g, ${ROWS - 1}.)); vec2 rw = row[i];
    float du = fract((th / 6.2831853) * rw.x + rw.y), span = 6.2831853 * r; vec3 fx = dFdx(P), fy = dFdy(P); float rs = max(length(fx), length(fy)) / ${((DISC[1] - DISC[0]) / ROWS).toFixed(5)} * 64.;
    float ink2 = textureLod(disc, vec2(du, (float(i) + clamp(fract(g), .02, .98)) / ${ROWS}.), clamp(log2(max(rs, 1e-3)), 0., 6.)).r;
    float solid = smoothstep(12.6, 10.6, r), beta = sqrt(1. / (r - 2.)), c = dot(-normalize(cross(N, P)), normalize(e * 40. - P)), dop = sqrt(1. - beta * beta) / (1. - beta * c); // the side coming towards you is brighter
    float al = mix(ink2, 1., solid) * smoothstep(${DISC[1]}., ${(DISC[1] - .5).toFixed(1)}, r) * smoothstep(${DISC[0]}., ${(DISC[0] + .06).toFixed(2)}, r) * m;
    vec3 rd = mix(vec3(1., .3, .22), vec3(.76, .0, .0), clamp((dop - .68) / .6, 0., 1.)); col = mix(col, mix(rd, vec3(1), ink2 * solid), al); }
  o = vec4(col, 1);
}`;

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

/* ---------- the page's numbers ---------- */
const space = $('canvas.space'), typeC = $('canvas.type'), gl = space && space.getContext('webgl2', { alpha: false, antialias: false, powerPreference: 'high-performance' });
const small = () => innerWidth < 864;
// hole across and down the window, distance, tilt of the disc from face on, roll, how far the sky has turned
const KEYS = { far: [.785, .45, 38, 79, -15, 0], magnetmob: [.29, .5, 27, 74, 14, 52], drizzl: [.73, .5, 23, 85, -9, 95], afterarc: [.29, .5, 20, 58, 24, 140], lexora: [.74, .5, 18, 86, 10, 185], talks: [.26, .52, 16, 78, -20, 228], writing: [.77, .5, 14, 70, 12, 268] };
const SMALL = { far: [.5, .49, 100, 77, -15, 0], magnetmob: [.5, .27, 38, 74, 14, 52], drizzl: [.5, .27, 36, 85, -9, 95], afterarc: [.5, .27, 34, 58, 24, 140], lexora: [.5, .27, 32, 86, 10, 185], talks: [.5, .19, 36, 78, -20, 228], writing: [.5, .15, 40, 70, 12, 268] };
if (gl) begin(); else root.classList.remove('live');

function begin() {
  root.classList.add('live'); gl.bindVertexArray(gl.createVertexArray()); const aniso = gl.getExtension('EXT_texture_filter_anisotropic');
  const pr = gl.createProgram(); for (const [k, src] of [[gl.VERTEX_SHADER, '#version 300 es\nvoid main(){vec2 p=vec2((gl_VertexID<<1)&2,gl_VertexID&2);gl_Position=vec4(p*2.-1.,0,1);}'], [gl.FRAGMENT_SHADER, FS]]) { const s = gl.createShader(k); gl.shaderSource(s, src); gl.compileShader(s); if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(s)); gl.attachShader(pr, s); } gl.linkProgram(pr); gl.useProgram(pr);
  const un = new Proxy({}, { get: (t, k) => k in t ? t[k] : (t[k] = gl.getUniformLocation(pr, k)) }), T = {}; ['A', 'U', 'name', 'disc', 'sky'].forEach((n, i) => { T[n] = { i, t: gl.createTexture() }; gl.uniform1i(un[n], i); });
  const put = (n, kind = gl.TEXTURE_2D) => { gl.activeTexture(gl.TEXTURE0 + T[n].i); gl.bindTexture(kind, T[n].t); };
  const smooth = (kind, wrap) => { gl.generateMipmap(kind); gl.texParameteri(kind, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR); gl.texParameteri(kind, gl.TEXTURE_MAG_FILTER, gl.LINEAR); gl.texParameteri(kind, gl.TEXTURE_WRAP_S, wrap); gl.texParameteri(kind, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE); if (aniso) gl.texParameterf(kind, aniso.TEXTURE_MAX_ANISOTROPY_EXT, 8); };
  for (const n of ['A', 'U']) { put(n); for (const [p, v] of [[gl.TEXTURE_MIN_FILTER, gl.NEAREST], [gl.TEXTURE_MAG_FILTER, gl.NEAREST], [gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE], [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE]]) gl.texParameteri(gl.TEXTURE_2D, p, v); }
  const A = new Float32Array(NA * 2), U = new Float32Array(NA * NP); let light = null;
  const setLight = r => { if (light && Math.abs(light.r0 / r - 1) < 2e-4) return; light = geodesics(r, A, U); put('A'); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RG32F, NA, 1, 0, gl.RG, gl.FLOAT, A); put('U'); gl.texImage2D(gl.TEXTURE_2D, 0, gl.R32F, NA, NP, 0, gl.RED, gl.FLOAT, U); };

  /* the words */
  const said = JSON.parse($('#words').textContent), clean = s => s.replace(/&[a-z#0-9]+;/gi, ' ').replace(/[\u00a0\s]+/g, ' ').trim(), phrases = said.filter(s => s && s.length < 90).map(clean), long = [...new Set(said.join(' ').split(/\s+/).map(w => clean(w).replace(/^[^A-Za-z0-9]+|[^A-Za-z0-9]+$/g, '')).filter(w => w.length > 2 && w.length < 17 && canSet(w)))];
  let seed = 11; const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
  const texel = cv => { const x = cv.getContext('2d', { willReadFrequently: true }), d = x.getImageData(0, 0, cv.width, cv.height).data, o = new Uint8Array(cv.width * cv.height); for (let i = 0; i < o.length; i++) o[i] = d[i * 4]; return o; };
  const sheet = (w, h) => { const c = document.createElement('canvas'); c.width = w; c.height = h; const g = c.getContext('2d', { willReadFrequently: true }); g.fillStyle = '#000'; g.fillRect(0, 0, w, h); g.strokeStyle = g.fillStyle = '#fff'; g.lineCap = g.lineJoin = 'round'; return [c, g]; };

  const [dc, dg] = sheet(4096, 64 * ROWS), rows = []; // the disc: lines of his titles
  for (let i = 0; i < ROWS; i++) { const r = lerp(DISC[0], DISC[1], (i + .5) / ROWS), want = 2 * PI * r / ((DISC[1] - DISC[0]) / ROWS) * 64, rep = Math.max(1, Math.ceil(want / 4096)), s = 41 / 14, words = []; let w = 0; while (w < want / rep) { const p = phrases[(i * 5 + words.length * 3) % phrases.length]; if (!canSet(p)) { words.push(''); continue; } const l = setType(p, 1e9, 4.4)[0]; words.push([w, l]); w += (l.w + 16) * s; } const sq = 4096 / w; dg.lineWidth = i < 6 ? 5.6 : 7.6; dg.beginPath(); for (const q of words) if (q) for (const [x, st] of q[1].g) for (const pl of st) pl.forEach((p, k) => { const X = (q[0] + (8 + x + p[0]) * s) * sq, Y = i * 64 + 52 + p[1] * s; k ? dg.lineTo(X, Y) : dg.moveTo(X, Y); }); dg.stroke(); rows.push([rep, rnd()]); }
  put('disc'); gl.pixelStorei(gl.UNPACK_ALIGNMENT, 1); gl.texImage2D(gl.TEXTURE_2D, 0, gl.R8, 4096, 64 * ROWS, 0, gl.RED, gl.UNSIGNED_BYTE, texel(dc)); smooth(gl.TEXTURE_2D, gl.REPEAT);

  let W, H, F, dpr, calm = [], bends = [], stops = [], keep = [];
  const ray = (x, y) => V.norm([x - W / 2, H / 2 - y, -F]), key = n => (small() ? SMALL : KEYS)[n];
  const below = () => { const b = $('[data-name]').getBoundingClientRect(), u = parseFloat(getComputedStyle($('[data-name]')).fontSize) * .2; SMALL.far[1] = clamp((b.bottom + scrollY + u + F * 2 / Math.sqrt(SMALL.far[2]) * 1.09) / H, .4, .62); }; // on a tall window the hole hangs just under the name
  const FACES = [[[1, 0, 0], [0, 0, -1], [0, -1, 0]], [[-1, 0, 0], [0, 0, 1], [0, -1, 0]], [[0, 1, 0], [1, 0, 0], [0, 0, 1]], [[0, -1, 0], [1, 0, 0], [0, 0, -1]], [[0, 0, 1], [1, 0, 0], [0, -1, 0]], [[0, 0, -1], [-1, 0, 0], [0, -1, 0]]]; // forward, right, down
  function skyWords(avoid) { // about two thousand words on a sphere, drawn on the six faces of a cube
    seed = 23; const S = small() ? 1024 : 2048, set = FACES.map(() => sheet(S, S)), put1 = [], n = 2300; let tries = 0;
    for (let i = 0; i < n && tries < 9000; tries++) {
      const big = i < 14 ? 3.4 : i < 60 ? 2.1 : i < 210 ? 1.3 : i < 720 ? .86 : .56, text = i < 40 ? phrases[i % phrases.length].split(' ').slice(0, 3).join(' ') : long[Math.floor(rnd() * long.length)]; if (!canSet(text)) { i++; continue; }
      const l = setType(text, 1e9, big > 1 ? 3 : 4)[0], u = big * rad / 14, half = l.w * u / 2, z = rnd() * 2 - 1, q = rnd() * 2 * PI, c = [Math.sqrt(1 - z * z) * Math.cos(q), z, Math.sqrt(1 - z * z) * Math.sin(q)], right = V.norm(V.cross(c, [0, 1, 0])), up = V.cross(right, c), rr = Math.max(half, big * rad);
      if (avoid.some(a => V.dot(a, c) > Math.cos(half * .75 + 2.2 * rad))) continue; if (put1.some(([o, r, b]) => { const g = Math.acos(clamp(V.dot(o, c), -1, 1)); if (g > r + rr + .01) return false; const dv = V.add(c, V.mul(o, -1)); return Math.abs(V.dot(dv, up)) < (b + big) * rad * .95 && Math.abs(V.dot(dv, right)) < r + half + .012; })) continue; put1.push([c, half, big]); i++;
      FACES.forEach(([f, rt, dn], fi) => { if (V.dot(c, f) < .4) return; const g = set[fi][1]; g.beginPath(); for (const [x, st] of l.g) for (const pl of st) { let pen = false; for (const p of pl) { const a = (x + p[0] - l.w / 2) * u, b = -(p[1] + 7) * u, d = [c[0] + right[0] * a + up[0] * b, c[1] + right[1] * a + up[1] * b, c[2] + right[2] * a + up[2] * b], m = V.dot(d, f); if (m < .15) { pen = false; continue; } const X = (V.dot(d, rt) / m * .5 + .5) * S, Y = (V.dot(d, dn) / m * .5 + .5) * S; pen ? g.lineTo(X, Y) : g.moveTo(X, Y); pen = true; } }
        g.lineWidth = Math.max(1.5 * S / 2048, big * rad * S / 2 * (big > 2 ? .17 : .13)) * (.75 + .5 * (1 - V.dot(c, f))); g.stroke(); });
    }
    put('sky', gl.TEXTURE_CUBE_MAP); set.forEach(([c], i) => gl.texImage2D(gl.TEXTURE_CUBE_MAP_POSITIVE_X + i, 0, gl.R8, S, S, 0, gl.RED, gl.UNSIGNED_BYTE, texel(c))); smooth(gl.TEXTURE_CUBE_MAP, gl.CLAMP_TO_EDGE); return put1.length;
  }
  /* the name is written on the sky already bent, by sending each point of each letter back along its own ray,
     so that from the first viewpoint, and only from there, the hole straightens it out */
  let nm = [1, 0, 0, 0, 1, 0, 0, 0, 1], nz = [1, 1];
  const turnsAt = (p, i) => Math.abs((p[i][0] - p[i - 1][0]) * (p[i + 1][1] - p[i][1]) - (p[i][1] - p[i - 1][1]) * (p[i + 1][0] - p[i][0])) > 1e-6;
  function nameSky(el, k) {
    const L = geodesics(k[2]), h = ray(k[0] * W, k[1] * H), box = el.getBoundingClientRect(), fs = parseFloat(getComputedStyle(el).fontSize), u = fs * .73 / 14, top = box.top + (front ? scrollY : scrollY), hero = front || fs > 90, wt = hero ? 2.9 : 2.3, gap = wt + (hero ? 1.3 : 1.5), lines = front ? ['Pranav', 'Garg'].map(t => setType(t, 1e9, gap)[0]) : setType(el.textContent, box.width / u - 2, gap, 10), lead = front ? parseFloat(getComputedStyle(el).lineHeight) / u : 21.5;
    if (!front) el.style.height = ((lines.length - 1) * lead + 20) * u + 'px';
    const quads = [], B = [];
    lines.forEach((l, li) => { const y0 = top + (15.5 + li * lead) * u; for (const [x, st] of l.g) for (const pl of st) { const pts = []; pl.forEach((p, i) => { if (i) { const q = pl[i - 1], n = Math.ceil(Math.hypot(p[0] - q[0], p[1] - q[1]) / .8); for (let j = 1; j <= n; j++) pts.push([lerp(q[0], p[0], j / n), lerp(q[1], p[1], j / n)]); } else pts.push(p); });
      const sky = (a, b) => { const d = bend(L, h, ray(box.left + (wt / 2 + x + a) * u, y0 + b * u)); B.push(d); return d; };
      pts.forEach((p, i) => { const cap = []; for (let j = 0; j < 28; j++) cap.push(sky(p[0] + Math.cos(j * PI / 14) * wt / 2, p[1] + Math.sin(j * PI / 14) * wt / 2)); if (i === 0 || i === pts.length - 1 || turnsAt(pts, i)) quads.push(cap); if (i) { const q = pts[i - 1], dx = p[0] - q[0], dy = p[1] - q[1], m = Math.hypot(dx, dy) || 1, ox = -dy / m * wt / 2, oy = dx / m * wt / 2; quads.push([sky(q[0] + ox, q[1] + oy), sky(p[0] + ox, p[1] + oy), sky(p[0] - ox, p[1] - oy), sky(q[0] - ox, q[1] - oy)]); } }); } });
    let c = [0, 0, 0]; for (const d of B) c = V.add(c, d); c = V.norm(c); const rt = V.norm(V.cross(c, [0, 1, 0])), dn = V.cross(c, rt); let mx = .01, my = .01; for (const d of B) { const m = V.dot(d, c); mx = Math.max(mx, Math.abs(V.dot(d, rt) / m)); my = Math.max(my, Math.abs(V.dot(d, dn) / m)); } mx *= 1.04; my *= 1.06;
    const [cv, g] = sheet(2048, 1024); g.lineWidth = 1; for (const q of quads) { g.beginPath(); q.forEach((d, i) => { const m = V.dot(d, c), X = (V.dot(d, rt) / m / mx * .5 + .5) * 2048, Y = (V.dot(d, dn) / m / my * .5 + .5) * 1024; i ? g.lineTo(X, Y) : g.moveTo(X, Y); }); g.closePath(); g.fill(); g.stroke(); }
    put('name'); gl.texImage2D(gl.TEXTURE_2D, 0, gl.R8, 2048, 1024, 0, gl.RED, gl.UNSIGNED_BYTE, texel(cv)); smooth(gl.TEXTURE_2D, gl.CLAMP_TO_EDGE);
    nm = [rt[0], dn[0], c[0], rt[1], dn[1], c[1], rt[2], dn[2], c[2]]; nz = [mx, my]; return B.filter((_, i) => i % 60 === 0);
  }

  let count = 0;
  function size() {
    W = root.clientWidth; const mast = $('.mast'); H = front ? space.clientHeight : mast.offsetHeight; if (!front) { const e = $('[data-title]'); if (canSet(e.textContent)) { F = H; nameSky(e, innerKey()); H = mast.offsetHeight; } } if (!front) space.style.height = H + 'px'; F = H * (front ? .866 : 1.25); dpr = Math.min(devicePixelRatio || 1, 1.6); space.width = Math.round(W * dpr); space.height = Math.round(H * dpr); if (typeC) { typeC.width = Math.round(W * dpr); typeC.height = Math.round(H * dpr); }
    const el = $('[data-name], [data-title]'); let av = []; if (front) { if (small()) below(); av = nameSky(el, key('far')); } else if (canSet(el.textContent)) { av = nameSky(el, innerKey()); el.classList.add('set'); el.style.setProperty('color', 'transparent', 'important'); }
    count = skyWords(av); measure();
  }
  function measure() {
    const R = e => { const r = e.getBoundingClientRect(); return [r.left, r.top + scrollY, r.width, r.height]; };
    calm = $$(front ? '[data-calm]' : '.mast .nav, .mast .meta').map(e => { const r = R(e); if (e.matches('nav, .meta')) { const q = document.createRange(); q.selectNodeContents(e); const b = q.getBoundingClientRect(); return [b.left, r[1], b.width, r[3]]; } return r; });
    bends = $$('[data-bend]').map(e => { const fs = parseFloat(getComputedStyle(e).fontSize); let u = fs * .73 / 14, max = e.clientWidth; const ls = setType(e.textContent, max / u - 3, 4.2, 9), wide = Math.max(...ls.map(l => l.w)) + 3; if (wide * u > max) u = max / wide; e.style.height = ((ls.length - 1) * 21 + 19 + (/[gjpqy]/.test(e.textContent) ? 5 : 1)) * u + 'px'; const r = R(e), s = e.closest('section, footer').getBoundingClientRect(); return { x: r[0], y: r[1] + 16 * u, u, ls, h: r[3], mid: s.top + scrollY + s.height / 2, white: !!e.closest('footer') }; });
    stops = $$('[data-key]').map(e => { const r = R(e); return { n: e.dataset.key, c: r[1] + r[3] / 2 - (e.dataset.key === 'far' ? 0 : 0), y: r[1], h: r[3] }; });
  }
  const innerKey = () => small() ? [.8, .3, 70, 76, -16, 0] : [.78, .42, 46, 77, -16, 0];

  /* ---------- where the camera is for this much scrolling ---------- */
  let hand = [0, 0], want = [0, 0], held = null, flung = false;
  function view() {
    if (!front) return innerKey().concat(0);
    const y = scrollY, mid = y + H / 2, foot = stops.at(-1), secs = stops.slice(0, -1);
    if (y > foot.y - H * .5) { // past the last copy: fall to the edge, then turn round and look back
      const p = clamp((y - (foot.y - H * .5)) / (foot.h - H * .5), 0, 1), a = key('writing'), s = small(), q = ease(clamp(p / .3, 0, 1)), t = ease(clamp((p - .16) / .72, 0, 1)), X = s ? .5 : .7, Y = s ? .3 : .48;
      const r = Math.exp(lerp(Math.log(a[2]), Math.log(3.1), q)); return [lerp(a[0], .5, q) * (1 - t) + X * t, lerp(a[1], .5, q) * (1 - t) + Y * t, 2 + (r - 2) * Math.pow((s ? .0165 : .036) / 1.1, t), lerp(a[3], 66, p), lerp(a[4], 18, p), a[5] + 40 * p, t]; }
    let i = 0; while (i < secs.length - 1 && mid > secs[i + 1].c) i++; const a = secs[i], b = secs[Math.min(i + 1, secs.length - 1)], t = a === b ? 0 : ease(clamp(((mid - a.c) / (b.c - a.c) - .16) / .68, 0, 1)), ka = key(a.n), kb = key(b.n), k = ka.map((v, j) => j === 2 ? Math.exp(lerp(Math.log(v), Math.log(kb[j]), t)) : lerp(v, kb[j], t));
    k.push(0); if (i === 0 && y < H * .1) k[5] = 0; return k;
  }
  const g2 = typeC && typeC.getContext('2d'); let S = null, spinT = 0, t0 = 0, born = still ? 1 : 0, raf = 0, slow = 0, last = null;
  function draw(dt) {
    const k = view(); if (born < 1) { born = Math.min(1, born + dt / 2600); const e = 1 - Math.pow(1 - born, 3); k[2] = Math.exp(lerp(Math.log(k[2] * 40), Math.log(k[2]), e)); k[3] = lerp(40, k[3], e); }
    const e = still ? 1 : Math.min(1, dt / 90); hand[0] += (want[0] - hand[0]) * e; hand[1] += (want[1] - hand[1]) * e; if (!still) spinT += dt / 1000;
    const drift = still ? [0, 0] : [Math.sin(spinT * .5) * 7, Math.cos(spinT * .37) * 6], free = 1 - k[6], hx = k[0] * W + (hand[0] + drift[0]) * free, hy = k[1] * H + (hand[1] + drift[1]) * free; setLight(Math.max(2.01, k[2]));
    let h = ray(hx, hy); const flat = V.norm(V.add([0, 1, 0], V.mul(h, -h[1]))); if (k[6]) h = spin(h, flat, k[6] * PI);
    const upv = V.norm(V.add([0, 1, 0], V.mul(h, -h[1]))), ax = spin(upv, h, -k[4] * rad), N = V.norm(V.add(V.mul(h, -Math.cos(k[3] * rad)), V.mul(ax, Math.sin(k[3] * rad)))), Y = V.norm(V.add(V.mul(h, -1), V.mul(N, V.dot(h, N)))), X = V.cross(N, Y), ya = k[5] * rad, c = Math.cos(ya), s = Math.sin(ya);
    gl.viewport(0, 0, space.width, space.height); gl.uniform2f(un.res, space.width, space.height); gl.uniform2f(un.ctr, space.width / 2, space.height / 2); gl.uniform1f(un.F, F * dpr); gl.uniform1f(un.edge, light.edge); gl.uniform1f(un.veil, front ? clamp(Math.max(scrollY, Math.hypot(...hand) - 60) / 120, 0, 1) : 0);
    gl.uniform3fv(un.h, h); gl.uniform3fv(un.N, N); gl.uniform3fv(un.X, X); gl.uniform3fv(un.Y, Y); gl.uniformMatrix3fv(un.R, false, [c, 0, s, 0, 1, 0, -s, 0, c]); gl.uniformMatrix3fv(un.nm, false, nm); gl.uniform2fv(un.nz, nz);
    const q = new Float32Array(32); let n = 0; const sy = front ? scrollY : 0; for (const r of calm) { const y = r[1] - sy; if (y > H + 60 || y + r[3] < -60 || n > 7) continue; const px = small() ? 6 : 16; q.set([(r[0] + r[2] / 2) * dpr, (y + r[3] / 2) * dpr, (r[2] / 2 + px) * dpr, (r[3] / 2 + 8) * dpr], n++ * 4); } gl.uniform4fv(un['calm'] || gl.getUniformLocation(pr, 'calm[0]'), q);
    const rw = new Float32Array(ROWS * 2); rows.forEach((r, i) => { const R = lerp(DISC[0], DISC[1], (i + .5) / ROWS); rw[i * 2] = r[0]; rw[i * 2 + 1] = (r[1] + spinT * 1.9 / Math.pow(R, 1.5) * r[0]) % 1; }); gl.uniform2fv(gl.getUniformLocation(pr, 'row[0]'), rw);
    gl.drawArrays(gl.TRIANGLES, 0, 3); S = { H, W, hx, hy, r0: light.r0, edge: light.edge, turn: k[6], h, words: count };
    if (g2 && bends.length) type(hx, hy, k);
  }
  function type(hx, hy, k) { // section names pass the hole too; they settle straight once clear of it
    g2.setTransform(dpr, 0, 0, dpr, 0, 0); g2.clearRect(0, 0, W, H); g2.lineCap = g2.lineJoin = 'round'; const E = F * Math.tan(Math.min(1.2, 2 / Math.sqrt(k[2]))), sy = scrollY, low = F * Math.tan(Math.min(1.4, light.edge)) * 1.03;
    for (const b of bends) { const y0 = b.y - sy; if (y0 + b.h < -40 || y0 - 20 * b.u > H + 40) continue; const pull = b.white || small() || k[6] ? 0 : ease(clamp((Math.abs(b.mid - sy - H / 2) / H - .1) / .3, 0, 1)); const wide = Math.max(...b.ls.map(l => l.w)) * b.u, room = Math.max(1, Math.min(b.x < hx ? (hx - 12) / (hx - b.x) : 9, b.x + wide > hx ? (W - 12 - hx) / (b.x + wide - hx) : 9)); /* never pushed out of the window */ g2.beginPath(); g2.strokeStyle = b.white ? '#fff' : '#000'; g2.lineWidth = 2.9 * b.u;
      b.ls.forEach((l, li) => { for (const [x, st] of l.g) for (const pl of st) { let pen = false; const pts = []; pl.forEach((p, i) => { if (i) { const q = pl[i - 1], n = Math.ceil(Math.hypot(p[0] - q[0], p[1] - q[1]) / 1.6); for (let j = 1; j <= n; j++) pts.push([lerp(q[0], p[0], j / n), lerp(q[1], p[1], j / n)]); } else pts.push(p); });
        for (const p of pts) { let X = b.x + (1.45 + x + p[0]) * b.u, Y = y0 + (li * 21 + p[1]) * b.u; if (pull) { const dx = X - hx, dy = Y - hy, r = Math.hypot(dx, dy) || 1, g = (r + Math.sqrt(r * r + 4 * E * E)) / 2, w = pull * (1 - ease(clamp((r / E - 1) / 2.6, 0, 1))), m = Math.min(room, Math.max(1, lerp(1, Math.max(g, low) / r, w))); X = hx + dx * m; Y = Math.min(Y + b.u * 3, hy + dy * m); } pen ? g2.lineTo(X, Y) : g2.moveTo(X, Y); pen = true; } } });
      g2.stroke(); }
  }
  function tick(t) { raf = 0; const dt = Math.min(50, t - (t0 || t)); t0 = t; slow = slow * .95 + (dt > 26 ? .05 : 0); if (slow > .7 && dpr > .8) { dpr = Math.max(.75, dpr * .8); slow = 0; space.width = Math.round(W * dpr); space.height = Math.round(H * dpr); if (typeC) { typeC.width = space.width; typeC.height = space.height; } } /* a resized canvas is blank, so this comes before the drawing */ draw(dt); if (!still && !document.hidden && (front || scrollY < H)) raf = requestAnimationFrame(tick); }
  const go = () => { if (!raf) { t0 = 0; raf = requestAnimationFrame(tick); } };

  /* ---------- hands ---------- */
  if (front) {
    addEventListener('pointermove', e => { if (held) { want = [e.clientX - held[0], e.clientY - held[1]]; if (still) { hand = [...want]; } go(); return; } if (e.pointerType === 'touch' || flung || still || small()) return; want = [clamp((e.clientX - W * .5) * .09, -70, 70), clamp((e.clientY - H * .5) * .09, -50, 50)]; go(); }, { passive: true });
    addEventListener('pointerdown', e => { if (e.button || e.target.closest('a, button') || !S || S.turn) return; const d = Math.hypot(e.clientX - S.hx, e.clientY - S.hy); if (e.pointerType === 'touch' && d > 110) return; if (e.pointerType !== 'touch' && e.target.closest('p, li, h2')) return; if (d > Math.max(260, F * Math.tan(S.edge) * 1.6)) return; e.preventDefault(); held = [e.clientX - hand[0], e.clientY - hand[1]]; flung = true; root.classList.add('held'); });
    const up = () => { held = null; root.classList.remove('held'); }; addEventListener('pointerup', up); addEventListener('pointercancel', up);
    addEventListener('touchmove', e => { if (held) e.preventDefault(); }, { passive: false }); let sy = scrollY; addEventListener('scroll', () => { if (flung && !held && Math.abs(scrollY - sy) > 120) { want = [0, 0]; flung = false; } if (!flung) sy = scrollY; go(); }, { passive: true });
    $('[data-out]').addEventListener('click', e => { e.preventDefault(); scrollTo({ top: 0, behavior: still ? 'instant' : 'smooth' }); });
  } else addEventListener('scroll', go, { passive: true });
  document.addEventListener('visibilitychange', go); let rz, lw = 0, lh = 0; new ResizeObserver(() => { clearTimeout(rz); rz = setTimeout(() => { if (root.clientWidth !== lw || (front ? Math.abs(space.clientHeight - H) > 2 : Math.abs(innerHeight - lh) > 120)) { lw = root.clientWidth; lh = innerHeight; size(); } else measure(); go(); if (still) draw(0); }, 90); }).observe(front ? space : document.body); if (front) document.fonts?.ready.then(measure);
  space.addEventListener('webglcontextlost', e => { e.preventDefault(); root.classList.remove('live'); if (raf) cancelAnimationFrame(raf); });
  lw = root.clientWidth; lh = innerHeight; size(); go(); window.__hole = { state: () => S, geodesics, sweep, bend, draw, time: () => { const a = performance.now(); geodesics(20); return performance.now() - a; } };
}
