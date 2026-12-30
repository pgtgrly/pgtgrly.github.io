/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// Sand on the singing sheet. A grain knows one rule: where the wood shakes it is thrown up, the harder the higher, and off
// the crest it was thrown from. Where the wood keeps still it stays. It lies on others when the place is taken, and a heap
// that is too high runs along the line. That is all, and every figure comes out of it.
//
//   const s = sand(plate, { most, size });
//   s.loud = 1;                how hard the sheet shakes now, 0 is quiet
//   s.burst = 1;               a new tone: for half a second everything is thrown much higher, and further
//   s.ways = [[x, z], …];      the sheet was thinned so that at this pitch only these places are still. null: the plate knows
//   s.step(dt);                s.x, s.y, s.z: where each one is, in units of the sheet's own size (SHEET), y is up
//   s.knock(x, z);             somebody knocks: a ring of leaping sand runs out from there
//   s.pour(x, z, n);           n grains are taken from where they lie and fall there in a thin stream. They heap up and slide
//
// Cost on a 2.3 GHz server core: about 0.5 ms a step for 6,000 grains while all of them leap, 0.05 when they lie still.
import { random, min, max, hypot, abs, sin, cos, mix, clip, TAU } from './paintbox.js';

export const SHEET = { w: 16, l: 28, thick: 0.3 };
const PULL = 190, // units a second each second. Not the real one: this sheet is a stage
  HIGH = 2.3, // units: the highest leap
  TOSS = 5.2, // and how much is added to it while a new tone sets in
  RATE = 17, // how often in a second the wood hits a grain that lies on it
  FAR = 1.7, // units: the longest hop towards a line
  CELL = 0.4, // units: a place that several grains share
  DEEP = 2.3, // layers, before a heap runs
  STEEP = 1.6, // layers from one place to the next that sand can hold
  RING = 17; // units a second: how fast a knock runs out
const COLS = Math.ceil(SHEET.w / CELL) + 2,
  ROWS = Math.ceil(SHEET.l / CELL) + 2;

