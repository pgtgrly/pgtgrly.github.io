// Up the plant: a herd, a tailor's shop, a raid, and the wedding flight.
import * as T from './three.min.js';
import { clamp, mix, smooth, rng, noise, smin, TAU } from './shape.js';
import { stand, buildWings } from './insects.js';
import { leafy, dirt } from './look.js';
import { PLACE, leafGeo } from './land.js';
import { Ant } from './ants.js';
import { Lots } from './nest.js';
import { Specks } from './field.js';

const Q = [0, 0, 0, 1],
  V = (x = 0, y = 0, z = 0) => ({ x, y, z }),
  rnd = (a, b) => a + Math.random() * (b - a),
  [SX, SZ] = PLACE.stem;
export const TOP = 66,
  bend = (y, o) => {
    o.x = SX + 1.3 * Math.sin(y * 0.055) + 0.5 * Math.sin(y * 0.13 + 1);
    o.z = SZ + 1.1 * Math.sin(y * 0.047 + 2) - 0.9;
    return o;
  },
  thick = (y) => mix(1.25, 0.5, clamp(y / TOP)) * (1 + 0.1 * Math.exp(-((((y + 1) % 14) - 7) ** 2) * 1.2));
const O = V(),
  O2 = V();
const drip = new T.MeshPhysicalMaterial({
  color: '#fff3d0',
  roughness: 0.03,
  clearcoat: 1,
  clearcoatRoughness: 0.02,
  transparent: true,
  opacity: 0.34,
  specularIntensity: 1,
  envMapIntensity: 3,
});
// Lights up from behind, like fruit and stems do.
function fleshy(o, glow = 0.3, tint = 'vec3(1.,.45,.2)', fine = '') {
  const m = new T.MeshPhysicalMaterial(o);
  m.onBeforeCompile = (sh) => {
    sh.vertexShader = sh.vertexShader
      .replace('#include <common>', '#include <common>\nvarying vec3 vO;varying vec2 vL;')
      .replace('#include <begin_vertex>', '#include <begin_vertex>\nvO=position;vL=uv;');
    sh.fragmentShader = sh.fragmentShader
      .replace(
        '#include <common>',
        '#include <common>\nvarying vec3 vO;varying vec2 vL;' +
          dirt.NOISE +
          'float ln2(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h21(i),h21(i+vec2(1,0)),f.x),mix(h21(i+vec2(0,1)),h21(i+vec2(1)),f.x),f.y);}',
      )
      .replace('#include <color_fragment>', '#include <color_fragment>\n' + fine)
      .replace(
        '#include <lights_fragment_end>',
        `#include <lights_fragment_end>\n#if NUM_DIR_LIGHTS>0\n{vec3 L=directionalLights[0].direction;float e=pow(1.-saturate(dot(normal,geometryViewDir)),2.),b=saturate(dot(-geometryViewDir,L)*.5+.5);reflectedLight.directDiffuse+=diffuseColor.rgb*${tint}*directionalLights[0].color*(b*.35+e*b*1.2+.15*saturate(.4-dot(normal,L)))*${glow.toFixed(2)};}\n#endif`,
      );
  };
  m.customProgramCacheKey = () => 'fleshy' + tint + glow + fine.length;
  return m;
}

export class Plant {
  constructor(land) {
    this.land = land;
    this.y0 = land.y(SX, SZ) - 1;
  }
  *grow(phone) {
    const G = this.land.group,
      R = rng(77),
      rows = 260,
      sides = 26,
      P = [],
      U = [],
      I = [];
    for (let i = 0; i <= rows; i++) {
      const y = mix(this.y0, TOP, i / rows),
        c = bend(y, O),
        r = thick(y) * (1 - 0.75 * smooth(TOP - 1.5, TOP, y));
      for (let j = 0; j <= sides; j++) {
        const a = (j / sides) * TAU,
          q = r * (1 + 0.045 * Math.cos(a * 7));
        P.push(c.x + Math.sin(a) * q, y, c.z + Math.cos(a) * q);
        U.push((j / sides) * 3, y * 0.12);
      }
    }
    for (let i = 0; i < rows; i++)
      for (let j = 0; j < sides; j++) {
        const a = i * (sides + 1) + j;
        I.push(a, a + 1, a + sides + 1, a + 1, a + sides + 2, a + sides + 1);
      }
    const g = new T.BufferGeometry();
    g.setAttribute('position', new T.Float32BufferAttribute(P, 3));
    g.setAttribute('uv', new T.Float32BufferAttribute(U, 2));
    g.setIndex(I);
    g.computeVertexNormals();
    const stem = new T.Mesh(
      g,
      fleshy(
        { color: '#5f8230', roughness: 0.5, clearcoat: 0.25, clearcoatRoughness: 0.5 },
        0.5,
        'vec3(1.2,1.25,.5)',
        'float st=ln2(vec2(vL.x*40.,vL.y*2.));diffuseColor.rgb*=.75+.5*st;diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.32,.13,.07),smoothstep(.55,.9,ln2(vL*vec2(3.,1.4)))*.5);',
      ),
    );
    stem.receiveShadow = true;
    G.add(stem);
    {
      const low = g.clone();
      low.setIndex(I.slice(0, Math.round((rows * (30 - this.y0)) / (TOP - this.y0)) * sides * 6));
      const c = new T.Mesh(low, new T.MeshBasicMaterial({ colorWrite: false, depthWrite: false }));
      c.castShadow = true;
      G.add(c);
    }
    yield;
    const hair = new Lots(
        G,
        new T.ConeGeometry(0.011, 1, 4).translate(0, 0.5, 0),
        new T.MeshStandardMaterial({
          color: '#f4f0dc',
          roughness: 0.4,
          emissive: '#8a8468',
          emissiveIntensity: 0.25,
        }),
        5200,
        false,
      ),
      up = new T.Vector3(0, 1, 0),
      dv = new T.Vector3(),
      q = new T.Quaternion();
    for (let i = 0; i < (phone ? 2600 : 5200); i++) {
      const y = i % 3 ? mix(8, 28, R()) : mix(28, TOP, R()),
        a = R() * TAU,
        c = bend(y, O),
        r = thick(y) * 0.99;
      dv.set(Math.sin(a), (R() - 0.6) * 0.5, Math.cos(a)).normalize();
      q.setFromUnitVectors(up, dv);
      const l = 0.12 + 0.4 * R() * R();
      hair.add(c.x + Math.sin(a) * r, y, c.z + Math.cos(a) * r, 1, l, 1, [q.x, q.y, q.z, q.w]);
    }
    hair.end();
    yield;
    // leaves up the stem
    const mat = (this.leafMat = leafy({
        color: '#4f7f25',
        rough: 0.62,
        veins: 0.85,
        back: 1.25,
        key: 'big',
      })),
      gs = [
        leafGeo({
          len: 17,
          wide: 5.6,
          curl: 0.22,
          fold: 0.3,
          wave: 0.035,
          teeth: 26,
          seed: 2,
          nx: 22,
          ny: 44,
          droop: 0.28,
        }),
        leafGeo({
          len: 13,
          wide: 4.6,
          curl: 0.3,
          fold: 0.22,
          wave: 0.05,
          teeth: 20,
          seed: 9,
          nx: 22,
          ny: 40,
          droop: 0.16,
        }),
      ];
    for (const [y, a, k, s] of [
      [5, 2.4, 0, 0.9],
      [9.5, -2.2, 1, 1],
      [12, 1.9, 1, 0.8],
      [25, -2.5, 0, 1],
      [28, 2.2, 0, 1.05],
      [31, 3.4, 1, 1],
      [42, -1.9, 0, 1],
      [45, 2.7, 0, 0.95],
      [47.4, 1.25, 1, 0.85],
      [47, -0.8, 1, 0.95],
      [58, 2.6, 1, 0.8],
      [60, -1.8, 1, 0.7],
      [63, 1, 1, 0.5],
    ]) {
      const c = bend(y, O),
        m = new T.Mesh(gs[k], mat);
      m.position.set(c.x + Math.sin(a) * 1.9, y + 0.7, c.z + Math.cos(a) * 1.9);
      m.rotation.set(0, a, 0);
      m.rotateX(-0.25);
      m.scale.setScalar(s);
      m.castShadow = y < 30;
      m.receiveShadow = true;
      G.add(m);
      const st = new T.Mesh(
        new T.TubeGeometry(
          new T.CatmullRomCurve3([
            new T.Vector3(c.x, y, c.z),
            new T.Vector3(c.x + Math.sin(a) * 1.3, y + 0.35, c.z + Math.cos(a) * 1.3),
            new T.Vector3(c.x + Math.sin(a) * 2.1, y + 0.75, c.z + Math.cos(a) * 2.1),
          ]),
          8,
          0.17 * s,
          8,
        ),
        stem.material,
      );
      st.castShadow = y < 30;
      G.add(st);
    }
    yield;
    // the flower head it all grows towards
    const top = bend(TOP, V()),
      petal = leafGeo({
        len: 5.2,
        wide: 0.85,
        curl: 0.25,
        fold: 0.2,
        wave: 0.02,
        seed: 4,
        nx: 6,
        ny: 14,
        droop: 0.12,
        tip: 1.2,
      }),
      pm = leafy({ color: '#f4f1e6', rough: 0.5, back: 1.1, key: 'petal' });
    for (let i = 0; i < 21; i++) {
      const m = new T.Mesh(petal, pm);
      m.position.set(top.x, TOP + 0.1 + 0.1 * (i % 2), top.z);
      m.rotation.y = (i / 21) * TAU;
      m.rotateX(-0.16 - 0.1 * (i % 3));
      m.castShadow = m.receiveShadow = true;
      G.add(m);
    }
    const eye = new Lots(
      G,
      new T.SphereGeometry(1, 8, 6),
      new T.MeshStandardMaterial({ color: '#e0a10c', roughness: 0.7 }),
      420,
    );
    for (let i = 0; i < 420; i++) {
      const r = Math.sqrt(i / 420) * 1.75,
        a = i * 2.39996;
      eye.add(top.x + Math.cos(a) * r, TOP + 0.75 - r * r * 0.16, top.z + Math.sin(a) * r, 0.1, 0.17, 0.1);
    }
    eye.end();
  }
  snap(p, n) {
    const c = bend(p.y, O),
      dx = p.x - c.x,
      dz = p.z - c.z,
      l = Math.hypot(dx, dz) || 1,
      r = thick(p.y);
    p.x = c.x + (dx / l) * r;
    p.z = c.z + (dz / l) * r;
    n.x = dx / l;
    n.y = 0;
    n.z = dz / l;
  }
  put(a, y, ang, dirY = 1) {
    const c = bend(y, O),
      r = thick(y);
    a.p = V(c.x + Math.sin(ang) * r, y, c.z + Math.cos(ang) * r);
    a.n = V(Math.sin(ang), 0, Math.cos(ang));
    a.d = V(0, dirY, 0);
    return a;
  }
}

