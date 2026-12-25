// Everything that moves: traffic that squeezes through, people with somewhere to be, cows with nowhere to be.
import {
  lampLit,
  vehicles,
  U,
  V,
  at,
  ball,
  can,
  box,
  paint,
  join,
  geo,
  clamp,
  mix,
  rng,
  TAU,
  T,
} from './make.js';
import { Many, painted } from '../kit/geo.js';
import { Limbs, person, beast, Birds, Flock } from '../kit/life.js';
import { Sparks } from '../kit/nature.js';
import { smooth } from '../kit/shape.js';
import { ROAD, F } from './plan.js';

const col = (c) => new T.Color(c),
  E0 = 2.2,
  RC = 2.6;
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

export function* streets(town) {
  const { L, scene, letters, spots: sp, small, H } = town,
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
    .map((p) => new Loop(...p))); // only the blocks you can get close to have traffic

  /* ---- vehicles ---- */
  const mats = { plain: g.mat({ vary: 0.04 }), car: g.mat({ key: 'c', vary: 0 }) },
    set = (geo_, n, m = mats.plain, colours = false) => {
      const q = new Many(geo_, m, n, { colours });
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

  /* ---- people ---- */
  const mob = (town.mob = new Limbs(town, small ? 4200 : 7600, { rough: 0.8, sheen: 0.2, a: 7, b: 2 }));
  lampLit(mob.mesh.material, 'mob');
  scene.add(mob.mesh);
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
  town.look1 = look;
  town.pal = { SKIN, LEGS, BRIGHT, HAIR };
  const brolly = new Many(
    (() => {
      const n = 8,
        P = [],
        I = [],
        U_ = [];
      for (let j = 0; j <= 4; j++) {
        const f = j / 4,
          y = 0.34 * (1 - f * f);
        for (let i = 0; i <= n; i++) {
          const a = (i / n) * TAU,
            k = 1 - 0.07 * f;
          P.push(Math.cos(a) * f * 0.72 * k, y, Math.sin(a) * f * 0.72 * k);
          U_.push(i / n, f);
        }
      }
      for (let j = 0; j < 4; j++)
        for (let i = 0; i < n; i++) {
          const a = j * (n + 1) + i,
            b = a + n + 1;
          I.push(a, a + 1, b, a + 1, b + 1, b);
        }
      const u = paint(geo(P, null, I, U_), '#ffffff', 0.5),
        s = paint(at(can(0.012, 0.012, 0.8, 5), 0, -0.05, 0), '#333', 0.5);
      return join([u, s]);
    })(),
    lampLit(painted({ side: T.DoubleSide, key: 'br' }), 'br'),
    small ? 90 : 160,
    { colours: true },
  );
  scene.add(brolly.mesh);
  const shade = (x, y, z, c, k = town.wet) => {
    if (k > 0.25) brolly.tint(brolly.put(x, y, z, 0, x * 3, 0.12, clamp((k - 0.25) * 3)), c);
  };
  const walkers = [];
  for (const lp of loops) {
    const n = Math.round((lp.len / 15) * lite);
    for (let i = 0; i < n; i++)
      walkers.push({
        ...look(),
        lp,
        s: r() * lp.len,
        o: -1.5 - r() * 1.1,
        way: r() < 0.5 ? 1 : -1,
        v: 0.9 + r() * 0.7,
        ph: r() * 9,
        halt: 0,
        k: r() * 99,
        umb: pick(BRIGHT),
      });
  }
  // families crossing, and the traffic has to wait
  const cross = (dt) => {
    for (const z of crossers) {
      z.t += dt;
      const T0 = 17,
        c = z.t % T0,
        go = c < 7.5;
      z.on = c > 0.6 && c < 6.6;
      if (!go || !town.sees(z.x, z.z, 6)) continue;
      for (let i = 0; i < z.n; i++) {
        const w = z.who[i],
          k = clamp((c - i * 0.25) / 6.4),
          a = mix(-ROAD / 2 - 1.2, ROAD / 2 + 1.2, k),
          way = Math.floor(z.t / T0) % 2 ? 1 : -1,
          b = (i - z.n / 2) * 0.55,
          x = z.along ? z.x + b : z.x + a * way,
          q = z.along ? z.z + a * way : z.z + b,
          on = k > 0 && k < 1;
        person(mob, V1.set(x, 0.03 + up(x, q, i), q), z.along ? 0 : way, z.along ? way : 0, {
          ...w,
          size: i === 2 ? 0.62 : w.size,
          ph: town.t * 1.15 + i * 0.3,
          go: on ? 1 : 0,
          look: Math.sin(town.t + i) * 0.8,
        });
        shade(x + 0.1, 1.95 + up(x, q, i), q, w.top);
      }
    }
  };
  const V1 = V(),
    V2 = V(),
    V3 = V();
  // people who are busy with something. y is the floor they stand on; roof ties them to a roof that may lift
  const busy = (town.busy = []);
  const put = (x, y, z, dx, dz, o = {}) => {
    const b = { ...look(), x, y, z, dx, dz, k: r() * 99, ...o };
    busy.push(b);
    return b;
  };
  {
    const [x, z] = town.coffee,
      c = put(x + 1.2, 0.17, z + 0.3, 0, 1, {
        top: col('#f4efe2'),
        dress: 'trousers',
        turban: null,
        act: 'coffee',
      });
    put(x - 1.2, 0.17, z + 0.2, 0, 1, { act: 'wait' });
    for (const [a, b] of town.stools) put(a, 0.02, b, r() - 0.5, -1, { act: 'sip', sit: 1 });
    for (let i = 0; i < 5; i++)
      put(x - 2.2 + i * 1.15, 0.17, z + 2.4 + (i % 2) * 0.5, (r() - 0.5) * 0.6, -1, { act: 'chat' });
    town.brewer = c;
  }
  for (const [x, z] of town.desks)
    for (const s of [-1, 1]) put(x + s * 1.05, 0.17, z, -s, 0.1, { act: 'type', sit: 1 });
  for (let i = 0; i < 7; i++)
    put(town.stopAt[0] - 2.4 + i * 0.85, 0.28, town.stopAt[1] - 0.7 + (i % 3) * 0.3, 0.2, 1, { act: 'wait' });
  for (const [x, z] of town.bookTables)
    for (const s of [-0.7, 0.6]) put(x + s, 0.17, z + 0.95, 0, -1, { act: r() < 0.5 ? 'read' : 'browse' });
  {
    const s = sp.cinema,
      cx = (s[0] + s[2]) / 2;
    for (let i = 0; i < 12; i++)
      put(cx + 3.2 + (i > 5 ? 0.9 : 0) + Math.sin(i) * 0.2, 0.17, s[3] + 1.9 + (i % 6) * 0.62, 0, -1, {
        act: 'wait',
      });
    for (let i = 0; i < 5; i++) put(cx - 9 + i * 1.6, 0.17, s[3] + 4.4 + r(), r() - 0.5, 1, { act: 'chat' });
  }
  {
    const [x, z] = town.temple;
    for (let i = 0; i < 6; i++)
      put(x - 4.5 + i * 1.7, 0.17, z + 1 + r() * 0.7, r() - 0.5, r() < 0.5 ? 1 : -1, {
        act: i % 2 ? 'chat' : 'pray',
        dress: i % 3 ? 'sari' : 'dhoti',
        legs: pick(BRIGHT),
      });
    const [a, b, y, mz] = town.platform;
    for (let i = 0; i < 18; i++)
      put(mix(a + 2, b - 2, r()), y, mz + (i % 2 ? 4.2 : -4.1) + r() * 0.5, 0, i % 2 ? -1 : 1, {
        act: 'wait',
      });
    const [px, pz] = town.tank2;
    put(px - 1, 0.4, pz + 7, 0, -1, { act: 'pray' });
  }
  {
    const R = 0.17 + 2 * F + 0.1,
      up = (n, u, v, o) => {
        const q = letters[n];
        put(q.ox + u * L.W, R, q.oz + v * L.H, 0, 1, { roof: q.id, ...o });
      },
      t = L.t / L.W / 2;
    up(3, 0.5, 0.52, { act: 'kite', dx: 0.5, dz: 1, size: 0.7 });
    up(1, 0.55, 0.1, { act: 'kite', dx: -1, dz: 0.5, size: 0.72 });
    up(8, 0.5, 0.1, { act: 'kite', dx: 1, dz: 0.4, size: 0.7 });
    up(0, t * 1.5, 0.7, { act: 'hang', dress: 'sari', legs: pick(BRIGHT), dz: -1 });
    up(7, 0.5, 0.68, { act: 'hang', dress: 'sari', legs: pick(BRIGHT) });
    up(9, 0.7, 0.5, { act: 'yoga' });
    up(4, 0.3, 0.7, { act: 'chat', dx: 1, dz: 0 });
    up(4, 0.37, 0.7, { act: 'chat', dx: -1, dz: 0 });
    up(6, 0.3, 0.93, { act: 'dance' });
    up(6, 0.42, 0.95, { act: 'dance' });
    up(6, 0.54, 0.93, { act: 'dance' });
  }
  for (const i of [0, 2, 4, 6, 8]) {
    const q = letters[i];
    put(q.x + 0.9, 0.17, q.oz + L.H + 1.9, -1, -0.3, {
      act: 'draw',
      dress: 'sari',
      legs: pick(BRIGHT),
      sit: 0.8,
    });
  }
  {
    const y = town.studioRoof,
      [a, b] = sp.studio;
    put(a + 3, y, b + 3.4, 0, -1, { act: 'weld' });
    put(a + 5.6, y, b + 3.4, 0.2, -1, { act: 'hammer' });
  }
  for (const [x, z] of town.carts) {
    put(x, 0.17, z - 1.1, 0, 1, { act: 'browse' });
    for (let i = 0; i < 4; i++)
      put(x - 1.4 + i * 0.9, 0.17, z + 1.7 + (i % 2) * 0.4, 0.2, -1, { act: i % 2 ? 'chat' : 'sip' });
  }
  const ink1 = col('#5a2d14'),
    steel = col('#dfe3e6'),
    page = col('#f4efe2'),
    ballC = col('#e8f04a'),
    cloth1 = col('#ffffff');
  const act = (b, t) => {
    const lift = b.roof ? town.lifts[b.roof * 4] : 0,
      wob = town.party * Math.abs(Math.sin(t * 5.2 + b.k)) * 0.4,
      y = b.y + lift + up(b.x, b.z, b.k) * (b.roof ? 0.4 : 1) + wob,
      l = Math.hypot(b.dx, b.dz),
      fx = b.dx / l,
      fz = b.dz / l,
      W = (s, h, f, o) => o.set(b.x - fz * s + fx * f, y + h, b.z + fx * s + fz * f),
      k = Math.sin(t * 1.3 + b.k),
      o = {
        skin: b.skin,
        top: b.top,
        legs: b.legs,
        hair: b.hair,
        dress: b.dress,
        size: b.size,
        turban: b.turban,
        sit: b.sit || 0,
        look: Math.sin(t * 0.4 + b.k) * 0.7,
        arms: null,
        ph: 0,
        go: 0,
      };
    const P = V1.set(b.x, y, b.z),
      a = b.act;
    if (a === 'sleep') {
      const h = 0.5 + 0.02 * Math.sin(t * 1.4 + b.k);
      mob.add(W(0, h, 0.75, VA), W(0, h + 0.02, 0.82, VB), 0.1, 0.1, b.skin);
      mob.add(W(0, h + 0.05, 0.86, VA), W(0, h + 0.05, 0.9, VB), 0.105, 0.1, b.hair);
      mob.add(W(0, h, 0.45, VA), W(0, h, -0.1, VB), 0.2, 0.19, b.top);
      mob.add(W(-0.08, h - 0.04, -0.1, VA), W(-0.1, h - 0.1, -0.85, VB), 0.13, 0.08, b.top);
      mob.add(W(0.08, h - 0.04, -0.1, VA), W(0.1, h - 0.1, -0.85, VB), 0.13, 0.08, b.top);
      return;
    }
    if (town.party > 0.3 || a === 'dance') {
      const s = Math.sin(t * 5.2 + b.k);
      o.arms = [W(-0.45, 1.2 + 0.5 * s, 0.15, V2), W(0.45, 1.2 - 0.5 * s, 0.15, V3)];
      o.go = 0.35;
      o.ph = t * 1.2 + b.k;
      if (a !== 'dance') o.sit = 0;
    } else if (a === 'coffee') {
      const h = 0.5 + 0.5 * Math.sin(t * 1.5),
        hi = 1.25 + h * 0.55;
      o.arms = [W(-0.16, hi, 0.42, V2), W(0.12, 1.12, 0.44, V3)];
      const p = W(-0.1, hi - 0.02, 0.47, VA),
        q = W(0.08, 1.16, 0.47, VB);
      if (h > 0.25) mob.add(p, q, 0.012, 0.018, ink1, 0.7);
      W(-0.14, hi, 0.47, VC);
      VC2.copy(VC).y += 0.09;
      mob.add(VC, VC2, 0.045, 0.05, steel, 0.9);
      W(0.1, 1.1, 0.47, VC);
      VC2.copy(VC).y += 0.09;
      mob.add(VC, VC2, 0.05, 0.055, steel, 0.9);
    } else if (a === 'sip') {
      const h = smooth(0.2, 0.8, Math.sin(t * 0.5 + b.k) * 0.5 + 0.5),
        q = W(0.1, 1.02 - 0.1 + h * 0.22, 0.34 - h * 0.14, V3);
      o.arms = [W(-0.14, 0.72, 0.36, V2), q];
      VC.copy(q).y += 0.06;
      mob.add(q, VC, 0.04, 0.045, steel, 0.9);
    } else if (a === 'type') {
      o.arms = [
        W(-0.12, 0.92 + 0.012 * Math.sin(t * 17 + b.k), 0.44, V2),
        W(0.12, 0.92 + 0.012 * Math.sin(t * 19 + b.k), 0.44, V3),
      ];
      mob.add(W(-0.13, 0.97, 0.52, VC), W(0.13, 0.97, 0.52, VC2), 0.015, 0.015, steel, 0.8);
      mob.add(
        W(-0.13, 1.12, 0.62, VC),
        W(0.13, 1.12, 0.62, VC2),
        0.09,
        0.09,
        night1,
        U.uNight.value > 0.3 ? 1.6 : 0.5,
      );
    } else if (a === 'read') {
      o.arms = [W(-0.13, 1.12, 0.34, V2), W(0.13, 1.12, 0.34, V3)];
      o.tilt = 0.8;
      o.look = 0;
      mob.add(W(-0.1, 1.14, 0.4, VC), W(0.1, 1.14, 0.4, VC2), 0.075, 0.075, page);
    } else if (a === 'browse') {
      o.lean = 0.5;
      o.look = 0;
      o.arms = [W(-0.2, 0.98, 0.45, V2), W(0.2 + 0.1 * k, 0.98, 0.5, V3)];
    } else if (a === 'chat') {
      o.arms = [W(-0.3, 1 + 0.15 * k, 0.2, V2), W(0.32, 1.1 + 0.25 * Math.sin(t * 2.2 + b.k), 0.25, V3)];
    } else if (a === 'pray') {
      o.arms = [W(-0.03, 1.28, 0.26, V2), W(0.03, 1.28, 0.26, V3)];
      o.look = 0;
      o.lean = 0.15 + 0.1 * k;
    } else if (a === 'hang') {
      o.arms = [W(-0.25, 1.62, 0.25, V2), W(0.25, 1.62 + 0.05 * k, 0.25, V3)];
    } else if (a === 'draw') {
      o.lean = 1.1;
      o.arms = [
        W(-0.2, 0.5, 0.5, V2),
        W(0.15 + 0.15 * Math.sin(t * 2 + b.k), 0.1, 0.72 + 0.1 * Math.cos(t * 2.3), V3),
      ];
    } else if (a === 'yoga') {
      const h = smooth(-0.3, 0.3, Math.sin(t * 0.35));
      o.arms = [W(-0.1 - 0.5 * (1 - h), 1.3 + 0.7 * h, 0, V2), W(0.1 + 0.5 * (1 - h), 1.3 + 0.7 * h, 0, V3)];
    } else if (a === 'run') {
      o.go = 1;
      o.ph = t * 1.5 + b.k;
      o.lean = 0.15;
      o.look = 0;
    } else if (a === 'swim') {
      o.arms = [W(-0.6, 0.9 + 0.1 * k, 0.2, V2), W(0.6, 0.9 - 0.1 * k, 0.2, V3)];
    } else if (a === 'paddle') {
      const h = Math.sin(t * 5 + b.k);
      o.arms = [W(-0.25, 0.95, 0.25, V2), W(0.35 + 0.25 * h, 1.05 + 0.15 * h, 0.4, V3)];
      o.lean = 0.25;
    } else if (a === 'weld' || a === 'hammer') {
      const h = a === 'hammer' ? Math.abs(Math.sin(t * 3.2)) * 0.4 : 0.02 * Math.sin(t * 20);
      o.lean = 0.3;
      o.arms = [W(-0.15, 1.0, 0.42, V2), W(0.15, 1.02 + h, 0.42, V3)];
      if (a === 'weld' && Math.sin(t * 0.9) > -0.2 && Math.random() < 0.6) {
        const p = W(0, 1.0, 0.5, VC);
        for (let i = 0; i < 2; i++)
          sparks.add(
            p.x,
            p.y,
            p.z,
            (Math.random() - 0.5) * 3,
            1 + Math.random() * 2.5,
            (Math.random() - 0.5) * 3,
            0.3 + Math.random() * 0.3,
            0.035,
            6,
            3.4,
            1.2,
          );
      }
    } else if (a === 'kite') {
      const i = busyKite(b, t, y);
      o.look = 0;
      o.tilt = 1;
      const h = 0.1 * Math.sin(t * 3 + b.k);
      o.arms = [W(-0.12, 1.2 + h, 0.3, V2), W(0.12, 1.35 - h, 0.32, V3)];
    }
    person(mob, P, b.dx, b.dz, o);
    if (!b.room)
      shade(
        b.x + 0.1,
        y + 1.95 - (b.sit ? 0.4 : 0),
        b.z,
        b.top,
        a === 'coffee' || a === 'weld' || a === 'hammer' || (b.y > 9 && !b.roof) ? 0 : town.wet,
      );
  };
  const VA = V(),
    VB = V(),
    VC = V(),
    VC2 = V(),
    night1 = col('#8fd0ff');
  // paper kites
  const kites = [],
    kg = (() => {
      const P = [0, 0.62, 0, 0.5, 0, 0.06, 0, -0.62, 0, -0.5, 0, 0.06];
      return geo(P, null, [0, 3, 1, 3, 2, 1], [0.5, 1, 1, 0.5, 0.5, 0, 0, 0.5]);
    })(),
    kiteM = new Many(
      kg,
      lampLit(new T.MeshPhysicalMaterial({ side: T.DoubleSide, roughness: 0.6 }), 'kite'),
      6,
      { colours: true },
    );
  scene.add(kiteM.mesh);
  kiteM.mesh.material.emissive = col('#000');
  const string = col('#efe9dc');
  let kn = 0;
  const busyKite = (b, t, y) => {
    const i = kn++,
      x = b.x + 9 * Math.sin(t * 0.21 + b.k) + 4,
      z = b.z - 5 + 4 * Math.cos(t * 0.27 + b.k),
      h = y + 13 + 3 * Math.sin(t * 0.5 + b.k * 2);
    kiteM.tint(
      kiteM.put(
        x,
        h,
        z,
        0.5 + 0.2 * Math.sin(t * 2 + i),
        0.4 * Math.sin(t * 0.9 + i),
        0.5 * Math.sin(t * 1.3 + i),
        1.5,
      ),
      b.top,
    );
    let p = VA.set(b.x + b.dx * 0.2, y + 1.3, b.z + b.dz * 0.2);
    for (let j = 1; j <= 7; j++) {
      const f = j / 7;
      VB.set(mix(b.x, x, f), mix(y + 1.3, h, f) - Math.sin(f * Math.PI) * 1.4, mix(b.z, z, f));
      mob.add(p, VB, 0.012, 0.012, string);
      p = VA.copy(VB);
    }
    for (let j = 0; j < 5; j++) {
      VA.set(x + Math.sin(t * 4 + j) * 0.12 * j, h - 0.7 - j * 0.3, z + 0.1 * j);
      VB.set(x + Math.sin(t * 4 + j + 1) * 0.12 * (j + 1), h - 1 - j * 0.3, z + 0.1 * j + 0.1);
      mob.add(VA, VB, 0.03, 0.03, b.top);
    }
    return i;
  };
  const sparks = (town.sparks = new Sparks(town, 500, { stretch: 0.03 }));
  scene.add(sparksMesh(sparks));
  function sparksMesh(s) {
    return s.mesh || s.m || s;
  }
  yield;

  /* ---- cows ---- */
  const DUSK = col('#3a2a20'),
    moo = (dt, t) => {
      for (let i = cows.length - 1; i >= 0; i--) {
        const c = cows[i];
        c.t += dt;
        if (c.to) {
          const dx = c.to.x - c.p.x,
            dz = c.to.z - c.p.z,
            l = Math.hypot(dx, dz);
          if (l < 0.15) {
            c.to = null;
            c.go = 0;
            if (c.leave) {
              cows.splice(i, 1);
              continue;
            }
          } else {
            c.d.lerp(VA.set(dx / l, 0, dz / l), Math.min(1, dt * 2.5));
            c.d.normalize();
            const v = (c.fast || 1.3) * c.size;
            c.p.addScaledVector(c.d, Math.min(l, v * dt));
            c.go = Math.min(1, c.go + dt * 3);
            c.ph += (v / c.size / 1.35) * dt;
          }
        } else c.go = Math.max(0, c.go - dt * 3);
        c.size += ((c.big || 1) - c.size) * Math.min(1, dt * 1.6);
        if (!town.sees(c.p.x, c.p.z, 5 * c.size)) continue;
        const k = Math.sin(t * 0.5 + c.ph);
        c.nod = mix(c.nod, c.go > 0.3 ? 0.1 : k > 0.3 ? 0.85 : 0, 0.04);
        VA.copy(c.p);
        VA.y += up(c.p.x, c.p.z, i + 3) + town.party * Math.abs(Math.sin(t * 5.2 + i)) * 0.5;
        beast(mob, 'cow', VA, c.d.x, c.d.z, {
          size: c.size,
          ph: c.ph,
          go: c.go,
          coat: c.coat,
          dark: DUSK,
          face: c.coat,
          nod: c.nod,
          look: Math.sin(t * 0.6 + i * 2) * 0.5,
          wag: 0.5 + 0.5 * Math.sin(t * 1.7 + i),
        });
      }
    };
  town.dropCow = (x, z) => {
    const mine = cows.filter((c) => c.mine);
    if (mine.length > 3) {
      const o = mine[0];
      o.mine = false;
      o.leave = true;
      o.to = V(o.p.x + 3, 0.02, o.p.z > (L.A1 + L.B0) / 2 ? o.p.z + 7 : o.p.z - 7);
    }
    let e = loops
      .map((l) => l.near(x, z))
      .filter(Boolean)
      .sort((a, b) => a[1] - b[1])[0];
    const c = herd(x, z, true);
    c.mine = true;
    const side = Math.sign(z - (L.A1 + L.B0) / 2) || 1;
    c.p.set(x - 3.4, 0.02, z + 3.2 * side);
    c.to = V(x, 0.02, z);
    return c;
  };

  /* ---- cricket ---- */
  const pt = town.pitch2,
    team = Array.from({ length: 9 }, (_, i) => ({
      skin: pick(SKIN),
      hair: pick(HAIR),
      top: i < 2 ? BRIGHT[6] : pick(BRIGHT),
      legs: pick(LEGS),
      size: 0.8 + r() * 0.2,
      home: V(),
      p: V(),
      d: V(0, 0, 1),
      ph: r() * 9,
      k: r() * 9,
    })),
    balls = { p: V(pt.x + pt.l, 1, pt.z), v: V(), live: 0 },
    spots = [
      [-0.98, 0],
      [0.96, 0.02],
      [-0.75, 0.8],
      [0.1, 0.85],
      [0.72, 0.72],
      [0.55, -0.85],
      [-0.3, -0.85],
      [1.24, 0.1],
      [-1.2, 0.7],
    ];
  spots.forEach(([a, b], i) => {
    const x = i < 2 ? pt.x + a * pt.l : pt.cx + clamp(a, -1, 1) * pt.rx * 0.82,
      z = i < 2 ? pt.z + b : pt.cz + b * pt.rz * 0.72;
    team[i].home.set(x, 0.19, z);
    team[i].p.copy(team[i].home);
  });
  const bowler = {
      ...team[0],
      ...look(),
      top: BRIGHT[2],
      legs: LEGS[0],
      size: 0.95,
      p: V(),
      d: V(1, 0, 0),
      ph: 0,
    },
    bat = col('#e3c188');
  team[0].home.set(pt.x - pt.l - 0.2, 0.19, pt.z + 1);
  team[7].home.set(Math.min(pt.x + pt.l + 1.8, pt.cx + pt.rx - 0.3), 0.19, pt.z);
  let ct = 0,
    six = false,
    runs = 0,
    shot = null;
  const trail = [];
  town.six = () => {
    six = true;
    ct = Math.max(ct % 9, 0) > 1.4 && ct % 9 < 8 ? 0 : ct;
  };
  const game = (dt, t) => {
    ct += dt;
    const c = ct % 9;
    if (!town.sees(pt.cx, pt.cz, 28)) return;
    const wk = pt.x + pt.l,
      bw = pt.x - pt.l;
    if (c < 1.55) shot = null;
    const run = clamp(c / 1.5),
      bx = mix(bw - 5.5, bw + 0.2, run);
    bowler.p.set(
      c < 7.2 ? bx + clamp(c - 1.5, 0, 1) * 1.2 : mix(bw + 1.4, bw - 5.5, (c - 7.2) / 1.8),
      0.19,
      pt.z - 0.7,
    );
    const arm = c > 1 && c < 1.9 ? ((c - 1) / 0.9) * TAU : 0,
      bp = bowler.p;
    if (!town.party)
      person(mob, bp, c < 7.2 ? 1 : -1, 0, {
        ...bowler,
        go: c < 1.6 || c > 7.2 ? 1 : 0,
        ph: t * 1.9,
        arms: arm
          ? [
              null,
              V2.set(bp.x + Math.sin(arm) * 0.5, bp.y + 1.4 + Math.cos(arm + Math.PI) * -0.55, bp.z + 0.15),
            ]
          : null,
      });
    else person(mob, bp, 1, 0, { ...bowler, go: 0.4, ph: t });
    if (c > 1.55 && c < 2.25) {
      const k = (c - 1.55) / 0.7;
      balls.p.set(
        mix(bw + 0.4, wk - 0.5, k),
        k < 0.62 ? mix(1.95, 0.28, Math.pow(k / 0.62, 1.5)) : mix(0.28, 0.85, (k - 0.62) / 0.38),
        pt.z + 0.1,
      );
    }
    if (c >= 2.25 && !shot) {
      const a = six ? -2.05 + r() * 0.5 : r() * TAU,
        far = six;
      runs = far ? 6 : Math.floor(r() * 4);
      const q = letters[6 + Math.floor(r() * 4)],
        T1 = far ? 3 : 1.6 + r() * 0.7,
        land = far
          ? VA.set(q.x + 2, 0.17 + 2 * F + 0.4, q.oz + L.H * 0.5)
          : VA.set(
              pt.cx + Math.cos(a) * pt.rx * (0.45 + r() * 0.4),
              0.3,
              pt.cz + Math.sin(a) * pt.rz * (0.45 + r() * 0.4),
            );
      shot = {
        from: V(wk - 0.4, 0.85, pt.z + 0.1),
        to: land.clone(),
        T: T1,
        high: far ? 15 : r() * 3 + 0.4,
        far,
      };
      six = false;
      if (far) town.cheer = 3;
    }
    if (shot && c >= 2.25) {
      const k = clamp((c - 2.25) / shot.T);
      if (k < 1) balls.p.lerpVectors(shot.from, shot.to, k).y += Math.sin(k * Math.PI) * shot.high;
      else if (c < 6.6) {
        balls.p.copy(shot.to);
        if (shot.far && !shot.hit) {
          shot.hit = 1;
          town.splash?.(shot.to);
        }
      } else {
        const j = clamp((c - 6.6) / 0.9);
        balls.p.lerpVectors(shot.to, VA.set(bw - 2, 1.2, pt.z), j).y += Math.sin(j * Math.PI) * 4;
      }
    }
    if (c > 1.5 && c < 7.5) mob.add(balls.p, balls.p, 0.13, 0.13, ballC, 0.3);
    team.forEach((m, i) => {
      let tx = m.home.x,
        tz = m.home.z;
      if (i < 2 && shot && !shot.far && runs && c > 2.5 && c < 6) {
        const k = ((c - 2.5) * 0.55) % 2,
          f = k < 1 ? k : 2 - k;
        tx = mix(i ? wk - 0.8 : bw + 0.8, i ? bw + 0.8 : wk - 0.8, f);
        tz = pt.z + (i ? 0.75 : -0.9);
      }
      if (i > 1 && shot && !shot.far && c > 2.3 && c < 6.6) {
        let near = i;
        let bd = 1e9;
        team.forEach((n, j) => {
          if (j > 1) {
            const d = Math.hypot(n.home.x - shot.to.x, n.home.z - shot.to.z);
            if (d < bd) {
              bd = d;
              near = j;
            }
          }
        });
        if (near === i) {
          tx = shot.to.x;
          tz = shot.to.z;
        }
      }
      const dx = tx - m.p.x,
        dz = tz - m.p.z,
        l = Math.hypot(dx, dz),
        v = 5.2,
        go = l > 0.12;
      if (go) {
        const s = Math.min(l, v * dt);
        m.p.x += (dx / l) * s;
        m.p.z += (dz / l) * s;
        m.d.set(dx / l, 0, dz / l);
        m.ph += dt * 2.1;
      } else m.d.lerp(VA.set(balls.p.x - m.p.x, 0, balls.p.z - m.p.z).normalize(), 0.1);
      const o = { ...m, go: go ? 1 : 0, lean: go ? 0.2 : i > 1 ? 0.28 : 0.15, look: 0 };
      if (town.cheer > 0 && i > -1) {
        const s = Math.sin(t * 9 + m.k) * 0.15;
        o.arms = [
          V2.set(m.p.x - 0.25, m.p.y + 1.85 * m.size + s, m.p.z),
          V3.set(m.p.x + 0.25, m.p.y + 1.85 * m.size - s, m.p.z),
        ];
      } else if (i === 1 && !go) {
        const sw = c > 2.1 && c < 2.7 ? smooth(2.1, 2.35, c) : 0,
          ax = m.p.x - 0.35 + sw * 0.1,
          az = m.p.z + 0.35 - sw * 0.7,
          ay = m.p.y + 0.8 + sw * 0.35;
        o.arms = [V2.set(ax, ay, az), V3.set(ax, ay + 0.12, az)];
        mob.add(
          VA.set(ax, ay, az),
          VB.set(ax - 0.2 - sw * 0.5, ay - 0.72 + sw * 0.95, az + 0.1 - sw * 0.35),
          0.045,
          0.07,
          bat,
        );
        m.d.set(-0.5, 0, 0.8);
      }
      person(mob, m.p, m.d.x, m.d.z, o);
    });
    if (town.cheer > 0) town.cheer -= dt;
  };
  yield;

  /* ---- metro ---- */
  {
    const parts = [],
      cars = 4,
      l = 12.4;
    for (let i = 0; i < cars; i++) {
      const x = (i - (cars - 1) / 2) * (l + 0.5);
      parts.push(
        paint(at(box(l, 2.7, 2.55, 0.3, 3), x, 1.75, 0), '#d7dce0', 0.22, 0.55),
        ...[-1, 1].flatMap((s) => [
          paint(at(new T.BoxGeometry(l + 0.01, 0.34, 0.03), x, 1.05, s * 1.275), '#6b3fa0', 0.35),
          ...Array.from({ length: 6 }, (_, j) =>
            paint(
              at(new T.BoxGeometry(1.3, 0.8, 0.04), x - l / 2 + 1.35 + j * 1.95, 2.05, s * 1.27),
              '#ffe2b0',
              0.12,
              0.1,
              0.5,
            ),
          ),
          ...[-3.9, 0, 3.9].map((j) =>
            paint(at(new T.BoxGeometry(0.05, 2, 0.05), x + j, 1.5, s * 1.28), '#8d949a', 0.3),
          ),
        ]),
        paint(at(new T.BoxGeometry(l * 0.7, 0.22, 1.5), x, 3.15, 0), '#aeb5ba', 0.5),
        paint(at(new T.BoxGeometry(l * 0.9, 0.5, 1.9), x, 0.3, 0), '#24282c', 0.7),
      );
    }
    const W = (cars * (l + 0.5)) / 2;
    for (const s of [-1, 1])
      parts.push(
        paint(at(new T.BoxGeometry(0.06, 1.1, 2.1), s * (W - 0.22), 2.1, 0), '#0c1216', 0.08, 0.3),
        paint(at(new T.BoxGeometry(0.06, 0.3, 1.8), s * (W - 0.22), 2.95, 0), '#ff9a1e', 0.3, 0, 0.9),
        ...[-1, 1].map((k) =>
          paint(at(ball(0.14, 8, 6), s * (W - 0.24), 1.1, k * 0.85), '#fff3d6', 0.2, 0, 1),
        ),
      );
    const tr = (town.train = new T.Mesh(join(parts), town.glossy));
    tr.castShadow = tr.receiveShadow = true;
    scene.add(tr);
    const { z, y, x0, x1 } = town.metro,
      st = (town.platform[0] + town.platform[1]) / 2,
      A = Math.max(x0 + 28, -190),
      B = Math.min(x1 - 28, 190);
    let k = 9.5,
      way = 1;
    tr.position.set(st, y, z);
    const ease = (q) => q * q * (3 - 2 * q);
    town.every((dt) => {
      k += dt;
      const T1 = 11,
        T2 = 6,
        T3 = 13,
        T4 = 5,
        all = T1 + T2 + T3 + T4;
      if (k > all) {
        k -= all;
        way = -way;
      }
      const a = way > 0 ? A : B,
        b = way > 0 ? B : A,
        x =
          k < T1
            ? mix(a, st, 1 - Math.pow(1 - k / T1, 1.9))
            : k < T1 + T2
              ? st
              : k < T1 + T2 + T3
                ? mix(st, b, Math.pow((k - T1 - T2) / T3, 1.9))
                : b;
      tr.position.set(x, y + (town.float || 0) * 3, z);
      tr.rotation.x = (town.float || 0) * 0.2 * Math.sin(town.t);
      tr.visible = k < T1 + T2 + T3;
    });
  }

  /* ---- birds ---- */
  {
    const pig = new Birds(town, small ? 40 : 70, {
        span: 0.85,
        long: 0.34,
        body: '#7a818c',
        wing: '#9aa0aa',
        tip: '#3a3d45',
        chord: 0.22,
      }),
      fl = (town.pigeons = new Flock(small ? 40 : 70, {
        mid: [-10, 17, -8],
        spread: 10,
        speed: 8,
        room: 1,
        ring: 16,
        high: 3,
      })),
      kt = new Birds(town, 5, {
        span: 1.7,
        long: 0.55,
        body: '#5a4030',
        wing: '#6d4c38',
        tip: '#2a1d16',
        chord: 0.4,
      });
    lampLit(pig.mesh.material);
    scene.add(pig.mesh, kt.mesh);
    const R = 0.17 + 2 * F + 0.85;
    fl.all.forEach((b, i) => {
      const q = town.bulbs[(i * 37 + 11) % town.bulbs.length];
      if (i % 4) {
        b.home = V(q[0], R + 0.04, q[2]);
        b.nest = q[3];
        b.free = -1;
        b.p.copy(b.home);
        b.sat = 1;
        b.v.set(Math.sin(i * 5), 0, Math.cos(i * 5));
      }
    });
    town.every((dt, t) => {
      for (const b of fl.all)
        if (b.sat && (town.lifts[b.nest * 4] > 0.2 || town.party > 0.2 || Math.random() < dt * 0.004)) {
          b.sat = 0;
          b.free = 6 + Math.random() * 12;
          b.v.set(Math.random() - 0.5, 1.5, Math.random() - 0.5).multiplyScalar(4);
        }
      fl.update(dt, t);
      pig.begin();
      fl.draw(pig, 1);
      pig.end();
      kt.begin();
      for (let i = 0; i < 4; i++) {
        const a = t * 0.16 + i * 1.7,
          R = 18 + i * 9;
        kt.add(
          VA.set(town.C.x * 0.4 + Math.cos(a) * R - 10, 30 + i * 2.5, town.C.z * 0.4 + Math.sin(a) * R * 0.7),
          -Math.sin(a),
          0,
          Math.cos(a) * 0.7,
          1,
          0.12 + 0.1 * Math.sin(t * 1.3 + i),
          0,
          0.35,
        );
      }
      kt.end();
    });
  }
  yield;

  /* ---- strings of bulbs along the letters' roofs ---- */
  {
    const g2 = new T.OctahedronGeometry(0.17, 0),
      id = new Float32Array(town.bulbs.length * 2);
    town.bulbs.forEach((b, i) => {
      id[i * 2] = b[3];
      id[i * 2 + 1] = i;
    });
    g2.setAttribute('aB', new T.InstancedBufferAttribute(id, 2));
    const m = new T.ShaderMaterial({
        uniforms: { uNight: U.uNight, uTime: U.uTime, uLift: U.uLift },
        vertexShader:
          'attribute vec2 aB;uniform float uTime;uniform sampler2D uLift;varying vec3 vC;varying vec3 vN;void main(){vec4 l=texelFetch(uLift,ivec2(int(aB.x+.5),0),0);vec4 p=instanceMatrix*vec4(position,1.);p.y+=l.x;p.xz+=l.yz;float k=floor(mod(aB.y,4.)+.5),on=.35+.65*step(.5,fract(uTime*.8+k*.25+floor(aB.x)*.13));vC=(k<.5?vec3(1.,.55,.12):k<1.5?vec3(1.,.13,.08):k<2.5?vec3(.15,.9,.25):vec3(.18,.4,1.))*on;vN=normalMatrix*normal;gl_Position=projectionMatrix*viewMatrix*p;}',
        fragmentShader:
          'varying vec3 vC,vN;uniform float uNight;void main(){float d=.55+.45*normalize(vN).y;gl_FragColor=vec4(mix(vC*.35*d+.05,vC*3.,uNight),1.);}',
      }),
      B = new Many(g2, m, town.bulbs.length, { shadow: false, receive: false });
    for (const b of town.bulbs) B.put(b[0], b[1], b[2]);
    B.done();
    scene.add(B.mesh);
  }

  /* ---- rain ---- */
  {
    const n = small ? 1300 : 2600,
      g3 = new T.InstancedBufferGeometry();
    g3.setAttribute(
      'position',
      new T.BufferAttribute(new Float32Array([-1, 0, 0, 1, 0, 0, 1, 1, 0, -1, 1, 0]), 3),
    );
    g3.setIndex([0, 1, 2, 0, 2, 3]);
    const a = new Float32Array(n * 4);
    for (let i = 0; i < a.length; i++) a[i] = r();
    g3.setAttribute('aR', new T.InstancedBufferAttribute(a, 4));
    g3.instanceCount = n;
    const u = {
        uT: U.uTime,
        k: { value: 0 },
        e: { value: new T.Vector4() },
        c: { value: new T.Vector3(1, 1, 1) },
        s: { value: 1 },
      },
      m = new T.ShaderMaterial({
        uniforms: u,
        transparent: true,
        depthWrite: false,
        vertexShader:
          'attribute vec4 aR;uniform float uT,s;uniform vec4 e;varying float v;void main(){float f=fract(aR.y-uT*(1.1+aR.w*.35));vec3 p=vec3(e.x+(aR.x-.5)*e.z*2.4,f*26.,e.y+(aR.z-.5)*e.w*2.4);p.x+=f*2.2;v=position.y;vec4 a=viewMatrix*vec4(p,1.),b=viewMatrix*vec4(p+vec3(.22,2.9,0.),1.);vec4 q=mix(a,b,position.y);vec2 d=normalize(b.xy-a.xy);q.xy+=vec2(d.y,-d.x)*position.x*s;gl_Position=projectionMatrix*q;}',
        fragmentShader:
          'varying float v;uniform float k;uniform vec3 c;void main(){gl_FragColor=vec4(c,k*.3*v*(1.-v)*4.);}',
      }),
      o = new T.Mesh(g3, m);
    o.frustumCulled = false;
    o.visible = false;
    scene.add(o);
    let next = town.still ? 1e9 : 40;
    town.raining = false;
    town.every((dt) => {
      if (!town.asked) {
        next -= dt;
        if (next < 0) {
          town.raining = !town.raining;
          next = town.raining ? 24 : 75 + Math.random() * 60;
          town.said?.();
        }
      }
      const w = town.raining ? 1 : 0;
      town.wet = clamp(
        town.wet + (w - town.wet) * Math.min(1, dt * (w ? 0.55 : 0.14)) + (w ? dt * 0.03 : -dt * 0.01),
      );
      U.uWet.value = town.wet;
      town.fall = clamp((town.fall || 0) + (w ? dt * 0.7 : -dt * 0.5));
      o.visible = town.fall > 0.01;
      u.k.value = town.fall;
      const e = town.eye;
      u.e.value.set(e.x, e.z, e.w, e.d);
      u.s.value = (0.62 / town.S) * Math.min(1.6, town.W / 900 + 0.5);
      const l = mix(1, 0.32, town.night);
      u.c.value.set(l * 0.9, l * 0.95, l);
    });
  }
  town.splash = (p) => {
    for (let i = 0; i < 40; i++) {
      const a = Math.random() * TAU,
        v = Math.random() * 3;
      town.drops.add(
        p.x,
        p.y + 0.3,
        p.z,
        Math.cos(a) * v,
        3 + Math.random() * 5,
        Math.sin(a) * v,
        0.9,
        0.09,
        0.75,
        0.85,
        0.95,
      );
    }
    town.pigeons.scare(p.x, p.y, p.z, 14);
  };
  town.drops = new Sparks(town, 700, { glow: false, gravity: -11 });
  scene.add(sparksMesh(town.drops));
  town.fumes = new Sparks(town, 260, { glow: false, gravity: 0.5, drag: 1.6 });
  scene.add(sparksMesh(town.fumes));
  town.fire = new Sparks(town, 700, { gravity: -3, drag: 1.4 });
  scene.add(sparksMesh(town.fire));

  // draw everybody
  town.float = 0;
  town.every((dt, t) => {
    kn = 0;
    kiteM.clear();
    mob.begin();
    brolly.clear();
    for (const w of walkers) {
      if (w.halt > 0) w.halt -= dt;
      else {
        w.s += w.way * w.v * (1 + town.wet * 0.6) * dt;
        w.ph += w.v * (1 + town.wet * 0.5) * dt * 0.72;
        if (Math.random() < dt * 0.02) w.halt = 1 + Math.random() * 4;
      }
      w.lp.at(w.s, w.o, out);
      if (!town.sees(out.x, out.z, 1.5)) continue;
      const y = 0.17 + up(out.x, out.z, w.k);
      person(mob, V1.set(out.x, y, out.z), out.dx * w.way, out.dz * w.way, {
        skin: w.skin,
        top: w.top,
        legs: w.legs,
        hair: w.hair,
        dress: w.dress,
        size: w.size,
        turban: w.turban,
        ph: w.ph,
        go: w.halt > 0 ? 0 : 1,
        look: Math.sin(t * 0.5 + w.k) * 0.6,
      });
      shade(out.x + 0.1, y + 1.97 * w.size, out.z, w.umb);
    }
    for (const b of busy) if ((!b.room || town.lifts[b.room * 4] > 1.5) && town.sees(b.x, b.z, 2)) act(b, t);
    cross(dt);
    moo(dt, t);
    game(dt, t);
    town.crowd?.(mob, dt, t);
    mob.end();
    brolly.done();
    kiteM.done();
    if (Math.random() < dt * 5 && town.coffee) {
      const [x, z] = town.coffee;
      if (town.sees(x, z, 5))
        town.fumes.add(x - 2 + Math.random() * 1.6, 2.2, z + 1.1, 0.1, 0.5, 0, 2, 0.16, 0.8, 0.8, 0.8);
    }
  });
  {
    const lp = loops.find((l) => Math.abs(l.x0 - L.x[3][0]) < 0.1 && Math.abs(l.z0 - L.A0) < 0.1),
      q = lp?.near(town.stopAt[0], L.A1 + 1.5);
    if (q) lp.stops.push(q[0]);
  }
  town.fleet = fleet;
  town.up = up;
}
