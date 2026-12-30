/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// The first page, and what is behind it: a painted sheet, letters sawn to fit its holes, a scaffold on wheels and everyone who works there.
import * as T from './kit/three.min.js';
import { at, V, can } from './kit/geo.js';
import { clamp, TAU } from './kit/shape.js';
import { piece, join, stock, front } from './wood.js';
import { outline, plate, side, ply, scaled, rect } from './glyph.js';
import {
  beam,
  iron,
  bolt,
  castor,
  ladder,
  bag,
  coil,
  tin,
  pulley,
  lampShade,
  bulb,
  Mark,
  HANDWRITING,
  Ropes,
} from './parts.js';
import './crew.js';
import './moves.js';
const Z0 = -0.64,
  TH = 0.16,
  DEEP = 0.5,
  P0 = V(),
  INK = '#111111',
  PAPER = '#ffffff';
const paint = (g, c, k = 'page') => piece(g, { k, c, rough: 0.82 });
const wider = (r, k) =>
  r.map((p, i) => {
    const a = r[(i + r.length - 1) % r.length],
      b = r[(i + 1) % r.length],
      dx = b[0] - a[0],
      dy = b[1] - a[1],
      L = Math.hypot(dx, dy) || 1;
    return [p[0] + (dy / L) * k, p[1] - (dx / L) * k];
  });
const box2 = (r) =>
  r.reduce(
    (b, p) => [Math.min(b[0], p[0]), Math.min(b[1], p[1]), Math.max(b[2], p[0]), Math.max(b[3], p[1])],
    [9e9, 9e9, -9e9, -9e9],
  );

// something that fills a hole in the sheet and has to be held there
class Loose {
  constructor(px, py) {
    this.p = [px, py];
    this.y = this.vy = this.hot = this.a = this.va = this.z = this.vz = this.x = this.vx = 0;
    this.ty = this.ta = this.tz = this.tx = 0;
    this.f = 2.4;
    this.g = new T.Group();
  }
  tick(dt) {
    const w = this.f * TAU,
      n = Math.max(1, Math.ceil(dt / 0.012)),
      h = dt / n;
    for (let i = 0; i < n; i++)
      for (const [k, v, t, z] of [
        ['y', 'vy', this.ty, 0.36],
        ['a', 'va', this.ta, 0.3],
        ['z', 'vz', this.tz, 0.5],
        ['x', 'vx', this.tx, 0.4],
      ]) {
        this[v] += (w * w * (t - this[k]) - 2 * z * w * this[v]) * h;
        this[k] += this[v] * h;
      }
    if (
      Math.abs(this.y) + Math.abs(this.a) + Math.abs(this.z) + Math.abs(this.x) < 4e-4 &&
      Math.abs(this.vy) + Math.abs(this.va) + Math.abs(this.vz) < 4e-3 &&
      !this.ty &&
      !this.ta &&
      !this.tz &&
      !this.tx
    )
      this.y = this.a = this.z = this.x = this.vy = this.va = this.vz = this.vx = 0;
    this.g.position.set(this.p[0] + this.x, this.p[1] + this.y, this.z);
    this.g.rotation.z = this.a;
  }
  at(x, y, z) {
    const dx = x - this.p[0],
      dy = y - this.p[1],
      c = Math.cos(this.a),
      s = Math.sin(this.a);
    return [this.p[0] + this.x + dx * c - dy * s, this.p[1] + this.y + dx * s + dy * c, z + this.z];
  }
  get off() {
    return this.x || this.y || this.a || this.z;
  }
}

