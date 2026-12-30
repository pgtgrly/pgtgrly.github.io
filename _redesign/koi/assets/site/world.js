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
import { ROCKS } from './glsl.js';
import { fishes, KOI } from './fish.js';
import { swimmer } from './swim.js';
import { leaves } from './leaves.js';
import { petals } from './petals.js';
import { tracing } from './trace.js';
import words from './words.js';

export function world(kit, held) {
  const { gl } = kit,
    full = level.now === 'full',
    shop = workshop(kit, full),
    painted = tiles(kit, { fine: full }),
    bed = ground(kit, full),
    fish = fishes(kit, full),
    koi = swimmer(fish),
    thin = leaves(kit, full),
    loose = thin.crowd(full ? 2700 : 1400),
    flock = petals(loose, full),
    mem = tracing(kit, full),
    floats = boards(shop);
  const table = kit.texture(false, gl.LINEAR);
  gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA16F, WIDE, 2, 0, gl.RGBA, gl.FLOAT, null);
  let river,
    path,
    side, // what stands along the river
    people,
    acts;
  const now = { run: 0, gate: 0, turned: 0, mid: 0, wet: 0 },
    parts = new Float32Array(ROCKS * 4),
    rings = [];

  const queue = [];
  const work = (ms) => {
    const from = performance.now();
    while (queue.length && performance.now() - from < ms) if (queue[0].next().done) queue.shift();
  };
  const needed = [
    () => painted.make(),
    function* () {
      side = yield* places(shop, thin, full);
    },
    function* () {
      people = yield* crew(shop);
      acts = cast(shop, people);
    },
  ];

  // which z is in the middle of the window at u
  const zOf = (s, u) => {
    const i = min(s.frames.length - 1, Math.floor(u)),
      f = s.frames[i],
      next = s.frames[i + 1];
    return river.z(u === i || !next ? f.top : f.end + (u - i) * (next.top - f.end));
  };
  function layout(s) {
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
      [0, down(tall ? 6 : 5)],
      [0.1, down(tall ? 6 : 5)],
      [0.42, pose([0, 1.2, 0.8], 14, 0.72, 0, f(tall ? v * 1.0 : v * 0.8))],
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
      [3.8, down(tall ? 6 : 5)],
      [4, down(tall ? 6 : 5)],
    ]);
    mem.size(v + 1.5, high * 1.35);
    koi.long = min(2.3, max(1.9, v * 0.27));
    flock.area({ x0: -river.half - 0.5, x1: river.half + 0.5, near: high * 0.62, far: -high * 0.7 });
    const b = river.box(s.frames[0], s.frames[0].view),
      name = words.name.trim().split(/\s+/),
      rows = W > H * 0.9 ? [name.join(' ')] : name,
      w = min(b.x1 - b.x0, rows.length === 1 ? (b.z1 - b.z0) * 4.4 : 99) * 0.9,
      h = min((b.z1 - b.z0) / (rows.length + 0.8), rows.length === 1 ? w * 0.19 : w * 0.31),
      room = (b.z1 - b.z0 - h * rows.length) / (rows.length + 1);
    flock.size(rows, rows.map((_, i) => ({ x: -w / 2, y: b.z0 + room + i * (h + room), w, h })), h * 0.17); // prettier-ignore
    floats.size(river, s.frames);
    side?.size(river, s.frames, floats.edges, (u) => zOf(s, u));
    acts?.size(s, river, side, floats.edges);
  }

  function draw(s) {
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
    shop.start();
    floats.put(near, far);
    side.put(near, far, face);
    side.hang(near, far);
    acts.put(s, face, near, far);
    loose.start();
    flock.put(mid, 0.03 + 0.05 * clip(0.5 - u), now.name, 0.3);
    loose.send();
    koi.lay(mid);
    const look = koi.look(s.t),
      reach = max(river.half * 2, H / river.k),
      mids = clip((mid - top) / 40);
    shop.dim(l.sunDir, [eye.at[0], 0, mix(mid, mid - 8, mids)], reach * mix(1.3, 2.0, mids), () => {
      const v = { ...shop.rows, rows: eye.rows };
      fish.draw(v, KOI, { ...look, sun: 1 });
      thin.draw(v, [loose], { sun: true });
      thin.draw(v, [side.canopy], { sun: true, solid: true });
    });
    parts.fill(0);
    side.rocks(mid - 2, reach * 0.9)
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
      flow: [now.run, s.t, 1, 1],
      rocks: parts,
      bank: [river.first, 1 / river.long, 0, 0],
      dots: [gl.canvas.width, gl.canvas.height],
      shadow: shop.shadow,
      ...shop.rows,
    };
    kit.onto(null);
    gl.clearColor(0, 0, 0, 1);
    gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);
    shop.solid(values);
    thin.draw(values, [side.canopy], { solid: true });
    gl.disable(gl.BLEND);
    bed.draw(values, eye, s);
    fish.draw(values, KOI, look);
    thin.draw(values, [loose]);
  }

  // what follows from the place on the page alone
  function follow(s) {
    now.name = clip(1 - (s.u - 0.03) / 0.09);
    now.gate = ease((s.u - 0.14) / 0.24);
    now.turned = now.gate * 9;
  }
  return {
    async ready(s) {
      queue.push(...needed.map((job) => job()));
      await kit.ready();
      for (const all = queue.length; queue.length; await new Promise((go) => setTimeout(go))) {
        work(70);
        window.loading?.to(1 - queue.length / (all + 1));
      }
      layout(s);
    },
    idle: async () => {},
    begin() {},
    size(s) {
      layout(s);
    },
    level() {},
    jump(s) {
      const mid = river.z(s.y);
      follow(s);
      mem.clear();
      flock.jump(mid, now.name);
      koi.x = river.mood(mid)[2];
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
      const lane = river.mood(mid + koi.z + 1.2)[2];
      koi.step(dt, s.t, { x: lane + 0.12 * sin(s.t * 0.8), y: -0.34 + 0.12 * koi.work, z: -now.wet * 1.9 + 0.25 * sin(s.t * 0.43), speed: s.speed });
      const nose = mid + koi.z + koi.long * 0.42;
      mem.poke(koi.x + sin(koi.head) * 0.8, nose, 0.2, 0.004 + 0.02 * koi.work, 0.3 * koi.work * clip(koi.work - 0.3));
      // water against the raft
      for (const [x0, x1, , z1] of floats.edges) if (abs(z1 - mid) < 9 && dice() < dt * 14) mem.poke(mix(x0, x1, dice()), z1 + 0.1, 0.16, 0.012 * (dice() - 0.3), 0.16); // prettier-ignore
      mem.step(mid, dt, run * 0.8, still ? 1 : 0);
      flock.step(dt, s.t, { name: now.name, run: run * 0.8, koi: { x: koi.x, z: mid + koi.z, vx: koi.vx, vz: koi.vz, push: 0.3 + 0.7 * koi.work }, rings, mid, inShape: s.u < 0.2 ? null : river.shape }); // prettier-ignore
      acts.step(s, dt);
      now.mid = mid;
    },
    draw,
    tap() {},
    press() {},
    change() {},
  };
}
const dice = (() => {
  let v = 7;
  return () => (v = (Math.imul(1664525, v) + 1013904223) >>> 0) / 4294967296;
})();
void [hypot, cos];
