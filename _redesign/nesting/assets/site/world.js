/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// Everything that is seen, put on the bench from the far end to the near one.
import { clip, ease, mix, min, hypot, abs } from './paintbox.js';
import { level } from './stage/levels.js';
import { bench } from './bench.js';
import { easel, LAYERS } from './skins.js';
import { view } from './view.js';
import { outline } from './dolls.js';
import { measured, shapes, opening, further } from './nest.js';
import { mother } from './mother.js';
import { botchSkin, nightSkin, paleSkin, SCREEN } from './sisters.js';
import { woodTile } from './timber.js';
import { letterDoll, onlyLetter, GLYPHS } from './ten.js';
import { ten as tenOf, DONE } from './name.js';
import { smallThing, WHITE } from './atlas.js';
import { room } from './room.js';
import { crew as crewOf } from './crew.js';
import { ledge } from './ledge.js';
import { halls } from './halls.js';
import { morning } from './morning.js';
import { studio } from './studio.js';
import { theatre } from './theatre.js';
import { sheet, SKIN } from './lathe.js';
import { apps } from './apps.js';
import { turn, at, wide, on, rod } from './place.js';
import { SUNS, BARK } from './light.js';

const unit = (v) => {
  const l = hypot(...v);
  return v.map((x) => x / l);
};
const cross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
const blend = (a, b, t) => a.map((x, i) => mix(x, b[i], t));
const blinks = (t, each) => (abs(((t * each) % 1) - 0.5) < 0.05 * each ? 0.1 : 1);
const LOOKS = [
  { layer: LAYERS.home, marks: 30, shine: 1 },
  { layer: LAYERS.studio, marks: 30, shine: 1 },
  { layer: LAYERS.talks, marks: 30, shine: 0.9 },
  { layer: LAYERS.writing, marks: 30, shine: 0.45 },
  { layer: LAYERS.end, marks: 30, shine: 1 },
];

