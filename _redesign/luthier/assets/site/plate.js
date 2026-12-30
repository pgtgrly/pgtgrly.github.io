/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// How a thin sheet of spruce shakes, worked out and not drawn. Wood is about nine times stiffer along its grain than across
// it, and all four edges are free. Out of polynomials that are smooth over the whole sheet come its own standing waves,
// each with its own pitch (the way Walther Ritz did it in 1909). A bow at the middle of the far edge wakes them, each the
// more the nearer its pitch is. A place that somebody touches can't move: what is left bends round it.
//
//   const p = plate();                     for (const _ of p.make()) …   many short steps, 20 ms in all on an M2
//   p.notes                                the pitches at which one wave stands alone, low to high, 1 is the lowest
//   p.sing(note, touched)                  fills p.field for this pitch. `touched` is a list of [x, y], -1 to 1 each
//   p.at(x, y, out)                        out: how much it moves there, and which way that grows, all in parts of the sheet
import { min, max, abs, cos, PI } from './paintbox.js';

export const ACROSS = 41,
  ALONG = 71; // points of the field
const TERMS = 6, // polynomials of each kind, even and odd
  SOFT = 1, // stiffness across the grain
  STIFF = 9.4, // and along it
  TWIST = 0.98, // against twisting
  COUPLED = 0.92, // how much a bend one way bends it the other way
  LONG = 1.75, // the sheet is so much longer than wide
  KEEP = 15, // waves that are kept, of each of the four kinds
  LOSS = 0.012; // the wood swallows so much: the lower, the sharper each note

// Legendre polynomials and their first two slopes at x, scaled so that each has the size one
function legendre(x, n) {
  const p = [1, x],
    d = [0, 1],
    e = [0, 0];
  for (let k = 2; k < n; k++) {
    p[k] = ((2 * k - 1) * x * p[k - 1] - (k - 1) * p[k - 2]) / k;
    d[k] = d[k - 2] + (2 * k - 1) * p[k - 1];
    e[k] = e[k - 2] + (2 * k - 1) * d[k - 1];
  }
  const size = (list) => list.map((v, k) => v * Math.sqrt(k + 0.5));
  return [size(p), size(d), size(e)];
}
function gauss(n) {
  return Array.from({ length: n }, (_, i) => {
    let x = cos((PI * (i + 0.75)) / (n + 0.5)),
      slope = 1;
    for (let k = 0; k < 20; k++) {
      let a = 1,
        b = x;
      for (let j = 2; j <= n; j++) [a, b] = [b, ((2 * j - 1) * x * b - (j - 1) * a) / j];
      slope = (n * (x * b - a)) / (x * x - 1);
      x -= b / slope;
    }
    return [x, 2 / ((1 - x * x) * slope * slope)];
  });
}
// the own values of a symmetric table, and the lists that belong to them (Jacobi: turn away one corner after the other)
function* own(a, n) {
  const v = Float64Array.from({ length: n * n }, (_, i) => (i % (n + 1) ? 0 : 1));
  for (let round = 0; round < 12; round++) {
    let rest = 0;
    for (let p = 0; p < n; p++)
      for (let q = p + 1; q < n; q++) {
        const c = a[p * n + q];
        rest += c * c;
        if (abs(c) < 1e-9) continue;
        const t0 = (a[q * n + q] - a[p * n + p]) / (2 * c),
          t = (t0 < 0 ? -1 : 1) / (abs(t0) + Math.sqrt(t0 * t0 + 1)),
          co = 1 / Math.sqrt(t * t + 1),
          si = t * co;
        for (let k = 0; k < n; k++) {
          const x = a[k * n + p],
            y = a[k * n + q];
          a[k * n + p] = co * x - si * y;
          a[k * n + q] = si * x + co * y;
        }
        for (let k = 0; k < n; k++) {
          const x = a[p * n + k],
            y = a[q * n + k];
          a[p * n + k] = co * x - si * y;
          a[q * n + k] = si * x + co * y;
          const r = v[k * n + p],
            s = v[k * n + q];
          v[k * n + p] = co * r - si * s;
          v[k * n + q] = si * r + co * s;
        }
      }
    if (rest < 1e-6) break;
    yield;
  }
  return Array.from({ length: n }, (_, i) => ({
    value: a[i * n + i],
    parts: Array.from({ length: n }, (_, k) => v[k * n + i]),
  }));
}

