/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// The year: every stop has its own season and its own hour. Light, leaves, blossom and snow all follow one number, 0 to 4.
import * as T from './kit/three.min.js';
import { clamp, mix, smooth } from './kit/shape.js';
import { V } from './kit/geo.js';
import { along } from './world.js';

const WHEN = [0, 0.85, 1.5, 2.36, 3.3, 4]; // the season at each stop
/* [time of year, how high the sun is, its colour and strength, the sky above, the sky low down, how much light comes from the sky, exposure] */
const LIGHT = [
  [0, 27, [1, 0.86, 0.69], 5.6, [0.26, 0.4, 0.66], [0.84, 0.8, 0.76], 0.62, 1.0],
  [0.9, 40, [1, 0.93, 0.8], 5.6, [0.16, 0.34, 0.68], [0.6, 0.76, 0.9], 0.66, 0.96],
  [1.5, 15, [1, 0.5, 0.3], 1.5, [0.07, 0.11, 0.27], [0.42, 0.26, 0.3], 0.42, 1.12],
  [1.75, 20, [1, 0.68, 0.44], 3.6, [0.2, 0.28, 0.5], [0.8, 0.62, 0.5], 0.55, 1.0],
  [2.35, 22, [1, 0.74, 0.46], 6.6, [0.3, 0.38, 0.58], [0.95, 0.76, 0.56], 0.58, 1.0],
  [3.2, 21, [1, 0.88, 0.78], 5.2, [0.34, 0.5, 0.76], [0.74, 0.83, 0.96], 0.86, 0.98],
  [3.7, 21, [1, 0.8, 0.62], 5.0, [0.3, 0.42, 0.66], [0.86, 0.8, 0.8], 0.7, 0.97],
  [4, 21, [1, 0.62, 0.36], 7.6, [0.2, 0.27, 0.52], [1.1, 0.62, 0.42], 0.62, 1.0],
];
export const AZIMUTH = (219 * Math.PI) / 180;
const EXPOSURE = 0.86,
  LONG = 18, // seconds for a whole year, seen from the seat
  /* and how far into the year it is after so much of that time: quick between the seasons, slower in them */
  CLOCK = [
    [0, 0],
    [0.1, 0.22],
    [0.3, 0.95],
    [0.42, 1.55],
    [0.55, 2.35],
    [0.65, 2.84],
    [0.73, 3.16],
    [0.88, 3.4],
    [1, 4],
  ],
  SKIES = 10; // how many skies are kept for reflections

const between = (s, a, b, c, d) => smooth(a, b, s) * (1 - smooth(c, d, s));
const blend = (a, b, k) =>
  a.map((v, j) => (Array.isArray(v) ? v.map((x, n) => mix(x, b[j][n], k)) : mix(v, b[j], k)));
// what a list of [when, …] says at a moment in between
const read = (list, s) => {
  let i = 0;
  while (i < list.length - 2 && s > list[i + 1][0]) i++;
  const a = list[i],
    b = list[i + 1];
  return blend(a, b, clamp((s - a[0]) / (b[0] - a[0])));
};

const light = (s) => read(LIGHT, s),
  STILLS = [null, 0.4, 1, 2.35, 3.25], // the seasons one after another, for people who want nothing to move
  DAYS = LIGHT.filter(([s]) => s !== 1.5 && s !== 1.75); // the year without its one long evening

export class Year {
  constructor(w) {
    this.w = w;
    this.dir = V();
    this.passing = -1; // seconds into a year that is going by, or -1
    this.wait = 0; // seconds until it starts
    this.snow = 0;
    this.airs = [];
    this.page = 0; // which of the stills is up
    const sun = (this.sun = new T.DirectionalLight('#fff', 5)),
      map = w.spare ? 768 : w.phone || w.band ? 1024 : 1536;
    this.aim = new T.Object3D();
    sun.target = this.aim;
    sun.castShadow = true;
    sun.shadow.mapSize.set(map, map);
    sun.shadow.bias = -0.0004;
    sun.shadow.radius = w.phone ? 2 : 1.5;
    w.scene.add(sun, this.aim, w.look.sky());
    w.look.dome.visible = false;
  }
  // how high the sun stands at a stop, for whoever wants to throw a shade there
  height(stop) {
    return (light(WHEN[stop])[1] * Math.PI) / 180;
  }
  // from the seat: let a whole year go by, softly, so many seconds from now
  pass(wait = 0) {
    if (this.passing >= 0) return;
    this.passing = 0;
    this.wait = wait;
  }
  next() {
    this.page = (this.page + 1) % STILLS.length;
  }
  get left() {
    return this.passing < 0 ? 0 : LONG - this.passing;
  }

