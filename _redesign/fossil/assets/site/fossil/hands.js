/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// The visitor’s hand: brush, trowel and blower, and the sand they throw.
import { V } from '../kit/geo.js';
import * as T from '../kit/three.min.js';
import * as made from './tools.js';
import { say } from './sound.js';
import { over, air, any, dust, grain, soft, u, root } from './stage.js';
import { layerAt } from './plan.js';
import { TAU, mix, clamp } from '../kit/shape.js';
import { dig } from './state.js';
import { setOff } from './studio.js';
import { tapLetter } from './letters.js';
import { hop } from './moves.js';

/* ---- hands ---- */
export const hand = {
  x: 0,
  y: 0,
  px: 0,
  py: 0,
  vx: 0,
  vy: 0,
  on: 0,
  down: 0,
  held: 0,
  blow: 0,
  moved: 0,
  idle: 9,
  tool: 'brush',
  bend: V(),
  lift: 0,
  over: false,
  touch: false,
};
export const tools = { brush: null, trowel: null, blower: null };
export function makeTools() {
  for (const k in tools) {
    const m = new T.Mesh(made[k](), over);
    m.userData.keep = true;
    m.visible = false;
    m.frustumCulled = false;
    tools[k] = m;
    air.children.includes(m);
  }
}
export const puff = (x, py, n, sp, k = layerAt(py), size = 14, z = 6) => {
  for (let i = 0; i < n; i++) {
    const a = any() * TAU,
      s = sp * (0.3 + any());
    dust.add(
      x + Math.cos(a) * 6,
      -py + Math.sin(a) * 6,
      z,
      Math.cos(a) * s,
      Math.sin(a) * s,
      10 + any() * 26,
      size * (0.6 + any()),
      0.8 + any() * 1.1,
      grain[k],
      1,
    );
  }
};
export const spray = (x, py, dx, dyy, n, sp, k = layerAt(py), big = 1) => {
  for (let i = 0; i < n; i++) {
    const a = Math.atan2(dyy, dx) + (any() - 0.5) * 1.5,
      s = sp * (0.25 + any() * 0.9),
      g = grain[k],
      b = 0.7 + any() * 0.5;
    dust.add(
      x + (any() - 0.5) * 26,
      -py + (any() - 0.5) * 26,
      3 + any() * 8,
      Math.cos(a) * s,
      -Math.sin(a) * s,
      60 + any() * 170,
      (0.55 + any() * any() * 1.7) * big,
      0.5 + any() * 0.7,
      [g[0] * b, g[1] * b, g[2] * b],
    );
  }
};
export const inTag = (x, py) =>
  dig.tagged.some((a) => {
    const d = [x - a.x, py - a.y];
    return Math.abs(d[0]) < a.w / 2 && Math.abs(d[1]) < a.h / 2;
  });
export function strike(mode, x, py, dx, dyy, R, f, deep) {
  dig.G.seed = Math.floor(any() * 90);
  dig.G.touch(mode, x, py, dx, dyy, R, f, deep);
  if (dig.big?.state === 'lying') {
    for (const m of dig.big.marks) if (!m.on && Math.hypot(m.x - x, m.y - py) < R * 0.95) m.on = 1;
  }
}
export const freed = () =>
  dig.big.marks.length ? dig.big.marks.reduce((s, m) => s + m.on, 0) / dig.big.marks.length : 0;
