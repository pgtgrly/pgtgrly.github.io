// Everything that lies in the ground, sculpted from distance functions and curves. +y runs along a bone, +z points up out of the trench.
import * as T from '../kit/three.min.js';
import { clamp, mix, smooth, smin, smax, egg, bone as cap, ball as orb, fbm, noise, rng, TAU } from '../kit/shape.js';
import { geo, at, join, blob, paint, pipe, ball, can } from '../kit/geo.js';

// what a surface is made of, read by the shader in look.js
export const K = { plain: 0, bone: 1, rust: 2, wood: 3, amber: 4, hair: 5, string: 6, enamel: 7, shell: 8, steel: 9, cloth: 10, carbon: 11, rubber: 12 };
const PI = Math.PI;

// a tube through f(t) whose thickness is r(t, a)
export function tube(f, r, n, m, { flat = 1, up = [0, 0, 1] } = {}) {
  const P = [], I = [], a = new T.Vector3(), b = new T.Vector3(), t = new T.Vector3(), U = new T.Vector3(...up), s = new T.Vector3(), u = new T.Vector3();
  for (let i = 0; i <= n; i++) { const k = i / n, p = f(k); a.set(...f(Math.min(1, k + .002))); b.set(...f(Math.max(0, k - .002))); t.subVectors(a, b).normalize(); s.crossVectors(t, U).normalize(); u.crossVectors(s, t); for (let j = 0; j <= m; j++) { const q = j / m * TAU, R = r(k, q), c = Math.cos(q) * R, d = Math.sin(q) * R * flat; P.push(p[0] + s.x * c + u.x * d, p[1] + s.y * c + u.y * d, p[2] + s.z * c + u.z * d); } }
  for (let i = 0; i < n; i++) for (let j = 0; j < m; j++) { const o = i * (m + 1) + j, q = o + m + 1; I.push(o, o + 1, q, o + 1, q + 1, q); } const g = geo(P, null, I); const N = g.attributes.normal; for (let i = 0; i <= n; i++) { const A = i * (m + 1), B = A + m, x = N.getX(A) + N.getX(B), y = N.getY(A) + N.getY(B), z = N.getZ(A) + N.getZ(B), l = Math.hypot(x, y, z) || 1; N.setXYZ(A, x / l, y / l, z / l); N.setXYZ(B, x / l, y / l, z / l); } return g;
}
// low things that only need a top: f(x, y) is the height, below zero there is nothing
export function relief(w, h, n, f) {
  const m = Math.round(n * h / w), P = [], I = [], z = []; for (let j = 0; j <= m; j++) for (let i = 0; i <= n; i++) { const x = (i / n - .5) * w, y = (j / m - .5) * h, v = f(x, y); z.push(v); P.push(x, y, Math.max(v, -.5)); }
  for (let j = 0; j < m; j++) for (let i = 0; i < n; i++) { const a = j * (n + 1) + i, b = a + n + 1; if (z[a] <= 0 && z[a + 1] <= 0 && z[b] <= 0 && z[b + 1] <= 0) continue; I.push(a, a + 1, b, a + 1, b + 1, b); } return geo(P, null, I);
}

