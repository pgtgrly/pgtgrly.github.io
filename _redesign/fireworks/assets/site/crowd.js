// The people round us at the end. We stand among them, so they are seen from behind: coats, hoods, hats and hair, arms that go up, phones held over heads.
// Each is put together from a body, a head and two arms, so a few shapes give a whole crowd. The shapes are cut in a worker while the show runs.
import { rng, TAU, nets, smin, egg, bone, ball } from './kit/shape.js';
import { LAND, figures, quick } from './city.js';

// where our eyes are: along the bank, above the ground, and back from the water, 7 m behind the rail
export const HERE = { x: -84, eye: 2.30, z: -6.02 };
// where a hand that holds a phone has it, seen from the shoulder
const HELD = [.03, .625, .118];
const box = (x, y, z, cx, cy, cz, a, b, c, r) => { const p = Math.abs(x - cx) - a + r, q = Math.abs(y - cy) - b + r, s = Math.abs(z - cz) - c + r; return Math.hypot(Math.max(p, 0), Math.max(q, 0), Math.max(s, 0)) + Math.min(0, Math.max(p, q, s)) - r; };

// parts: 0 coat, 1 skin, 2 hair, 3 hand, 4 wool, 5 hood, 6 fur, 7 felt, 8 bag, 9 curls
function shapes() {
  const { headAt, TIP } = figures(), ct = Math.cos(TIP), st = Math.sin(TIP), tip = (y, z) => [y * ct - (z + .01) * st, y * st + (z + .01) * ct];
  const skin = hair => (x, y, z) => Math.min(headAt(x, y, z, 0, 1, hair)[0], bone(x, y, z, 0, -.08, -.015, 0, .05, -.005, .056, .050)), hair0 = (x, y, z) => headAt(x, y, z, 0, 1, 0)[1], on = f => (x, y, z) => { const [Y, Z] = tip(y, z); return f(x, Y, Z); };
  const long = on((x, Y, Z) => smin(Math.max(egg(x, Y, Z, 0, .186, -.014, .094, .108, .110), -(Y - .205 + (.055 - Z) * .9)), egg(x, Y, Z, 0, .045, -.066, .104, .205, .062), .04)), wool = on((x, Y, Z) => { const cut = Y - .170 + (.055 - Z) * .32; return Math.min(Math.max(egg(x, Y, Z, 0, .186, -.012, .098, .130, .117), -cut), Math.max(egg(x, Y, Z, 0, .180, -.012, .108, .140, .127), Math.abs(cut - .010) - .024)); });
  const H = { short: [[1, skin(0)], [2, hair0]], long: [[1, skin(0)], [2, long]],
    tail: [[1, skin(0)], [2, on((x, Y, Z) => smin(smin(Math.max(egg(x, Y, Z, 0, .188, -.012, .089, .105, .107), -(Y - .205 + (.055 - Z) * .9)), bone(x, Y, Z, 0, .235, -.10, 0, .245, -.150, .026, .030), .02), smin(bone(x, Y, Z, 0, .245, -.150, 0, .13, -.185, .034, .036), bone(x, Y, Z, 0, .13, -.185, .012, -.03, -.160, .036, .012), .02), .012))]],
    bun: [[1, skin(0)], [2, on((x, Y, Z) => Math.min(Math.max(egg(x, Y, Z, 0, .188, -.012, .089, .105, .107), -(Y - .205 + (.055 - Z) * .9)), ball(x, Y, Z, 0, .292, -.075, .050)))]],
    curls: [[1, skin(0)], [9, on((x, Y, Z) => Math.max(egg(x, Y, Z, 0, .178, -.030, .142, .142, .138), -egg(x, Y, Z, 0, .13, .115, .088, .115, .105)))]],
    pom: [[1, skin(0)], [2, long], [4, wool], [6, on((x, Y, Z) => ball(x, Y, Z, 0, .345, -.045, .044))]], knit: [[1, skin(0)], [2, hair0], [4, wool]],
    bear: [[1, skin(0)], [4, wool], [6, on((x, Y, Z) => egg(Math.abs(x), Y, Z, .078, .285, -.015, .034, .036, .020))]],
    hood: [[1, skin(0)], [5, on((x, Y, Z) => Math.max(smin(egg(x, Y, Z, 0, .170, -.036, .122, .152, .142), bone(x, Y, Z, 0, .05, -.05, 0, -.05, -.030, .108, .125), .06), -egg(x, Y, Z, 0, .145, .115, .086, .130, .115)))], [6, on((x, Y, Z) => Math.max(egg(x, Y, Z, 0, .160, .050, .134, .170, .036), -egg(x, Y, Z, 0, .145, .09, .088, .130, .13)))]],
    cap: [[1, skin(0)], [2, hair0], [7, on((x, Y, Z) => Math.min(Math.max(egg(x, Y, Z, 0, .196, -.008, .094, .108, .112), .192 - Y), egg(x, Y, Z, 0, .200, .130, .072, .009, .090)))]],
    brim: [[1, skin(0)], [2, long], [7, on((x, Y, Z) => smin(Math.hypot(Math.max(Math.hypot(x, Z + .008) - .150, 0), Y - 1.6 * x * x - .212) - .0125, Math.max(egg(x, Y, Z, 0, .215, -.008, .094, .118, .110), Y - .312), .016))]] };
  const trunk = (x, y, z) => smin(bone(x, y, z, 0, 1.27, -.015, 0, .72, 0, .170, .195), bone(x, y, z, -.165, 1.375, -.015, .165, 1.375, -.015, .078, .078), .13), scarf = (x, y, z) => Math.hypot(Math.hypot(x, z + .012) - .080, (y - 1.468) * .72) - .040;
  const B = { coat: [[0, trunk], [4, scarf]], parka: [[0, trunk], [5, (x, y, z) => smin(egg(x, y, z, 0, 1.44, -.120, .150, .060, .078), egg(x, y, z, 0, 1.345, -.165, .105, .105, .045), .05)]],
    pack: [[0, (x, y, z) => smin(trunk(x, y, z), Math.hypot(Math.hypot(x, z + .012) - .070, y - 1.455) - .028, .02)], [8, (x, y, z) => Math.min(smin(box(x, y, z, 0, 1.13, -.255, .150, .215, .085, .055), box(x, y, z, 0, 1.03, -.335, .112, .092, .035, .03), .012), bone(Math.abs(x), y, z, .095, 1.31, -.21, .125, 1.462, -.03, .020, .022), Math.hypot(Math.hypot(x, y - 1.352) - .030, z + .255) - .008)]] };
  const sleeve = (a, b) => (x, y, z) => Math.min(smin(bone(x, y, z, 0, 0, 0, ...a, .070, .057), bone(x, y, z, ...a, ...b, .055, .041), .02), bone(x, y, z, b[0] * .985 + a[0] * .015, b[1] - .018, b[2] - .002, ...b, .045, .044)), UP = [[.085, .26, .02], [.045, .485, .060]], HOLD = [[.095, .25, .055], [.045, .470, .118]];
  const open = (x, y, z) => { x -= .040; y -= .552; z -= .072; let d = Math.min(egg(x, y, z, 0, 0, 0, .043, .053, .019), bone(x, y, z, 0, -.075, -.01, 0, -.03, -.003, .027, .028)); [[-.031, .075, -.022], [-.011, .092, -.006], [.010, .088, .010], [.030, .070, .024]].forEach(([a, l, t]) => { d = Math.min(d, bone(x, y, z, a, .035, .002, a + t, .035 + l, .004, .0112, .0088)); }); return smin(d, bone(x, y, z, -.030, -.012, .004, -.076, .030, .010, .0135, .0105), .010); };
  const point = (x, y, z) => { x -= .040; y -= .535; z -= .075; return Math.min(smin(egg(x, y, z, 0, 0, .004, .040, .044, .030), bone(x, y, z, 0, -.06, -.012, 0, -.02, 0, .027, .029), .01), bone(x, y, z, -.022, .028, .006, -.026, .125, .012, .0125, .0095), bone(x, y, z, -.030, -.01, -.022, .006, .022, -.032, .012, .010)); };
  const mitt = (x, y, z) => { x -= .042; y -= .545; z -= .070; return smin(egg(x, y, z, 0, .012, 0, .044, .072, .026), bone(x, y, z, -.030, -.010, 0, -.066, .026, .004, .018, .015), .012); };
  const grip = (x, y, z) => { x -= HELD[0]; y -= HELD[1] - .042; z -= HELD[2]; let d = Math.min(egg(x, y, z, .008, -.022, .034, .040, .054, .020), bone(x, y, z, .014, -.100, .006, .010, -.055, .024, .027, .027)); for (let i = 0; i < 4; i++) d = Math.min(d, bone(x, y, z, .0, -.030 + i * .020, .034, -.048, -.026 + i * .020, .004, .0095, .0085)); return Math.min(d, bone(x, y, z, .046, -.040, .018, .043, .018, -.012, .0125, .0095)); };
  const kid = (x, y, z) => { const s = Math.abs(x); return smin(bone(x, y, z, 0, .04, 0, 0, .25, 0, .118, .098), smin(bone(s, y, z, .075, .02, .03, .115, .02, .23, .064, .052), bone(s, y, z, .115, .02, .23, .12, -.3, .25, .052, .048), .02), .03); };
  return { H, B, UP, HOLD, sleeve, open, point, mitt, grip, kid };
}

