/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// A year in a stepwell, from the rim to the bottom.
import copy from './words.js';
import { kite } from './kite.js';
import { start } from './kit/world.js';
import { mix, smooth, rng } from './kit/shape.js';
import { Water } from './kit/nature.js';
import { Birds, Flock } from './kit/life.js';
import { DH, half, carve, well, names, U } from './well.js';
import { mirrored } from './lighter.js';
import { land } from './land.js';
import { gallery } from './gallery.js';
import { folk } from './folk.js';
import { bombs } from './bombs.js';
import { pours } from './pours.js';
import { lamps } from './lamps.js';
import { monsoon } from './monsoon.js';
import { clayWord } from './words-in-clay.js';
import { under } from './under.js';
import { night } from './night.js';
import { TALL, YEAR } from './year.js';
import { X, Y } from './inks.js';

const plan = {
  ...YEAR,
  offset: (w, u, tall) =>
    tall ? [0, 0] : [mix(0.13 * smooth(0.45, 0.95, u), 0.175, smooth(8.6, 8.95, u)), 0], // the wall of words is on the left
  title: (w) =>
    w.word ? { w: names()[0].width + 2, h: 8 } : w.W < w.H * 0.9 ? { w: 1, h: 1 } : { w: 38, h: 13 },
  focus(w, u, d) {
    if (!w.kite || Math.abs(2 - u) > 0.56) return d;
    const z = -X.copy(w.kite.position).applyMatrix4(w.cam.matrixWorldInverse).z;
    if (z < 0.1) return d;
    return mix(d, z, smooth(0.56, 0.26, Math.abs(2 - u)));
  },
  camera(w, P, A, u) {
    day(w, u);
    if (!w.band && w.W >= w.H * 0.9 && w.W < w.H * 1.55 && u > 6.4 && u < 7.42) {
      P.sub(A)
        .multiplyScalar(mix(1, 1.6 / (w.W / w.H), smooth(6.4, 6.8, u)))
        .add(A);
      A.x -= 0.9;
      P.x -= 0.9;
    }
    if (w.band) {
      const q = names()[0],
        h = Math.tan((w.cam.fov * Math.PI) / 360),
        d = Math.max(36, (q.width * 0.56) / ((h * w.W) / w.H));
      P.set(0, 5.5 + (d - 36) * 0.3, -22 + d);
      A.set(0, q.y1 + d * h * 0.6, -22);
      return;
    }
    if (u > 8.6) {
      const k = smooth(8.6, 8.94, u);
      // The same letters return in lamplight, above the last landing on a phone,
      // or over to the right with room beside them for the addresses.
      const aspect = w.W / w.H;
      if (aspect < 0.9) {
        const distance = (names()[0].width * 0.5 + 4.2) / (Math.tan((w.cam.fov * Math.PI) / 360) * aspect);
        P.lerp(X.set(0, -10 + distance * 0.38, -18.5 + distance * 0.93), k);
        A.lerp(Y.set(0, -10 - distance * 0.21, -18.5), k);
      } else {
        P.sub(A)
          .multiplyScalar(mix(1, Math.max(1.08, 1.93 / aspect), k))
          .add(A);
      }
    }
    if (w.W < w.H * 0.9 && !w.band && u < 1) {
      const k = 1 - smooth(0.05, 0.7, u),
        t = (Math.tan((w.cam.fov * Math.PI) / 360) * w.W) / w.H,
        d = (names()[0].width / 2 + 3.1) / t;
      X.set(0, -10 + d * 0.4, -18.5 + d * 0.91);
      P.lerp(X, k);
      A.lerp(Y.set(0, -11, -18.5), k);
    }
  }, // on a phone, stand further back
  band: { u: 0, look: [0, 2.6, -25], pos: [0, 3.4, 14], fov: 26 },

  *build(w) {
    const { look, scene } = w,
      r = rng(9),
      D = w.detail;
    U.uT = w.time;
    const tall = w.narrow && !w.band;
    const [first, ...last] = copy.name
      .normalize('NFD')
      .toUpperCase()
      .replace(/[^A-Z\s]/g, '')
      .split(/\s+/);
    const family = last.join('');
    carve(
      w.word
        ? [{ text: w.word, top: 0, floors: 3, width: w.word.length * 7, weight: 1.45, gap: 1 }]
        : tall
          ? [
              { text: first, top: 0, floors: 5, width: 33, weight: 1.55, gap: 0.62, skip: 1 },
              { text: family, top: 5, floors: 5, width: 23, weight: 1.6, gap: 0.7, skip: 1 },
            ]
          : [
              { text: first, top: 1, floors: 3, width: 36, weight: 1.2, gap: 0.95 },
              { text: family, top: 5, floors: 3, width: 26, weight: 1.25, gap: 1.05 },
            ],
    );
    yield* well(w);
    yield* land(w);
    const mat = w.stoneMat,
      letterMat = w.letterMat,
      flights = w.flights;
    w.birds = new Birds(w, w.phone ? 90 : 190, {
      span: 0.62,
      long: 0.3,
      chord: 0.17,
      body: '#7b8492',
      wing: '#a2aab5',
      tip: '#3a3e47',
      belly: '#8d95a1',
    });
    w.birds.mesh.receiveShadow = false;
    w.birds.mesh.userData.noMirror = true;
    scene.add(w.birds.mesh);
    w.flock = new Flock(w.phone ? 80 : 170, {
      mid: [0, 6, -10],
      spread: 20,
      speed: 8.5,
      ring: 15,
      high: 4,
      room: 1.1,
    });
    w.flock.all.forEach((b, i) => {
      b.home = w.homes[(i * 7) % w.homes.length];
      b.free = 0;
      if (i % 10 < 7) {
        b.p.copy(b.home);
        b.sat = 1;
        b.v.set(Math.sin(i * 5), 0, Math.cos(i * 3));
      }
    });
    const water = (w.water = new Water(w, {
      tone: 1,
      size: [44, 44],
      y: -17,
      deep: [0.012, 0.035, 0.02],
      shallow: [0.05, 0.13, 0.07],
      wave: 0.16,
      scale: 0.5,
      speed: 0.7,
      touch: 22,
      res: w.phone ? 0.5 : 0.6,
      extra:
        'c+=mir*vec3(.10,.13,.10)*uHas*step(vW.y,cameraPosition.y);if(cameraPosition.y<vW.y){vec3 q=refract(-v,-n,1.33);float k=dot(q,q)>0.?1.:0.;vec3 s=mix(vec3(.5,.75,.62),vec3(1.1,1.35,1.1),clamp(q.y,0.,1.))*(1.+1.6*pow(max(dot(q,uSunD),0.),24.));c=mix(uDeep*1.6+uShal*(.3+.5*h),s,k*pow(max(dot(-v,vec3(0.,1.,0.)),0.),1.2));}',
    }));
    scene.add(water.mesh);
    mirrored(w, water, () => half(Math.floor(-water.y / DH)) + 6); // and some way in under the arches
    yield 'open';
    kite(w);
    const { lampsIn } = yield* gallery({ w, scene, mat });
    const { skin, women } = yield* folk({ w, scene, r, flights });
    const { tiles } = yield* bombs({ w, r, water });
    yield* pours({ w, D });
    const { flameG, flameM, clay, cup } = yield* lamps({ w, D, lampsIn });
    yield* monsoon({ w, r, D, water });
    yield* clayWord({ w, r, letterMat, water, tiles });
    yield* under({ w, look, r, D });
    night({ w, r, water, skin, women, flameG, flameM, clay, cup });
  },
  tick(w, dt, u) {
    const t = w.t,
      L = U.uLevel,
      last = names().at(-1),
      base = last && names().length > 1 ? last.y1 : -16,
      dark = u > 8.6 ? 0.1 : 1,
      words = smooth(6.6, 6.95, u) * smooth(7.5, 7.4, u);
    L.value =
      u < 5.4
        ? mix(base - 1.2, -20.6, smooth(0, 3, u))
        : u < 7.42
          ? mix(mix(-20.6, -11.6, smooth(5.5, 6.3, u)), -10.2 + 1.9 * Math.sin(t * 0.3 + 0.6), words)
          : u < 8.6
            ? -8.7
            : base - 0.75;
    w.water.u.uShal.value.set(0.05, 0.13, 0.07).multiplyScalar(dark);
    w.water.u.uDeep.value.set(0.012, 0.035, 0.02).multiplyScalar(dark);
    w.water.u.uWave.value = u > 8.6 ? 0.07 : 0.16;
    w.water.y = w.water.mesh.position.y = L.value;
    U.uWet.value = smooth(5.5, 5.8, u) * mix(1, 0.35, smooth(6.7, 7.1, u)) * smooth(8.8, 8.5, u);
    U.uGreen.value = smooth(5.8, 7, u) * mix(1, 0.3, smooth(8.5, 8.7, u));
    U.uLamp.value = smooth(8.55, 8.7, u);
    U.uSunny.value = u > 7.42 && u < 8.6 ? 1 : smooth(0.5, 6, w.light.sunI) * (u > 8.6 ? 0 : 1);
    for (const c of U.uDyeC.value) c.w = u > 7.42 || u < 6.3 ? 0 : Math.max(0, c.w - dt * 0.012);
    U.uDust.value = smooth(3.5, 4, u) * smooth(5.9, 5.5, u);
    const f = w.flock,
      on = u < 2.4 || (u > 6.7 && u < 7.42);
    w.birds.mesh.visible = on;
    if (on) {
      if (w.rand() < dt * 0.12 && u < 1.8) {
        const h = w.homes[Math.floor(w.rand() * w.homes.length)];
        f.scare(h.x, h.y, h.z, 5);
      }
      f.update(dt, t);
      w.birds.begin();
      f.draw(w.birds);
      w.birds.end();
    }
  },
  tap(w, ray, u) {
    if (u < 1.6) {
      for (const b of w.flock.all)
        if (b.sat && ray.distanceToPoint(b.p) < 6) {
          b.sat = 0;
          b.free = 6 + w.rand() * 8;
          b.v.set(w.rand() - 0.5, 1.4, 0.6 + w.rand()).multiplyScalar(5);
        }
    }
  },
  log(w, u) {
    const d = Math.max(0, Math.round(w.P.y - U.uLevel.value));
    return [
      u < 0.6
        ? 'January'
        : u < 1.6
          ? 'February'
          : u < 2.6
            ? 'March'
            : u < 3.5
              ? 'April'
              : u < 4.6
                ? 'May'
                : u < 5.5
                  ? 'June'
                  : u < 6.6
                    ? 'July'
                    : u < 7.42
                      ? 'August'
                      : u < 8.6
                        ? 'September'
                        : 'November',
      u > 7.42 && u < 8.6 ? 'under the water' : d < 1 ? 'at the water' : d + ' m above the water',
    ];
  },
};

