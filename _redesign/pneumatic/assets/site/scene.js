/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// The house with its pipe. layout.js says where everything is, mail.js and word.js move the letters, engine.js draws, and
// drive.js says when.
import { lowPower, surface } from './surface.js';
import { card } from './stage/card.js';
import { level } from './stage/levels.js';
import { ahead } from './stage/ahead.js';
import { engine } from './engine.js';
import { around } from './around.js';
import { blinds, prints } from './prints.js';
import { ROOMS, SUN } from './rooms.js';
import { CELLAR, layout } from './layout.js';
import { clay } from './clay.js';
import { walls } from './walls.js';
import { front } from './front.js';
import { horns } from './horns.js';
import { office } from './office.js';
import { desk } from './desk.js';
import { shaft } from './shaft.js';
import { cellar } from './cellar.js';
import { city, roofs } from './city.js';
import { chase } from './chase.js';
import { botch, fetch } from './crew.js';
import { after, list as apps } from './words.js';
import { letter, skin } from './gold.js';
import { lens } from './lens.js';
import { way } from './way.js';
import { mail } from './mail.js';
import { word } from './word.js';
import { drive } from './drive.js';
import { expect, held, lamp } from './lamps.js';
import { clip, ease, max, min, mix } from './paintbox.js';

const canvas = document.querySelector('.world');
const HOW = {
  full: { sides: 44, shade: [1024, 1024], step: 1, slice: 6.5 },
  light: { sides: 26, shade: [512, 768], step: 2, slice: 10, quick: true },
};
// The loader ends with the name on its board. The bell swallows it, and when Botch lands on the bellows it comes back
const BACK = 1.7,
  OPENING = 3.45; // seconds until the last letter is out again
const NAME = [...document.querySelector('h1').textContent.replace(/\s/g, '').toUpperCase()];
// the last letter of the first word
const SPLIT = document.querySelector('h1').textContent.trim().split(/\s+/)[0].length - 1;
const FACE = "'Josefin Sans'";

// where each letter of the heading is on the page
function written(h1) {
  const text = document.createTreeWalker(h1, NodeFilter.SHOW_TEXT),
    size = parseFloat(getComputedStyle(h1).fontSize),
    out = [];
  const c = document.createElement('canvas').getContext('2d');
  c.font = `700 ${size}px ${FACE}`;
  const m = c.measureText('H');
  for (let node = text.nextNode(); node; node = text.nextNode())
    for (let i = 0; i < node.length; i++) {
      if (!node.data[i].trim()) continue;
      const range = document.createRange();
      range.setStart(node, i);
      range.setEnd(node, i + 1);
      const r = range.getBoundingClientRect(),
        middle = (r.top + r.bottom) / 2 + scrollY;
      out.push({
        x: r.left + scrollX,
        w: r.width,
        line: middle + (m.fontBoundingBoxAscent - m.fontBoundingBoxDescent) / 2,
        size,
      });
    }
  return out;
}