/* ---------- cattle ---------- */
export class Pasture {
  constructor(plant, scene) {
    this.s = plant;
    this.t = 0;
    const R = rng(14);
    this.cows = [];
    for (let i = 0; i < 900 && this.cows.length < 74; i++) {
      const y = 18.2 + (R() + R() - 1) * 5.4,
        a = 0.42 + (R() + R() - 1) * 1.75,
        s = 0.42 + 0.42 * R();
      if (this.cows.some((c) => Math.hypot((c.ang - a) * 1.05, c.y - y) < (c.size + s) * 0.42)) continue;
      const c = plant.put(new Ant('aphid', s, R() * 10), y, a, -1);
      c.y = y;
      c.ang = a;
      c.o.tint = [0.62 + 0.2 * R(), 1.02, 0.5];
      c.d.x += (R() - 0.5) * 0.5;
      c.dew = R() * 0.5;
      c.owner = null;
      this.cows.push(c);
    }
    this.ants = Array.from({ length: 30 }, () => {
      const a = plant.put(
        new Ant('lasius', rnd(1, 1.22), R() * 10),
        rnd(5, 27),
        R() * TAU,
        R() < 0.5 ? 1 : -1,
      );
      a.pace = rnd(1.7, 2.8);
      a.job = 'up';
      a.wait = 0;
      a.full = 0;
      return a;
    });
    this.drops = new Lots(scene, new T.SphereGeometry(1, 16, 12), drip, 110);
    this.bug = new Ant('ladybird', 2.7, 0.3);
    this.bug.state = 'away';
    this.bug.t = 7;
    this.sp = new Specks(scene, 120, '#ffe9b0');
  }
  poke(ray) {
    let b = null,
      m = 0.8;
    for (const c of this.cows) {
      const d = ray.distanceToPoint(TV.set(c.p.x, c.p.y, c.p.z));
      if (d < m && c.n.z > -0.4) {
        m = d;
        b = c;
      }
    }
    if (!b) return;
    b.dew = 1.25;
    b.kick = 1;
    let a = null;
    m = 1e9;
    for (const q of this.ants) {
      if (q.job === 'milk' || q.job === 'fight') continue;
      const d = Math.hypot(q.p.x - b.p.x, q.p.y - b.p.y, q.p.z - b.p.z);
      if (d < m) {
        m = d;
        a = q;
      }
    }
    if (a) {
      a.job = 'milk';
      a.cow = b;
      a.pace = 4;
    }
  }
  update(dt) {
    this.t += dt;
    const t = this.t,
      S = this.s,
      bug = this.bug;
    this.drops.begin();
    bug.t -= dt;
    if (bug.state === 'away' && bug.t < 0) {
      S.put(bug, 29, 0.5, -1);
      bug.state = 'hunt';
      bug.t = 30;
      bug.o.wing = 0;
    }
    if (bug.state === 'hunt') {
      const c = bend(bug.p.y, O2),
        gx = c.x + Math.sin(0.45) * 2 - bug.p.x,
        gz = c.z + Math.cos(0.45) * 2 - bug.p.z;
      const held = this.ants.filter((a) => a.job === 'fight' && a.close).length;
      bug.held = held;
      if (held > 4) bug.state = 'flee';
      bug.step(
        dt,
        S,
        gx * 0.5,
        bug.p.y > 21.5 ? -1 : 0.02,
        gz * 0.5,
        bug.p.y > 21.5 ? 1.15 * (1 - held * 0.15) : 0,
        2,
      );
      if (bug.t < 0) bug.state = 'flee';
    }
    if (bug.state === 'flee') {
      bug.step(dt, S, 0, 1, 0, 2.6, 5);
      if (bug.p.y > 27) {
        bug.state = 'fly';
        bug.v3 = { x: 2, y: 3, z: 5 };
        for (const a of this.ants) if (a.job === 'fight') a.job = 'down';
      }
    }
    if (bug.state === 'fly') {
      const v = bug.v3;
      v.y += dt * 2;
      bug.p.x += v.x * dt;
      bug.p.y += v.y * dt;
      bug.p.z += v.z * dt;
      v.z += dt * 6;
      bug.n.z += dt;
      bug.o.tuck = 0.6;
      if (bug.p.y > 45) {
        bug.state = 'away';
        bug.t = rnd(12, 20);
        bug.o.tuck = 0;
        bug.n = V(0, 0, 1);
      }
    }
    if (bug.state === 'hunt' && bug.p.y < 26.5)
      for (const a of this.ants)
        if (
          a.job !== 'fight' &&
          Math.abs(a.p.y - bug.p.y) < 6 &&
          Math.random() < dt * 0.8 &&
          this.ants.filter((b) => b.job === 'fight').length < 9
        ) {
          a.job = 'fight';
          if (a.cow) a.cow.owner = null;
          a.cow = null;
          a.slot = rnd(-2.2, 2.2);
          a.close = false;
        }
    for (const c of this.cows) {
      c.rest(dt);
      c.kick = Math.max(0, (c.kick || 0) - dt);
      c.dew = Math.min(1.3, c.dew + dt * 0.015);
      c.o.gaster = 0;
      const w = 0.06 * Math.sin(t * 1.1 + c.seed * 9) + c.kick * 0.3 * Math.sin(t * 24);
      stand(Q, c.d.x + w, c.d.y, c.d.z, c.n.x, c.n.y, c.n.z);
      if (c.dew > 0.3) {
        const r = 0.11 * c.size * (c.dew + 0.35),
          k = -0.5 * c.size;
        this.drops.add(
          c.p.x + c.d.x * k + c.n.x * 0.22 * c.size,
          c.p.y + c.d.y * k + c.n.y * 0.2,
          c.p.z + c.d.z * k + c.n.z * 0.22 * c.size,
          r,
        );
      }
    }
    for (const a of this.ants) {
      const { p, n, d } = a;
      let up = 0,
        side = 0,
        v = a.pace;
      a.wait -= dt;
      a.swing = (a.swing || a.seed * 9) + dt;
      const ang = Math.atan2(n.x, n.z),
        tx = n.z,
        tz = -n.x;
      if (a.job === 'fight') {
        if (bug.state === 'fly' || bug.state === 'away') {
          a.job = 'down';
          continue;
        }
        const c = Math.cos(a.slot),
          q = Math.sin(a.slot),
          bx = bug.p.x + bug.n.z * q * 1.55,
          by = bug.p.y - c * 1.55,
          bz = bug.p.z - bug.n.x * q * 1.55;
        const x = bx - p.x,
          y = by - p.y,
          z = bz - p.z,
          l = Math.hypot(x, y, z);
        a.close = l < 0.55;
        if (l > 0.35) a.step(dt, S, x, y, z, 4.2, 8);
        else {
          a.step(dt, S, bug.p.x - p.x, bug.p.y - p.y, bug.p.z - p.z, 0, 8);
          a.p.y += 0.3 * Math.sin(t * 11 + a.seed * 7) * dt;
        }
        a.o.jaw = 0.7;
        a.o.gaster = 0.5;
        a.o.pitch = 0.2;
        continue;
      }
      a.o.gaster *= Math.exp(-dt * 3);
      a.o.swell += (a.full * 0.32 - a.o.swell) * dt * 1.5;
      if (a.job === 'milk') {
        const c = a.cow;
        if (!c) {
          a.job = 'up';
          continue;
        }
        const k = -(0.5 * c.size + 0.44 * a.size),
          gx = c.p.x + c.d.x * k,
          gy = c.p.y + c.d.y * k,
          gz = c.p.z + c.d.z * k,
          x = gx - p.x,
          y = gy - p.y,
          z = gz - p.z,
          l = Math.hypot(x, y, z);
        if (l > 0.3 && a.wait < 0) {
          a.step(dt, S, x / l, y / l, z / l, Math.min(v, l * 4 + 0.4), 7);
          a.o.touch *= 0.9;
        } else {
          if (a.wait < 0) a.wait = rnd(2.2, 4);
          a.step(dt, S, c.p.x - p.x, c.p.y - p.y, c.p.z - p.z, 0, 6);
          a.o.touch = 1;
          a.o.pitch = -0.18 + 0.12 * Math.sin(t * 13 + a.seed);
          a.o.yaw = 0.16 * Math.sin(t * 9 + a.seed * 4);
          c.dew = a.wait > 1 ? Math.min(1.3, c.dew + dt * 0.6) : Math.max(0, c.dew - dt * 1.4);
          if (a.wait < 0.15) {
            a.full = Math.min(1, a.full + 0.5);
            c.owner = null;
            a.cow = null;
            a.wait = -1;
            a.job = a.full >= 1 ? 'down' : 'seek';
            a.pace = rnd(1.7, 2.8);
          }
        }
        continue;
      }
      a.o.touch *= Math.exp(-dt * 4);
      a.o.pitch *= Math.exp(-dt * 4);
      if (a.job === 'seek' || (a.job === 'up' && p.y > 14 && Math.random() < dt * 0.9)) {
        let b = null,
          m = 1e9;
        for (const c of this.cows) {
          if (c.owner) continue;
          const q =
            Math.abs(c.p.y - p.y) + Math.hypot(c.p.x - p.x, c.p.z - p.z) + c.size * -1 + Math.random() * 3;
          if (q < m) {
            m = q;
            b = c;
          }
        }
        if (b) {
          b.owner = a;
          a.cow = b;
          a.job = 'milk';
          a.wait = -1;
          continue;
        }
        a.job = 'up';
      }
      up = a.job === 'down' ? -1 : 1;
      side = Math.sin(a.swing * 0.7) * 0.5;
      for (const c of this.cows) {
        const y = c.p.y - p.y;
        if (y * up < 0 || Math.abs(y) > 1.3) continue;
        const x = (c.p.x - p.x) * tx + (c.p.z - p.z) * tz;
        if (Math.abs(x) < 0.6) side -= Math.sign(x || 0.1) * 1.3;
      }
      if (p.y < 4) {
        a.job = 'up';
        a.full = 0;
      }
      if (p.y > 26.5) a.job = 'down';
      a.step(dt, S, tx * side, up, tz * side, v * (a.full ? 0.8 : 1), 4);
    }
    this.drops.end();
  }
  draw(herd) {
    for (const c of this.cows) c.draw(herd);
    for (const a of this.ants) a.draw(herd);
    if (this.bug.state !== 'away') this.bug.draw(herd);
  }
}
const TV = new T.Vector3();

