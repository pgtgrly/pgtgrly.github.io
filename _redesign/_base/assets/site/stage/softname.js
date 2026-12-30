/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// The name as matter: ten letters or some hundred pieces, with joints that hold, break and mend. It hands out numbers and
// draws nothing, so three.js, a canvas or card.js can draw them. Any unit does, with y up or down as `down` says.
//
//   const s = softname({ most: 300 });
//   const p = s.piece({ x, y, w, h, across: 3, down: 4, firm: 0.4, give: 0.3 });   a soft thing: a letter, a tile
//   const q = s.shard([[x, y], …], { firm: 1 });       a stiff one with corners of its own: half a plate, a bone
//   const r = s.rope([[x, y], …], { every: 12 });      a string through all of these places
//   const c = s.cloth({ x, y, w, h, across: 12, down: 8 });   x, y is always the middle
//   const j = s.join(a, b, { firm, tears, slack });    two points by number: p.at(0, 1), q.points[2], r.points.at(-1)
//   s.step(dt, { down: 900, drag: 0.6, floor: 640 });
//
// Points: s.x, s.y, s.z, and how they move: s.vx, s.vy, s.vz. s.heavy[i] = Infinity holds one still, so that it can be led.
// A piece knows its middle (p.x, p.y), its turn (p.turn) and p.points, row by row. What it wants to be can be changed at any
// time: p.wide and p.tall squeeze it, p.firm is how hard it wants its shape back and p.give how far it may stretch and
// shear. p.goal = { x, y, turn, pull } draws it to a place on a spring, null lets go of it.
//
// A joint keeps two points `long` apart. A `slack` one only pulls, as a cord does. One that is stretched past `tears` (1.4: by
// two fifths) breaks and is reported. s.mend(j) pulls it together again, slowly, until it holds.
//
//   s.push(x, y, reach, dx, dy, dz)    a gust, a blow, a finger: everything near takes on that speed
//   s.cut(x, y, reach)                 breaks what joins there
//   s.told                             since the last step: { what: 'break' | 'mend' | 'land', x, y, power, joint, point }
//   s.resting, s.count()               nothing has moved for a while, so nothing needs to be drawn; how many points there are
//
// Cost: 0.02 ms a step for ten letters of 12 points, 0.3 ms for 300 points with 1,100 joints, measured in Node on the machine
// that builds the site. The test: node --test _redesign/_tools/softname.test.mjs
const STEP = 1 / 60, // seconds. A picture that comes late gets more of these, never a longer one
  MOST_STEPS = 6,
  QUIET = 0.35, // units a second, for each unit that a piece is large: slower than this is at rest
  ASLEEP = 0.5, // seconds of it
  HEAL = 1.6, // how quickly a mending joint gets its strength back
  HASTE = 0.1; // of the way, in each step, that such a joint is wound in

const hypot = Math.hypot,
  clamp = (v, a = 0, b = 1) => (v < a ? a : v > b ? b : v);

