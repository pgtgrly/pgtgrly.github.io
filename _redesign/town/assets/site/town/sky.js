/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// What passes over the streets: the metro, birds, strings of bulbs and rain.
import { lampLit, U, V, at, ball, box, paint, join, clamp, mix, TAU, T } from './make.js';
import { Many } from '../kit/geo.js';
import { person, Birds, Flock } from '../kit/life.js';
import { Sparks } from '../kit/nature.js';
import { F } from './plan.js';
import { fewerRings, shadowInSight } from './spare.js';

export function* sky(town, life) {
  const {
    L,
    scene,
    small,
    r,
    out,
    loops,
    fleet,
    up,
    mob,
    brolly,
    shade,
    walkers,
    cross,
    V1,
    busy,
    act,
    VA,
    kiteM,
    sparksMesh,
    moo,
    game,
  } = life;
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
    const tr = (town.train = shadowInSight(new T.Mesh(join(parts), town.glossy)));
    tr.castShadow = tr.receiveShadow = true;
    scene.add(tr);
    const { z, y, x0, x1 } = town.metro,
      st = (town.platform[0] + town.platform[1]) / 2,
      A = Math.max(x0 + 28, -190),
      B = Math.min(x1 - 28, 190);
    let k = 9.5,
      way = 1;
    tr.position.set(st, y, z);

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
    fewerRings(pig);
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
    life.kn = 0;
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