/* ---------- the tailors ---------- */
const WY = 36,
  WZ = SZ + 6,
  sheet = (x, y) =>
    WZ -
    0.018 * x * x -
    0.012 * (y - WY) ** 2 * 0.6 +
    0.35 * noise(x * 0.22, y * 0.22, 3) +
    0.12 * noise(x * 0.8, y * 0.8, 8),
  edge = (y) => 0.22 * noise(y * 0.7, 2, 2) + 0.1 * noise(y * 2.1, 5, 5) + 0.012 * (y - WY) ** 2;
export class Tailors {
  constructor(plant, scene, phone) {
    this.t = 0;
    this.cx = SX + 0.6;
    const mat = leafy({ color: '#4a8022', rough: 0.6, veins: 0.9, back: 1.6, key: 'big2' });
    this.leaves = [-1, 1].map((s) => {
      const P = [],
        U = [],
        I = [],
        nx = 46,
        ny = 70;
      for (let j = 0; j <= ny; j++)
        for (let i = 0; i <= nx; i++) {
          const v = j / ny,
            u = i / nx,
            y = WY + (v - 0.5) * 25,
            w = 12.5 * Math.pow(Math.sin(Math.PI * clamp(v, 0.002, 0.998)), 0.55),
            x = s * (edge(y) + u * w),
            mid = Math.abs(u - 0.5);
          P.push(x, y, sheet(x, y) + 0.16 * smooth(0.05, 0, mid) - 0.14 * smooth(0.04, 0, u));
          U.push(u, v * 1.15 + (s > 0 ? 0.13 : 0));
        }
      for (let j = 0; j < ny; j++)
        for (let i = 0; i < nx; i++) {
          const a = j * (nx + 1) + i;
          s > 0
            ? I.push(a, a + 1, a + nx + 1, a + 1, a + nx + 2, a + nx + 1)
            : I.push(a, a + nx + 1, a + 1, a + 1, a + nx + 1, a + nx + 2);
        }
      const g = new T.BufferGeometry();
      g.setAttribute('position', new T.Float32BufferAttribute(P, 3));
      g.setAttribute('uv', new T.Float32BufferAttribute(U, 2));
      g.setIndex(I);
      g.computeVertexNormals();
      const m = new T.Mesh(g, mat);
      m.castShadow = m.receiveShadow = true;
      scene.add(m);
      return m;
    });
    this.silkU = { uGrow: { value: 0 }, uGap: { value: 1 } };
    const sg = new T.PlaneGeometry(1, 19, 10, 60),
      sp = sg.attributes.position;
    this.silkMat = new T.MeshStandardMaterial({
      color: '#fdfbf2',
      roughness: 0.55,
      transparent: true,
      side: T.DoubleSide,
      depthWrite: false,
    });
    this.silkMat.onBeforeCompile = (sh) => {
      Object.assign(sh.uniforms, this.silkU);
      sh.vertexShader = sh.vertexShader
        .replace('#include <common>', '#include <common>\nvarying vec2 vL;')
        .replace('#include <begin_vertex>', '#include <begin_vertex>\nvL=uv;');
      sh.fragmentShader = sh.fragmentShader
        .replace(
          '#include <common>',
          '#include <common>\nvarying vec2 vL;uniform float uGrow;' +
            dirt.NOISE +
            `float thread(vec2 p,float a,float n){float c=cos(a),s=sin(a);float x=(p.x*c+p.y*s)*n,i=floor(x),r=h11(i*7.3+a*31.);float w=fwidth(x);float d=abs(fract(x)-.5+.3*sin(p.x*2.+p.y*.5+r*9.));return (1.-smoothstep(.025,.03+w,d))*min(1.,.05/w+.25)*step(1.-uGrow*1.1,r);}`,
        )
        .replace(
          '#include <color_fragment>',
          '#include <color_fragment>\nvec2 p=vec2(vL.x*1.4,vL.y*19.);float th=0.;for(int i=0;i<9;i++){float f=float(i);th+=thread(p,1.57+.42*sin(f*2.3+.4),3.+f*2.1)*.6;}float zone=smoothstep(uGrow*.62+.02,uGrow*.62-.08,abs(vL.y-.5));diffuseColor.a=clamp(th*.5+uGrow*uGrow*.10,0.,.8)*zone;',
        )
        .replace(
          '#include <lights_fragment_end>',
          '#include <lights_fragment_end>\n#if NUM_DIR_LIGHTS>0\nreflectedLight.directDiffuse+=directionalLights[0].color*.16*(.4+th);\n#endif',
        );
    };
    for (let i = 0; i < sp.count; i++) sp.setZ(i, 0);
    this.silk = new T.Mesh(sg, this.silkMat);
    this.silk.renderOrder = 3;
    scene.add(this.silk);
    this.sg = sg;
    this.staples = Array.from({ length: phone ? 24 : 34 }, (_, i) => {
      const a = new Ant('weaver', rnd(1.02, 1.2), Math.random() * 10);
      a.y = WY - 8.4 + i * (16.8 / (phone ? 24 : 34)) + rnd(-0.09, 0.09);
      a.s = Math.random() < 0.5 ? 1 : -1;
      a.tilt = rnd(-0.25, 0.25);
      return a;
    });
    this.sewers = Array.from({ length: 5 }, (_, i) => {
      const a = new Ant('weaver', 1.25, Math.random() * 10);
      a.y = WY - 6.5 + i * 3.2;
      a.k = i;
      return a;
    });
    this.walk = Array.from({ length: phone ? 16 : 30 }, () => {
      const a = new Ant('weaver', rnd(0.95, 1.2), Math.random() * 10);
      a.p = V(this.cx + rnd(1.5, 9) * (Math.random() < 0.5 ? 1 : -1), WY + rnd(-7, 7), 0);
      a.d = V(rnd(-1, 1), rnd(-1, 1), 0);
      this.snap(a.p, a.n);
      a.t = 0;
      return a;
    });
    this.grubs = new Lots(
      scene,
      new T.CapsuleGeometry(0.09, 0.42, 5, 10).rotateX(Math.PI / 2),
      new T.MeshPhysicalMaterial({
        color: '#fbf4dc',
        roughness: 0.35,
        clearcoat: 0.6,
        emissive: '#c9b98a',
        emissiveIntensity: 0.5,
      }),
      8,
    );
  }
  gapAt(y) {
    return this.gap + 2 * edge(y);
  }
  snap(p, n) {
    const x = p.x - this.cx,
      s = Math.sign(x) || 1,
      lx = x - (s * this.gap) / 2;
    p.z = sheet(lx, p.y);
    const e = 0.25,
      a = (sheet(lx + e, p.y) - sheet(lx - e, p.y)) / (2 * e),
      b = (sheet(lx, p.y + e) - sheet(lx, p.y - e)) / (2 * e),
      l = Math.hypot(a, b, 1);
    n.x = -a / l;
    n.y = -b / l;
    n.z = 1 / l;
  }
  gap = 1;
  update(dt, u) {
    this.t += dt;
    const t = this.t,
      g = smooth(-0.55, 0.62, u);
    this.gap = mix(0.92, 0.3, g) + 0.025 * Math.sin(t * 1.7);
    this.leaves.forEach((m, i) => (m.position.x = this.cx + ((i ? 1 : -1) * this.gap) / 2));
    this.silkU.uGrow.value = clamp(g * 1.15 + 0.12);
    const sp = this.sg.attributes.position;
    for (let i = 0; i < sp.count; i++) {
      const y = WY + (0.5 - Math.floor(i / 11) / 60) * 19,
        k = (i % 11) / 10 - 0.5;
      sp.setXYZ(i, this.cx + k * (this.gapAt(y) + 0.55), y, sheet(k, y) - 0.07 + 0.05 * Math.cos(k * 6));
    }
    sp.needsUpdate = true;
    for (const a of this.staples) {
      const w = this.gapAt(a.y),
        s = a.s,
        pull = 0.05 * Math.sin(t * 2.6 + a.seed * 8) + 0.03 * Math.sin(t * 7 + a.seed);
      a.p.x = this.cx - s * (w / 2 + 0.36 * a.size - Math.min(0.32, 0.1 + pull));
      a.p.y = a.y + 0.02 * Math.sin(t + a.seed);
      a.p.z = sheet(-s * 0.4, a.y) + 0.02;
      a.d.x = s;
      a.d.y = a.tilt + 0.08 * Math.sin(t * 0.8 + a.seed * 5);
      a.d.z = -0.1;
      a.n.x = 0;
      a.n.y = 0;
      a.n.z = 1;
      a.go = 0.16 + 0.1 * Math.sin(t * 3 + a.seed * 3);
      a.ph += dt * 0.25;
      a.o.jaw = 0.3;
      a.o.pitch = -0.22;
      a.o.touch = 0.5;
      a.o.gaster = -0.15;
    }
    this.grubs.begin();
    for (const a of this.sewers) {
      const c = t * 1.35 + a.k * 2.1,
        k = Math.sin(c),
        y = a.y + 1.5 * Math.sin(t * 0.11 + a.k * 1.7),
        w = this.gapAt(y) / 2 + 0.32,
        x = k * w;
      a.p.x = this.cx + x - 0.12 * Math.sin(t * 0.2 + a.k);
      a.p.y = y - 0.62;
      a.p.z = sheet(0, y) + 0.16;
      a.d.x = 0.75 * Math.cos(c);
      a.d.y = 1;
      a.d.z = 0;
      const l = Math.hypot(a.d.x, 1);
      a.d.x /= l;
      a.d.y /= l;
      a.n.x = 0;
      a.n.y = 0;
      a.n.z = 1;
      a.go = 0.6;
      a.ph += dt * 1.1;
      a.o.jaw = 0.5;
      a.o.touch = 1;
      a.o.pitch = -0.15;
      stand(Q, a.d.x, a.d.y, -0.25, 0, 0, 1);
      const s = a.size;
      this.grubs.add(a.p.x + a.d.x * 0.5 * s, a.p.y + a.d.y * 0.5 * s, a.p.z + 0.13 * s, 0.85, 0.85, 0.85, Q);
    }
    this.grubs.end();
    for (const a of this.walk) {
      a.t -= dt;
      if (a.t < 0) {
        a.t = rnd(0.7, 2.6);
        a.w = rnd(-1, 1);
        a.v0 = Math.random() < 0.25 ? 0 : rnd(1.6, 3.2);
      }
      const x = a.p.x - this.cx,
        s = Math.sign(x) || 1,
        ax = Math.abs(x),
        wide = 11 * Math.pow(Math.max(0.01, Math.cos((((a.p.y - WY) / 12.6) * Math.PI) / 2)), 0.6);
      let wx = a.d.x - a.d.y * a.w * 0.5,
        wy = a.d.y + a.d.x * a.w * 0.5;
      if (ax < 1.6 + this.gap / 2) wx += s * 1.6;
      if (ax > wide - 1.6) wx -= s * 2;
      if (Math.abs(a.p.y - WY) > 8.6) wy -= Math.sign(a.p.y - WY) * 1.6;
      if (a.v0) a.step(dt, this, wx, wy, 0, a.v0, 4);
      else (a.rest(dt), this.snap(a.p, a.n));
    }
  }
  draw(herd) {
    for (const l of [this.staples, this.sewers, this.walk]) for (const a of l) a.draw(herd);
  }
}

