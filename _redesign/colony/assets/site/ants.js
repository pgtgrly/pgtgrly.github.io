// What an ant does. Every animal decides for itself each frame from what is near it; nothing here is a recorded animation.
import * as T from './three.min.js';
import { clamp, mix, smooth, rng, TAU } from './shape.js';
import { CYCLE, stand } from './insects.js';
import { leafy } from './look.js';
import { biteGeo, ROAD } from './land.js';

const Q = [0, 0, 0, 1], V = (x = 0, y = 0, z = 0) => ({ x, y, z });
export class Ant {
  constructor(kind, size, seed, x = 0, z = 0, a = 0) { this.kind = kind; this.size = size; this.seed = seed; this.p = V(x, 0, z); this.d = V(Math.sin(a), 0, Math.cos(a)); this.n = V(0, 1, 0); this.v = 0; this.ph = seed % 1; this.go = 0; this.o = { yaw: 0, pitch: 0, jaw: .12, gaster: 0, tint: null, swell: 0, wing: 0, flap: 0, touch: 0, tuck: 0, pale: 0 }; this.mode = ''; this.wait = 0; this.load = 0; }
  // walk towards (wx, wy, wz) at a speed, on a surface that can say where its skin is
  step(dt, surf, wx, wy, wz, speed, turn = 5) {
    const d = this.d, n = this.n, p = this.p; let l = Math.hypot(wx, wy, wz); this.v += (speed - this.v) * Math.min(1, dt * 6);
    if (l > 1e-4) { const side = (d.y * wz - d.z * wy) * n.x + (d.z * wx - d.x * wz) * n.y + (d.x * wy - d.y * wx) * n.z, k = Math.min(1, turn * dt); this.o.yaw += (clamp(side / l * .5, -.45, .45) - this.o.yaw) * Math.min(1, dt * 5); d.x += (wx / l - d.x) * k; d.y += (wy / l - d.y) * k; d.z += (wz / l - d.z) * k; }
    let k = d.x * n.x + d.y * n.y + d.z * n.z; d.x -= n.x * k; d.y -= n.y * k; d.z -= n.z * k; l = Math.hypot(d.x, d.y, d.z); if (l < 1e-4) { d.x = n.y; d.y = -n.x; d.z = .01; l = Math.hypot(d.x, d.y, d.z); } d.x /= l; d.y /= l; d.z /= l;
    const s = this.v * dt; p.x += d.x * s; p.y += d.y * s; p.z += d.z * s; const m = SN; surf.snap(p, m); k = Math.min(1, dt * 9 + s * 1.5); n.x += (m.x - n.x) * k; n.y += (m.y - n.y) * k; n.z += (m.z - n.z) * k; l = Math.hypot(n.x, n.y, n.z) || 1; n.x /= l; n.y /= l; n.z /= l;
    this.ph += s / (CYCLE * this.size); this.go += (clamp(this.v / this.size * 2.5) - this.go) * Math.min(1, dt * 8);
  }
  rest(dt) { this.v *= Math.exp(-dt * 8); this.go *= Math.exp(-dt * 7); this.o.yaw *= Math.exp(-dt * 2); }
  draw(herd) { const { p, d, n, o } = this; stand(Q, d.x, d.y, d.z, n.x, n.y, n.z); herd.put(this.kind, p.x, p.y, p.z, Q[0], Q[1], Q[2], Q[3], this.size, this.ph, this.go, this.seed, o); }
}
const SN = V(0, 1, 0);

// Who is near whom. Rebuilt every frame; animals only look into their own and neighbouring squares.
export class Near {
  constructor(cell = 1.4) { this.c = cell; this.m = new Map(); }
  fill(list) { this.m.clear(); for (const a of list) { if (a.off) continue; const k = this.key(a.p.x, a.p.z); const b = this.m.get(k); b ? b.push(a) : this.m.set(k, [a]); } return this; }
  key(x, z) { return Math.floor(x / this.c) * 73856093 ^ Math.floor(z / this.c) * 19349663; }
  each(x, z, f) { for (let i = -1; i <= 1; i++) for (let k = -1; k <= 1; k++) { const b = this.m.get(this.key(x + i * this.c, z + k * this.c)); if (b) for (const a of b) f(a); } }
}

