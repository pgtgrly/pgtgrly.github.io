/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// The two on the jetty, drawn on a small canvas from the same bones as the two in the sky. The light is behind them: dark, with a bright edge.
import { BUILD, point, stand } from './bones.js';

const SKIN = {
  shell: '#c8652a',
  dark: '#6d2f17',
  light: '#e6d9bd',
  belly: '#e0a45c',
  screen: '#0c1017',
  steel: '#5a6462',
  lamp: '#ff7a2b',
  body: '#235558',
  ear: '#2f7f78',
  tail: '#3b8a74',
  collar: '#f07a2b',
  glow: '#e9ffe2',
};
const DOG = { shell: '#cfc9ac', light: '#e6dfc4', dark: '#35565a' };

const hull = (list) => {
  const p = [...list].sort((a, b) => a[0] - b[0] || a[1] - b[1]);
  const half = (points) => {
    const out = [];
    for (const q of points) {
      while (out.length > 1) {
        const [a, b] = out.slice(-2);
        if ((b[0] - a[0]) * (q[1] - a[1]) - (b[1] - a[1]) * (q[0] - a[0]) > 0) break;
        out.pop();
      }
      out.push(q);
    }
    return out.slice(0, -1);
  };
  return [...half(p), ...half([...p].reverse())];
};

// the outline of one part, ready to fill or stroke: { path, line }
function outline(part, m, to, size) {
  const path = new Path2D();
  if (part.kind === 'bar') {
    path.moveTo(...to(point(m, part.at)));
    path.lineTo(...to(point(m, part.to)));
    return { path, line: part.thick * 2 * size };
  }
  const [a, b, c] = part.r;
  if (part.kind === 'ball') {
    const [x, y] = to(point(m, part.at));
    const rows = [
      [m[0] * a, m[1] * b, m[2] * c],
      [m[4] * a, m[5] * b, m[6] * c],
    ];
    const dot = (u, v) => u[0] * v[0] + u[1] * v[1] + u[2] * v[2];
    const [p, q, s] = [dot(rows[0], rows[0]), -dot(rows[0], rows[1]), dot(rows[1], rows[1])];
    const mid = (p + s) / 2;
    const far = Math.sqrt(((p - s) / 2) ** 2 + q * q);
    path.ellipse(
      x,
      y,
      Math.sqrt(mid + far) * size,
      Math.sqrt(Math.max(0.00001, mid - far)) * size,
      0.5 * Math.atan2(2 * q, p - s),
      0,
      7,
    );
    return { path, line: 0 };
  }
  const k = part.round;
  const corners = [];
  for (const i of [-1, 1])
    for (const j of [-1, 1])
      for (const l of [-1, 1])
        corners.push(
          to(
            point(m, [
              part.at[0] + i * Math.max(0, a - k),
              part.at[1] + j * Math.max(0, b - k),
              part.at[2] + l * Math.max(0, c - k),
            ]),
          ),
        );
  hull(corners).forEach((p) => path.lineTo(...p));
  path.closePath();
  return { path, line: k * 2 * size, fill: true };
}

// a colour that is partly in shadow
const shadowed = (hex, light) => {
  const c = [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16));
  return `rgb(${c.map((v, i) => Math.round(v + (light.shadow[i] - v) * light.dark))})`;
};

// light: { x, y } towards the sun, `edge` its colour, `shadow` what the dark side goes to, `dark` how far, 0 to 1
export function drawSmall(x, who, pose, { at, size, side = 1 }, light, blink = false) {
  const build = BUILD[who];
  const M = stand(build, pose);
  const to = ([a, b]) => [at[0] + side * a * size, at[1] - b * size];
  const skin = who === 'dog' ? { ...SKIN, ...DOG } : SKIN;
  const parts = build.parts
    .map((part) => ({
      part,
      m: M[part.on],
      z:
        point(M[part.on], part.kind === 'bar' ? part.at.map((v, i) => (v + part.to[i]) / 2) : part.at)[2] +
        (part.face ? part.r[2] : 0),
    }))
    .sort((a, b) => a.z - b.z);
  x.lineCap = x.lineJoin = 'round';
  const fill = ({ path, line, fill: solid }, colour) => {
    x.fillStyle = x.strokeStyle = colour;
    if (!line || solid) x.fill(path);
    if (line) {
      x.lineWidth = line;
      x.stroke(path);
    }
  };
  const shapes = parts.map(({ part, m }) => ({ part, m, shape: outline(part, m, to, size) }));
  // a bright edge all round on the side of the sun, under everything
  x.save();
  x.translate(light.x * size * 0.014, light.y * size * 0.014);
  for (const { shape } of shapes) fill(shape, light.edge);
  x.restore();
  for (const { part, shape, m } of shapes) {
    if (part.face && m[10] < 0.12) continue;
    fill(
      shape,
      part.role === 'lamp' || part.role === 'screen' ? skin[part.role] : shadowed(skin[part.role], light),
    );
  }
  const { eyes } = build;
  const m = M[eyes.on];
  if (m[10] < 0.25) return;
  x.fillStyle = skin.glow;
  for (const s of [-1, 1]) {
    const tall = blink || pose.shut?.[0] > 0.5 ? eyes.size[1] * 0.14 : eyes.size[1];
    const c = [eyes.at[0] + s * eyes.gap, eyes.at[1], eyes.at[2]];
    const corners = [
      [-1, -1],
      [1, -1],
      [1, 1],
      [-1, 1],
    ].map(([i, j]) => to(point(m, [c[0] + i * eyes.size[0], c[1] + j * tall, c[2]])));
    x.beginPath();
    corners.forEach((p) => x.lineTo(...p));
    x.fill();
  }
}
