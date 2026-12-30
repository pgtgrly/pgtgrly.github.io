/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// Hundreds of fireflies on a dark hill, each blinking in its own time, until they fall into step and for a moment are the
// name. Whoever taps a beat is one more of them, and the hill learns it. Their flashes are the only light on the way down.
import { card } from './stage/card.js';
import { ahead } from './stage/ahead.js';
import { level } from './stage/levels.js';
import { surface } from './surface.js';
import { loaded } from './faces.js';
import { clip, ease, max } from './paintbox.js';
import { drive } from './drive.js';
import { cuts } from './cut.js';
import { light } from './light.js';
import { sky, dust } from './sky.js';
import { beat } from './beat.js';
import { set } from './set.js';
import { way } from './path.js';
import { guests } from './guests.js';
import { mood, GREEN, SPILL, WARM } from './moods.js';
import { grid } from './stage/grid.js';
import { hills } from './places/hills.js';
import { under } from './places/under.js';
import { jar } from './places/jar.js';
import { water } from './places/water.js';
import { valley } from './places/valley.js';
import { tree } from './places/tree.js';
import { river } from './places/river.js';
import { pair } from './pair.js';
import { flora } from './flora.js';

const SHEETS = 101, // paintings that there are in all
  FIRST = 1.62, // seconds after the page has opened: all of them flash together for the first time
  CELLS = { full: 15000, light: 6400, still: 6400 };
// the page stays closed until everything on the way down is there
let made = () => {};
const noise = (name) => document.dispatchEvent(new CustomEvent('noise', { detail: name }));

const canvas = document.querySelector('canvas.world');
const held = new URLSearchParams(location.search).has('u');
if (await surface(canvas, { colour: false, depth: true, preserveDrawingBuffer: held }))
  start().catch((error) => {
    document.documentElement.classList.remove('lit', 'developing');
    made();
    window.loading?.done();
    console.error(error);
  });
else window.loading?.done(); // no 3D here: then there is nothing to wait for