export function plate() {
  const waves = [], // { pitch, shape: a number for each point of the field, bow }
    field = new Float32Array(ACROSS * ALONG);
  let made = 0;
  const all = TERMS * 2,
    nodes = gauss(all + 2).map(([x, w]) => [w, ...legendre(x, all)]);
  const over = (f) => (i, j) => nodes.reduce((sum, q) => sum + q[0] * f(q, i, j), 0);
  const bend = over((q, i, j) => q[3][i] * q[3][j]),
    mixed = over((q, i, j) => q[3][i] * q[1][j]),
    slope = over((q, i, j) => q[2][i] * q[2][j]);
  const line = (n) => Array.from({ length: n }, (_, i) => legendre((i / (n - 1)) * 2 - 1, all)[0]);
  const xs = line(ACROSS),
    ys = line(ALONG);

  function* kind(ox, oy) {
    const n = TERMS * TERMS,
      a = new Float64Array(n * n),
      q = 1 / LONG;
    const table = (f, o) =>
      Array.from({ length: TERMS }, (_, i) =>
        Array.from({ length: TERMS }, (_, j) => f(2 * i + o, 2 * j + o)),
      );
    const [bx, mx, sx] = [bend, mixed, slope].map((f) => table(f, ox)),
      [by, my, sy] = [bend, mixed, slope].map((f) => table(f, oy));
    for (let i = 0; i < TERMS; i++)
      for (let j = 0; j < TERMS; j++)
        for (let k = 0; k < TERMS; k++)
          for (let l = 0; l < TERMS; l++)
            a[(i * TERMS + j) * n + k * TERMS + l] =
              (j === l ? SOFT * bx[i][k] : 0) +
              (i === k ? STIFF * q ** 4 * by[j][l] : 0) +
              COUPLED * q * q * (mx[i][k] * my[l][j] + mx[k][i] * my[j][l]) +
              4 * TWIST * q * q * sx[i][k] * sy[j][l];
    yield;
    const all = yield* own(a, n);
    yield;
    for (const { value, parts } of all.sort((p, q) => p.value - q.value).slice(0, KEEP)) {
      const shape = new Float32Array(ACROSS * ALONG);
      for (let y = 0; y < ALONG; y++) {
        const row = new Float64Array(TERMS);
        for (let i = 0; i < TERMS; i++)
          for (let j = 0; j < TERMS; j++) row[i] += parts[i * TERMS + j] * ys[y][2 * j + oy];
        for (let x = 0; x < ACROSS; x++) {
          let v = 0;
          for (let i = 0; i < TERMS; i++) v += row[i] * xs[x][2 * i + ox];
          shape[y * ACROSS + x] = v;
        }
      }
      const still = value < 1e-3; // it only tips or drifts as a whole
      waves.push({
        pitch: still ? 0 : Math.sqrt(value),
        shape,
        bow: shape[ACROSS >> 1],
        kind: ox + 2 * oy,
      });
    }
  }
  const index = (x, y) => {
    const a = min(ACROSS - 1, max(0, Math.round((x + 1) * 0.5 * (ACROSS - 1)))),
      b = min(ALONG - 1, max(0, Math.round((y + 1) * 0.5 * (ALONG - 1))));
    return b * ACROSS + a;
  };

  const p = {
    field,
    waves,
    notes: [],
    *make() {
      for (const [ox, oy] of [
        [0, 0],
        [0, 1],
        [1, 0],
        [1, 1],
      ]) {
        // prettier-ignore
        yield* kind(ox, oy);
        made++;
        yield;
      }
      const lowest = min(...waves.filter((w) => w.pitch).map((w) => w.pitch));
      for (const w of waves) w.pitch /= lowest;
      p.notes = waves
        .filter((w) => w.pitch && abs(w.bow) > 0.35)
        .map((w) => w.pitch)
        .sort((a, b) => a - b);
    },
    // Each wave answers the bow. Then as much of a push from each touched place is taken away as keeps it still
    sing(note, touched = []) {
      if (made < 4) return field;
      const answer = waves.map((w) => {
        const off = w.pitch * w.pitch - note * note,
          soft = LOSS * note * note + 0.02;
        return off / (off * off + soft * soft) + (abs(off) < soft ? 0.5 / soft : 0);
      });
      const at = touched.map(([x, y]) => index(x, y)),
        n = at.length;
      const push = answer.map((r, i) => r * waves[i].bow);
      if (n) {
        const rows = at.map((q) => [
          ...at.map((o) => waves.reduce((sum, w, i) => sum + answer[i] * w.shape[q] * w.shape[o], 0)),
          waves.reduce((sum, w, i) => sum + push[i] * w.shape[q], 0),
        ]);
        for (let i = 0; i < n; i++) {
          let best = i;
          for (let k = i; k < n; k++) if (abs(rows[k][i]) > abs(rows[best][i])) best = k;
          [rows[i], rows[best]] = [rows[best], rows[i]];
          const d = rows[i][i] || 1e-9;
          for (let k = 0; k < n; k++) {
            if (k === i) continue;
            const f = rows[k][i] / d;
            for (let j = i; j <= n; j++) rows[k][j] -= f * rows[i][j];
          }
        }
        at.forEach((o, i) => {
          const c = rows[i][n] / (rows[i][i] || 1e-9);
          waves.forEach((w, k) => (push[k] -= c * answer[k] * w.shape[o]));
        });
      }
      const most = max(...push.map(abs));
      field.fill(0);
      waves.forEach((w, k) => {
        if (abs(push[k]) < most * 0.012) return;
        const f = push[k],
          s = w.shape;
        for (let i = 0; i < field.length; i++) field[i] += f * s[i];
      });
      let sum = 0;
      for (let i = 0; i < field.length; i++) sum += field[i] * field[i];
      const k = 0.5 / Math.sqrt(sum / field.length + 1e-12);
      for (let i = 0; i < field.length; i++) field[i] *= k;
      return field;
    },
    at(x, y, out) {
      const a = min(ACROSS - 1.001, max(0, (x + 1) * 0.5 * (ACROSS - 1))),
        b = min(ALONG - 1.001, max(0, (y + 1) * 0.5 * (ALONG - 1))),
        i = a | 0,
        j = b | 0,
        s = a - i,
        t = b - j,
        k = j * ACROSS + i;
      const p = field[k],
        q = field[k + 1],
        r = field[k + ACROSS],
        o = field[k + ACROSS + 1];
      out[0] = (p + (q - p) * s) * (1 - t) + (r + (o - r) * s) * t;
      out[1] = ((q - p) * (1 - t) + (o - r) * t) * (ACROSS - 1) * 0.5;
      out[2] = ((r - p) * (1 - s) + (o - q) * s) * (ALONG - 1) * 0.5;
      return out;
    },
  };
  return p;
}
