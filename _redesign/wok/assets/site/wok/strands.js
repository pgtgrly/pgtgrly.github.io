/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// Noodles as things with weight: each is a chain of points that keeps its length, resists bending, and cannot pass through another.
// A shot hands over a `set`: how many strands, how long each is, and where every point would like to be. The rest is left to the physics.
const HASH = 1 << 15;
const NEAR = 0.16; // pairs this much further apart than touching are remembered as well, so that the list keeps for a few steps
const KEEP = 7; // steps before the list of near pairs is made again

export class Strands {
  // most: how many strands. links: points in each. thick: across, in centimetres
  constructor(most, links, thick) {
    const n = most * links;
    this.most = most;
    this.links = links;
    this.thick = thick;
    this.count = 0;
    this.at = new Float32Array(n * 4); // x, y, z, radius: goes to the card as it is
    this.was = new Float32Array(n * 3);
    this.goal = new Float32Array(n * 4); // where a held point wants to be, and how much
    this.rest = new Float32Array(most); // length of one link
    this.head = new Int32Array(HASH);
    this.next = new Int32Array(n);
    this.pairs = new Int32Array(n * 24);
    this.near = 0;
    this.age = 0;
    this.gravity = -60;
  }
  // take over a set: { count, links, rest, goal, thick }. Every point starts where it wants to be
  load(set) {
    this.count = Math.min(set?.count ?? 0, this.most);
    this.age = 0;
    if (!this.count) return;
    const n = this.count * this.links,
      r = (set.thick ?? this.thick) / 2;
    this.rest.set(set.rest.subarray(0, this.count));
    this.goal.set(set.goal.subarray(0, n * 4));
    for (let k = 0; k < n; k++) {
      for (let a = 0; a < 3; a++) this.at[k * 4 + a] = this.was[k * 3 + a] = this.goal[k * 4 + a];
      this.at[k * 4 + 3] = r;
    }
  }
  step(dt, { rounds = 3, drag = 0.02, push = null } = {}) {
    const { at, was, goal, links, count } = this,
      n = count * links,
      g = this.gravity * dt * dt,
      keep = 1 - drag;
    if (!n) return;
    for (let k = 0, i = 0, j = 0; k < n; k++, i += 4, j += 3) {
      const x = at[i],
        y = at[i + 1],
        z = at[i + 2],
        h = goal[i + 3];
      let nx = x + (x - was[j]) * keep,
        ny = y + (y - was[j + 1]) * keep + g,
        nz = z + (z - was[j + 2]) * keep;
      was[j] = x;
      was[j + 1] = y;
      was[j + 2] = z;
      if (h > 0) {
        nx += (goal[i] - nx) * h;
        ny += (goal[i + 1] - ny) * h;
        nz += (goal[i + 2] - nz) * h;
      }
      at[i] = nx;
      at[i + 1] = ny;
      at[i + 2] = nz;
    }
    push?.(at, was, n);
    if (this.age-- <= 0) {
      this.look();
      this.age = KEEP;
    }
    for (let r = 0; r < rounds; r++) {
      this.lengths();
      this.apart();
    }
    this.lengths();
  }
  // every link back to its own length, and no sharp corners
  lengths() {
    const { at, links, count, rest } = this;
    for (let s = 0; s < count; s++) {
      const l = rest[s],
        two = l * 1.93,
        from = s * links * 4,
        end = from + links * 4;
      for (let hop = 4; hop <= 8; hop += 4) {
        const want = hop === 4 ? l : two;
        for (let i = from, j = from + hop; j < end; i += 4, j += 4) {
          const x = at[j] - at[i],
            y = at[j + 1] - at[i + 1],
            z = at[j + 2] - at[i + 2],
            d = Math.sqrt(x * x + y * y + z * z) + 1e-6;
          if (hop === 8 && d > want) continue;
          const f = ((d - want) / d) * 0.5;
          at[i] += x * f;
          at[i + 1] += y * f;
          at[i + 2] += z * f;
          at[j] -= x * f;
          at[j + 1] -= y * f;
          at[j + 2] -= z * f;
        }
      }
    }
  }
  // which points of different strands are near each other
  look() {
    const { at, links, count, head, next, thick, pairs } = this,
      n = count * links,
      cell = thick + NEAR,
      far = cell * cell,
      most = pairs.length;
    let near = 0;
    head.fill(-1);
    for (let k = 0; k < n; k++) {
      const i = k * 4,
        px = at[i],
        py = at[i + 1],
        pz = at[i + 2],
        cx = Math.floor(px / cell),
        cy = Math.floor(py / cell),
        cz = Math.floor(pz / cell),
        s = (k / links) | 0;
      for (let a = cx - 1; a <= cx + 1; a++) {
        const ha = Math.imul(a, 73856093);
        for (let b = cy - 1; b <= cy + 1; b++) {
          const hb = ha ^ Math.imul(b, 19349663);
          for (let c = cz - 1; c <= cz + 1; c++)
            for (let m = head[(hb ^ Math.imul(c, 83492791)) & (HASH - 1)]; m >= 0; m = next[m]) {
              const j = m * 4,
                x = px - at[j],
                y = py - at[j + 1],
                z = pz - at[j + 2];
              if (x * x + y * y + z * z > far || ((m / links) | 0) === s || near >= most) continue;
              pairs[near++] = i;
              pairs[near++] = j;
            }
        }
      }
      const h = (Math.imul(cx, 73856093) ^ Math.imul(cy, 19349663) ^ Math.imul(cz, 83492791)) & (HASH - 1);
      next[k] = head[h];
      head[h] = k;
    }
    this.near = near;
  }
  // push those that touch apart
  apart() {
    const { at, pairs, near } = this;
    for (let p = 0; p < near; p += 2) {
      const i = pairs[p],
        j = pairs[p + 1],
        x = at[i] - at[j],
        y = at[i + 1] - at[j + 1],
        z = at[i + 2] - at[j + 2],
        d2 = x * x + y * y + z * z,
        w = at[i + 3] + at[j + 3];
      if (d2 >= w * w || d2 < 1e-9) continue;
      const d = Math.sqrt(d2),
        f = ((w - d) / d) * 0.4;
      at[i] += x * f;
      at[i + 1] += y * f;
      at[i + 2] += z * f;
      at[j] -= x * f;
      at[j + 1] -= y * f;
      at[j + 2] -= z * f;
    }
  }
}

// Collects strands for one shot. add(points) takes [x, y, z, hold] for every link; hold says how strongly the point is kept there
export class Bundle {
  constructor(links, thick = 0.34) {
    this.links = links;
    this.thick = thick;
    this.list = [];
  }
  add(pts) {
    return this.list.push(pts) - 1;
  }
  get count() {
    return this.list.length;
  }
  set() {
    const { list, links, thick } = this,
      goal = new Float32Array(list.length * links * 4),
      rest = new Float32Array(list.length);
    list.forEach((pts, s) => {
      let length = 0;
      pts.forEach((p, i) => {
        goal.set([p[0], p[1], p[2], p[3] ?? 0], (s * links + i) * 4);
        if (i) length += Math.hypot(p[0] - pts[i - 1][0], p[1] - pts[i - 1][1], p[2] - pts[i - 1][2]);
      });
      rest[s] = length / (links - 1);
    });
    return { count: list.length, links, thick, goal, rest };
  }
}