// a long bone from 0 to len: a shaft with a slight bow, a round head set to one side, two knuckles at the foot
export function long(len, r, seed = 1, cell = r / 4.4) {
  const o = rng(seed * 71), bow = (o() - .5) * r * .55, side = o() < .5 ? -1 : 1, thin = .56 + o() * .07; const f = (x, y, z) => {
    const t = clamp(y / len), c = bow * Math.sin(PI * t), rr = r * (thin + .3 * Math.pow(Math.abs(2 * t - 1), 2.6)), yy = Math.max(-y + r * .7, y - (len - r * .7), 0); let d = Math.hypot(x - c, z * 1.08, yy) - rr;
    d = smin(d, orb(x, y, z, side * r * .56, len - r * .34, r * .06, r * .7), r * .42); d = smin(d, egg(x, y, z, -side * r * .5, len - r * .66, 0, r * .52, r * .72, r * .5), r * .4); d = smin(d, egg(x, y, z, r * .5, r * .42, 0, r * .56, r * .74, r * .66), r * .34); d = smin(d, egg(x, y, z, -r * .5, r * .42, 0, r * .56, r * .74, r * .66), r * .34);
    d = smax(d, -cap(x, y, z, 0, -r * .5, r * .62, 0, r * .9, r * .5, r * .2, r * .12), r * .2); return d + fbm(x * .9 / r, y * .5 / r, z * .9 / r + seed * 9, 3) * r * .07; };
  return blob(f, [-r * 1.5, -r * .7, -r * .95], [r * 1.5, len + r * .7, r * .95], cell);
}
// one vertebra from above, about 2 across and a little under 1 long
let vert = null; export function vertebra() {
  if (vert) return vert.clone(); const f = (x, y, z) => { const X = Math.abs(x); let d = Math.hypot(x, z * 1.05) - (.36 + .5 * y * y); d = smax(d, Math.abs(y) - .37, .1); d = smin(d, cap(X, y, z, .2, .08, .08, .92, -.2, .02, .21, .1), .16); d = smin(d, cap(X, y, z, .24, .34, .26, .32, -.44, .28, .13, .1), .1); d = smin(d, cap(x, y, z, 0, .22, .4, 0, -.34, .62, .1, .075), .12); return smax(d, -egg(X, y, z, .27, -.1, .42, .1, .13, .16), .08); };
  vert = blob(f, [-1.1, -.62, -.5], [1.1, .52, .78], .078); return vert.clone();
}
// ribs and other curved thin bones
export const rib = (pts, r, n = 18, m = 7) => pipe(pts, t => r * (1.15 - .75 * t) * (1 + .25 * Math.exp(-t * 14)), m, n);