async function start() {
  await loaded;
  const gl = canvas.getContext('webgl2'),
    kit = card(gl),
    full = level.now === 'full',
    S = cuts(kit, {
      side: full ? 2048 : 1024,
      pages: full ? 3 : 6,
      most: full ? 2600 : 1100,
      fine: full ? 1.52 : 1.15,
      deep: full,
    }),
    L = light({ cells: CELLS[level.now] }),
    behind = sky(kit),
    T = set(S, L),
    clock = beat(),
    mine = guests(),
    next = ahead();
  await kit.ready();
  const clouds = dust(kit);
  // one small picture that nobody sees. The card gets its programs ready while the leaves are painted
  const small = kit.target(4, 4),
    any = {
      ...mood(0),
      noise: clouds,
      light: clouds,
      mist: clouds,
      ripple: clouds,
      spill: SPILL,
      warm: WARM,
    };
  const depth = gl.createRenderbuffer();
  kit.onto(small);
  gl.bindRenderbuffer(gl.RENDERBUFFER, depth);
  gl.renderbufferStorage(gl.RENDERBUFFER, gl.DEPTH24_STENCIL8, 4, 4);
  gl.framebufferRenderbuffer(gl.FRAMEBUFFER, gl.DEPTH_STENCIL_ATTACHMENT, gl.RENDERBUFFER, depth);
  for (const lit of [1, -1])
    S.put({ id: 0, w: 4, h: 4, ax: 0.5, ay: 0.5, i: 0, u: 0, v: 0, uw: 0.01, vh: 0.01 }, 2, 2, 1, { lit });
  S.draw(4, 4, any, () => behind({ ...any, band: [0.3, 0.12, 0, 1], drift: [0, 0], size: [4, 4], milk: 1 }));
  kit.drop(small);
  gl.deleteRenderbuffer(depth);
  const h1 = document.querySelector('.opening h1');
  // how much of it is painted says the loader
  let sheets = 0,
    making = true,
    open = false; // from here on somebody sees it
  const waits = () => !!window.loading?.on;
  window.loading?.wait(new Promise((go) => (made = go)));
  const paint = S.paint;
  S.paint = (...how) => {
    window.loading?.to(++sheets / (full ? SHEETS : SHEETS - 2));
    return paint(...how);
  };
  let s = null,
    tools = null,
    path,
    places = [], // everything there is
    stops = [], // the ones the page stops at
    todo = [], // places that aren't laid out yet
    leaves = null,
    ripple = null,
    first = FIRST,
    drawn = false,
    woke = 0, // seconds since the start
    rang = -9, // when the last ring went out
    e;

  function build(state) {
    s = state;
    tools = { S, T, L, s, clock, noise, mine, level: () => level.now };
    leaves = flora(S);
    tools.flora = leaves;
    tools.robots = pair(tools);
    tools.tap = (x, y) => plan.tap(s, x, y);
    tools.drop = (x, y, r, deep) => ripple.drop(0, x / s.W, y / s.H, r, deep);
    stops = [hills(tools), under(tools), jar(tools), water(tools), valley(tools)];
    places = [...stops, tree(tools), river(tools)];
    for (const p of places) p.change?.(s.app);
  }
  // where the sky ends: that depends on the window at the first stop and at the last
  const horizon = (u, m) =>
    u < 1
      ? stops[0].horizon * (1 - u) + m.line * u
      : u > 3
        ? stops[4].horizon * (u - 3) + m.line * (4 - u)
        : m.line;
  const seen = (p) => s.u >= p.from && s.u <= p.to;

  function look(dt) {
    e = path.now(s.u, dt);
    // where a stop is longer than the window, the valley goes along with the words
    const deep = stops[s.i]?.deep;
    if (s.inside && deep) e.y += (s.inside * (e.z - deep)) / e.F;
    T.e = e;
  }
  function lay() {
    path = way(s.W, s.H);
    L.size(s.W, s.H);
    ripple?.putAway();
    ripple = grid({ cols: 72, room: [s.W, s.H], parts: 2 });
    const r = h1.querySelector('span').getBoundingClientRect(),
      title = { x: r.left, y: r.top + scrollY, w: r.width, h: r.height };
    // what is far away can wait until the first picture has been seen
    todo = places.map((p, i) => ({
      p,
      lay() {
        if (i >= stops.length) return p.lay({ path, surface: stops[3].surface });
        const f = s.frames[i];
        p.lay({ path, title, frame: f, words: { ...f.words, y: f.words.y - f.top } });
      },
    }));
    settled(s.held || s.calm ? 99 : 0.3);
  }

  // lays out the places that begin so near, and gives back whether there was anything to do
  function settled(near, many = 9) {
    const now = todo.filter(({ p }) => p.from - near < s.u && p.to + near > s.u).slice(0, many);
    todo = todo.filter((t) => !now.includes(t));
    for (const t of now) t.lay();
    return !!now.length;
  }

  const plan = {
    // behind the closed page there is more to do than to draw what nobody sees
    get busy() {
      return making && waits();
    },
    size(state) {
      if (!s) return;
      lay();
      look(0);
    },
    level() {},
    // a picture of another place, held still: all are in step, and `x` of a beat has gone by when it is taken
    jump(state, warm = 0, x = 0.05) {
      woke = max(woke, 20);
      clock.from = s.t + warm - x * clock.every;
      settled(99);
      look(0);
      for (const p of places) p.settle(clock, s.t);
    },
    step(state, dt) {
      if (!open && !waits()) {
        open = true;
        clock.from = s.t + first;
      }
      if (open) woke += dt;
      T.t = s.t;
      if (woke < first && s.u > 0.012 && stops[0].hasten()) {
        clock.from = s.t + 0.24;
        first = woke + 0.24;
      }
      if (todo.length && !settled(0.12)) settled(99, 1);
      look(dt);
      for (const g of T.gusts) g.t += dt;
      T.gusts = T.gusts.filter((g) => g.t < 5);
      ripple.step(dt, () => ripple.wave(0, 1, { fast: 0.42, drag: 0.035 }));
      const pull = clip((woke - first) / 0.9);
      for (const p of places) if (seen(p)) p.step(open || p !== stops[0] ? dt : 0, s.t, clock, pull, s.u, s);
      plan.dt = dt;
    },
    draw(state) {
      const { u, t } = s,
        m = mood(u);
      T.words = s.frames
        .map((f) => [f.words.x, f.words.y - scrollY, f.words.x + f.words.w, f.words.y - scrollY + f.words.h])
        .filter((r) => r[3] > -60 && r[1] < s.H + 60);
      L.begin();
      for (const p of places) {
        if (!seen(p)) continue;
        T.fade =
          clip((u - p.from) / (p.quick ?? 0.12) + (p.from ? 0 : 1)) * clip((p.to - u) / (p.quick ?? 0.1));
        p.draw(t, u);
      }
      T.fade = 1;
      mine.draw(T, t, clock);
      L.end(gl, plan.dt ?? 0);
      ripple.send(gl);
      const shared = { ...L.values, noise: clouds, spill: SPILL, warm: WARM };
      if (held || drawn) S.tend(held);
      drawn = true;
      kit.onto(null);
      const heaven = () =>
        behind({
          ...shared,
          ...m,
          band: [horizon(u, m), 0.12, t, s.W / s.H],
          drift: [e.x * 0.004, e.z * 0.0006],
          size: [s.W, s.H],
          milk: clip(1.6 - Math.abs(u - (u < 1.3 ? 0 : 3.4)) * 1.5),
        });
      // until they first agree the night is darker than it ever is again
      const dawn = woke < 4 && u < 0.3 ? 0.55 + 0.45 * ease((woke - first + 0.2) / 0.5) : 1;
      const none = [-1e5, -1e5, -1e5, -1e5];
      const values = {
        ...shared,
        ripple: ripple.map,
        words: [...(T.words[0] ?? none), ...(T.words[1] ?? none)],
        night: m.night.map((v) => v * dawn),
        air: m.air,
        green: GREEN,
        high: m.mid,
        low: m.low,
        time: t,
        hush: 0.86,
      };
      S.draw(s.W, s.H, values, heaven);
    },
    tap(state, x, y) {
      const away = (p) => Math.abs((stops.includes(p) ? stops.indexOf(p) : (p.from + p.to) / 2) - s.u),
        p = places.reduce((a, b) => (away(b) < away(a) ? b : a)),
        z = Math.min(e.z - 4, p.at(y, s.u)),
        [a, b] = e.under(x, y, z),
        wide = (15 * (e.z - z)) / e.F,
        fast = (e.z - z) * 0.42;
      noise('spark');
      if (clock.tap(s.t)) noise('learnt');
      if (!p.tap?.(a, b, z, x, y)) mine.add(a, b, z, s.t, wide);
      ripple.drop(0, x / s.W, y / s.H, 2.2, -0.5);
      // one ring at a time, or a quick hand would make the whole hill flicker
      if (s.t - rang < 1.05) return;
      rang = s.t;
      for (const q of places) if (seen(q)) q.host?.stir(a, b, fast);
      T.gusts.push({ x: a, y: b, z, t: 0, fast });
    },
    press(state, k) {
      const f = s.frames[k];
      stops[k]?.press?.(k) ?? plan.tap(s, f.x + f.w * 0.5, f.top - scrollY + f.y + f.h * 0.45);
    },
    change() {
      for (const p of places) p.change?.(s.app);
    },
  };
  plan.first = async (state) => {
    build(state);
    next.go(state.u);
    const done = () => {
      S.finish();
      if (!drawn) S.tend();
    };
    // the leaves first, then one place after the other. Those that are not in sight yet are painted while somebody reads
    const all = [
        [leaves.first, 0],
        [stops[0].paint, 0],
        [leaves.others, 0.4],
        [places[5].paint, 0.45],
        [tools.robots.paint, 1.3],
        ...stops.slice(1).map((p, i) => [p.paint, i + 1]),
        [places[6].paint, 3.2],
      ],
      jobs = all.map(([work, at]) => next.add(work, { at }).then(done));
    // behind the closed page there is time for the rest once the first picture stands
    const near = waits() ? 0.35 : 0.7;
    await next.hurry((job) => held || job.at <= Math.max(0, s.u + near));
    await Promise.all(held ? jobs : jobs.slice(0, 2));
    S.tend(true);
    // the card is still busy with all that. The page needn't stand still for it
    const busy = gl.fenceSync(gl.SYNC_GPU_COMMANDS_COMPLETE, 0);
    gl.flush();
    for (let i = 0; i < 120 && gl.clientWaitSync(busy, 0, 0) === gl.TIMEOUT_EXPIRED; i++)
      await new Promise((go) => setTimeout(go, 16));
    gl.deleteSync(busy);
  };
  // What isn't in sight yet. It is made in one go behind the closed page, and at leisure for whoever didn't want to wait
  async function rest() {
    await next.hurry(waits);
    while (waits() && (S.tend() || (todo.length && settled(99, 1))))
      await new Promise((go) => setTimeout(go));
    making = false;
    made();
  }
  await drive(gl, canvas, plan);
  if (!held && !s.calm && s.u < 0.3) stops[0].begin(first);
  rest().catch(made);
}
