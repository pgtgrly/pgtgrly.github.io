/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
/* The clock room: a panel of pixels with a picture of the app being shown, the featured app's letters hanging beside it, and the
   damaged cron job. His fuse is his own weak spot. When he goes, the late letters fall into place. */
import { apps } from './apps.js';
import { draw } from './marks.js';
import { list, spelling } from './words.js';
import { R, LT, TINT } from './pal.js';
import { GLYPH, Relief } from './tex.js';
import { spot } from './stand.js';
import { TWO, DROP } from './ground.js';
const { min, max, sin, floor, random, abs, round } = Math,
  N = 88,
  EDGE = 6,
  LAMPS = [null, TINT.cobalt, TINT.toxic, TINT.red, TINT.day],
  RAMPS = ['teal', 'fire', 'cobalt', 'gold', 'rose', 'moss', 'violet'];
/* an app's own picture as a square of pixels: lit from above, a dark drop behind it, a colour that goes with its place in the list */
const picture = (app, i) => {
  const c = Object.assign(document.createElement('canvas'), { width: N, height: N }),
    x = c.getContext('2d', { willReadFrequently: true });
  draw(x, app, N / 2, N / 2, N * 0.8);
  const a = x.getImageData(0, 0, N, N).data,
    on = (u, v) => u >= 0 && v >= 0 && u < N && v < N && a[(v * N + u) * 4 + 3] > 120,
    d = new Uint8Array(N * N),
    ink = R[RAMPS[i % RAMPS.length]],
    back = R[['violet', 'cobalt', 'brick', 'violet', 'cobalt'][i % 5]];
  for (let u = 0; u < N; u++)
    for (let v = 0; v < N; v++) {
      let q;
      if (on(u, v)) {
        const e = !on(u, v - 1) || !on(u - 1, v),
          f = !on(u, v + 1) || !on(u + 1, v);
        q = ink + (e ? 15 : f ? 5 : 13 - round((v / N) * 5 + ((u + v) & 1) * 0.6));
      } else if (on(u - 3, v - 3)) q = R.violet;
      else q = back + 3 + ((u ^ v) & 1 && v % 4 < 2 ? 1 : 0) + (v > N * 0.7 ? 1 : 0);
      d[u * N + v] = q;
    }
  return d;
};
// one letter, cut into a square of painted iron
const tile = (l) => {
  const n = 34,
    t = new Relief(n, n, 'gold', 0.4);
  t.box(0, 0, n, n, { z: 4, bev: 4, tone: 0.6 })
    .rivets(
      [
        [4, 4],
        [n - 4, 4],
        [4, n - 4],
        [n - 4, n - 4],
      ],
      1.2,
      { tone: 0.8 },
    )
    .grain(0.05);
  const o = t.cut({ wrap: false }),
    g = GLYPH[l];
  if (g)
    g.forEach((row, j) => {
      for (let i = 0; i < 5; i++)
        if ((row >> (4 - i)) & 1)
          for (let a = 0; a < 3; a++)
            for (let b = 0; b < 3; b++) o.d[(10 + i * 3 + a) * n + 7 + j * 3 + b] = R.violet + 1;
    });
  return o;
};
export class Arena {
  constructor(level, crew, { tell }) {
    this.g = level.signs.studio;
    const m = (this.map = level.map);
    this.lt0 = m.lt.slice();
    this.wave = 1;
    this.room = [0, max(0, ((DROP - m.ly) / 4) | 0), min(m.lw, ((690 * TWO - m.lx) / 4) | 0), m.lh];
    this.crew = crew;
    this.tell = tell;
    this.S = level.signs.studio.S;
    this.boss = crew.all.find((o) => o.kind === 'boss');
    this.t = 0;
    this.fuse = 0;
    this.gone = 0;
    this.glow = 0;
    this.pics = list.map(picture);
    this.at = 0;
    this.turn = 1;
    this.from = 0;
    this.way = 1;
    this.sets = list.map((a, i) => {
      if (i) return [];
      const { after, before } = spelling(a);
      return [...after].map((l, k) => ({
        img: tile(l),
        late: k >= before.length,
        y: 0,
        v: 0,
        on: k < before.length,
      }));
    });
    const f = (this.frame = new Relief(N + EDGE * 2, N + EDGE * 2, 'steel', 0.36));
    f.box(0, 0, N + EDGE * 2, N + EDGE * 2, { z: 4, bev: 3, tone: 0.42 })
      .rivets(
        [
          [3, 3],
          [N + 9, 3],
          [3, N + 9],
          [N + 9, N + 9],
        ],
        1.4,
        { tone: 0.8 },
      )
      .noise(0.2, 12, 3)
      .dirt(0.3);
    this.img = f.cut({ wrap: false });
    const s = new Relief(56, 56, 'steel', 0.4);
    s.box(0, 0, 56, 7, { z: 4, bev: 2, tone: 0.6 }).rivets(
      [
        [4, 3],
        [52, 3],
      ],
      1.2,
      { tone: 0.8 },
    );
    this.plank = s.cut({ wrap: false });
    for (let u = 0; u < 56; u++) this.plank.d.fill(0, u * 56 + 7, u * 56 + 56);
    this.show();
    apps.on(({ app, d }) => {
      this.from = this.at;
      this.at = max(
        0,
        list.findIndex((a) => a.slug === app.slug),
      );
      this.way = d;
      this.turn = 0;
      this.wave = 0;
      this.since = 0;
      this.tell('lift', this.boss);
      return new Promise((ok) => setTimeout(ok, 240));
    });
  }
  /* everything here is placed by where it should be in the picture at this stop */
  /* low: a short tall window. The picture takes all the height there is, and everybody else stands beside it */
  hang(tall, W, VH, low) {
    this.tall = tall;
    const side = tall && low;
    const g = this.g,
      P = this.S.P,
      b = this.boss,
      left = tall ? 5 : W / 2 + ((g.c + g.w - g.c0) * g.F) / g.d + 14,
      room = tall ? W * 0.5 : W - left - 12,
      L = this.sets[0] || [],
      n = max(1, L.length),
      wide = side ? W * 0.44 : tall ? W * 0.62 : (g.w * g.F) / g.d,
      gap = min(wide / n, tall ? 21 : min(34, VH - g.foot - 12)),
      row = side ? 5 : tall ? VH * g.top - gap - 2 : g.foot + 7,
      big = min(room, side ? VH * g.top - 8 : tall ? row - 9 : VH * 0.62),
      put = (t, col, row, size) => {
        const p = spot(g, W, t, col, row + size),
          w = size * p.one,
          [x1, y1] = P(p.a, p.c),
          [x2, y2] = P(p.a, p.c + w);
        return { x1, y1, x2, y2, z: p.z, tall: w };
      };
    this.panel = { ...put(tall ? g.d + 6 : 330, left + (room - big) / 2, tall ? 5 : 7, big), img: this.img };
    const mid = left + room / 2;
    // the damaged cron job: in front of the picture, or, in a tall window, on top of the sign
    const t = tall ? g.d + 10 : 250,
      foot = tall ? VH * g.top + 3 : g.hz + ((g.eye + 96) * g.F) / t,
      p = spot(g, W, t, side ? W * 0.83 : tall ? W * 0.79 : mid, foot),
      [x, y] = P(p.a, p.c);
    b.home = { x, y };
    b.x = x;
    b.y = y;
    b.scale = ((side ? W * 0.3 : tall ? W * 0.4 : min(room * 0.98, 190)) * p.one) / 212;
    b.lift = max(0, p.z + 96);
    b.z = -96 + b.lift;
    b.sway = tall ? 5 : 16;
    // the letters: on hooks under the sign, or under the picture
    // where Fetch waits: a shelf of his own in a tall window, or the floor. He runs from the fuse, and goes to look at a new picture
    const place = (t, col, row) => {
        const p = spot(g, W, t, col, row),
          [x, y] = P(p.a, p.c);
        return { x, y, z: p.z, one: p.one };
      },
      floorAt = (t) => g.hz + ((g.eye + 96) * g.F) / t;
    this.shelf = null;
    if (side) {
      const q = place(g.d + 9, W * 0.6, VH * g.top + 2);
      this.wait = this.look = this.hide = { ...q, seat: true, scale: (W * 0.16 * q.one) / 34 };
    } else if (tall) {
      const size = W * 0.3,
        r = VH * g.top * 0.5;
      this.shelf = { ...put(g.d + 8, W * 0.79 - size / 2, r, size), img: this.plank };
      const q = place(g.d + 9, W * 0.79, r + 2);
      this.wait = this.look = this.hide = { ...q, seat: true, scale: (W * 0.19 * q.one) / 34 };
    } else {
      const t = ((g.eye + 96) * g.F) / (VH - 8 - g.hz);
      this.wait = place(t, W * 0.5, VH - 8);
      this.look = place(236, mid - big * 0.62, floorAt(236));
      this.hide = place(240, W * 0.05, floorAt(240));
    }
    const from = side ? W * 0.54 : tall ? left : left - 14 - wide + (wide - gap * n) / 2;
    L.forEach((l, i) => {
      l.at = put(tall ? g.d + 4 : g.d + 4, from + i * gap, row, gap * 0.93);
    });
  }
  spot() {
    return this.fuse > 0 && !this.tall ? this.hide : this.since < 2.4 ? this.look : this.wait;
  }
  // the picture slides down behind the frame like a lift, the next one follows it
  show() {
    const e = this.turn,
      n = this.img.h,
      k = floor(min(1, e) * N),
      a = this.pics[this.from],
      b = this.pics[this.at];
    if (!b) return;
    for (let u = 0; u < N; u++)
      for (let v = 0; v < N; v++) {
        let q;
        if (e >= 1) q = b[u * N + v];
        else if (this.way > 0) {
          const y = v - k;
          q = abs(y) < 2 ? LT.amber : y >= 0 ? a[u * N + y] : b[u * N + N + y];
        } else {
          const y = v + k;
          q = abs(y - N) < 2 ? LT.amber : y < N ? a[u * N + y] : b[u * N + y - N];
        }
        this.img.d[(u + EDGE) * n + v + EDGE] = q;
      }
  }
  boards() {
    const L = this.at === 0 && this.turn > 0.5 ? this.sets[0] || [] : [];
    return [
      this.panel,
      ...(this.shelf ? [this.shelf] : []),
      ...L.filter((l) => l.on && l.at).map((l, i) => ({
        ...l.at,
        img: l.img,
        z: l.at.z + (l.y * 0.01 + sin(this.t * 1.4 + i) * 0.035) * l.at.tall,
      })),
    ];
  }
  /* the lamps of the whole room follow the app: the new colour runs out from the picture */
  tide(dt) {
    if (this.wave >= 1) return;
    this.wave = min(1, this.wave + dt / 1.3);
    const m = this.map,
      r = this.wave * 420,
      to = LAMPS[this.at % LAMPS.length],
      [x0, y0, x1, y1] = this.room,
      px = (this.panel.x1 - m.lx) / 4,
      py = (this.panel.y1 - m.ly) / 4;
    for (let y = y0; y < y1; y++)
      for (let x = x0; x < x1; x++)
        if ((x - px) ** 2 + (y - py) ** 2 < r * r) {
          const i = y * m.lw + x;
          m.lt[i] = to ?? this.lt0[i];
        }
  }
  light() {
    if (this.fuse > 0 || this.gone > 0) return false;
    this.fuse = 2.1;
    this.tell('fuse', this.boss);
    return true;
  }
  step(dt) {
    this.t += dt;
    this.since = (this.since ?? 9) + dt;
    if (this.turn < 1) {
      this.turn = min(1, this.turn + dt * 1.5);
      this.show();
      if (this.turn === 1) this.tell('shut', this.boss);
    }
    const b = this.boss,
      c = this.crew;
    this.glow = max(0, this.glow - dt * 1.4);
    this.tide(dt);
    if (this.fuse > 0) {
      this.fuse -= dt;
      b.st = ((this.t * 6) | 0) % 2 ? 'act' : 'hurt';
      b.t = 0.3;
      if (random() < dt * 40) c.pop(b.x, b.y, b.z + 112, 1);
      if (this.fuse <= 0) {
        c.burst(b, 4);
        for (let i = 0; i < 26; i++)
          c.part(b.x, b.y, b.z + 60, c.sparks[i % 4], {
            lit: true,
            size: 0.8,
            life: 0.8 + random(),
            vz: 120 + random() * 260,
          });
        b.on = false;
        b.gone = true;
        this.gone = 9;
        this.glow = 1;
        c.sent++;
        this.tell('boom', b);
        (this.sets[0] || [])
          .filter((l) => l.late)
          .forEach((l, i) => {
            l.on = true;
            l.y = 900 + i * 260;
            l.v = 0;
          });
      }
    }
    // he comes back down through the roof, a little embarrassed
    if (this.gone > 0) {
      this.gone -= dt;
      if (this.gone <= 0) {
        b.on = true;
        b.gone = false;
        b.x = b.home.x;
        b.y = b.home.y;
        b.drop = 240;
        for (const l of this.sets[0] || []) if (l.late) l.leave = true;
      }
    }
    if (b.drop > 0) {
      b.drop = max(0, b.drop - dt * 300);
      b.z = -96 + b.lift + b.drop;
      if (!b.drop) this.tell('land', b);
    }
    for (const l of this.sets[0] || []) {
      if (!l.late || !l.on) continue;
      if (l.leave) {
        l.y += dt * 900;
        if (l.y > 900) {
          l.on = false;
          l.leave = false;
        }
        continue;
      }
      if (l.y > 0 || l.v) {
        l.v -= 3400 * dt;
        l.y += l.v * dt;
        if (l.y <= 0) {
          l.y = 0;
          if (l.v < -300) {
            l.v *= -0.34;
            this.tell('tile', b);
          } else l.v = 0;
        }
      }
    }
  }
}
