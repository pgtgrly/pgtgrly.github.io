/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// The studio: a bomb that is only a prop, and people holding up a word that some are late for.
import * as T from './kit/three.min.js';
import { at, V, box, can } from './kit/geo.js';
import { clamp, mix, smooth } from './kit/shape.js';
import { BRAND, bomb } from './kit/studio.js';
import { piece } from './wood.js';
import { outline, plate, scaled } from './glyph.js';
import { beam, castor, bag, Mark, HANDWRITING } from './parts.js';
import './crew.js';
import { Partners } from './partners.js';
import { sit, swing, lift, haul, idle, shove, wave, loop } from './moves.js';
import { Act, ease, out } from './board.js';
import { game, before, tiles } from './speller.js';
import { apps } from './apps.js';
import { scenery } from './scenery.js';
const BK = Math.PI,
  HANDS = [6, 3, 0, 10, 4, 1, 11, 8], // who holds each letter
  TILE = 0.86,
  NAVY = '#17356b';
export class Studio extends Act {
  set() {
    const { thin, w, h } = this,
      [ce, pe] = this.cards,
      face = this.ctx.face;
    this.light ||= new T.PointLight('#ffb45a', 0, 9, 1.6);
    // the big flat, with a serving hatch low down on the right
    const r = ce.getBoundingClientRect(),
      fw = r.width / this.U,
      fh = r.height / this.U,
      hx = fw / 2 - (thin ? 0.75 : 0.95),
      hy = -fh / 2 + (thin ? 1.35 : 1.45),
      hole = (this.hole = [hx - 0.48, hy - 0.66, hx + 0.48, hy + 0.66]);
    const F = (this.flat = this.board(ce, { holes: [hole], deep: 0.12 })),
      foot = F.y - F.h / 2;
    this.foot = foot;
    this.add(
      [
        castor(-fw / 2 + 0.4, -foot - 0.06 - F.h / 2 + 0, -0.3),
        castor(fw / 2 - 0.4, -foot - 0.06 - F.h / 2, -0.3),
        beam([-fw / 2 + 0.05, -F.h / 2 - 0.06, -0.3], [fw / 2 - 0.05, -F.h / 2 - 0.06, -0.3], 0.5, 0.12, {
          over: [0, 1, 0],
        }),
      ],
      undefined,
      F.g,
    );
    this.brace = new T.Group();
    this.g.add(this.brace);
    this.add(
      [-1, 1].flatMap((s) => [
        beam([s * fw * 0.3, 0.05, -2.4], [s * fw * 0.3, foot + fh * 0.72, -0.25], 0.1, 0.06),
        ...bag(s * fw * 0.3, 0, -2.3, 1.1),
      ]),
      undefined,
      this.brace,
    );
    // the blue bench for the word: its front is the game's own board
    const B = (this.bench = this.board(pe, { c: '#bfe6ff', deep: 0.1, frame: false })),
      top = B.h / 2;
    this.add(
      [
        ...[0, 1, 2].map((i) =>
          beam(
            [-B.w / 2, top - 0.04, -0.17 - i * 0.32],
            [B.w / 2 + (i ? 9 : 0), top - 0.04, -0.17 - i * 0.32],
            0.3,
            0.07,
            { over: [0, 1, 0], c: '#e2cba6' },
          ),
        ),
        ...[-1, 1].flatMap((s) => [
          beam(
            [s * (B.w / 2 - 0.12), top - 0.08, -0.2],
            [s * (B.w / 2 - 0.12), -B.y - 0.04, -0.2],
            0.12,
            0.12,
          ),
          beam(
            [s * (B.w / 2 - 0.12), top - 0.08, -0.85],
            [s * (B.w / 2 - 0.12), -B.y - 0.04, -0.85],
            0.12,
            0.12,
          ),
        ]),
        beam([B.w / 2 + 2.6, top - 0.08, -0.6], [B.w / 2 + 2.6, -B.y - 0.04, -0.6], 0.12, 0.12),
      ],
      undefined,
      B.g,
    );
    this.deck = B.y + top;
    // the word
    const step = Math.min(1.04, (B.w - 0.2) / Math.max(5, tiles.length)),
      s = (this.ts = Math.min(1, step / 1.0));
    this.slots = tiles.map(({ i }) => (i - (tiles.length - 1) / 2) * step + (thin ? 0 : 0.06));
    this.tiles = tiles.map(({ letter: ch, i, late }) => {
      const g = new T.Group(),
        o = outline(ch, face),
        k = 0.74,
        b = o
          .flatMap((q) => q.out)
          .reduce((m, p) => [Math.min(m[0], p[0]), Math.max(m[1], p[0]), Math.max(m[2], p[1])], [9, -9, 0]),
        ox = (-(b[0] + b[1]) / 2) * k,
        oy = (-b[2] / 2) * k;
      this.add(
        [
          piece(box(TILE, TILE, 0.2, 0.09, 3), { k: 'paint', c: i % 2 ? '#fffaf0' : '#ffc53a', rough: 0.35 }),
          ...o.map((q) =>
            piece(
              plate(
                scaled(q.out, k, ox, oy),
                q.holes.map((z) => scaled(z, k, ox, oy)),
                0.1015,
              ),
              { k: 'paint', c: NAVY, rough: 0.5 },
            ),
          ),
          beam([-0.24, -0.2, -0.13], [0.24, -0.2, -0.13], 0.07, 0.07),
        ],
        undefined,
        g,
      );
      g.scale.setScalar(s);
      this.g.add(g);
      return { tile: g.children[0], g, ch, i, late, x: 0, y: 0, r: 0 };
    });
    const size = 0.98 * s,
      hold = (i, look) => {
        const m = this.tiles[i];
        const f = this.one(look, {
          size,
          y: this.deck,
          z: -0.5,
          job: (f, t) => {
            const run = f.run || 0;
            f.x = m.x;
            f.y = m.fy ?? this.deck;
            f.yaw = m.yaw || 0;
            if (run) {
              f.walk(m.x * 1.1, run);
              f.set({ lf: 0.2 * run });
            }
            lift(
              f,
              [m.x - 0.2 * s * Math.cos(f.yaw), m.y - 0.46 * s, f.z],
              [m.x + 0.2 * s * Math.cos(f.yaw), m.y - 0.46 * s, f.z],
              t,
              { down: m.sag || 0, near: 0 },
            );
            if (run) {
              f.walk(m.x * 1.1, run);
              f.set({ hy: -0.05, open: 0.6, brow: 0.8 });
            }
            if (m.dangle) {
              f.fl[2] = 0.1 * wave(t, 2.6);
              f.fr[2] = -f.fl[2];
              f.set({ hy: 0, open: 1, brow: 1, wide: 1 });
            }
            f.look = m.eyes;
          },
        });
        m.f = f;
        return f;
      };
    this.tiles.forEach((_, i) => hold(i, HANDS[i % HANDS.length]));
    // the mark, hung from above: a round flat, and the prop in front of it
    const K = (this.mark = new T.Group());
    this.g.add(K);
    // On a short screen the pair can hang beside the hatch. Put the
    // flypiece to the right of the blue bench so both it and the
    // selected app fit the audience's view at once.
    const short = this.ctx.short,
      right = B.x + B.w / 2,
      // The narrow set has a 790px minimum even on a 568px phone.
      // Follow the compact flat instead of testing the visible page.
      tight = thin && !short && this.w < h,
      // The actors have to be able to lift their flags above their heads.
      // On the shortest stage, hang the swing by the hatch instead.
      clearance = foot - this.deck - 2.11 * s,
      little = (this.little = tight && clearance < 1.04),
      mx = short ? (right + w / 2) / 2 : thin ? this.w * (tight ? 0.269 : 0.2) : B.x + 0.05,
      free = h / 2 + this.cy - (this.deck + 1.6),
      rr = (this.rr = short
        ? clamp((w / 2 - right) * 0.34, 0.68, 1.23)
        : thin
          ? little
            ? 0.739
            : tight
              ? 0.894
              : 1.02
          : clamp(free * 0.5, 1.05, 1.8)),
      my = short
        ? B.y + 0.15
        : little
          ? foot + Math.min(1.11, (F.h - 1.83) * 0.64)
          : thin
            ? Math.max(this.deck + 2.07 * s + rr, (foot + this.deck + 2.5) / 2 + (tight ? -0.07 : 0.12))
            : Math.max(this.deck + 1.9 + rr * 0.62, this.cy + h / 2 - rr - 0.62);
    this.mx = mx;
    this.my = my;
    const disc = (a, c, z) =>
      piece(at(can(a, a, 0.06, 64), 0, 0, z, Math.PI / 2, 0, 0), { k: 'paint', c, rough: 0.75, dir: 'x' });
    this.round = this.add(
      [
        disc(rr, BRAND.ivory, -0.75),
        disc(rr * 0.83, BRAND.orange, -0.71),
        beam([-rr * 0.8, 0, -0.84], [rr * 0.8, 0, -0.84], 0.16, 0.1),
        beam([0, -rr * 0.8, -0.84], [0, rr * 0.9, -0.84], 0.16, 0.1),
      ],
      undefined,
      K,
    );
    const N = (this.bomb = new T.Group()),
      R = (this.br = rr * 0.56),
      q = bomb({ fine: 1.2 });
    this.add(
      [
        piece(q.body, { k: 'paint', c: '#121216', rough: 0.42 }),
        piece(q.cap, { k: 'paint', c: '#26282e', rough: 0.45 }),
        piece(q.fuse, { k: 'rope', c: '#a98a5a' }),
        piece(q.crack, { k: 'paint', c: BRAND.ivory, rough: 0.6 }),
        piece(at(new T.TorusGeometry(1.004, 0.012, 5, 60), 0, 0, 0, 0, 1.2, 0), { k: 'paint', c: '#2c2c33' }),
      ],
      undefined,
      N,
    );
    this.star = this.add(piece(q.star, { k: 'paint', c: BRAND.ivory, rough: 0.6 }), undefined, N);
    this.hot = new T.Mesh(this.star.geometry.clone(), this.mats.glow);
    this.hot.scale.setScalar(1.001);
    N.add(this.hot);
    N.scale.setScalar(R);
    this.end = q.end;
    K.add(N);
    // Hiding the prop must not change the light count. That forces
    // every lit object on stage to compile another shader.
    K.add(this.light);
    this.light.position.copy(q.end);
    const tag = new Mark(
      1.1,
      0.6,
      (x, w, h) => {
        x.fillStyle = '#efe3c6';
        x.fillRect(0.04, 0.04, w - 0.08, h - 0.08);
        x.fillStyle = '#7d1f10';
        x.textAlign = 'center';
        x.font = `700 .34px ${HANDWRITING}`;
        x.fillText('a prop', w / 2, h * 0.62);
      },
      { px: 130, mat: { side: T.DoubleSide } },
    );
    tag.mesh.position.set(-0.62, -0.62, 0.86);
    tag.mesh.rotation.set(-0.35, -0.55, 0.14);
    tag.mesh.scale.setScalar(0.62);
    N.add(tag.mesh);
    this.tag = tag.mesh;
    // the studio's own two, on a swing in the gap between the flat and the bomb
    const edge = F.x + F.w / 2,
      gap = mx - rr - edge;
    this.pair = new Partners(
      this,
      short
        ? { x: edge - 2.52, y: foot + 0.52, z: 0.26, size: 0.34 }
        : thin
          ? little
            ? { x: w * 0.047, y: foot - 0.03, z: 0.22, size: 0.314 }
            : { x: -w * 0.24, y: my - rr * 0.98, z: 0.1, size: 0.41 }
          : { x: edge + gap * 0.5, y: my - rr * 0.5, z: 0.25, size: clamp(gap / 2.75, 0.4, 0.62) },
    );
    // a rider, a man on the rope, one who stands exactly there, one in the hatch, and the ones who move the flat
    this.rider = this.one(9, { size: 0.86 * Math.min(1, R / 0.95), job: (f, t) => this.ride(f, t) });
    this.match = this.prop('match', this.rider, (m, f) => {
      const p = this.local(f.R);
      m.position.set(p[0], p[1], p[2]);
      m.rotation.set(0, 0, -0.5);
    });
    const rx = (this.rx = thin ? mx + 1.25 : Math.min(w / 2 - 0.5, B.x + B.w / 2 + 0.35));
    this.holder = this.one(7, {
      gone: thin,
      size: 1.04,
      x: rx,
      y: 0,
      z: 0.9,
      yaw: -0.7,
      job: (f, t) => {
        haul(f, [f.x - 0.04, 1.12, f.z + 0.18], [f.x, 0.88, f.z + 0.1], t, {
          pull: 0.3 * (0.5 + 0.5 * wave(t, 0.3)),
        });
        f.look = [this.mx, this.my, 0.4];
      },
    });
    // The reader stands under the hatch. A narrow bench also puts
    // the next-app arrow here. Give it the whole width of the playbill.
    this.still = this.one(1, {
      size: 1,
      x: thin && !short ? right - 0.41 : F.x + (hole[0] + hole[2]) / 2,
      y: 0,
      z: 1.62,
      yaw: 0.1,
      job: (f, t) => {
        const a = t - this.bang;
        idle(f, t);
        f.set({ lx: 0.14, ly: 0.58, lz: 0.28, rx: -0.14, ry: 0.58, rz: 0.28, np: -0.32 });
        f.lid = 0.1;
        if (a > 0.9 && a < 7) {
          f.look = a < 2 ? [f.x, 0.2, 3] : a < 3.2 ? [f.x + 1.5 * wave(a, 0.8), 0.4, 2.6] : this.ctx.S.eye;
          f.set({ lift: 0.8, brow: 0.6, wide: 0.4 });
          if (a > 3.4) f.set({ lx: 0.3, ly: 0.72, lz: 0.2, rx: -0.3, ry: 0.72, rz: 0.2, nr: 0.15 });
        }
      },
    });
    this.prop('paper', this.still, (m, f) => {
      m.position.copy(f.spot(0, 0.6, 0.32, V()));
      m.rotation.set(-0.5, f.yaw + BK * 0, 0);
    });
    this.server = this.one(5, {
      size: 0.95,
      x: F.x + (hole[0] + hole[2]) / 2 - 0.05,
      z: -0.55,
      yaw: 0,
      job: (f, t) => {
        const a = t - this.bang,
          down = a > 0.1 && a < 6 ? 1 : 0;
        f.y = foot + F.h / 2 + hole[1] - 0.52 - down * 1.4;
        idle(f, t);
        f.set({ lx: 0.2, ly: 0.56, lz: 0.4, rx: -0.18, ry: 0.56, rz: 0.4, lf: 0.18, mouth: 0.7 });
        f.x = F.g.position.x + (hole[0] + hole[2]) / 2 - 0.05;
        f.look = loop(t, 9) > 6 ? this.ctx.S.eye : [this.mx, this.my, 1];
      },
    });
    this.prop('mug', this.server, (m, f) => {
      const p = this.local(f.R);
      m.position.set(p[0], p[1] + 0.02, p[2] + 0.02);
    });
    this.push = [0, 1, 2].map((i) =>
      this.one([0, 2, 13][i], {
        y: 0,
        z: -0.7 - i * 0.5,
        job: (f, t, S) => {
          const e = F.g.position.x + F.w / 2,
            v = clamp(Math.abs(this.vx || 0) * 0.9, 0, 2),
            k = smooth(0.05, 0.4, v);
          f.x = e + 0.42 + i * 0.1;
          f.yaw = -BK / 2;
          f.walk(-e + i * 0.4, v);
          shove(f, [e + 0.02, 0.95, f.z - 0.13], [e + 0.02, 0.95, f.z + 0.13], t, { k: 0.2 + 0.8 * k });
          if (k < 0.02) {
            f.gl = f.gr = null;
            idle(f, t, i === 1 ? 2 : 0);
            f.yaw = -0.4 - i * 0.5;
            f.z = -1.2 - i * 0.4;
            f.x = e + 0.35 + i * 0.3;
          }
        },
      }),
    );
    this.raise = [0, 1, 2, 3].map((i) =>
      this.one([12, 8, 11, 10][i], {
        y: 0,
        job: (f, t) => {
          const a = t - this.bang - 2.6,
            on = a > 0 && a < 4.2;
          f.gone = false;
          const side = i < 2 ? -1 : 1,
            x1 = F.x + side * (F.w / 2 + 0.3 + (i % 2) * 0.5),
            q = on ? out(a / 0.8) * (1 - ease((a - 3) / 1.1)) : 0;
          f.x = mix(side * (this.w / 2 + 3), x1, q);
          f.z = 0.6 + (i % 2) * 0.7;
          f.y = 0;
          const v = on && (a < 0.8 || a > 3) ? 2 : 0;
          f.yaw = v ? ((a < 0.8 ? -side : side) * BK) / 2 : BK - side * 0.3;
          f.walk(f.x, v);
          if (!v) {
            const y = clamp(this.lay * -1 + 1.57) * 0.9 + 0.25;
            f.set({ hy: -0.3 * (1 - clamp(y)), lf: 0.3, brow: -0.6 });
            f.gl = [f.x - side * 0.3, clamp(y, 0.3, 1.15), f.z - 0.3];
            f.gr = [f.x - side * 0.34, clamp(y, 0.3, 1.15) - 0.12, f.z - 0.12];
          } else f.set({ lf: 0.3, ly: 0.6, ry: 0.6, lz: -0.2 * f.step, rz: 0.2 * f.step });
        },
      }),
    );
    this.bang ??= -99;
    this.fuse ??= -99;
    this.t1 ??= 0;
    this.lay ??= 0;
    this.vx = 0;
    this.last = null;
    this.flypieces = new Map();
    this.sign = null;
    this.choose(apps.app, 1, -10);
  }
  choose(app, d, t) {
    this.bang = this.fuse = -99;
    this.done = true;
    this.t1 = t;
    this.cue = t;
    this.way = d;
    this.other = app !== game ? app : null;
    if (this.sign) {
      this.sign.panel.visible = false;
      for (const flag of this.sign.flags) flag.visible = false;
      this.sign = null;
    }
    this.round.visible = this.match.visible = !this.other;
    for (const m of this.tiles) m.tile.visible = !this.other;
    const action = document.querySelector('[data-do="fuse"]');
    action.textContent = this.other ? 'Raise the flags' : 'Light the fuse';
    if (!this.other) return;
    if (!this.flypieces.has(app)) {
      // Act.build releases the attached boards and flags on a resize.
      if (this.flypieces.size >= 3) {
        const first = this.flypieces.keys().next().value;
        const { panel, flags } = this.flypieces.get(first);
        const pieces = [panel, ...flags];
        for (const o of pieces) o.removeFromParent();
        for (const geometry of new Set(pieces.map((o) => o.geometry))) geometry.dispose();
        this.flypieces.delete(first);
      }
      this.flypieces.set(app, scenery(this, app));
    }
    this.sign = this.flypieces.get(app);
    this.sign.panel.visible = true;
    for (const flag of this.sign.flags) flag.visible = true;
  }
  enter(t) {
    this.t1 = t;
  } // the late ones start running a moment after you arrive
  light_the(t) {
    if (this.other) {
      this.way *= -1;
      this.cue = t;
      return;
    }
    if (t - this.fuse < 9) return;
    this.fuse = t;
    this.bang = t + 2.7;
    this.done = false;
  }
  ride(f, t) {
    const a = t - this.bang,
      R = this.br,
      seat = this.my + (this.drop || 0) + (this.other ? this.rr : R) * 0.98;
    f.x = this.mx - R * 0.12;
    f.z = this.other ? this.mark.position.z + 0.08 : 0.35;
    f.yaw = 0.15;
    f.y = seat - 0.02;
    f.soot = a > 0 && a < 60 ? 0.95 * (1 - smooth(20, 40, a)) : 0;
    if (a < 0 || a > 7) {
      sit(f, 0.0, { out: 0.24, feet: -0.16 });
      f.fl[0] = 0.22;
      f.fr[0] = -0.22;
      f.fl[1] = f.fr[1] = -0.2;
      swing(f, t, 0.04);
      const k = t - this.fuse,
        lit = k > 0 && k < 2.7;
      const e = V(this.end.x, this.end.y, 0).multiplyScalar(R);
      f.look = [f.x + e.x, seat + 0.6, 0.4];
      if (lit) {
        const q = smooth(0, 0.35, k) * (1 - smooth(0.7, 1, k));
        f.gr = null;
        f.set({ rx: mix(-0.2, 0.3, q), ry: mix(0.4, 0.62, q), rz: 0.1, ls: -0.3 * q, mouth: 0.8 });
        if (k > 0.8 && k < 1.7) {
          f.set({ lx: 0.2, ly: 0.16 + 0.1 * Math.abs(wave(k, 2)), lz: 0.2 });
          f.look = this.ctx.S.eye;
        }
        if (k > 1.7) {
          f.set({
            lx: 0.32,
            ly: 0.72,
            lz: 0.2,
            rx: -0.32,
            ry: 0.72,
            rz: 0.2,
            nr: 0.2,
            mouth: 0.8,
            brow: 0.4,
          });
          f.look = this.ctx.S.eye;
        }
        if (k > 2.35) f.set({ lift: 1, wide: 1, open: 0.7, mouth: -0.4 });
      } else f.set({ lx: 0.1, ly: 0.3, lz: 0.2, rx: -0.22, ry: 0.34, rz: 0.12, mouth: 0.7 });
    } else {
      const hang = 0.75,
        y1 = this.deck + 0.02,
        T0 = Math.sqrt((2 * Math.max(0.1, seat - y1)) / 11),
        b = a - hang;
      if (b < 0) {
        f.y = seat + 0.1 * Math.sin(a * 5);
        f.set({ lx: 0.3, ly: 0.75, rx: -0.3, ry: 0.75, lift: 1, wide: 1, open: 0, brow: 0.8 });
        f.fl[1] = 0.2 + 0.06 * wave(a, 3);
        f.fr[1] = 0.2 - 0.06 * wave(a, 3);
        f.look = a > 0.35 ? [f.x, seat - 3, 2] : this.ctx.S.eye;
      } else {
        f.y = Math.max(y1, seat - 5.5 * b * b);
        const land = b > T0,
          s = land ? Math.exp(-(b - T0) * 3.5) : 0;
        f.set({
          hy: -0.3 * s,
          open: land ? 0 : 1,
          brow: 0.8,
          wide: 1 - s,
          lx: land ? 0.2 : 0.32,
          ly: land ? 0.4 : 0.95,
          rx: land ? -0.2 : -0.32,
          ry: land ? 0.4 : 0.95,
        });
        f.x = mix(f.x, this.bench.x + (this.slots[2] ?? 0), 0);
        f.look = land ? this.ctx.S.eye : [f.x, 0, 2];
        f.z = mix(0.35, -0.02, clamp(b / T0));
        if (a > 6.2) f.y -= 0;
      }
    }
  }
  tick(dt, t, S, a) {
    const inn = ease((a + 0.8) / 0.75),
      off = ease(a / 0.7),
      F = this.flat,
      x = F.x + (1 - inn) * (this.w + 4) - off * (this.w + 6);
    if (this.last != null && dt) this.vx = (x - this.last) / dt;
    this.last = x;
    F.g.position.x = x;
    this.brace.position.x = x;
    this.brace.visible = inn > 0.98 && off < 0.02;
    const s = t - this.bang;
    if (this.fuse > 0 && s >= 0 && !this.done) {
      this.done = true;
      const p = [this.mx, this.my, 0.5];
      this.ctx.bits.puff(...p, { n: 26, r: this.br * 1.05, wide: 4.4, up: 0.5, len: 2.2 });
      this.ctx.bits.scrap(...p, { n: 60, pow: 6 });
      this.ctx.flash = 1;
      this.ctx.shake = 1;
      this.ctx.sound?.('bang');
    }
    // the big flat comes down like a barn front, and goes up again
    let L = 0;
    if (s > 0.35 && s < 7) {
      const q = (s - 0.35) / 0.85;
      L =
        q < 1
          ? q * q * q * 1.5708
          : 1.5708 - 0.1 * Math.abs(Math.sin((q - 1) * 7)) * Math.exp(-(q - 1) * 4.5);
      L *= 1 - ease((s - 3.6) / 1.5);
      if (q > 1 && !this.thud) {
        this.thud = true;
        this.ctx.shake = 0.8;
        this.ctx.sound?.('thud');
        for (let i = 0; i < 5; i++)
          this.ctx.bits.puff(F.x - F.w / 2 + (i * F.w) / 4, 0.1, F.h * 0.98, {
            n: 3,
            r: 0.3,
            wide: 1.6,
            up: 0.5,
            len: 1,
          });
      }
    } else this.thud = false;
    this.lay = L;
    F.g.rotation.x = L;
    const b = this.foot - 0.06;
    F.g.position.y = mix(b, 0.1, clamp(L * 2)) + (F.h / 2) * Math.cos(L);
    F.g.position.z = (F.h / 2) * Math.sin(L);
    // the bomb on its rope
    const B = this.bench,
      by = (1 - ease((a + 0.55) / 0.5)) * (this.h * 0.9) + ease(a / 0.5) * this.h,
      back = s > 0 && s < 7 ? (s < 5.2 ? 1 : 1 - out((s - 5.2) / 1.6)) : 0;
    this.drop = by + (s > 5.2 ? back * (this.h * 0.8) : 0);
    this.mark.position.set(this.mx, this.my + by, 0);
    this.bomb.position.set(0.0, back * this.h * 0.8, 0.35);
    this.bomb.visible = !this.other && !(s > 0 && s < 5.2);
    const age = this.ctx.still ? 4 : t - this.cue;
    if (this.sign) {
      const k = 1 - ease(age / 0.78);
      const sway = this.ctx.still ? 0 : wave(t, 0.25) * 0.072;
      const turn = this.way * k + sway;
      // The stage flat can sit directly behind the wheel on a narrow
      // stage. Bring the whole hanger forward as the panel turns.
      this.mark.position.z = 0.26 + this.rr * Math.abs(Math.sin(turn));
      this.sign.panel.rotation.y = turn;
      this.sign.panel.rotation.z = this.way * (0.26 * k + (this.other.motion === 'orbit' ? sway * 2 : 0));
    }
    this.pair.tick(dt, t, {
      lift: by,
      top: this.thin ? F.y - F.h / 2 + (this.little ? 0.69 : 0.06) : this.cy + this.h,
      push: s > 0 && s < 0.25 ? -1 : 0,
      glad: age < 1.4 || (s > 0 && s < 6) ? 1 : 0,
    });
    const lit = this.fuse > 0 && t - this.fuse > 0.55 && s < 0,
      k = lit ? 1 + 0.05 * Math.sin(t * 38) * smooth(-1.2, 0, s) + 0.14 * smooth(-0.5, 0, s) : 1;
    this.bomb.scale.setScalar(this.br * k);
    this.bomb.rotation.z = 0.035 * wave(t, 0.17) + (lit ? 0.02 * wave(t, 9) : 0);
    this.hot.visible = lit;
    this.star.visible = !lit;
    this.light.position
      .copy(this.end)
      .multiplyScalar(this.bomb.scale.x)
      .applyQuaternion(this.bomb.quaternion)
      .add(this.bomb.position);
    this.light.intensity = lit
      ? 14 + 8 * Math.sin(t * 50) * Math.sin(t * 31)
      : s > 0 && s < 0.3
        ? 500 * (1 - s / 0.3)
        : 0;
    if (lit && Math.sin(t * 60) > 0.2)
      this.ctx.bits.spark(this.mx + this.end.x * this.br, this.my + this.end.y * this.br, 0.35);
    B.g.position.x = B.x + (1 - ease((a + 0.6) / 0.55)) * (this.w * 0.9) + ease(a / 0.6) * this.w * 1.2;
    const bx = B.g.position.x,
      wait = t - this.t1;
    for (const m of this.tiles) {
      const X = bx + this.slots[m.i],
        { late } = m,
        i = m.i;
      m.dangle = 0;
      m.sag = 0;
      m.yaw = 0;
      m.f.run = 0;
      m.fy = this.deck;
      m.eyes = null;
      let q = 1,
        x = X,
        r = 0,
        up = 0;
      m.f.soot = s > 0 && s < 60 ? 0.8 * (1 - smooth(14, 30, s)) : 0;
      if (this.other) {
        // The same company runs a wave along the footlights.
        const j = this.way > 0 ? i : this.tiles.length - 1 - i;
        const hop = Math.sin(Math.PI * clamp((age - j * 0.074) / 0.58));
        const v = this.ctx.still ? 0 : wave(t, 0.42, i * 0.82);
        const motion = this.other.motion;
        const side = Math.sign(i - (this.tiles.length - 1) / 2);
        r = this.ctx.still
          ? side * 0.19 * this.way
          : (motion === 'attract' ? -side * (0.15 + 0.12 * v) : 0.13 * v) + hop * 0.3 * this.way;
        m.sag = 0.06 * (1 + v) - hop * 0.19;
        m.fy += hop * 0.22;
        m.eyes = [this.mx, this.my, 0.24];
        if (motion === 'pour') m.sag += 0.12 * (1 + v);
      } else if (late) {
        const n = i - before.length;
        let p = loop(wait - 1.4 - n * 0.35, 15);
        if (wait < 1.4) p = 99;
        if (this.ctx.still) p = 5;
        if (s > 0.1 && s < 10) {
          const g = clamp((s - 0.1 - n * 0.16) / 0.75);
          q = 1;
          x = mix(X + 5, X, g);
          up = Math.sin(g * Math.PI) * 1.5;
          r = (1 - g) * (n ? -5.5 : 6.3);
          m.dangle = g < 1;
          if (g >= 1) {
            const z = s - 0.85 - n * 0.16;
            m.sag = 0.22 * Math.exp(-z * 5) * Math.abs(Math.cos(z * 12));
          }
          m.fy = this.deck + up;
        } else {
          const go = out(p / 1.25),
            away = ease((p - 9.6) / 1.5);
          x = X + (1 - go) * 9 + away * 9;
          q = smooth(1.2, 1.75, p) * (1 - smooth(8.8, 9.3, p));
          if (p < 1.1 || p > 9.5) m.f.run = p > 90 ? 0 : 2;
          m.yaw = p > 9.4 ? BK / 2 : p < 1.15 ? -BK / 2 : 0;
          if (p > 1.2 && p < 3) m.sag = 0.05 * Math.abs(Math.sin(p * 9));
        }
      } else {
        const lo = s > 0 && s < 1.6 ? 0.3 * Math.sin(clamp(s / 1.6) * Math.PI) : 0;
        m.sag = lo + 0.015 * (1 + wave(t, 0.4, i));
        r = 0.02 * wave(t, 0.3, i * 2) + (s > 0 && s < 2 ? 0.3 * Math.exp(-s * 2) * Math.sin(s * 14 + i) : 0);
        if (wait < 1.6 || (s > -1 && s < 0))
          m.eyes = s > -1 && s < 0 ? [this.mx, this.my, 0.4] : [bx + 6, this.deck + 0.8, 0.4];
        else if (loop(t + i, 8) > 6.5) m.eyes = this.ctx.S.eye;
      }
      const z = this.ts;
      m.x = x;
      m.y = m.fy + mix(0.86, 1.62, q) * z - m.sag;
      m.r = r;
      m.g.position.set(x, m.y, mix(-0.18, -0.5, q));
      m.g.rotation.z = r;
      m.f.x = x;
    }
  }
  rig(R) {
    const low = this.thin && this.flat.g.position.y - this.flat.h / 2 + 0.06,
      y = low || this.cy + this.h,
      bx = this.mx,
      m = this.mark.position.y,
      h = this.holder,
      L = this.local(h.L),
      r = this.local(h.R),
      rr = this.rr,
      depth = this.other ? this.mark.position.z - 0.13 : -0.8;
    this.pair.rig(R);
    for (const s of [-1, 1])
      R.put(
        [
          [bx + s * rr * 0.6, m + rr * 0.75, depth],
          [bx + s * rr * 0.6, Math.max(y, m + rr * 0.76), depth],
        ],
        0,
        0.02,
      );
    if (this.bomb.visible)
      R.put(
        [
          [bx, m + this.bomb.position.y + this.br * 0.96, 0.35],
          [bx + 0.02, low ? Math.max(y, m + this.bomb.position.y + this.br * 0.97) : y + 6, low ? 0.1 : 0.35],
        ],
        0,
        0.026,
      );
    if (!low) {
      R.put([[h.x + 0.1, y, h.z - 0.1], L, r], 0);
      R.put([r, [h.x + 0.16, 0.06, h.z + 0.25]], -0.08);
    }
  }
}
