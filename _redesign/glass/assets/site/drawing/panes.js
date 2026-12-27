/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// Finding the panes: everything between the leads that hangs together is one piece of glass.
import { rng, clamp, mix } from '../kit/shape.js';
import { SHELF, NAMES, GROUPS } from './shelf.js';

const LEAD = 88; // how red a dot has to be to count as lead

// the part of the drawing to look at, in dots: one opening, or all of it
function region({ w, h, k, plan }, o) {
  const xs = o ? o.pts.map((q) => q[0]) : [-plan.half, plan.half],
    ys = o ? o.pts.map((q) => q[1]) : [0, plan.H],
    x0 = Math.max(0, Math.floor((Math.min(...xs) + plan.half) * k)),
    x1 = Math.min(w, Math.ceil((Math.max(...xs) + plan.half) * k)),
    y0 = Math.max(0, Math.floor(h - Math.max(...ys) * k)),
    y1 = Math.min(h, Math.ceil(h - Math.min(...ys) * k));
  return [x0, y0, x1 - x0, y1 - y0];
}

// gives every dot the number of the patch it is in; patches that turn out to touch are joined up
function patches(art, tint, rw, rh) {
  const lab = new Int32Array(rw * rh),
    up = [0],
    root = (i) => {
      while (up[i] !== i) i = up[i] = up[up[i]];
      return i;
    };
  for (let y = 0; y < rh; y++)
    for (let x = 0, i = y * rw; x < rw; x++, i++) {
      if (art[i * 4] > LEAD || !tint[i * 4 + 1]) continue;
      const left = x ? lab[i - 1] : 0,
        above = y ? lab[i - rw] : 0;
      if (left && above) {
        const a = root(left),
          b = root(above);
        if (a !== b) up[Math.max(a, b)] = Math.min(a, b);
        lab[i] = Math.min(a, b);
      } else if (left || above) lab[i] = left || above;
      else {
        up.push(up.length);
        lab[i] = up.length - 1;
      }
    }
  for (let i = 0; i < lab.length; i++) if (lab[i]) lab[i] = root(lab[i]);
  return lab;
}

// where each patch is, how big, and which colour most of it has
function survey(lab, tint, rw, rh) {
  const info = new Map();
  for (let y = 0; y < rh; y++)
    for (let x = 0, i = y * rw; x < rw; x++, i++) {
      if (!lab[i]) continue;
      let f = info.get(lab[i]);
      if (!f)
        info.set(lab[i], (f = { n: 0, sx: 0, sy: 0, x0: 1e9, y0: 1e9, x1: 0, y1: 0, votes: new Map() }));
      f.n++;
      f.sx += x;
      f.sy += y;
      f.x0 = Math.min(f.x0, x);
      f.x1 = Math.max(f.x1, x);
      f.y0 = Math.min(f.y0, y);
      f.y1 = Math.max(f.y1, y);
      if ((f.n & 7) === 1) {
        const v = tint[i * 4] | (tint[i * 4 + 1] << 8);
        f.votes.set(v, (f.votes.get(v) || 0) + 1);
      }
    }
  return info;
}
const winner = (votes) => [...votes].reduce((a, b) => (b[1] > a[1] ? b : a))[0];

// every bit of lead belongs to its nearest pane, so colours never stop short of it
function spread(ids, lab, info, [x0, y0, rw, rh], w, reach) {
  // Tight inner loops. Avoid a callback per dot and a map lookup
  // for every patch of the same colour.
  const palette = [];
  for (const [label, f] of info) palette[label] = f.id ?? 0;
  const run = (at, n, step, far) => {
    let last = 0,
      d = 99;
    for (let j = 0, i = at; j < n; j++, i += step) {
      if (ids[i]) {
        last = ids[i];
        d = 0;
      } else if (++d < far && last) ids[i] = last;
    }
  };
  const start = y0 * w + x0;
  for (let y = 0; y < rh; y++) {
    const row = start + y * w;
    for (let x = 0; x < rw; x++) ids[row + x] = palette[lab[y * rw + x]] ?? 0;
    run(row, rw, 1, reach);
    run(row + rw - 1, rw, -1, reach * 0.5);
  }
  for (let x = 0; x < rw; x++) {
    run(start + x, rh, w, reach);
    run(start + (rh - 1) * w + x, rh, -w, reach);
  }
}

