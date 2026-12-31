/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// Two cars on one rope: PRANAV at the top, GARG at the foot. One climbs only because the other falls. The page rides up
// with GARG, meets PRANAV half way, comes out of the shadow of the valley, and ends at the top, at night.
import { card } from './stage/card.js';
import { ahead } from './stage/ahead.js';
import { level } from './stage/levels.js';
import { sheets } from './stage/sheets.js';
import { surface } from './surface.js';
import { drive } from './drive.js';
import { land } from './land.js';
import { light, sunAt, WAYS } from './light.js';
import { sky } from './sky.js';
import { trees } from './trees.js';
import { time, way } from './path.js';
import { fallen, solids, rows } from './solid.js';
import { skins } from './skins.js';
import { build, stand } from './cars.js';
import { level as place, spots, WHEEL, works } from './works.js';
import { rope } from './rope.js';
import { loose } from './loose.js';
import { folk } from './folk.js';
import { aboard } from './aboard.js';
import { ride } from './ride.js';
import { weather } from './weather.js';
import { mail } from './mail.js';
import { mist } from './mist.js';
import { burst } from './burst.js';
import { goods } from './lift.js';
import { along, BACK, CREST, LONG, onTrack } from './rail.js';
import { clip, cos, ease, max, min, mix, sin } from './paintbox.js';

const canvas = document.querySelector('canvas.world');
const words = [...document.querySelectorAll('.valley h1 span')]
  .map((e) => e.textContent.trim().toUpperCase())
  .slice(0, 2);
const held = new URLSearchParams(location.search).has('u');
// what happens in the crate, and which sound that makes
const TOLD = {
  gate: 'hurrah',
  pull: 'rope',
  fling: 'jump',
  bounce: 'land',
  shatter: 'hop',
  pop: 'hurrah',
  pour: 'pour',
  slide: 'pour',
};
const CLOUD = [1, 0.955, 0.86];
const PIECES = 10; // that the mountain is made of, for the loader
const say = (what) => document.dispatchEvent(new CustomEvent('noise', { detail: what }));

if (
  await surface(canvas, {
    depth: true,
    colour: 'half',
    antialias: level.now === 'full',
    preserveDrawingBuffer: held,
  })
)
  start().catch((error) => {
    document.documentElement.classList.remove('lit', 'developing');
    console.error(error);
  });

