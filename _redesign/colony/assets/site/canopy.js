/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// Up the plant: a herd, a tailor's shop, a raid, and the wedding flight.
import * as T from './kit/three.min.js';
import { clamp, mix, smooth, rng, noise, TAU } from './shape.js';
import { stand } from './insects.js';
import { leafy, dirt } from './look.js';
import { PLACE, leafGeo } from './land.js';
import { Ant } from './ants.js';
import { levels } from './lighter.js';
import { Lots } from './nest.js';
import { Specks } from './field.js';

export const Q = [0, 0, 0, 1],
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
export const drip = new T.MeshPhysicalMaterial({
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
export function fleshy(o, glow = 0.3, tint = 'vec3(1.,.45,.2)', fine = '') {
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
    const cone = new T.ConeGeometry(0.011, 1, 4, 1, true).translate(0, 0.5, 0),
      pale = new T.MeshStandardMaterial({
        color: '#f4f0dc',
        roughness: 0.4,
        emissive: '#8a8468',
        emissiveIntensity: 0.25,
      }),
      hair = Array.from({ length: 5 }, () => new Lots(G, cone, pale, 2600, false)), // by height, so that only those near are drawn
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
      hair[Math.floor(((y - 8) / (TOP - 8)) * 4.99)].add(
        c.x + Math.sin(a) * r,
        y,
        c.z + Math.cos(a) * r,
        1,
        l,
        1,
        [q.x, q.y, q.z, q.w],
      );
    }
    for (const h of hair) h.settle();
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
      levels([new T.SphereGeometry(1, 8, 6), new T.SphereGeometry(1, 5, 3)]),
      new T.MeshStandardMaterial({ color: '#e0a10c', roughness: 0.7 }),
      420,
    );
    for (let i = 0; i < 420; i++) {
      const r = Math.sqrt(i / 420) * 1.75,
        a = i * 2.39996;
      eye.add(top.x + Math.cos(a) * r, TOP + 0.75 - r * r * 0.16, top.z + Math.sin(a) * r, 0.1, 0.17, 0.1);
    }
    eye.settle();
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
      const { p, n } = a;
      let up = 0,
        side = 0,
        v = a.pace;
      a.wait -= dt;
      a.swing = (a.swing || a.seed * 9) + dt;
      const tx = n.z,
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
