/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// The light through the day, and which parts of the court the sun reaches.
import { state } from './state.js';
import { mix, smooth } from './kit/shape.js';
import { XM } from './court.js';
import { S } from './stone.js';
import { view } from './air.js';
import { slow, still, V } from './page.js';
import { LAST, look, r, scene, sunCam, sunT } from './stage.js';
import { C, A, tall, water, dome, wetair, fly, airy } from './built.js';

/* the hours. sun: where it stands. gap: where the hole in the leaves lets it land, how wide, how soft, how much of the sky is open */
export const HOUR = [
  {
    sun: [-0.8, 0.46, 0.34],
    c: [27, 21, 13.5],
    sky: [0.26, 0.39, 0.5],
    low: [0.036, 0.05, 0.034],
    gap: [-0.75, 3.7, 1.0],
    size: 11.4,
    soft: 1.8,
    open: 0,
    wet: 0.16,
    rain: 0,
    dust: 0.55,
    exp: 1.16,
    stars: 0,
    dusk: 0,
    fire: 0,
    fly: 0,
    blur: 0.3,
    fog: [0.1, 0.13, 0.12, 0.006],
  },
  {
    sun: [0.36, 0.86, 0.36],
    c: [12.5, 11, 8.6],
    sky: [0.42, 0.54, 0.58],
    low: [0.05, 0.068, 0.034],
    gap: [-0.5, 2.0, 0.7],
    size: 11,
    soft: 1.8,
    open: 0,
    wet: 0.3,
    rain: 0,
    dust: 0.4,
    exp: 1.0,
    stars: 0,
    dusk: 0,
    fire: 0,
    fly: 0,
    blur: 0.3,
    fog: [0.12, 0.15, 0.13, 0.006],
  },
  {
    sun: [0.45, 0.7, 0.55],
    c: [1.5, 1.6, 1.6],
    sky: [0.62, 0.7, 0.74],
    low: [0.055, 0.072, 0.05],
    gap: [6, 2.4, 1.8],
    size: 30,
    soft: 5,
    open: 0.8,
    wet: 0.9,
    rain: 1,
    dust: 0.4,
    exp: 1.18,
    stars: 0,
    dusk: 0,
    fire: 0,
    fly: 0,
    blur: 0.3,
    fog: [0.22, 0.28, 0.28, 0.012],
  },
  {
    sun: [-0.72, 0.42, 0.55],
    c: [11, 7.4, 3.9],
    sky: [0.3, 0.36, 0.42],
    low: [0.04, 0.046, 0.026],
    gap: [XM, 1.0, 1.0],
    size: 10,
    soft: 2.2,
    open: 0,
    wet: 0.72,
    rain: 0.1,
    dust: 0.6,
    exp: 1.12,
    stars: 0,
    dusk: 0.1,
    fire: 0,
    fly: 0,
    blur: 0.3,
    fog: [0.12, 0.13, 0.13, 0.01],
  },
  {
    sun: [0.86, 0.26, 0.44],
    c: [9.5, 4.3, 1.5],
    sky: [0.2, 0.2, 0.31],
    low: [0.03, 0.03, 0.028],
    gap: [1.6, 2.6, 0.8],
    size: 13,
    soft: 2.4,
    open: 0,
    wet: 0.45,
    rain: 0,
    dust: 0.62,
    exp: 1.22,
    stars: 0.12,
    dusk: 1,
    fire: 0.55,
    fly: 1,
    blur: 0.3,
    fog: [0.12, 0.08, 0.09, 0.008],
  },
  {
    sun: [-0.58, 0.62, 0.53],
    c: [1.5, 1.9, 2.7],
    sky: [0.01, 0.017, 0.042],
    low: [0.004, 0.006, 0.008],
    gap: [-0.4, 4.2, 1.0],
    size: 14,
    soft: 2.0,
    open: 0.04,
    wet: 0.5,
    rain: 0,
    dust: 0.5,
    exp: 1.9,
    stars: 1,
    dusk: 0,
    fire: 1,
    fly: 0.35,
    fog: [0.004, 0.007, 0.016, 0.01],
    blur: 0.05,
  },
];
export const NOW = {};
state.live = !still && !slow;
const mixed = (a, b, k) => (Array.isArray(a) ? a.map((v, i) => mix(v, b[i], k)) : mix(a, b, k)),
  X = V(),
  Y = V(),
  Z = V(),
  wasSun = V();