async function start() {
  if (!(await surface(canvas, { depth: !lowPower, colour: false, antialias: true })))
    return document.documentElement.classList.remove('js');
  const gl = canvas.getContext('webgl2'),
    kit = card(gl),
    how = HOW[level.now] ?? HOW.light,
    next = ahead();
  const g = engine(kit, how);
  const signs = [...new Set(NAME)],
    order = NAME.map((q) => signs.indexOf(q));
  expect(signs.length + 21);
  await document.fonts.load(`700 100px ${FACE}`, NAME.join(''));
  const list = [];
  for (const q of signs)
    next.add(function* () {
      const l = yield* letter(q, FACE);
      l.skin = skin(l, how.step);
      list.push(l);
      lamp();
    });

  const tiles = [...new Set([...after, ...NAME])];
  let env, holes, printed;
  next.add(() => (env = around(kit, ROOMS))).then(lamp);
  next.add(() => blinds(kit)).then((t) => (holes = t));
  next.add(() => prints(kit, { name: NAME, tiles, apps, face: FACE })).then((t) => ((printed = t), lamp()));
  await next.hurry();
  g.letters(list, order);
  g.rooms(ROOMS, SUN);
  await kit.ready();
  lamp();

  let k, pipe, post, name, lumps = [], rooms = [], leads = [], view, fresh = true; // prettier-ignore
  // where the first letter in the pipe should be when the page is at `y`
  const leadAt = (y) => {
    const i = max(
        0,
        leads.findLastIndex((q) => q[0] <= y),
      ),
      [a, b] = [leads[i], leads[i + 1] ?? leads[i]];
    return b[0] === a[0] ? a[1] : mix(a[1], b[1], (y - a[0]) / (b[0] - a[0]));
  };
  // the visitor's eye. The wall stays where the page is, whatever the eye does
  function look({ W, H, y }) {
    const end = ease((y - k.frames[k.last].top + H * 0.9) / (H * 0.9)),
      [x, h] = [k.eyeAtEnd.x * end, k.eyeAtEnd.y * end];
    return lens({ at: [W / 2 + x, h - y - H / 2, k.far], far: k.far, shift: [x, h] }, W, H);
  }
  // in small steps: a weak phone can do something else in between
  function* build(s) {
    const { W, H, frames } = s;
    const marks = written(document.querySelector('h1')).map((m, i) => {
      const l = list[order[i]];
      return { x: m.x + l.x * m.size, dx: l.x * m.size - m.w / 2, y: m.line - l.y * m.size, line: m.line, size: m.size, w: l.wide * m.size, h: l.tall * m.size }; // prettier-ignore
    });
    k = layout({ W, H, frames, name: marks });
    k.eyeAtEnd = { x: 0, y: H * 0.1 };
    pipe = way(k.corners, how.slice * k.e);
    post = mail(pipe, { looks: order, split: SPLIT });
    g.state = g.lay(pipe);
    // where one can look in: on the way, and down the page
    k.drop.d = [k.drop.from, k.drop.to].map(pipe.of);
    const mouth = pipe.at(0),
      horn = pipe.at(pipe.long);
    k.roofs = roofs({ ...k, split: SPLIT });
    name = word({
      places: marks.map((m) => ({ ...m, y: -m.y, z: 17 * k.e })),
      mouth: mouth.p.map((v, i) => v - mouth.t[i] * 22 * k.e),
      horn: horn.p.map((v, i) => v + horn.t[i] * k.horn.r),
      roofs: k.roofs,
      high: H * 0.36,
      way: pipe,
      mail: post,
      e: k.e,
    });
    let bones = 1;
    for (let i = 1; i < g.BONES; i++) g.set(i, null);
    yield;
    Object.assign(k, {
      pipe,
      post,
      apps,
      tiles,
      word: name,
      split: SPLIT,
      // where the lamps are on each letter of the sign in the end
      lamps: order.map((i) => list[i].lamps),
      awake: 6,
      time: 0,
      intro: k?.intro ?? OPENING,
      bone: () => bones++,
      lump: clay,
      set: g.set,
      lively: g.lively,
      // a name from tune.js. A small hiss is a quiet one
      tell: (what, power = 1, more) =>
        document.dispatchEvent(
          new CustomEvent('noise', { detail: [[what, { gain: min(1.5, power), ...more }]] }),
        ),
    });
    const more = [];
    const born = (f, size) => {
      const c = clay(),
        pose = f({ ...k, c, size: size * k.e });
      more.push({ c, from: -Infinity, to: Infinity, bone: pose.bone });
      return pose;
    };
    k.crew = { botch: born(botch, 1.12), fetch: born(fetch, 1.15) };
    k.runner = born(fetch, 1.15);
    yield;
    for (const b of lumps) b.drop();
    // one floor each, so that only what is in the window has to be drawn. The walls come last: most of them is covered
    const make = [[shaft, k.drop.hall], [front, 0], [horns, 1], [office, 2], [desk, 3], [cellar, CELLAR], [chase, 0], [walls], [city, k.last]]; // prettier-ignore
    rooms = [];
    for (const [f, room] of make) {
      if (f === office && !apps.length) continue;
      k.c = clay();
      const made = f(k);
      rooms.push((k[f.name] = made?.next ? yield* made : made));
      const { top, low } = k.floors.find((q) => q.room === room) ?? { top: -Infinity, low: Infinity },
        [from, to] = Array.isArray(room) ? room : [top, low];
      for (const q of rooms.at(-1).parts ?? [{ c: k.c, from, to }])
        if (q.c.count) more.push({ c: q.c, from: q.from - H * 0.12, to: q.to + H * 0.12 });
      yield;
    }
    lumps = [];
    for (const { c, ...q } of more) lumps.push({ ...g.lumps(c.done()), ...q });
    if (k.office) k.office.extra.drawn = g.lumps(k.office.extra.done());
    yield;
    plot(s);
  }
  // the letters go where the reader is
  function plot({ H, frames }) {
    const { e, drop, last } = k,
      dist = (page) => pipe.nearestTo([k.at, -page, 42 * e]),
      line = [[0, -1], [H * 0.03, 10], [H * 0.5, dist(frames[0].end + H * 1.05)]]; // prettier-ignore
    for (let i = 1; i < last; i++) {
      const f = frames[i];
      line.push([f.top, dist(f.top + H * 0.88)]);
      if (f.end > f.top + 1) line.push([f.end, dist(f.end + H * 0.88)]);
      if (i !== 1) continue;
      // in the middle of the drop the gap between the two words is in the middle of the window
      const [a, b] = drop.d,
        [sky, ground] = drop.hall,
        slot = post.gap((a + b) / 2),
        middle = NAME.length - 1.1 - SPLIT;
      line.push(
        [sky - H * 0.6, a - slot],
        [(sky + ground - H) / 2, (a + b) / 2 + slot * middle],
        [ground - H * 0.42, b + slot * (NAME.length - 0.4)],
      );
    }
    const end = frames[last].top;
    line.push(
      [end - H * 0.62, pipe.of(k.plug) + 400 * e],
      [end - H * 0.3, pipe.long + post.gap(pipe.long) * 12],
    );
    leads = line.filter((q, i) => !i || (q[0] > line[i - 1][0] && q[1] > line[i - 1][1]));
    k.opens = end - H * 0.3;
  }
  // the knot in the cellar holds until the page has got to the end
  function gate(s) {
    const jam = pipe.of(k.plug);
    const first = max(...post.d.map((d, i) => (post.out[i] ? -1 : d)));
    const was = post.plug;
    if (s.y >= k.opens && !(k.hold > 0)) post.plug = Infinity;
    else if (first <= jam + 1 && !post.out.includes(2)) post.plug = jam;
    if (was !== Infinity && post.plug === Infinity && post.d.some((d) => Math.abs(d - jam) < 2)) {
      post.v.forEach((_, i) => (post.v[i] += 900));
      post.kick(2, jam, false);
      k.tell('burst', 1.4);
    }
  }
  function told() {
    for (const q of name.told) {
      if (q.what === 'throw' || q.what === 'roof') k.city.told(q);
      else k.tell(q.what, q.power ?? 1, { letter: q.i });
    }
    for (const q of post.told) k.tell(q.what, 1, { letter: q.letter });
  }

  const plan = {
    level() {},
    size: build,
    jump(s) {
      post.lead = leadAt(s.y);
      post.plug = s.y >= k.opens ? Infinity : pipe.of(k.plug);
      name.jump();
      post.jump();
      for (let i = 0; i < NAME.length; i++) if (post.out[i]) post.fat[i] = 0;
      for (const r of rooms) r.jump?.(s);
    },
    begin(s) {
      if (s.y > 2) return plan.jump(s);
      plan.opening();
    },
    opening() {
      k.intro = 0;
      const from = pipe.nearestTo([k.at, -k.H * 0.96, 42 * k.e]);
      k.rush = from + 9 * post.gap(from);
      name.jump();
      post.jump();
    },
    step(s, dt) {
      post.lead = leadAt(s.y);
      if (k.intro < OPENING) {
        const was = k.intro;
        // nobody would see it behind the loader
        if (!held()) k.intro += dt;
        const passed = (t) => was <= t && k.intro > t;
        name.hurry = k.intro < BACK;
        if (passed(0)) {
          name.jolt();
          k.front.land();
        }
        if (passed(BACK)) post.kick(2.2, k.rush, true);
        const out = k.rush * ease((k.intro - 0.4) / 0.55),
          home = k.rush * (1 - clip((k.intro - BACK) / (OPENING - BACK)) ** 1.25);
        post.lead = max(post.lead, min(out, home));
      }
      k.hold = max(0, (k.hold ?? 0) - dt);
      k.time += dt;
      k.awake = Math.abs(s.speed) > 0.01 ? 6 : max(0, k.awake - dt);
      if (level.now === 'full' || s.held) k.awake = 6;
      gate(s);
      let moves = name.step(dt);
      post.step(dt);
      moves ||= !post.calm();
      told();
      for (const r of rooms) if (r.step?.(dt, s)) moves = true;
      return moves;
    },
    draw(s) {
      const eye = (view = look(s)),
        { W, H, y } = s;
      const letters = name.write(g.knots, eye, k.time, H);
      let [from, to] = [Infinity, -1];
      pipe.slices.forEach((q, i) => {
        const [a, b, big] = eye.seen(...q.p),
          m = q.wide * 3 * big;
        if (big > 0 && a > -m && a < W + m && b > -m && b < H + m) [from, to] = [min(from, i), max(to, i)];
      });
      if (to < 0) from = to = 0;
      from = max(0, from - 1);
      to = min(pipe.slices.length - 1, to + 1);
      post.write(g.state, from, to);
      const batches = lumps.filter((q) => y < q.to && y + H > q.from && !(q.bone && g.away(q.bone)));
      if (k.office && y > k.frames[1].end && y < k.frames[2].end + H) {
        const { extra } = k.office;
        batches.unshift((extra.drawn ??= g.lumps(extra.done())));
      }
      k.fast = Math.abs(s.speed) > (k.fast ? 0.5 : 1.1);
      g.draw(eye, {
        batches,
        fast: k.fast,
        from,
        to,
        // One of them is in the first picture in any case, so that the card doesn't get to know them in the middle of the opening
        letters: fresh && !letters.length ? [0] : letters,
        glass: y + H > k.drop.hall[0] - 40 * k.e && y < k.drop.hall[1] + 40 * k.e,
        // only the city is so far away
        haze: [0.86, 0.36, 0.3, -500 * k.e],
        back: [0.78, 0.95, 0.93],
        area: [-60, W + 60, -y - H - 60, -y + 60],
        around: env,
        blinds: holes,
        prints: printed,
        puff: 9.5 * k.e,
        time: s.t,
      });
      fresh = false;
    },
    tap(s, x, y) {
      if (k.office?.tap(view, x, y)) return;
      if (s.i === k.last && k.city.heron(x, y, view)) return;
      const [wx, wy] = view.meets(x, y, 17 * k.e);
      if (name.poke(wx, wy)) return;
      const { d, off } = pipe.nearest(view, x, y);
      if (off < 26) post.pinch(d);
    },
    // the button does what the finger would do
    press(s, i) {
      if (i === 0) post.pinch(pipe.nearestTo([k.at, -s.y - s.H * 0.55, 42 * k.e]));
      if (i === 1) k.horns.all.forEach((h, j) => setTimeout(() => k.horns.toot(h, 1, j * 3), j * 170));
      if (i === 3) k.desk.press();
      if (i === k.last) {
        k.hold = 1.1;
        post.plug = pipe.of(k.plug);
        name.again(post.plug);
      }
    },
    change(s, d) {
      k.office?.change(d);
    },
  };
  await drive(gl, canvas, plan);
}
start().catch((error) => {
  document.documentElement.classList.remove('lit', 'developing');
  console.error(error);
});