export function softname({ most = 300, rounds = 5 } = {}) {
  const list = () => new Float32Array(most);
  const [x, y, z, vx, vy, vz, ox, oy, oz] = Array.from({ length: 9 }, list),
    heavy = list().fill(1);
  const pieces = [],
    joints = [];
  let n = 0,
    left = 0,
    still = 0,
    size = 1e-3, // of the largest thing, for telling rest from movement
    told = [];
  const ease = (i) => (heavy[i] === Infinity ? 0 : 1 / heavy[i]);

  function point(a, b, c = 0, weight = 1) {
    if (n >= most) throw new Error('no room for another point');
    [x[n], y[n], z[n], heavy[n]] = [a, b, c, weight];
    return n++;
  }
  function join(a, b, { long, firm = 1, tears = Infinity, slack = false } = {}) {
    long ??= hypot(x[a] - x[b], y[a] - y[b], z[a] - z[b]);
    const j = { a, b, long, firm, tears, slack, whole: true, hold: 1 };
    size = Math.max(size, long);
    joints.push(j);
    return j;
  }

  /* ---- three ways to use it ---- */
  // points that remember the shape they had. `turn` in radians
  function shard(places, { firm = 1, give = 0, weight = 1, x: mx, y: my, turn = 0, across = 0 } = {}) {
    const many = places.length;
    const cx = places.reduce((s, p) => s + p[0], 0) / many,
      cy = places.reduce((s, p) => s + p[1], 0) / many;
    const rest = new Float32Array(many * 2);
    places.forEach((p, i) => {
      rest[i * 2] = p[0] - cx;
      rest[i * 2 + 1] = p[1] - cy;
    });
    const p = {
      points: places.map(() => point(0, 0, 0, weight)),
      rest,
      firm,
      give,
      wide: 1,
      tall: 1,
      goal: null,
      across,
      at: (i, k) => p.points[k * across + i],
      // there at once, at rest, without a swing
      place(a, b, turn = 0) {
        const [cos, sin] = [Math.cos(turn), Math.sin(turn)];
        p.points.forEach((q, i) => {
          const [u, v] = [rest[i * 2] * p.wide, rest[i * 2 + 1] * p.tall];
          x[q] = a + u * cos - v * sin;
          y[q] = b + u * sin + v * cos;
          z[q] = vx[q] = vy[q] = vz[q] = 0;
        });
        still = 0;
        return Object.assign(p, { x: a, y: b, turn });
      },
    };
    size = Math.max(size, ...rest);
    pieces.push(p);
    return p.place(mx ?? cx, my ?? cy, turn);
  }
  const lattice = (mx, my, w, h, across, down) =>
    Array.from({ length: across * down }, (_, i) => [
      mx + ((i % across) / (across - 1) - 0.5) * w,
      my + (Math.floor(i / across) / (down - 1) - 0.5) * h,
    ]);
  const piece = ({ x: mx = 0, y: my = 0, w, h, across = 3, down = 4, firm = 0.4, give = 0.3, ...how }) =>
    shard(lattice(mx, my, w, h, across, down), { firm, give, across, ...how });
  function rope(places, { every, firm = 1, tears, slack = true, weight = 1 } = {}) {
    const lengths = places.slice(1).map((p, i) => hypot(p[0] - places[i][0], p[1] - places[i][1])),
      all = lengths.reduce((a, b) => a + b, 0),
      parts = Math.max(1, Math.round(all / (every ?? all / 24)));
    const points = [];
    for (let k = 0, i = 0, before = 0; k <= parts; k++) {
      const d = (all * k) / parts;
      while (i < lengths.length - 1 && d > before + lengths[i]) before += lengths[i++];
      const t = clamp((d - before) / (lengths[i] || 1)),
        [a, b] = [places[i], places[i + 1] ?? places[i]];
      points.push(point(a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, 0, weight));
    }
    const long = all / parts;
    return {
      points,
      long,
      joints: points.slice(1).map((p, i) => join(points[i], p, { long, firm, tears, slack })),
    };
  }
  // hangs from nothing: set s.heavy of a corner or of the top row to Infinity. `shear` keeps its squares square
  function cloth({ x: mx = 0, y: my = 0, w, h, across = 12, down = 8, firm = 1, shear = 0.25, tears }) {
    const points = lattice(mx, my, w, h, across, down).map((p) => point(p[0], p[1])),
      mine = [],
      at = (i, k) => points[k * across + i];
    for (let k = 0; k < down; k++)
      for (let i = 0; i < across; i++) {
        if (i) mine.push(join(at(i - 1, k), at(i, k), { firm, tears }));
        if (k) mine.push(join(at(i, k - 1), at(i, k), { firm, tears }));
        if (i && k && shear) {
          mine.push(join(at(i - 1, k - 1), at(i, k), { firm: shear, tears }));
          mine.push(join(at(i, k - 1), at(i - 1, k), { firm: shear, tears }));
        }
      }
    return { points, joints: mine, across, down, at };
  }

  /* ---- time ---- */
  const tell = (what, i, power, more) => told.push({ what, x: x[i], y: y[i], power, ...more });
  function snap(j, power) {
    Object.assign(j, { whole: false, mends: false, hold: 0 });
    tell('break', j.a, power, { joint: j });
  }
  function tighten(j) {
    const { a, b, long } = j,
      [dx, dy, dz] = [x[b] - x[a], y[b] - y[a], z[b] - z[a]],
      now = hypot(dx, dy, dz) || 1e-6,
      sum = ease(a) + ease(b);
    let want = long;
    if (!j.whole && !j.mends) return;
    j.hold = Math.min(1, j.hold + (HEAL * STEP) / rounds);
    if (!j.whole) {
      // it winds the two in, a little in each step, so they don't fly past each other
      want = Math.max(long, hypot(ox[a] - ox[b], oy[a] - oy[b], oz[a] - oz[b]) * (1 - HASTE * j.hold));
      if (now < long * 1.05 && j.hold > 0.3) {
        Object.assign(j, { whole: true, mends: false, hold: 0 });
        tell('mend', a, 1, { joint: j });
      }
    } else if (j.hold === 1 && now > long * j.tears) return snap(j, now / long);
    if (!sum || (j.slack && now <= want)) return;
    const k = ((now - want) / now / sum) * j.firm,
      [p, q] = [ease(a) * k, ease(b) * k];
    x[a] += dx * p;
    y[a] += dy * p;
    z[a] += dz * p;
    x[b] -= dx * q;
    y[b] -= dy * q;
    z[b] -= dz * q;
  }
  // where a piece is, how it is turned, and its points a step nearer to its own shape
  function gather(p) {
    const { points, rest } = p;
    let [cx, cy, cz, weight] = [0, 0, 0, 0];
    for (const i of points) {
      const w = heavy[i] === Infinity ? 1e4 : heavy[i];
      cx += x[i] * w;
      cy += y[i] * w;
      cz += z[i] * w;
      weight += w;
    }
    [cx, cy, cz] = [cx / weight, cy / weight, cz / weight];
    let [a, b, c, d, u, v] = [0, 0, 0, 0, 1e-6, 1e-6];
    points.forEach((i, k) => {
      const [rx, ry] = [rest[k * 2] * p.wide, rest[k * 2 + 1] * p.tall],
        [px, py] = [x[i] - cx, y[i] - cy];
      a += px * rx;
      b += px * ry;
      c += py * rx;
      d += py * ry;
      u += rx * rx;
      v += ry * ry;
    });
    Object.assign(p, { x: cx, y: cy, turn: Math.atan2(c - b, a + d) });
    if (!p.firm) return;
    const [cos, sin] = [Math.cos(p.turn), Math.sin(p.turn)],
      g = p.give;
    // partly the stiff shape, partly the one it has been pulled into
    const [m, q, r, s] = [
      cos * (1 - g) + (a / u) * g,
      -sin * (1 - g) + (b / v) * g,
      sin * (1 - g) + (c / u) * g,
      cos * (1 - g) + (d / v) * g,
    ];
    points.forEach((i, k) => {
      if (heavy[i] === Infinity) return;
      const [rx, ry] = [rest[k * 2] * p.wide, rest[k * 2 + 1] * p.tall];
      x[i] += (cx + m * rx + q * ry - x[i]) * p.firm;
      y[i] += (cy + r * rx + s * ry - y[i]) * p.firm;
      z[i] += (cz - z[i]) * p.firm;
    });
  }
  function lead({ goal, points, x: cx, y: cy, turn }, k) {
    const { pull = 120, calm = 1.4 * Math.sqrt(pull) } = goal,
      off = goal.turn === undefined ? 0 : Math.atan2(Math.sin(goal.turn - turn), Math.cos(goal.turn - turn));
    let [mx, my, spin, far] = [0, 0, 0, 1e-6];
    for (const i of points) {
      mx += vx[i] / points.length;
      my += vy[i] / points.length;
      spin += (x[i] - cx) * vy[i] - (y[i] - cy) * vx[i];
      far += (x[i] - cx) ** 2 + (y[i] - cy) ** 2;
    }
    const [ax, ay] = [(goal.x - cx) * pull - mx * calm, (goal.y - cy) * pull - my * calm],
      round = goal.turn === undefined ? 0 : off * pull - (spin / far) * calm;
    for (const i of points) {
      if (heavy[i] === Infinity) continue;
      vx[i] += (ax - (y[i] - cy) * round) * k;
      vy[i] += (ay + (x[i] - cx) * round) * k;
    }
  }
  function once({ down, drag, floor, grip, bounce }) {
    const slow = Math.exp(-drag * STEP);
    for (const p of pieces) if (p.goal) lead(p, STEP);
    for (let i = 0; i < n; i++) {
      [ox[i], oy[i], oz[i]] = [x[i], y[i], z[i]];
      if (heavy[i] === Infinity) continue;
      vy[i] += down * STEP;
      x[i] += (vx[i] *= slow) * STEP;
      y[i] += (vy[i] *= slow) * STEP;
      z[i] += (vz[i] *= slow) * STEP;
    }
    for (let r = 0; r < rounds; r++) for (const j of joints) tighten(j);
    for (const p of pieces) gather(p);
    let quick = 0;
    for (let i = 0; i < n; i++) {
      if (heavy[i] === Infinity) continue;
      const hit = floor !== undefined && (down >= 0 ? y[i] > floor : y[i] < floor);
      if (hit) y[i] = floor;
      [vx[i], vy[i], vz[i]] = [(x[i] - ox[i]) / STEP, (y[i] - oy[i]) / STEP, (z[i] - oz[i]) / STEP];
      if (hit) {
        const fall = Math.abs(vy[i]);
        vx[i] *= 1 - grip;
        vy[i] *= -bounce;
        if (fall > size * 1.5) tell('land', i, fall, { point: i });
      }
      quick = Math.max(quick, Math.abs(vx[i]) + Math.abs(vy[i]) + Math.abs(vz[i]));
    }
    still = quick < size * QUIET ? still + STEP : 0;
  }

  const parts = { x, y, z, vx, vy, vz, heavy, pieces, joints, point, join, shard, piece, rope, cloth };
  return Object.assign(parts, {
    told,
    resting: false,
    count: () => n,
    step(dt, { down = 0, drag = 0.4, floor, grip = 0.2, bounce = 0 } = {}) {
      parts.told = told = [];
      left = Math.min(left + dt, STEP * MOST_STEPS);
      for (; left > STEP - 1e-6; left -= STEP) once({ down, drag, floor, grip, bounce });
      parts.resting = still > ASLEEP;
    },
    push(px, py, reach, dx, dy, dz = 0) {
      still = 0;
      for (let i = 0; i < n; i++) {
        const d = hypot(x[i] - px, y[i] - py) / reach,
          k = d < 1 && heavy[i] !== Infinity ? (1 - d * d) ** 2 : 0;
        vx[i] += dx * k;
        vy[i] += dy * k;
        vz[i] += dz * k;
      }
    },
    cut(px, py, reach) {
      still = 0;
      for (const j of joints) {
        const off = hypot((x[j.a] + x[j.b]) / 2 - px, (y[j.a] + y[j.b]) / 2 - py);
        if (j.whole && off < reach) snap(j, 1);
      }
    },
    mend(j) {
      still = 0;
      for (const it of j ? [j] : joints) if (!it.whole) it.mends = true;
    },
  });
}