// Cut pieces of leaf, carried like sails.
export class Bits {
  constructor(scene, cap = 700) { const mat = leafy({ color: '#ffffff', rough: .42, veins: .8, back: 1.5, gloss: .25, key: 'bit' }); this.sets = [1, 2, 3].map(s => { const m = new T.InstancedMesh(biteGeo(s), mat, cap); m.castShadow = m.receiveShadow = true; m.frustumCulled = false; m.count = 0; m.setColorAt(0, new T.Color(1, 1, 1)); m.instanceMatrix.setUsage(T.DynamicDrawUsage); scene.add(m); return m; }); this.M = new T.Matrix4(); this.X = new T.Vector3(); this.Y = new T.Vector3(); this.Z = new T.Vector3(); this.C = new T.Color(); }
  begin() { for (const s of this.sets) s.count = 0; }
  // held in an ant's jaws; lean tips it over to one side
  held(a, size, lean, t) { const { d, n, p } = a, s = a.size, X = this.X.set(d.x, d.y, d.z), Y = this.Y.set(n.x, n.y, n.z), Z = this.Z.crossVectors(X, Y); lean += .09 * Math.sin(a.ph * 12.6) + .05 * Math.sin(t * 2 + a.seed * 30); const c = Math.cos(lean), q = Math.sin(lean), bx = Y.x * c + Z.x * q - X.x * .22, by = Y.y * c + Z.y * q - X.y * .22, bz = Y.z * c + Z.z * q - X.z * .22; this.X.set(d.x, d.y, d.z).addScaledVector(Y, .18); Y.set(bx, by, bz).normalize(); this.X.addScaledVector(Y, -this.X.dot(Y)).normalize(); Z.crossVectors(this.X, Y); const h = .2 * s, f = .28 * s; this.put(p.x + d.x * f + n.x * h, p.y + d.y * f + n.y * h, p.z + d.z * f + n.z * h, size, a.seed); }
  put(x, y, z, size, seed, X = this.X, Y = this.Y, Z = this.Z) { const set = this.sets[Math.floor(seed * 97) % 3], i = set.count; if (i >= set.instanceMatrix.count) return; this.M.makeBasis(X, Y, Z).scale(SC.setScalar(size)).setPosition(x, y, z); set.setMatrixAt(i, this.M); const t = seed * 7.13 % 1; set.setColorAt(i, this.C.setRGB(mix(.13, .3, t), mix(.36, .52, t), mix(.03, .06, t))); set.count = i + 1; }
  end() { for (const s of this.sets) { s.visible = s.count > 0; if (s.count) { s.instanceMatrix.needsUpdate = true; s.instanceColor.needsUpdate = true; } } }
}
const SC = new T.Vector3();

