/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// The size of the pictures, and what happens in one frame.
import { dig } from './state.js';
import {
  lite,
  pinned,
  still,
  r,
  canvas,
  u,
  cam,
  q,
  PI,
  soft,
  any,
  dust,
  grain,
  mHeights,
  scene,
  lying,
  mCast,
  mReach,
  mLight,
  air,
  land,
  hues,
  layers,
  gl,
} from './stage.js';
import { clamp, mix } from '../kit/shape.js';
import * as T from '../kit/three.min.js';
import { target, pass, NS, NT } from './ground.js';
import { todo, hopping } from './moves.js';
import { work } from './hands.js';
import { spelling, uncover } from './letters.js';
import { crewing } from './crew.js';
import { animals } from './beasts.js';
import { studio } from './studio.js';
import { wind } from './wind.js';
import { beetle } from './beetle.js';
import { bake } from './plan.js';

/* ---- size of the pictures ---- */
export function size() {
  dig.CH = Math.min(dig.D, Math.ceil(dig.H * (lite ? 1.06 : 1.2)));
  dig.pr = clamp(Math.max(devicePixelRatio || 1, dig.small ? 1 : 1.35), 1, 2) * dig.scale;
  if ((pinned || still) && !lite) dig.pr = Math.max(dig.pr, 1.5);
  // Lighting the current view has several full-size intermediate buffers.
  // Keep their combined size under control when an external screen is attached.
  const area = dig.CH * dig.W;
  const pixels = lite ? (pinned ? 850000 : still ? 490000 : 340000) : 3000000;
  dig.pr = Math.min(dig.pr, Math.sqrt(pixels / Math.max(1, area)));
  r.setDrawingBufferSize(dig.W, dig.CH, dig.pr);
  canvas.style.width = dig.W + 'px';
  canvas.style.height = dig.CH + 'px';
  const w = canvas.width,
    h = canvas.height;
  if (!dig.G2) {
    dig.G2 = new T.WebGLRenderTarget(w, h, {
      count: 2,
      type: T.HalfFloatType,
      format: T.RGBAFormat,
      minFilter: T.NearestFilter,
      magFilter: T.NearestFilter,
      depthBuffer: true,
      generateMipmaps: false,
    });
    dig.G2.textures[1].type = T.UnsignedByteType;
  } else dig.G2.setSize(w, h);
  const cut = lite ? (pinned ? 3 : Math.max(3, 1.8 / dig.pr)) : 2,
    a = Math.round(dig.W / cut),
    b = Math.round(dig.CH / cut);
  if (!dig.Hm) {
    dig.Hm = target(a, b, {
      minFilter: T.LinearMipmapLinearFilter,
      generateMipmaps: true,
    });
    dig.Rm = target(a, b);
  } else {
    dig.Hm.setSize(a, b);
    dig.Rm.setSize(a, b);
  }
  const mask = !lite || pinned ? 0.75 : Math.min(0.62, dig.pr),
    mw = Math.round(dig.W * mask),
    mh = Math.round(dig.CH * mask);
  if (!dig.mask)
    dig.mask = new T.WebGLRenderTarget(mw, mh, {
      depthBuffer: false,
      minFilter: T.LinearFilter,
      magFilter: T.LinearFilter,
    });
  else dig.mask.setSize(mw, mh);
  u.uG0.value = dig.G2.textures[0];
  u.uG1.value = dig.G2.textures[1];
  u.uH.value = dig.Hm.texture;
  u.uReach.value = dig.Rm.texture;
  u.uMask.value = dig.mask.texture;
  u.uPix.value.setScalar(dig.pr);
  cam.right = dig.W;
}
/* ---- every frame ---- */
function sun() {
  const c = still || (pinned && !q.has('sun')) ? 0.0 : (1 - Math.cos((dig.t / 150) * PI)) / 2,
    a = mix(2.42, 1.02, c),
    e = mix(0.43, 0.66, Math.sin(PI * c));
  u.uSun.value.set(Math.cos(a) * Math.cos(e), Math.sin(a) * Math.cos(e), Math.sin(e));
  const w = Math.sin(PI * c);
  u.uSunC.value.set(mix(2.95, 3.0, w), mix(2.42, 2.72, w), mix(1.74, 2.2, w));
}
export function tick(dt, real = dt, render = true) {
  dig.t += dt;
  u.uT.value = dig.t;
  dig.y = scrollY;
  for (let i = todo.length - 1; i >= 0; i--) {
    todo[i][0] -= dt;
    if (todo[i][0] < 0) todo.splice(i, 1)[0][1]();
  }
  sun();
  const O = dig.G.u.uOpen.value;
  for (let i = 0; i < dig.tops.length; i++) {
    const seen = dig.tops[i] < dig.y + dig.H * 1.12;
    if (dig.opens[i] < -1e3 && seen) dig.opens[i] = -160;
    if (dig.opens[i] > -1e3 && dig.opens[i] < 1e5) {
      const v = (dig.W + 700) / (i ? 0.95 : 1.15);
      dig.opens[i] += Math.min(280, v * real);
      const f = dig.opens[i];
      if (f < dig.W + 160 && !still) {
        const a = Math.max(dig.y, dig.tops[i]),
          b = Math.min(dig.y + dig.H, dig.tops[i + 1] ?? dig.D);
        if (b > a)
          for (let j = 0; j < (soft ? 3 : 9); j++) {
            const py = mix(a, b, any()),
              big = any() < 0.16;
            dust.add(
              f - any() * 90,
              -py,
              4 + any() * 20,
              300 + any() * 420,
              (any() - 0.5) * 160,
              any() * 120,
              big ? 30 : 0.7 + any() * 1.4,
              0.5 + any() * 0.7,
              grain[i],
              big ? 1 : 0,
            );
          }
      }
      if (f > dig.W + 1100) dig.opens[i] = 1e6;
    }
    O[i] = dig.opens[i];
  }
  dig.G.u.uUp.value = dig.up;
  work(dt);
  hopping(dt);
  spelling(dt);
  crewing(dt);
  animals(dt);
  studio(dt);
  wind(dt);
  beetle(dt);
  // A reduced-motion action can skip its intermediate GPU frames. The
  // final step bakes every moved find, then settles and paints the result.
  dust.step(dt, dig.up);
  if (!render) return;
  if (dig.lost) {
    dig.lost = false;
    bake();
    uncover();
  }
  dig.y0 = clamp(Math.round(dig.y - (dig.CH - dig.H) / 2), 0, Math.max(0, dig.D - dig.CH));
  dig.G.settle(real, dig.y0 - 60, dig.y0 + dig.CH + 60, soft ? 2 : 3);
}
export const parts = {
  height: () => pass(r, mHeights, dig.Hm),
  finds: () => {
    r.setRenderTarget(dig.G2);
    r.setClearColor(0, 0);
    r.clear();
    r.render(scene, cam);
  },
  shadows: () => {
    lying.visible = false;
    scene.overrideMaterial = mCast;
    r.setRenderTarget(dig.mask);
    r.clear();
    r.render(scene, cam);
    scene.overrideMaterial = null;
    lying.visible = true;
  },
  reach: () => pass(r, mReach, dig.Rm),
  light: () => pass(r, mLight, null),
  dust: () => r.render(air, cam),
};
export function draw() {
  const jx = dig.shake > 0.01 ? (any() - 0.5) * 14 * dig.shake : 0;
  dig.y0 = clamp(Math.round(scrollY - (dig.CH - dig.H) / 2), 0, Math.max(0, dig.D - dig.CH));
  cam.top = -dig.y0;
  cam.bottom = -(dig.y0 + dig.CH);
  cam.left = 0;
  cam.right = dig.W;
  cam.updateProjectionMatrix();
  u.uView.value.set(dig.y0, dig.CH);
  {
    let z = 0;
    for (const s of land.uStep.value) if (s.y && s.x < dig.y0 + dig.CH / 2) z -= s.y;
    u.uBase.value = z;
    let k0 = 0,
      top = 0,
      n = 0;
    land.uStep.value.forEach((s, i) => {
      if (!s.y) return;
      if (s.x + s.z * 1.3 < dig.y0) {
        k0 = i + 1;
        top -= s.y;
      } else if (s.x - s.z * 1.3 < dig.y0 + dig.CH && n < 2) u.uNear.value[n++].copy(s);
    });
    while (n < 2) u.uNear.value[n++].set(0, 0, 1, 0);
    u.uTop.value.set(top - z, k0);
    for (let i = 0; i < 3; i++) {
      const k = Math.min(NS - 1, k0 + i);
      u.cSand.value[i] = hues[0][k];
      u.cEarth.value[i] = hues[1][k];
      u.cRock.value[i] = hues[2][k];
      u.uSlab.value.setComponent(i, layers[k].slab);
    }
    let lo = NT,
      hi = 0;
    dig.tagged.forEach((g, i) => {
      if (g.y + g.h / 2 + 40 > dig.y0 && g.y - g.h / 2 - 40 < dig.y0 + dig.CH) {
        lo = Math.min(lo, i);
        hi = Math.max(hi, i + 1);
      }
    });
    u.uTags.value.set(lo, hi);
  }
  u.uS.value = dig.G.S[0].texture;
  for (const k in parts) parts[k]();
  canvas.style.transform = `translate(${jx}px,${dig.y0 + jx * 0.6}px)`;
  if (pinned) gl.finish();
}