export function hour() {
  const i = Math.min(LAST, Math.floor(state.u)),
    j = Math.min(LAST, i + 1),
    f = smooth(0.08, 0.92, state.u - i);
  for (const k in HOUR[0]) NOW[k] = mixed(HOUR[i][k], HOUR[j][k], f);
  const creep = state.live ? Math.sin(state.time * 0.05) : 0;
  Z.set(...NOW.sun);
  Z.applyAxisAngle(X.set(0, 1, 0), creep * 0.1).normalize();
  S.uSun.value.copy(Z);
  X.set(0, 1, 0).cross(Z).normalize();
  Y.crossVectors(Z, X);
  S.uGapU.value.copy(X);
  S.uGapV.value.copy(Y);
  S.uGapO.value.set(...NOW.gap);
  S.uGap.value.set(NOW.size, NOW.soft, NOW.open, 0);
  S.uSunC.value.set(...NOW.c);
  S.uSky.value.set(...NOW.sky);
  S.uLow.value.set(...NOW.low);
  S.uWet.value = NOW.wet;
  S.uRain.value = NOW.rain;
  S.uT.value = state.time;
  view.uDust.value = NOW.dust;
  view.uStars.value = NOW.stars;
  view.uDusk.value = NOW.dusk;
  A.fire.value = NOW.fire;
  fly.material.uniforms.uFly.value = NOW.fly;
  fly.visible = NOW.fly > 0.01;
  wetair.visible = NOW.rain > 0.01;
  look.lens.exposure = NOW.exp;
  look.lens.blur = NOW.blur;
  look.lens.fog = NOW.fog;
  const flick = state.live
    ? 0.86 +
      0.1 * Math.sin(state.time * 9.1) * Math.sin(state.time * 5.3) +
      0.06 * Math.sin(state.time * 13.7)
    : 0.9;
  A.bowls.forEach((p, i) =>
    S.uFire.value[i].set(p.x, 1.1, p.z + 0.12, NOW.fire * 3.2 * (i ? 1.7 - flick : flick)),
  );
  S.uFire.value[2].set(XM, 1.35, 1.7, state.spark);
  if (wasSun.distanceToSquared(Z) > 2e-5) {
    state.dirty = true;
  }
}

export function shade() {
  state.dirty = false;
  wasSun.copy(S.uSun.value);
  const c = V(0, 3, 1.6);
  sunCam.position.copy(c).addScaledVector(S.uSun.value, 24);
  sunCam.up.set(0, 1, 0);
  sunCam.lookAt(c);
  const R = tall ? 6.6 : 8.6;
  sunCam.left = -R;
  sunCam.right = R;
  sunCam.top = 6.2;
  sunCam.bottom = -6.2;
  sunCam.updateProjectionMatrix();
  sunCam.updateMatrixWorld();
  S.uShM.value.multiplyMatrices(sunCam.projectionMatrix, sunCam.matrixWorldInverse);
  const was = C.all.map((m) => m.visible),
    hid = [dome, water, ...airy, ...A.airy].filter((m) => m.visible);
  for (const m of hid) m.visible = false;
  for (const m of C.all) {
    m.material = m.lit.dark;
    if (!m.casts) m.visible = false;
  }
  r.setRenderTarget(sunT);
  r.clear();
  r.render(scene, sunCam);
  r.setRenderTarget(null);
  C.all.forEach((m, i) => {
    m.material = m.lit;
    m.visible = was[i];
  });
  for (const m of hid) m.visible = true;
}
