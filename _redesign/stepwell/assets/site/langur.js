// Langurs: long silver-brown bodies, black faces in a pale ruff, tails longer than they are. They bound on all fours and sit upright.
import * as T from './kit/three.min.js';
import { mix, TAU } from './kit/shape.js';
import { V, bend } from './kit/geo.js';
import { Limbs } from './kit/life.js';

const COAT = new T.Color(.40, .335, .25), PALE = new T.Color(.62, .56, .45), DARK = new T.Color(.022, .018, .016), EYE = new T.Color(.16, .07, .02);
// fur in the shader: fine hairs along each limb, clumped, darker along the back and pale below
const FUR = `if(vLs<.05&&vLc.r>.1){float fa=atan(vLp.y,vLp.x),cl=ln(vec2(fa*3.,vLp.z*3.+4.)),hr=ln(vec2(fa*46.+cl*7.,vLp.z*5.))*.6+ln(vec2(fa*90.+cl*9.,vLp.z*9.))*.4;diffuseColor.rgb*=(.62+.55*hr)*(.8+.4*cl);diffuseColor.rgb*=mix(vec3(1.22,1.22,1.22),vec3(.62,.56,.50),smoothstep(-.35,.85,vLp.y));}`;
export const troop = (w, n) => new Limbs(w, n * 38, { rough: .88, sheen: .55, frag: FUR, a: 12 });

const P = Array.from({ length: 48 }, () => V()), O = V(), K = V(), F = V(), Q = V(); let pi = 0;
export function langur(L, m, go, t) {
  const s = m.size * 1.3, l = Math.hypot(m.d.x, m.d.z) || 1, dx = m.d.x / l, dz = m.d.z / l, sit = 1 - go, c = m.ph * TAU, hop = go * Math.abs(Math.sin(c * .5)) * .2, pit = go * Math.sin(c) * .11, br = Math.sin(t * 1.7 + m.i) * .006;
  const f = (r, u, a) => P[pi = (pi + 1) % 48].set(m.p.x + (-dz * r + dx * a) * s, m.p.y + u * s, m.p.z + (dx * r + dz * a) * s), add = (a, b, ra, rb, col, sh = 0) => L.add(a, b, ra * s, rb * s, col, sh);
  const hy = mix(.13, .43 + hop - pit, go), hz = mix(-.1, -.25, go), cy = mix(.47, .45 + hop + pit, go), cz = mix(.03, .22, go), look = m.look, yaw = Math.sin(look), fwd = Math.cos(look);
  const hips = f(0, hy, hz), chest = f(0, cy, cz); add(hips, f(0, (hy + cy) / 2 + go * .02, (hz + cz) / 2 - sit * .05), mix(.125, .1, go), .105 + br, COAT); add(f(0, (hy + cy) / 2 + go * .02, (hz + cz) / 2 - sit * .05), chest, .105 + br, .11 + br, COAT);
  const hu = cy + mix(.2, .13, go), hf = cz + mix(.05, .2, go), h = (r, u, a) => f(r * fwd + yaw * a, hu + u, hf + a * fwd - r * yaw); add(chest, h(0, -.03, -.02), .085, .062, COAT);
  add(h(0, .012, -.01), h(0, .03, .012), .088, .086, PALE); for (const e of [-1, 1]) { add(h(e * .045, -.03, .02), h(e * .062, .045, .026), .05, .043, PALE); add(h(e * .088, .02, .0), h(e * .108, .035, -.01), .026, .02, DARK); add(h(e * .027, .022, .092), h(e * .027, .022, .094), .013, .012, EYE, 1); }
  add(h(0, .078, .04), h(0, .092, .02), .034, .05, PALE); add(h(0, .008, .05), h(0, -.018, .068), .052, .044, DARK); add(h(0, -.032, .09), h(0, -.038, .108), .032, .026, DARK, .02);
  for (const e of [-1, 1]) for (const fr of [1, 0]) {
    const o = (m.ph + (fr ? 0 : .46) + (e > 0 ? .07 : 0)) % 1, sw = o < .42, q = sw ? o / .42 : (o - .42) / .58, x = go * .27 * (sw ? mix(-1, 1, q * q * (3 - 2 * q)) : mix(1, -1, q)), y = go * (sw ? Math.sin(q * Math.PI) * .12 : 0) + hop * (sw ? 1 : .3);
    const a = fr ? f(e * .075, cy - .02, cz) : f(e * .075, hy, hz + .02), b = fr ? f(e * mix(.05 + .03 * Math.sin(m.i), .08, go), mix(.05, .035 + y, go), mix(.24, .24 + x, go)) : f(e * mix(.13, .085, go), .035 + y, mix(.14, -.22 + x, go));
    O.set(dx * (fr ? -1 : 1), fr ? .1 : .5 + sit, dz * (fr ? -1 : 1)); if (sit > .5) O.add(F.set(-dz * e * .4, 0, dx * e * .4)); bend(a, b, (fr ? .235 : .25) * s, (fr ? .235 : .25) * s, O, K); Q.copy(K).lerp(b, .72); add(a, K, fr ? .05 : .075, fr ? .036 : .042, COAT); add(K, Q, .036, .027, COAT); add(Q, b, .027, .023, DARK); add(b, f(e * mix(.13, .085, go) * (fr ? .7 : 1), .02 + y * go, mix(fr ? .3 : .24, (fr ? .31 : -.13) + x, go)), .026, .017, DARK);
  }
  let u = hy + .03, z = hz - .08, r = 0, q = f(0, u, z), n = 7, side = m.i % 2 ? 1 : -1; for (let i = 0; i < n; i++) { const k = i / n, a = mix(-.55 + k * .5, 1.0 + k * 1.75 + Math.sin(c - i * .7) * .16, go); u = Math.max(.025, u + Math.sin(a) * .155); z -= Math.cos(a) * .155 * (1 - sit * k * .5); r += side * sit * k * .13 + Math.sin(t * .9 + m.i + i * .5) * .008; const e = f(r, u, z); add(q, e, .026 - k * .006, .025 - k * .006, COAT); q = e; } add(q, q, .024, .024, PALE);
}
