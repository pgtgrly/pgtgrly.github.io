/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// Traffic that squeezes through: loops round the blocks, five kinds of vehicle, horns.
import { vehicles, U, V, at, clamp, mix, rng, T } from './make.js';
import { Many } from '../kit/geo.js';
import { ROAD } from './plan.js';
import { choose } from './spare.js';
import { col } from './life.js';

const E0 = 2.2;
const RC = 2.6;
// a lane round a block, driven with the block on the left. o is how far out from the kerb
class Loop {
  constructor(x0, z0, x1, z1) {
    Object.assign(this, { x0, z0, x1, z1 });
    this.a = x1 - x0 + 2 * E0 - 2 * RC;
    this.b = z1 - z0 + 2 * E0 - 2 * RC;
    this.arc = (RC * Math.PI) / 2;
    this.len = 2 * (this.a + this.b + 2 * this.arc);
    this.cars = [];
    this.stops = [];
  }
  at(s, o, out) {
    s = ((s % this.len) + this.len) % this.len;
    const e = o + 0.9 - E0,
      X0 = this.x0 - E0 + RC,
      X1 = this.x1 + E0 - RC,
      Z0 = this.z0 - E0 + RC,
      Z1 = this.z1 + E0 - RC,
      R = RC + e,
      q = this.arc;
    let k = s;
    const set = (x, z, dx, dz) => {
        out.x = x;
        out.z = z;
        out.dx = dx;
        out.dz = dz;
        return out;
      },
      turn = (cx, cz, a0) => {
        const a = a0 - k / RC;
        return set(cx + Math.cos(a) * R, cz + Math.sin(a) * R, Math.sin(a), -Math.cos(a));
      };
    if (k < this.a) return set(X0 + k, Z1 + R, 1, 0);
    k -= this.a;
    if (k < q) return turn(X1, Z1, Math.PI / 2);
    k -= q;
    if (k < this.b) return set(X1 + R, Z1 - k, 0, -1);
    k -= this.b;
    if (k < q) return turn(X1, Z0, 0);
    k -= q;
    if (k < this.a) return set(X1 - k, Z0 - R, -1, 0);
    k -= this.a;
    if (k < q) return turn(X0, Z0, -Math.PI / 2);
    k -= q;
    if (k < this.b) return set(X0 - R, Z0 + k, 0, 1);
    k -= this.b;
    return turn(X0, Z1, Math.PI);
  }
  near(x, z) {
    const { x0, x1, z0, z1, a, b, arc: q } = this,
      w = ROAD;
    if (x > x0 && x < x1) {
      if (z > z1 && z < z1 + w) return [clamp(x - x0 + E0 - RC, 0, a), z - z1 - 0.9];
      if (z < z0 && z > z0 - w) return [a + 2 * q + b + clamp(x1 + E0 - RC - x, 0, a), z0 - z - 0.9];
    }
    if (z > z0 && z < z1) {
      if (x > x1 && x < x1 + w) return [a + q + clamp(z1 + E0 - RC - z, 0, b), x - x1 - 0.9];
      if (x < x0 && x > x0 - w) return [2 * a + 3 * q + b + clamp(z - z0 + E0 - RC, 0, b), x0 - x - 0.9];
    }
    return null;
  }
}