// a skull seen from above, snout along +y, one long
export function skull(teeth = true) {
  const f = (x, y, z) => { const X = Math.abs(x); let d = egg(x, y, z, 0, 0, 0, .19, .2, .12); d = smin(d, cap(x, y, z * 1.25, 0, .12, .01, 0, .72, -.02, .15, .055), .08); d = smin(d, cap(X, y, z, .1, .2, 0, .23, -.13, -.02, .05, .062), .05); d = smin(d, cap(x, y, z, 0, .2, .1, 0, .6, .045, .03, .02), .05); d = smin(d, egg(x, y, z, 0, .75, -.02, .075, .05, .045), .03); d = smin(d, orb(x, y, z, 0, -.21, -.01, .05), .05);
    d = smax(d, -egg(X, y, z, .105, .19, .1, .052, .078, .13), .03); d = smax(d, -egg(X, y, z, .14, -.02, .1, .045, .085, .12), .03); d = smax(d, -egg(X, y, z, .07, .39, .08, .022, .07, .08), .02); d = smax(d, -egg(X, y, z, .032, .745, .04, .014, .02, .04), .012); return d; };
  const g = [blob(f, [-.34, -.3, -.16], [.34, .84, .17], .0165)]; if (teeth) for (const s of [-1, 1]) for (let i = 0; i < 13; i++) { const t = i / 12, y = .3 + t * .46, w = mix(.135, .062, t) * (1 - .1 * Math.sin(t * 3)); const c = new T.ConeGeometry(.0125, .062 * (1 - .3 * t), 6, 1); g.push(at(c, s * (w + .022), y, -.02, 0, 0, s * (-PI / 2 - .35), 1)); } return join(g);
}
// a lower jaw, wide open: the letter V
export function mandible(w, h, r) {
  const arm = s => { const A = [s * w / 2, h - r * .3, r * .1], B = [s * w * .27, h * .46, 0], C = [s * r * .32, r * .5, -r * .05], P = t => [0, 1, 2].map(i => (1 - t) ** 2 * A[i] + 2 * t * (1 - t) * (B[i] + (s * 0)) + t * t * C[i]); return P; }, out = [];
  for (const s of [-1, 1]) { const P = arm(s); const f = (x, y, z) => { let d = 1e9; for (let i = 0; i < 14; i++) { const a = P(i / 14), b = P((i + 1) / 14), ra = r * mix(.98, .66, i / 14), rb = r * mix(.98, .66, (i + 1) / 14); d = Math.min(d, cap(x, y, z * 1.15, a[0], a[1], a[2], b[0], b[1], b[2], ra * .8, rb * .8)); } d = smin(d, egg(x, y, z, s * (w / 2 + r * .1), h + r * .05, r * .1, r * .95, r * .55, r * .62), r * .4); d = smax(d, -egg(x, y, z, s * w * .4, h * .76, r * .7, r * .24, r * 1.3, r * .5), r * .2); return d + fbm(x * .8 / r, y * .5 / r, z / r + s * 5, 3) * r * .06; };
    out.push(blob(f, [Math.min(s * w / 2 + s * r * 1.4, s * r * -.9), -r * .6, -r], [Math.max(s * w / 2 + s * r * 1.4, s * r * -.9), h + r * .8, r], r / 4.2)); const n = 9; for (let i = 0; i < n; i++) { const t = .3 + i / n * .66, p = P(t), q = P(t + .01), a = Math.atan2(q[1] - p[1], q[0] - p[0]), l = r * (1.02 - .34 * Math.abs(i - 5) / 5) * (i % 3 === 1 ? 1.25 : 1); out.push(at(new T.ConeGeometry(r * .235, l, 8, 3).translate(0, l * .5, 0), p[0], p[1], r * .5, .82, 0, a + (s < 0 ? 0 : PI) , 1)); } }
  return out;
}
// a coiled shell with ribs
export function ammonite(R, { turns = 3.4, ribs = 34, open = .3, sides = 14 } = {}) {
  const b = .2, end = turns * TAU, rho = t => R * .7 * Math.exp(-b * (1 - t) * end * .8), f = t => { const a = t * end, q = rho(t); return [Math.cos(a) * q, Math.sin(a) * q, R * .02 + q * .05]; }; return tube(f, (t, q) => { const k = rho(t) * .43, a = t * end; return k * (1 + (.085 * Math.sin(a * ribs / TAU * (1.6 - .6 * t)) + .03 * Math.sin(a * 1.6)) * (.45 + .55 * Math.abs(Math.sin(q)))) * smooth(0, .02, t); }, 460, sides, { flat: .92 });
}
// an ammonite that grew out of its coil: the second G
export function hook(pts, r, ribs = 60) { const c = new T.CatmullRomCurve3(pts.map(p => new T.Vector3(p[0], p[1], 0)), false, 'centripetal'), L = c.getLength(); return tube(t => { const p = c.getPointAt(clamp(t, 0, 1)); return [p.x, p.y, r * .15]; }, (t, q) => { const grow = .34 + .76 * Math.pow(smooth(-.05, 1.05, t), .8), lip = 1 + .16 * smooth(.965, .995, t); return r * grow * lip * (1 + .1 * Math.sin(t * ribs * TAU * (1.15 - .3 * t)) * (t < .95 ? 1 : .2)) * smooth(0, .012, t); }, Math.round(L / 1.7), 18, { flat: .95 }); }