/* ---------- the raid ---------- */
const BERRY = [
    [0, 0, 0, 2.9],
    [-4.2, -1.5, -1.1, 2.6],
    [3.9, -2.1, -0.7, 2.7],
    [0.6, -4.7, 0.4, 2.5],
    [-2.2, 2.9, -1.9, 2.2],
  ],
  BY = 53,
  BZ = SZ + 5.2,
  BX = SX;
export class Raid {
  constructor(plant, scene, phone) {
    this.t = 0;
    const g = new T.SphereGeometry(1, 56, 40),
      R = rng(6),
      P = g.attributes.position;
    for (let i = 0; i < P.count; i++) {
      const x = P.getX(i),
        y = P.getY(i),
        z = P.getZ(i),
        d =
          1 -
          0.16 * smooth(0.35, 0, Math.hypot(x, z)) * (y > 0 ? 1 : 0.35) +
          0.012 * noise(x * 4, y * 4, z * 4);
      P.setXYZ(i, x * d, y * d, z * d);
    }
    g.computeVertexNormals();
    const mat = fleshy(
      { color: '#7d0c09', roughness: 0.24, clearcoat: 1, clearcoatRoughness: 0.12 },
      0.3,
      'vec3(1.4,.3,.12)',
      'float sp=smoothstep(.86,.93,ln2(vL*vec2(170.,90.)));float bl=ln2(vL*vec2(6.,5.));diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.36,.05,.015),bl*.65);diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.55,.3,.12),sp*.4);diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.6,.42,.42),smoothstep(.55,.95,ln2(vL*vec2(14.,9.)))*.10);',
    );
    const stalk = new T.MeshStandardMaterial({ color: '#5b6a2a', roughness: 0.7 }),
      top = bend(BY + 8.5, V());
    for (const [x, y, z, r] of BERRY) {
      const m = new T.Mesh(g, mat);
      m.position.set(BX + x, BY + y, BZ + z);
      m.scale.setScalar(r);
      m.rotation.set((R() - 0.5) * 0.5, R() * 6, (R() - 0.5) * 0.5);
      m.castShadow = m.receiveShadow = true;
      scene.add(m);
      const s = new T.Mesh(
        new T.TubeGeometry(
          new T.CatmullRomCurve3([
            new T.Vector3(BX + x, BY + y + r * 0.84, BZ + z),
            new T.Vector3(BX + x * 0.75, BY + y + r + 1.4, BZ + z * 0.7 - 0.4),
            new T.Vector3(BX + x * 0.2, BY + 6.6, BZ - 2.4),
            new T.Vector3(top.x, top.y, top.z),
          ]),
          24,
          0.13,
          7,
        ),
        stalk,
      );
      scene.add(s);
    }
    const f = (x, y, z) => {
      let d = 1e9;
      for (const [a, b, c, r] of BERRY) d = smin(d, Math.hypot(x - BX - a, y - BY - b, z - BZ - c) - r, 0.55);
      return d;
    };
    this.f = f;
    this.ants = Array.from({ length: phone ? 30 : 52 }, () => {
      const a = new Ant('weaver', rnd(0.98, 1.2), Math.random() * 10),
        b = BERRY[(Math.random() * 5) | 0],
        q = rnd(-1.6, 1.6),
        h = rnd(-0.9, 1.1);
      a.p = V(
        BX + b[0] + b[3] * Math.sin(q) * Math.cos(h),
        BY + b[1] + b[3] * Math.sin(h),
        BZ + b[2] + b[3] * Math.cos(q) * Math.cos(h),
      );
      a.d = V(rnd(-1, 1), rnd(-1, 1), rnd(-1, 1));
      this.snap(a.p, a.n);
      a.t = 0;
      return a;
    });
    this.wasps = [];
    for (let i = 0; i < 3; i++) this.send(i * 2.5);
    this.drops = new Lots(scene, new T.SphereGeometry(1, 18, 12), drip, 40);
    this.wet = Array.from({ length: 24 }, () => {
      const b = BERRY[(R() * 5) | 0],
        q = (R() - 0.5) * 2.4,
        h = (R() - 0.35) * 1.6,
        p = V(
          BX + b[0] + b[3] * Math.sin(q) * Math.cos(h),
          BY + b[1] + b[3] * Math.sin(h),
          BZ + b[2] + b[3] * Math.cos(q) * Math.cos(h),
        ),
        n = V();
      this.snap(p, n);
      return { p, n, r: 0.06 + 0.2 * R() * R() };
    });
  }
  send(t = 0) {
    if (this.wasps.length > 6) return;
    const s = Math.random() < 0.5 ? -1 : 1,
      w = new Ant('wasp', rnd(2.5, 2.9), Math.random() * 10);
    w.p = V(BX + s * rnd(15, 19), BY + rnd(2, 9), BZ + rnd(2, 9));
    w.q = V(-s * 5, 0, 0);
    w.state = 'fly';
    w.t = 1.2 + t;
    w.grip = [];
    w.d = V(-s, 0, 0);
    w.goal = V();
    this.pick(w);
    w.str = rnd(5, 9);
    this.wasps.push(w);
  }
  tap() {
    this.send();
  }
  poke() {
    this.send();
  }
  pick(w) {
    const a = this.t * 0.7 + w.seed * 9;
    w.goal.x = BX + 8.5 * Math.cos(a) * rnd(0.6, 1.1);
    w.goal.y = BY + 1 + 4.5 * Math.sin(a * 1.7);
    w.goal.z = BZ + 5 + 2.4 * Math.sin(a * 1.3);
  }
  site(w) {
    const b = BERRY[(Math.random() * 4) | 0],
      q = rnd(-0.75, 0.75),
      h = rnd(0.05, 0.9);
    w.goal.x = BX + b[0] + b[3] * Math.sin(q) * Math.cos(h);
    w.goal.y = BY + b[1] + b[3] * Math.sin(h);
    w.goal.z = BZ + b[2] + b[3] * Math.cos(q) * Math.cos(h);
    this.snap(w.goal, (w.gn = V()));
  }
  snap(p, n) {
    const f = this.f,
      e = 0.06;
    for (let i = 0; i < 2; i++) {
      const d = f(p.x, p.y, p.z),
        a = f(p.x + e, p.y, p.z) - f(p.x - e, p.y, p.z),
        b = f(p.x, p.y + e, p.z) - f(p.x, p.y - e, p.z),
        c = f(p.x, p.y, p.z + e) - f(p.x, p.y, p.z - e),
        l = Math.hypot(a, b, c) || 1;
      n.x = a / l;
      n.y = b / l;
      n.z = c / l;
      p.x -= n.x * d;
      p.y -= n.y * d;
      p.z -= n.z * d;
    }
  }
  update(dt) {
    this.t += dt;
    const t = this.t;
    for (const w of this.wasps) {
      const { p, q, o } = w;
      w.t -= dt;
      o.flap += dt * 74;
      if (w.state === 'fly' || w.state === 'dive' || w.state === 'go') {
        o.wing += (1 - o.wing) * dt * 8;
        o.tuck += ((w.state === 'dive' ? 0.1 : 0.55) - o.tuck) * dt * 4;
        if (w.state === 'fly' && Math.hypot(w.goal.x - p.x, w.goal.y - p.y, w.goal.z - p.z) < 2.4)
          this.pick(w);
        if (w.state === 'fly' && w.t < 0) {
          this.site(w);
          w.state = 'dive';
        }
        const hx = w.goal.x + (w.gn && w.state === 'dive' ? w.gn.x * 0.3 : 0) - p.x,
          hy = w.goal.y + (w.gn && w.state === 'dive' ? w.gn.y * 0.3 : 0) - p.y,
          hz = w.goal.z + (w.gn && w.state === 'dive' ? w.gn.z * 0.3 : 0) - p.z,
          l = Math.hypot(hx, hy, hz) || 1,
          sp = w.state === 'dive' ? Math.min(9, 1.5 + l * 2) : 6.2,
          k = Math.min(1, dt * (w.state === 'dive' ? 5 : 2));
        q.x += ((hx / l) * sp - q.x) * k;
        q.y += ((hy / l) * sp - q.y) * k + Math.sin(t * 5 + w.seed) * dt * 3;
        q.z += ((hz / l) * sp - q.z) * k;
        const d0 = this.f(p.x, p.y, p.z);
        if (w.state !== 'dive' && d0 < 1.4) {
          const n = SN;
          this.grad(p, n);
          q.x += n.x * dt * 30;
          q.y += n.y * dt * 30;
          q.z += n.z * dt * 30;
        }
        p.x += q.x * dt;
        p.y += q.y * dt;
        p.z += q.z * dt;
        const h = Math.hypot(q.x, q.z) || 1,
          kk = Math.min(1, dt * 6),
          bank = (q.x * w.d.z - q.z * w.d.x) * 0.09;
        w.d.x += (q.x / h - w.d.x) * kk;
        w.d.z += (q.z / h - w.d.z) * kk;
        w.d.y += (clamp(q.y / sp, -0.7, 0.7) * 0.6 + 0.28 - w.d.y) * kk;
        w.n.x += (-w.d.z * bank - w.n.x) * kk;
        w.n.y += (1 - w.n.y) * kk;
        w.n.z += (w.d.x * bank - w.n.z) * kk;
        w.go = 0;
        if (w.state === 'dive' && l < 0.42) {
          w.state = 'feed';
          w.t = rnd(5, 9);
          w.grip = [];
          Object.assign(p, w.goal);
          const c = w.gn;
          w.n = V(c.x, c.y, c.z);
          w.d = V(q.x, q.y, 0);
        }
        if (w.state === 'go' && (Math.abs(p.x - BX) > 24 || p.y > BY + 16)) w.gone = true;
      } else if (w.state === 'feed') {
        o.wing *= Math.exp(-dt * 7);
        o.tuck *= Math.exp(-dt * 8);
        o.pitch = -0.32 + 0.1 * Math.sin(t * 8);
        o.gaster = 0.12 * Math.sin(t * 3.4);
        o.jaw = 0.4 + 0.3 * Math.sin(t * 11);
        w.step(dt, this, w.d.x + 0.3 * Math.sin(t + w.seed), w.d.y, w.d.z, 0.25, 1);
        w.grip = w.grip.filter((a) => a.on === w);
        if (w.grip.length >= Math.min(5, w.str)) {
          w.state = 'held';
          w.t = rnd(8, 13);
        } else if (w.t < 0) {
          w.state = Math.random() < 0.35 ? 'go' : 'fly';
          w.t = rnd(4, 9);
          this.loose(w);
          this.pick(w);
          w.goal.y += w.state === 'go' ? 30 : 0;
          o.pitch = 0;
        }
      } else if (w.state === 'held') {
        const s = Math.sin(t * 17 + w.seed),
          z = Math.sin(t * 2.3 + w.seed * 3);
        o.wing = clamp(0.35 + 0.5 * z);
        o.gaster = 0.75 * z;
        o.jaw = 0.8;
        o.yaw = 0.4 * Math.sin(t * 6);
        w.go = 0.8;
        w.ph += dt * 2.2;
        const n = SN;
        this.grad(p, n);
        w.n.x += (n.x + w.d.x * 0.1 * s - w.n.x) * dt * 6;
        w.n.y += (n.y + 0.22 * s - w.n.y) * dt * 6;
        w.n.z += (n.z - w.n.z) * dt * 6;
        w.p.x += s * 0.2 * dt;
        if (w.t < 0) {
          if (w.grip.length > 6) {
            w.state = 'fall';
            w.q = V(rnd(-1, 1), 1.5, 5);
            w.t = 4;
          } else {
            w.state = 'fly';
            w.t = rnd(5, 9);
            this.loose(w);
            this.pick(w);
          }
        }
      } else if (w.state === 'fall') {
        w.q.y -= dt * 7;
        p.x += w.q.x * dt;
        p.y += w.q.y * dt;
        p.z += w.q.z * dt * 0.4;
        o.wing = 0.4;
        o.tuck = Math.min(0.7, o.tuck + dt);
        w.n.x += Math.sin(t * 4) * dt * 3;
        w.d.y -= dt;
        for (const a of w.grip) a.p.y += 0;
        if (p.y < BY - 22) {
          w.gone = true;
          for (const a of w.grip) {
            a.on = null;
            const b = BERRY[3];
            a.p = V(BX + b[0] + rnd(-1, 1), BY + b[1] - 2.2, BZ + b[2]);
            this.snap(a.p, a.n);
          }
        }
      }
    }
    if (this.wasps.some((w) => w.gone)) {
      this.wasps = this.wasps.filter((w) => !w.gone);
    }
    if (this.wasps.length < 3 && Math.random() < dt * 0.3) this.send();
    for (const a of this.ants) {
      const { p } = a;
      a.t -= dt;
      if (a.on) {
        const w = a.on;
        if (!this.wasps.includes(w) || (w.state !== 'feed' && w.state !== 'held' && w.state !== 'fall')) {
          a.on = null;
          a.t = rnd(1, 3);
          continue;
        }
        const b = a.slot,
          n = w.n,
          d = w.d,
          sx = d.y * n.z - d.z * n.y,
          sy = d.z * n.x - d.x * n.z,
          sz = d.x * n.y - d.y * n.x,
          r =
            (0.3 + 0.2 * Math.abs(Math.sin(b))) * w.size +
            0.42 * a.size +
            0.12 * Math.sin(t * 6 + a.seed * 9),
          c = Math.cos(b) * r,
          s = Math.sin(b) * r;
        a.p.x += (w.p.x + d.x * c + sx * s - a.p.x) * Math.min(1, dt * 7);
        a.p.y += (w.p.y + d.y * c + sy * s - a.p.y) * Math.min(1, dt * 7);
        a.p.z += (w.p.z + d.z * c + sz * s - a.p.z) * Math.min(1, dt * 7);
        if (w.state !== 'fall') this.snap(a.p, a.n);
        a.d.x = w.p.x - a.p.x;
        a.d.y = w.p.y - a.p.y;
        a.d.z = w.p.z - a.p.z;
        const l = Math.hypot(a.d.x, a.d.y, a.d.z) || 1;
        a.d.x /= l;
        a.d.y /= l;
        a.d.z /= l;
        a.go = 0.5;
        a.ph -= dt * 1.4;
        a.o.jaw = 0.25;
        a.o.pitch = 0.1;
        a.o.gaster = 0.3 + 0.25 * Math.sin(t * 3 + a.seed);
        continue;
      }
      let foe = null,
        m = 5.2;
      for (const w of this.wasps)
        if ((w.state === 'feed' || w.state === 'held') && w.grip.length < 9) {
          const l = Math.hypot(w.p.x - p.x, w.p.y - p.y, w.p.z - p.z);
          if (l < m) {
            m = l;
            foe = w;
          }
        }
      if (foe && a.t < 1.4) {
        a.o.jaw = 0.7;
        if (m < 0.42 * foe.size + 0.5 * a.size) {
          a.on = foe;
          a.slot =
            Math.atan2(
              (p.x - foe.p.x) * (foe.d.y * foe.n.z - foe.d.z * foe.n.y) +
                (p.y - foe.p.y) * (foe.d.z * foe.n.x - foe.d.x * foe.n.z) +
                (p.z - foe.p.z) * (foe.d.x * foe.n.y - foe.d.y * foe.n.x),
              (p.x - foe.p.x) * foe.d.x + (p.y - foe.p.y) * foe.d.y + (p.z - foe.p.z) * foe.d.z,
            ) + rnd(-0.3, 0.3);
          foe.grip.push(a);
        } else a.step(dt, this, foe.p.x - p.x, foe.p.y - p.y, foe.p.z - p.z, 3.6, 6);
        continue;
      }
      a.o.jaw += (0.2 - a.o.jaw) * dt * 2;
      a.o.gaster *= Math.exp(-dt * 2);
      a.o.pitch *= Math.exp(-dt * 2);
      if (a.t < 0) {
        a.t = rnd(0.8, 3);
        a.w = rnd(-1, 1);
        a.v0 = Math.random() < 0.2 ? 0 : rnd(1.5, 3);
      }
      if (!a.v0) {
        a.rest(dt);
        continue;
      }
      const { d, n } = a,
        x = n.y * d.z - n.z * d.y,
        y = n.z * d.x - n.x * d.z,
        z = n.x * d.y - n.y * d.x;
      a.step(
        dt,
        this,
        d.x + x * a.w * 0.5,
        d.y + y * a.w * 0.5,
        d.z + z * a.w * 0.5 + (p.z < BZ - 1 ? 1.3 : 0),
        a.v0,
        4,
      );
    }
    this.drops.begin();
    for (const w of this.wet) {
      stand(Q, 1, 0, 0, w.n.x, w.n.y, w.n.z);
      this.drops.add(w.p.x, w.p.y, w.p.z, w.r, w.r * 0.55, w.r, Q);
    }
    this.drops.end();
  }
  loose(w) {
    for (const a of w.grip) {
      a.on = null;
      a.t = rnd(1.5, 3);
    }
    w.grip = [];
    w.o.gaster = 0;
    w.o.yaw = 0;
  }
  grad(p, n) {
    const f = this.f,
      e = 0.08,
      a = f(p.x + e, p.y, p.z) - f(p.x - e, p.y, p.z),
      b = f(p.x, p.y + e, p.z) - f(p.x, p.y - e, p.z),
      c = f(p.x, p.y, p.z + e) - f(p.x, p.y, p.z - e),
      l = Math.hypot(a, b, c) || 1;
    n.x = a / l;
    n.y = b / l;
    n.z = c / l;
  }
  draw(herd) {
    for (const w of this.wasps) w.draw(herd);
    for (const a of this.ants) a.draw(herd);
  }
}
const SN = V(0, 1, 0);