export function* traffic(town, life) {
  const { L, scene, letters, spots: sp, small } = town,
    r = rng(77),
    g = vehicles(),
    lite = small ? 0.6 : 1,
    out = { x: 0, z: 0, dx: 0, dz: 0 },
    pick = (a) => a[Math.floor(r() * a.length)];
  town.time = town.wind;
  const SKIN = ['#8a5532', '#6d3f22', '#a86b42', '#5a321b', '#c08a5e'].map(col),
    LEGS = ['#23314a', '#3b3530', '#6b5a44', '#1c1d22', '#8a8478', '#44546a'].map(col),
    BRIGHT = [
      '#d8302a',
      '#f0a11e',
      '#2f6fc0',
      '#e4588f',
      '#29936e',
      '#7a4bb0',
      '#f2dd4a',
      '#e9713a',
      '#1f9ab0',
      '#f4efe2',
      '#c2185b',
      '#8bc34a',
    ].map(col),
    HAIR = ['#14110f', '#14110f', '#1d1612', '#8a8680'].map(col),
    TURB = ['#e9713a', '#f4efe2', '#d8302a'].map(col);
  const loops = (town.loops = town.paved
    .filter(([a, b, c, d]) => c > L.x[1][0] && a < L.x[3][1] && d > L.z[1][1] && b < L.z[6][0])
    .map((p) => new Loop(...p)));
  // only the blocks you can get close to have traffic

  /* ---- vehicles ---- */
  const mats = { plain: g.mat({ vary: 0.04 }), car: g.mat({ key: 'c', vary: 0 }) },
    set = (kind, n, m = mats.plain, colours = false) => {
      const q = new Many(kind.shape, m, n, { colours });
      choose(q.mesh, kind);
      scene.add(q.mesh);
      return q;
    },
    KIND = {
      auto: { w: 1.32, l: 2.7, v: 6.6, n: 0.34 },
      scooter: { w: 0.7, l: 1.9, v: 8.4, n: 0.27 },
      car: { w: 1.66, l: 3.9, v: 7.4, n: 0.19 },
      bus: { w: 2.4, l: 8.8, v: 5.8, n: 0.06 },
      cycle: { w: 0.55, l: 1.7, v: 3.4, n: 0.14 },
    };
  const fleet = [],
    CARC = ['#f2f1ec', '#c9ced2', '#a8321f', '#22334d', '#5a6266', '#e8e4d8', '#31566b', '#d8b02c'],
    SCC = ['#c43c2f', '#2f62a5', '#1b1c20', '#e2b52a', '#dfe3e4', '#3a7f66', '#d56a8c'],
    TOP = ['#e8e4d8', '#c43c2f', '#2f62a5', '#e2b52a', '#3a7f66', '#d56a8c', '#3b3f46', '#f07f2e'];
  loops.forEach((lp, li) => {
    const main = lp.x0 > -L.hw - 1 && lp.x1 < L.hw + 1 && lp.z0 > L.A0 - 1 && lp.z1 < L.B1 + 1,
      n = Math.round((lp.len / (main ? 13 : 19)) * lite);
    let s = r() * 9;
    for (let i = 0; i < n; i++) {
      let q = r(),
        k = 'auto';
      for (const [name, d] of Object.entries(KIND)) {
        if (q < d.n) {
          k = name;
          break;
        }
        q -= d.n;
      }
      if (k === 'bus' && lp.cars.filter((c) => c.k === 'bus').length > (main ? 1 : 0)) k = 'auto';
      const d = KIND[k],
        o = clamp(k === 'bus' ? 1.1 : k === 'cycle' ? 0.15 : 0.4 + r() * 2.2, 0, 3 - d.w / 2);
      s += d.l + 2 + r() * ((lp.len / n) * 1.7 - d.l - 1);
      const c = {
        k,
        d,
        s,
        o,
        want: o,
        v: 3,
        max: d.v * (0.85 + r() * 0.3),
        wait: 0,
        tint: col(k === 'car' ? pick(CARC) : pick(SCC)),
        top: col(pick(TOP)),
        two: r() < 0.4,
        hop: 0,
        hv: 0,
        ph: r() * 9,
        id: fleet.length,
        lp,
      };
      lp.cars.push(c);
      fleet.push(c);
    }
  });
  const cnt = (k) => fleet.filter((c) => c.k === k).length + 14,
    M = {
      auto: set(g.auto, cnt('auto')),
      car: set(g.car, cnt('car'), mats.car, true),
      bus: set(g.bus, cnt('bus')),
      scooter: set(g.scooter, cnt('scooter') + 60, mats.car, true),
      rider: set(g.rider, cnt('scooter'), mats.plain, true),
      pillion: set(g.pillion, cnt('scooter'), mats.plain, true),
      cycle: set(g.cycle, cnt('cycle'), mats.plain, true),
    };
  const beamM = new T.ShaderMaterial({
      uniforms: { n: U.uNight },
      transparent: true,
      depthWrite: false,
      blending: T.AdditiveBlending,
      vertexShader:
        'varying vec2 v;void main(){v=uv;gl_Position=projectionMatrix*modelViewMatrix*instanceMatrix*vec4(position,1.);}',
      fragmentShader:
        'varying vec2 v;uniform float n;void main(){float y=v.y,w=.1+y*.4,a=smoothstep(w,0.,abs(v.x-.5))*(1.-y)*(1.-y)*smoothstep(0.,.08,y);gl_FragColor=vec4(vec3(1.,.86,.6)*a*n*.75,1.);}',
    }),
    beamG = at(new T.PlaneGeometry(4.6, 7.5), 0, 0.05, 3.7, -Math.PI / 2);
  {
    const uv = beamG.attributes.uv;
    for (let i = 0; i < uv.count; i++) uv.setY(i, 1 - uv.getY(i));
  }
  const beams = new Many(beamG, beamM, fleet.length, { shadow: false, receive: false });
  scene.add(beams.mesh);
  // scooters parked where they shouldn't be
  const parked = [];
  for (const q of letters)
    for (let i = 0, n = 2 + r() * 4; i < n; i++)
      parked.push([q.ox + 2 + i * 0.95, q.oz + L.H + 0.9, 0.3 + r() * 0.3 + Math.PI, col(pick(SCC))]);
  {
    const [x, z] = town.coffee;
    for (let i = 0; i < 4; i++) parked.push([x + 5 + i, z + 3.4, 2.7 + r() * 0.3, col(pick(SCC))]);
  }
  const cows = (town.cows = []);
  const herd = (x, z, road) => {
    const q = {
      p: V(x, 0.02, z),
      to: null,
      d: V(1, 0, 0.2),
      ph: r() * 9,
      go: 0,
      road,
      t: 0,
      size: 1,
      coat: col(pick(['#d9cdb8', '#b98a5a', '#5d3d28', '#cfc6b8', '#8a5a38'])),
      nod: 0,
      look: 0,
      life: 1e9,
    };
    cows.push(q);
    return q;
  };
  herd(-6, 0.4, true);
  herd(L.hw - 25, L.B1 - 1.2, false);
  herd(-L.hw + 12, L.A1 - 1, false);
  herd(sp.temple[0] + 2, L.z[5][1] - 1.1, false);
  herd(W1(L) - 15, L.A1 + 2.2, true);
  function W1(l) {
    return l.x[1][1];
  }
  const crossers = town.zebras.map(([x, z, along], i) => ({
    x,
    z,
    along,
    t: i * 4.3,
    n: 3 + Math.floor(r() * 3),
    on: false,
    who: Array.from({ length: 6 }, () => look()),
  }));
  /* one step of the road: keep your distance, and if there is a gap beside the one in front, take it */
  const drive = (dt) => {
    for (const lp of loops) {
      const A = lp.cars;
      if (!A.length) continue;
      const seen = town.sees(
        (lp.x0 + lp.x1) / 2,
        (lp.z0 + lp.z1) / 2,
        Math.max(lp.x1 - lp.x0, lp.z1 - lp.z0) / 2 + 8,
      );
      if (!seen && (lp.lag = (lp.lag || 0) + dt) < 0.2) continue;
      const h = seen ? dt : lp.lag;
      lp.lag = 0;
      const block = [];
      for (const c of cows) {
        const q = lp.near(c.p.x, c.p.z);
        if (q && q[1] < 4.2)
          block.push({ s: q[0], o: clamp(q[1], -0.4, 3.6), w: 1.5 * c.size, l: 2.4 * c.size, v: 0 });
      }
      for (const z of crossers)
        if (z.on) {
          const q = lp.near(z.x, z.z);
          if (q) block.push({ s: q[0], o: 1.4, w: 5, l: 2.8, v: 0 });
        }
      A.sort((a, b) => a.s - b.s);
      const n = A.length;
      const ahead = (c, o) => {
          let gap = 60,
            v = 9;
          const i = A.indexOf(c);
          for (let k = 1; k < Math.min(n, 9); k++) {
            const q = A[(i + k) % n],
              ds = ((((q.s - c.s) % lp.len) + lp.len) % lp.len) - (q.d.l + c.d.l) / 2;
            if (ds > 26) break;
            if (Math.abs(q.o - o) < (q.d.w + c.d.w) / 2 + 0.12 && ds < gap && ds > -c.d.l) {
              gap = ds;
              v = q.v;
            }
          }
          for (const q of block) {
            const ds = ((((q.s - c.s) % lp.len) + lp.len) % lp.len) - (q.l + c.d.l) / 2;
            if (ds < 26 && ds > -0.6 && Math.abs(q.o - o) < (q.w + c.d.w) / 2 + 0.15 && ds < gap) {
              gap = ds;
              v = 0;
            }
          }
          return [gap, v];
        },
        beside = (c, o) => {
          for (const q of A) {
            if (q === c) continue;
            let ds = Math.abs(q.s - c.s);
            ds = Math.min(ds, lp.len - ds);
            if (ds < (q.d.l + c.d.l) / 2 + 0.3 && Math.abs(q.o - o) < (q.d.w + c.d.w) / 2 + 0.1) return false;
          }
          return true;
        };
      for (const c of A) {
        let [gap, v] = ahead(c, c.o);
        if (gap < 11 && v < c.max * 0.7) {
          let best = gap + 1.5,
            bo = c.want;
          for (const d of c.k === 'bus' ? [0.5, -0.5] : [0.55, -0.55, 1.1, -1.1, 1.7]) {
            const o = clamp(c.o + d, 0, 3.55 - c.d.w / 2 + (c.k === 'auto' || c.k === 'scooter' ? 0.35 : 0));
            if (!beside(c, o)) continue;
            const [g2] = ahead(c, o);
            if (g2 > best) {
              best = g2;
              bo = o;
            }
          }
          c.want = bo;
          if (gap < 3 && c.v < 1 && Math.random() < h * 0.25) town.honk?.(c);
        } else if (Math.random() < h * 0.15)
          c.want = c.k === 'bus' ? 1.1 : c.k === 'cycle' ? 0.2 : mix(c.want, 1.2, 0.4);
        if (c.k === 'bus' && lp.stops.length)
          for (const s of lp.stops) {
            const ds = (((s - c.s) % lp.len) + lp.len) % lp.len;
            if (ds < 12 && ds > 0.3 && c.done !== s) {
              gap = Math.min(gap, ds + 0.6);
              v = 0;
              c.want = 0.7;
              if (ds < 1.6 && c.v < 0.4) {
                c.wait += h;
                if (c.wait > 4.5) {
                  c.wait = 0;
                  c.done = s;
                }
              }
            }
            if (ds > 20) c.done = c.done === s && ds < lp.len - 9 ? null : c.done;
          }
        const des = 1.1 + Math.max(0, c.v * 0.9 + (c.v * (c.v - v)) / 4.4),
          acc = 2.2 * (1 - Math.pow(c.v / c.max, 4) - Math.pow(des / Math.max(gap, 0.15), 2));
        c.v = clamp(c.v + clamp(acc, -7, 2.4) * h, 0, 12);
        if (town.back) c.s -= 5 * h;
        else c.s += c.v * h;
        c.s = (c.s + lp.len) % lp.len;
        const move = clamp(c.want - c.o, -1, 1) * Math.min(1, c.v * 0.35) * h * 1.6;
        if (beside(c, c.o + Math.sign(move) * 0.1) || Math.abs(move) < 1e-4) c.o += move;
        c.lean = mix(c.lean || 0, (move / h) * 0.12, 0.2);
        if (c.hop || c.hv) {
          c.hv -= 20 * h;
          c.hop += c.hv * h;
          if (c.hop < 0) {
            c.hop = 0;
            c.hv = Math.abs(c.hv) > 2.5 ? -c.hv * 0.35 : 0;
          }
        }
      }
    }
  };
  const up = (x, z, k) =>
      town.float > 0.001
        ? town.float * (3.4 + 2.6 * Math.sin(k * 7.3)) + town.float * 0.5 * Math.sin(town.t * 1.3 + k)
        : 0,
    spin = (k) => (town.float > 0.001 ? town.float * Math.sin(town.t * 0.7 + k * 3) * 0.5 : 0);
  town.every((dt, t) => {
    drive(Math.min(dt, 0.05));
    for (const m of Object.values(M)) m.clear();
    beams.clear();
    const night = town.night > 0.3;
    for (const c of fleet) {
      c.lp.at(c.s, c.o, out);
      const { x, z, dx, dz } = out;
      c.x = x;
      c.z = z;
      if (!town.sees(x, z, 6)) continue;
      const lift = up(x, z, c.id),
        y = c.hop + lift,
        yaw = Math.atan2(dx, dz) + spin(c.id) * 1.6 - (c.lean || 0),
        rx = spin(c.id + 2),
        jig = c.v < 0.3 && c.k !== 'cycle' ? Math.sin(t * 40 + c.id) * 0.006 : 0,
        m = M[c.k],
        i = m.put(
          x,
          y + jig,
          z,
          rx,
          yaw,
          (c.lean || 0) * (c.k === 'scooter' || c.k === 'cycle' ? 1.6 : -0.4) + spin(c.id + 5) * 0.8,
        );
      if (c.k === 'car' || c.k === 'scooter') m.tint(i, c.tint);
      if (c.k === 'cycle') m.tint(i, c.top);
      if (c.k === 'scooter') {
        const a = M.rider.put(x, y, z, rx, yaw, (c.lean || 0) * 1.6);
        M.rider.tint(a, c.top);
        if (c.two) {
          const b = M.pillion.put(x, y, z, rx, yaw, (c.lean || 0) * 1.6);
          M.pillion.tint(b, c.tint);
        }
      }
      if (night && c.k !== 'cycle' && lift < 1)
        beams.put(x + dx * c.d.l * 0.42, y, z + dz * c.d.l * 0.42, 0, yaw, 0);
    }
    for (const [x, z, a, c] of parked)
      if (town.sees(x, z, 2)) M.scooter.tint(M.scooter.put(x, 0.17, z, 0, a, 0.16), c);
    for (const m of Object.values(M)) m.done();
    beams.done();
  });
  town.jolt = (x, z, reach, v = 6) => {
    for (const c of fleet) {
      const d = Math.hypot(c.x - x, c.z - z);
      if (d < reach) {
        c.hop = Math.max(0.01, c.hop);
        c.hv = v * (1 - d / reach) + 1;
        c.v *= 0.3;
      }
    }
  };
  yield;
  function look() {
    const q = r(),
      sari = q < 0.34;
    return {
      skin: pick(SKIN),
      top: pick(BRIGHT),
      legs: sari ? pick(BRIGHT) : pick(LEGS),
      hair: pick(HAIR),
      dress: sari ? 'sari' : q > 0.93 ? 'dhoti' : 'trousers',
      size: 0.92 + r() * 0.13,
      turban: q > 0.95 ? pick(TURB) : null,
    };
  }
  Object.assign(life, {
    L,
    scene,
    letters,
    sp,
    small,
    r,
    lite,
    out,
    pick,
    SKIN,
    LEGS,
    BRIGHT,
    HAIR,
    loops,
    fleet,
    cows,
    herd,
    crossers,
    up,
    look,
  });
}