  /* one moment */
  step(dt) {
    const { w } = this,
      U = w.sand.u;
    let s = w.band ? +(w.canvas.dataset.season || 0) : along(WHEN, w.u),
      evening = 0; // the year goes by in the light of the evening you sit down in
    if (this.page && w.u > w.stops - 1.4) s = STILLS[this.page];
    if (this.wait > 0) this.wait -= dt;
    else if (this.passing >= 0) {
      this.passing += dt * (w.u < w.stops - 1.4 ? 6 : 1);
      if (this.passing >= LONG) this.passing = -1;
      else {
        const k = this.passing / LONG;
        s = read(CLOCK, k)[1];
        evening = 1 - 0.8 * smooth(0, 0.14, k) * (1 - smooth(0.84, 1, k));
      }
    }
    this.now = s;
    w.uBloom.value = Math.max(1 - smooth(0.3, 0.72, s), smooth(3.7, 3.98, s));
    w.uLeaf.value = between(s, 0.4, 0.95, 2.45, 2.95);
    U.uSeas.value = s;
    this.cover(0.46 * between(s, 2.86, 3.2, 3.42, 3.82));
    w.petals = Math.max(
      between(s, 0.02, 0.3, 0.75, 1.25),
      0.42 * (1 - smooth(0, 0.3, s)),
      0.42 * smooth(3.85, 4, s),
    );
    w.leaves = between(s, 1.95, 2.35, 2.8, 3.12);
    w.snowing = between(s, 2.76, 2.96, 3.36, 3.62);
    w.dusk = between(s, 1.18, 1.42, 1.56, 1.72) * (evening ? 0 : 1);
    this.shine(evening ? blend(read(DAYS, s), light(4), evening) : light(s), s);
  }
  // new snow covers old marks, but not the words
  cover(depth) {
    const { sand } = this.w;
    if (depth > this.snow + 0.004) {
      sand.settle(clamp((depth - this.snow) * 5));
      this.snow = depth;
    } else if (depth < this.snow) this.snow = depth;
    sand.u.uSnow.value = depth;
  }
  shine(L, s) {
    const { w, dir, sun } = this,
      { look, sand } = w,
      a = (L[1] * Math.PI) / 180;
    dir.set(Math.sin(AZIMUTH) * Math.cos(a), Math.sin(a), Math.cos(AZIMUTH) * Math.cos(a));
    look.skyU.uSun.value.copy(dir);
    look.skyU.uTime.value = w.t;
    const key = Math.round((s / 4) * SKIES);
    if (this.key !== key && this.passing < 0) {
      this.key = key;
      this.sky(light((key / SKIES) * 4));
      w.scene.environment = this.air(key);
    }
    this.sky(L);
    w.scene.environmentIntensity = L[6];
    sun.color.setRGB(...L[2]);
    sun.intensity = L[3];
    look.U.uSunD.value.copy(dir);
    look.U.uSunC.value.set(...L[2]);
    sand.u.uSunH.value.copy(dir);
    look.lens.exposure = L[7] * EXPOSURE;
    w.light = L;
  }
  // the light from all round at one hour. Without a graphics card a small picture of the sky has to do
  air(key) {
    const { look, quick } = this.w;
    if (!quick) return look.envFor(key);
    look.pm._setSize = () => (look.pm._cubeSize = 64); // three would never go below 256
    return (this.airs[key] ??= look.pm.fromScene(look.es, 0.02, 0.1, 100).texture);
  }
  sky(L) {
    const S = this.w.look.skyU;
    S.uZen.value.set(...L[4]);
    S.uHor.value.set(...L[5]);
    S.uLow.value.set(0.42, 0.36, 0.28);
    S.uGlow.value.set(L[2][0] * 0.8, L[2][1] * 0.55, L[2][2] * 0.35);
    S.uDisc.value.set(9, 7.5, 5.5);
    S.uCloud.value.set(0.42, 1.1, 0.004, 0.85);
    S.uCloudC.value.set(1.1, 1.02, 0.94);
    S.uCloudD.value.set(...L[5].map((v) => v * 0.72));
  }
  // the shadows cover what you see and no more
  shade(sit) {
    const { w, sun, aim, dir } = this,
      half = w.band ? 9 : Math.max(8.5, w.span * 0.62 + 5 * sit),
      c = sun.shadow.camera;
    aim.position.set(0, 0, w.zc - 5 * sit);
    sun.position.copy(dir).multiplyScalar(40).add(aim.position);
    if (c.right !== half) {
      Object.assign(c, { left: -half, right: half, top: half, bottom: -half, near: 1, far: 80 });
      c.updateProjectionMatrix();
    }
    sun.shadow.normalBias = half * 0.001;
  }
}
