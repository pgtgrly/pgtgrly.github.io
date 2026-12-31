/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// What happens, from the top of the page to its end:
//   0  green hills before sunrise, a name on them. Botch walks over them with a lamp, and where it has been they turn gold
//      … the hills open, wings come out, and the ground flies away
//   1  a leaf in the morning sun, and the beetle on it          (the talks)
//      … it follows the lamp, and the lamp sits on its own back
//   2  a cabinet at dusk: a tray with a toy, and a label        (the studio)
//      … down the wall of it, where dead beetles take colour as the lamp comes by
//   3  five that are pinned beside their labels                 (the writing)
//      … they pull out their pins. A swarm in the night, round the one light
//   4  the big one comes down on us, folds its wings, and shuts. Hills again (find me)
//
// The eye stays where it is, at 0 and looking to -z. Everything else moves.
import { clip, ease, mix, max, min, sin, cos, PI } from './paintbox.js';
import { level } from './stage/levels.js';
import { caughtUp } from './surface.js';
import { nameRows } from './words.js';
import { shop as shopOf } from './shop.js';
import { film as filmOf } from './film.js';
import { made as madeOf } from './made.js';
import { relief as reliefOf, skin, LENGTH, FRONT, LONG } from './shell.js';
import { lettered } from './letters.js';
import { field as fieldOf } from './field.js';
import { beetle } from './beetle.js';
import { garden as gardenOf } from './garden.js';
import { cabinet as cabinetOf } from './cabinet.js';
import { bugs as bugsOf } from './bugs.js';
import { crew as crewOf } from './crew.js';
import { lamp as lampOf } from './lamp.js';
import { games as gamesOf } from './games.js';
import { apps } from './apps.js';
import { company, walkAt, WALK } from './company.js';
import { drawer } from './drawer.js';
import { flock } from './flock.js';
import { viewOf, DEEP } from './view.js';
import { way } from './way.js';
import { hour, step as part } from './hours.js';
import { at, on, turn, tilt, roll, scaled, moved, turned, unit } from './forms.js';

const NAME = { wide: 5.4, high: 1.62, apart: 0.5, y: 5.6 }; // on the skin: how wide, how high a letter, and where its middle is