/* ---------- the name ---------- */
const arc = (cx, cy, rx, ry, a, b, n = 12) => Array.from({ length: n + 1 }, (_, i) => { const t = mix(a, b, i / n); return [cx + rx * Math.cos(t), cy + ry * Math.sin(t)]; }), D = Math.PI / 180;
const GLYPH = {
  P: [.62, [[[0, 0], [0, 1]], [[.12, 1], [.3, 1], ...arc(.32, .75, .3, .25, 90 * D, -90 * D), [.12, .5]]]], R: [.66, [[[0, 0], [0, 1]], [[.12, 1], [.3, 1], ...arc(.32, .75, .3, .25, 90 * D, -90 * D), [.12, .5]], [[.34, .42], [.66, 0]]]],
  A: [.78, [[[0, 0], [.39, 1], [.78, 0]], [[.24, .33], [.54, .33]]]], N: [.7, [[[0, 0], [0, 1], [.7, 0], [.7, 1]]]], V: [.78, [[[0, 1], [.39, 0], [.78, 1]]]],
  B: [.62, [[[0, 0], [0, 1]], [[.12, 1], [.28, 1], ...arc(.3, .77, .27, .23, 90 * D, -90 * D), [.12, .54]], [[.14, .5], [.3, .5], ...arc(.32, .25, .3, .25, 90 * D, -90 * D), [.12, 0]]]], L: [.55, [[[0, 1], [0, 0], [.55, 0]]]], O: [.84, [[...arc(.42, .5, .42, .5, 90 * D, 442 * D, 32)]]], 0: [.7, [[...arc(.35, .5, .35, .5, 90 * D, 442 * D, 32)]]], 4: [.68, [[[.5, 0], [.5, 1], [0, .32], [.68, .32]]]],
  G: [.78, [[...arc(.42, .5, .42, .5, 48 * D, 318 * D, 26), [.78, .42], [.48, .42]]]],
};
export class Name {
  constructor(land, { height = 10.5, cx = 0, cz = 33, lines = ['PRANAV', 'GARG'], stretch = 1.12, gap = .36 } = {}) {
    this.land = land; this.ants = []; this.near = new Near(1.3); this.t = 0; const R = rng(5), H = height; this.box = { w: 0, h: 0 };
    lines.forEach((word, li) => { const wide = [...word].reduce((s, c) => s + GLYPH[c][0] * H, 0) + (word.length - 1) * gap * H; this.box.w = Math.max(this.box.w, wide); let x = cx - wide / 2; const z0 = cz + (li - (lines.length - 1) / 2) * H * 1.42 * stretch + H * stretch / 2;
      [...word].forEach((c, ci) => { for (const st of GLYPH[c][1]) { const loop = this.loop(st.map(([a, b]) => [x + a * H, z0 - b * H * stretch])), n = Math.max(3, Math.round(loop.len / 1.13)); for (let i = 0; i < n; i++) { const a = new Ant('atta', .92 + .22 * R(), R() * 10, 0, 0); a.loop = loop; a.s = i / n * loop.len; a.order = (li + ci / word.length + R() * .35) / (lines.length + .4); a.leaf = R() < .74 ? .85 + .4 * R() : 0; a.lean = (R() < .5 ? -1 : 1) * (.75 + .5 * R()); a.lane = (R() - .5) * 1.4; const side = R() * TAU; a.away = R() < .58 ? { x: cx + 44 * Math.cos(side), z: cz + 8 + 26 * Math.abs(Math.sin(side)) } : null; this.at(a, a.s); a.p.x = P2.x; a.p.z = P2.z; a.d.x = P2.dx; a.d.z = P2.dz; a.mode = 'spell'; land.snap(a.p, a.n); this.ants.push(a); } } x += (GLYPH[c][0] + gap) * H; }); }); this.box.h = H * stretch * (1.42 * (lines.length - 1) + 1);
  }
  loop(line, off = .52) { // out along one side of the stroke and back along the other
    const pts = []; for (let i = 0; i < line.length - 1; i++) { const [a, b] = [line[i], line[i + 1]], l = Math.hypot(b[0] - a[0], b[1] - a[1]), n = Math.max(1, Math.round(l / .5)); for (let k = 0; k < n; k++) pts.push([mix(a[0], b[0], k / n), mix(a[1], b[1], k / n)]); } pts.push(line.at(-1));
    const nor = pts.map((p, i) => { const a = pts[Math.max(0, i - 1)], b = pts[Math.min(pts.length - 1, i + 1)], l = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1; return [-(b[1] - a[1]) / l, (b[0] - a[0]) / l]; }), side = s => pts.map((p, i) => [p[0] + nor[i][0] * off * s, p[1] + nor[i][1] * off * s]), cap = (i, s) => { const [x, y] = pts[i], [nx, ny] = nor[i], tx = ny * s, ty = -nx * s; return [30, 90, 150].map(a => [x + (nx * Math.cos(a * D) * s + tx * Math.sin(a * D)) * off, y + (ny * Math.cos(a * D) * s + ty * Math.sin(a * D)) * off]); };
    const all = [...side(1), ...cap(pts.length - 1, 1), ...side(-1).reverse(), ...cap(0, -1)], out = [0]; for (let i = 0; i < all.length; i++) { const a = all[i], b = all[(i + 1) % all.length]; out.push(out[i] + Math.hypot(b[0] - a[0], b[1] - a[1])); } return { pts: all, cum: out, len: out.at(-1) };
  }
  at(a, s) { const L = a.loop; s = ((s % L.len) + L.len) % L.len; let lo = 0, hi = L.pts.length; while (hi - lo > 1) { const m = lo + hi >> 1; L.cum[m] <= s ? lo = m : hi = m; } const p = L.pts[lo], q = L.pts[(lo + 1) % L.pts.length], l = L.cum[lo + 1] - L.cum[lo] || 1, k = (s - L.cum[lo]) / l; P2.x = mix(p[0], q[0], k); P2.z = mix(p[1], q[1], k); P2.dx = (q[0] - p[0]) / l; P2.dz = (q[1] - p[1]) / l; return P2; }
  // go: 0 the name stands, 1 everyone has left for the nest. finger: something to run from
  update(dt, go, finger) {
    this.t += dt; this.dt = dt; this.near.fill(this.ants); const speed = .62; let out = 0;
    for (const a of this.ants) {
      a.s += speed * dt; const leave = go > .04 + a.order * .72; let wx = 0, wz = 0, v = 0;
      if (a.off) { out++; if (!leave) { a.off = false; a.wait = 0; a.mode = 'spell'; a.p.x = a.away ? a.away.x : Math.random() - .5; a.p.z = a.away ? a.away.z : 1.6; this.land.snap(a.p, a.n); } else continue; }
      if (leave && a.away) { wx = a.away.x - a.p.x; wz = a.away.z - a.p.z; v = 4.4 + a.seed % 2; if (Math.hypot(wx, wz) < 2) { a.off = true; continue; } }
      else if (leave) { if (a.mode !== 'road') { a.mode = 'road'; a.r = Math.max(4, ROAD.near(a.p.x, a.p.z)[0] - 3); } const t = ROAD.at(a.r - 2, P2); wx = t.x + t.dz * a.lane - a.p.x; wz = t.z - t.dx * a.lane - a.p.z; if (Math.hypot(wx, wz) < 3) a.r -= this.dt * 4; v = 3.4 + a.seed % 1.6 + Math.min(4, Math.hypot(wx, wz) * .2); if (a.p.x * a.p.x + a.p.z * a.p.z < 1.6) { a.off = true; continue; } }
      else { a.mode = 'spell'; const t = this.at(a, a.s + .5); wx = t.x - a.p.x; wz = t.z - a.p.z; const l = Math.hypot(wx, wz); v = l < 1.6 ? speed * clamp(l / .5, .3, 2.4) : Math.min(11, 1.4 + l * 1.3); }
      let px = 0, pz = 0; if (v > 1.4) this.near.each(a.p.x, a.p.z, b => { if (b === a) return; const x = a.p.x - b.p.x, z = a.p.z - b.p.z, q = x * x + z * z; if (q < .8 && q > 1e-6) { px += x / q; pz += z / q; } });
      const l = Math.hypot(wx, wz) || 1; wx = wx / l + px * .16; wz = wz / l + pz * .16;
      if (finger) { const x = a.p.x - finger.x, z = a.p.z - finger.z, q = Math.hypot(x, z); if (q < finger.r) { const k = 1 - q / finger.r; wx += x / q * 6 * k; wz += z / q * 6 * k; v = Math.max(v, 3 + 7 * k); a.o.jaw = .6; } } a.o.jaw += (.12 - a.o.jaw) * dt;
      a.step(dt, this.land, wx, 0, wz, v, v > 1.4 ? 9 : 14);
    } this.gone = out / this.ants.length;
  }
  draw(herd, bits) { for (const a of this.ants) { if (a.off) continue; a.draw(herd); if (a.leaf) bits.held(a, a.leaf, a.lean * (a.go > .95 ? .8 : 1), this.t); } }
}
const P2 = { x: 0, z: 0, dx: 0, dz: 0 };