/* finds the panes of one opening, or of the whole window, and hands back the new ones and where on the drawing they are */
export function find(car, o) {
  const { w, h, k, plan: p } = car,
    rect = region(car, o),
    [x0, y0, rw, rh] = rect,
    art = car.A.getImageData(...rect).data,
    [left, top] = car.tracing ?? [0, 0],
    tint = car.C.getImageData(x0 - left, y0 - top, rw, rh).data,
    lab = patches(art, tint, rw, rh),
    info = survey(lab, tint, rw, rh),
    made = [];
  for (const f of info.values()) {
    if (f.n < k * k * 0.00012) continue; // a crumb between two leads
    const v = winner(f.votes);
    f.id = car.panes.length;
    const pane = {
      id: f.id,
      x: (x0 + f.sx / f.n) / k - p.half,
      y: (h - y0 - f.sy / f.n) / k,
      area: f.n / k / k,
      box: [
        (x0 + f.x0) / k - p.half,
        (h - y0 - f.y1 - 1) / k,
        (x0 + f.x1 + 1) / k - p.half,
        (h - y0 - f.y0) / k,
      ],
      g: GROUPS[v >> 8],
      c: NAMES[(v & 255) - 2] || 'burst',
      in: 1, // whether it is in the window: 0 is a hole
    };
    colour(pane, p);
    car.panes.push(pane);
    made.push(pane);
  }
  spread(car.ids, lab, info, rect, w, Math.ceil(k * 0.035));
  if (!o) car.keepTint(p.scene ? region(car, p.scene) : [0, 0, 0, 0]);
  return { made, rect };
}

/* the burst behind the name goes from gold through ruby to blue as it leaves the sun */
const RINGS = [
  [0, 'gold'],
  [0.1, 'orange'],
  [0.2, 'ruby'],
  [0.34, 'ruby'],
  [0.44, 'violet'],
  [0.56, 'cobalt'],
  [0.7, 'cobalt'],
  [0.82, 'teal'],
  [0.92, 'cobalt'],
  [1.1, 'navy'],
];
function ray(pane, p, r) {
  const [sx, sy] = p.sun,
    size = p.far ? p.far * 0.62 : p.tall ? 3.6 : 5.4,
    d = Math.hypot(pane.x - sx, (pane.y - sy) * 1.05) / size + (r() - 0.5) * 0.1;
  let i = 0;
  while (i < RINGS.length - 2 && d > RINGS[i + 1][0]) i++;
  const [a, b] = [RINGS[i], RINGS[i + 1]],
    name = r() < clamp((d - a[0]) / (b[0] - a[0])) ? b[1] : a[1],
    odd = r();
  if (odd > 0.93) return d < 0.4 ? 'rose' : 'sky';
  if (odd > 0.88) return d < 0.4 ? 'violet' : 'ice';
  return name;
}
const VARY = { letter: 0.16, slab: 0.06, crew: 0.2 };
// no two pieces of the same glass are alike
function colour(pane, p) {
  // the studio's picture is drawn again and again: the same place keeps the same glass
  const r = rng(
    pane.g === 'studio' ? Math.round(pane.x * 97) * 31 + Math.round(pane.y * 97) : pane.id * 131 + 3,
  );
  let c = SHELF[pane.c];
  if (pane.c === 'burst') {
    pane.c = ray(pane, p, r);
    c = SHELF[pane.c];
  } else if (pane.g === 'letter') {
    const q = r();
    c =
      q < 0.45 ? SHELF.cream : q < 0.8 ? SHELF.milk : SHELF.straw.map((v, i) => mix(v, SHELF.cream[i], 0.5));
  }
  const light = 1 + (r() - 0.5) * (VARY[pane.g] ?? 0.55),
    hue = pane.g === 'slab' ? 0.02 : 0.1;
  pane.rgb = c.map((v) =>
    clamp(Math.pow(v, 1 / (light * 0.5 + 0.5)) * light * (1 + (r() - 0.5) * hue * 2), 0.002, 1),
  );
}