export class Hero {
  constructor(ctx) {
    this.ctx = ctx;
    this.keep = { value: 1 };
    this.g = new T.Group();
    this.mats = {
      front: front(this.keep),
      sheet: front(this.keep),
      stock: stock({ key: 'timber' }),
      bulb: new T.MeshBasicMaterial({ color: new T.Color(14, 7.2, 2.6) }),
    };
    this.body = null;
    this.open = 0;
    this.letters = [];
    this.slats = [];
    this.crew = [];
    ctx.scene.add(this.g);
    this.ropes = new Ropes(16);
    this.g.add(this.ropes.mesh);
  }
  // m: { W, H, name: [{ch, x, y, em}], face, lines: [{x0,y0,x1,y1,el}] } in units, origin bottom middle of the sheet
  build(m) {
    if (this.body) {
      this.g.remove(this.body);
      this.body.traverse((o) => {
        o.geometry?.dispose();
        if (o.material?.map) {
          o.material.map.dispose();
          o.material.dispose();
        }
      });
    }
    const { mats } = this,
      B = (this.body = new T.Group()),
      A = (this.sheet = new T.Group());
    this.g.add(B);
    B.add(A);
    this.m = m;
    const { W, H } = m,
      holes = [],
      whose = [],
      add = (g, mat = mats.stock, o = B) => {
        const x = new T.Mesh(g, mat);
        x.castShadow = x.receiveShadow = true;
        o.add(x);
        return x;
      };
    // the letters
    this.letters = m.name.map((n, i) => {
      const o = outline(n.ch, m.face),
        rings = o.map((q) => ({
          out: scaled(q.out, n.em, n.x, n.y),
          holes: q.holes.map((h) => scaled(h, n.em, n.x, n.y)),
        })),
        b = box2(rings.flatMap((r) => r.out)),
        l = new Loose((b[0] + b[2]) / 2, n.y);
      Object.assign(l, {
        ch: n.ch,
        i,
        b,
        base: n.y,
        em: n.em,
        w: b[2] - b[0],
        cx: (b[0] + b[2]) / 2,
        top: b[3],
        line: n.line,
        last: n.last,
      });
      const F = [],
        S = [],
        mv = (g) => g.translate(-l.p[0], -l.p[1], 0);
      holes.push(...rings.map((r) => r.out));
      rings.forEach(() => whose.push(l));
      l.holes = rings.flatMap((r) => r.holes);
      for (const r of rings) {
        F.push(
          paint(plate(r.out, r.holes, 0), INK),
          paint(
            plate(
              wider(r.out, 0.014),
              r.holes.map((h) => wider(h, 0.014)),
              -0.012,
            ),
            INK,
            'ivory',
          ),
        );
        const s = piece(side(r.out, 0, -DEEP, { grow: 0.014 }), { k: 'letter', rough: 0.8 });
        S.push(
          s,
          piece(plate(r.out, r.holes, -DEEP, true), { k: 'beech', c: '#fff3e0', rough: 0.8, dir: 'y' }),
        );
        r.holes.forEach((h, j) => {
          const hatch = n.ch === 'P' && !this.hatch0 && j === 0;
          S.push(piece(side(h, -TH * 0.4, -DEEP, {}), { k: 'letter', rough: 0.8 }));
          const plug = [paint(plate([...h].reverse(), [], 0), PAPER, 'ivory')],
            ps = [
              ply(side([...h].reverse(), 0, -TH, { grow: hatch ? 0 : 0.01 }), TH),
              piece(plate([...h].reverse(), [], -TH, true), { k: 'ply', rough: 0.85 }),
            ];
          if (hatch) {
            l.hatch = { b: box2(h), f: join(plug.map(mv)), s: join(ps.map(mv)) };
          } else {
            F.push(...plug);
            S.push(...ps);
            const q = box2(h);
            S.push(
              beam(
                [q[0] - 0.1, (q[1] + q[3]) / 2, -DEEP - 0.03],
                [q[2] + 0.1, (q[1] + q[3]) / 2, -DEEP - 0.03],
                0.09,
                0.05,
              ),
            );
          }
        });
      }
      l.hb = n.y + 0.9;
      const hw = Math.min(l.w * 0.5 + 0.12, 1.15);
      S.push(
        beam([l.cx - hw, l.hb, -DEEP - 0.05], [l.cx + hw, l.hb, -DEEP - 0.05], 0.1, 0.09),
        bolt(l.cx - hw + 0.12, l.hb, -DEEP - 0.1),
        bolt(l.cx + hw - 0.12, l.hb, -DEEP - 0.1),
      );
      if (l.top - l.base > 2.4)
        S.push(
          beam([l.cx - 0.5, l.top - 0.5, -DEEP - 0.05], [l.cx + 0.5, l.top - 0.5, -DEEP - 0.05], 0.1, 0.09),
        );
      add(join(F.map(mv)), mats.front, l.g);
      add(join(S.map(mv)), mats.stock, l.g);
      if (l.hatch) {
        const h = l.hatch,
          k = (h.g = new T.Group()),
          px = h.b[0] - l.p[0];
        k.position.set(px, 0, -0.02);
        h.f.translate(-px, 0, 0.02);
        h.s.translate(-px, 0, 0.02);
        add(h.f, mats.front, k);
        add(h.s, mats.stock, k);
        l.g.add(k);
        h.cx = (h.b[0] + h.b[2]) / 2;
        h.cy = (h.b[1] + h.b[3]) / 2;
        this.peep = l;
      }
      const k = new Mark(
        0.62,
        0.62,
        (x, w, h) => {
          x.font = `600 .42px ${HANDWRITING}`;
          x.textAlign = 'center';
          x.fillText(n.ch, w * 0.36, h * 0.72);
          x.lineWidth = 0.03;
          x.beginPath();
          x.moveTo(w * 0.78, h * 0.8);
          x.lineTo(w * 0.78, h * 0.25);
          x.moveTo(w * 0.66, h * 0.4);
          x.lineTo(w * 0.78, h * 0.24);
          x.lineTo(w * 0.9, h * 0.4);
          x.stroke();
        },
        { c: '#4a3f38' },
      );
      k.mesh.rotation.y = Math.PI;
      k.mesh.position.set(l.b[0] + 0.24 - l.p[0], 0.3, -DEEP - 0.004);
      if (l.ch !== 'v') l.g.add(k.mesh);
      A.add(l.g);
      l.tick(0);
      return l;
    });
    // the small lines of type, each on a slat of its own
    this.slats = m.lines.map((n, i) => {
      const p = 0.05,
        r = rect(n.x0 - p, n.y0, n.x1 + p, n.y1),
        l = new Loose((n.x0 + n.x1) / 2, (n.y0 + n.y1) / 2);
      Object.assign(l, {
        i,
        el: n.el,
        link: n.link,
        b: [r[0][0], r[0][1], r[2][0], r[2][1]],
        cx: l.p[0],
        f: 3,
      });
      holes.push(r);
      whose.push(l);
      const mv = (g) => g.translate(-l.p[0], -l.p[1], 0);
      add(
        mv(
          join([
            paint(
              plate(rect(r[0][0] - 0.05, r[0][1] - 0.05, r[2][0] + 0.05, r[2][1] + 0.05), [], -0.004),
              PAPER,
              'ivory',
            ),
          ]),
        ),
        mats.front,
        l.g,
      );
      add(
        mv(
          join([
            ply(side(r, -0.06, -0.22, { grow: 0.012 }), 0.22),
            piece(plate(r, [], -0.22, true), { k: 'beech', c: '#fff3e2' }),
            beam([l.cx - 0.16, l.p[1], -0.28], [l.cx + 0.16, l.p[1], -0.28], 0.07, 0.1),
            ...(n.link
              ? []
              : [
                  iron(at(can(0.02, 0.02, 0.12, 8), l.b[0] + 0.35, l.b[3] - 0.03, -0.26)),
                  iron(at(can(0.02, 0.02, 0.12, 8), l.b[2] - 0.35, l.b[3] - 0.03, -0.26)),
                ]),
          ]),
        ),
        mats.stock,
        l.g,
      );
      A.add(l.g);
      l.tick(0);
      return l;
    });
    // the sheet with all its holes
    const R = rect(-W / 2, 0, W / 2, H);
    add(paint(plate(R, holes, 0), PAPER), mats.sheet, A).renderOrder = 5;
    add(
      paint(
        plate(
          R,
          holes.map((h) => wider(h, 0.006)),
          -0.01,
        ),
        PAPER,
        'ivory',
      ),
      mats.sheet,
      A,
    ).renderOrder = 4;
    for (const l of [...this.letters, ...this.slats])
      l.g.traverse((o) => {
        if (o.material === mats.front) o.renderOrder = 6;
      });
    const rims = (this.rims = [...this.letters, ...this.slats].map((l) =>
      Object.assign(
        add(
          join(
            holes.filter((_, i) => whose[i] === l).map((h) => ply(side([...h].reverse(), -0.06, -TH), TH)),
          ),
          mats.stock,
          A,
        ),
        { l },
      ),
    ));
    add(
      join([
        ply(side(R, 0, -TH), TH),
        piece(plate(R, holes, -TH, true), { k: 'ply', c: '#a0968a', rough: 0.9, shift: 3.1 }),
      ]),
      mats.stock,
      A,
    );
    this.frame(add);
    this.people();
    this.rear = [];
    B.traverse((o) => {
      if (
        o.isMesh &&
        o.material !== mats.front &&
        o.material !== mats.sheet &&
        !rims.includes(o) &&
        ![...this.letters, ...this.slats].some((l) => {
          for (let p = o; p; p = p.parent) if (p === l.g) return true;
        })
      )
        this.rear.push(o);
    });
    this.rear.push(this.ropes.mesh);
    return this;
  }
  frame(add) {
    const { W, H } = this.m,
      L = this.letters,
      g = [],
      sg = [],
      hw = W / 2,
      lines = [...new Set(L.map((l) => l.line))],
      base = lines.map((i) => L.find((l) => l.line === i).base);
    this.decks = base.map((b) => b - 0.42);
    const cat = (this.cat = Math.min(H - 1.5, base[0] + 3.3)),
      Z1 = -1.72,
      tall = H > 14;
    // battens glued round the edge of the sheet
    for (const s of [-1, 1])
      sg.push(
        beam([s * (hw - 0.1), 0, -TH - 0.06], [s * (hw - 0.1), H, -TH - 0.06], 0.2, 0.12, {
          over: [0, 0, 1],
        }),
      );
    for (const y of [0.12, H - 0.1])
      sg.push(beam([-hw + 0.2, y, -TH - 0.06], [hw - 0.2, y, -TH - 0.06], 0.2, 0.12));
    if (tall)
      for (let y = cat + 2.6; y < H - 2; y += 3.4)
        sg.push(beam([-hw + 0.2, y, -TH - 0.06], [hw - 0.2, y, -TH - 0.06], 0.2, 0.12));
    // uprights stand where no letter needs to be seen
    const gaps = (i) => {
        const q = L.filter((l) => l.line === i).sort((a, b) => a.cx - b.cx);
        return q.slice(1).map((l, j) => (l.b[0] + q[j].b[2]) / 2);
      },
      all = gaps(0),
      mid = all.reduce((a, b) => (Math.abs(b) < Math.abs(a) ? b : a), 9),
      posts = (this.posts = [-hw + 0.16, mid, hw - 0.16]),
      top = H + 0.42;
    for (const x of posts) {
      g.push(beam([x, 0.3, Z1], [x, x === mid ? cat : top, Z1], 0.13, 0.13, { c: '#f2dcc0' }));
      if (x !== mid) g.push(beam([x, 0.3, Z0 + 0.06], [x, top, Z0 + 0.06], 0.13, 0.13, { c: '#f2dcc0' }));
    }
    // decks
    const deck = (y, x0, x1) => {
      for (let i = 0; i < 3; i++)
        g.push(
          beam([x0, y - 0.045, Z0 - 0.17 - i * 0.355], [x1, y - 0.045, Z0 - 0.17 - i * 0.355], 0.335, 0.07, {
            over: [0, 1, 0],
            c: ['#e6cda8', '#dcc09a', '#ead3b2'][i],
          }),
        );
      for (const x of posts)
        if (x > x0 - 0.3 && x < x1 + 0.3)
          g.push(
            beam([x + 0.1, y - 0.15, Z0 + 0.1], [x + 0.1, y - 0.15, Z1 - 0.12], 0.1, 0.13, {
              over: [0, 1, 0],
            }),
          );
      g.push(beam([x0, y - 0.15, Z1 - 0.03], [x1, y - 0.15, Z1 - 0.03], 0.13, 0.07));
    };
    this.decks.forEach((y) => {
      if (y > 0.55) deck(y, -hw + 0.06, hw - 0.06);
    });
    deck(cat, -hw + 0.06, hw - 0.06);
    if (this.decks.at(-1) <= 0.55) this.decks[this.decks.length - 1] = Math.max(0.42, this.decks.at(-1));
    // the wagon it all stands on
    for (let i = 0; i < 6; i++)
      g.push(
        beam([-hw + 0.04, 0.36, Z0 + 0.3 - i * 0.335], [hw - 0.04, 0.36, Z0 + 0.3 - i * 0.335], 0.32, 0.08, {
          over: [0, 1, 0],
          c: i % 2 ? '#b99b74' : '#ab8d68',
        }),
      );
    for (const z of [Z0 + 0.28, Z0 - 1.36])
      g.push(beam([-hw + 0.04, 0.27, z], [hw - 0.04, 0.27, z], 0.12, 0.12));
    for (const x of [-hw + 0.5, -hw / 3, hw / 3, hw - 0.5])
      for (const z of [Z0 + 0.25, Z0 - 1.36]) g.push(castor(x, -0.06, z));
    this.floor = 0.4;
    // braces, pulleys and the beam they hang from
    g.push(
      beam([-hw + 0.1, top - 0.06, Z1], [hw - 0.1, top - 0.06, Z1], 0.13, 0.13),
      beam([-hw + 0.1, top - 0.06, Z0 + 0.06], [hw - 0.1, top - 0.06, Z0 + 0.06], 0.13, 0.13),
    );
    for (const [i, x] of [
      [0, -hw + 0.16],
      [1, hw - 0.16],
    ]) {
      const ys = [0.4, ...this.decks.filter((y) => y > 0.55).sort((a, b) => a - b), cat];
      for (let k = 0; k < ys.length - 1; k++)
        g.push(
          beam(
            [x, ys[k] + 0.1, (k + i) % 2 ? Z0 : Z1],
            [x, ys[k + 1] - 0.2, (k + i) % 2 ? Z1 : Z0],
            0.07,
            0.05,
            { over: [1, 0, 0] },
          ),
        );
    }
    g.push(
      beam([-hw + 0.3, cat + 0.1, Z1 - 0.06], [-hw + 2.1, top - 0.1, Z1 - 0.06], 0.1, 0.04),
      beam([hw - 0.3, cat + 0.1, Z1 - 0.06], [hw - 2.1, top - 0.1, Z1 - 0.06], 0.1, 0.04),
    );
    this.lad = { x: hw - 0.75, y0: 0.4, y1: cat + 0.5, z: Z1 - 0.16 };
    g.push(ladder(this.lad.x, 0.4, cat + 0.5, this.lad.z, 0.4));
    // things left about
    for (const [x, z, s] of [
      [-hw + 0.5, Z1 + 0.1, 1],
      [-hw + 0.95, Z1 + 0.02, 0.9],
      [hw - 1.5, Z1 + 0.1, 1.05],
      [mid + 0.5, Z1, 0.95],
      [mid + 0.92, Z1 + 0.1, 1.05],
      [mid + 0.72, Z1 + 0.06, 0.95],
    ])
      g.push(bag(x, 0.4 + (x === mid + 0.72 ? 0.27 : 0), z, s, x));
    g.push(
      coil(-hw + 1.7, 0.4, Z1 + 0.2, 1.1),
      coil(mid - 0.9, cat, Z1 + 0.3, 0.9),
      tin(hw - 2.3, 0.4, Z1 + 0.16, '#f4f2ec', 1.1),
      tin(hw - 2.05, 0.4, Z1 + 0.3, '#111', 1),
      tin(mid - 0.55, 0.4, Z1 + 0.2, '#b3240f', 0.9),
    );
    // lamps clamped to the uprights
    this.lamps = [
      [-hw + 0.3, cat + 0.95, Z1 - 0.02, 0.55, -0.62],
      [hw - 0.3, cat + 0.95, Z1 - 0.02, -0.55, -0.62],
      [mid, this.decks[0] - 0.3, Z1 - 0.1, 0.5, -0.5],
    ].map(([x, y, z, ry, rx], i) => {
      const k = new T.Group();
      k.position.set(x, y, z);
      k.rotation.set(-rx, ry, 0, 'YXZ');
      const sh = new T.Mesh(lampShade(), this.mats.stock);
      sh.castShadow = false;
      k.add(sh, new T.Mesh(bulb(), this.mats.bulb));
      const l = new T.PointLight('#ffa95c', 22, 11, 1.7);
      l.position.z = 0.16;
      k.add(l);
      this.body.add(k);
      return { k, l };
    });
    const S = this.slats.filter((s) => !s.link);
    this.reeve = S.map((s, i) => {
      const x1 = hw - 0.16 - 0.26 * i,
        y = top - 0.3;
      g.push(
        pulley(s.b[0] + 0.35, y, Z0 - 0.1),
        pulley(s.b[2] - 0.35, y, Z0 - 0.1),
        pulley(x1, y + 0.02, Z0 - 0.5),
      );
      return { s, x1, y, z: Z0 - 0.1 };
    });
    const G0 = L.find((l) => l.line === lines.at(-1));
    this.gee = G0;
    if (G0) g.push(pulley(G0.cx + 0.15, cat - 0.36, Z0 - 0.24));
    add(join(g));
    add(join(sg), this.mats.stock, this.sheet); // chalk
    const size = (this.size = new Mark(3.2, 1.1, () => {}, { px: 110 }));
    size.mesh.rotation.y = Math.PI;
    const last = L.filter((l) => l.line === lines.at(-1)),
      free = Math.max(...last.map((l) => l.b[2])),
      roof = this.decks.length > 1 ? this.decks[0] - 0.16 : cat - 0.2;
    this.freeX = free;
    size.mesh.position.set(Math.min(hw - 1.9, (free + hw) / 2 + 0.1), roof - 0.8, -TH - 0.006);
    if (tall) {
      size.mesh.position.set(1.9, cat + 4.3, -TH - 0.006);
      size.mesh.scale.setScalar(1.2);
    }
    this.sheet.add(size.mesh);
    this.chalk();
    const plan = new Mark(
      2.3,
      1.5,
      (x, w, h) => {
        x.lineWidth = 0.025;
        x.strokeRect(0.1, 0.1, w - 0.2, h - 0.2);
        x.lineWidth = 0.06;
        for (const [y, n] of [
          [0.8, 1.55],
          [1.17, 0.95],
        ]) {
          x.beginPath();
          for (let i = 0; i < 30; i++) x.lineTo(0.25 + (i / 29) * n, y + (i % 2 ? -0.12 : 0.12));
          x.stroke();
        }
        x.lineWidth = 0.025;
        for (const [a, b, y] of [
          [0.25, 0.8, 0.3],
          [1.2, 2, 0.28],
          [1.2, 1.8, 0.4],
        ]) {
          x.beginPath();
          x.moveTo(a, y);
          x.lineTo(b, y);
          x.stroke();
        }
        x.font = `600 .17px ${HANDWRITING}`;
        x.fillText('front', 1.72, 1.3);
      },
      { px: 110 },
    );
    plan.mesh.rotation.y = Math.PI;
    plan.mesh.position.set(Math.min(hw - 1.7, (free + hw) / 2 + 0.2), roof - 2.15, -TH - 0.006);
    if (tall) {
      plan.mesh.position.set(-2.2, cat + 4.3, -TH - 0.006);
      plan.mesh.scale.setScalar(1.2);
    }
    if (tall || free < hw - 2.6) this.sheet.add(plan.mesh);
  }
  // time passes for everything loose, then the things people hold and the ropes they pull go where the hands are
  tick(dt, t, S) {
    for (const l of this.letters) {
      if (l.drop) {
        const a = t - l.drop.t;
        if (a < 0) l.ty = l.ta = 0;
        else if (a < l.drop.hold) {
          l.f = 3.4;
          l.ty = -l.drop.y;
          l.ta = l.drop.a;
          l.tx = l.drop.x || 0;
        } else {
          l.f = 2.1;
          l.ty = l.ta = l.tx = 0;
          if (a > l.drop.hold + 2.5) l.drop = null;
        }
      } else if (S.busy > 0.02) {
        const k = S.busy;
        l.f = 1.6;
        l.ty = -0.022 * k * (1 + Math.sin(t * (1.3 + l.i * 0.17) + l.i * 2.2));
        l.ta = (l.ch === 'v' ? 0.03 : 0.006) * k * Math.sin(t * (1.9 + l.i * 0.1) + l.i);
      } else l.ty = l.ta = l.tx = 0;
      l.tz = l === this.gee && this.shelf ? 0.5 : 0;
      l.tick(dt);
    }
    for (const s of this.slats) {
      if (s.drop) {
        const a = t - s.drop.t;
        s.f = a < s.drop.hold ? 1.5 : 1.1;
        s.ty = a < s.drop.hold ? -s.drop.y : 0;
        s.ta = a < s.drop.hold ? s.drop.a : 0;
        if (a > s.drop.hold + 3) s.drop = null;
      }
      s.hot += ((s.want ? 1 : 0) - s.hot) * Math.min(1, dt * 9);
      s.tz = s.link ? s.hot * 0.24 : s.drop ? 0.02 : 0;
      if (!s.drop && s.link) s.ty = 0;
      s.pull = clamp(-s.y / 0.5, -0.1, 2.4);
      s.tick(dt);
      for (const m of s.g.children) m.castShadow = !!s.off;
    }
    this.open += ((this.peeking || 0) - this.open) * Math.min(1, dt * 11);
    const h = this.peep?.hatch;
    if (h) {
      h.g.rotation.y = 1.95 * this.open;
      const g = this.glimmer();
      g.intensity = 5 * this.open;
      g.position.set(h.cx + 0.35, h.cy + 0.3, 0.75);
    }
    const c = this.m.H / 2,
      k = Math.sin(this.flip || 0),
      q = Math.cos(this.flip || 0);
    this.sheet.rotation.z = this.flip || 0;
    this.sheet.position.set(c * k, c - c * q, 0);
  }
  // the little light behind the peephole. It is there from the start: every lamp more means that all shaders are made anew
  glimmer() {
    return (this.glim ||= this.ctx.scene.add(new T.PointLight('#ffd2a0', 0, 4, 1.6)).children.at(-1));
  }
  // seen from the front, nothing behind may show, not even as a hair of light between two boards. true when the page is shut and still: then it is only a page
  tidy(th) {
    // depthFunc 1 is "always", 3 is "less or equal": while nothing sticks out the front is simply painted over whatever is behind it
    const face = Math.cos(th) > 0.3 && !this.flip,
      open = this.open > 0.004 || this.peeking,
      L = [...this.letters, ...this.slats],
      loose = L.some((l) => l.off),
      shut = Math.abs(th) < 1e-3 && face && !loose && !open;
    for (const l of L)
      l.g.children.forEach((c, i) => {
        if (i && c !== l.hatch?.g) c.visible = !face || !!l.off || !!(l.hatch && open);
      });
    const h = this.peep?.hatch;
    if (h) h.g.children[1].visible = !face || !!open || !!this.peep.off;
    for (const r of this.rims) r.visible = !face || !!r.l.off || !!(r.l.hatch && open);
    for (const o of this.rear) o.visible = !shut;
    const out = !face || L.some((l) => Math.abs(l.z) > 0.003);
    this.mats.sheet.depthFunc = out ? 3 : 1;
    this.mats.front.depthFunc = out || open ? 3 : 1;
    return shut;
  }
  // the window changed size: everything has to be measured, sawn and hung again
  panic(t) {
    this.panicked = t;
    this.letters.forEach((l, i) => {
      l.y = -0.1 - 0.25 * (((i * 7) % 5) / 5);
      l.a = 0.1 * Math.sin(i * 2.7);
      l.x = 0.12 * Math.sin(i * 4.1);
      l.drop = {
        t,
        y: 0.16 + 0.12 * (i % 3),
        a: 0.07 * Math.sin(i * 2.7),
        x: 0.06 * Math.sin(i * 4.1),
        hold: 0.5 + ((i * 7) % 10) * 0.16,
      };
    });
    this.chalk('sawn to fit, just now');
  }
  slip(l, t, o = {}) {
    if (l && !l.drop) l.drop = { t, y: 0.24, a: 0.05 * (l.i % 2 ? 1 : -1), hold: 0.7, ...o };
  }
  after() {
    const R = this.ropes.start(),
      loc = (v) => {
        const p = this.g.worldToLocal(P0.copy(v));
        return [p.x, p.y, p.z];
      };
    for (const p of this.props) p.place(p.m, p.f);
    for (const r of this.reeve) {
      const s = r.s,
        f = s.who,
        [ax, ay] = s.at(s.b[0] + 0.35, s.b[3], 0),
        [bx, by] = s.at(s.b[2] - 0.35, s.b[3], 0);
      R.put(
        [
          [ax, ay, -0.26],
          [s.b[0] + 0.35, r.y + 0.08, r.z],
          [r.x1, r.y + 0.14, Z0 - 0.5],
        ],
        0.02,
      );
      R.put(
        [[bx, by, -0.26], [s.b[2] - 0.35, r.y + 0.08, r.z], [r.x1, r.y + 0.1, Z0 - 0.5], loc(f.R), loc(f.L)],
        0.0,
      );
      R.put([loc(f.L), [f.x + 0.1, f.y + 0.06, f.z + 0.3]], -0.1);
    }
    const g = this.gee;
    if (g && g.who?.line) {
      const f = g.who,
        [tx, ty] = g.at(g.cx + 0.15, g.b[3] - 0.02, 0);
      R.put([[tx, ty, -0.4], [g.cx + 0.15, this.cat - 0.28, Z0 - 0.24], loc(f.L), loc(f.R)], 0);
      R.put([loc(f.R), [f.x - 0.1, f.y + 0.05, f.z + 0.2]], -0.1);
    }
    this.pull.forEach((f) =>
      R.put([[this.m.W / 2 - 0.08, 1.5 + this.pull.indexOf(f) * 0.28, -0.28], loc(f.L), loc(f.R)], 0.05),
    );
    R.done();
  }
  chalk(line = this.note) {
    this.note = line;
    this.size?.redo((x, w) => {
      x.textAlign = 'center';
      x.font = `700 .5px ${HANDWRITING}`;
      x.fillText(`${innerWidth} x ${innerHeight}`, w / 2, 0.48);
      x.font = `600 .27px ${HANDWRITING}`;
      x.fillText(line || 'measured just now', w / 2, 0.92);
    });
  }
}
