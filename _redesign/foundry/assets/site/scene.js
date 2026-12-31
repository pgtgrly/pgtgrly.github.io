/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// The foundry. layout.js says where everything is, pour.js when the iron gets there, and the rest draws it. drive.js says when.
import { surface } from './surface.js';
import { card } from './stage/card.js';
import { level } from './stage/levels.js';
import { breath, drive, piecemeal } from './drive.js';
import { light } from './light.js';
import { film } from './film.js';
import { tiles } from './tiles.js';
import { sand } from './sand.js';
import { solid } from './solid.js';
import { streams } from './stream.js';
import { bits, BLOB, CAST, FLAME, SPARK } from './bits.js';
import { pool } from './pool.js';
import { steam } from './steam.js';
import { playing } from './playing.js';
import { casting } from './casting.js';
import { crew } from './crew.js';
import { acting } from './acting.js';
import { apps } from './apps.js';
import { outline } from './marks.js';
import { TAU, clip, cos, sin } from './paintbox.js';
import { sparks } from './sparks.js';
import { air } from './air.js';
import { hall, storeys } from './hall.js';
import { pour } from './pour.js';
import { lens } from './eye.js';
import { layout } from './layout.js';

const canvas = document.querySelector('.world');
const HOW = {
  full: { light: 176, tile: 1024, dots: 900000, cell: 3, bits: 2600, sparks: 900, steam: 220, much: 1 },
  light: { light: 96, tile: 512, dots: 170000, cell: 3.4, bits: 420, sparks: 90, steam: 34, much: 0.5 },
};
const FACE = "'Passion One'",
  FALLS = 1250, // px a second, each second
  COLD = [0.012, 0.02, 0.036]; // the night, through the windows in the roof

