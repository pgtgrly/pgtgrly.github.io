/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// The studio's sheet: its bomb in the night, and on the snow below it whatever app is on show. The word game has its letters
// there, each on a tile of its own; any other has its picture, painted large. Botch and Fetch look after both, and when the
// visitor waits for the longer word, Fetch writes the end of it with a wet tail.
//
// The words of the app are painted here too, on top of the sheet, so that they alone can come off the paper and be written anew.
import { apps } from './apps.js';
import { cast, game, guest, list, mixed, tiles } from './speller.js';
import { loops } from './marks.js';
import { botch, fetch, glance, tailTip } from './crew.js';
import { GOLD, PINE, Sheet, TAU, clamp, ink, mix, span } from './paint.js';
import * as P from './pictures.js';
import { rng } from './brush.js';
import { $, $$, MOODS, page, pt, smooth } from './page.js';
import { runs, write } from './writing.js';

const TILE = ink('#8fd0ee'),
  LETTER = ink('#16244f', 1.1);
const WRITE = 0.32; // let the brush finish the picture while the caption is already on the page
const LEAD = 0.75, // Fetch: seconds to the first letter, between letters, after the last, and home
  EACH = 0.42,
  REST = 0.3,
  HOME = 0.9;
const early = tiles.filter((tile) => !tile.late).length,
  late = tiles.length - early,
  ends = LEAD + Math.max(0, late - 1) * EACH; // when the last letter is down