export function sand(plate, { most, size, seed = 1809 }) {
  const list = () => new Float32Array(most),
    dice = random(seed);
  const x = list(),
    y = list(),
    z = list(),
    vx = list(),
    vy = list(),
    vz = list(),
    calm = list(), // what it takes to throw this one up
    flies = new Uint8Array(most), // 0: it lies. 1: it flies. 2: it has bounced once
    crowd = new Uint16Array(COLS * ROWS),
    each = Math.max(1, (CELL * CELL) / (size * size * 0.8)), // so many lie side by side in a cell
    out = [0, 0, 0],
    knocks = [];
  let heap = false;
  const cell = (i) =>
    max(0, min(COLS - 1, ((x[i] + SHEET.w / 2) / CELL + 1) | 0)) +
    COLS * max(0, min(ROWS - 1, ((z[i] + SHEET.l / 2) / CELL + 1) | 0));
  const bell = () => dice() + dice() + dice() - 1.5;

  function lie(i) {
    let c = cell(i);
    // on a side that is too steep it rolls on
    if (heap)
      for (let k = 0; k < 14; k++) {
        const near = [1, -1, COLS, -COLS][(dice() * 4) | 0];
        if (!(crowd[c] - crowd[c + near] > each * STEEP)) continue;
        if (abs(near) === 1) x[i] += near * CELL;
        else z[i] += Math.sign(near) * CELL;
        c = cell(i);
      }
    flies[i] = 0;
    y[i] = size * (0.36 + 0.62 * min(heap ? 40 : 4, Math.floor(crowd[c] / each)) + 0.2 * calm[i] * 10);
    crowd[c]++;
    vx[i] = vy[i] = vz[i] = 0;
  }
  // up it goes, to land `dx`, `dz` from here
  function leap(i, dx, dz, high) {
    const up = Math.sqrt(2 * PULL * high),
      time = (2 * up) / PULL;
    vy[i] = up;
    vx[i] = dx / time;
    vz[i] = dz / time;
    flies[i] = 1;
    crowd[cell(i)]--;
  }

  const s = {
    most,
    n: most,
    size,
    x,
    y,
    z,
    flies,
    loud: 0,
    burst: 0,
    ways: null,
    flying: 0,
    // all over the sheet, as from a sieve
    sieve() {
      crowd.fill(0);
      for (let i = 0; i < most; i++) {
        x[i] = (dice() - 0.5) * (SHEET.w - 0.5);
        z[i] = (dice() - 0.5) * (SHEET.l - 0.5);
        calm[i] = 0.035 + 0.06 * dice();
        lie(i);
      }
      return s;
    },
    // at rest in the places of `ways`, at once
    lay(ways) {
      crowd.fill(0);
      for (let i = 0; i < most; i++) {
        [x[i], z[i]] = ways[i % ways.length];
        lie(i);
      }
    },
    // each grain gets a place that is near it. Sorted by strips, so that few have to cross the sheet
    share(ways) {
      const strips = 24,
        mine = Array.from({ length: most }, (_, i) => i),
        to = ways.slice(0, most);
      while (to.length < most) to.push(ways[Math.floor(dice() * ways.length)]);
      mine.sort((a, b) => z[a] - z[b]);
      to.sort((a, b) => a[1] - b[1]);
      const goal = new Array(most),
        each = Math.ceil(most / strips);
      for (let k = 0; k < most; k += each) {
        const a = mine.slice(k, k + each).sort((p, q) => x[p] - x[q]),
          b = to.slice(k, k + each).sort((p, q) => p[0] - q[0]);
        a.forEach((i, j) => (goal[i] = b[j]));
      }
      return goal;
    },
    pour(px, pz, n) {
      heap = true;
      for (let k = 0; k < n; k++) {
        const i = (dice() * most) | 0;
        if (flies[i] || hypot(x[i] - px, z[i] - pz) < 2.6 * dice()) continue;
        crowd[cell(i)]--;
        x[i] = px + bell() * 0.16;
        z[i] = pz + bell() * 0.16;
        y[i] = 7 + 2 * dice();
        vx[i] = bell() * 0.3;
        vz[i] = bell() * 0.3;
        vy[i] = -8;
        flies[i] = 2;
      }
    },
    // something wide goes over the sheet: what lies behind `line` is pushed on before it, and over the edge
    sweep(line) {
      for (let i = 0; i < most; i++) {
        if (z[i] > line || y[i] < -9) continue;
        if (!flies[i]) crowd[cell(i)]--;
        flies[i] = 1;
        z[i] = line + 0.3 * dice();
        y[i] = max(y[i], size * 0.6);
        vx[i] = bell() * 5;
        vy[i] = 6 + 16 * dice();
        vz[i] = 9 + 14 * dice();
        if (line > SHEET.l / 2 - 1) y[i] = -99;
      }
    },
    knock(kx, kz, power = 1) {
      knocks.push({ x: kx, z: kz, power, r: 0 });
      if (knocks.length > 3) knocks.shift();
    },
    get busy() {
      return s.flying > 0 || s.loud > 0.02 || knocks.length > 0;
    },
    step(dt) {
      const half = SHEET.w / 2 - 0.1,
        deep = SHEET.l / 2 - 0.1,
        { loud, ways, burst } = s,
        hit = 1 - Math.exp(-RATE * (1 + burst) * dt);
      s.burst = max(0, burst - dt * 2.4);
      if (loud > 0.02) heap = false;
      for (const k of knocks) {
        k.was = k.r;
        k.r += RING * dt;
      }
      while (knocks.length && knocks[0].r > 34) knocks.shift();
      let flying = 0;
      for (let i = 0; i < s.n; i++) {
        if (y[i] < -9) continue;
        if (flies[i]) {
          flying++;
          vy[i] -= PULL * dt;
          x[i] += vx[i] * dt;
          y[i] += vy[i] * dt;
          z[i] += vz[i] * dt;
          // what leaves the sheet at an edge is caught there: nobody has to sweep
          if (abs(x[i]) > half) ((x[i] = half * Math.sign(x[i])), (vx[i] *= -0.4));
          if (abs(z[i]) > deep) ((z[i] = deep * Math.sign(z[i])), (vz[i] *= -0.4));
          if (vy[i] < 0 && y[i] < size * 0.5) {
            if (flies[i] === 1 && vy[i] < -17 && !ways) {
              flies[i] = 2;
              y[i] = size * 0.5;
              vy[i] *= -0.24;
              vx[i] *= 0.3;
              vz[i] *= 0.3;
            } else lie(i);
          }
          continue;
        }
        for (const k of knocks) {
          const d = hypot(x[i] - k.x, z[i] - k.z);
          if (d >= k.r || d < k.was) continue;
          const h = (k.power * 1.5 * (0.35 + dice())) / (1 + d * 0.13);
          leap(i, ((x[i] - k.x) / (d + 0.3)) * 0.25 * h, ((z[i] - k.z) / (d + 0.3)) * 0.25 * h, h);
          break;
        }
        if (flies[i] || loud < 0.02 || dice() > hit) continue;
        if (ways) {
          const gx = ways[i][0] - x[i],
            gz = ways[i][1] - z[i],
            d = hypot(gx, gz);
          if (d < 0.05) {
            if (dice() < loud * 0.35 && !(burst > 0.3))
              leap(i, bell() * 0.05, bell() * 0.05, 0.2 + 0.9 * loud * dice() * dice());
            continue;
          }
          const part = d < 0.7 ? 1 : mix(0.45, 0.9, dice()),
            off = d < 0.7 ? 0 : 0.13 * d;
          leap(i, gx * part + bell() * off, gz * part + bell() * off, loud * HIGH * mix(0.12, 0.75, dice()) * min(1, 0.35 + d * 0.2) + burst * TOSS * dice()); // prettier-ignore
          continue;
        }
        plate.at((x[i] / SHEET.w) * 2, (z[i] / SHEET.l) * 2, out);
        const a = abs(out[0]) * loud,
          crowded = crowd[cell(i)] > each * DEEP;
        if (a < calm[i]) {
          // the heap is too high: along the line, where there is room
          if (crowded && dice() < 0.5) {
            const gx = out[1] / SHEET.w,
              gz = out[2] / SHEET.l,
              g = hypot(gx, gz) + 1e-6,
              l = (dice() < 0.5 ? -1 : 1) * CELL * (1 + 2.4 * dice());
            leap(i, (-gz / g) * l, (gx / g) * l, 0.1 + 0.3 * dice());
          }
          continue;
        }
        const up = Math.sign(out[0]),
          gx = ((up * out[1]) / SHEET.w) * 2,
          gz = ((up * out[2]) / SHEET.l) * 2,
          g = hypot(gx, gz) + 1e-5,
          d = min(abs(out[0]) / g, FAR),
          t = TAU * dice(),
          // where many lie already some are thrown further: so the lines that are still empty get theirs
          far = 1 + 1.6 * burst + (crowded ? 0.8 : 0),
          stray = ((0.1 + 0.32 * d) * far + burst * 1.7) * dice(),
          go = d * mix(0.3, 1.15, dice());
        leap(
          i,
          (-gx / g) * go + cos(t) * stray,
          (-gz / g) * go + sin(t) * stray,
          HIGH * clip(0.1 + a * 1.1) * mix(0.15, 1, dice() * dice()) + burst * TOSS * mix(0.1, 1, dice()) * clip(a * 2) + 0.05, // prettier-ignore
        );
      }
      s.flying = flying / s.n;
    },
  };
  return s.sieve();
}
