/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// The end: the pipe leaves the house, and there is the city, in the evening. The horn throws the name over it, and each
// letter lands on another roof.
import { aim, stand, times } from './clay.js';
import { BRASS, bell } from './fittings.js';
import { cut } from './prints.js';
import { clip, ease, max, min, mix, random, sin, PI } from './paintbox.js';

// where the ten letters stand in the end: seen from the last stop they are written across the window
export function roofs({ W, H, e, far, frames, last, wide, marks, eyeAtEnd, split }) {
  const f = frames[last],
    pic = f.picture;
  const n = marks.length,
    rows = wide ? [[0, n]] : [[0, split + 1], [split + 1, n]]; // prettier-ignore
  const [cx, cy] = [W / 2 + eyeAtEnd.x, -(f.top + H / 2) + eyeAtEnd.y];
  const out = [];
  rows.forEach(([a, b], r) => {
    const some = marks.slice(a, b),
      gap = 0.2,
      // the shorter word gets letters as large as those of the longer one
      all = marks.slice(...rows[0]).reduce((n, m) => n + m.w / m.h + gap, wide ? 0.6 : 0),
      room = wide ? min(W * 0.72, 1100 * e) : W - 74 * e,
      h = min(room / all, pic.h * (wide ? 0.2 : 0.135)),
      z = r ? -260 * e : -560 * e,
      k = (far - z) / far;
    let x = pic.x + (wide ? W * 0.05 : 17 * e);
    const line = pic.y + pic.h * (wide ? 0.62 : r ? 0.68 : 0.47);
    some.forEach((m, i) => {
      if (wide && i === split + 1) x += h * 0.6;
      const w = (h * m.w) / m.h,
        sx = x + w / 2 + (h * gap) / 2,
        sy = h / 2 - line;
      x += w + h * gap;
      out.push({
        at: [cx + (sx - cx) * k, cy + (sy - cy) * k, z],
        w: w * k,
        h: h * k,
        y: cy + (sy - cy) * k,
        k,
      });
    });
  });
  return out;
}