/* every shape, fine for the people beside us and coarser (its name ends in _) for those further on */
export function* pieces() {
  const s = shapes(), cut = (fs, lo, hi, cell) => { const m = nets(quick((x, y, z) => { let d = 9; for (const f of fs) { const e = f[1](x, y, z); if (e < d) d = e; } return d; }, cell * 3.2), lo, hi, cell), n = m.pos.length / 3, v = new Float32Array(n * 7); for (let a = 0; a < n; a++) { const q = a * 3, P = [m.pos[q], m.pos[q + 1], m.pos[q + 2]]; let b = 9, k = 0; for (const [p, f] of fs) { const d = f(...P); if (d < b) { b = d; k = p; } } v.set([...P, m.nor[q], m.nor[q + 1], m.nor[q + 2], k], a * 7); } return { v, i: Uint32Array.from(m.idx) }; };
  const both = (a, b) => { const v = new Float32Array(a.v.length + b.v.length), i = new Uint32Array(a.i.length + b.i.length), o = a.v.length / 7; v.set(a.v); v.set(b.v, a.v.length); i.set(a.i); i.set(b.i.map(k => k + o), a.i.length); return { v, i }; };
  for (const [e, h, b, a, f] of [['', .0150, .030, .024, .0095], ['_', .031, .060, .048, .0185]]) {
    for (const k in s.H) yield { name: k + e, ...cut(s.H[k], [-.24, -.22, -.32], [.24, .46, .28], h) };
    for (const k in s.B) yield { name: k + e, ...cut(s.B[k], [-.3, .74, -.42], [.3, 1.62, .26], b) };
    const arm = (A, hand) => both(cut([[0, s.sleeve(...A)]], [-.12, -.12, -.12], [.22, .56, .22], a), cut([[3, hand]], [-.09, .44, -.02], [.16, .74, .22], f));
    yield { name: 'open' + e, ...arm(s.UP, s.open) }; yield { name: 'grip' + e, ...arm(s.HOLD, s.grip) }; yield { name: 'mitt' + e, ...arm(s.UP, s.mitt) }; yield { name: 'point' + e, ...arm(s.UP, s.point) };
    if (!e) { const v = [], i = []; for (const [n, u, w] of [[[0, 0, -1], [1, 0, 0], [0, 1, 0]], [[0, 0, 1], [1, 0, 0], [0, 1, 0]], [[1, 0, 0], [0, 0, 1], [0, 1, 0]], [[-1, 0, 0], [0, 0, 1], [0, 1, 0]], [[0, 1, 0], [1, 0, 0], [0, 0, 1]], [[0, -1, 0], [1, 0, 0], [0, 0, 1]]]) { const b = v.length / 7; for (const [p, q] of [[-.5, -.5], [.5, -.5], [.5, .5], [-.5, .5]]) v.push(...[0, 1, 2].map(k => n[k] * .5 + u[k] * p + w[k] * q + (k === 1 ? .5 : 0)), ...n, 0); i.push(b, b + 1, b + 2, b, b + 2, b + 3); } yield { name: 'phone', v: Float32Array.from(v), i: Uint32Array.from(i) }; }
    yield { name: 'kid' + e, ...cut([[0, s.kid]], [-.24, -.42, -.18], [.24, .42, .36], b * .8) };
  }
}