/* ---------- the flight, and the one who lands ---------- */
export class Flight {
  reach = 1.1;
  constructor(plant, land, scene, phone) {
    this.t = 0;
    this.s = plant;
    this.land = land;
    const R = rng(90);
    this.top = bend(TOP, V());
    this.air = Array.from({ length: phone ? 150 : 300 }, (_, i) => {
      const q = i % 4 === 0,
        a = new Ant(q ? 'alate' : 'drone', q ? rnd(2.3, 2.7) : rnd(1.35, 1.6), R() * 10);
      a.r = 3 + 24 * R() ** 0.8;
      a.h = R();
      a.b = R() * TAU;
      a.w = (R() < 0.5 ? -1 : 1) * rnd(0.25, 0.6);
      a.o.wing = 1;
      a.o.tuck = 0.4;
      a.o.flap = R() * 9;
      a.v3 = V();
      a.p = V(this.top.x + Math.cos(a.b) * a.r, TOP + 4 + a.h * 34, this.top.z + Math.sin(a.b) * a.r);
      return a;
    });
    this.climb = Array.from({ length: 22 }, (_, i) => {
      const a = plant.put(
        new Ant(i % 3 ? 'drone' : 'alate', i % 3 ? 1.5 : 2.4, R() * 10),
        52 + i * 0.6,
        R() * TAU,
      );
      a.pace = rnd(1.6, 2.4);
      return a;
    });
    this.motes = new Specks(scene, 160, '#ffd9a0');
    const [dx, dz] = PLACE.dig,
      q = (this.queen = new Ant('queen', 3.1, 0.43, dx, dz, -0.9));
    land.snap(q.p, q.n);
    const w = buildWings('queen'),
      P = w.attributes.position,
      K = w.attributes.aKind,
      g = new T.BufferGeometry(),
      wm = new T.MeshPhysicalMaterial({
        color: '#e2cfa8',
        roughness: 0.2,
        transparent: true,
        opacity: 0.55,
        side: T.DoubleSide,
        depthWrite: false,
        iridescence: 1,
        iridescenceIOR: 1.5,
      });
    g.setAttribute('position', P);
    g.setAttribute('normal', w.attributes.normal);
    g.setAttribute('uv', w.attributes.uv);
    const idx = [...w.index.array].filter((_, i, a) => {
      const f = a[i - (i % 3)];
      return K.getX(f) === 0 || K.getX(f) === 2;
    });
    g.setIndex(idx);
    for (const [x, z, r, s] of [
      [2.6, 2.2, 0.7, 3],
      [-2.9, 2.5, 2.6, 3],
      [3.6, -0.8, 4.1, 2.9],
    ]) {
      const m = new T.Mesh(g, wm);
      m.position.set(dx + x, land.y(dx + x, dz + z) + 0.14, dz + z);
      m.rotation.set(0.06, r, 0.05);
      m.scale.setScalar(s);
      m.castShadow = true;
      scene.add(m);
    }
    this.soil = new Specks(scene, 160, '#9a6b42');
  }
  update(dt, u) {
    this.t += dt;
    const t = this.t,
      land = smooth(0.3, 0.6, u),
      cx = this.top.x,
      cz = this.top.z;
    if (u < 0.6) {
      for (const a of this.air) {
        a.b += (a.w * dt * 5) / (4 + a.r * 0.35);
        const wob = Math.sin(t * 0.6 + a.seed * 7),
          gx = cx + Math.cos(a.b) * a.r * (1 + 0.3 * wob) + 5 * Math.sin(t * 0.13),
          gy = TOP + 3 + ((a.h * 36 + t * (0.5 + a.seed * 0.06)) % 38) + 2.2 * wob,
          gz = cz + Math.sin(a.b) * a.r * 0.8,
          v = a.v3,
          k = Math.min(1, dt * 1.6);
        let ax = gx - a.p.x,
          ay = gy - a.p.y,
          az = gz - a.p.z;
        if (Math.abs(ay) > 25) {
          a.p.y = gy;
          ay = 0;
        }
        const l = Math.hypot(ax, ay, az) || 1,
          s = Math.min(8, l * 1.4);
        v.x += ((ax / l) * s - v.x) * k;
        v.y += ((ay / l) * s - v.y) * k;
        v.z += ((az / l) * s - v.z) * k;
        a.p.x += v.x * dt;
        a.p.y += v.y * dt;
        a.p.z += v.z * dt;
        const h = Math.hypot(v.x, v.z) || 1,
          q = Math.min(1, dt * 4);
        a.d.x += (v.x / h - a.d.x) * q;
        a.d.z += (v.z / h - a.d.z) * q;
        a.d.y += (0.45 + v.y * 0.06 - a.d.y) * q;
        a.n.x = -v.z * 0.03 * a.w;
        a.n.y = 1;
        a.n.z = v.x * 0.03 * a.w;
        a.o.flap += dt * (46 + a.seed * 2);
        a.o.gaster = -0.25;
      }
      for (const a of this.climb) {
        if (a.p.y > TOP - 1.2) {
          a.lift = (a.lift || 0) + dt;
          a.o.wing = Math.min(1, a.lift * 1.4);
          a.o.flap += dt * 50;
          a.rest(dt);
          if (a.lift > 1) {
            a.fly = (a.fly || 0) + dt;
            a.p.y += (2 + a.fly * 5) * dt;
            a.p.z += a.fly * 3 * dt;
            a.p.x += Math.sin(a.seed * 9) * a.fly * 4 * dt;
            a.d.y *= 0.98;
            a.n.y += dt * 2;
            a.o.tuck = Math.min(0.45, a.fly);
            if (a.fly > 4) {
              this.s.put(a, 52, a.seed * 5);
              a.lift = a.fly = 0;
              a.o.wing = a.o.tuck = 0;
            }
          }
        } else
          a.step(dt, this.s, 0.3 * Math.sin(t + a.seed * 4), 1, 0.3 * Math.cos(t * 0.8 + a.seed), a.pace, 4);
      }
      if (Math.random() < dt * 14)
        this.motes.add(
          cx + rnd(-18, 18),
          TOP + rnd(4, 32),
          cz + rnd(-2, 34),
          rnd(-0.6, 0.6),
          rnd(-0.2, 0.5),
          rnd(-0.4, 0.4),
          rnd(0.06, 0.18),
          rnd(3, 6),
        );
    }
    if (this.lead) {
      const g = this.guide || (this.guide = new Ant('alate', 2.6, 0.3));
      g.on = smooth(0.34, 0.4, u) * smooth(0.62, 0.57, u);
      const [P, A] = this.lead,
        l = P.distanceTo(A),
        k = 8.5 / l;
      g.p.x = mix(P.x, A.x, k) + 0.9 + 0.5 * Math.sin(t * 1.3);
      g.p.y = mix(P.y, A.y, k) + 0.2 + 0.4 * Math.sin(t * 1.9) + (1 - g.on) * 9;
      g.p.z = mix(P.z, A.z, k);
      g.d.x = (A.x - P.x) / l;
      g.d.y = 0.12;
      g.d.z = (A.z - P.z) / l;
      g.n.x = 0.12 * Math.sin(t * 1.3);
      g.n.y = 1;
      g.n.z = 0.2;
      g.o.wing = 1;
      g.o.flap += dt * 52;
      g.o.tuck = 0.45;
      g.o.gaster = -0.2;
    }
    if (land > 0) {
      const q = this.queen,
        [dx, dz] = PLACE.dig,
        c = t % 5.2;
      q.o.touch = 0.8;
      q.o.jaw = c < 3 ? 0.3 + 0.35 * Math.sin(t * 10) : 0.5;
      q.o.pitch = c < 3 ? -0.42 + 0.1 * Math.sin(t * 5) : 0.1;
      q.o.gaster = -0.12;
      const back = c > 3;
      const gx = dx + (back ? 1.3 : 0) - q.p.x,
        gz = dz + (back ? 1.1 : 0) - q.p.z;
      if (back) {
        q.step(dt, this.land, -0.78, 0, -0.62, 0, 0.5);
        q.p.x += gx * dt * 1.2;
        q.p.z += gz * dt * 1.2;
        this.land.snap(q.p, q.n);
        q.go = 0.7;
        q.ph -= dt * 0.8;
      } else {
        q.step(dt, this.land, -0.78 + 0.3 * Math.sin(t * 1.1), 0, -0.62, 0, 1.5);
        q.p.x += gx * dt * 1.4;
        q.p.z += gz * dt * 1.4;
        this.land.snap(q.p, q.n);
        q.go = 0.45 + 0.3 * Math.sin(t * 7);
        q.ph += dt * 1.5;
        if (Math.random() < dt * 26)
          this.soil.add(
            q.p.x - 1.3,
            q.p.y + 0.15,
            q.p.z - 1.05,
            rnd(-1, 1.4),
            rnd(0.5, 2.2),
            rnd(-0.8, 1.4),
            rnd(0.05, 0.14),
            rnd(0.4, 0.8),
            5,
          );
      }
    }
    this.land_ = land;
    this.u = u;
  }
  draw(herd) {
    if (this.guide?.on > 0.01) this.guide.draw(herd);
    if (this.u < 0.6) {
      for (const a of this.air) a.draw(herd);
      for (const a of this.climb) a.draw(herd);
      this.motes.step(1 / 60, herd.k);
    }
    if (this.land_ > 0) {
      this.queen.draw(herd);
      this.soil.step(1 / 60, herd.k);
    }
  }
}