export function city(k) {
  const { c, e, W, H, bone, set, pipe, crew, horn, roofs: places } = k,
    f = k.frames[k.last],
    sill = -(f.words.y - 20 * e),
    some = random(31);
  c.in(4).on(0);

  const DARK = ['#2a1a4a', { rough: 0.45, gloss: 0.6 }],
    PALE = ['#e8dcf0', { rough: 0.55, gloss: 0.5 }];
  // what is near is made first and so is drawn first: what it covers costs nothing
  const [sl, sr] = [-W * 5, W * 6],
    z = -3400 * e,
    horizon = sill + H * 0.12;
  /* ---- the parapet, and the horn that comes up behind it ---- */
  const low = f.end + H + 900;
  c.paint('#3b2a68', { rough: 0.75, gloss: 0.15 }).at([W / 2, (sill - low) / 2, -12 * e], () =>
    c.box(W * 2.6, low + sill, 24 * e),
  );
  c.paint('#7f5a9a', { rough: 0.5, gloss: 0.4 }).at([W / 2, sill + 5 * e, 8 * e], () =>
    c.box(W * 2.6, 15 * e, 74 * e, 4 * e),
  );
  c.paint('#54387f', { rough: 0.7 }).at([W / 2, sill - 9 * e, 2 * e], () =>
    c.box(W * 2.6, 12 * e, 44 * e, 3 * e),
  );
  const mouth = pipe.at(pipe.long),
    blow = bone(),
    base = aim(mouth.p, mouth.t);
  c.on(blow);
  bell(c, mouth.wide, horn.r, horn.r * 1.35, { inside: '#ff5a34', sides: 40 });

  /* ---- the heron on its vane ---- */
  const [vane, left, right, head] = [bone(), bone(), bone(), bone()];
  c.on(vane).paint(...BRASS);
  c.at([0, -6 * e, 0], { turn: [0, 0, PI / 2] }, () => c.rod(2 * e, 74 * e, 8));
  c.at([42 * e, -6 * e, 0], { turn: [0, 0, -PI / 2] }, () => c.rod(8 * e, 15 * e, 4, 0));
  c.at([-38 * e, -6 * e, 0], () => c.box(16 * e, 13 * e, 2 * e));
  c.paint(...DARK);
  for (const x of [-3, 4]) c.tube([[x * e, -4 * e, 0], [(x - 1) * e, 12 * e, 0], [(x + 1) * e, 28 * e, 0]], 1.1 * e, 6); // prettier-ignore
  c.paint(...PALE).at([-2 * e, 37 * e, 0], { turn: [0, 0, 0.42] }, () => c.ball(20 * e, 10 * e, 9 * e, 16));
  c.paint('#8f8fc0', { rough: 0.5, gloss: 0.5 }).at([-20 * e, 29 * e, 0], { turn: [0, 0, 0.6] }, () =>
    c.ball(12 * e, 3.6 * e, 5 * e, 10),
  );
  c.paint(...PALE).tube([[12 * e, 43 * e, 0], [20 * e, 52 * e, 0], [15 * e, 64 * e, 0], [17 * e, 76 * e, 0], [23 * e, 82 * e, 0]], (t) => (5.6 - 2.6 * t) * e, 10); // prettier-ignore
  c.on(head)
    .paint(...PALE)
    .ball(6.6 * e, 5 * e, 5 * e, 12);
  c.paint('#ffb03a', { rough: 0.4, gloss: 1 }).at([17 * e, -1 * e, 0], { turn: [0, 0, -PI / 2] }, () =>
    c.rod(2.6 * e, 25 * e, 8, 0.2 * e),
  );
  c.paint(...DARK).at([-9 * e, 3 * e, 0], { turn: [0, 0, 0.25] }, () => c.ball(9 * e, 1.8 * e, 2 * e, 8));
  for (const s of [-1, 1]) c.at([2.6 * e, 1.4 * e, s * 4 * e], () => c.ball(1.2 * e, 1.2 * e, 1 * e, 8));
  for (const [b, s] of [
    [left, 1],
    [right, -1],
  ]) {
    // prettier-ignore
    c.on(b).paint('#8f8fc0', { rough: 0.5, gloss: 0.5 });
    c.at([-9 * e, 0, s * 9 * e], { turn: [0, 0, 0.35] }, () => c.ball(19 * e, 6 * e, 3 * e, 14));
    c.paint(...DARK).at([-24 * e, -4 * e, s * 9 * e], { turn: [0, 0, 0.5] }, () =>
      c.ball(12 * e, 3 * e, 2.4 * e, 10),
    );
  }
  c.on(0);

  /* ---- the city ---- */
  const back = -660 * e, // behind the ten houses
    deep = (k.far - back) / k.far,
    middle = [W / 2 + k.eyeAtEnd.x, -(f.top + H / 2) + k.eyeAtEnd.y];
  const perch = [middle[0] + ((k.wide ? W * 0.9 : 62 * e) - middle[0]) * deep, middle[1] + (-(f.top + 118 * e) - middle[1]) * deep, back]; // prettier-ignore
  c.on(0)
    .paint(...DARK)
    .at([perch[0], perch[1] - 130 * e, perch[2]], () => c.rod(2.6 * e, 260 * e, 8));
  // the ten houses that wait for a letter
  const houses = places.map((r, i) => {
    const b = bone(),
      halo = bone(),
      // the roofs are uneven, the letters are not
      stilt = [9, 17, 6, 22, 12, 19, 7, 15, 10, 20][i % 10] * e,
      foot = r.at[1] - r.h / 2 - stilt,
      w = r.w + 13 * e * r.k,
      colour = ['#2a1a4c', '#33205a', '#241646'][i % 3];
    c.on(0).paint(colour, { rough: 0.8, gloss: 0.2 });
    c.at([r.at[0], foot - H, r.at[2] - 26 * e], () => c.box(w, H * 2, 44 * e, 0));
    c.paint('#5d3677', { rough: 0.7 }).at([r.at[0], foot - 3 * e, r.at[2] - 22 * e], () =>
      c.box(w + 7 * e, 7 * e, 56 * e, 1 * e),
    );
    c.paint('#1c1238', { rough: 0.6 });
    for (const s of [-1, 1])
      c.at([r.at[0] + s * r.w * 0.28, foot + stilt / 2, r.at[2]], () =>
        c.box(2.5 * e, stilt + 6 * e, 2.5 * e),
      );
    c.on(b).paint('#ffffff', { rough: 0.9, glow: 0.25 });
    for (let q = 0; q < 4; q++)
      c.at([r.at[0], foot - w * 0.88 * (q + 0.55), r.at[2] - 3.4 * e], () =>
        c.sheet(w * 0.88, w * 0.88, cut('windows')),
      );
    // its lamps: the first of them have the brightest paint, and so they come on first
    const lamps = bone();
    c.on(lamps);
    k.lamps[i].forEach(([x, y], j, all) => {
      c.paint('#ffe9b4', { rough: 0.35, gloss: 1, glow: 0.45 * (1 - j / all.length) });
      c.at([x * r.w, y * r.h, 0], () => c.ball(r.h * 0.05, r.h * 0.05, r.h * 0.045, 8));
    });
    return { b, halo, lamps, r, t: 0, lit: 0, want: 0 };
  });
  c.on(0);

  const front = (x, y, z, w, h, colour, lit) => {
    c.paint(colour, { rough: 0.9 }).at([x, y - h / 2, z], () => c.box(w, h, w * 0.8, 0));
    if (!lit) return;
    // its windows, storey by storey
    c.paint('#ffffff', { rough: 0.9, glow: 0.3 });
    const side = w * 0.86;
    for (let q = 0; q < min(5, h / side); q++)
      c.at([x, y - side * (q + 0.56), z + w * 0.4 + 1], () => c.sheet(side, side, cut('windows')));
  };
  // three rows of houses, each more in the haze
  for (const [z, y, spread, n, colours, lit] of [
    [-1050 * e, horizon - H * 0.09, 3.2, 24, ['#40235a', '#381f54'], true],
    [-1700 * e, horizon + H * 0.06, 4.2, 30, ['#6b2f68', '#602a64'], true],
    [-2500 * e, horizon + H * 0.2, 5.2, 34, ['#a8466c', '#9a3f68'], false],
  ])
    for (let i = 0; i < n; i++) {
      const w = ((spread * W) / n) * (0.7 + some() * 0.7) * max(1, 0.55 * (1000 / W)),
        x = W / 2 + ((i + 0.5) / n - 0.5) * spread * max(W, 700) + (some() - 0.5) * w * 0.4,
        top = y + some() * H * 0.16;
      const colour = colours[i % 2];
      front(x, top, z, w, H * 2.4, colour, lit);
      const kind = some();
      c.paint(colour, { rough: 0.9 });
      if (kind < 0.3) c.at([x, top, z], () => c.ball(w * 0.42, w * 0.46, w * 0.4, 14));
      else if (kind < 0.55) c.at([x, top + w * 0.28, z], () => c.rod(w * 0.5, w * 0.6, 4, 0));
      else if (kind < 0.8) c.at([x + w * 0.2, top + w * 0.2, z], () => c.box(w * 0.14, w * 0.5, w * 0.14));
    }
  /* ---- the sky, and the light around the letters ---- */
  const bands = [[H * 6, '#0d0b2c'], [H * 2.1, '#1c164c'], [H * 1.45, '#3b2065'], [H * 0.95, '#7c2f72'], [H * 0.55, '#cf4f62'], [H * 0.25, '#f98a4c'], [0, '#ffc06a'], [-H * 3, '#f0a070']]; // prettier-ignore
  const faces = [];
  const first = c.count;
  for (const [y, colour] of bands) {
    c.paint(colour, { rough: 1, glow: 0.62 });
    for (const x of [sl, sr]) c.dot([x, horizon + y, z], [0, 0, -1]);
  }
  for (let i = 0; i < bands.length - 1; i++) faces.push(first + i * 2, first + i * 2 + 1, first + i * 2 + 2, first + i * 2 + 2, first + i * 2 + 1, first + i * 2 + 3); // prettier-ignore
  c.corners.push(...faces);
  c.paint('#fff0b0', { rough: 1, glow: 0.98 }).at([W * 0.3, horizon + H * 0.24, z + 30], () =>
    c.ball(H * 0.2, H * 0.2, 4, 40),
  );

  for (const { halo } of houses)
    c.on(halo).paint('#ffffff', { rough: 1, glow: 0.5 }).sheet(1, 1, cut('halo'));
  c.on(0);

  let blast = 0,
    joy = 0,
    flap = 9,
    wind = 0,
    gust = 0,
    glory = 9;
  return {
    top: f.top - H * 0.8,
    low,
    sill,
    heron(x, y, eye) {
      const [a, b, big] = eye.seen(perch[0], perch[1] + 60 * e, perch[2]);
      if (Math.hypot(a - x, b - y) > 62 * e * big) return false;
      flap = 0;
      gust = 7;
      k.tell('wings', 1);
      return true;
    },
    told(q) {
      if (q.what === 'throw') {
        blast = 1;
        k.tell('blast', 1, { letter: q.i });
      }
      if (q.what === 'roof') {
        houses[q.i].want = 1;
        joy = 1;
        if (k.word.letters.every((l) => l.is === 'roof')) {
          glory = 0;
          k.tell('gust', 1);
        }
        k.tell('light', 1, { letter: q.i });
        if (q.i === 0) flap = 0;
      }
    },
    jump() {
      for (const [i, h] of houses.entries()) {
        h.lit = h.want = k.word.letters[i].is === 'roof' ? 1 : 0;
        h.t = h.want * 9;
      }
    },
    step(dt, s) {
      if (s.y < f.top - H * 0.9) return false;
      glory += dt;
      let moves = glory < 1.6;
      houses.forEach((h, i) => {
        if (k.word.letters[i].is !== 'roof') h.want = 0;
        moves ||= Math.abs(h.want - h.lit) > 0.01;
        h.lit += (h.want - h.lit) * min(1, dt * 6);
        set(h.b, stand([0, 0, 0]), [0, 0, 0, h.lit * 0.55 - 0.2]);
        const [x, y, z] = h.r.at;
        h.t = h.want ? h.t + dt : 0;
        // when the last one is up there, a gust goes over the whole name
        const gust = Math.exp(-((glory * 9 - i - 1) ** 2) * 0.35);
        const burn = clip((h.t - 0.2) / 0.7);
        set(h.lamps, h.want ? stand([x, y, z + 11 * e * h.r.k]) : null, [0, 0, 0, burn * 1.2 - 0.5 + 1e-4]);
        k.word.letters[i].extra = gust * 0.9;
        moves ||= h.want && h.t < 1;
        set(
          h.halo,
          h.lit > 0.02 ? stand([x, y, z - (9 - i * 0.4) * e], { big: h.r.h * (2.7 + gust) * h.lit }) : null,
        );
      });
      blast = max(0, blast - dt * 3.4);
      joy = max(0, joy - dt * 0.7);
      flap += dt;
      moves ||= blast > 0 || joy > 0 || flap < 1.6;
      const q = 1 + 0.16 * sin(blast * PI);
      set(blow, times(base, stand([0, 0, 0], { big: [q, 2 - q, q] })));
      gust *= Math.exp(-dt * 1.3);
      wind += gust * dt;
      const turn = 0.35 * sin(k.time * 0.5) + wind + (k.awake > 0 ? 0.05 * sin(k.time * 2.3) : 0);
      const v = stand(perch, { turn: [0, turn, 0], big: 1.1 * deep });
      set(vane, v);
      const beat = flap < 1.6 ? sin(flap * 15) * (1 - flap / 1.6) + (1 - flap / 1.6) * 0.6 : 0;
      set(left, times(v, stand([2 * e, 42 * e, 0], { turn: [-beat * 1.5, 0, 0] })));
      set(right, times(v, stand([2 * e, 42 * e, 0], { turn: [beat * 1.5, 0, 0] })));
      set(
        head,
        times(v, stand([25 * e, 84 * e, 0], { turn: [0, 0, 0.1 + 0.25 * ease(joy) - 0.15 * clip(blast)] })),
      );
      if (s.y > f.top - H * 0.75) {
        const up = ease(joy),
          hop = Math.abs(sin(k.time * 8)) * up * 20 * e,
          x = k.wide ? W * 0.78 : W * 0.4;
        crew.botch({
          at: [x, sill + 12 * e + hop, 18 * e],
          turn: mix(0.5, -0.5, up),
          big: 0.86,
          arms: [mix(0.5, 2.8, up), mix(1.9, 2.8, up)],
          bend: [0.4, 0.3],
          look: [mix(0.4, -0.3, up), 0.7],
          wag: up * sin(k.time * 17) * 0.6,
          blink: k.time % 3.9 < 0.13 ? 1 : 0,
        });
        crew.fetch({
          at: [x - 66 * e, sill + 12 * e, 20 * e],
          sit: 1,
          howl: max(0.35, ease(joy) * 0.9),
          wag: k.time * 14 * (joy > 0 || k.awake > 0),
          blink: (k.time + 1) % 4.4 < 0.13 ? 1 : 0,
          big: 0.95,
        });
      }
      return moves;
    },
  };
}
