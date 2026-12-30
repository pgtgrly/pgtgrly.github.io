/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// Everything that is seen, put on the bench from the far end to the near one.
import { clip, ease, mix, max, min, sin, cos, hypot } from './paintbox.js';
import { level } from './stage/levels.js';
import { bench } from './bench.js';
import { easel, LAYERS } from './skins.js';
import { view } from './view.js';
import { outline } from './dolls.js';
import { measured, shapes, opening, further, open } from './nest.js';
import { mother } from './mother.js';
import { woodTile } from './timber.js';
import { letterDoll, onlyLetter, smallHalves, GLYPHS } from './ten.js';
import { room } from './room.js';
import { turn, at, wide } from './place.js';
import { SUNS, BARK } from './light.js';
import { botchSkin, nightSkin, paleSkin } from './sisters.js';

const unit = (v) => {
  const l = hypot(...v);
  return v.map((x) => x / l);
};
const cross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
const blend = (a, b, t) => a.map((x, i) => mix(x, b[i], t));

export function world(kit, next, held) {
  const full = level.now === 'full',
    b = bench(kit, { side: full ? 1536 : 1024, layers: 8 }),
    paint = easel(b),
    around = full ? 96 : 56;
  let v, dolls, painted;
  const home = room(b, full);
  const small = smallHalves(full ? 40 : 26),
    ten = { upper: b.shape(small.upper), lower: b.shape(small.lower) };

  function size(s) {
    const { W, H, frames } = s;
    v = view(W, H);
    const old = dolls;
    dolls = frames.map((f, i) => {
      if (i) return measured(f, W, H);
      // the first one stands on the table, under the words
      const top = f.words.y + f.words.h + 0.012 * H,
        foot = 0.815 * H,
        R = min((foot - top) / 3.5, 0.34 * W);
      const line = outline({ head: 0.66 * R, belly: R, seam: -2.3 * R, foot: -3.5 * R });
      return { line, crown: foot - 3.5 * R, R, S: foot - 1.2 * R, first: true };
    });
    for (const [i, d] of dolls.entries()) {
      d.gone = frames[i].end - frames[i].top;
      Object.assign(d, shapes(b, d.line, around, old?.[i]));
    }
    home.size(dolls[0], v);
  }
  function* skins() {
    yield* paint.cells(LAYERS.small, 4, 4, 10 + GLYPHS.length, (c, i) => (i < 10 ? letterDoll(c, i) : onlyLetter(c, i - 10)));
    yield* paint.tile(LAYERS.wood, woodTile);
    yield* paint.skin(LAYERS.home, dolls[0].line.room, mother(dolls[0].line));
    b.smooth();
  }
  function* later() {
    yield* paint.skin(LAYERS.studio, dolls[1].line.room, botchSkin(dolls[1].line));
    yield* paint.skin(LAYERS.talks, dolls[2].line.room, nightSkin(dolls[2].line));
    yield* paint.skin(LAYERS.writing, dolls[3].line.room, paleSkin(dolls[3].line));
    yield* paint.skin(LAYERS.end, dolls[4].line.room, mother(dolls[4].line, { calm: 1 }));
    yield;
    b.smooth();
    paint.done();
  }

  /* ---- one doll, whole or in halves ---- */
  const LOOKS = [
    { layer: LAYERS.home, marks: 30, shine: 1 },
    { layer: LAYERS.studio, marks: 30, shine: 1 },
    { layer: LAYERS.talks, marks: 30, shine: 0.9 },
    { layer: LAYERS.writing, marks: 30, shine: 0.45 },
    { layer: LAYERS.end, marks: 30, shine: 1 },
  ];
  function halvesOf(i, o, hall, far, spin = 0) {
    const d = dolls[i],
      look = { ...LOOKS[i], wood: BARK[i], hall, far, soft: 0.16 };
    b.put(d.lower, wide(turn(0, -o.cup.y, o.cup.z, 1, spin), o.cup.r / d.R, o.cup.tall, o.cup.r / d.R), look);
    b.put(d.upper, wide(turn(0, -o.lid.y, o.lid.z, 1, 0), o.lid.r / d.R, o.lid.tall, o.lid.r / d.R), { ...look, marks: 6 });
  }

  function draw(s) {
    const { W, H, i, p, u } = s;
    const last = dolls.length - 1;
    v.low = H * mix(0.12, 0.3, ease(u));
    const values = {
      rows: v.rows(),
      eye: v.eye,
      dots: [s.gl.canvas.width, s.gl.canvas.height],
      time: s.t,
    };
    const t = ease(p),
      A = SUNS[i],
      B = SUNS[min(last, i + 1)];
    const sun = unit(blend(A.sun, B.sun, t)),
      across = unit(cross([0, 1, 0], sun)),
      upright = cross(sun, across);
    Object.assign(values, {
      sun,
      across,
      upright,
      glass: sun,
      day: blend(A.day, B.day, t),
      sky: blend(A.sky, B.sky, t),
      ground: blend(A.ground, B.ground, t),
      air: SUNS[0].air,
      pane: home.pane(across, upright, v),
    });
    // which hollows there are: the one we are in, and the one that opens
    const now = i < last ? opening(i, p, s.past, dolls[i], dolls[i + 1], v) : null;
    const old = [];
    for (let k = i - 1, away = p; k >= 0 && old.length < 2; k--, away++) {
      const o = opening(k, 1, s.frames[k + 1].top - s.frames[k].end, dolls[k], dolls[k + 1], v);
      old.push({ k, away, o: further(o, 1 + 1.2 * away, v, 1 - 0.5 * ease(away) * (away > 1 ? 1.35 : 1)) });
    }
    const hole = (o, k) =>
      o ? [0, o.cup.z, o.cup.r * 0.93, 0] : [0, 0, 1000, k === 0 && i === 0 ? 1 : 0];
    const slit = (o, bright) => (o ? [-o.cup.y, -o.lid.y, 0.018 * H + 0.012 * o.cup.r, bright] : [0, 0, 1, 0]);
    values.hall = [...hole(old[0]?.o, 0), ...hole(now && p > 0 ? now : null, 1)];
    values.gap = [...slit(old[0]?.o, 1), ...slit(now && p > 0 ? now : null, 1)];
    values.beyond = [...SUNS[max(0, i)].beyond, ...B.beyond];
    values.bark = [...(old[0] ? BARK[old[0].k] : [1, 1, 1]), ...BARK[i]].map((x) => x * x);
    // the words of the doll we are at, and of the one that comes up
    const box = (k) => {
      const f = s.frames[k],
        w = f?.words;
      if (!w || !k) return [0, 0, 0, 0];
      const y = w.y + f.top - (k > i ? f.top - s.left : f.top + s.inside + s.past);
      return [w.x - W / 2 - 8, -(y + w.h + 6), w.x + w.w - W / 2 + 8, -y + 6];
    };
    values.calm = [...box(i), ...box(i + 1)];
    values.quiet = [i ? 1 : 0, 22, 0, 0, i < last ? 1 : 0, 22, 0, 0];
    const caster = (d, crown, k) => [0, -d.R, -(crown - d.line.neck), -crown];
    const c0 = dolls[i].crown - s.inside - s.past,
      c1 = i < last ? dolls[i + 1].crown + s.left : 0;
    values.stand = [...caster(dolls[i], c0), ...(i < last ? caster(dolls[i + 1], c1) : [0, 0, 0, 0])];
    values.girth = [dolls[i].R, dolls[i].line.head, 0, 0, ...(i < last ? [dolls[i + 1].R, dolls[i + 1].line.head, 0, 0] : [0, 0, 0, 0])];

    const clear = i === 0 ? SUNS[0].air : SUNS[i].beyond.map((x) => min(1, Math.sqrt(x * 0.62)));
    kit.onto(null);
    s.gl.clearColor(...clear, 1);
    s.gl.clear(s.gl.COLOR_BUFFER_BIT | s.gl.DEPTH_BUFFER_BIT);

    if (i === 0) home.draw(s, v, now, p);
    for (const q of old.reverse()) halvesOf(q.k, q.o, 0, clip(0.1 + 0.42 * q.away) * 0.7);
    if (now && p > 0) halvesOf(i, now, 2, 0);
    else {
      const d = dolls[i],
        y = d.S - d.gone;
      const whole = { r: d.R, y, tall: 1, z: -d.R };
      halvesOf(i, { lid: whole, cup: whole }, 0, 0);
    }
    if (i < last && p > 0.02) {
      const d = dolls[i + 1],
        whole = { r: d.R, y: d.S + s.left, tall: 1, z: -d.R };
      halvesOf(i + 1, { lid: whole, cup: whole }, 1, 0);
    }
    b.draw(values);
  }
  return {
    async ready() {
      await kit.ready();
      const first = next.add(skins, { at: 0 });
      if (held) {
        next.add(later, { at: 0 });
        next.now();
      } else {
        await next.hurry();
        next.add(later, { at: 1 });
      }
      await first;
    },
    size,
    level() {},
    jump() {},
    step(s, dt) {},
    draw,
    tap() {},
    press() {},
    change() {},
  };
}
