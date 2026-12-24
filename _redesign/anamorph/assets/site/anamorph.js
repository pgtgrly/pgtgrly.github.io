// Words cut into solid shards and pushed along the lines of sight, so each word exists from one spot only.
// Letters, cutting, 3D, sun and shadows are all worked out here. No libraries, no files.

// A tab opened in the background can start with no size. Wait until there's something to measure.
if (!innerWidth || !innerHeight) await new Promise(go => { const look = () => { if (innerWidth && innerHeight) { removeEventListener('resize', look); go(); } }; addEventListener('resize', look); });

const Q = new URLSearchParams(location.search), STILL = Q.has('still');
const CALM = STILL || matchMedia('(prefers-reduced-motion: reduce)').matches;
const root = document.documentElement;
const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v)), mix = (a, b, t) => a + (b - a) * t;
const smooth = (a, b, t) => { t = clamp((t - a) / (b - a)); return t * t * (3 - 2 * t); };
function rng(seed) { let s = 2166136261; for (const c of String(seed)) s = Math.imul(s ^ c.charCodeAt(0), 16777619); return () => { s = Math.imul(s ^ (s >>> 15), 2246822507) + 0x9e3779b9 | 0; let t = s ^ (s >>> 13); t = Math.imul(t, 3266489909); return ((t ^ (t >>> 16)) >>> 0) / 4294967296; }; }

