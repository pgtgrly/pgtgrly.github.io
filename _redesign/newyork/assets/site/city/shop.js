/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// The studio's own shop: a black front, a lit window with the bomb in it, and a painted board that says what it is.
import * as T from '../kit/three.min.js';
import { K } from './stuff.js';
import { DARK } from './build.js';
import { V, box, join, paint, painted, drawn } from '../kit/geo.js';
import { bomb, BRAND } from '../kit/studio.js';
import { robot, fetch } from '../kit/mascot.js';
import { Sparks } from '../kit/nature.js';
import { smooth, rng } from '../kit/shape.js';
import { font, loaded } from '../faces.js';
import { game, tiles } from '../speller.js';
import { apps } from '../apps.js';
import { Marquee } from './marquee.js';
await loaded;

const X = -15,
  Z = -44,
  W = 11;
export const spot = (x, y, z) => [X - z, y, Z + x]; // from the shop's own measurements to the city's
// everything that never moves
export function front(w, b, y, L, signs, gh) {
  const { narrow, boards } = w,
    ink = '#101114',
    o = '#ff5a1f';
  b.to(X, 0, Z, -Math.PI / 2);
  // Leave room for both the shop window and the controls when
  // the phone is on its side. Keep the switches at their natural size.
  const px = narrow ? 350 : w.sideways ? Math.min(420, Math.max(280, Math.round(w.W * 0.44))) : 500,
    m = narrow ? 3.36 : 4.35,
    B = boards.lay('shop', px, m),
    bx = narrow ? 5.5 : 8.35,
    top = narrow ? B.h + 0.45 : Math.max(3.2, B.h + 0.3);
  boards.hang(B, spot(bx, top, 0.1), -Math.PI / 2, 1, 0.35, 1.75);
  const win = narrow ? [3.7, 7.3, top + 0.45, gh - 1.15] : [0.55, 5.75, 0.62, 3.25];
  b.box(W / 2, gh - 0.95, 0.06, W, 0.95, 0.3, ink, K.metal, { no: 'b' });
  for (const h of [gh - 0.97, gh - 0.02]) b.box(W / 2, h, 0.1, W, 0.05, 0.34, o, K.metal, { no: 'b' });
  // the name over the window, clear of the board
  // At this stop the board is aligned to the right edge of the glass.
  // Size the illuminated name in the remaining span of the fascia.
  const sw = narrow
      ? 4.4
      : w.sideways
        ? Math.min(5.5, Math.max(2.82, ((w.W - px - 40) * m) / px - 0.14))
        : 5.5,
    sx = narrow ? 5.5 : 5.9 - sw * 0.5,
    sh = (sw * 64) / 900;
  b.wall(
    sx - sw / 2,
    narrow ? gh - 0.8 : gh - 0.47 - sh / 2,
    sx + sw / 2,
    narrow ? gh - 0.8 + sh : gh - 0.47 + sh / 2,
    0.225,
    '#ffffff',
    K.sign,
    { seed: 1, a: signs.id.studio, b: 26 },
  );
  y.lamp(W / 2, gh - 0.5, 0.9, [20, 17, 13], 1.2, 18, [0, 0, 1]);
  const [a, e, lo, hi] = win;
  b.wall(0, 0, a, gh - 0.95, 0, ink, K.metal);
  b.wall(a, 0, e, lo, 0, ink, K.metal);
  b.wall(a, hi, e, gh - 0.95, 0, ink, K.metal);
  b.wall(e, 0, W, gh - 0.95, 0, ink, K.metal);
  b.box(W / 2, 0, 0.06, W, 0.18, 0.16, '#2b2d33', K.stone, { no: 'bu' });
  for (const [x0, x1, y0, y1] of [
    [a - 0.1, e + 0.1, lo - 0.1, lo],
    [a - 0.1, e + 0.1, hi, hi + 0.1],
    [a - 0.1, a, lo, hi],
    [e, e + 0.1, lo, hi],
  ])
    b.box((x0 + x1) / 2, y0, 0, x1 - x0, y1 - y0, 0.16, o, K.metal, { no: 'b' });
  // the box behind the glass: ivory floor, orange back with the ivory ring of the mark
  const d = -1.75,
    wall = (p, n, c, q = K.plain) => b.face(p, n, c, q);
  wall(
    [
      [a, lo, d],
      [e, lo, d],
      [e, hi, d],
      [a, hi, d],
    ],
    [0, 0, 1],
    '#ff5a1f',
  );
  wall(
    [
      [a, lo, 0],
      [e, lo, 0],
      [e, lo, d],
      [a, lo, d],
    ],
    [0, 1, 0],
    '#f4f0e6',
  );
  wall(
    [
      [a, lo, 0],
      [a, lo, d],
      [a, hi, d],
      [a, hi, 0],
    ],
    [1, 0, 0],
    '#ff5a1f',
  );
  wall(
    [
      [e, lo, d],
      [e, lo, 0],
      [e, hi, 0],
      [e, hi, d],
    ],
    [-1, 0, 0],
    '#ff5a1f',
  );
  wall(
    [
      [a, hi, d],
      [e, hi, d],
      [e, hi, 0],
      [a, hi, 0],
    ],
    [0, -1, 0],
    '#f4f0e6',
  );
  for (let i = 0; i < 6; i++) {
    const x = a + ((e - a) * (i + 0.5)) / 6;
    b.drum(x, hi - 0.16, -0.35, 0.06, 0.09, 0.15, DARK, K.metal, 8);
    b.orb(x, hi - 0.17, -0.35, 0.05, '#ffe6c0', K.lamp, 6, { seed: 90 });
  }
  for (const k of [0.2, 0.5, 0.8]) y.lamp(a + (e - a) * k, hi - 0.5, -0.4, [4.6, 3.7, 2.7], 0.7, 6);
  y.lamp((a + e) / 2, (lo + hi) / 2, 1, [30, 17, 9], 1.6, 20, [0, -0.1, 1]);
  // the board: black paint, an orange line round it, three lamps on arms above
  const x0 = bx - m / 2,
    x1 = bx + m / 2;
  b.box(bx, top - B.h - 0.08, 0.02, m + 0.16, B.h + 0.16, 0.1, o, K.metal, { no: 'b' });
  b.wall(x0, top - B.h, x1, top, 0.078, '#111215', K.metal);
  if (!narrow)
    for (let i = 0; i < 3; i++) {
      const x = x0 + (m * (i + 0.5)) / 3,
        h = top + 0.16;
      b.bar([x, h, 0], [x, h + 0.1, 0.5], 0.02, DARK);
      b.drum(x, h - 0.06, 0.5, 0.15, 0.05, 0.16, '#1f2125', K.metal, 10);
      b.orb(x, h - 0.05, 0.5, 0.06, '#ffe6c0', K.lamp, 6, { seed: 90 });
      y.lamp(x, h - 0.35, 0.6, [13, 10, 6], 0.5, 9);
    }
  // the mark, on a box that sticks out over the pavement
  {
    const s = 1.7,
      h = gh + 0.5,
      x = narrow ? 5.5 : 3.1,
      z = 0.3;
    b.box(x + 0.13, h - 0.06, z + s / 2 + 0.2, 0.3, s + 0.12, s + 0.12, ink, K.metal);
    for (const k of [-1, 1]) {
      const q = [
        [x + 0.13 + k * 0.16, h, z + 0.2],
        [x + 0.13 + k * 0.16, h, z + 0.2 + s],
        [x + 0.13 + k * 0.16, h + s, z + 0.2 + s],
        [x + 0.13 + k * 0.16, h + s, z + 0.2],
      ];
      b.face(k > 0 ? [q[1], q[0], q[3], q[2]] : q, [k, 0, 0], '#ffffff', K.sign, null, 1, signs.id.mark, 26);
    }
    b.bar([x + 0.13, h + s * 0.8, 0], [x + 0.13, h + s * 0.8, z + 0.2], 0.04, DARK);
    y.lamp(x, h + s / 2, z + 1, [24, 14, 8], 0.8, 16);
  }
  return { win, top, B, bx, gh };
}
const NAVY = '#122a63',
  YEL = '#ffd22e';