async function start() {
  const gl = canvas.getContext('webgl2'),
    kit = card(gl);
  gl.getExtension('EXT_color_buffer_float');
  const ground = land(kit, level.now, WAYS, spots()),
    heaven = sky(kit),
    wood = trees(kit, level.now, ground),
    solid = solids(kit),
    sheet = sheets(kit, { side: 1024, pages: 1, most: 260 }),
    cord = rope(gl),
    air = loose(gl, 700),
    star = burst(gl),
    sky1 = weather(level.now),
    post = mail(gl, sheet),
    bank = mist(sheet),
    crate = goods(gl, kit, sheet, level.now);
  let skin,
    cars,
    parts,
    built,
    people,
    made = 0;
  await Promise.all([kit.ready(), document.fonts.load('880 40px "Big Shoulders"', words.join(''))]);
  const next = ahead();
  for (const work of [
    ground.build,
    wood.print,
    wood.plant,
    function* () {
      skin = yield* skins(kit, level.now === 'full' ? 256 : 128);
    },
    function* () {
      ({ cars, ...parts } = yield* build(gl, words, level.now));
    },
    function* () {
      built = yield* works(gl, ground, level.now);
    },
    function* () {
      people = yield* folk(gl);
    },
    post.build,
    bank.build,
    crate.build,
  ])
    next.add(work, { at: 0 }).then(() => window.loading?.to((made += 1) / PIECES));
  await next.hurry();

  const crew = aboard(cars, people),
    line = ride(cars, crew);
  let path,
    eye,
    now = 0, // where on the way we are
    big = [1, 1],
    stands = [],
    looks = [],
    slots = [],
    home = [0, 0, 0],
    tall = 1;

  // the place that the page keeps for the app, in the window
  function room(s) {
    const r = s.frames[2].toy;
    return r && { ...r, y: r.y - scrollY };
  }
  function look(s, dt) {
    const f = s.frames[2];
    now = time(s.u, clip(s.inside / max(1, f.end - f.top)));
    eye = path.at(now, s.calm ? 0 : dt, s.calm ? 0 : s.t, gap(s), jolt(s));
  }
  // On a phone the words go up over everything. So between two stops the car keeps to the room between those that go and
  // those that come, and goes behind their bank of mist only once, when it changes from one side of it to the other
  function gap(s) {
    const i = Math.floor(s.u),
      t = s.u - i,
      a = s.frames[i],
      b = s.frames[i + 1];
    if (tall < 0.5 || !t || !b) return null;
    const last = a.words.at(-1),
      y0 = clip((last.y + last.h - scrollY + 30) / s.H, 0.05, 0.9) * s.H,
      y1 = clip((b.words[0].y - scrollY - 30) / s.H, 0.1, 0.94) * s.H;
    return { y: y0, h: max(0, y1 - y0), k: ease(t / 0.2) * (1 - ease((t - 0.82) / 0.18)) };
  }
  // everything shakes when the rope goes tight
  const jolt = (s) =>
    s.calm || line.own.bang > 1 ? 0 : 0.012 * s.H * Math.exp(-line.own.bang * 6) * sin(line.own.bang * 46);
  // from far away the cars are as large in the picture as they are close by
  function measure(s) {
    // a wide window is low, so there its height says how large they can be
    const wide = min(0.29 * s.W, 0.45 * s.H),
      want = [mix(wide, 0.57 * s.W, tall), mix(wide * 0.92, 0.56 * s.W, tall)],
      last = mix(min(0.28 * s.W, 0.5 * s.H), 0.485 * s.W, tall); // at the end both of them have to fit side by side
    const far = now < 2 ? 1 - ease(clip(now / 0.5)) : ease(clip((now - 3.56) / 0.44));
    big = cars.map((car, i) => {
      const deep = eye.dot(onTrack(line.own.places[i], i))[2],
        dots = s.W / 2 / eye.across / deep, // px for a metre there
        k = max(1, (now > 2 ? last : want[i]) / cars[0].W / dots);
      return k ** far;
    });
    stands = cars.map((car, i) =>
      stand(car, line.own.places[i], big[i], {
        y: crew.cabin[i].y + line.heavy[i],
        tilt: crew.cabin[i].tilt,
        eye: eye.at,
        toward: far,
      }),
    );
    looks = [0, 1].map((i) => {
      const k = 0.45 * together(),
        o = stands[1 - i][0].o;
      return eye.at.map((v, n) => mix(v, o[n], k));
    });
    const flock = clip((now - 0.3) / 0.4);
    const a = stands[1][1],
      far1 = along(min(LONG - 8, line.own.places[1] + 42));
    home = [0, 1, 2].map((k) => mix(a.o[k] + a.y[k] * 9 * a.k, [far1.x - 12, far1.y + 9, far1.z][k], flock));
  }
  // how near the two cars are, 0 to 1
  const together = () => 1 - ease((Math.abs(line.own.places[0] - line.own.places[1]) - 1) / 13);
  function clap() {
    crew.clap();
    crew.ring();
    say('clap');
  }
  function ring() {
    crew.ring();
    say('bell');
  }
  const plan = {
    // The first picture is drawn once as small as a stamp, before anybody sees it. Then the card knows everything it needs, and
    // the page has not stood still for it
    async warm(s, breath) {
      draw(s, [36, 80]);
      const done = gl.fenceSync(gl.SYNC_GPU_COMMANDS_COMPLETE, 0),
        from = performance.now();
      gl.flush();
      while (performance.now() - from < 2500 && gl.clientWaitSync(done, 0, 0) === gl.TIMEOUT_EXPIRED)
        await breath();
      gl.deleteSync(done);
    },
    size(s) {
      tall = clip((s.H / s.W - 0.7) / 0.9);
      const [, one, two, three] = s.frames,
        room = (f, y = 0) => ({ x: f.x, y: f.y - y, w: f.w, h: f.h });
      path = way(s.W, s.H, {
        rooms: {
          1: room(one),
          2: { ...room(two), h: mix(0.92 * s.H, two.h, tall) },
          3: room(three),
          still: room(two, 0.18 * (two.end - two.top)),
          half: room(two, (two.end - two.top) / 2),
          gone: room(two, two.end - two.top),
        },
        ground: (x, z) => ground.at(x, z)[0],
      });
      slots = [...document.querySelectorAll('.snow .entries li')].map((e) => {
        const r = e.getBoundingClientRect();
        return [r.right - 24, r.top + scrollY + r.height / 2];
      });
      this.jump(s);
    },
    level() {},
    jump(s) {
      look(s, 0);
      line.jump(now);
      post.jump(s.i === 3);
      crate.place(room(s));
      if (s.calm || held) crate.rest();
      crew.jump(s.calm || held);
      crew.climb(now > 2.5 && now < 3.42, 0);
      measure(s);
      for (const r of crew.riders) crew.turn(r, stands, looks, 1);
    },
    step(s, dt) {
      look(s, dt);
      crew.climb(now > 2.5 && now < 3.42, dt);
      // side by side: at first contact, and then as long as they stand there
      const meet = together();
      if (meet > 0.86 && (crew.clapped.since > 9 || (crew.clapped.since > 2.3 && meet > 0.9))) clap();
      line.step(now, dt);
      for (const r of crew.step(dt, stands, looks)) {
        line.load(r.side, r.weight);
        say('land');
      }
      const at = room(s);
      crate.place(at);
      if (at && at.y < s.H * 1.3 && at.y + at.h > -s.H * 0.4)
        for (const e of crate.step(dt, clip((s.H - at.y) / (s.H + at.h)), s.speed))
          say(TOLD[e.what] ?? 'land');
      post.step(dt, now > 2.86 && now < 3.2, slots.length);
      measure(s);
    },
    draw,
    tap(s, x, y, at) {
      if (at === 3) return this.press(s, at);
      if (crate.inside(x, y)) return crate.tap(x, y);
      if (at === 2 && together() > 0.5) return clap();
      const both = stands.map(([a], i) => {
        const p = eye.dot([0, 1, 2].map((k) => a.o[k] + a.y[k] * 4 * a.k));
        const dots = (s.W / 2 / eye.across / p[2]) * a.k;
        return {
          side: i,
          x: (x - p[0]) / dots,
          y: (p[1] - y) / dots + 4,
          d: p[2] < 1 ? 1e9 : Math.hypot(p[0] - x, p[1] - y),
        };
      });
      const c = both[both[0].d < both[1].d ? 0 : 1];
      const on = Math.abs(c.x) < cars[c.side].W / 2 && c.y > 0 && c.y < 8;
      const r = crew.call(c.side, [
        clip((c.x + 11) / 22) * 22 - 11 + (on ? (c.x < 0 ? -5 : 5) : 0),
        max(-3, min(8, on ? 0 : c.y)),
        2.5,
      ]);
      if (r) say('hop');
      else {
        crew.hurrah(c.side);
        say('hurrah');
      }
    },
    press(s, at) {
      if (at === 3) {
        crew.hop(crew.fetch);
        say('hop');
        return post.again();
      }
      if (at === 1) ring();
      if (at === 2) return clap();
      this.tap(s, s.W * 0.1, s.H * 0.6, at);
    },
    change(s) {
      crate.change(s.app, s.calm);
    },
  };

  function draw(s, dots = []) {
    const { own } = line,
      day = light(now + own.dusk * clip((now - 3.9) * 10), own.wake),
      t = s.t;
    const all = {
      ...day,
      rows: eye.rows.flat(),
      eye: eye.at,
      front: eye.front,
      right: eye.right.map((v) => v * eye.across),
      up: eye.up.map((v) => v * eye.high),
      heaven: [day.stars, day.glow, t, 0],
      moon: [-0.5, 0.66, 0.035, day.stars],
      grain: ground.pictures.grain,
      seen: ground.pictures.seen,
      layer: [...day.layer.slice(0, 3), t],
    };
    kit.onto(null, ...dots);
    gl.disable(gl.BLEND);
    gl.enable(gl.DEPTH_TEST);
    gl.depthMask(true);
    gl.clear(gl.DEPTH_BUFFER_BIT);
    solid.begin({ ...all, skin });
    // when they stand side by side they light each other up
    const bright = clip((together() - 0.6) / 0.35);
    const how = big.map((k, i) => ({
      near: k > 1 ? min(16 * k, 0.55 * eye.dot(onTrack(own.places[i], i))[2]) : 0,
      shade: (1 - bright) / k,
      big: k,
    }));
    const lit = how.map((q, i) => {
      const on = line.lamp(i);
      return { ...q, lamp: on < 0 ? on : max(day.lamps, 0) };
    });
    cars.forEach((car, i) => stands[i].forEach((p, j) => solid.draw(car.parts[j], p.rows, lit[i])));
    crew.draw(solid, stands, how, {
      t,
      calm: s.calm,
      busy: own.flow,
      firm: s.calm || held,
      meet: together(),
    });
    // in the sun they lie on the snow as shadows
    const dye = [0, 1, 2].map((i) => day.shade[i] * [0.72, 0.75, 0.8][i]);
    if (day.sun[1] > 0.05)
      cars.forEach((car, i) => {
        const p = along(own.places[i]),
          q = stands[i][2],
          n = q.y,
          s = day.sun,
          high = s[0] * n[0] + s[1] * n[1] + s[2] * n[2];
        // from far away, where they are larger than life, it would fall into the sky, and so it would beside the crest
        // when the sun is low
        const low = -p.z / BACK > CREST.from ? 0.5 : 0.12;
        if (big[i] > 2 || sunAt(day, p.x, p.y) < 0.9 || high < low) return;
        const o = [0, 1, 2].map((k) => q.o[k] - 0.1 * n[k]);
        stands[i].forEach((r, j) =>
          solid.draw(car.parts[j], fallen(r.rows, s, o, n), {
            near: how[i].near * 0.8 + 0.35,
            shade: 0,
            big: big[i],
            tint: dye,
          }),
        );
      });
    let wet = null;
    if (now < 0.8 || now > 3.2)
      wet = line.draw(
        solid,
        parts,
        stands.map((q) => q[0]),
        big,
        how,
        t,
      );
    const wide = 1 + 1.25 * (Math.sqrt(big[0]) - 1);
    cord.write(own.places, eye.at, { big: wide, pull: own.pull, wave: own.wave, far: big[0] });
    solid.draw(cord.piece, undefined, { near: min(24 * (wide - 1), 60), shade: 0, big: big[0] });
    star.draw(solid, eye, crew.clapped, together(), t, {
      firm: s.calm || held,
      night: now > 3,
      big: big[0],
      near: how[0].near,
      last: max(...stands.flat().map((p) => eye.dot(p.o)[2])),
    });
    solid.draw(built.ground);
    const top = place(LONG + 1);
    solid.draw(built.head, rows(top.o, top.x, top.y, top.z, 1));
    // the wheel over which the rope goes, as far round as the cars have come
    if (now < 0.3 || now > 2.8) {
      const w = line.own.r / WHEEL.r,
        turned = (a, b) => [0, 1, 2].map((i) => top.x[i] * a + top.y[i] * b);
      const o = [0, 1, 2].map((i) => top.o[i] + top.y[i] * 4.3 - top.z[i] * 4.4);
      solid.draw(built.wheel, rows(o, turned(cos(w), sin(w)), turned(-sin(w), cos(w)), top.z, 1));
    }
    if (now > 2.8 && now < 3.45) post.draw(solid, eye, s.W, s.H, t, tall);

    air.start();
    if (!s.calm || held) {
      if (now < 2.6) sky1.birds(air, eye, home, now < 0.4 ? own.bang : 30 + t, t, max(1, big[1] * 0.8));
      const thick =
        clip((now - 0.35) / 0.3) * (1 - 0.6 * clip((now - 2.3) / 0.4)) * (1 - clip((now - 3.7) / 0.2));
      sky1.snow(air, eye, t, thick, 0.3);
      if (own.bang < 1.5 && (now < 0.4 || now > 3.6))
        stands.forEach(([a, b], i) => {
          for (const q of [a, b])
            sky1.puff(
              air,
              eye.right,
              eye.up,
              [0, 1, 2].map((k) => q.o[k] + q.y[k] * 7.3 * q.k),
              own.bang,
              cars[i].W,
              q.k,
            );
        });
      if (wet) sky1.splash(air, eye, wet.at, t, wet.big);
    }
    flag(top, t, s.calm);
    air.send();
    solid.draw(air.piece, undefined, { ...how[1], near: how[1].near * 1.1, shade: 0 });

    crate.draw(solid, eye, s.W, s.H, day);
    ground.draw(all);
    heaven.draw(all);
    wood.draw({ ...all, right: eye.right, sway: [t, s.calm ? 0 : 1, 0, 0] });

    // up there the words lie on the clouds
    gl.disable(gl.DEPTH_TEST);
    for (const r of s.frames[3].words) {
      const y = r.y - scrollY;
      if (y < s.H + 60 && y + r.h > -60)
        bank.put({ x: r.x, y, w: r.w, h: r.h }, CLOUD, s.calm ? 0 : t, 1, s.W);
    }
    if (now > 2.8 && now < 3.6) post.letters(slots.map(([x, y]) => [x, y - scrollY]));
    crate.paint();
    sheet.draw(s.W, s.H);
  }
  function flag(top, t, calm) {
    if (now < 2.6 && now > 0.6) return;
    const o = [5.6, 15.2, -2],
      p = (x, y, z) =>
        [0, 1, 2].map(
          (k) => top.o[k] + top.x[k] * (o[0] + x) + top.y[k] * (o[1] + y) + top.z[k] * (o[2] + z),
        );
    let a = [p(0, 0, 0), p(0, -1.7, 0)];
    for (let i = 1; i <= 6; i++) {
      const w = calm ? i * 0.9 : t * 6 - i * 0.9,
        b = [
          p(i * 0.48, 0.16 * sin(w) * (i / 6), 0.3 * sin(w)),
          p(i * 0.48, -1.7 + 0.16 * sin(w) * (i / 6), 0.3 * sin(w)),
        ];
      air.ink(i % 2 ? 0xe2432b : 0xfff0c9, { glow: 0.2 });
      air.quad(a[1], b[1], b[0], a[0], [0.3 * sin(w), 0.2, 0.9]);
      a = b;
    }
  }
  if (!held && !(scrollY > innerHeight * 0.02)) line.begin();
  await drive(gl, canvas, plan);
}