/* The sun crosses the sky as the first flight of steps goes by. */
function day(w, u) {
  const k = 1 - smooth(0.7, 1.25, u),
    L = w.light;
  if (w.band) return;
  const sunAt = mix(-0.56, 0.68, smooth(0, 1, u));
  if (k <= 0) return;
  const s = sunAt,
    side = Math.abs(s),
    az = Math.sign(s) * mix(14, 76, side),
    el = mix(56, 21, Math.pow(side, 1.3)),
    a = (mix(L.sun[0], az, k) * Math.PI) / 180,
    e = (mix(L.sun[1], el, k) * Math.PI) / 180,
    low = smooth(0.55, 1, side) * k;
  w.dir.set(Math.sin(a) * Math.cos(e), Math.sin(e), Math.cos(a) * Math.cos(e));
  w.look.skyU.uSun.value.copy(w.dir);
  w.look.U.uSunD.value.copy(w.dir);
  w.sun.color.setRGB(1, mix(L.sunC[1], 0.68, low), mix(L.sunC[2], 0.38, low));
  w.sun.intensity = L.sunI * mix(1, 0.92, low);
}
if (TALL)
  for (const r of plan.routes)
    for (const k of r.keys) {
      if (k[0] < 0.6 || k[0] >= 9) k[3] = 62;
      const o = {
        7: [
          [0.6, -4.8, 10.4],
          [0, -11.4, -9],
        ],
        7.3: [
          [0.4, -5.4, 9],
          [0, -11.6, -9],
        ],
        8: [
          [-1, -13.6, 7],
          [-3, -17, -13],
        ],
        8.4: [
          [-1, -14.4, 6],
          [-2, -16.4, -12],
        ],
        9: [
          [0, 9, 35],
          [0, -18.5, -16],
        ],
        9.5: [
          [0, 10, 36],
          [0, -18.5, -16],
        ],
        10: [
          [0, 11, 38],
          [0, -17, -16],
        ],
      }[k[0]];
      if (o) {
        if (o[0]) k[1] = o[0];
        k[2] = o[1];
      }
    } // on a phone the words lie under the picture, so the picture looks lower
start(plan);