/* ---------- the leafcutters' road ---------- */
export class Trail {
  constructor(land, n = 120) { this.land = land; this.near = new Near(1.5); this.ants = []; this.riders = []; const R = rng(21); this.t = 0; for (let i = 0; i < n; i++) { const big = R() < .05, a = new Ant(big ? 'major' : 'atta', big ? 1.55 : .8 + .45 * R() * R() + .1, R() * 10); a.home = i % 5 < 3; a.leaf = a.home && !big && R() < .86 ? .9 + .55 * R() : 0; a.lean = (R() - .5) * .7; a.lane = .55 + R() * .75; this.set(a, R() * ROAD.len); a.cruise = (a.leaf ? 1.9 : 2.5) + R() * .8; this.ants.push(a); if (a.leaf > 1.15 && R() < .55) this.riders.push({ on: a, seed: R() * 10, at: R() }); } }
  update(dt, finger) {
    this.t += dt; this.near.fill(this.ants);
    for (const a of this.ants) { const way = a.home ? -1 : 1, t = ROAD.at(a.s + way * 1.6, P2); a.s += a.v * dt * way * clamp((a.d.x * t.dx + a.d.z * t.dz) * way); let wx = t.x + t.dz * way * a.lane - a.p.x, wz = t.z - t.dx * way * a.lane - a.p.z, v = a.cruise; const l = Math.hypot(wx, wz); wx /= l; wz /= l; let block = 0, meet = null;
      this.near.each(a.p.x, a.p.z, b => { if (b === a) return; const x = b.p.x - a.p.x, z = b.p.z - a.p.z, q = x * x + z * z; if (q > 2.2 || q < 1e-6) return; const f = (x * a.d.x + z * a.d.z) / Math.sqrt(q); if (f > .5) { const r = Math.sqrt(q), side = x * a.d.z - z * a.d.x > 0 ? 1 : -1; wx -= a.d.z * side * .55 / r; wz += a.d.x * side * .55 / r; if (b.home === a.home && r < 1.25 * (a.size + b.size) * .5) block = Math.max(block, 1 - r / 1.5); else if (r < 1.15 && f > .8) meet = b; } else if (q < .6) { wx -= x / q * .25; wz -= z / q * .25; } });
      if (meet && a.wait <= 0 && !a.met && Math.random() < .5) { a.wait = .35 + Math.random() * .7; a.met = 3; meet.wait = Math.max(meet.wait, a.wait); meet.met = 3; } a.met = Math.max(0, (a.met || 0) - dt); a.wait -= dt; a.o.touch += ((a.wait > 0 ? 1 : 0) - a.o.touch) * Math.min(1, dt * 9); a.o.pitch += ((a.wait > 0 ? .28 : a.leaf ? .22 : 0) - a.o.pitch) * Math.min(1, dt * 6);
      if (finger) { const x = a.p.x - finger.x, z = a.p.z - finger.z, q = Math.hypot(x, z); if (q < finger.r) { const k = 1 - q / finger.r; wx += x / q * 5 * k; wz += z / q * 5 * k; v = 5 + 4 * k; a.wait = 0; } }
      if (a.wait > 0) a.rest(dt); else a.step(dt, this.land, wx, 0, wz, v * (1 - .8 * block), 6);
      if (a.home && a.s < .4) this.turn(a, .5, false); else if (!a.home && a.s > ROAD.len - 1) this.turn(a, ROAD.len - 1.2, true); }
  }
  set(a, s) { a.s = s; const w = a.home ? -1 : 1, t = ROAD.at(s, P2); a.p.x = t.x + t.dz * w * a.lane; a.p.z = t.z - t.dx * w * a.lane; a.d.x = t.dx * w; a.d.z = t.dz * w; this.land.snap(a.p, a.n); }
  turn(a, s, home) { a.home = home; a.leaf = home && a.kind === 'atta' && Math.random() < .88 ? .9 + .55 * Math.random() : 0; this.set(a, s); }
  draw(herd, bits) { for (const a of this.ants) { a.draw(herd); if (a.leaf) bits.held(a, a.leaf, a.lean, this.t); }
    for (const r of this.riders) { const a = r.on; if (!a.leaf) continue; const c = bits.Y, h = a.leaf * .88, w = (Math.sin(this.t * .7 + r.seed * 9) * .22) * a.leaf, y = a.lean + .09 * Math.sin(a.ph * 12.6), up = { x: a.n.x * Math.cos(y) - a.d.x * .22, y: a.n.y * Math.cos(y) - a.d.y * .22, z: a.n.z * Math.cos(y) - a.d.z * .22 }, sx = a.d.y * a.n.z - a.d.z * a.n.y, sy = a.d.z * a.n.x - a.d.x * a.n.z, sz = a.d.x * a.n.y - a.d.y * a.n.x, s = Math.sin(y); up.x += sx * s; up.y += sy * s; up.z += sz * s; const f = .28 * a.size + w; stand(Q, a.d.x, a.d.y, a.d.z, up.x, up.y, up.z); herd.put('atta', a.p.x + a.d.x * f + a.n.x * .2 + up.x * h, a.p.y + a.d.y * f + a.n.y * .2 + up.y * h, a.p.z + a.d.z * f + a.n.z * .2 + up.z * h, Q[0], Q[1], Q[2], Q[3], .34, 0, 0, r.seed, RIDER); } }
}
const RIDER = { jaw: .5 };
