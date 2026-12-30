/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// Soap films on wire frames, in an old wash house early in the morning. One unit of the world is one millimetre.
import { bookmark } from './reader.js';
import { compileScene } from './linking.js';
import { it } from './soap/state.js';
import {
  u,
  pinned,
  still,
  foam,
  front,
  back,
  V0,
  cam,
  HANG,
  soft,
  sheet,
  uSoap,
  suds,
  drops,
  any,
  tall,
  say,
  r,
  lens,
  root,
  q,
} from './soap/stage.js';
import { todo, guest, water, ripple, later, bang, foamUp, guests } from './soap/studio.js';
import { toU, put, parts, LAST, size, layout, WIDE, TALL, toY, measure, opening } from './soap/shots.js';
import { gustAt, A, right, onName, blowing, begin, fwd, over, end } from './soap/blow.js';
import { smooth, clamp } from './kit/shape.js';
import { letters } from './soap/letters.js';
import { frames, frame, SILL, build } from './soap/hung.js';
import { waterAt, POOL } from './soap/house.js';
import { draw } from './soap/picture.js';
import * as T from './kit/three.min.js';
import { DO } from './soap/hands.js';

it.n = 0;
it.live = false;
it.own = 4;
it.stream = 0;
// Keep the film simulation stable on a slow frame, but let the camera follow the reader.
function tick(dt, elapsed = dt) {
  it.t += dt;
  u.uTime.value = it.t;
  for (let i = todo.length - 1; i >= 0; i--) {
    todo[i][0] -= dt;
    if (todo[i][0] < 0) todo.splice(i, 1)[0][1]();
  }
  if (!pinned) {
    const g = still ? Math.round(toU(scrollY)) : toU(scrollY);
    it.shown = still ? g : it.shown + (g - it.shown) * (1 - Math.exp(-elapsed * 8));
  }
  put(it.shown);
  const gust = gustAt.v.length();
  if (gust > 60)
    for (const b of foam.list) {
      if (b.hide) continue;
      A.copy(b.p).sub(cam.position);
      const d = A.addScaledVector(gustAt.d, -A.dot(gustAt.d)).length();
      if (d < b.r + 170) {
        const k = (Math.exp(-((d / (b.r + 110)) ** 2)) * dt * (b.pin ? 1.4 : 3.4) * 110) / (b.r + 55);
        b.v.addScaledVector(gustAt.v, k);
        if (gust > 900) foam.kick(b, 0.014, gustAt.v.dot(right), gustAt.v.y);
      }
    }
  gustAt.v.multiplyScalar(Math.exp(-dt * 9));
  const g = it.N.g,
    up = smooth(0.35, 1, it.shown);
  g.visible = it.shown < 0.95;
  if (g.visible) {
    it.N.vs += (-it.N.swing * 5 - it.N.vs * 0.7) * dt;
    it.N.swing += it.N.vs * dt;
    g.position.set(0, HANG.name - (it.H < 560 && !it.N.small ? 120 : 0) + up * 1900, -1000);
    g.rotation.set(
      it.N.swing + 0.018 * Math.sin(it.t * 0.43) * (still ? 0 : 1),
      0.03 * Math.sin(it.t * 0.27) * (still ? 0 : 1),
      0,
    );
    g.updateMatrixWorld();
    letters(dt);
    const l = gustAt.on ? onName(gustAt.d) : null,
      f = it.N.flow,
      vx = gustAt.v.x / it.N.k,
      vy = gustAt.v.y / it.N.k;
    if (l)
      f.u.hand.value.set(
        (l.x + it.N.fw / 2) / it.N.fw,
        (l.y + it.N.fh / 2) / it.N.fh,
        (clamp(vx, -1400, 1400) / it.N.fw) * it.N.gw * 0.5,
        (clamp(vy, -1400, 1400) / it.N.fw) * it.N.gw * 0.5,
      );
    f.u.up.value = it.down;
    blowing(dt);
    if (!it.blow) f.u.reach.value = (26 / it.N.fw) * it.N.gw * (it.N.small ? 0.7 : 1.3);
    f.go(dt);
    it.N.m.uniforms.uH.value = f.thick;
    it.N.m.uniforms.uM.value = f.skin;
  } else blowing(dt);
  if (soft && !still ? it.n % 2 : 1) {
    sheet.u.up.value = it.down;
    sheet.go(dt);
    uSoap.value = sheet.thick;
  }
  for (const f of frames) frame(f, dt);
  foam.up = it.down * 2.2;
  foam.m.uniforms.uTop.value = it.down;
  guest(dt);
  clear(dt);
  foam.step(dt, it.t);
  water(dt);
  suds.mesh.visible = it.shown < 2.7;
  if (suds.mesh.visible) suds.step(dt, it.t);
  drops.step(
    dt,
    it.down,
    (x, z) => (z > 3100 ? SILL : waterAt(x, z)),
    (x, z, R, v) => {
      if (waterAt(x, z)) {
        ripple(x, z, clamp(-v * R * 0.00003, 0.03, 0.4));
      }
    },
  );
  // when the shutters are open the bubbles leave
  const open = u.uOpen.value;
  if (open > 0.02) {
    for (const b of foam.list)
      if (!b.pin && !b.held && b.p.x > 6000) {
        b.v.x += open * 420 * dt;
        b.v.z += (300 - b.p.z) * 0.25 * dt * open;
        b.v.y += open * 60 * dt;
        if (b.p.x > 13500) ((b.age = 1e3), (b.gone = 1));
      }
    it.stream -= dt * open;
    if (it.stream < 0 && !still) {
      it.stream = 0.42 + any() * 0.4;
      const b = foam.add(
        7700 + any() * 1700,
        POOL.water + 30,
        tall() ? -300 + any() * 1300 : -480 + any() * 520,
        34 + any() ** 2 * 130,
        { life: 24 },
      );
      b.v.set(100, 420 + any() * 260, 0);
      b.alone = true;
      foam.kick(b, 0.25);
      ripple(b.p.x, b.p.z, 0.15);
    }
  }
  if (!still && !document.hidden) {
    it.own -= dt;
    if (it.own < 0) {
      it.own = 5 + any() * 5;
      const free = foam.list.filter((b) => !b.pin).length;
      if (free < (tall() ? 7 : 12) && !it.blow)
        for (let k = 0; k < 14; k++)
          if (begin((0.08 + any() * 0.84) * it.W, (0.1 + any() * 0.8) * it.H, 0.5 + any() * 0.5)) break;
    }
  }
}
// loose bubbles keep off the words: any that drifts over them is blown to the nearer side
function clear(dt) {
  const p = parts[clamp(Math.round(it.shown), 0, LAST - 1)],
    px = it.H / 2 / Math.tan((cam.fov * Math.PI) / 360);
  spare.length = 0;
  if (p.here) spare.push(p.rect);
  if (it.desk) spare.push(it.desk);
  if (it.nav && it.nav.bottom > scrollY)
    spare.push({
      left: it.nav.left,
      right: it.nav.right,
      top: it.nav.top - scrollY,
      bottom: it.nav.bottom - scrollY,
    });
  for (const b of foam.list) {
    if (b.pin || b.held || b.r < 10) continue;
    A.copy(b.p).sub(cam.position);
    const z = A.dot(fwd);
    if (z < 200) continue;
    const x = it.W / 2 + (A.dot(right) / z) * px,
      y = it.H / 2 - (A.dot(over) / z) * px,
      R = (b.r / z) * px + 12;
    for (const c of spare) {
      const l = x + R - c.left,
        k = c.right + R - x,
        hi = y + R - c.top,
        lo = c.bottom + R - y,
        m = Math.min(l, k, hi, lo);
      if (m <= 0) continue;
      const s = Math.min(1500, 260 + m * 14) * dt * (c === it.desk ? 2 : 1);
      if (m === l) b.v.addScaledVector(right, -s);
      else if (m === k) b.v.addScaledVector(right, s);
      else if (m === hi || c === it.desk) b.v.addScaledVector(over, s);
      else b.v.addScaledVector(over, -s);
    }
  }
}
const spare = [];
it.desk = null;
it.nav = null;
/* ---- running ---- */
it.last = 0;
it.slow = 0;
it.fast = 0;
it.asleep = true;
function loop(now) {
  if (document.hidden) {
    it.asleep = true;
    return;
  }
  requestAnimationFrame(loop);
  const gap = Math.max(0, now - it.last);
  it.last = now;
  const dt = clamp(gap / 1000, 0.001, 0.034);
  if (gap < 1500 && it.ready && !window.loading?.walking) {
    if (gap > 40) {
      it.slow++;
      it.fast = 0;
    } else {
      it.fast++;
      if (it.fast > 90) it.slow = Math.max(0, it.slow - 1);
    }
    if (it.slow > 24 && it.scale > 0.42) {
      it.scale *= 0.84;
      it.slow = 0;
      size();
    }
  }
  tick(dt, clamp(gap / 1000, dt, 0.15));
  draw();
  done();
}
export function wake() {
  if (!it.live) return;
  if (still) {
    if (!it.frame)
      it.frame = requestAnimationFrame(() => {
        it.frame = 0;
        for (let i = 0; i < 3; i++) tick(0.03);
        draw();
      });
    return;
  }
  if (it.asleep && !pinned) {
    it.asleep = false;
    it.last = performance.now();
    requestAnimationFrame(loop);
  }
}
document.addEventListener('visibilitychange', () => {
  if (!document.hidden) wake();
  else say.hush();
});
// At a short stop the writing flows past the bath. Keep a selected app
// beside its sign and its arrows above the fixed controls for the water.
function read(i, control) {
  let top = toY(i);
  if (control && it.flowing) {
    const r = control.getBoundingClientRect();
    const link = control.closest('.apps').querySelector('.app[data-on] a')?.getBoundingClientRect();
    const safe = it.desk.top - 6;
    const a = link ? Math.min(r.top, link.top) : r.top;
    const z = link ? Math.max(r.bottom, link.bottom) : r.bottom;
    top = scrollY + (z - a <= safe - 6 ? z - safe : r.bottom - safe);
  }
  scrollTo({ top, behavior: 'instant' });
}
addEventListener('resize', () => {
  if (!it.live) return;
  if (innerWidth === it.W && Math.abs(innerHeight - it.H) < 90 && it.W < 720) return;
  const v = it.shown;
  const control = document.querySelector('html[data-other-app] .apps-nav [data-step="1"]');
  layout();
  if (!pinned && Math.abs(v - Math.round(v)) < 0.2) {
    const i = Math.min(LAST - 1, Math.round(v));
    read(i, i === 2 ? control : null);
  }
  if (still || pinned) for (let i = 0; i < 4; i++) tick(0.03);
  draw();
});
addEventListener(
  'scroll',
  () => {
    if (still) wake();
  },
  { passive: true },
);
const done = () => {
  if (!it.ready) {
    it.ready = true;
    if (pinned) document.title += ' ready';
  }
};
window.world = {
  foam,
  frames,
  get crew() {
    return it.crew;
  },
  get N() {
    return it.N;
  },
  get bom() {
    return it.bom;
  },
  T,
  r,
  u,
  cam,
  lens,
  WIDE,
  TALL,
  run(k) {
    for (let i = 0; i < k; i++) tick(0.034);
    draw();
  },
  DO,
  begin,
  end,
  later,
  say,
  bang,
  marks: () => it.marks.map((m, i) => toY(i)),
  count() {
    r.info.autoReset = false;
    r.info.reset();
    draw();
    const k = r.info.render.triangles;
    r.info.autoReset = true;
    return k;
  },
  state: () => ({ shown: it.shown, down: it.down, turned: it.turned, scale: it.scale }),
};
window.photograph = (v, warm = 30) => {
  it.shown = v;
  scrollTo({ top: toY(v), behavior: 'instant' });
  world.run(warm);
  return world.count() + ' tris';
};
// Keep the complete printed page while the driver prepares the room, the soap flow and the lens.
layout();
build();
foamUp();
guests();
const passes = new T.Scene(),
  plane = new T.PlaneGeometry(2, 2);