async function start() {
  if (!(await surface(canvas, { depth: true, colour: false, antialias: false })))
    return document.documentElement.classList.remove('js');
  let how = HOW[level.now] ?? HOW.light;
  const gl = canvas.getContext('webgl2'),
    kit = card(gl),
    shot = level.now === 'full' ? film(kit) : null,
    fine = !!shot;
  const lamp = light(kit, { wide: how.light }),
    tile = tiles(kit, { size: how.tile }),
    beds = sand(kit, { fine, dots: how.dots, cell: how.cell }),
    things = solid(kit, { fine }),
    bands = streams(kit, { fine }),
    small = bits(kit, { fine, most: how.bits }),
    water = pool(kit, { fine }),
    behind = air(kit, { fine }),
    fly = sparks(how.sparks),
    clouds = steam(how.steam),
    games = playing(kit, { level: level.now });
  const marks = apps.list.map(outline);
  await document.fonts.load(`900 100px ${FACE}`, 'PG');
  await breath();
  await kit.ready();
  await breath();
  await piecemeal(tile.make());
  await piecemeal(games.make(apps.list));
  const who = crew(things);
  let k,
    back,
    iron,
    act,
    turned = 0, // seconds that the reader has been at the end
    shaken = 0,
    copied = false;
  // a noise, if somebody wants to hear any
  const noise = (name, gain = 1) =>
    document.dispatchEvent(new CustomEvent('noise', { detail: [[name, { gain }]] }));
  const near = (s, y, by = 0.6) => Math.abs(-y - s.y - s.H / 2) < s.H * by;
  const falls = () => k.pieces.find((q) => q.wheel);
  const running = () => falls().done && !falls().over;

  function place(s) {
    const q = k.end.place(s.y, s.t, s.calm);
    if (q > 0.1 && !copied) {
      copied = true;
      const [name, talks, studio] = k.beds;
      const rect = (w) => [w.x0, w.top, w.x1 - w.x0, w.base - w.top],
        flat = (m) => [m.x, m.y, m.w, m.h],
        there = ([x, y, w, h]) => [x + k.end.more, y + k.end.more, w, h];
      beds.copy(
        name,
        k.end.bed,
        name.words.map((w, i) => k.end.words[i] && [rect(w), there(rect(k.end.words[i]))]).filter(Boolean),
      );
      beds.copy(
        talks,
        k.end.bed,
        talks.moulds.map((m, i) => [flat(m), there(flat(k.end.bells[i]))]),
      );
      beds.copy(
        studio,
        k.end.bed,
        studio.moulds.map((m, i) => [flat(m), there(flat(k.end.plates[i]))]),
      );
    } else if (q < 0.05) copied = false;
    return q;
  }
  // what is thrown about, by rules
  function throwing(s, dt) {
    const { e, pieces } = k,
      [first] = pieces,
      now = (rate) => Math.random() < dt * rate * how.much;
    const top = k.beds[0].y;
    if (first.done && s.y < top) {
      const fresh = first.t - first.lasts < 0.5;
      if (now(fresh ? 60 : 13))
        fly.burst(k.cup, -top - 6 * e, 6, {
          n: fresh ? 8 : 2,
          speed: 400,
          to: [-0.25, 1, 0.25],
          wild: 0.7,
          e,
        });
    }
    // where a stream meets a trough
    for (const q of pieces) {
      if (!q.band || q.after < 0) continue;
      for (const [d, x, y, z] of q.lands ?? [])
        if (q.band.head > d && q.band.tail < d && near(s, y) && now(16))
          fly.burst(x, y + 4 * e, z, { n: 2, speed: 330, to: [0, 0.8, 0.3], wild: 0.8, e });
    }
    const { hammer: h, tank: t, wheel: w } = k;
    if (h.strike && near(s, h.y, 0.9)) {
      shaken = 1;
      for (const side of [-1, 1])
        fly.burst(h.x + side * h.bar.w * 0.5, h.y + 12 * e, -70 * e, { n: 46 * how.much, flakes: 10, speed: 900, to: [side * 0.75, 0.28, 0.35], wild: 0.42, e, lives: 1 }); // prettier-ignore
      fly.burst(h.x, h.y + 14 * e, -30 * e, {
        n: 40 * how.much,
        flakes: 8,
        speed: 620,
        to: [0, 0.3, 0.9],
        wild: 0.75,
        e,
      });
      for (let i = -1; i < 2; i += 2)
        clouds.puff({ x: h.x + i * h.w * 0.3, y: h.y - 140 * e, z: 10 * e, vx: i * 120 * e, vy: 12 * e, size: 46 * e, grow: 1.8, lives: 1.8, thick: 0.4, cold: 1.6 }); // prettier-ignore
      noise('hammer', 0.9);
    }
    if (near(s, t.y, 0.9)) {
      if (t.splash) {
        noise('bath', 0.7);
        // the water goes up in a cloud that fills the window for a moment
        for (let i = 0; i < 6 + 16 * how.much; i++)
          clouds.puff({ x: t.x + (Math.random() - 0.5) * t.w * 0.6, y: t.top + 10 * e, z: (20 + 60 * Math.random()) * e, vx: (Math.random() - 0.5) * 420 * e, vy: (120 + 330 * Math.random()) * e, size: 58 * e, grow: 2.9, lives: 3.1, thick: 0.8, cold: 3, fire: t }); // prettier-ignore
        fly.burst(t.x, t.top, 10 * e, { n: 40 * how.much, speed: 520, to: [0, 1, 0.3], wild: 0.7, e });
      }
      if (t.boil > 0.15 && now(15 * t.boil))
        clouds.puff({ x: t.x + (Math.random() - 0.5) * t.size * 1.8, y: t.top + 6 * e, z: (Math.random() * 60 - 10) * e, vx: (Math.random() - 0.5) * 60 * e, vy: (90 + 110 * Math.random()) * e, size: 34 * e, grow: 2.8, lives: 2.8, thick: 0.62, cold: 3.5, fire: t }); // prettier-ignore
    }
    if (w.dropped && near(s, w.y, 0.9) && now(20))
      fly.burst(w.x + w.r * 0.34, w.y - w.r - 24 * e, 12 * e, {
        n: 3,
        speed: 300,
        to: [0.2, 0.8, 0.3],
        wild: 0.8,
        e,
      });
    // the last of the iron, drop by drop
    const { drip: d } = k,
      last = pieces.at(-1);
    d.on = last.t > last.lasts * 0.6 && k.end.part < 0.3 && near(s, d.y, 1);
    if (d.on) {
      d.low = -(k.end.middle[1] - (k.end.h / 2) * k.end.big) + 8 * e;
      const lands = Math.sqrt((2 * Math.max(d.y - d.low, 1)) / (FALLS * e)),
        was = d.t;
      d.t += dt;
      if (was < lands && d.t >= lands && d.y - d.low < s.H * 1.1)
        fly.burst(d.x, d.low, 60 * e, { n: 12, speed: 420, to: [-0.2, 0.9, 0.4], wild: 0.8, e });
      if (d.t > Math.max(1.5, lands + 0.5)) d.t = 0;
    }
    // the sand comes off the casting
    const { part } = k.end;
    if (
      part > 0.26 &&
      part < 0.66 &&
      Math.abs(s.speed) > 0.02 &&
      now(70 * Math.min(1, 0.3 + Math.abs(s.speed)))
    ) {
      const x = Math.random() * s.W,
        y = -s.y - s.H * (0.05 + 0.75 * Math.random());
      clouds.puff({ x, y, z: (40 + 200 * Math.random()) * e, vx: (Math.random() - 0.5) * 120 * e, vy: -60 * e, size: (7 + 26 * Math.random() ** 2) * e, grow: 0, lives: 1.5, clod: true, pull: 1300 * e }); // prettier-ignore
      if (now(400))
        clouds.puff({
          x,
          y,
          z: 60 * e,
          vy: -90 * e,
          size: 50 * e,
          grow: 2,
          lives: 1.8,
          thick: 0.35,
          cold: 2,
        });
    }
  }
  const plan = {
    // from now on a poorer picture, with the same programs
    level() {
      how = HOW.light;
    },
    *size(s) {
      const had = k;
      k = yield* layout({ ...s, beds, bands, solid: things, face: FACE, marks, old: k });
      k.end = yield* casting({ beds, face: FACE, k, old: had?.end.bed });
      for (const q of had?.drops() ?? []) q.drop();
      yield;
      back = yield* hall(things, k);
      yield;
      const mine = [...k.lumps, ...k.bands, ...back, ...[k.hammer, k.tank, k.wheel].flatMap((q) => q.lumps)];
      k.drops = () => mine;
      iron = pour(k.pieces, k.e);
      fly.ledges = k.beds.map((b) => [b.x, b.x + b.w, -b.y + 4 * k.e, -180 * k.e, 18 * k.e]);
      const wheel = k.pieces.find((q) => q.from === 'wheel');
      wheel.ready = (dt) => (wheel.waited = (wheel.waited ?? 0) + dt) > 2.2 || k.wheel.dropped > 0;
      act = acting(k, who);
      lamp.size(s.W, s.H);
      fly.clear();
      clouds.clear();
      copied = false;
      const { room } = k.beds[2];
      if (room) {
        games.fit({ x: room.x + k.beds[2].x, y: room.y + k.beds[2].y, w: room.w, h: room.h });
        if (!games.toy) games.change(apps.app);
      }
      place(s);
      if (had) iron.jump(s.y);
    },
    jump(s) {
      iron.jump(s.y, s.age, s.H);
      if (running()) for (let i = 0; i < 260; i++) k.wheel.step(1 / 30, true);
      k.hammer.t = 2.62;
      k.tank.t = 2.1;
      for (let i = 0; i < 12; i++) k.tank.step(1 / 30);
      games.settle();
      turned = 0;
      fly.clear();
      clouds.clear();
      place(s);
    },
    begin(s) {
      if (s.y > 2) return iron.jump(s.y);
      iron.again();
    },
    step(s, dt) {
      if (window.loading?.on) return true;
      const { H, y } = s;
      iron.step(dt, y, H);
      if (near(s, k.hammer.y, 1)) k.hammer.step(dt);
      if (near(s, k.tank.y, 1)) k.tank.step(dt);
      if (near(s, k.wheel.y, 1.2)) k.wheel.step(dt, running());
      const at = k.beds[2];
      if (at.room && y + H > at.y && y < at.y + at.h) {
        const top = at.y + at.room.y;
        games.step(dt, clip((y + H - top) / (H + at.room.h)), s.speed, fly, k.e);
        // the plate of the app that is being played stays hot
        const m = at.moulds[apps.at];
        if (m && at.t > at.secs * 0.8)
          beds.hit(at, at.x + m.x + m.w / 2, at.y + m.y + m.h / 2, m.w * 0.95, 0.52, 0);
      }
      turned = place(s) > 0.3 ? turned + dt : 0;
      act.step(dt, s);
      throwing(s, dt);
      fly.step(dt, k.e);
      clouds.step(dt);
      shaken *= Math.exp(-dt * 7);
      for (const b of k.beds) beds.step(b, dt);
      beds.step(k.end.bed, dt);
      return true;
    },
    // every place once, on a canvas like a stamp
    *warm(s) {
      const { width, height } = canvas,
        { y } = s;
      Object.assign(canvas, { width: 24, height: 48 });
      for (const f of s.frames.flatMap((f) => [f.top, f.end + s.H])) {
        s.y = f;
        iron.jump(f);
        fly.burst(s.W / 2, -f - s.H / 2, 0, { n: 3, flakes: 1, speed: 1, to: [0, 1, 0], wild: 1, e: k.e });
        this.draw(s, true);
        yield;
      }
      fly.clear();
      s.y = y;
      Object.assign(canvas, { width, height });
    },
    draw(s, warming) {
      if (window.loading?.busy && !warming) return;
      const { W, H, y } = s,
        { e, end } = k,
        time = s.t % 600;
      place(s);
      const shift = shaken > 0.02 && !s.calm ? [sin(time * 91) * 5 * shaken * e, sin(time * 77 + 1) * 7 * shaken * e] : [0, 0]; // prettier-ignore
      const eye = lens({ at: [W / 2, -y - H / 2, k.far], far: k.far, shift }, W, H);
      const inside = (q) => q.y < y + H * 1.35 && q.y + q.h > y - H * 0.35,
        shows = (q) => q.from < y + H * 1.1 && q.to > y - H * 0.1;
      for (const b of k.beds) b.clock = [b.t, 1, 1, 0.42];
      const buried = end.part <= 0 ? 0 : 1;
      end.bed.clock = [14.4 + Math.min(16, turned * 0.6 + end.part * 3), 1.15, 0, 0.4];

      small.begin();
      fly.draw(small);
      vents(s, time);
      dripping();
      if (inside(k.beds[2])) games.draw(small, e);
      if (inside({ y: -k.wheel.y - k.wheel.r, h: k.wheel.r * 2 })) buckets();
      if (near(s, k.tank.y, 1)) small.put(BLOB, ...k.tank.bell, 0, k.tank.size * 0.9, k.tank.size * 0.9, 0, k.tank.heat, 1.3); // prettier-ignore
      if (near(s, k.hammer.y, 1)) {
        const h = k.hammer;
        small.put(BLOB, h.x, h.y + 20 * e, -40 * e, h.bar.w * 0.66, 58 * e, 0, h.heat, 1.1 + h.shock);
      }
      clouds.draw(small);
      small.send();

      const common = { sand: tile.sand, crust: tile.crust, time, px: e, ...games.look };
      const flat = lamp.begin(0, -y - H);
      gl.disable(gl.BLEND);
      const seen = end.whole ? [] : [...k.beds, k.floor].filter(inside);
      for (const b of seen) beds.shine(b, { ...common, rows: flat, view: lamp.view, share: 1 });
      gl.enable(gl.BLEND);
      gl.blendFunc(gl.ONE, gl.ONE);
      if (buried) beds.shine(end.bed, { ...common, rows: flat, view: lamp.view, share: 1 });
      const look = { ...common, rows: flat, eye: eye.at, bright: 1, scale: lamp.deep ? [1, 0] : [8, 1], cold: COLD, ...lamp.last }; // prettier-ignore
      const falling = k.pieces.filter((q) => q.band && q.page[0] < y + H * 1.3 && q.page[1] > y - H * 0.3).map((q) => q.band); // prettier-ignore
      if (lamp.last) {
        bands.draw(falling, look, 1);
        small.draw(look, 1);
      }
      Object.assign(look, (lamp.last = lamp.spread()), {
        rows: eye.rows.flat(),
        view: [canvas.width, canvas.height],
      });

      if (shot) {
        shot.size(canvas.width, canvas.height, level.now === 'full' ? 4 : 0);
        shot.begin();
      } else kit.onto(null);
      gl.enable(gl.DEPTH_TEST);
      gl.depthMask(true);
      gl.depthFunc(gl.LEQUAL);
      gl.clear(gl.DEPTH_BUFFER_BIT);
      for (const b of seen) beds.draw(b, look);
      if (!end.whole)
        things.draw(
          [
            who.lump,
            ...k.lumps.filter(shows),
            ...[k.hammer, k.tank, k.wheel].flatMap((q) => q.lumps).filter(shows),
            ...storeys(back, { x: W / 2, y: -y - H / 2, far: k.far, H }),
          ],
          look,
        );
      // the smoke is only painted where no box hides it
      const free = !end.whole && open1(seen, y, H, W);
      if (free) only(free, look.view, () => behind.draw({ ...look, pane: [0, -y - H, W, H] }));
      gl.enable(gl.BLEND);
      gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA);
      gl.depthMask(false);
      const { tank } = k,
        pool = [-tank.top - y - 40 * e, tank.h - tank.top - y + 40 * e].map((v, i) => clip(v / H + (i ? 0.05 : -0.05))); // prettier-ignore
      if (pool[0] < pool[1]) only(pool, look.view, () => water.draw(look, tank));
      if (buried) beds.draw(end.bed, look);
      bands.draw(falling, look);
      small.draw(look);
      gl.depthMask(true);
      gl.disable(gl.BLEND);
      shot?.show({ size: [W / e, H / e], much: 0.075, time, down1: y / e, crust: tile.crust });
    },
    tap(s, x, y) {
      const { e, hammer, tank, wheel, end } = k,
        [px, py] = [x, y + s.y];
      act.say();
      const blow = (n = 1) => fly.burst(px, -py, 10 * e, { n: 34 * n, flakes: 14 * n, speed: 560, to: [0, 0.7, 0.6], wild: 0.95, e }); // prettier-ignore
      if (end.part > 0.6) {
        const [u, v] = end.under(px, py);
        beds.hit(end.bed, u, v, (46 * e) / end.big, 1);
        noise('hammer', 0.5);
        return blow(beds.inside(end.bed, u, v) > -12 * e ? 1 : 0.3);
      }
      if (games.toy && games.tap(px, py)) return;
      const b = k.beds.find((q) => px > q.x && px < q.x + q.w && py > q.y && py < q.y + q.h);
      if (b) {
        const m = b.moulds?.find((q) => px > b.x + q.x - 8 && px < b.x + q.x + q.w + 8 && py > b.y + q.y - 8 && py < b.y + q.y + q.h + 8); // prettier-ignore
        const hot = beds.inside(b, px, py) > -16 * e;
        if (m && b.i === 2) return apps.go(b.moulds.indexOf(m));
        beds.hit(b, px, py, 44 * e, 1);
        noise(m ? 'ring' : 'hammer', hot ? 0.6 : 0.2);
        return hot || m ? blow() : blow(0.12);
      }
      if (near(s, hammer.y, 0.55)) return hammer.now();
      if (near(s, tank.y, 0.4)) return tank.now();
      if (near(s, wheel.y, 0.5)) return wheel.push(px > wheel.x === py > -wheel.y ? 1.6 : 1.6);
      blow(0.3);
    },
    press(s, i) {
      const b = k.beds[i],
        { e, wheel } = k;
      if (i === 0) {
        const [w] = b.words.slice(-1),
          m = w.marks[Math.floor(Math.random() * w.marks.length)];
        this.tap(s, b.x + m.x + m.w * 0.35, b.y + m.base - m.high * 0.4 - s.y);
      } else if (i === 1) {
        const m = b.moulds[Math.floor(Math.random() * b.moulds.length)];
        this.tap(s, b.x + m.x + m.w / 2, b.y + m.y + m.h / 2 - s.y);
      } else if (i === 3) wheel.push(2.4);
      else if (i === 4)
        this.tap(s, k.end.home.x + (Math.random() - 0.5) * 150 * e, k.end.home.y - k.end.h * 0.3 - s.y);
    },
    change(s) {
      games.change(apps.app);
      const b = k.beds[2],
        m = b.moulds[apps.at];
      if (!m) return;
      const [x, y] = [b.x + m.x + m.w / 2, b.y + m.y + m.h / 2];
      beds.hit(b, x, y, m.w * 0.8, 1);
      noise('hammer', 0.4);
      fly.burst(x, -y, 6, { n: 26, flakes: 8, speed: 420, to: [0, 0.8, 0.5], wild: 0.9, e: k.e });
    },
  };
  // paints in a strip of the window: from here to there, in shares of its height
  function only([a, b], [w, h], paint) {
    gl.enable(gl.SCISSOR_TEST);
    gl.scissor(0, Math.floor((1 - b) * h), w, Math.ceil((b - a) * h) + 1);
    paint();
    gl.disable(gl.SCISSOR_TEST);
  }
  // from where to where the hall can be seen in the window, in shares of its height. The sand of a box hides it from edge to edge
  function open1(seen, y, H, W) {
    let [a, b] = [0, 1];
    for (const q of seen) {
      if (q.x > 0.5 || q.x + q.w < W - 0.5) continue;
      const [c, d] = [(q.y + (q.heap ? q.heap[0] + 14 * k.e : 0) - y) / H, (q.y + q.h - y) / H];
      if (c <= a) a = Math.max(a, d);
      if (d >= b) b = Math.min(b, c);
    }
    return a < b && [a, b];
  }
  // gas burns blue over the vents of a mould while it fills
  function vents(s, time) {
    const { e } = k;
    for (const b of k.beds) {
      if (b.t < 0 || Math.abs(b.y - s.y - s.H * 0.4) > s.H) continue;
      for (let i = 0; i < 6; i++) {
        const from = b.secs * (0.25 + 0.12 * i),
          t = b.t - from,
          on = clip(t * 3) * (0.35 + 0.65 * clip(1 - (t - 4) / 5)),
          x = b.x + b.w * (0.09 + 0.148 * i) + (i % 2) * 9 * e;
        if (on <= 0 || Math.abs(x - k.cup) < 34 * e) continue;
        const high = (17 + 13 * on + 5 * sin(time * 11 + i * 2.2)) * e * (b.i ? 1.15 : 1);
        small.put(
          FLAME,
          x,
          -b.y + 3 * e + high * 0.92,
          -66 * e,
          13 * e,
          high,
          0,
          1,
          on,
          (i * 0.37 + b.i * 0.21) % 1,
        );
      }
    }
  }
  function dripping() {
    const { drip: d, e } = k;
    if (!d.on) return;
    const y = d.y - (FALLS * e * d.t * d.t) / 2,
      long = Math.min(30, 7 + d.t * 60) * e;
    if (y > d.low) {
      small.put(SPARK, d.x, y, 4 * e, long, 5 * e, -TAU / 4, 1, 2.6);
      small.put(BLOB, d.x, y, 0, 74 * e, 74 * e, 0, 0.95, 0.5);
    } else {
      const after = d.t - Math.sqrt((2 * (d.y - d.low)) / (FALLS * e)),
        left = Math.max(0, 1 - after * 2.2);
      small.put(BLOB, d.x, d.low, 60 * e, 120 * e, 46 * e, 0, 0.9, 0.9 * left);
    }
  }
  function buckets() {
    const { wheel: w, e } = k;
    for (let i = 0; i < w.n; i++) {
      if (w.load[i] < 0.03) continue;
      const a = (i / w.n) * TAU + w.a,
        r = (w.r + w.inner) / 2 - 2 * e,
        long = ((TAU * r) / w.n) * 0.4,
        thick = (w.r - w.inner) * 0.36 * Math.sqrt(w.load[i]);
      const [x, y] = [w.x + sin(a) * r, w.y + cos(a) * r];
      small.put(
        CAST,
        x,
        y,
        w.deep / 2 + 2 * e,
        long * 1.18,
        thick * 1.18,
        -a,
        w.heat[i],
        1,
        i * 0.13,
        games.bar,
      );
      small.put(BLOB, x, y, w.deep / 2 + 4 * e, long * 1.6, long * 1.6, 0, w.heat[i], 0.2 * w.load[i]);
    }
  }
  await drive(gl, canvas, plan);
}
start().catch((error) => {
  document.documentElement.classList.remove('lit', 'developing');
  console.error(error);
});