/* ---- old sea and old forest ---- */
export const trilobite = s => { const seg = 13; return relief(s, s * 1.45, 92, (x, y) => { x /= s; y /= s; const w = .47 * Math.sqrt(Math.max(0, 1 - (y / .71) ** 2)) * (y > .3 ? 1.02 : 1); if (w <= 0 || Math.abs(x) > w) return -1; const e = 1 - Math.abs(x) / w, X = Math.abs(x), edge = smooth(0, .25, e); if (y > .34) { let z = .1 * edge + .1 * Math.sqrt(Math.max(0, 1 - (x / .17) ** 2 - ((y - .47) / .2) ** 2)); z += .075 * Math.sqrt(Math.max(0, 1 - ((X - .24) / .062) ** 2 - ((y - .43) / .09) ** 2)); return s * (z + .012 * Math.sin(y * 70) * (X < .15 ? 1 : 0)); } const ax = .15 * (1 - .35 * (.34 - y)), lobe = X < ax ? .085 * Math.sqrt(1 - (X / ax) ** 2) : 0, p = y < -.44 ? 0 : 1, wave = Math.cos((y + X * .28) * seg * TAU / .8); return s * (.05 * edge + .06 * Math.sin(PI * clamp((w - X) / Math.max(.01, w - ax))) * (X >= ax ? 1 : 0) + lobe + p * .016 * wave * edge + (1 - p) * .008 * Math.sin(X * 90)); }); };
export const lampshell = s => relief(s, s * .92, 92, (x, y) => { x /= s; y = y / s + .4; const a = Math.atan2(x, y), r = Math.hypot(x, y), R = .84 * Math.pow(Math.max(0, Math.cos(a * 1.02)), .32) * (1 + .02 * Math.cos(a * 26)); if (r > R || Math.abs(a) > 1.45) return -1; const t = r / R; return s * (.2 * Math.sqrt(Math.max(0, 1 - Math.pow(t, 2.6))) * smooth(0, .22, t + .1) + .02 * Math.cos(a * 26) * smooth(.12, .5, t) * (1 - .6 * smooth(.9, 1, t)) + .006 * Math.sin(t * 46)) + s * .02; });
export const urchin = s => relief(s, s, 92, (x, y) => { x /= s; y /= s; const r = Math.hypot(x, y), a = Math.atan2(y, x), R = .47 * (1 + .02 * Math.cos(5 * a)); if (r > R) return -1; const t = r / R, c = Math.cos(5 * a - PI / 2), petal = smooth(.78, .95, Math.pow(Math.max(0, c), 2) + .2) * smooth(.08, .2, t) * smooth(.86, .66, t), dots = Math.sin(r * 150) * Math.cos(a * 60) * .003; return s * (.17 * Math.sqrt(1 - Math.pow(t, 2.4)) - .012 * petal * (1 + .6 * Math.sin(r * 170)) + dots - .02 * smooth(.09, .02, t)); });
export const sharkTooth = s => relief(s * .9, s, 80, (x, y) => { x /= s; y /= s; const root = y > .16, w = root ? .42 * Math.sqrt(Math.max(0, 1 - ((y - .24) / .25) ** 2)) * (1 - .25 * smooth(.3, .46, y)) : .37 * Math.pow(clamp((y + .5) / .66), .72); if (Math.abs(x) > w || y > .46 - .16 * Math.exp(-((x / .14) ** 2)) ) return -1; const e = clamp((w - Math.abs(x)) / .2); return s * (.13 * Math.pow(e, .55) * (root ? 1.08 : .92) + (root ? .012 * fbm(x * 14, y * 14, 2) : 0)) + .4; });
// a frond pressed flat: a thin stem and two rows of leaflets, each with its own small leaflets
export function fern(L, seed = 1) {
  const o = rng(seed * 13), P = [], I = [], bend = (o() - .5) * .8, mid = t => { const a = bend * t * t; return [Math.sin(a) * L * t, Math.cos(a) * L * t, a * 1.6]; }; const leaf = (x, y, a, l, w, z) => { const n = P.length / 3, c = Math.cos(a), s = Math.sin(a), q = [[0, 0], [.18, .8], [.5, 1], [.8, .7], [1, 0], [.8, -.7], [.5, -1], [.18, -.8]]; P.push(x + c * l * .45, y + s * l * .45, z + 1); for (const [u, v] of q) { const X = u * l, Y = v * w; P.push(x + c * X - s * Y, y + s * X + c * Y, z); } for (let i = 0; i < 8; i++) I.push(n, n + 1 + (i + 1) % 8, n + 1 + i); };
  const n = 19; for (let i = 1; i < n; i++) { const t = i / n, [x, y, a] = mid(t), len = L * .33 * Math.pow(Math.sin(PI * Math.pow(t, .62)), .85) * (1 - .3 * t); for (const s of [-1, 1]) { const b = PI / 2 - a + s * (1.02 + (o() - .5) * .1 - .25 * t), m = Math.max(3, Math.round(len / (L * .0135))); for (let k = 0; k < m; k++) { const u = (k + .5) / m, X = x + Math.cos(b) * len * u, Y = y + Math.sin(b) * len * u, w = L * .0205 * (1.05 - u * .8); for (const e of [-1, 1]) leaf(X, Y, b + e * 1.12, w, w * .27, .8); } } }
  const g = geo(P, null, I); return join([paint(g, '#121214', K.carbon, .6), paint(pipe([0, .25, .5, .75, 1].map(t => { const p = mid(t); return [p[0], p[1], 1.2]; }), t => Math.min(1.8, L * .0085) * (1.1 - t * .9), 5, 26), '#161618', K.carbon, .55)]);
}
// a fish pressed flat, head to the right
export function fish(L, tone = '#3a2a1d') {
  const g = [], y0 = t => L * .02 * Math.sin(t * 5), half = t => L * .15 * Math.pow(Math.sin(PI * clamp(.08 + t * .9)), .8); const n = 34; for (let i = 0; i < n; i++) { const t = i / n, x = L * (.26 - t * .66), k = L * .0125 * (1.15 - t * .55); g.push(at(vertebra(), x, y0(t), 3, 0, 0, PI / 2, [k * 1.05, L * .019, k * 1.2])); if (i < n - 2) for (const s of [-1, 1]) { const h = half(t) * (s > 0 ? .95 : 1); g.push(rib([[x, y0(t) + s * k * .4, 3], [x - L * .03, y0(t) + s * h * .55, 2.6], [x - L * .075, y0(t) + s * h, 1.6]], L * .0032, 7, 4)); } }
  for (const s of [-1, 1]) for (let i = 0; i < 13; i++) { const k = i / 12, a = PI + s * (.08 + k * .72), l = L * (.13 + .1 * k); g.push(rib([[-L * .39, y0(1), 2.4], [-L * .39 + Math.cos(a) * l * .5, Math.sin(a) * l * .46, 2], [-L * .39 + Math.cos(a + s * .1) * l, Math.sin(a + s * .1) * l, 1.4]], L * .0028, 6, 4)); } for (let i = 0; i < 12; i++) { const x = L * (.08 - i * .018), l = L * (.1 - .005 * i); g.push(rib([[x, half(.28 + i * .02) * .9, 2], [x - L * .03, half(.3) + l * .6, 1.8], [x - L * .06, half(.3) + l, 1.4]], L * .0028, 6, 4)); } for (let i = 0; i < 8; i++) { const x = L * (.1 - i * .012); g.push(rib([[x, -half(.25) * .85, 2], [x - L * .05, -half(.3) - L * .05 + i * 2, 1.6], [x - L * .09, -half(.3) - L * .07 + i * 3, 1.3]], L * .0028, 6, 4)); }
  const head = relief(L * .3, L * .3, 70, (x, y) => { x = x / L + .04; y /= L; const w = .118 * Math.pow(clamp((.19 - x) / .19), .55) * (1 - .1 * smooth(-.02, -.12, x)); if (Math.abs(y) > w || x < -.11 - .035 * Math.cos(y * 22)) return -1; const e = clamp((w - Math.abs(y)) / .04), eye = Math.hypot(x - .075, y - .022); return L * (.02 * Math.pow(e, .5) - .016 * smooth(.024, .017, eye) + .007 * smooth(.034, .028, eye) * smooth(.02, .026, eye) + .003 * Math.sin((x + y * y * 9) * 170) * (x < .02 ? 1 : 0)) + .5; }); g.push(at(head, L * .3, y0(0), 1)); return paint(join(g), tone, K.bone, .22);
}