export function work(dt) {
  const h = hand,
    R = dig.small ? 21 : 27;
  h.idle += dt;
  const mx = h.x - h.px,
    my = h.y - h.py,
    l = Math.hypot(mx, my);
  h.vx = mix(h.vx, mx / dt, 0.35);
  h.vy = mix(h.vy, my / dt, 0.35);
  if (h.down) h.held += dt;
  if (h.down && !h.moved && h.held > 0.24 && !h.over) {
    if (!h.blow) {
      say.blow(true);
      h.blow = 0.01;
    }
    h.blow += dt;
    const B = Math.min(dig.small ? 62 : 86, 34 + h.blow * 60);
    if (h.blow < 3) {
      strike(2, h.x, h.y, 0, 1, B, 0.34 * Math.min(1, dt * 40));
      if (any() < dt * 34) puff(h.x + (any() - 0.5) * B, h.y + (any() - 0.5) * B, 2, 120);
      if (any() < dt * 50) spray(h.x, h.y, any() - 0.5, any() - 0.5, 5, 260);
    } else say.blow(false);
  } else if (l > 0.6 && h.on && !h.over) {
    const digs = h.down && !h.touch,
      n = Math.min(soft ? 5 : 9, Math.ceil(l / (R * 0.5)));
    for (let i = 1; i <= n; i++) {
      const k = i / n,
        x = mix(h.px, h.x, k),
        py = mix(h.py, h.y, k);
      strike(
        digs ? 1 : 0,
        x,
        py,
        mx,
        my,
        digs ? R * 0.92 : R,
        digs ? 0.85 : clamp(0.35 + l / 90, 0, 0.8),
        3.4,
      );
    }
    const sp = Math.min(520, l / dt);
    if (any() < 0.8)
      spray(h.x, h.y, mx, my, digs ? 6 : Math.ceil(l / 14), sp * 0.6, undefined, digs ? 1.9 : 1);
    if (l > 6 && any() < 0.35) puff(h.x, h.y, 1, 40);
    if (digs && any() < dt * 9) say.digs();
  }
  say.brush((l / dt) * (h.over || !h.on ? 0 : 1), h.down);
  h.px = h.x;
  h.py = h.y;
  // the tool in your hand
  const kind = h.blow ? 'blower' : h.down && !h.touch && !h.over ? 'trowel' : 'brush',
    show = h.on && !h.over && (h.touch ? h.down : h.idle < 14);
  h.lift = mix(h.lift, show ? 1 : 0, 1 - Math.exp(-dt * 11));
  h.bend.x = mix(h.bend.x, clamp(-h.vx * 0.035, -30, 30), 1 - Math.exp(-dt * 16));
  h.bend.y = mix(h.bend.y, clamp(-h.vy * 0.035, -30, 30), 1 - Math.exp(-dt * 16));
  for (const k in tools) {
    const m = tools[k];
    if (!m) continue;
    m.visible = k === kind && h.lift > 0.03;
    if (!m.visible) continue;
    const s = (dig.small ? 0.62 : 0.84) * (0.7 + 0.3 * h.lift),
      sw = clamp(h.vx * 0.0004, -0.3, 0.3),
      a = -2.44 + sw;
    m.position.set(h.x, -h.y, 14 + (1 - h.lift) * 50 + (h.idle > 0.3 ? 7 : 0));
    m.scale.setScalar(s * h.lift);
    if (k === 'blower') m.scale.x *= 1 - 0.16 * Math.abs(Math.sin(h.blow * 9)) * (h.blow < 3 ? 1 : 0);
    m.rotation.set(0, 0, a);

    u.uBend.value.set(h.bend.x, -h.bend.y);
  }
  root.classList.toggle('brushing', !!show && !h.touch);
}
const free = (e) => !e.target.closest?.('a, button, input, label, .tag');
addEventListener(
  'pointermove',
  (e) => {
    const h = hand;
    h.touch = e.pointerType !== 'mouse';
    const x = e.clientX,
      py = e.clientY + scrollY;
    if (!h.on || h.idle > 1.2) {
      h.px = x;
      h.py = py;
    }
    h.x = x;
    h.y = py;
    h.on = 1;
    h.idle = 0;
    h.over = !free(e);
    if (h.down && Math.hypot(x - h.sx, py - h.sy) > 9) h.moved = 1;
    dig.wake();
  },
  { passive: true },
);
addEventListener('pointerdown', (e) => {
  if (e.button) return;
  const h = hand;
  h.touch = e.pointerType !== 'mouse';
  h.x = h.px = h.sx = e.clientX;
  h.y = h.py = h.sy = e.clientY + scrollY;
  h.over = !free(e);
  h.on = 1;
  h.down = h.over ? 0 : 1;
  h.held = 0;
  h.moved = 0;
  h.idle = 0;
  dig.wake();
});
for (const k of ['pointerup', 'pointercancel'])
  addEventListener(k, (e) => {
    const h = hand;
    if (h.down && !h.moved && h.held < 0.24 && k === 'pointerup') tap(h.x, h.y);
    if (h.blow) say.blow(false);
    h.down = 0;
    h.blow = 0;
    if (h.touch) h.on = 0;
  });
document.addEventListener('pointerleave', () => {
  hand.on = 0;
});
addEventListener('contextmenu', (e) => {
  if (e.target.closest?.('.spot')) e.preventDefault();
});
export function tap(x, py) {
  if (dig.crew?.poke(x, py) || tapLetter(x, py)) return;
  if (!dig.bom.gone && Math.hypot(x - dig.bom.x, py - dig.bom.y) < dig.bom.R * 1.2) return setOff();
  for (const s of dig.shells) if (Math.hypot(s.position.x - x, s.position.y + py) < s.R) return hop(s);
  if (dig.big.state === 'lying' && dig.big.pts.some((p) => Math.hypot(p.x - x, p.y + py) < 26)) {
    dig.big.twitch = 0.5;
    for (const m of dig.big.marks) if (Math.hypot(m.x - x, m.y - py) < 60) m.on = 1;
    say.rattle();
  }
  strike(2, x, py, 0, 1, 40, 0.7);
  puff(x, py, 4, 60);
  spray(x, py, 0, -1, 14, 200);
}
