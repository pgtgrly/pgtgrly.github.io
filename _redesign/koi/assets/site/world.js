/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// The whole of it: one river, from the still pool to the one above the last fall. Each picture is put together here.
import { clip, ease, mix, max, min, hypot, sin, cos, abs, PI } from './paintbox.js';
import { level } from './stage/levels.js';
import { tiles } from './tiles.js';
import { workshop } from './shop.js';
import { ground } from './ground.js';
import { course, light, HIGH, LEVEL, WIDE } from './course.js';
import { seen, pose, way } from './view.js';
import { places } from './places.js';
import { boards } from './boards.js';
import { crew } from './crew.js';
import { cast } from './acts.js';
import { dragon } from './dragon.js';
import { games } from './games.js';
import { extras } from './extras.js';
import { sprays } from './spray.js';
import { apps } from './apps.js';
import { lettered } from './letters.js';
import { ROCKS } from './glsl.js';
import { fishes, KOI, SHOAL } from './fish.js';
import { swimmer } from './swim.js';
import { leaves, PETAL } from './leaves.js';
import { petals } from './petals.js';
import { tracing } from './trace.js';
import { film } from './film.js';
import words from './words.js';

const SWIM = [0.55, 0, 0.8, 1]; // how those of the shoal hold their fins

export function world(kit, held) {
  const { gl } = kit,
    full = level.now === 'full',
    reel = full ? film(kit) : null,
    shop = ((kit.hdr = !!reel), workshop(kit, full)),
    painted = tiles(kit, { fine: full }),
    bed = ground(kit, full),
    fish = fishes(kit, full),
    koi = swimmer(fish),
    thin = leaves(kit, full),
    loose = thin.crowd(full ? 2700 : 1400),
    flock = petals(loose, full),
    drops = thin.crowd(full ? 420 : 200),
    close = thin.crowd(60),
    spray = sprays(drops, full ? 420 : 200),
    mem = tracing(kit, full),
    floats = boards(shop);
  const table = kit.texture(false, gl.LINEAR);
  gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA16F, WIDE, 2, 0, gl.RGBA, gl.FLOAT, null);
  let river,
    path,
    side, // what stands along the river
    people,
    acts,
    big,
    toys,
    more,
    eyes = null; // the last camera
  const now = { run: 0, gate: 0, turned: 0, mid: 0, wet: 0, open: 6, fed: 0, gap: 0, room: null },
    parts = new Float32Array(ROCKS * 4),
    rings = [],
    food = []; // petals that were thrown to it: [x, z, seconds]

  const pause = () => new Promise((go) => setTimeout(go));
  // asks the card whether it has done what it was given
  const sent = () => {
    const fence = gl.fenceSync(gl.SYNC_GPU_COMMANDS_COMPLETE, 0),
      from = performance.now();
    gl.flush();
    return () => {
      const done = gl.clientWaitSync(fence, 0, 0) !== gl.TIMEOUT_EXPIRED || performance.now() - from > 4000;
      if (done) gl.deleteSync(fence);
      return done;
    };
  };
  const queue = [];
  const work = (ms) => {
    const from = performance.now();
    while (queue.length && performance.now() - from < ms) if (queue[0].next().done) queue.shift();
  };
  const needed = [
    function* () {
      side = yield* places(shop, thin, full);
    },
    function* () {
      people = yield* crew(shop);
      acts = cast(shop, people);
    },
    function* () {
      big = yield* dragon(shop, fish, full);
    },
    function* () {
      more = yield* extras(shop, fish, full);
    },
    function* () {
      toys = yield* games(shop, full);
    },
  ];

  // which z is in the middle of the window at u
  const zOf = (s, u) => {
    const i = min(s.frames.length - 1, Math.floor(u)),
      f = s.frames[i],
      next = s.frames[i + 1];
    return river.z(u === i || !next ? f.top : f.end + (u - i) * (next.top - f.end));
  };
  // everything that follows from the size of the window, with breaks
  function* laying(s) {
    river = course(s);
    gl.activeTexture(gl.TEXTURE0);
    gl.bindTexture(gl.TEXTURE_2D, table);
    gl.texSubImage2D(gl.TEXTURE_2D, 0, 0, 0, WIDE, 2, gl.RGBA, gl.FLOAT, river.table);
    const { W, H } = s,
      all = { x: 0, y: 0, w: W, h: H },
      v = river.half * 2,
      high = H / river.k,
      f = (wide) => ({ box: all, W, H, wide });
    // Straight down, and exactly as large as the page. The eye itself stands further down the page and only looks at this
    // part, as with the bellows of an old camera: so what stands up is seen from its front, and what lies there keeps its size
    const down = (by) => {
      const q = pose([0, LEVEL, 0], HIGH, PI / 2, 0, f(v));
      q[2] += by;
      q[7] = -by / HIGH / ((q[5] * H) / W);
      return q;
    };
    const tall = W < H;
    path = way([
      [0, down(6)],
      [0.1, down(6)],
      [0.42, pose([0, tall ? 1.2 : 0.4, tall ? 0.8 : 1.6], 14, tall ? 0.72 : 0.62, 0, f(v))],
      [0.6, pose([0, 0, 0], 15, 0.95, 0, f(v))],
      [0.8, down(8)],
      [1.2, down(8)],
      [1.42, pose([0, 1.0, 0], 13, 0.62, 0, f(tall ? v * 0.95 : v * 0.75))],
      [1.56, pose([0, 0.4, 0], 13, 0.75, 0, f(tall ? v * 0.92 : v * 0.75))],
      [1.8, down(8)],
      [2.2, down(8)],
      [2.45, pose([0, 0, 0], 14, 0.6, 0, f(tall ? v * 1.05 : v * 0.8))],
      [2.8, down(8)],
      [3.22, down(8)],
      [3.42, pose([0, 0, 0], 13, 1.0, 0, f(v * 0.95))],
      [3.62, down(3)],
      [3.8, down(6)],
      [4, down(6)],
    ]);
    mem.size(v + 1.5, high * 1.35);
    koi.long = min(2.3, max(1.9, v * 0.27));
    flock.area({ x0: -river.half - 0.5, x1: river.half + 0.5, near: high * 0.62, far: -high * 0.7 });
    // the name, once in petals and once as a dragon
    const name = words.name.trim().split(/\s+/),
      rows = W > H * 0.9 ? [name.join(' ')] : name;
    const fit = (b, from = 0, to = 0) => {
      const free = b.z1 - b.z0 - from - to,
        w = min(b.x1 - b.x0, rows.length === 1 ? free * 4.4 : 99) * 0.9,
        h = min(free / (rows.length + 0.5), rows.length === 1 ? w * 0.19 : w * 0.31),
        room = (free - h * rows.length) / (rows.length + 1);
      return rows.map((_, i) => ({ x: -w / 2, y: b.z0 + from + room + i * (h + room), w, h }));
    };
    const start = fit(river.box(s.frames[0], s.frames[0].view)),
      end = fit(river.box(s.frames.at(-1), s.frames.at(-1).view), W > H ? max(0.6, 58 / river.k) : 0.6, 1.5); // clear of the menu
    // where the koi comes up: between the two words
    now.gap = rows.length === 1 ? start[0].w * 0.088 : 0;
    flock.size(rows, start, start[0].h * 0.17);
    // words that lie on the water itself have no petals among them
    flock.quiet = [s.frames[0], s.frames.at(-1)].flatMap((f) =>
      [f.words, f.links].filter(Boolean).map((q) => river.box(f, q)),
    );
    yield;
    big?.size(lettered(rows, end), river.z(s.frames.at(-1).top), end[0].h, HIGH);
    yield* floats.size(river, s.frames);
    yield;
    side?.size(river, s.frames, floats.edges, (u) => zOf(s, u));
    yield;
    acts?.size(s, river, side, floats.edges);
    const slab = river.box(s.frames[2], s.frames[2].board),
      raft = river.box(s.frames[1], s.frames[1].board),
      play = river.box(s.frames[1], s.frames[1].view),
      wide = W > H,
      m = river.z(s.frames[1].top);
    if (more) more.edges = floats.edges;
    more?.size(river, (u) => zOf(s, u), slab, wide);
    now.room = wide ? { x0: raft.x1 + 3.0, x1: river.half - 2.4, z0: m - high * 0.36, z1: m + high * 0.36 } : { x0: -river.half + 1.5, x1: river.half - 0.9, z0: play.z0 + 1.5, z1: play.z1 - 0.7 }; // prettier-ignore
    toys?.room(now.room);
  }

  const layout = (s) => {
    for (const steps = laying(s); !steps.next().done;);
  };

  function* drawing(s) {
    const { W, H, u } = s,
      mid = river.z(s.y),
      q = path.at(u),
      l = light(u);
    q[2] += mid;
    const eye = seen(q, W, H),
      // how much of the river can be seen: from which z to which
      top = eye.floor(W / 2, 0, 0)?.[1] ?? -1e9,
      far = max(top, mid - 60) - 2,
      near = (eye.floor(W / 2, H, 0)?.[1] ?? mid + 12) + 1,
      face = { u, t: s.t, gate: now.gate, turned: now.turned, mid };
    eyes = eye;
    shop.start();
    floats.put(near, far);
    side.put(near, far, face);
    side.hang(near, far);
    acts.put(s, face, near, far);
    more.lit = [];
    more.put(u, s.t, mid, near, far);
    if (u > 0.62 && u < 1.34) toys.put();
    loose.start();
    flock.put(mid, 0.03 + 0.05 * clip(0.5 - u), now.name, 0.3);
    for (const [x, z] of food) loose.put(PETAL, x, 0.03, z, 0.13, [x * 9, 0, 0.2], 0.2, 0.5);
    loose.send();
    // what it has eaten its way through still sticks to it, also when it has long become something else
    for (let i = 0; i < min(5, now.fed); i++) {
      const lies = big.shown === 'lies',
        j = lies ? 38 + i * 21 : 9 + i * 2,
        [x, y, z, r] = lies ? big.back(j) : koi.joints.subarray(j * 4, j * 4 + 4),
        side = (i % 2 ? 1 : -1) * (lies ? 0.4 * r : 0.075);
      if (lies || (big.shown === 'none' && !big.koi)) loose.put(PETAL, x + side, y + (lies ? r * 0.95 : 0.17), z, lies ? r * 0.6 : 0.09, [i * 2.1, 0.2 * i, 0.3], 0.15 * i, 0.4); // prettier-ignore
    }
    spray.put();
    close.start();
    more.glass(close, eye, u, s.t, W, H);
    close.send();
    const others = more.shoal(u, s.t, mid, { x: koi.x, z: mid + koi.z }, near, far);
    big.eye = eye.at;
    big.put(s, eye, mid, s.t, [koi.x, koi.y, mid + koi.z, koi.long]);
    if (big.koi) {
      big.lay(koi);
      fish.spine(KOI, koi.joints, koi.N);
    } else koi.lay(mid);
    const look = koi.look(s.t),
      small = big.shown === 'none', // it is still the koi
      reach = max(river.half * 2, H / river.k),
      mids = clip((mid - top) / 40),
      night = clip(1 - u * 5) + clip((u - 3.52) * 12);
    shop.dim(l.sunDir, [eye.at[0], 0, mix(mid, mid - 8, mids)], reach * mix(1.3, 2.0, mids), () => {
      const v = { ...shop.rows, rows: eye.rows, shadow: shop.shadow };
      if (small) fish.draw(v, KOI, { ...look, sun: 1 });
      if (others) fish.draw(v, SHOAL, { sun: 1, t: s.t, fin: SWIM });
      big.draw(v, 1);
      thin.draw(v, [loose], { sun: true });
      thin.draw(v, [side.canopy], { sun: true, solid: true });
    });
    yield;
    parts.fill(0);
    side
      .rocks(mid - 2, reach * 0.9)
      .slice(0, full ? ROCKS : 4)
      .forEach((r, i) => parts.set([r[0], r[1], r[2], 0.35 + 0.65 * river.mood(r[1])[0]], i * 4));
    const values = {
      ...painted,
      ...l,
      course: table,
      ...mem.values(),
      rows: eye.rows,
      eye: eye.at,
      river: [now.wet * 0.5, 0.12 * now.wet, l.net, l.leaves],
      // between night and day the light would lie on every ripple at once
      flow: [now.run, s.t, 1, (1 - 0.96 * night) * (1 - 0.8 * clip(1 - abs(u - 0.2) * 5)) * (1 - 0.7 * clip(1 - abs(u - 3.54) * 9))], // prettier-ignore
      rocks: parts,
      bank: [river.first, 1 / river.long, 0, 0],
      moon: 6 * night,
      dots: [gl.canvas.width, gl.canvas.height],
      shadow: shop.shadow,
      ...shop.rows,
    };
    // the last words are on the water itself. When the big one goes by it must not take them along
    const f = s.frames.at(-1);
    values.grade = [
      l.grade[0],
      l.grade[1],
      u > 3.5 && f.words ? 1 - (f.top + f.words.y - s.y - 12) / H + 0.06 * big.over : -1,
      l.grade[3],
    ];
    if (reel) reel.start();
    else kit.onto(null);
    gl.clearColor(...sky(l, reel), 1);
    gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);
    shop.solid(values);
    yield;
    thin.draw(values, [side.canopy], { solid: true });
    yield;
    gl.disable(gl.BLEND);
    bed.draw(values, eye, s);
    yield;
    if (others) fish.draw(values, SHOAL, { t: s.t, fin: SWIM });
    if (small) fish.draw(values, KOI, look);
    big.draw(values);
    yield;
    thin.draw(values, [loose, drops, close]);
    reel?.show(values, mix(0.05, 0.09, clip((u - 2.6) * 2)));
  }
  const draw = (s) => {
    for (const steps = drawing(s); !steps.next().done;);
  };

  // something falls in: a ring, foam, drops, and the petals make room
  function wave(x, z, hard) {
    mem.poke(x, z, 0.24, -0.07 * hard, 0.35 * hard);
    spray.splash(x, z, 0.55 + 0.35 * hard, Math.round((full ? 16 : 8) * min(1.6, hard)));
    rings.push({ x, z, r: 0.1, push: 7 * hard });
    if (rings.length > 5) rings.shift();
  }
  function feed(x, z) {
    wave(x, z, 0.8);
    food.push([x, z, 0]);
    if (food.length > 5) food.shift();
    said('plop');
  }
  // for the ear. The same thing isn't said twice in a breath
  const heard = {};
  function said(what) {
    const t = performance.now();
    if (held || t - (heard[what] ?? -1e9) < 130) return;
    heard[what] = t;
    document.dispatchEvent(new CustomEvent('noise', { detail: what }));
  }

  // what follows from the place on the page alone
  function follow(s) {
    now.name = clip(1 - (s.u - 0.03) / 0.09);
    now.gate = ease((s.u - 0.14) / 0.24);
    now.turned = now.gate * 9;
  }
  return {
    async ready(s) {
      const began = performance.now();
      queue.push(...needed.map((job) => job()));
      await kit.ready();
      // The card paints its tiles while the script builds. It never gets more to do than one strip at a time, or the page
      // would have to wait for it
      const strips = painted.make(),
        all = queue.length;
      for (let left = true, busy = null; left || queue.length; await pause()) {
        if (left && (!busy || busy())) {
          left = !strips.next().done;
          busy = sent();
        }
        work(50);
        window.loading?.to(0.9 * (1 - queue.length / (all + 1)));
      }
      // everything that follows from the size of the window, and then each program once, behind the loader
      for (const steps = laying(s); !steps.next().done; await pause());
      toys.change(s.app);
      toys.settle();
      // where each kind of thing is drawn for the first time, so that the card has seen it before anybody scrolls.
      // A slow device opens without that
      const { u, y } = s;
      for (const at of [0.42, 2.5, 3.6, u]) {
        if (at !== u && performance.now() - began > 9000) continue;
        const i = min(s.frames.length - 1, Math.floor(at)),
          f = s.frames[i],
          next = s.frames[i + 1];
        [s.u, s.y] = at === u ? [u, y] : [at, f.end + (at - i) * (next.top - f.end)];
        this.jump(s);
        for (const steps = drawing(s); !steps.next().done;) {
          const done = sent();
          while (!done()) await pause();
        }
      }
    },
    idle: async () => {},
    // It comes up from the deep, right through the middle of the name
    begin(s) {
      if (s.u > 0.1) return;
      now.open = 0;
      koi.x = now.gap;
      koi.y = -3.4;
      koi.z = -0.8;
    },
    size(s, first) {
      // the first time `ready` does it, bit by bit
      if (!first) layout(s);
    },
    level() {},
    jump(s) {
      const mid = river.z(s.y);
      follow(s);
      big.set(s.u);
      mem.clear();
      flock.jump(mid, now.name);
      koi.x = s.u < 0.1 ? now.gap : river.mood(mid)[2];
      now.open = 2.2; // it has just been up
      koi.z = 0;
      now.mid = mid;
      now.wet = 0;
    },
    step(s, dt) {
      const mid = river.z(s.y),
        still = s.u < 0.1 || s.u > 3.75,
        fast = abs(s.speed);
      follow(s);
      now.wet += (clip(fast * 0.55) - now.wet) * min(1, dt * (fast > now.wet ? 5 : 1.4));
      const run = still ? 0.05 : 1.1 + 3.4 * now.wet;
      now.run += dt * run;
      // it slips back when the river gets too fast for it, and wins it all back
      const lane = river.mood(mid + koi.z + 1.2)[2],
        bite = food[0];
      const want = bite && fast < 1.2 ? { x: bite[0], z: bite[1] - mid - 0.25, y: -0.1, quick: 1.9 } : { x: lane + 0.12 * sin(s.t * 0.8), z: -now.wet * 1.9 + 0.25 * sin(s.t * 0.43), y: s.u > 3.38 && s.u < 3.52 ? 0.1 : -0.34 + 0.12 * koi.work }; // prettier-ignore
      // on the still pool it comes up for a petal now and then, and its nose makes a ring
      if (s.u < 0.1 && !bite) {
        now.open += dt;
        const p = now.open < 6 ? now.open : (now.open - 6) % 7.5;
        if (now.open > 6 && p < dt)
          [now.nx, now.nz] = [(dice() - 0.5) * river.half * 1.1, (dice() - 0.5) * 3];
        const [x, z] = now.open < 6 ? [now.gap, 0] : [now.nx ?? 0, now.nz ?? 0];
        Object.assign(want, {
          x: x + 0.12 * sin(s.t * 0.8),
          z: z + 0.2 * sin(s.t * 0.43),
          y: p < 1.5 ? 0.02 : -0.42,
        });
        koi.pitch = 0.55 * sin(PI * clip(p / 1.7));
        if (p >= 1.05 && p - dt < 1.05) {
          wave(koi.x + 0.75 * sin(koi.head), mid + koi.z + 0.8, now.open < 6 ? 1.7 : 0.8);
          said('plop');
        }
      } else koi.pitch *= 1 - min(1, dt * 5);
      koi.step(dt, s.t, { ...want, speed: s.speed });
      for (const f of food) ((f[2] += dt), (f[1] -= run * 0.25 * dt));
      if (
        bite &&
        (hypot(bite[0] - koi.x - 0.8 * sin(koi.head), bite[1] - mid - koi.z - 0.8) < 0.34 || bite[2] > 6)
      ) {
        food.shift();
        if (bite[2] <= 6) {
          now.fed++;
          mem.poke(bite[0], bite[1], 0.3, -0.05, 0.2);
          spray.splash(bite[0], bite[1], 0.5, full ? 10 : 5);
          said('gulp');
        }
      }
      for (const r of rings) ((r.r += dt * 2.6), (r.push *= 1 - dt * 1.1));
      while (rings.length && rings[0].push < 0.35) rings.shift();
      const nose = mid + koi.z + koi.long * 0.42;
      mem.poke(
        koi.x + sin(koi.head) * 0.8,
        nose,
        0.2,
        0.004 + 0.02 * koi.work,
        0.3 * koi.work * clip(koi.work - 0.3),
      );
      // water against the raft
      for (const [x0, x1, , z1] of floats.edges) if (abs(z1 - mid) < 9 && dice() < dt * 14) mem.poke(mix(x0, x1, dice()), z1 + 0.1, 0.16, 0.012 * (dice() - 0.3), 0.16); // prettier-ignore
      mem.step(mid, dt, run * 0.8, still ? 1 : 0);
      flock.step(dt, s.t, { name: now.name, run: run * 0.8, koi: { x: koi.x, z: mid + koi.z, vx: koi.vx, vz: koi.vz, push: 0.3 + 0.7 * koi.work }, rings, mid, inShape: s.u < 0.2 ? null : river.shape }); // prettier-ignore
      acts.step(s, dt);
      if (s.u > 0.62 && s.u < 1.34) {
        toys.step(dt, clip((s.u - 0.75) / 0.5), s.speed);
        for (const e of toys.said) {
          const hard = { land: 0.5, pop: 1.3, gate: 0.4, fling: 1, bounce: 0.35, shatter: 0.8 }[e.what] ?? 0;
          if (hard) wave(e.x, e.z, hard * (e.power > 1 && e.what === 'pop' ? 1.5 : 1));
          if (e.what === 'pop' || e.what === 'fling') acts.mind.joy = 1;
          said(e.what, e.power);
        }
      }
      more.step(dt, s.u);
      for (const e of more.said) {
        const { x, z, k } = more.pipe;
        if (e.what === 'pour') {
          mem.poke(x + 1.3 * k, z, 0.3, 0.02, 0.35);
          if (dice() < 0.6) spray.splash(x + 1.3 * k, z, 0.55, 2);
        } else said(e.what);
      }
      for (const q of more.sent)
        if (q.z === null) [q.x, q.z] = [river.half * (dice() - 0.2) * 0.5, mid + (river.H / river.k) * 0.1];
      // white water throws up mist
      const wild = river.mood(mid)[0];
      if (wild > 0.3 && dice() < dt * 60 * wild) {
        const z = mid + (dice() - 0.6) * 12,
          [c, w] = river.shape(z);
        spray.mist(c + (dice() - 0.5) * w * 1.6, z, 0.6, 0.6 + wild, 0.05 + 0.08 * wild);
      }
      spray.step(dt);
      if (big.koi && !now.leapt) {
        now.leapt = true;
        wave(koi.x, mid + koi.z + 0.6, 2.2);
        said('leap');
      } else if (big.time <= 0) now.leapt = false;
      if (big.arrived !== now.lies && (now.lies = big.arrived)) said('dragon');
      big.eat(dt);
      if (!s.held) big.step(dt, s.u, fast);
      else if (big.passing) big.b += dt * 4;
      now.mid = mid;
    },
    draw,
    // the water answers wherever it is touched, and something in it comes to see
    tap(s, x, y) {
      const p = eyes?.floor(x, y, 0);
      if (!p) return;
      const { x0, x1, z0, z1 } = now.room;
      if (s.i === 1 && s.p < 0.1 && p[0] > x0 - 0.5 && p[0] < x1 + 0.5 && p[1] > z0 - 1 && p[1] < z1 + 0.6)
        toys.tap(p[0], p[1]);
      if (s.u > 1.7 && s.u < 2.3 && hypot(p[0] - more.pipe.x, p[1] - more.pipe.z + 0.6) < 2) more.tip();
      if (s.u > 3.9 && big.arrived) big.comes(...p);
      feed(...p);
    },
    press(s, k) {
      const mid = river.z(s.y);
      if (k === 1)
        toys.tap(mix(now.room.x0, now.room.x1, 0.3 + 0.4 * dice()), mix(now.room.z0, now.room.z1, 0.4));
      else if (k === 2) more.tip();
      else if (k === 3) {
        more.let();
        said('light');
      } else if (k === 4 && big.arrived) {
        const [x, z] = [big.head[3] - 1.5 - dice(), big.head[11] + 0.5 * dice()];
        big.comes(x, z);
        wave(x, z, 0.9);
        said('plop');
      } else feed(koi.x + (dice() - 0.5) * 3, mid + koi.z + 0.4 + 1.6 * dice());
      if (k === 1 || k === 3) acts.mind.joy = 1;
    },
    change(s) {
      toys.change(s.app);
    },
  };
}
// the sky at the end of the river, as light or, at the light level, as the shaders would have finished it
function sky({ horizon, zenith, grade }, linear) {
  const c = horizon.map((h, i) => mix(h, zenith[i], 0.25) * 0.9);
  if (linear) return c;
  const done = c.map(
      (x) => ((x *= grade[0]), clip((x * (2.51 * x + 0.03)) / (x * (2.43 * x + 0.59) + 0.14)) ** 0.4545),
    ),
    grey = done[0] * 0.3 + done[1] * 0.6 + done[2] * 0.1;
  return done.map((x) => clip(mix(grey, x, grade[3])));
}
const dice = (() => {
  let v = 7;
  return () => (v = (Math.imul(1664525, v) + 1013904223) >>> 0) / 4294967296;
})();
void [cos, apps];