export function world(kit, next, held) {
  const full = level.now === 'full',
    b = bench(kit, { side: full ? 1536 : 1024, layers: 9 }),
    paint = easel(b),
    around = full ? 96 : 56;
  const crew = crewOf(b, full),
    home = room(b, full, crew),
    ten = tenOf(b, full),
    rims = ledge(crew, b),
    inside = halls(b, full),
    table = morning(b, home, crew, rims),
    toys = studio(b, crew, full),
    stage = theatre(b, crew, full),
    face = b.shape(sheet(SKIN, false, 1));
  let v,
    dolls,
    woken = [99, 99, 99, 99, 99], // seconds since somebody knocked at each of them
    since = 0; // seconds since the biggest doll was put on the table

  function size(s) {
    const { W, H, frames } = s,
      old = dolls;
    v = view(W, H);
    dolls = frames.map((f, i) => {
      if (i) return measured(f, W, H);
      // the first one stands on the table, under the words
      const top = f.words.y + f.words.h + 0.012 * H,
        foot = (W > H * 0.95 ? 0.83 : 0.772) * H,
        R = min((foot - top) / 3.3, 0.36 * W);
      const line = outline({ head: 0.65 * R, belly: R, seam: -2.24 * R, foot: -3.3 * R });
      return { line, crown: foot - 3.3 * R, R, S: foot - 1.06 * R };
    });
    for (const [i, d] of dolls.entries()) {
      d.gone = frames[i].end - frames[i].top;
      Object.assign(d, shapes(b, d, around, old?.[i]));
    }
    home.size(dolls[0]);
    ten.size(dolls[0], v);
    toys.fit(dolls[1].niche, dolls[1].line.seam);
    stage.fit(dolls[2].niche, dolls[2].line.seam);
    if (!toys.kind) toys.change(apps.app);
  }
  function* first() {
    yield* paint.cells(LAYERS.small, 4, 4, 10 + GLYPHS.length, (c, i) =>
      i < 10 ? letterDoll(c, i) : onlyLetter(c, i - 10),
    );
    yield* paint.cells(LAYERS.crew, 4, 4, 16, smallThing);
    yield* paint.tile(LAYERS.wood, woodTile);
    yield* paint.skin(LAYERS.home, dolls[0].line.room, mother(dolls[0].line));
    b.smooth();
  }
  function* later() {
    yield* paint.cells(LAYERS.toys, 4, 4, toys.cells, toys.paint);
    yield* paint.skin(LAYERS.studio, dolls[1].line.room, botchSkin(dolls[1].line));
    yield* paint.skin(LAYERS.talks, dolls[2].line.room, nightSkin(dolls[2].line));
    yield* paint.skin(LAYERS.writing, dolls[3].line.room, paleSkin(dolls[3].line));
    yield* paint.skin(LAYERS.end, dolls[4].line.room, mother(dolls[4].line, { calm: 1 }));
    yield;
    b.smooth();
    paint.done();
  }

  /* ---- one doll, whole or in halves ---- */
  const whole = (d, y) => ({ r: d.R, y, tall: 1, z: -d.R });
  // `sway` is how she moves by herself: lean and tip in radians, up in half widths
  function halvesOf(i, o, hall, far, sway) {
    const d = dolls[i],
      look = { ...LOOKS[i], wood: BARK[i], hall, far, soft: 0.05 };
    let lower = wide(at(0, -o.cup.y, o.cup.z), o.cup.r / d.R, o.cup.tall, o.cup.r / d.R),
      upper = wide(at(0, -o.lid.y, o.lid.z), o.lid.r / d.R, o.lid.tall, o.lid.r / d.R);
    if (sway) {
      const foot = o.cup.y + d.deep * o.cup.tall,
        lean = (m) => on(turn(0, -foot, o.cup.z, 1, 0, sway.lean), on(at(0, foot, -o.cup.z), m));
      lower = lean(lower);
      upper = lean(on(upper, turn(0, sway.up * d.R, 0, 1, sway.spin, 0, sway.tip)));
    }
    b.put(d.lower, lower, look);
    b.put(d.upper, upper, { ...look, marks: 6 });
    return { lower, upper };
  }
  // what is not painted on a doll but stuck to her
  function dress(i, m, look, s) {
    const { line, niche, frame, thread, hollow } = dolls[i],
      h = line.head,
      eyes = blinks(s.t + i * 1.7, 0.23);
    const plain = { layer: LAYERS.crew, cell: WHITE, shine: 1.4, ...look },
      gold = { ...plain, dye: [0.96, 0.69, 0.22] };
    if (i === 1) {
      // Botch: two tall lights behind glass, and what is left of an antenna
      const dx = 0.05 * Math.sin(s.t * 0.6);
      for (const q of [-1, 1]) {
        const e = line.spot('head', (q * 0.3 + dx) * h, (SCREEN.y - 0.02) * h);
        const spot = turn(e.at[0], e.at[1] - line.seam, e.at[2], h, e.turn);
        b.thin(
          face,
          on(
            m.upper,
            wide(turn(e.at[0] * 1.03, e.at[1] - line.seam, e.at[2] * 1.03, h, e.turn), 0.6, 0.9, 1),
          ),
          { dye: [0.3, 0.75, 0.66], much: 0.5 * eyes, kind: 1, add: 1 },
        );
        b.put(crew.parts.ball, on(m.upper, wide(spot, 0.2, 0.44 * eyes, 0.1)), {
          ...plain,
          dye: [0.8, 1, 0.93],
          glow: 0.8,
        });
      }
      const y = -line.seam;
      const way = [[0, y - 0.03 * h, 0], [0.13 * h, y + 0.26 * h, 0], [-0.06 * h, y + 0.44 * h, 0]]; // prettier-ignore
      for (let k = 0; k < 2; k++)
        b.put(crew.parts.peg, on(m.upper, rod(way[k], way[k + 1], 0.055 * h)), gold);
      b.put(crew.parts.ball, on(m.upper, at(way[2][0], way[2][1] + 0.05 * h, 0, 0.17 * h)), {
        ...plain,
        dye: [1, 0.86, 0.46],
        glow: 0.55 + 0.12 * Math.sin(s.t * 3),
      });
    } else if (i === 3) {
      // her glasses, and her eyes when she is awake
      const up = clip(woken[3] * 5) * clip((9 - woken[3]) * 2);
      if (up > 0.05) crew.beads(m.upper, line, look, { x: 0.24, y: 1.5, r: 0.062, eyes: up * eyes });
      const ends = [];
      for (const q of [-1, 1]) {
        const e = line.spot('head', q * 0.27 * h, 1.52 * h);
        const lens = on(
          turn(e.at[0] * 1.02, e.at[1] - line.seam, e.at[2] + 0.1 * h, 1, e.turn * 0.7),
          turn(0, 0, 0, 1, 0, 0, Math.PI / 2),
        );
        b.put(crew.parts.ring, on(m.upper, wide(lens, 0.45 * h, 0.24 * h, 0.45 * h)), gold);
        ends.push([e.at[0] * 0.3, e.at[1] - line.seam + 0.05 * h, e.at[2] + 0.14 * h]);
        b.put(
          crew.parts.peg,
          on(
            m.upper,
            rod(
              [e.at[0] * 1.9, e.at[1] - line.seam + 0.05 * h, e.at[2] - 0.02 * h],
              [q * 0.98 * h, e.at[1] - line.seam + 0.12 * h, 0.1 * h],
              0.03 * h,
            ),
          ),
          gold,
        );
      }
      b.put(crew.parts.peg, on(m.upper, rod(ends[0], ends[1], 0.045 * h)), gold);
    } else crew.beads(m.upper, line, look, { x: 0.24, y: 1.46, r: 0.072, eyes });
    if (!niche) return;
    b.put(frame, m.upper, gold);
    b.put(thread, on(m.upper, at(0, 0, 0.026 * line.belly)), {
      ...plain,
      dye: i === 1 ? [0.62, 0.2, 0.08] : [0.36, 0.2, 0.62],
    });
    const inner = { hall: 4 + look.hall };
    b.put(hollow, m.upper, {
      layer: LAYERS.wood,
      wood: i === 1 ? [1, 0.74, 0.5] : [0.42, 0.4, 0.8],
      shine: 0.4,
      ...inner,
    });
    // the lamp that all of it is lit by
    const y = niche.top - line.seam - 0.02 * niche.high,
      z = mix(niche.back, niche.front, 0.62);
    b.put(
      crew.parts.bell,
      on(
        m.upper,
        wide(at(0, y - 0.1 * niche.high, z), 0.17 * niche.high, 0.12 * niche.high, 0.17 * niche.high),
      ),
      gold,
    );
    b.put(crew.parts.ball, on(m.upper, at(0, y - 0.11 * niche.high, z, 0.075 * niche.high)), {
      ...plain,
      dye: [1, 0.9, 0.66],
      glow: 0.85,
    });
    b.thin(face, on(m.upper, at(0, y - 0.12 * niche.high, z + 4, 0.9 * niche.high)), {
      dye: [1, 0.74, 0.38],
      much: 0.36,
      kind: 1,
      add: 1,
    });
    if (i === 1) toys.draw(m.upper, inner, face);
    else stage.draw(m.upper, inner, face, { t: s.t, open: ease((s.u - 1.55) / 0.4), woken: woken[2] });
  }
  // where that lamp hangs, in the room
  const lamp = (d, lift) => {
    if (!d?.niche) return [0, 0, 0, 1];
    const { niche, line } = d;
    return [
      0,
      -(lift - (niche.top - line.seam - 0.16 * niche.high)),
      -d.R + mix(niche.back, niche.front, 0.8),
      niche.high * 0.95,
    ];
  };

  /* ---- which light, and where it gets in ---- */
  function shells(s) {
    const { i, p, frames } = s,
      now = i < dolls.length - 1 && p > 0 ? opening(i, p, s.past, dolls[i], dolls[i + 1], v) : null,
      old = [];
    for (let k = i - 1, away = p; k >= 0 && old.length < 2; k--, away++) {
      const o = opening(k, 1, frames[k + 1].top - frames[k].end, dolls[k], dolls[k + 1], v),
        less = 1 - 0.5 * ease(away) * (away > 1 ? 1.35 : 1);
      old.push({ k, away, o: further(o, 1 + 1.2 * away, v, less) });
    }
    return { now, old };
  }
  function light(s, { now, old }) {
    const { W, H, i, p } = s,
      last = dolls.length - 1,
      t = ease(p),
      A = SUNS[i],
      B = SUNS[min(last, i + 1)],
      near = old[0];
    const sun = unit(blend(A.sun, B.sun, t)),
      across = unit(cross([0, 1, 0], sun)),
      upright = cross(sun, across);
    const hole = (o, open) => (o ? [0, o.cup.z, o.cup.r * 0.93, 0] : [0, 0, 1000, open]),
      slit = (o) => (o ? [-o.cup.y, -o.lid.y, 0.018 * H + 0.012 * o.cup.r, 1] : [0, 0, 1, 0]);
    // the words of a doll, as a box on her belly
    const box = (k) => {
      const w = k && frames(k);
      if (!w) return [0, 0, 0, 0];
      return [w.x - W / 2 - 8, -(w.y + w.h + 6), w.x + w.w - W / 2 + 8, -w.y + 6];
    };
    const up = (k) => (k > i ? s.left : -s.inside - s.past);
    const frames = (k) => {
      const w = s.frames[k]?.words;
      return w && { ...w, y: w.y + up(k) };
    };
    const caster = (k) => {
      const d = dolls[k],
        crown = d ? d.crown + up(k) : 0;
      return d ? [0, -d.R, -(crown - d.line.neck), -crown] : [0, 0, 0, 0];
    };
    const girth = (d) => (d ? [d.R, d.line.head, 0, 0] : [0, 0, 0, 0]);
    return {
      rows: v.rows(),
      eye: v.eye,
      dots: [s.gl.canvas.width, s.gl.canvas.height],
      time: s.t,
      sun,
      across,
      upright,
      glass: sun,
      day: blend(A.day, B.day, t),
      sky: blend(A.sky, B.sky, t),
      ground: blend(A.ground, B.ground, t),
      air: blend(
        SUNS[0].air,
        SUNS[1].beyond.map((x) => x * 0.75),
        t,
      ),
      pane: home.pane(across, upright),
      hall: [...hole(near?.o, i === 0 ? 1 : 0), ...hole(now, 0)],
      gap: [...slit(near?.o), ...slit(now)],
      beyond: [...A.beyond, ...B.beyond],
      bark: [...(near ? BARK[near.k] : [1, 1, 1]), ...BARK[i]].map((x) => x * x),
      calm: [...box(i), ...box(i + 1)],
      quiet: [i ? 1 : 0, 40, 0, 0, i < last ? 1 : 0, 40, 0, 0],
      lamps: [
        ...lamp(dolls[i], dolls[i].S + up(i)),
        ...lamp(dolls[i + 1], (dolls[i + 1]?.S ?? 0) + up(i + 1)),
      ],
      stand: [...caster(i), ...caster(i + 1)],
      girth: [...girth(dolls[i]), ...girth(dolls[i + 1])],
    };
  }

  function draw(s) {
    const { H, i, p, t } = s,
      last = dolls.length - 1;
    v.low = H * mix(0.12, 0.3, ease(s.u));
    const all = shells(s),
      { now, old } = all,
      values = light(s, all);
    const sky = i === 0 ? values.air : SUNS[i].beyond,
      eyes = blinks(t, 0.29);
    kit.onto(null);
    s.gl.clearColor(...sky.map((x) => min(1, Math.sqrt(x * 0.62))), 1);
    s.gl.clear(s.gl.COLOR_BUFFER_BIT | s.gl.DEPTH_BUFFER_BIT);

    if (i === 0) home.draw(s, now, p);
    for (const { k, o, away } of old.reverse()) {
      const far = clip(0.42 * away) * 0.75;
      halvesOf(k, o, 0, far);
      if (away >= 1) continue;
      inside.draw(k, o, { bark: BARK[k], look: { hall: 0, far }, t, q: 1 });
      rims.draw(o, dolls[k], {
        q: 1,
        run: t + k * 2.2,
        side: rims.side(v, o),
        look: { hall: 0, cell: WHITE, far },
        eyes,
      });
    }
    if (now) {
      inside.draw(i, now, { bark: BARK[i], look: { hall: 1 }, t, q: p });
      rims.draw(now, dolls[i], {
        q: p,
        run: t + i * 2.2,
        side: rims.side(v, now),
        look: { hall: 1, cell: WHITE },
        eyes,
      });
    }
    if (i < last && p > 0.02) {
      const w = whole(dolls[i + 1], dolls[i + 1].S + s.left);
      dress(i + 1, halvesOf(i + 1, { lid: w, cup: w }, 1, 0), { hall: 1 }, s);
    }
    const w = whole(dolls[i], dolls[i].S - s.inside),
      sway = i === 0 ? ten.bigOne(since) : null;
    if (sway) for (const k in sway) sway[k] *= 1 - ease(p / 0.05);
    const m = halvesOf(i, now ?? { lid: w, cup: w }, now ? 2 : 0, 0, sway);
    dress(i, m, { hall: 0 }, s);
    if (i === 0 && home.far < 1) {
      ten.painted(since, m, { hall: 0 });
      table(s, since, dolls[0].R);
      ten.draw(since, home.place, { hall: 0, far: home.far });
      home.dust(s, full ? 60 : 26);
    }
    b.draw(values);
  }
  // how far the page is through the studio
  const progress = (s) => clip((s.u - 0.55) / 0.95);
  return {
    async ready() {
      await kit.ready();
      const done = next.add(first, { at: 0 });
      if (held) {
        next.add(later, { at: 0 });
        next.now();
      } else {
        await next.hurry();
        next.add(later, { at: 1 });
      }
      await done;
    },
    size,
    draw,
    jump(s) {
      since = DONE + 5;
      woken.fill(99);
      toys.change(apps.app);
      toys.settle();
      toys.step(0.03, progress(s), 0, () => {});
    },
    step(s, dt) {
      since += dt;
      for (const i in woken) woken[i] += dt;
      if (s.u > 0.4 && s.u < 1.7) toys.step(dt, progress(s), s.speed, () => {});
    },
    tap() {},
    press() {},
    change() {},
  };
}
