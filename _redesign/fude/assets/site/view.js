/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// The camera: where it stands, what it sees, and where a place in the valley falls on the sheet.
const sub = (a, b) => [a[0] - b[0], a[1] - b[1], a[2] - b[2]];
const dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
const cross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
const unit = (a) => {
  const l = Math.hypot(...a) || 1;
  return [a[0] / l, a[1] / l, a[2] / l];
};

const NEAR = 0.5;
const FAR = 900;

// at: the eye. to: what it looks at. fov: the height of the picture in degrees. lift and shift: slide the picture without tilting it, as a view camera does
export function look({ at, to, fov, lift = 0, shift = 0, aspect, high }) {
  const back = unit(sub(at, to));
  const right = unit(cross([0, 1, 0], back));
  const up = cross(back, right);
  const f = 1 / Math.tan((fov * Math.PI) / 360);
  const a = (FAR + NEAR) / (NEAR - FAR);
  const b = (2 * FAR * NEAR) / (NEAR - FAR);
  const row = (v) => [v[0], v[1], v[2], -dot(v, at)];
  const [r, u, k] = [row(right), row(up), row(back)];
  const m = new Float32Array(16);
  for (let i = 0; i < 4; i++) {
    m[i * 4] = (f / aspect) * r[i] - shift * k[i];
    m[i * 4 + 1] = f * u[i] - lift * k[i];
    m[i * 4 + 2] = a * k[i] + (i === 3 ? b : 0);
    m[i * 4 + 3] = -k[i];
  }
  const view = { at, right, up, back, m, focal: (f * high) / 2, high, wide: high * aspect };
  // a place in the valley, in pixels of the sheet: [x, y, how far away]
  view.spot = (p) => {
    const w = m[3] * p[0] + m[7] * p[1] + m[11] * p[2] + m[15];
    const x = (m[0] * p[0] + m[4] * p[1] + m[8] * p[2] + m[12]) / w;
    const y = (m[1] * p[0] + m[5] * p[1] + m[9] * p[2] + m[13]) / w;
    return [(x * 0.5 + 0.5) * view.wide, (0.5 - y * 0.5) * high, w];
  };
  // which way a dot of the sheet looks from here, 1 deep
  view.ray = (x, y) => {
    const [u, v] = [(((x / view.wide) * 2 - 1 - shift) * aspect) / f, (1 - (y / high) * 2 - lift) / f];
    return [0, 1, 2].map((i) => right[i] * u + up[i] * v - back[i]);
  };
  return view;
}

// The valley was folded to fit the first page. Keep the whole drying
// line, the app banner and the dog in the part left clear of the story
// even if the reader has since turned the page on its side.
export function hang(view, yard, left, top, right, bottom) {
  const { wide, high } = view;
  if (right <= left || bottom <= top) return;
  const points = [];
  for (const x of [yard.mid() - yard.span / 2 - 1.7, yard.mid() + yard.span / 2 + 0.6]) {
    points.push(view.spot(yard.P(x, yard.top() + 0.7, -1.2)));
    points.push(view.spot(yard.P(x, -0.25, 3.5)));
  }
  const xs = points.map(([x]) => x);
  const ys = points.map(([, y]) => y);
  const l = Math.min(...xs),
    r = Math.max(...xs);
  const t = Math.min(...ys),
    b = Math.max(...ys);
  if (l >= left && r <= right && t >= top && b <= bottom) return;
  const zoom = Math.min(2.2, (right - left) / (r - l), (bottom - top) / (b - t));
  return {
    zoom,
    shift: (left + right - wide - zoom * (l + r - wide)) / wide,
    lift: (high - top - bottom + zoom * (t + b - high)) / high,
  };
}