export function makeStudio(water, picture, noise) {
  const letters = { open: false, since: 99, gold: 0, jumble: 0 }, // since: seconds since Fetch was asked
    turn = { at: apps.at, since: 99 }, // the app on show, and for how long
    walk = { botch: null, fetch: null, dir: -1 }, // where the two are, as parts of the width
    kept = new Map(); // written words, by app and ink
  let fuse = 0,
    cheer = 0;
  const say = (text) => ($('.s-studio [role=status]').textContent = text);
  const spelling = () => list[turn.at] === game && tiles.length > 0;
  const tune = () =>
    $('.s-studio [data-do="bomb"]')?.toggleAttribute('data-pattern', !!list.length && !spelling());
  tune();

  // ---- where things are
  const layout = () => {
    const { W, H, tall } = page,
      beside = page.column && !tall,
      n = Math.max(tiles.length, 3),
      s = Math.min(
        tall ? 72 : H * 0.125,
        W * (tall ? 0.165 : 0.071),
        (W * (tall ? 0.9 : beside ? 0.356 : 0.47)) / (n * 1.06),
      ),
      middle = W * (tall ? 0.5 : beside ? 0.764 : 0.725),
      row = H * (tall ? 0.81 : 0.665);
    return {
      s,
      tile: (i) => [middle + (i - (tiles.length - 1) / 2) * s * 1.06, row + Math.sin(i * 2.1) * s * 0.05],
      bomb: tall
        ? [W * 0.79, H * 0.364, Math.min(W * 0.145, H * 0.072)]
        : [W * 0.775, H * 0.3, Math.min(W * 0.153, H * 0.208)],
      picture: tall
        ? [W * 0.47, H * 0.845, Math.min(W * 0.44, H * 0.2)]
        : beside
          ? [W * 0.762, H * 0.763, Math.min(W * 0.181, H * 0.294)]
          : [W * 0.715, H * 0.745, Math.min(W * 0.207, H * 0.33)],
      floor: H * (tall ? 0.955 : 0.965),
      crew: tall ? Math.min(H * 0.106, W * 0.243) : Math.min(H * 0.212, W * 0.13),
      // with the letters they stand below them, with a picture on either side of it
      home: beside
        ? spelling()
          ? [0.628, 0.874]
          : [0.61, 0.908]
        : spelling()
          ? tall
            ? [0.24, 0.72]
            : [0.565, 0.84]
          : tall
            ? [0.15, 0.81]
            : [0.519, 0.904],
      guest: tall
        ? [W * 0.88, H * 0.5, H * 0.062]
        : beside
          ? [W * 0.614, H * 0.478, H * 0.093]
          : [W * 0.545, H * 0.578, H * 0.1],
    };
  };
  // longer words are written smaller, so they never run into the picture below them
  const snug = () => {
    const { H, tall } = page,
      top = tall ? H * 0.81 - layout().s * 0.635 : H * 0.985;
    for (const [q, max] of [
      ['.night', H * (tall ? 0.5 : 0.56)],
      ['.snow', top],
    ]) {
      const e = $(q);
      if (!e) continue;
      e.style.fontSize = '';
      if (page.column) continue;
      const size = parseFloat(getComputedStyle(e).fontSize);
      for (let k = 1; k > 0.7 && e.getBoundingClientRect().bottom > max;)
        e.style.fontSize = Math.max(14.6, size * (k -= 0.03)) + 'px';
    }
    for (const { sheet, set, mark } of kept.values()) {
      sheet.release(water.gl);
      mark?.release(water.gl);
      for (const [cv] of set) cv.width = cv.height = 0;
    }
    kept.clear();
    if (water.kept) water.kept.canvas = null;
  };

  // ---- the words of the app on show, and its picture. Both are painted in the order a hand would, and then kept
  const cards = $$('.snow .app'),
    extra = $$('.snow [data-speller]');
  const isApps = (run) => run.closest('.snow .app, .snow [data-speller]');
  const script = (i, mood) => {
    const key = `${i}/${mood}`;
    if (!kept.has(key)) {
      let spare;
      if (kept.size >= 2) {
        const first = kept.keys().next().value;
        spare = kept.get(first);
        kept.delete(first);
        if (water.kept && spare.set.some(([cv]) => cv === water.kept.canvas)) water.kept.canvas = null;
      }
      const own = page.column
          ? []
          : [cards[i], ...(list[i] === game ? extra : [])].filter(Boolean).flatMap(runs),
        sheet = spare?.sheet.clear() ?? new Sheet(),
        was = page.mood;
      page.mood = mood;
      const recycle = spare?.set.map(([cv]) => cv) ?? [];
      const set = own.length ? write(own, sheet, sheet, picture(), recycle) : [];
      for (const cv of recycle) cv.width = cv.height = 0;
      page.mood = was;
      const mark = list[i] && list[i] !== game ? paintMark(list[i], i, MOODS[mood], spare?.mark) : null;
      if (!mark) spare?.mark?.release(water.gl);
      kept.set(key, { sheet, set, mark });
    }
    return kept.get(key);
  };
  // flat pulls of the brush, row by row, wherever the picture is solid. Then a dry line round it
  function paintMark(what, i, M, reuse) {
    const S = reuse?.clear() ?? new Sheet();
    if (!what) return S;
    const [cx, cy, size] = layout().picture,
      outline = loops(what, 1.5),
      rows = 22,
      h = 1 / rows,
      c = what.motion === 'attract' ? M.ACC : what.motion === 'pour' ? M.SEA : PINE;
    // A constellation of untouched paper above. The same drawing settles
    // into the snow below, one broad pull of the brush after another.
    const [mx, my, mr] = layout().bomb;
    for (const stroke of outline) {
      const line = [...stroke, stroke[0]].map(([a, b], j) => [
        mx + a * mr * 1.9,
        my - b * mr * 1.9,
        0.72 + 0.22 * Math.sin(j * 0.16),
      ]);
      S.stroke(line, { w: mr * 0.095, resist: 1, k: 1, dry: 0.26, at: 0, take: 0.17 });
      for (let j = 0; j < line.length; j += 9)
        P.disc(S, line[j][0], line[j][1], mr * 0.057, { resist: 1, k: 0.96, at: 0, take: 0.18 });
    }
    let at = 0;
    const cuts = [];
    for (let r = 0; r < rows; r++) {
      const y = 0.5 - (r + 0.5) * h;
      cuts.length = 0;
      for (const loop of outline) {
        let a = loop[loop.length - 1];
        for (const b of loop) {
          if (a[1] > y !== b[1] > y) cuts.push(a[0] + ((y - a[1]) * (b[0] - a[0])) / (b[1] - a[1]));
          a = b;
        }
      }
      cuts.sort((a, b) => a - b);
      for (let j = 0; j + 1 < cuts.length; j += 2) {
        const inset = Math.min(h * 0.45, (cuts[j + 1] - cuts[j]) * 0.3),
          [a, b] = [cuts[j] + inset, cuts[j + 1] - inset],
          pull = [a, (a + b) / 2, b].map((x) => [
            cx + x * size,
            cy - y * size + Math.sin(r * 2.3 + x * 5) * size * 0.004,
          ]);
        S.stroke(r % 2 ? pull.reverse() : pull, {
          w: size * h * 1.24,
          c: P.dim(c, 0.82),
          flat: 1,
          dry: 0.3,
          at: (at += 0.03),
          take: 0.09,
          seed: r + j * 3.1,
        });
      }
    }
    for (const loop of outline) {
      const line = [...loop, loop[0], loop[1]].map(([x, y], j) => [
        cx + x * size,
        cy - y * size,
        0.55 + 0.4 * Math.sin(j * 0.11 + i),
      ]);
      S.stroke(line, {
        w: size * 0.032,
        c: M.INK,
        dry: 0.45,
        at: (at += 0.06),
        take: 0.3,
        seed: line.length % 7,
      });
    }
    return S;
  }

  // ---- the letters
  // three pulls of a flat brush on paper wiped clean
  const tile = (S, x, y, s, c, k, i) => {
    for (const [res, d] of [
      [1, 0.355],
      [0, 0.335],
    ])
      for (const v of [-0.235, 0, 0.235])
        S.stroke(
          [
            [x - s * d, y + s * v + (i % 2) * 1.5, 1],
            [x, y + s * v, 1],
            [x + s * d, y + s * v - (i % 2) * 1.5, 1],
          ],
          res
            ? { w: s * 0.4, soft: -0.05, resist: 1, k: 1, flat: 1, seed: i + v, at: 0, take: 0 }
            : { w: s * 0.36, c: P.dim(c, k), flat: 1, dry: 0.25, seed: i + v * 9, at: 0, take: 0 },
        );
  };
  // which letters are out, in their order after `jumble` bangs
  const order = (jumble) => mixed(jumble).filter((i) => letters.open || !tiles[i].late);
  const landed = (i) => letters.since - (LEAD + (i - early) * EACH); // seconds since that place was written
  const drawLetters = (S, e, there) => {
    const { tile: at, s: size } = layout(),
      out = order(Math.max(0, letters.jumble - (e.old ? 1 : 0))),
      shine = letters.gold > 0 && letters.gold < 1,
      gold = letters.open || letters.gold > 0.5,
      o = { at: 0, take: 0 };
    tiles.forEach((_, i) => {
      const [x, y0] = at(i),
        grown = (i >= out.length ? 0 : i < early ? 1 : smooth(0, 0.35, landed(i))) * there,
        bob =
          Math.sin(e.t * 1.6 + i * 1.3) * 0.018 -
          (shine ? Math.max(0, Math.sin(letters.gold * 5 - i * 0.5)) * 0.22 : 0),
        y = y0 + bob * size;
      if (grown < 1)
        P.disc(S, x, y0, size * 0.4, {
          c: e.M.NIGHT,
          k: (0.05 + 0.02 * Math.sin(e.t * 2 + i)) * there,
          soft: 0.4,
          seed: i,
          ...o,
        });
      if (grown < 0.02) return;
      const s = size * grown,
        letter = tiles[out[i]].letter;
      P.disc(S, x + s * 0.05, y + s * 0.16, s * 0.47, { c: e.M.NIGHT, k: 0.13, soft: 0.7, seed: i, ...o });
      tile(S, x, y, s, gold ? GOLD : TILE, gold ? 0.6 : 0.8, i);
      S.write(letter, x - span(letter, s * 0.72) * 0.5, y + s * 0.27, s * 0.72, {
        c: LETTER,
        dry: 0.2,
        weight: 1.15,
        seed: letter.charCodeAt(0),
        wander: 0.6,
        slant: 0,
        at: 0,
        pace: 0,
      });
    });
  };

  // ---- the two of them
  const writing = () => letters.open && letters.since < ends + REST + HOME;
  // where Fetch has to be so that the tail is on the place being written. It goes backwards: the tail writes ahead of the paws
  const errand = (home) => {
    const { tile: at, crew } = layout(),
      behind = (i) => (at(i)[0] - 0.4 * crew) / page.W,
      t = letters.since,
      [first, last] = [behind(early), behind(tiles.length - 1)];
    if (t < LEAD) return mix(home, first, smooth(0, LEAD - 0.1, t));
    if (t < ends + REST) return mix(first, last, clamp((t - LEAD) / Math.max(0.01, ends - LEAD)));
    return mix(last, home, smooth(0, HOME, t - ends - REST));
  };
  const move = (dt) => {
    const { home } = layout();
    for (const [who, to] of [
      ['botch', home[0]],
      ['fetch', home[1]],
    ]) {
      const was = (walk[who] ??= to),
        busy = who === 'fetch' && writing() && spelling(),
        next = busy ? errand(to) : page.still ? to : was + clamp(to - was, -0.32 * dt, 0.32 * dt);
      walk[who] = next;
      const pace = dt > 0 ? (next - was) / dt : 0;
      walk[who + 'Pace'] = page.still ? 0 : pace;
    }
    walk.dir = !(writing() && spelling()) && walk.fetchPace > 0.02 ? 1 : -1;
  };
  const drawCrew = (S, e) => {
    const { crew, floor, bomb, tile: at } = layout(),
      { W } = page,
      [bx, fx] = [walk.botch * W, walk.fetch * W],
      happy = cheer > 0 || letters.gold > 0.15,
      busy = writing() && spelling(),
      see = (x, y) => {
        if (fuse > 0) return glance({ in: 1, x: bomb[0], y: bomb[1] }, x, y, e.t);
        if (busy) return glance({ in: 1, x: at(tiles.length - 1)[0], y: at(0)[1] }, x, y, e.t);
        return glance(pt, x, y, e.t);
      },
      step = clamp(Math.abs(walk.botchPace) * 6),
      run = clamp(Math.abs(walk.fetchPace) * 5);
    botch(S, bx, floor, crew, {
      t: e.t,
      look: see(bx, floor - crew * 0.7),
      happy,
      walk: Math.max(step, happy ? 0.5 : 0),
      dir: walk.botchPace < -0.02 ? -1 : 1,
      shadow: e.M.NIGHT,
    });
    const look = see(fx, floor - crew * 0.7);
    fetch(S, fx, floor, crew * 0.92, {
      t: e.t,
      look: [look[0] * walk.dir, look[1]],
      happy,
      run,
      tail: busy
        ? smooth(LEAD - 0.25, LEAD, letters.since) * (1 - smooth(ends + 0.1, ends + REST, letters.since))
        : 0,
      dir: walk.dir,
      shadow: e.M.NIGHT,
    });
  };
  // the sparks of a fuse that has been lit
  const drawFuse = (S, e) => {
    const [x, y, r] = layout().bomb;
    if (spelling() || !list.length) P.bomb(S, x, y, r, { t: fuse > 0 ? fuse : 0, at: -9 });
    else {
      const role = list[turn.at]?.motion,
        beat = Math.min(1, turn.since / 0.4);
      for (let i = 0; i < 9; i++) {
        const k = (e.t * 0.45 + i / 9) % 1,
          a = TAU * k,
          side = i % 2 ? 1 : -1;
        const ray =
            role === 'attract'
              ? side * (1.16 - 0.75 * k)
              : role === 'pour'
                ? side * 0.94
                : Math.cos(a) * 0.99,
          rise =
            role === 'attract'
              ? -0.41 - 0.48 * Math.sin(k * 2.9)
              : role === 'pour'
                ? 1.7 * k - 0.85
                : Math.sin(a) * 0.99;
        P.disc(
          S,
          x + ray * r,
          y + rise * r,
          Math.max(1.2, r * 0.046 * (1.35 - beat * 0.35) * (0.85 + 0.52 * Math.sin(Math.PI * k))),
          {
            k: 0.84,
            soft: 0.06,
            resist: 1,
            at: -9,
            take: 0,
          },
        );
      }
    }
    if (fuse <= 0) return;
    const flare = spelling() || !list.length;
    for (let i = 0; i < 22; i++) {
      const die = rng(i * 13 + Math.floor(e.t * 22)),
        a = die() * TAU,
        l = r * (0.1 + 0.34 * die()),
        wind = (TAU * i) / 22 + fuse * 0.97,
        far = r * (0.5 + 0.42 * Math.cos(fuse * 3.5)),
        X = flare ? x + r * 0.476 : x + far * Math.cos(wind),
        Y = flare ? y - r * 0.524 : y + far * Math.sin(wind);
      S.stroke(
        [
          [X + Math.cos(a) * l * 0.5, Y + Math.sin(a) * l * 0.5, 0.2],
          [X + Math.cos(a) * l, Y + Math.sin(a) * l, 1],
        ],
        { w: 1.5 + 4 * die(), soft: -0.05, resist: 1, k: 1, step: 2, at: 0, take: 0 },
      );
    }
  };

  // ---- the sheet itself: a night sky with a torn edge, and snow
  const sheet = {
    spots: [[0.42, 0.93, 1]],
    sky: 1,
    runs: (section) => runs(section).filter((run) => !isApps(run)),
    build(M, S, B) {
      const { W, H, tall } = page,
        a = new Sheet(),
        y = H * (tall ? 0.485 : 0.545),
        n = 60,
        R = rng(5),
        across = Array.from({ length: n + 1 }, (_, i) => i / n),
        edge = (u) => 0.03 * Math.sin(u * 5.2 + 1) + 0.016 * Math.sin(u * 13 + 2) + 0.005 * Math.sin(u * 41),
        top = across.map((u) => [mix(-60, W + 60, u), -H * 0.3]),
        foot = across.map((u) => [mix(-60, W + 60, u), y + H * edge(u)]);
      a.band(top, foot, { c: M.NIGHT, k: 0.84, soft: -0.05, scale: H * 0.3 });
      a.band(
        top.map((p, i) => [p[0], H * (0.1 + 0.05 * Math.sin(i * 0.21))]),
        foot,
        { c: M.NIGHT, k: 0.3, soft: 0.5, side: 0.8, scale: H * 0.2 },
      );
      a.stroke(
        foot.map((p, i) => [p[0], p[1] + H * 0.02 + 2 * Math.sin(i), 0.5 + 0.4 * Math.sin(i * 0.3)]),
        { w: H * 0.05, c: M.NIGHT, k: 0.16, soft: 0.8 },
      );
      for (let i = 0; i < 90; i++) {
        const z = 0.6 + R() * R() * 2.6;
        P.disc(a, R() * W, R() * y * 0.93, z, { soft: -0.1, resist: 1, k: 0.55 + 0.45 * R() });
      }
      return [a, S, B];
    },
    live(S, e) {
      drawFuse(S, e);
      const come = page.still ? 1 : clamp(turn.since / WRITE);
      if (spelling()) drawLetters(S, e, smooth(0, 0.5, come));
      if (guest && spelling()) {
        const [x, y, s] = layout().guest,
          near = letters.since > LEAD - 0.3 && letters.since < ends + 0.4 ? 1 : 0.12;
        P.fizz(S, x, y, s * smooth(0.1, 0.6, come), {
          hop: Math.abs(Math.sin(e.t * (near > 0.5 ? 9 : 2.2))) * near,
          at: -9,
        });
      }
      drawCrew(S, e);
      const { sheet: strokes, set, mark } = script(turn.at, e.m);
      strokes.T = 1e6;
      if (mark) mark.T = come >= 1 ? 1e6 : mark.t * (0.16 + 0.84 * come);
      return { sheets: mark ? [S, mark, strokes] : [S, strokes], set, soak: 1 };
    },
  };

  // ---- time
  const advance = (dt, here) => {
    if (direction) {
      if (turn.at !== apps.at) select(direction);
      direction = 0;
    }
    turn.since += dt;
    cheer = Math.max(0, cheer - dt);
    const before = letters.since;
    if (letters.open) letters.since += dt;
    if (letters.gold > 0) {
      letters.gold += dt * (letters.open ? 0.28 : 0.5);
      if (letters.gold > 2) letters.gold = 0;
    }
    move(dt);
    if (!letters.open || !here) return;
    for (let j = 0; j < late; j++) {
      const when = LEAD + j * EACH;
      if (before >= when || letters.since < when) continue;
      const [x, y] = tailTip(walk.fetch * page.W, layout().floor, layout().crew * 0.92, walk.dir);
      water.drop(x, y, layout().s * 0.14, GOLD, 0.9, 0.7);
      water.ring(x, y, 0.8);
      noise('dip');
    }
    if (before < ends + 0.4 && letters.since >= ends + 0.4) {
      letters.gold = 0.2;
      noise('stamp');
    }
  };

  // Pull the water towards the new picture without lifting the words.
  apps.words = () => {};
  // The writing itself is painted. Make the final choice part of
  // the very next sheet, even if a previous wash is already queued.
  let direction = 0;
  apps.on(({ d }) => {
    direction = d;
    studio.request?.();
  });
  const select = (d) => {
    fuse = 0;
    Object.assign(letters, { open: false, since: 99, gold: 0, jumble: 0 });
    say('');
    if (!page.still && $('.s-studio').classList.contains('here')) {
      const [x, y, size] = layout().picture;
      for (let i = 0; i < 5; i++) {
        const a = (TAU * i) / 5;
        water.poke(
          x + size * 0.45 * Math.cos(a),
          y + size * 0.36 * Math.sin(a),
          d * size * 0.68 * Math.sin(a),
          -d * size * 0.37 * Math.cos(a),
          size * 0.32,
        );
      }
    }
    turn.at = apps.at;
    tune();
    turn.since = page.still ? 99 : 0;
    cheer = 1.4;
    studio.changed?.();
  };

  const act = {
    bomb() {
      if (fuse) return;
      fuse = 0.001;
      say('');
    },
    // the first word as it is
    now() {
      Object.assign(letters, { open: false, since: 99, gold: 0.001 });
      say(
        `${order(letters.jumble)
          .map((i) => tiles[i].letter)
          .join('')} taken.`,
      );
      noise('hello');
    },
    // or the longer one, which takes a moment
    later() {
      if (letters.open && letters.since < ends + REST + HOME) return;
      Object.assign(letters, {
        open: true,
        since: page.still ? 99 : 0,
        gold: page.still ? 0.2 : 0,
        jumble: 0,
      });
      say(`${cast.dog} writes the rest. It says ${tiles.map((tile) => tile.letter).join('')}.`);
      noise('bark');
    },
  };
  // A tap in the sky lights the chosen drawing. One in the snow sets the ink running.
  sheet.touch = (x, y) => {
    const { crew, floor } = layout(),
      on = (who) =>
        Math.abs(x - walk[who] * page.W) < crew * 0.45 && y > floor - crew * 1.15 && y < floor + 20,
      who = on('botch') ? 'botch' : on('fetch') ? 'fetch' : '';
    if (!who) {
      const {
        bomb: [bx, by, r],
        picture: [px, py, size],
      } = layout();
      if (Math.hypot(x - bx, y - by) < r * 1.04) {
        if (!fuse) noise(spelling() || !list.length ? 'burst' : 'wash');
        act.bomb();
      } else if (!spelling() && list.length && Math.hypot(x - px, y - py) < size * 0.5) {
        water.ring(x, y, 0.85);
        water.drop(x, y, size * 0.072, GOLD, 0.8, 0.7);
        noise('dip');
      } else return false;
    }
    cheer = 1.6;
    if (who) noise(who === 'botch' ? 'hello' : 'bark');
    return true;
  };
  const studio = {
    sheet,
    snug,
    advance,
    act,
    get rinse() {
      return 5 * (1 - smooth(0.22, 0.65, turn.since));
    },
    get bomb() {
      return layout().bomb;
    },
    // the fuse burns: true at the moment it has burnt down
    burn(dt) {
      if (!fuse) return false;
      fuse += dt;
      if (fuse < (page.still ? 0.05 : 1.5)) return false;
      fuse = 0;
      return true;
    },
    // after the bang the letters are home again in another order. Says what they spell now
    shuffle() {
      letters.jumble++;
      cheer = 3.6;
      return spelling()
        ? order(letters.jumble)
            .map((i) => tiles[i].letter)
            .join('')
        : '';
    },
  };
  return studio;
}
