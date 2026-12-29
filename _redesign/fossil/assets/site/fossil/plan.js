/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// Where everything goes: one pixel of the page is one unit of ground, so the words on the page say where the finds lie.
import { dig } from './state.js';
import {
  lying,
  onGround,
  over,
  loose,
  root,
  land,
  r,
  whole,
  $$,
  lite,
  pinned,
  PI,
  u,
  mTall,
  scene,
  $,
} from './stage.js';
import * as T from '../kit/three.min.js';
import { Rig } from './walker.js';
import { NT, Ground } from './ground.js';
import { fill } from './finds.js';
import { size } from './frame.js';
import { clearMoves } from './moves.js';
import * as made from './tools.js';

dig.G2 = null;
dig.Hm = null;
dig.Rm = null;
dig.mask = null;
dig.up = 1;
export const page = (el) => {
  const b = el.getBoundingClientRect();
  return {
    x: b.left + b.width / 2,
    y: b.top + scrollY + b.height / 2,
    w: el.offsetWidth,
    h: el.offsetHeight,
  };
};
export const layerAt = (py) => {
  let k = 0;
  for (let i = 1; i < dig.tops.length; i++) if (py > dig.tops[i]) k = i;
  return k;
};
export const put = (g, x, py, z = 0, group = lying) => {
  const m = new T.Mesh(g, group === lying ? onGround : over);
  m.position.set(x, -py, z);
  m.frustumCulled = true;
  group.add(m);
  return m;
};
/* ---- laying it all out ---- */
export const cache = {};
dig.bom = null;
dig.word = null;
dig.big = null;
dig.shells = [];
dig.tagged = [];
dig.lettersAt = null;
export const quiet = new Rig(onGround, 1);
export const awake = new Rig(over, 7);
lying.add(quiet.g);
loose.add(awake.g);
export function layout(defer = false) {
  dig.W = root.clientWidth;
  dig.H = innerHeight;
  if (!dig.W || !dig.H) return false;
  dig.small = dig.W < 760;
  land.u_rough.value[0] = dig.small ? 0.55 : 1;
  dig.D = Math.max(dig.H, Math.ceil(document.body.scrollHeight));
  // The dig has five full-length half-float buffers. Keep fine grains in
  // the surface shader. A small GPU can settle the hidden sand more coarsely.
  const fine = pinned || !lite;
  const cell = Math.max(
    fine ? (dig.small ? 1.6 : 2) : dig.small ? 2 : 2.65,
    Math.max(dig.W, dig.D) / Math.min(fine ? 4096 : 2740, r.capabilities.maxTextureSize),
    Math.sqrt((dig.W * dig.D) / (fine ? 2050000 : 690000)),
  );
  land.uPage.value.set(dig.W, dig.D);
  land.uCell.value = cell;
  whole.right = dig.W;
  whole.bottom = -dig.D;
  whole.updateProjectionMatrix();
  dig.tops = $$('.stop, .ledge').map((e) => e.getBoundingClientRect().top + scrollY);
  land.uStep.value.forEach((s, i) => {
    const v = dig.tops[i + 1];
    v == null
      ? s.set(0, 0, 1, 0)
      : s.set((dig.tops[i + 1] = v + (dig.small ? 26 : 34)), dig.small ? 44 : 58, dig.small ? 17 : 23, 0);
  });
  dig.opens = dig.tops.map((_, i) => dig.opens[i] ?? -1e4);
  dig.tagged = $$('.tag')
    .filter((e) => e.offsetWidth)
    .slice(0, NT)
    .map((e) => ({
      el: e,
      a: ((parseFloat(getComputedStyle(e).getPropertyValue('--a')) || 0) * PI) / 180,
      ...page(e),
    }));
  land.uTag.value.forEach((v, i) => {
    const g = dig.tagged[i];
    g ? v.set(g.x, g.y, g.w / 2, g.h / 2) : v.set(0, 0, 0, 0);
  });
  land.uTagA.value.forEach((v, i) => {
    const a = dig.tagged[i]?.a || 0;
    v.set(Math.cos(a), Math.sin(a), 0, 0);
  });
  const cw = dig.small ? dig.W / 2 : dig.W / Math.max(3, Math.round(dig.W / 330));
  u.uGrid.value.set(cw * 0.5 + (dig.small ? 8 : 0), cw, dig.small ? 60 : 47, cw);
  // Detached pieces can still be waiting to reappear after a blast.
  if (dig.bom) {
    for (const part of [dig.bom.badge, dig.bom.body]) if (!part.parent) part.geometry.dispose();
    clearMoves();
    dig.up = 1;
  }
  for (const m of [...lying.children, ...loose.children])
    if (m.isMesh && !m.userData.keep) {
      m.parent.remove(m);
      m.geometry.dispose();
    }
  fill();
  if (!dig.G || dig.G.W !== dig.W || dig.G.D !== dig.D || dig.G.cell !== cell) {
    dig.G?.dispose();
    dig.G = new Ground(r, dig.W, dig.D, cell, land);
    u.uB.value = dig.G.B.texture;
    if (!defer) {
      bake();
      dig.G.begin();
    }
  } else if (!defer) bake();
  size();
  return true;
}
// how high everything lies. Whoever walks about is not part of the ground
export const bake = () => {
  loose.visible = false;
  dig.G.bake(scene, whole, mTall);
  loose.visible = true;
};
export const spotOf = (k) => {
  const e = $(`[data-find="${k}"]`);
  return e && e.offsetWidth ? page(e) : null;
};
export const hole = (g) => {
  const c = Math.cos(g.a),
    s = Math.sin(g.a),
    x = -g.w / 2 + 19;
  return [g.x + c * x, -(g.y + s * x)];
};
export const tie = (g, x, py, slack, up = 0) => {
  if (!g) return;
  let a = hole(g);
  if (up) {
    const b = [a[0] + 3, -(g.y - g.h / 2 - 12)];
    put(made.cord(a, b, 0.03, 5), 0, 0);
    a = b;
  }
  put(made.cord(a, [x, -py], slack, 5), 0, 0);
};
export const clear = (x, py, R) =>
  !dig.tagged.some((a) => Math.abs(a.x - x) < a.w / 2 + R && Math.abs(a.y - py) < a.h / 2 + R) &&
  !['bomb'].some((k) => {
    const s = spotOf(k);
    return Math.hypot(s.x - x, s.y - py) < Math.min(s.w, s.h) * 0.5 + R;
  });