for (const owner of [V0, lens, sheet, it.N.flow]) {
  for (const material of Object.values(owner)) {
    if (material?.isShaderMaterial) passes.add(new T.Mesh(plane, material));
  }
}
await Promise.all([back, front, passes].map((s) => compileScene(r, s, cam)));
passes.clear();
plane.dispose();
const restore = bookmark();
root.classList.add('lit', 'developing');
root.classList.toggle('posed', still || pinned);
root.classList.toggle('still', still);
layout();
restore((i, _, control) => read(i, control));
it.live = true;
it.shown = pinned ? +q.get('u') : still ? Math.round(toU(scrollY)) : toU(scrollY);
opening();
// The initial pigment pattern comes from the seeded sheet. Let it drain a
// little before showing it; skip off-camera passes after restoring a bookmark.
if (it.shown < 0.95) for (let i = 0; i < (soft ? 9 : 18); i++) it.N.flow.go(0.03);
for (let i = 0; i < 12; i++) sheet.go(0.034);
tick(0.016);
draw();
root.classList.remove('developing');
if (pinned) {
  document.fonts?.ready.then(() => {
    measure();
    photograph(+q.get('u'), +(q.get('warm') || 20));
    done();
  });
} else if (still) {
  for (let i = 0; i < 30; i++) tick(0.03);
  draw();
  done();
} else wake();
document.fonts?.ready.then(measure);
addEventListener('load', measure);