export function world(kit, held) {
  const { gl } = kit,
    full = level.now === 'full',
    film = full && gl.getExtension('EXT_color_buffer_float') ? filmOf(kit) : null,
    shop = shopOf(kit, { film: !!film, shade: full ? 1536 : 640 }),
    made = madeOf(kit),
    P = shop.pictures,
    bake = reliefOf(kit, made.sheet),
    ground = fieldOf(kit),
    skies = [];
  let big, garden, cabinet, bugs, people, play, swarm, chest, view, first, second, last;
  P.field = ground.t;
  let small = false; // only a trial, in a corner
  const now = {
    show: -1, // seconds since the opening began. Below 0 it hasn't
    lamp: [0, 0, 0], // where the light is
    swing: 0,
    swung: 0,
    knock: 99, // seconds since the last one
    hits: 0,
    wild: 0, // the swarm is frightened
    show1: 99, // seconds since it was asked to open on the leaf
    loop: 99, // and since it turned over in the air
    place: null, // where the big one is
  };
  const noise = (what) => document.dispatchEvent(new CustomEvent('noise', { detail: what }));

  /* ---- everything that is made ahead ---- */
  const queue = [];
  const work = (ms) => {
    for (const from = performance.now(); queue.length && performance.now() - from < ms;)
      if (queue[0].next().done) queue.shift();
  };
  const sky = (i) => function* () { skies[i] = yield* made.sky(i, full ? 256 : 128); }; // prettier-ignore
  const jobs = [
    function* () {
      P.colours = made.colours();
      yield;
      P.grain = made.grain(full ? 512 : 256);
      yield;
    },
    sky(0),
    function* () {
      const box = [0, NAME.y, 6.4, 5.4],
        w = full ? 1024 : 512,
        h = Math.round((w * box[3]) / box[2]),
        d = yield* lettered(nameRows, { w, h, box, ...NAME }),
        t = kit.texture(false, gl.LINEAR);
      gl.pixelStorei(gl.UNPACK_ALIGNMENT, 1);
      gl.texImage2D(gl.TEXTURE_2D, 0, gl.R8, w, h, 0, gl.RED, gl.UNSIGNED_BYTE, d);
      gl.pixelStorei(gl.UNPACK_ALIGNMENT, 4);
      yield;
      P.relief = yield* bake(full ? 2048 : 1024, t, box);
      kit.drop({ t });
    },
    function* () {
      big = beetle(shop);
      yield;
      garden = gardenOf(shop, full);
      yield;
      const crew = crewOf(shop);
      yield;
      people = company({ crew, lamp: lampOf(shop) });
      yield* shop.finish();
    },
    function* () {
      P.veins = made.veins(full ? 1024 : 512, full ? 512 : 256);
      yield;
      cabinet = cabinetOf(shop);
      yield;
      bugs = bugsOf(shop, full);
      yield;
      play = gamesOf(kit, shop, full);
      yield;
      play.change(apps.app, 1.4);
      swarm = flock(bugs, shop, full ? 260 : 56, full);
      yield* shop.finish();
      chest = drawer({ cabinet, bugs, play }, last, view);
    },
    sky(1),
    sky(2),
    sky(3),
    sky(4),
  ];
  // a picture that isn't there yet: nothing, but one that may be asked
  P.veins = P.relief = P.colours = P.grain = P.pictures = null;

  /* ---- where things are ---- */
  function layout(s) {
    last = s;
    const { W, H } = s;
    view = viewOf(W, H);
    const { tall, short } = view;
    // at [x, y] of the window (0 to 1), so far away that `span` of its own units fill the shorter side, and how it is turned
    const p = (x, y, span, pitch, yaw = 0, bank = 0, py = 1.2, pz = 0) => [x, y, Math.log(span / short), pitch, yaw, bank, py, pz]; // prettier-ignore
    const hills = (v) => {
      const across = min(mix(0.44, 0.87, tall) * W, mix(0.66, 9, tall) * H);
      return p((v.x + v.w / 2) / W, min(mix(0.53, 0.5, tall), (v.y + v.h * mix(0.62, 0.66, tall)) / H), (NAME.wide * min(W, H)) / across, mix(0.6, 0.66, tall), 0, 0, 3.2, 1.0); // prettier-ignore
    };
    const f = s.frames,
      start = hills(f[0].view),
      end = hills(f[4].view),
      v1 = f[1].view,
      sit = [(v1.x + v1.w * 0.5) / W, (v1.y + v1.h * mix(0.54, 0.45, tall)) / H],
      room = mix(1.55, 1, tall); // the broad window shows more round it
    first = way([
      [0, start, true],
      [0.04, start, true],
      [0.17, p(0.5, 0.6, 11.5 * room, 0.62, 0, 0, 2.4, 0.4)],
      [0.31, p(0.5, 0.6, 22 * room, 0.52, 0, 0, 1.6, 0)],
      [0.42, p(0.5, 0.46, 27 * room, 0.2, 0.05, 0.04)],
      [0.54, p(0.46, 0.33, 34 * room, -0.3, 0.45, 0.2)],
      [0.68, p(0.6, 0.36, 30 * room, 0.05, 1.9, -0.45)],
      [0.8, p(0.42, 0.3, 21 * room, 0.4, 3.7, 0.35)],
      [0.9, p(sit[0], sit[1] - 0.03, 27 * room, 0.85, 5.6, 0.05)],
      [0.94, p(...sit, 25 * room, 0.95, 5.78, 0), true],
      [1.05, p(...sit, 25 * room, 0.95, 5.78, 0), true],
      [1.17, p(0.42, 0.36, 24 * room, 0.4, 6.7, 0.25)],
      [1.3, p(0.62, 0.44, 25 * room, 0.12, 8.0, -0.35)],
      [1.46, p(0.55, 0.52, 15 * room, 0.2, 8.94, -0.1, 2, -6.5)],
      [1.6, p(0.52, 0.5, 13.5 * room, 0.1, 9.06, 0.06, 2, -6.5)],
      [1.74, p(0.36, 0.1, 11 * room, -0.3, 9.2, 0.25, 2, -5)],
      [1.84, p(0.2, -1.5, 9 * room, -0.7, 9.3, 0.3)],
    ]);
    second = way([
      [3.44, p(0.62, -1.6, 7, -0.5, 0.1, 0.2)],
      [3.54, p(0.6, -0.1, 10 * room, -0.3, 0.12, 0.2)],
      [3.64, p(0.46, 0.3, 19 * room, 0.05, -0.12, -0.12)],
      [3.74, p(0.5, 0.42, 17 * room, 0.42, 0, 0)],
      [3.86, end, true],
      [4, end, true],
    ]);
    chest = play ? drawer({ cabinet, bugs, play }, s, view) : null;
  }
  const placeOf = ([x, y, far, pitch, yaw, bank, py, pz], plus = 0) => {
    const d = Math.exp(far);
    return on(at((x * 2 - 1) * view.lens[0] * d, (1 - (y + plus) * 2) * view.lens[1] * d, -d), tilt(pitch), turn(yaw), roll(bank), at(0, -py, -pz)); // prettier-ignore
  };

  /* ---- what is going on ---- */
  const along = (z) => ((z - FRONT) / LONG) * LENGTH;
  function shineAll() {
    for (let k = 0; k <= 12; k++) ground.shine(walkAt((k / 12) * WALK.secs), along(2.4), 6.6, 0.6);
  }
  function step(s, dt) {
    if (now.show >= 0) now.show += dt;
    now.knock += dt;
    now.show1 += dt;
    now.loop += dt;
    now.wild = max(0, now.wild - dt * 0.7);
    chest?.step(dt);
    if (play && s.u > 1.5 && s.u < 2.5) {
      const inside = s.frames[2].end - s.frames[2].top,
        q =
          s.u < 2
            ? (s.u - 1.5) * 0.5
            : inside > 60 && s.p === 0
              ? 0.25 + 0.5 * (s.inside / inside)
              : 0.75 + (s.u - 2) * 0.5;
      play.step(dt, clip(q), s.speed, said);
    }
    // somebody who doesn't wait finds all of it lit
    if (now.show >= 0 && now.show < WALK.secs + 1) {
      if (s.u > 0.08)
        for (let k = 0; k <= 6; k++) ground.shine(walkAt((k / 6) * WALK.secs), along(2.4), 6.6, dt * 1.6);
      else {
        // the light runs down the slope behind him
        ground.shine(walkAt(now.show) + 0.3, along(1.4), 4.6, dt * 2.6);
        ground.shine(walkAt(now.show) - 1.2, along(4.4), 6, dt * 2);
      }
    }
    ground.step(dt);
    now.swung += (-now.swing * 26 - now.swung * 1.6) * dt;
    now.swing += now.swung * dt;
  }

  function said(what, power) {
    noise({ land: 'tile', pop: power > 1 ? 'burst' : 'pop', gate: 'gate', fling: 'burst', bounce: 'bead', shatter: 'crack', pour: 'pour', pull: 'hum' }[what] ?? 'knock'); // prettier-ignore
  }

  /* ---- pictures ---- */
  function draw(s) {
    const { u, t } = s,
      { lens, W, H } = view,
      h = hour(u);
    const show = globalThis.showAt ?? (u > 0.02 || s.calm ? 60 : max(0, now.show));
    const top = (i) => (s.frames[i].top - s.y) / H; // where a stop's beginning is in the window right now
    let lampAt = null,
      m = null;
    const c = cos(h.pitch),
      e = sin(h.pitch),
      away = on(tilt(h.pitch));

    /* the big one */
    const here = u < 1.87 ? first : u > 3.44 ? second : null;
    let open = 0;
    now.place = null;
    if (here) {
      const landed = part(u, 0.88, 0.94) * (1 - part(u, 1.05, 1.12)),
        q = here.at(u),
        // somebody tapped it: doors, wings, a little wind, and everything back again
        w = u < 1.06 && u > 0.93 ? now.show1 : 99,
        shown = (a, b, c, d) => part(w, a, b) * (1 - part(w, c, d)),
        fly =
          u < 2
            ? shown(0.75, 0.95, 1.8, 2) +
              part(u, 0.33, 0.4) * (1 - part(u, 0.885, 0.905)) +
              part(u, 1.1, 1.14)
            : 1 - part(u, 3.8, 3.835),
        unfold = u < 2 ? shown(0.2, 0.42, 2.2, 2.45) + part(u, 0.13, 0.2) * (1 - part(u, 0.93, 0.955)) + part(u, 1.045, 1.075) : 1 - part(u, 3.865, 3.89), // prettier-ignore
        spread = u < 2 ? shown(0.45, 0.7, 1.95, 2.2) + part(u, 0.21, 0.29) * (1 - part(u, 0.905, 0.93)) + part(u, 1.075, 1.1) : 1 - part(u, 3.835, 3.865), // prettier-ignore
        hum = min(1, fly) * (0.1 * sin(t * 9) + 0.06 * sin(t * 13.7));
      open =
        u < 2
          ? shown(0, 0.28, 2.4, 2.65) +
            part(u, 0.045, 0.2) * (1 - part(u, 0.95, 0.985)) +
            part(u, 1.035, 1.075)
          : 1 - part(u, 3.89, 3.93);
      if (now.loop < 1.1) q[5] += ease(now.loop / 1.1) * 2 * PI;
      m = now.place = on(placeOf(q, landed * top(1)), at(0, hum, 0));
      const breath = 0.006 * (1 + sin(t * 1.5)),
        crack = 0.24 * Math.exp(-now.knock * 7),
        up = u < 0.5 || u > 3.95 ? clip((show - 2.4) / 1.1) : 1,
        bow = max(0, 1 - ease(up)) * (1 - part(u, 0.02, 0.08)) + part(u, 3.9, 3.95) * (1 - ease(up)) * 0;
      big.put(m, {
        open, unfold, spread, t, bow,
        beat: mix(0.12 + 0.05 * sin(t * 3), 0.3 + 0.75 * sin(t * 41), fly),
        blur: fly,
        stand: 1 - fly,
        lift: breath + crack,
        legs: u > 0.05 && u < 3.93,
        feel: [0.5 * sin(t * 0.9), 0.5 * sin(t * 0.7 + 2)],
      }); // prettier-ignore
      if (u < 2) lampAt = people.ride(s, m, { show, fly, now });
    }
    if (u < 0.52 || u > 3.5) {
      // the ground that stays when the ground has flown away
      const down = u < 1 ? part(u, 0.29, 0.52) : 1 - part(u, 3.5, 3.84),
        q = u < 1 ? first.at(min(u, 0.32)) : second.at(4);
      garden.hills(on(at(0, -down * 52, -down * 10), placeOf(q)), t, u < 1 ? part(u, 0.27, 0.42) : 0);
    }

    garden.float(view, t, { pollen: part(u, 0.5, 0.7) * (1 - part(u, 1.15, 1.3)), flies: part(u, 1.25, 1.45) * (1 - part(u, 1.75, 1.9)) + part(u, 3.2, 3.4) * (1 - part(u, 3.7, 3.85)), wind: part(u, 0.3, 0.35) * (1 - part(u, 0.44, 0.54)) }); // prettier-ignore

    /* the leaf */
    const y1 = top(1);
    if (u > 0.55 && u < 1.62) {
      const far = 50,
        f = s.frames[1],
        px = (2 * lens[1] * far) / H,
        high = max(f.high, H) * 1.34 * px,
        wide = max(view.W * mix(1.12, 1.62, view.tall) * px, high * 0.5),
        mid = (y1 + (f.high / H) * mix(0.5, 0.55, view.tall)) * H;
      garden.leaf(on(at(view.X(W * mix(0.5, 0.47, view.tall), far), view.Y(mid, far), -far), roll(mix(0.5, 0.1, view.tall) + 0.008 * sin(t * 0.9)), tilt(0.04 * sin(t * 0.7)), scaled(wide, high, wide)), [1, 0, 0, 0.3]); // prettier-ignore
    }
    garden.pass(u < 1 ? (u - 0.5) * 1.5 : (u - 1) * 1.5, u < 1.02 ? part(u, 0.48, 0.62) * (1 - part(u, 0.84, 0.96)) : part(u, 1.08, 1.2) * (1 - part(u, 1.7, 1.86)), lens, 1); // prettier-ignore

    /* the cabinet, and what comes after it */
    if (u > 1.55 && chest) {
      const edge = chest.top - 16 - s.y;
      lampAt = people.wait(s, view, edge, u > 3 ? m : null, now);
      if (u < 3.62) chest.draw(s, view.dot(lampAt)[1] + s.y);
      if (u > 3.05) {
        swarm.draw(s, lampAt, now.wild);
        if (u < 3.9)
          garden.hill(on(at(0.4, mix(-26, -6.8, part(u, 3.1, 3.4)) - 7.7, -24), scaled(16, 8, 12)), 0.06);
      }
    }

    lampAt ??= [0, 3, -12];
    now.lamp = lampAt;
    const near = m ? -m[11] : 20,
      front = part(u, 0.6, 0.86) * (1 - part(u, 1.2, 1.4)), // the sun goes round to our side, and the big one has a shadow
      thick = part(u, 0.2, 0.36) * (1 - part(u, 0.58, 0.7)),
      misty = max(1 - part(u, 0.02, 0.2), part(u, 3.8, 3.97));
    // it goes up against the sun, and then the sun comes round to our side
    const sunWay = unit(
        turned(
          away,
          h.sun.map((v, i) =>
            mix(mix(v, [0.12, 0.44, -0.9][i], part(u, 0.3, 0.45)), [-0.42, 0.62, 1.1][i], front),
          ),
        ),
      ),
      low = part(u, 0.3, 0.46) * (1 - part(u, 0.62, 0.74)) + 0.8 * part(u, 3.74, 3.86);
    if (low > 0) {
      const p = sunWay.map((v) => v * 60);
      shop.mote(...p, 40, [1, 0.6, 0.22], 0.12 * low);
      shop.mote(...p, 11, [1, 0.8, 0.5], 0.34 * low);
    }
    ground.send();
    shop.send();
    const light = {
      lens,
      dots: [gl.canvas.width, gl.canvas.height],
      blur: full ? 1.6 : 1.4,
      skyA: skies[h.from] ?? skies[0],
      skyB: skies[h.from + 1] ?? skies[h.from] ?? skies[0],
      sky: [h.k, h.bright, full ? 1 : 0, 0],
      turn: [1, 0, 0, 0, c, e, 0, -e, c],
      lampAt,
      lampHot: [3.2, 1.86, 0.8].map((v) => v * h.lamp),
      reach: [
        mix(26, 11, misty),
        mix(near + mix(14, 3, thick), near + 2.4, misty),
        mix(mix(40, 13, thick), 9, misty),
        mix(0.7, 0.86, misty),
      ],
      sunWay,
      sunHot: h.hot,
      haze: h.air,
      whose: 1,
      name: [1, 1, 0.07 * part(u, 3.86, 4) + 0.02 * sin(t * 0.23), 1],
      mood: [h.light, 0.75, 0, 0],
      veil: [...veil(u)],
      time: t,
      shape: [15.5, 6.4, 0.5, 0],
    };
    const sunny = u > 0.45 && u < 1.3;
    if (sunny && m) {
      const mid = moved(m, [0, 0, -1]);
      light.whose = 2;
      light.dim = shop.dimmed({ from: mid.map((v, i) => v + light.sunWay[i] * 30), to: mid.map((v, i) => v - light.sunWay[i] * 30), wide: 15, sun: true }); // prettier-ignore
    } else {
      const to = u > 1.6 && u < 3.3 ? [lampAt[0] * 0.6, lampAt[1] * 0.4, -DEEP] : m ? moved(m, [0, 1.5, u > 0.1 && u < 2 ? -7 : 1.5]) : [0, -4, -30]; // prettier-ignore
      light.dim = shop.dimmed({ from: lampAt, to, wide: u > 1.6 && u < 3.3 ? 2.2 : 1.5 });
    }
    shop.dark(light.dim);
    if (!film) return shop.draw(light, () => (small ? kit.onto(null, 45, 80) : kit.onto(null)));
    film.size(gl.canvas.width, gl.canvas.height);
    shop.draw(light, () => (small ? film.onto(45, 80) : film.onto()));
    // sharp is what the page is about: the ground, the big one, the back wall of the cabinet
    const drawn = u > 1.62 && u < 3.3,
      far = drawn
        ? DEEP
        : u > 3.3 && u < 3.62
          ? 23
          : m
            ? -moved(m, [0, 2, mix(1, -7, part(u, 1.3, 1.46))])[2]
            : 24;
    film.show({ ...light, focus: [far, drawn ? 0.6 : 0.9, drawn ? 0.8 : 0.9] });
  }
  function veil(u) {
    const hill = max(1 - part(u, 0.02, 0.2), part(u, 3.86, 4)),
      deep = view.tall;
    return [0.72 * hill, mix(0.42, 0.36, deep), 0.35 * hill, 0.2];
  }
  // how far down the page a place on the way is
  const placeAt = ({ frames }, u) => {
    const f = frames[Math.floor(u)],
      next = frames[Math.floor(u) + 1];
    return next && u % 1 ? f.end + (u % 1) * (next.top - f.end) : f.top;
  };
  // nothing moves by itself: the ground has its colours, the toys lie where they belong
  function settle() {
    now.calm = true;
    now.show = 60;
    shineAll();
    play.settle();
  }
  /* ---- what a hand can do ---- */
  // the place on the shell under a point of the window: [across, along], both over the skin
  function under(px, py) {
    let best = 70 ** 2,
      hit = null;
    if (now.place)
      for (const side of [-1, 1])
        for (let j = 1; j < 30; j++)
          for (let i = 0; i < 16; i++) {
            const q = skin(j / 30, i / 16),
              [x, y] = view.dot(moved(now.place, [q[0] * side, q[1], q[2]])),
              d = (x - px) ** 2 + (y - py) ** 2;
            if (d < best) ((best = d), (hit = [side * i * 0.35, (j / 30) * LENGTH]));
          }
    return hit;
  }
  function knock(spot) {
    now.knock = 0;
    now.hits++;
    ground.knock(...(spot ?? [(now.hits % 2 ? 1 : -1) * 1.9, 7.6]), 0.17);
    noise('knock');
  }
  function touch(s, x, y) {
    const { u } = s;
    now.swung += 5 * (now.hits++ % 2 ? 1 : -1);
    if (u < 0.3 || u > 3.93) return knock(x === undefined ? null : under(x, y));
    if (u < 1.9) {
      // it was sitting there: up go the doors. In the air it turns over once
      if (u > 0.93 && u < 1.06) now.show1 = now.show1 < 2.6 ? now.show1 : 0;
      else now.loop = now.loop < 1.1 ? now.loop : 0;
      ground.knock(0, 5, 0.2);
      return noise('open');
    }
    if (u < 3.12 && chest) {
      const py = y === undefined ? undefined : y + s.y,
        [tx, ty, tw, th] = chest.toy;
      if (y === undefined ? u < 2.4 : x > tx && x < tx + tw && py > ty && py < ty + th)
        return play.tap(y === undefined ? 0.5 : (x - tx) / tw, y === undefined ? 0.45 : (py - ty) / th);
      const q = y === undefined ? chest.next() : chest.at(x, py);
      if (q && q.out > 2.6) ((q.out = 0), noise('open'));
      return;
    }
    now.wild = 1;
    now.knock = 0;
    noise('burst');
  }

  return {
    size: layout,
    async ready(s) {
      queue.push(...jobs.map((job) => job()));
      await kit.ready();
      // all of it, so that nothing is made while somebody scrolls
      for (const all = queue.length; queue.length; await new Promise((go) => setTimeout(go))) {
        work(held ? 1e9 : 24);
        window.loading?.to(1 - queue.length / (all + 1));
      }
      if (held || s.calm) return settle();
      // A card builds the last part of its programs when it draws with them for the first time.
      // So there are some very small pictures from all along the page, while nobody sees them
      small = true;
      for (const u of [0.25, 0.45, 1, 1.5, 1.8, 2.2, 3, 3.4, 3.7, 3.95, s.u]) {
        await caughtUp(gl);
        draw({ ...s, u, y: placeAt(s, u) });
      }
      small = false;
    },
    idle: () => caughtUp(gl),
    begin({ u }) {
      if (u > 0.05) shineAll();
      else ground.all(0);
      now.show = u > 0.05 ? 60 : 0;
    },
    step,
    jump() {},
    draw,
    level(level) {
      if (film) film.plain = level !== 'full';
    },
    press: (s) => touch(s),
    tap: touch,
    change() {
      play?.change(apps.app, chest ? chest.toy[2] / chest.toy[3] : 1.4);
      if (now.calm) play?.settle();
      noise('case');
    },
  };
}