/* who stands where. The nearest are placed by hand, so that we look between them at the river; the rest fill the terrace down to the rail */
export function gather() {
  const r = rng(4417), out = {}, plain = [], pick = a => a[r() * a.length | 0];
  // a copy: place, turn, lean to the side, tilt forward, size
  const put = (name, [x, y, z], yaw, lean, tilt, [a, b, c], m) => { const cy = Math.cos(yaw), sy = Math.sin(yaw), cl = Math.cos(lean), sl = Math.sin(lean), ct = Math.cos(tilt), st = Math.sin(tilt), X = [cy * cl, sl, -sy * cl], Y = [-cy * sl * ct + sy * st, cl * ct, sy * sl * ct + cy * st], Z = [cy * sl * st + sy * ct, -cl * st, -sy * sl * st + cy * ct]; (out[name] ||= []).push(X[0] * a, Y[0] * b, Z[0] * c, x, X[1] * a, Y[1] * b, Z[1] * c, y, X[2] * a, Y[2] * b, Z[2] * c, z, ...m); return (p, q, t) => [x + X[0] * a * p + Y[0] * b * q + Z[0] * c * t, y + X[1] * a * p + Y[1] * b * q + Z[1] * c * t, z + X[2] * a * p + Y[2] * b * q + Z[2] * c * t]; };
  const BODY = 14, ARM = 15, REST = 9;
  // arms: what the right and the left one do. Down unless the crowd cheers; up always; pointing; holding a phone upright or on its side
  const person = (x, d, { s = .95 + .11 * r(), yaw = (r() - .5) * .5, head = pick(['short', 'long', 'tail', 'bun', 'curls', 'pom', 'knit', 'knit', 'hood', 'hood', 'cap', 'brim', 'short', 'long']), body = pick(['coat', 'parka', 'coat', 'pack', 'parka']), arms = ['down', 'down'], look = (r() - .5) * .7, id = r() * .999, kid, lift = 0 } = {}) => {
    const e = d > 3.9 ? '_' : '', at = put((head === 'hood' && body === 'parka' ? 'coat' : body) + e, [HERE.x + x, LAND + lift, HERE.z + d], yaw, 0, 0, [s, s, s], [BODY, id, 0, 0]); put(head + e, at(0, 1.468, 0), yaw + look, (r() - .5) * .12, 0, [s, s, s], [BODY, id, 1, 0]);
    arms.forEach((a, k) => { const m = k ? -1 : 1, from = at(m * .205, 1.372, -.012), up = a === 'up' || a === 'point' || a === 'phone' || a === 'wide', name = a === 'phone' || a === 'wide' ? 'grip' : a === 'point' ? 'point' : r() < .3 ? 'mitt' : 'open'; if (up && a !== 'phone' && a !== 'wide') put(name + e, from, yaw, -m * (.04 + .16 * r()), .10 + .22 * r(), [m * s, s, s], [ARM, id, 0, REST]); else if (up) { const l = a === 'wide' ? m * .175 : m * .12 * r(), t = -.04 - .06 * r(), hand = put('grip' + e, from, yaw, l, -t, [m * s, s, s], [ARM, id, 0, REST]); if (a === 'phone') put('phone', hand(HELD[0], HELD[1] - .087, HELD[2]), yaw, 0, -.12, [.086, .176, .010], [7, id, 0, 2]); else if (!k) put('phone', at(0, 1.372 + .570, .115), yaw, 0, -.12, [.182, .088, .010], [7, id, 0, 2]); } else put(name + e, from, yaw, -m * .06, a === 'hold' ? 1.05 : 2.62 + .25 * r(), [m * s, s, s], [ARM, id, a === 'hold' ? 1.05 : 2.62, a === 'hold' ? REST : r()]); });
    if (kid) { const i = 1 + r() * .999, c = .93, sit = put('kid' + e, at(0, 1.53, -.095), yaw + .06, 0, 0, [c, c, c], [BODY, i, 0, 0]); put(kid + e, sit(0, .335, 0), yaw + .25, .04, 0, [c * .94, c * .94, c * .94], [BODY, i, 1, 0]); put('point' + e, sit(.105, .285, 0), yaw + .1, -.30, .42, [c * .66, c * .66, c * .66], [ARM, i, 0, REST]); put('mitt' + e, sit(-.105, .285, 0), yaw, .25, 2.0, [-c * .62, c * .62, c * .62], [ARM, i, 2.0, .3]); }
    plain.push([kid ? 'carry' : arms.includes('phone') ? 'high' : arms.includes('point') ? 'point' : 'rest', HERE.x + x, HERE.z + d, s, yaw, id, !!kid]); };
  const DD = ['down', 'down'], near = [
    // close beside us, on the same step, at the edges of the picture
    [-1.02, 1.22, { head: 'hood', body: 'coat', s: 1.05, yaw: .1, look: .1, id: .13, lift: .34 }], [1.36, 1.30, { head: 'long', body: 'parka', s: 1.0, yaw: -.12, look: -.36, id: .62, lift: .36 }],
    // the one who films it, and the child on somebody's shoulders
    [-.60, 1.95, { head: 'pom', body: 'parka', s: .98, yaw: .05, look: 0, id: .41, arms: ['phone', 'down'] }], [.66, 2.15, { head: 'cap', body: 'coat', s: 1.03, yaw: -.05, look: .1, id: .27, arms: ['hold', 'hold'], kid: 'bear' }], [-1.95, 1.90, { head: 'curls', body: 'coat', s: 1.0, id: .83, look: .3 }], [2.05, 2.00, { head: 'knit', body: 'pack', s: 1.05, id: .55, look: -.2 }],
    // two who look at each other for a moment
    [-1.62, 2.80, { head: 'tail', body: 'coat', s: .96, yaw: .5, look: .95, id: .335, arms: DD }], [-1.00, 2.86, { head: 'short', body: 'pack', s: 1.03, yaw: -.5, look: -.95, id: .72, arms: DD }],
    [.02, 2.78, { head: 'bun', body: 'coat', s: .92, id: .47, look: .1 }], [1.42, 2.85, { head: 'brim', body: 'coat', s: .97, id: .215, arms: ['phone', 'down'] }], [2.55, 2.75, { head: 'pom', body: 'parka', s: .97, id: .91 }], [-2.75, 2.75, { head: 'hood', body: 'coat', s: 1.0, id: .05, arms: ['wide', 'wide'] }],
    [-2.25, 3.50, { head: 'knit', body: 'coat', id: .67, arms: ['up', 'down'] }], [-.52, 3.55, { head: 'hood', body: 'coat', s: .98, id: .38 }], [.62, 3.5, { head: 'long', body: 'coat', s: .95, id: .87, arms: ['down', 'up'] }], [1.98, 3.55, { head: 'short', body: 'pack', s: 1.04, id: .31 }], [3.25, 3.45, { head: 'cap', id: .59, arms: ['up', 'up'] }], [-3.45, 3.5, { head: 'long', id: .74 }]];
  for (const [x, d, o] of near) person(x, d, o);
  for (const [d, w] of [[4.25, 6.4], [4.95, 7.6], [5.65, 8.8], [6.35, 10]]) for (let x = -w + r() * .4; x < w; x += .55 + .22 * r() + (r() < .08 ? .5 : 0)) { const q = r(); if (d > 5.5 && (Math.abs(x / d - .02) < .075 || Math.abs(x / d - .56) < .08)) continue; person(x, d + (r() - .5) * .24, { arms: q < .13 ? ['phone', 'down'] : q < .19 ? ['wide', 'wide'] : q < .26 ? ['down', 'up'] : q < .31 ? ['up', 'up'] : q < .34 ? ['point', 'down'] : ['down', 'down'], kid: q > .965 ? pick(['bear', 'pom']) : 0, look: r() < .07 ? 1.2 : (r() - .5) * .7 }); }
  return { out, plain };
}