function tile(c, back = '#fdf6e3') {
  return drawn(128, 128, (x, w, h) => {
    x.fillStyle = back;
    x.fillRect(0, 0, w, h);
    x.fillStyle = NAVY;
    x.font = font(104, 900);
    x.textAlign = 'center';
    x.textBaseline = 'middle';
    x.fillText(c, w / 2, h / 2 + 5);
  });
}
// what moves in the window, the fuse, and what the bang does to the street
export class Window {
  constructor(w, group, uL) {
    const { narrow } = w,
      [a, e, lo] = w.shop.win,
      G = (this.g = new T.Group());
    this.w = w;
    group.add(G);
    G.position.set(X, 0, Z);
    G.rotation.y = -Math.PI / 2;
    const mat = (this.mat = painted({ coat: 0.5 }));
    w.stuff.people(mat, uL);
    const mid = (a + e) / 2;
    // On a small horizontal phone the full-size placard takes up
    // half the screen. Slide the display towards Botch on the sill.
    const inset = !narrow && w.sideways ? Math.min(0.63, Math.max(0, (650 - w.W) * 0.0064)) : 0;
    const q = bomb(),
      // The fuse and star reach more than twice the radius. On a narrow
      // window both need to stay below the fascia, above the letter row.
      r = (this.r = narrow ? 0.315 : 0.62);
    this.bomb = new T.Group();
    const p = (g, c, k, m = 0, glow = 0) => paint(g, c, k, m, glow),
      M = new T.Mesh(
        join([
          p(q.body, '#17181c', 0.28),
          p(q.cap, '#3b3e47', 0.4),
          p(q.fuse, '#c9b48a', 0.8),
          p(q.crack, BRAND.ivory, 0.5),
        ]),
        mat,
      );
    const sg = q.star.clone();
    sg.translate(-q.end.x, -q.end.y, 0);
    this.star = new T.Mesh(sg, new T.MeshBasicMaterial({ color: new T.Color(2.4, 2.1, 1.5) }));
    this.star.position.copy(q.end);
    this.bomb.add(M, this.star);
    this.bomb.scale.setScalar(r);
    this.home = V(
      narrow ? mid - 0.17 : a + 1.35 + Math.min(0.42, inset),
      lo + r + (narrow ? 0.4 : 0.12),
      -0.95,
    );
    this.bomb.position.copy(this.home);
    this.end = q.end;
    G.add(this.bomb);
    const ring = new T.Mesh(paint(new T.TorusGeometry(r * 1.55, 0.045, 8, 60), BRAND.ivory, 0.5), mat);
    ring.position.copy(this.home).setZ(-1.7);
    G.add(ring);
    this.ring = ring;
    const s = (this.s = (narrow ? 0.46 : 0.5) * Math.min(1, 5 / Math.max(1, tiles.length))),
      B = box(s, s, s, 0.05);
    this.tiles = tiles.map(({ letter: c, i, late }) => {
      const m = new T.MeshPhysicalMaterial({
        map: tile(c, late ? YEL : '#fdf6e3'),
        roughness: 0.35,
        clearcoat: 0.5,
      });
      m.map.colorSpace = T.SRGBColorSpace;
      w.stuff.people(m, uL);
      const o = new T.Mesh(paint(B.clone(), late ? YEL : '#fdf6e3', 0.4), mat),
        F = new T.Mesh(new T.PlaneGeometry(s * 0.84, s * 0.84), m);
      F.position.z = s / 2 + 0.003;
      o.add(F);
      const x0 = narrow ? a + 0.42 : mid + 0.12;
      o.userData.at = V(x0 + i * (s + (narrow ? 0.12 : 0.05)), lo + s / 2, narrow ? -0.42 : -0.55);
      o.position.copy(o.userData.at);
      o.userData.late = late;
      o.visible = !late;
      G.add(o);
      return o;
    });
    // the studio's two keep the window: Botch waves, Fetch waits for something to be thrown
    this.crew = [robot({ mat, mug: false }).pose('wave'), fetch({ mat }).pose('sit')];
    const [bot, dog] = this.crew;
    this.pal = bot.group;
    this.palAt = V(narrow ? e - 0.5 : e - 0.55, lo, narrow ? -1.1 : -1.25);
    this.pal.position.copy(this.palAt);
    this.pal.rotation.y = -0.25;
    this.pal.scale.setScalar(narrow ? 0.5 : 0.58);
    dog.group.scale.setScalar(narrow ? 0.46 : 0.56);
    // he has a stand of his own, or the letters would hide him
    const high = narrow ? 0.1 : s * 1.25,
      stand = new T.Mesh(paint(box(0.62, high, 0.5, 0.03), BRAND.ivory, 0.45), mat);
    stand.position.set(narrow ? a + 0.5 : mid + 0.72, lo + high / 2, narrow ? -1.05 : -1.3);
    dog.group.position.copy(stand.position).setY(lo + high);
    dog.group.rotation.y = narrow ? 0.55 : -0.15;
    G.add(this.pal, stand, dog.group);
    this.sp = new Sparks(w, 900, { stretch: 0.05, gravity: -6, drag: 1.2 });
    this.sp.mesh.userData.noMirror = true;
    group.add(this.sp.mesh);
    this.t = -1;
    this.hop = 0;
    this.r1 = rng(9);
    if (!w.band) {
      this.sign = new Marquee(mat, w.shop, narrow);
      this.sign.base.position.x += inset;
      G.add(this.sign.base);
      this.select(apps.app);
      let pending = 0;
      apps.onFrame(({ app, d }) => {
        this.select(app, d);
        if (!w.still || !w.run) return;
        if (!w.soft) return w.run(1);
        // Let the new caption reach the screen before the software render.
        cancelAnimationFrame(pending);
        pending = requestAnimationFrame(() => {
          if (app === apps.app) w.run(1);
        });
      });
    }
  }
  // Switch off the old window, including a fuse lit just before the turn.
  select(app, d) {
    const { w } = this;
    if (this.t >= 0) w.noise?.back();
    this.t = -1;
    this.banged = false;
    const other = !!app && app !== game;
    // Open the shop facing the visitor. The first turn belongs to them.
    this.sign.show(other ? app : null, d || 1, w.still || !d);
    this.hop = d && other && !w.still ? 0.67 : 0;
    this.sp.mesh.visible = this.ring.visible = this.bomb.visible = !other;
    this.bomb.position.copy(this.home);
    this.star.position.copy(this.end);
    this.tiles.forEach((o) => {
      o.visible = !other && !o.userData.late;
      o.position.copy(o.userData.at);
      o.rotation.set(0, 0, 0);
    });
    const D = w.stuff.u;
    D.uDark.value.set(0, 0, -1, -1);
    D.uSwap.value = 0;
    D.uDynC.value[0].set(0, 0, 0, 0);
    D.uDyn.value[0].w = 0;
    w.dark = 0;
  }
  world(x, y, z, o = V()) {
    return o.set(X - z, y, Z + x);
  }
  light() {
    if (this.sign?.base.visible) {
      this.sign.switch(this.w.still);
      this.hop = this.w.still ? 0 : 1;
      this.w.noise?.hop();
      return true;
    }
    if (this.t >= 0) return false;
    this.t = 0;
    this.banged = false;
    this.w.noise?.fuse();
    return true;
  }
  update(dt) {
    const { w, r } = this,
      D = w.stuff.u,
      dyn = D.uDyn.value[0],
      dc = D.uDynC.value[0];
    this.hop = Math.max(0, this.hop - dt);
    this.star.rotation.z += dt * 0.8;
    const p = this.pal.position;
    p.y = this.palAt.y + Math.abs(Math.sin(this.hop * 9)) * 0.16 * Math.min(1, this.hop);
    this.crew[0].pose(this.hop > 0 ? 'cheer' : 'wave');
    this.crew[1].pose(this.hop > 0 ? 'bow' : 'sit');
    for (const c of this.crew) c.tick(dt);
    if (this.sign?.base.visible) {
      this.sign.draw(dt, w.still);
      return;
    }
    let glow = 0;
    if (this.t >= 0) {
      const was = this.t;
      this.t += dt;
      const t = this.t;
      if (t < 2.3) {
        const k = t / 2.3;
        this.star.position.set(this.end.x - 0.35 * k, this.end.y - 0.42 * k, 0);
        const e = this.world(
          this.home.x + (this.end.x - 0.35 * k) * r,
          this.home.y + (this.end.y - 0.42 * k) * r,
          this.home.z,
        );
        for (let i = 0; i < 4; i++)
          this.sp.add(
            e.x,
            e.y,
            e.z,
            -(this.r1() * 1.4 + 0.3),
            this.r1() * 2,
            (this.r1() - 0.5) * 2.4,
            0.5,
            0.018,
            5,
            3,
            1.2,
          );
        glow = 1.2 + this.r1();
        this.bomb.position.x = this.home.x + Math.sin(t * 40) * 0.008 * k;
        dyn.set(e.x - 0.4, e.y, e.z, 7);
        dc.set(6 * glow, 3.6 * glow, 1.4 * glow, 0);
        if (w.scares) w.scares();
      } else {
        const b = t - 2.3;
        if (!this.banged) {
          this.banged = true;
          this.bomb.visible = false;
          w.shake = 0.6;
          w.noise?.bang();
          const c = this.world(this.home.x, this.home.y, this.home.z);
          for (let i = 0; i < 420; i++) {
            const f = this.r1() < 0.5,
              v = 3 + this.r1() * 9;
            this.sp.add(
              c.x,
              c.y,
              c.z,
              -v * (0.4 + this.r1() * 0.6),
              (this.r1() - 0.35) * v,
              (this.r1() - 0.5) * v * 1.6,
              0.7 + this.r1() * 1.3,
              f ? 0.05 : 0.025,
              f ? 7 : 5,
              f ? 2.4 : 3.6,
              f ? 0.5 : 1.6,
            );
          }
          this.tiles.forEach((o, i) => {
            o.userData.v = V((this.r1() - 0.5) * 1.4, 2 + this.r1(), (this.r1() - 0.3) * 0.8);
            o.userData.w = V(this.r1() - 0.5, this.r1() - 0.5, this.r1() - 0.5).multiplyScalar(14);
          });
          w.flock?.scare(-8.4, 1, 17, 40);
          w.puff?.();
        }
        const c = this.world(this.home.x, this.home.y, this.home.z);
        dyn.set(c.x - 1.2, c.y + 0.3, c.z, 34);
        const f = 260 * Math.exp(-b * 5);
        dc.set(f, f * 0.55, f * 0.2, 0);
        D.uDark.value.set(c.x, c.z, Math.max(0, b - 0.12) * 75, b < 4.6 ? -1 : (b - 4.6) * 42);
        if (b > 4.2) D.uSwap.value = 1;
        w.dark = smooth(0.3, 1.6, b) * (1 - smooth(5, 8, b));
        for (const [i, o] of this.tiles.entries()) {
          const q = o.userData;
          if (b < 1.6 && !q.late) {
            o.position.addScaledVector(q.v, dt);
            q.v.y -= 9 * dt;
            o.rotation.x += q.w.x * dt;
            o.rotation.y += q.w.y * dt;
            o.rotation.z += q.w.z * dt;
            if (o.position.y < q.at.y) {
              o.position.y = q.at.y;
              q.v.multiplyScalar(0.3);
              q.v.y = Math.abs(q.v.y);
              q.w.multiplyScalar(0.4);
            }
          } else if (b > 4.7 + i * 0.16) {
            if (!o.visible) {
              o.visible = true;
              o.position.copy(q.at).y += 1.1;
              o.rotation.set(0, 1.4, 0);
              this.hop = 2.4;
            }
            const k = 1 - Math.exp(-dt * 7);
            o.position.lerp(q.at, k);
            o.rotation.x += (0 - o.rotation.x) * k;
            o.rotation.y += (0 - o.rotation.y) * k;
            o.rotation.z += (0 - o.rotation.z) * k;
          }
        }
        if (b > 22 || (b > 10 && (w.u < 0.4 || w.u > 1.8))) {
          this.t = -1;
          D.uDark.value.set(0, 0, -1, -1);
          D.uSwap.value = 0;
          this.bomb.visible = true;
          this.bomb.position.copy(this.home);
          this.star.position.copy(this.end);
          this.tiles.forEach((o) => {
            o.visible = !o.userData.late;
            o.position.copy(o.userData.at);
            o.rotation.set(0, 0, 0);
          });
          dc.set(0, 0, 0, 0);
          dyn.w = 0;
          w.dark = 0;
          w.noise?.back();
        } else if (was - 2.3 < 4.6 && b >= 4.6) w.noise?.back();
      }
      if (this.t >= 0 && this.t < 2.3) return;
    } else {
      const e = this.world(this.home.x + this.end.x * r, this.home.y + this.end.y * r, this.home.z);
      if (this.r1() < dt * 18)
        this.sp.add(
          e.x,
          e.y,
          e.z,
          -(this.r1() * 0.6),
          this.r1() * 0.8,
          this.r1() - 0.5,
          0.5,
          0.012,
          4,
          3,
          1.4,
        );
    }
  }
}