/* ---------- letters: every glyph is a list of convex polygons, one cap height tall ---------- */
const V = .25, H = .2;
const box = (x0, y0, x1, y1) => [[[x0, y0], [x1, y0], [x1, y1], [x0, y1]]];
const poly = (...p) => [p];
function ring(cx, cy, rx, ry, a0, a1, tx = V, ty = H) {
  const n = Math.max(3, Math.ceil(Math.abs(a1 - a0) / 9)), out = [];
  const at = (a, x, y) => [cx + x * Math.cos(a), cy + y * Math.sin(a)];
  for (let i = 0; i < n; i++) {
    const a = (a0 + (a1 - a0) * i / n) * Math.PI / 180, b = (a0 + (a1 - a0) * (i + 1) / n) * Math.PI / 180;
    out.push([at(a, rx - tx, ry - ty), at(a, rx, ry), at(b, rx, ry), at(b, rx - tx, ry - ty)]);
  }
  return out;
}
const flip = (g, w) => g.map(p => p.map(([x, y]) => [w - x, 1 - y]));
const six = [...ring(.39, .32, .39, .32, 0, 360), ...ring(.5, .5, .5, .5, 62, 180), ...box(0, .3, V, .52)];
const G = {
  A: [.92, poly([0, 0], [.26, 0], [.59, 1], [.33, 1]), poly([.92, 0], [.66, 0], [.33, 1], [.59, 1]), poly([.2, .19], [.72, .19], [.66, .38], [.26, .38])],
  B: [.74, box(0, 0, V, 1), box(.2, .81, .37, 1), box(.2, .43, .37, .62), box(.2, 0, .37, .19), ring(.36, .715, .32, .285, -90, 90, V, .19), ring(.36, .31, .38, .31, -90, 90, V, .19)],
  C: [.82, ring(.46, .5, .46, .5, 47, 313)],
  D: [.84, box(0, 0, V, 1), box(.2, 0, .38, H), box(.2, 1 - H, .38, 1), ring(.37, .5, .47, .5, -90, 90)],
  E: [.66, box(0, 0, V, 1), box(.2, 0, .66, H), box(.2, 1 - H, .66, 1), box(.2, .4, .61, .6)],
  F: [.63, box(0, 0, V, 1), box(.2, 1 - H, .63, 1), box(.2, .38, .58, .58)],
  G: [.9, ring(.46, .5, .46, .5, 46, 318), box(.47, .35, .9, .54), box(.66, .08, .9, .5)],
  H: [.86, box(0, 0, V, 1), box(.61, 0, .86, 1), box(.2, .4, .66, .6)],
  I: [V, box(0, 0, V, 1)],
  J: [.62, box(.37, .3, .62, 1), ring(.31, .31, .31, .31, 180, 360)],
  K: [.86, box(0, 0, V, 1), poly([.2, .36], [.54, 1], [.84, 1], [.4, .3]), poly([.32, .5], [.5, .68], [.88, 0], [.58, 0])],
  L: [.62, box(0, 0, V, 1), box(.2, 0, .62, H)],
  M: [1.08, box(0, 0, V, 1), box(.83, 0, 1.08, 1), poly([0, 1], [.28, 1], [.66, .2], [.42, .2]), poly([1.08, 1], [.8, 1], [.42, .2], [.66, .2])],
  N: [.9, box(0, 0, V, 1), box(.65, 0, .9, 1), poly([0, 1], [.29, 1], [.9, 0], [.61, 0])],
  O: [.96, ring(.48, .5, .48, .5, 0, 360)],
  P: [.74, box(0, 0, V, 1), box(.2, .81, .38, 1), box(.2, .34, .38, .53), ring(.37, .67, .37, .33, -90, 90, V, .19)],
  Q: [.98, ring(.48, .5, .48, .5, 0, 360), poly([.44, .3], [.62, .42], [1, .04], [.8, -.1])],
  R: [.8, box(0, 0, V, 1), box(.2, .81, .38, 1), box(.2, .36, .38, .55), ring(.37, .68, .37, .32, -90, 90, V, .19), poly([.27, .42], [.55, .42], [.82, 0], [.53, 0])],
  S: [.74, ring(.37, .715, .34, .285, 28, 270, .24, .19), ring(.36, .31, .37, .31, 90, -152, .24, .19)],
  T: [.76, box(0, 1 - H, .76, 1), box(.255, 0, .505, .85)],
  U: [.86, box(0, .36, V, 1), box(.61, .36, .86, 1), ring(.43, .38, .43, .38, 180, 360)],
  V: [.92, poly([0, 1], [.27, 1], [.59, 0], [.33, 0]), poly([.92, 1], [.65, 1], [.33, 0], [.59, 0])],
  W: [1.32, poly([0, 1], [.26, 1], [.5, 0], [.24, 0]), poly([.52, 1], [.79, 1], [.5, 0], [.24, 0]), poly([.53, 1], [.8, 1], [1.08, 0], [.82, 0]), poly([1.32, 1], [1.06, 1], [.82, 0], [1.08, 0])],
  X: [.9, poly([.02, 1], [.32, 1], [.9, 0], [.6, 0]), poly([.88, 1], [.58, 1], [0, 0], [.3, 0])],
  Y: [.88, poly([0, 1], [.28, 1], [.57, .4], [.31, .4]), poly([.88, 1], [.6, 1], [.31, .4], [.57, .4]), box(.315, 0, .565, .45)],
  Z: [.78, box(.02, 1 - H, .77, 1), box(0, 0, .78, H), poly([0, .16], [.33, .16], [.77, .84], [.44, .84])],
  0: [.84, ring(.42, .5, .42, .5, 0, 360)], 1: [.46, box(.2, 0, .45, 1), poly([0, .72], [.24, .8], [.24, 1], [.18, 1])],
  2: [.76, ring(.37, .67, .37, .33, 160, -38), poly([.44, .57], [.67, .46], [.36, .15], [0, .15]), box(0, 0, .76, H)],
  3: [.74, ring(.35, .715, .34, .285, 152, -90, .24, .19), ring(.36, .31, .38, .31, 90, -152, .24, .19)],
  4: [.84, poly([0, .2], [.27, .2], [.68, 1], [.42, 1]), box(0, .18, .84, .37), box(.43, 0, .68, 1)],
  5: [.74, box(.08, .81, .69, 1), box(.05, .46, .28, 1), ring(.35, .33, .39, .33, 118, -150)],
  6: [.8, six], 7: [.76, box(0, .8, .76, 1), poly([.12, 0], [.4, 0], [.76, .84], [.48, .84])],
  8: [.78, ring(.39, .73, .34, .27, 0, 360, .22, .18), ring(.39, .3, .39, .3, 0, 360, .24, .18)], 9: [.8, flip(six, .8)],
  '.': [.24, box(0, 0, .24, .24)], ',': [.24, poly([0, .24], [.24, .24], [.24, .02], [.08, -.18]), box(0, 0, .24, .24)],
  ':': [.24, box(0, 0, .24, .24), box(0, .5, .24, .74)], ';': [.24, box(0, 0, .24, .24), box(0, .5, .24, .74)],
  '!': [.25, box(0, 0, .25, .22), poly([.04, .32], [.21, .32], [.25, 1], [0, 1])], "'": [.22, poly([.05, .62], [.17, .62], [.22, 1], [0, 1])],
  '"': [.5, poly([.05, .62], [.17, .62], [.22, 1], [0, 1]), poly([.33, .62], [.45, .62], [.5, 1], [.28, 1])],
  '?': [.68, ring(.33, .68, .34, .32, 165, -80), box(.22, .3, .46, .5), box(.22, 0, .46, .22)],
  '-': [.42, box(0, .38, .42, .58)], '/': [.6, poly([0, 0], [.22, 0], [.6, 1], [.38, 1])], '+': [.66, box(0, .38, .66, .58), box(.22, .15, .44, .81)],
  '(': [.36, ring(.5, .5, .5, .6, 120, 240, .22, .2)], ')': [.36, ring(-.14, .5, .5, .6, -60, 60, .22, .2)],
  '&': [.92, ring(.38, .76, .25, .24, 0, 360, .2, .17), ring(.37, .28, .37, .28, 70, 350, .22, .18), poly([.18, .68], [.42, .72], [.92, 0], [.62, 0])]
};
const fix = s => s.toUpperCase().replace(/[’‘`]/g, "'").replace(/[“”]/g, '"').replace(/[–—]/g, '-').replace(/É/g, 'E');
const canCut = s => [...fix(s)].every(c => c === ' ' || G[c]);
const GAP = .085, SPACE = .36;
const wide = s => [...s].reduce((w, c) => w + (c === ' ' ? SPACE : G[c][0] + GAP), -GAP);
function wrap(text, max) { const out = []; let l = ''; for (const w of text.split(' ')) { const t = l ? l + ' ' + w : w; if (l && wide(t) > max) { out.push(l); l = w; } else l = t; } out.push(l); return out; }

/* ---------- cutting ---------- */
const areaOf = p => { let a = 0; for (let i = 0; i < p.length; i++) { const [x, y] = p[i], [u, v] = p[(i + 1) % p.length]; a += x * v - u * y; } return Math.abs(a) / 2; };
function half(p, nx, ny, d) { // the part of a convex polygon where n·p >= d
  const out = []; for (let i = 0; i < p.length; i++) { const a = p[i], b = p[(i + 1) % p.length], s = a[0] * nx + a[1] * ny - d, t = b[0] * nx + b[1] * ny - d;
    if (s >= 0) out.push(a); if ((s >= 0) !== (t >= 0)) { const k = s / (s - t); out.push([a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k]); } } return out; }
function shatter(polys, pieces, R) {
  let groups = [polys.slice()]; const size = g => g.reduce((s, p) => s + areaOf(p), 0);
  for (let tries = 0; groups.length < pieces && tries < pieces * 6; tries++) {
    groups.sort((a, b) => size(b) - size(a)); const g = groups[0], total = size(g);
    const p = g[Math.floor(R() * g.length)], c = p.reduce((s, q) => [s[0] + q[0] / p.length, s[1] + q[1] / p.length], [0, 0]);
    const a = R() * Math.PI, nx = Math.cos(a), ny = Math.sin(a), d = c[0] * nx + c[1] * ny, A = [], B = [];
    for (const q of g) { const x = half(q, nx, ny, d), y = half(q, -nx, -ny, -d); if (x.length > 2 && areaOf(x) > 1e-5) A.push(x); if (y.length > 2 && areaOf(y) > 1e-5) B.push(y); }
    if (size(A) > total * .22 && size(B) > total * .22) groups.splice(0, 1, A, B);
  }
  return groups;
}

/* ---------- small 3D maths ---------- */
const add = (a, b, k = 1) => [a[0] + b[0] * k, a[1] + b[1] * k, a[2] + b[2] * k], sub = (a, b) => add(a, b, -1);
const dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2], cross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
const norm = a => { const l = Math.hypot(...a) || 1; return [a[0] / l, a[1] / l, a[2] / l]; }, lerp3 = (a, b, t) => [mix(a[0], b[0], t), mix(a[1], b[1], t), mix(a[2], b[2], t)];
const mul = (a, b) => { const o = new Float32Array(16); for (let i = 0; i < 4; i++) for (let j = 0; j < 4; j++) for (let k = 0; k < 4; k++) o[j * 4 + i] += a[k * 4 + i] * b[j * 4 + k]; return o; };
function frame(eye, look) { const f = norm(sub(look, eye)), r = norm(cross(f, [0, 1, 0])), u = cross(r, f); return { f, r, u }; }
function viewProj(eye, look, tanV, aspect) {
  const { f, r, u } = frame(eye, look), n = .3, F = 400;
  const view = new Float32Array([r[0], u[0], -f[0], 0, r[1], u[1], -f[1], 0, r[2], u[2], -f[2], 0, -dot(r, eye), -dot(u, eye), dot(f, eye), 1]);
  return mul(new Float32Array([1 / (tanV * aspect), 0, 0, 0, 0, 1 / tanV, 0, 0, 0, 0, (F + n) / (n - F), -1, 0, 0, 2 * F * n / (n - F), 0]), view);
}
const SUN = norm([-.52, .74, -.47]); // towards the sun: over your left shoulder

/* ---------- where to stand ---------- */
// yaw turns the view away from +x, pitch tips it, high is the eye's height over the floor
const STOPS = [
  { yaw: 0, pitch: 0, high: 5.2 }, { yaw: -12, pitch: -13, high: 11 }, { yaw: 10, pitch: 4, high: 3.4 }, { yaw: -8, pitch: -34, high: 23 },
  { yaw: 14, pitch: 0, high: 5.4 }, { yaw: -10, pitch: -9, high: 9 }, { yaw: 6, pitch: 3, high: 4.2 }, { yaw: 180, pitch: -31, high: 19, shade: true }
];
const REACH = 15, STEP = 58;
const PAINT = { // front, seen from the right, seen from the left, tops, undersides
  white: ['#ffffff', '#ffd93b', '#ff6446', '#ffffff', '#ff6446'], coral: ['#ff6e50', '#ffffff', '#ffd93b', '#ffb09e', '#c93527'], lemon: ['#ffdf45', '#ff6446', '#ffffff', '#fff1a6', '#d99a10']
};
const rgb = h => [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16) / 255);

function station(s, i) {
  const y = s.yaw * Math.PI / 180, p = s.pitch * Math.PI / 180, f = [Math.cos(y) * Math.cos(p), Math.sin(p), Math.sin(y) * Math.cos(p)];
  const mid = [0, 0, i * STEP], eye = [mid[0] - f[0] * REACH, s.high, mid[2] - f[2] * REACH];
  return { ...s, f, eye, look: add(eye, f, REACH), ...frame(eye, add(eye, f)) };
}

/* rect: where the word may sit, in tangent units from the middle of the view */
function build(st, text, rect, paint, opt = {}) {
  const R = rng(text + (opt.salt || '')), cols = PAINT[paint].map(rgb), verts = [];
  const lines = opt.lines || [text]; const w = Math.max(...lines.map(wide)), lead = 1.17;
  const tall = 1 + lead * (lines.length - 1); let sx = (rect.x1 - rect.x0) / w, sy = sx * (opt.stretch || 1);
  if (sy * tall > rect.y1 - rect.y0) { sy = (rect.y1 - rect.y0) / tall; sx = Math.max(sy / (opt.stretch || 1), Math.min(sx, sy * 1.12)); }
  else if (lines.length === 1 && opt.grow) sy = Math.min(sx * opt.grow, rect.y1 - rect.y0);
  const top = opt.low ? rect.y0 + sy * tall : opt.high ? rect.y1 : (rect.y0 + rect.y1) / 2 + sy * tall / 2;
  const near = opt.near || 7.5, far = opt.far || 27;
  let pieces = 0; const count = lines.join('').replace(/ /g, '').length;
  lines.forEach((line, li) => {
    let x = rect.x0; const base = top - sy * (1 + lead * li);
    for (const c of line) {
      if (c === ' ') { x += SPACE * sx; continue; }
      const [gw, ...parts] = G[c], polys = parts.flat().map(p => p.map(([a, b]) => [x + a * sx, base + b * sy]));
      const groups = shatter(polys, opt.cut || (count > 30 ? 2 : count > 14 ? 3 : 6), R);
      groups.forEach((g, gi) => solid(g, (gi + R()) / groups.length)); pieces += groups.length; x += (gw + GAP) * sx;
    }
  });
  function solid(group, t) {
    let d = near * Math.pow(far / near, t), e = d * (1.06 + R() * R() * .55);
    const ray = q => add(add(st.f, st.r, q[0]), st.u, q[1]);
    if (st.shade) { // cut along the sun's rays: the shadow is the word
      const lift = 3.4 + 9.5 * t, thick = .5 + R() * 1.6;
      for (const p of group) { const buried = inner(p, group), foot = p.map(q => { const r = ray(q), k = -st.eye[1] / r[1]; return add(st.eye, r, k); });
        prism(foot.map(q => add(q, SUN, lift / SUN[1])), foot.map(q => add(q, SUN, (lift + thick) / SUN[1])), buried); }
      return;
    }
    for (const p of group) for (const q of p) { const r = ray(q); if (r[1] < 0) { const k = (st.eye[1] - .5) / -r[1]; if (e > k) { e = k; d = Math.min(d, e * .9); } } }
    for (const p of group) prism(p.map(q => add(st.eye, ray(q), d)), p.map(q => add(st.eye, ray(q), e)), inner(p, group));
  }
  function inner(p, group) { // edges buried inside the same shard need no wall
    let c = [0, 0]; for (const q of p) c = [c[0] + q[0] / p.length, c[1] + q[1] / p.length];
    return p.map((a, i) => { const b = p[(i + 1) % p.length], l = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1; let n = [(b[1] - a[1]) / l, (a[0] - b[0]) / l]; if ((a[0] - c[0]) * n[0] + (a[1] - c[1]) * n[1] < 0) n = [-n[0], -n[1]];
      return [.08, .5, .92].every(t => { const x = mix(a[0], b[0], t) + n[0] * sy * .004, y = mix(a[1], b[1], t) + n[1] * sy * .004; return group.some(o => o !== p && inside(o, x, y)); }); });
  }
  function inside(p, x, y) { let s = 0; for (let i = 0; i < p.length; i++) { const a = p[i], b = p[(i + 1) % p.length], k = (b[0] - a[0]) * (y - a[1]) - (b[1] - a[1]) * (x - a[0]); if (Math.abs(k) < 1e-12) continue; if (!s) s = Math.sign(k); else if (Math.sign(k) !== s) return false; } return true; }
  function prism(a, b, skip = []) {
    const n = a.length, mid = k => k.reduce((s, q) => add(s, q, 1 / n), [0, 0, 0]), core = lerp3(mid(a), mid(b), .5);
    const face = (pts, want) => {
      let N = norm(cross(sub(pts[1], pts[0]), sub(pts[2], pts[0]))); if (dot(N, sub(pts[0], core)) < 0) N = [-N[0], -N[1], -N[2]];
      let c = want; if (c < 0) { const h = dot(N, st.r), v = dot(N, st.u); c = Math.abs(v) > Math.abs(h) * 1.5 ? (v > 0 ? 3 : 4) : h > 0 ? 1 : 2; }
      for (let i = 1; i < pts.length - 1; i++) for (const q of [pts[0], pts[i], pts[i + 1]]) verts.push(...q, ...N, cols[c][0] + (want === 0 ? 2 : 0), cols[c][1], cols[c][2]);
    };
    face(a, 0); face(b, 0); for (let i = 0; i < n; i++) if (!skip[i]) { const j = (i + 1) % n; face([a[i], a[j], b[j], b[i]], -1); }
  }
  let lo = [1e9, 1e9, 1e9], hi = [-1e9, -1e9, -1e9]; for (let i = 0; i < verts.length; i += 9) for (let k = 0; k < 3; k++) { lo[k] = Math.min(lo[k], verts[i + k]); hi[k] = Math.max(hi[k], verts[i + k]); }
  return { verts: new Float32Array(verts), lo, hi, pieces };
}

/* ---------- drawing ---------- */
const VS = `#version 300 es
layout(location=0) in vec3 p; layout(location=1) in vec3 n; layout(location=2) in vec3 c;
uniform mat4 vp, sm; uniform vec3 sun; uniform float flat_; out vec3 N, C, S;
void main(){ vec3 q = p; if (flat_ > .5) q = p - sun * (p.y / sun.y); float cap = step(1.5, c.r); N = n; C = c - vec3(2. * cap, 0., 0.); S = (sm * vec4(p + n * .035, 1.)).xyz * .5 + .5; gl_Position = vp * vec4(q, 1.); gl_Position.z -= cap * .00006 * gl_Position.w; }`;
const FS = `#version 300 es
precision highp float; precision highp sampler2DShadow; in vec3 N, C, S; uniform vec3 sun; uniform float mode; uniform sampler2DShadow map; uniform vec3 calm; out vec4 o;
void main(){ if (mode < .5) { float l = dot(N, sun), lit = 0.; if (l > 0.) { vec2 px = 1.25 / vec2(textureSize(map, 0)); for (int i = 0; i < 9; i++) lit += texture(map, vec3(S.xy + (vec2(i % 3, i / 3) - 1.) * px, S.z - .0009)); lit = smoothstep(.15, .85, lit / 9.) * smoothstep(0., .12, l); }
  float hue = max(C.r, max(C.g, C.b)) - min(C.r, min(C.g, C.b)); vec3 shade = mix(C * vec3(.60, .68, 1.), C * C * vec3(.90, .74, .8), hue); o = vec4(mix(shade, C * min(1., .93 + .12 * l), lit), 1.); }
  else if (mode < 1.5) o = vec4(C, 1.); else o = vec4(mix(vec3(.42, .40, .60), vec3(1.), calm.z * smoothstep(calm.x, calm.y, gl_FragCoord.y)), 1.); }`;
const GVS = `#version 300 es
uniform mat4 inv; out vec3 d; out vec3 e; void main(){ vec2 q = vec2(gl_VertexID & 1, gl_VertexID >> 1) * 4. - 1.; vec4 a = inv * vec4(q, -1, 1), b = inv * vec4(q, 1, 1); e = a.xyz / a.w; d = b.xyz / b.w - e; gl_Position = vec4(q, .9999, 1); }`;
const GFS = `#version 300 es
precision highp float; in vec3 d, e; out vec4 o; void main(){ vec3 r = normalize(d); vec3 near = vec3(.165,.345,.975), far = vec3(.110,.265,.900), sky = vec3(.090,.225,.845);
 float t = r.y < 0. ? e.y / -r.y : 1e4; vec3 c = r.y < 0. ? mix(far, near, exp(-t * .022)) : mix(far, sky, smoothstep(0., .55, r.y)); o = vec4(c, 1); }`;

class Stage {
  constructor(canvas) {
    this.cv = canvas; const gl = this.gl = canvas.getContext('webgl2', { antialias: true, stencil: true, alpha: false, powerPreference: 'high-performance' }); if (!gl) throw 0;
    this.main = this.prog(VS, FS); this.back = this.prog(GVS, GFS); this.empty = gl.createVertexArray(); this.sets = []; this.size = innerWidth < 700 ? 1024 : 2048;
  }
  prog(v, f) { const gl = this.gl, p = gl.createProgram(); for (const [t, s] of [[gl.VERTEX_SHADER, v], [gl.FRAGMENT_SHADER, f]]) { const h = gl.createShader(t); gl.shaderSource(h, s); gl.compileShader(h); if (!gl.getShaderParameter(h, gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(h)); gl.attachShader(p, h); }
    gl.linkProgram(p); const u = {}; for (let i = gl.getProgramParameter(p, gl.ACTIVE_UNIFORMS); i--;) { const n = gl.getActiveUniform(p, i).name; u[n] = gl.getUniformLocation(p, n); } return { p, u }; }
  mesh(verts) { const gl = this.gl, vao = gl.createVertexArray(), b = gl.createBuffer(); gl.bindVertexArray(vao); gl.bindBuffer(gl.ARRAY_BUFFER, b); gl.bufferData(gl.ARRAY_BUFFER, verts, gl.STATIC_DRAW); for (let i = 0; i < 3; i++) { gl.enableVertexAttribArray(i); gl.vertexAttribPointer(i, 3, gl.FLOAT, false, 36, i * 12); } gl.bindVertexArray(null); return { vao, b, n: verts.length / 9 }; }
  put(i, built) { // geometry never moves, so its shadow map is drawn once
    const gl = this.gl, old = this.sets[i]; if (old) { gl.deleteBuffer(old.b); gl.deleteVertexArray(old.vao); gl.deleteTexture(old.map); }
    const m = this.mesh(built.verts), c = lerp3(built.lo, built.hi, .5), r = Math.hypot(...sub(built.hi, built.lo)) / 2, up = Math.abs(SUN[1]) > .99 ? [1, 0, 0] : [0, 1, 0], z = SUN, x = norm(cross(up, z)), y = cross(z, x), k = 1 / r; let X = [1e9, -1e9], Y = [1e9, -1e9];
    for (let i = 0; i < built.verts.length; i += 9) { const q = [built.verts[i], built.verts[i + 1], built.verts[i + 2]], a = dot(x, q), b = dot(y, q); X = [Math.min(X[0], a), Math.max(X[1], a)]; Y = [Math.min(Y[0], b), Math.max(Y[1], b)]; }
    const kx = 1.98 / (X[1] - X[0]), ky = 1.98 / (Y[1] - Y[0]); // the map is cropped to the shards, seen from the sun
    m.sm = new Float32Array([x[0] * kx, y[0] * ky, -z[0] * k, 0, x[1] * kx, y[1] * ky, -z[1] * k, 0, x[2] * kx, y[2] * ky, -z[2] * k, 0, -(X[0] + X[1]) / 2 * kx, -(Y[0] + Y[1]) / 2 * ky, dot(z, c) * k, 1]);
    m.map = gl.createTexture(); gl.bindTexture(gl.TEXTURE_2D, m.map); gl.texStorage2D(gl.TEXTURE_2D, 1, gl.DEPTH_COMPONENT24, this.size, this.size);
    for (const [a, b] of [[gl.TEXTURE_MIN_FILTER, gl.LINEAR], [gl.TEXTURE_MAG_FILTER, gl.LINEAR], [gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE], [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE], [gl.TEXTURE_COMPARE_MODE, gl.COMPARE_REF_TO_TEXTURE]]) gl.texParameteri(gl.TEXTURE_2D, a, b);
    const f = gl.createFramebuffer(); gl.bindFramebuffer(gl.FRAMEBUFFER, f); gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.DEPTH_ATTACHMENT, gl.TEXTURE_2D, m.map, 0); gl.drawBuffers([gl.NONE]);
    gl.viewport(0, 0, this.size, this.size); gl.enable(gl.DEPTH_TEST); gl.depthMask(true); gl.clear(gl.DEPTH_BUFFER_BIT); gl.useProgram(this.main.p); gl.uniformMatrix4fv(this.main.u.vp, false, m.sm); gl.uniform1f(this.main.u.flat_, 0); gl.uniform1f(this.main.u.mode, 1);
    gl.bindTexture(gl.TEXTURE_2D, null); gl.bindVertexArray(m.vao); gl.drawArrays(gl.TRIANGLES, 0, m.n); gl.bindFramebuffer(gl.FRAMEBUFFER, null); gl.deleteFramebuffer(f); this.sets[i] = m;
  }
  paint(verts) { if (this.marks) { this.gl.deleteBuffer(this.marks.b); this.gl.deleteVertexArray(this.marks.vao); } this.marks = this.mesh(new Float32Array(verts)); }
  resize(w, h, q = 1) { const d = Math.min(devicePixelRatio || 1, 2) * q; this.cv.width = Math.round(w * d); this.cv.height = Math.round(h * d); this.aspect = w / h; }
  draw(eye, look, tanV, show, calm = [0, 1, 0]) {
    const gl = this.gl, { u } = this.main, vp = viewProj(eye, look, tanV, this.aspect);
    gl.viewport(0, 0, this.cv.width, this.cv.height); gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT | gl.STENCIL_BUFFER_BIT); gl.disable(gl.DEPTH_TEST);
    gl.useProgram(this.back.p); gl.uniformMatrix4fv(this.back.u.inv, false, invert(vp)); gl.bindVertexArray(this.empty); gl.drawArrays(gl.TRIANGLES, 0, 3);
    gl.useProgram(this.main.p); gl.uniformMatrix4fv(u.vp, false, vp); gl.uniform3fv(u.sun, SUN); gl.uniform1i(u.map, 0); gl.uniform1f(u.flat_, 0); gl.uniform1f(u.mode, 1);
    if (this.marks) { gl.bindTexture(gl.TEXTURE_2D, this.sets[show[0]].map); gl.bindVertexArray(this.marks.vao); gl.drawArrays(gl.TRIANGLES, 0, this.marks.n); }
    // shadows on the floor: the shards themselves, flattened along the sun, each pixel darkened once
    gl.enable(gl.STENCIL_TEST); gl.stencilFunc(gl.EQUAL, 0, 255); gl.stencilOp(gl.KEEP, gl.KEEP, gl.INCR); gl.enable(gl.BLEND); gl.blendFunc(gl.DST_COLOR, gl.ZERO); gl.uniform1f(u.flat_, 1); gl.uniform1f(u.mode, 2); gl.uniform3fv(u.calm, calm);
    for (const i of show) { const m = this.sets[i]; gl.bindTexture(gl.TEXTURE_2D, m.map); gl.bindVertexArray(m.vao); gl.drawArrays(gl.TRIANGLES, 0, m.n); }
    gl.disable(gl.STENCIL_TEST); gl.disable(gl.BLEND); gl.enable(gl.DEPTH_TEST); gl.uniform1f(u.flat_, 0); gl.uniform1f(u.mode, 0);
    for (const i of show) { const m = this.sets[i]; gl.uniformMatrix4fv(u.sm, false, m.sm); gl.bindTexture(gl.TEXTURE_2D, m.map); gl.bindVertexArray(m.vao); gl.drawArrays(gl.TRIANGLES, 0, m.n); }
  }
}
function invert(m) { // general 4x4 inverse by elimination
  const a = Array.from({ length: 4 }, (_, r) => [m[r], m[4 + r], m[8 + r], m[12 + r], +(r === 0), +(r === 1), +(r === 2), +(r === 3)]);
  for (let c = 0; c < 4; c++) { let p = c; for (let r = c + 1; r < 4; r++) if (Math.abs(a[r][c]) > Math.abs(a[p][c])) p = r; [a[c], a[p]] = [a[p], a[c]]; const k = a[c][c]; for (let j = 0; j < 8; j++) a[c][j] /= k; for (let r = 0; r < 4; r++) if (r !== c) { const q = a[r][c]; for (let j = 0; j < 8; j++) a[r][j] -= q * a[c][j]; } }
  const o = new Float32Array(16); for (let r = 0; r < 4; r++) for (let c = 0; c < 4; c++) o[c * 4 + r] = a[r][4 + c]; return o;
}

/* white paint on the floor: a ring with two shoe soles at each spot, and dashes along the walk between them */
function floorPaint(spots, walk) {
  const v = [], tri = (a, b, c, k) => { for (const q of [a, b, c]) v.push(q[0], .001, q[1], 0, 1, 0, ...k); }, W = [.93, .95, 1], fan = (pts, k) => { for (let i = 1; i < pts.length - 1; i++) tri(pts[0], pts[i], pts[i + 1], k); };
  for (const s of spots) {
    const c = [s.eye[0], s.eye[2]], f = norm([s.f[0], 0, s.f[2]]), F = [f[0], f[2]], R = [-F[1], F[0]], at = (x, y) => [c[0] + R[0] * x + F[0] * y, c[1] + R[1] * x + F[1] * y];
    for (let i = 0; i < 48; i++) { const a = i / 48 * 6.2832, b = (i + 1) / 48 * 6.2832, r = 1.75, q = 2.05, A = at(Math.cos(a) * r, Math.sin(a) * r), B = at(Math.cos(a) * q, Math.sin(a) * q), C = at(Math.cos(b) * q, Math.sin(b) * q), D = at(Math.cos(b) * r, Math.sin(b) * r); tri(A, B, C, W); tri(A, C, D, W); }
    for (const side of [-1, 1]) { const oval = (cy, rx, ry) => Array.from({ length: 18 }, (_, i) => at(side * .52 + Math.cos(i / 18 * 6.2832) * rx, cy + Math.sin(i / 18 * 6.2832) * ry)); fan(oval(.32, .34, .62), W); fan(oval(-.72, .27, .3), W); }
  }
  for (let i = 0; i < walk.length - 1; i += 2) { const [a, b] = [walk[i], walk[i + 1]], d = norm([b[0] - a[0], 0, b[1] - a[1]]), n = [-d[2] * .09, d[0] * .09]; tri([a[0] - n[0], a[1] - n[1]], [a[0] + n[0], a[1] + n[1]], [b[0] + n[0], b[1] + n[1]], W); tri([a[0] - n[0], a[1] - n[1]], [b[0] + n[0], b[1] + n[1]], [b[0] - n[0], b[1] - n[1]], W); }
  return v;
}

/* flat lettering for browsers without WebGL2: the same polygons with long painted sides */
function flat(el, lines, paint) {
  const c = PAINT[paint], w = Math.max(...lines.map(wide)), h = lines.length * 1.2, dx = .13, dy = .1; let back = '', front = '';
  lines.forEach((l, li) => { let x = 0; for (const ch of l) { if (ch === ' ') { x += SPACE; continue; } for (const p of G[ch].slice(1).flat()) { const at = p.map(([a, b]) => [x + a, li * 1.2 + 1 - b]), P = q => q.map(k => k.map(n => n.toFixed(3)).join()).join(' ');
    for (let i = 0; i < at.length; i++) { const a = at[i], b = at[(i + 1) % at.length], s = Math.abs(a[0] - b[0]) > Math.abs(a[1] - b[1]) ? c[2] : c[1]; back += `<polygon points="${P([a, b, [b[0] + dx, b[1] + dy], [a[0] + dx, a[1] + dy]])}" fill="${s}" stroke="${s}" stroke-width=".006"/>`; } front += `<polygon points="${P(at)}" fill="${c[0]}" stroke="${c[0]}" stroke-width=".008"/>`; } x += G[ch][0] + GAP; } });
  const s = document.createElement('div'); s.className = 'cut'; s.setAttribute('aria-hidden', 'true'); s.innerHTML = `<svg preserveAspectRatio="xMinYMid" viewBox="-.02 -.02 ${(w + dx + .04).toFixed(2)} ${(h + dy).toFixed(2)}">${back}${front}</svg>`; el.after(s); el.classList.add('vh');
}

/* ---------- the front page ---------- */
function walkThrough(canvas) {
  const secs = [...document.querySelectorAll('[data-word]')], spots = STOPS.slice(0, secs.length).map(station), tanV = .47;
  let stage; try { stage = new Stage(canvas); } catch (e) { root.classList.remove('solid'); root.classList.add('flat'); for (const s of secs) flat(s.querySelector('h1,h2'), fix(s.dataset.word).split('/'), s.dataset.paint || 'white'); return; }
  root.classList.add('solid'); if (CALM) root.classList.add('calm');
  const plan = document.querySelector('[data-plan]'), off = document.querySelector('[data-off]');
  let vw = 0, vh = 0, tops = [], copyTop = [], u = -1, lean = CALM ? [0, 0] : [-9, 4], want = [0, 0], held = 0, vel = [0, 0], dirty = true, quality = 1, slow = 0, last = 0, begin = performance.now();

  const ease = t => t * t * t * (t * (6 * t - 15) + 10);
  function camera(u) { // stand on spot k, then walk round it and arrive at k+1
    const k = clamp(Math.floor(u), 0, spots.length - 1), n = Math.min(k + 1, spots.length - 1), t = u - k, a = spots[k], b = spots[n]; if (!t || k === n) return { eye: a.eye, look: a.look, k, t: 0 };
    const e = ease(t), arc = Math.sin(Math.PI * t), eye = lerp3(a.eye, b.eye, e); eye[1] += arc * 8; eye[0] -= arc * 14;
    return { eye, look: lerp3(a.look, b.look, vw < vh ? smooth(.38, .66, t) : smooth(.26, .78, t)), k, t };
  }
  function layout() {
    vw = innerWidth; vh = innerHeight; stage.resize(vw, vh, quality); const H = tanV * vw / vh, px = 2 * tanV / vh, wideScreen = vw / vh > .95;
    tops = secs.map(s => s.offsetTop); const bar = document.querySelector('.bar').getBoundingClientRect().height + 14;
    secs.forEach((s, i) => {
      const copy = s.querySelector('.copy').offsetTop, g = parseFloat(getComputedStyle(s.querySelector('.pin')).paddingLeft), st = spots[i]; copyTop[i] = copy;
      const rect = { x0: -H + g * px, x1: H - g * px, y1: tanV - bar * px, y0: tanV - (copy - Math.min(34, vh * .035)) * px }, all = fix(s.dataset.word), lines = all.split('/'), one = [all.replace('/', ' ')];
      const pick = wideScreen && (rect.x1 - rect.x0) / wide(one[0]) > (rect.y1 - rect.y0) / (1 + 1.17 * (lines.length - 1)) * .86 ? one : lines;
      if (st.shade) rect.y1 = mix(rect.y0, rect.y1, .46);
      stage.put(i, build(st, all, rect, s.dataset.paint || 'white', { lines: st.shade && wideScreen ? one : pick, stretch: wideScreen ? 1 : 1.7, grow: st.shade ? 1.1 : wideScreen ? 1.45 : 2.1, low: st.shade }));
    });
    const walk = []; for (let i = 0; i < spots.length - 1; i++) for (let j = 4; j < 60; j++) { const p = lerp3(spots[i].eye, spots[i + 1].eye, j / 64); walk.push([p[0], p[2]]); }
    stage.paint(floorPaint(spots, walk)); if (plan) drawPlan(); dirty = true;
  }
  /* the plan in the corner is the real floor, seen from above */
  let me, cone; function drawPlan() {
    const L = STEP * (spots.length - 1), P = ([x, , z]) => [(z / L * 280 + 14).toFixed(1), (24 - x * .62 - 9).toFixed(1)]; let d = ''; for (let i = 0; i <= (spots.length - 1) * 24; i++) d += (i ? 'L' : 'M') + P(camera(i / 24).eye);
    plan.innerHTML = `<svg viewBox="0 0 308 48" aria-hidden="true"><path d="${d}" fill="none" stroke="currentColor" stroke-width="1.6" stroke-dasharray="3 3"/><path class="cone" fill="currentColor" opacity=".4"/><circle class="me" r="5"/></svg>` + secs.map((s, i) => { const p = P(spots[i].eye); return `<a href="#${s.id}" style="left:${p[0] / 3.08}%;top:${p[1] / .48}%"><span class="vh">${s.dataset.word.replace('/', ' ')}</span></a>`; }).join('');
    me = plan.querySelector('.me'); cone = plan.querySelector('.cone'); plan.P = P;
  }
  const at = () => { const y = scrollY; let k = 0; while (k < tops.length - 1 && y >= tops[k + 1] - 1) k++; if (k === tops.length - 1) return k; const rest = Math.min(vh * .42, (tops[k + 1] - tops[k]) * .3); const t = clamp((y - tops[k] - rest) / (tops[k + 1] - tops[k] - rest)); return CALM ? k + Math.round(t) : k + t; };
  function tick(now) {
    requestAnimationFrame(tick); if (document.hidden) { last = 0; return; } const dt = Math.min(.05, (now - (last || now)) / 1000); last = now;
    const nu = at(), moving = Math.abs(nu - u) > 1e-5; if (moving) { u = nu; dirty = true; }
    if (!CALM) { if (now - held > 900) want = [0, 0]; const intro = now - begin < 2600; const K = intro ? 9 : 34, D = intro ? 6 : 11; for (let i = 0; i < 2; i++) { vel[i] += ((want[i] - lean[i]) * K - vel[i] * D) * dt; lean[i] += vel[i] * dt; } if (Math.abs(lean[0] - want[0]) + Math.abs(lean[1] - want[1]) + Math.abs(vel[0]) + Math.abs(vel[1]) > .002) dirty = true; else if (lean[0] || lean[1]) if (!want[0] && !want[1]) { lean = [0, 0]; vel = [0, 0]; dirty = true; } }
    if (slow > 24 && quality > .55) { quality *= .8; slow = 0; stage.resize(vw, vh, quality); dirty = true; } /* a resized canvas is blank, so this comes before the drawing */
    if (!dirty) return; dirty = false; const c = camera(u), f = frame(c.eye, c.look), room = 1 - .4 * smooth(0, .2, c.t) * smooth(1, .8, c.t), eye = add(add(c.eye, f.r, lean[0] * room), f.u, lean[1] * room); eye[1] = Math.max(1, eye[1]);
    const k = Math.round(u), show = [...new Set([c.k, Math.min(c.k + 1, spots.length - 1), Math.max(0, c.k - (c.t < .3 ? 0 : 0))])].filter(i => i === c.k || c.t > .02);
    stage.draw(eye, c.look, tanV * (1 + (vw < vh ? .75 : .12) * Math.sin(Math.PI * c.t)) /* a phone sees a narrow slice, so it steps back while it turns */, show, [(vh - copyTop[k] + 40) * stage.cv.height / vh, (vh - copyTop[k] - 40) * stage.cv.height / vh, .74 * clamp(1 - Math.abs(u - k) * 9)]);
    secs.forEach((s, i) => { const on = clamp(1 - Math.abs(u - i) * 14); if (s._on !== on) { s._on = on; s.style.setProperty('--on', on.toFixed(3)); s.classList.toggle('away', on < .05); } });
    const err = Math.hypot(...sub(eye, spots[k].eye)); if (off) { const m = err < .05 ? 'You’re on the spot.' : `You’re ${err.toFixed(1)} m off the spot.`; if (off.textContent !== m) off.textContent = m; }
    if (me) { const p = plan.P(eye), q = plan.P(add(eye, f.f, 12)), a = Math.atan2(q[1] - p[1], q[0] - p[0]), e = t => `${(+p[0] + Math.cos(a + t) * 17).toFixed(1)} ${(+p[1] + Math.sin(a + t) * 17).toFixed(1)}`; me.setAttribute('cx', p[0]); me.setAttribute('cy', p[1]); cone.setAttribute('d', `M${p[0]} ${p[1]}L${e(-.5)}L${e(.5)}Z`); }
    if (now - begin > 1500 && moving && dt > .034 && !STILL) slow++; else slow = Math.max(0, slow - 1);
  }
  let px0 = null; addEventListener('pointermove', e => { if (CALM) return; if (e.pointerType === 'touch') { if (px0 === null) return; want = [clamp((e.clientX - px0) / vw * -9, -5, 5), 0]; } else want = [(e.clientX / vw - .5) * 6.4, (.5 - e.clientY / vh) * 3]; held = performance.now() + (e.buttons ? 1e4 : 0); }, { passive: true });
  addEventListener('pointerdown', e => { px0 = e.clientX; }, { passive: true }); for (const n of ['pointerup', 'pointercancel']) addEventListener(n, () => { px0 = null; held = performance.now() - 500; }, { passive: true });
  document.addEventListener('focusin', e => { const s = e.target.closest?.('[data-word]'); if (s && s.classList.contains('away')) scrollTo({ top: s.offsetTop, behavior: 'instant' }); });
  let rt; addEventListener('resize', () => { clearTimeout(rt); if (innerWidth === vw && Math.abs(innerHeight - vh) < 130 && 'ontouchstart' in window) return; rt = setTimeout(layout, 120); });
  layout(); requestAnimationFrame(tick); window.__c = { ready: true, spots, camera, get u() { return u; }, get lean() { return lean; } };
}

/* ---------- inner pages: the title, cut the same way, on a strip of the same floor ---------- */
function titleStrip(h1) {
  const text = fix(h1.textContent.trim()); if (!canCut(text)) return; const mast = h1.closest('.mast'), cv = document.createElement('canvas'); cv.className = 'strip'; cv.setAttribute('aria-hidden', 'true'); mast.prepend(cv);
  let stage; try { stage = new Stage(cv); } catch (e) { cv.remove(); flat(h1, wrap(text, innerWidth < 700 ? 9 : 17), 'white'); return; }
  root.classList.add('solid'); const st = station({ yaw: 0, pitch: -7, high: 7 }, 0), tanV = .36; let lean = CALM ? [0, 0] : [-7, 2.5], want = [0, 0], vel = [0, 0], held = 0, w, h, foot, last = 0, dirty = true, up = 0;
  function layout() {
    const box = h1.getBoundingClientRect(), size = parseFloat(getComputedStyle(h1).fontSize) * .86, m = innerWidth - 2 * box.left, lines = wrap(text, m / size), tall = size * (1 + 1.17 * (lines.length - 1)); h1.style.height = tall + 'px';
    w = mast.clientWidth; h = mast.clientHeight; const b = h1.getBoundingClientRect(), a = mast.getBoundingClientRect(), k = 2 * tanV / h; stage.resize(w, h);
    const x0 = -tanV * w / h + (b.left - a.left) * k, y1 = tanV - (b.top - a.top) * k, W = Math.max(...lines.map(wide)); stage.put(0, build(st, text, { x0, x1: x0 + W * size * k, y1, y0: y1 - tall * k }, 'white', { lines, near: 9, far: 24 })); foot = b.bottom - a.top + 10; stage.marks = null; dirty = true;
  }
  function tick(now) { requestAnimationFrame(tick); if (document.hidden || scrollY > h) { last = 0; return; } const dt = Math.min(.05, (now - (last || now)) / 1000); last = now; const s = CALM ? 0 : scrollY / h * 7; if (s !== up) { up = s; dirty = true; }
    if (!CALM) { if (now - held > 900) want = [0, 0]; for (let i = 0; i < 2; i++) { vel[i] += ((want[i] - lean[i]) * 22 - vel[i] * 9) * dt; lean[i] += vel[i] * dt; } if (Math.abs(lean[0] - want[0]) + Math.abs(vel[0]) + Math.abs(lean[1] - want[1]) > .002) dirty = true; else if (!want[0] && lean[0]) { lean = [0, 0]; vel = [0, 0]; dirty = true; } }
    if (!dirty) return; dirty = false; const eye = add(add(st.eye, st.r, lean[0]), [0, 1, 0], lean[1] + up); stage.draw(eye, add(st.look, [0, 1, 0], up * .3), tanV, [0], [cv.height * (1 - foot / h) + 30, cv.height * (1 - foot / h) - 30, .8]); }
  addEventListener('pointermove', e => { if (e.pointerType === 'touch') return; want = [(e.clientX / innerWidth - .5) * 5, (.3 - e.clientY / innerHeight) * 2]; held = performance.now(); }, { passive: true });
  let rt; addEventListener('resize', () => { clearTimeout(rt); if (innerWidth !== w) rt = setTimeout(layout, 120); }); layout(); requestAnimationFrame(tick); window.__c = { ready: true };
}

const front = document.querySelector('canvas[data-walk]'); if (front) walkThrough(front); else { const t = document.querySelector('[data-title]'); if (t) titleStrip(t); }
