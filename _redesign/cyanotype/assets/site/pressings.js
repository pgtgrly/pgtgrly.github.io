/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// Additional contact negatives. The veins fork in pairs on a ginkgo leaf. A poppy keeps creases from its bud.
import { TAU, PI, sin, cos, abs, max, min, random, wash, bloom, oval, line } from './paintbox.js';

const RAYS = 290;
const angle = (u) => u * (1.46 - u * 0.087) - 0.022 * cos(u * 4);
function reach(u) {
  const cut = (at, width) => max(0, 1 - abs(u - at) / width);
  const fringe = 0.97 + 0.037 * sin(7 * u) + 0.014 * sin(54 * u) + 0.007 * sin(181 * u);
  return (
    220 * (fringe - 0.44 * cut(0, 0.066) - 0.18 * cut(-0.55, 0.03) - 0.12 * cut(0.64, 0.025) - 0.14 * u ** 4)
  );
}
function blade(path, u, r, sag) {
  const a = angle(u);
  path.lineTo(r * sin(a), -r * cos(a) + sag);
}
function vein(path, u, spread, level, r, x, y) {
  const a = angle(u),
    end = level ? r + 42 : 244;
  const X = end * sin(a),
    Y = -end * cos(a);
  path.moveTo(x, y);
  path.quadraticCurveTo((X + x) * 0.5 + 4 * sin(11 * a), (Y + y) * 0.5, X, Y);
  if (level > 0) {
    vein(path, u - spread, spread * 0.5, level - 1, end, X, Y);
    vein(path, u + spread, spread * 0.5, level - 1, end, X, Y);
  }
}
// A 500 by 428 sheet. The petiole keeps the same anchor as the other stems.
export function ginkgo(c) {
  const r = random(442);
  c.translate(252, 239);
  const leaf = new Path2D();
  leaf.moveTo(0, 6);
  leaf.bezierCurveTo(-36, -37, -139, 80, -185, -1);
  for (let i = -RAYS; i <= RAYS; i++) {
    const u = i / RAYS;
    blade(leaf, u, reach(u), r() * 1.5);
  }
  leaf.bezierCurveTo(186, 27, 34, -23, 0, 6);
  leaf.closePath();
  c.fillStyle = wash(c, -133, -217, 99, 40, '#edf4dfd2', '#ffffedda', '#deefd79c', '#ecf1edd4');
  c.fill(leaf);
  line(c, leaf, '#fffbe6cf', 1.65);
  c.save();
  c.clip(leaf);
  for (let i = 0; i < 76; i++) {
    const u = r() * 2 - 1;
    const rays = new Path2D();
    rays.moveTo(0, 0);
    blade(rays, u, 255, 0);
    blade(rays, u + 0.004 + r() * 0.061, 255, 0);
    c.fillStyle = i % 3 ? '#b0d8db36' : '#fffde35b';
    c.fill(rays);
  }
  const network = new Path2D();
  for (let i = 0; i < 18; i++) vein(network, (i + 0.5) / 9 - 1, 1 / 36, 3, 0, 0, 0);
  line(c, network, '#fffef586', 1.57);
  c.translate(0.74, 0.02);
  line(c, network, '#47718f93', 0.88);
  for (let i = 0; i < 322; i++) {
    const t = TAU * r();
    const d = (1 - r() ** 1.86) * 219;
    oval(c, d * cos(t), -d * sin(t), 1.6 * r(), 1.85 * r(), '#1b3e7332', t);
  }
  c.restore();
  const petiole = 'M 0 4 C -32 71 47 104 0 186';
  line(c, petiole, '#fffde2da', 5.1);
  line(c, petiole, '#8bb8c688', 1.45);
  oval(c, 0, 184, 4.6, 5, '#f4f8d8db', 0.27);
}

function petal(c, r, spread, bend, near) {
  const edge = new Path2D();
  edge.moveTo(0, 0);
  const radius = 165 + r() * 29;
  const left = radius * 0.78;
  edge.bezierCurveTo(-48, -34, -114, -57, -left * sin(spread), -left * cos(spread));
  for (let j = -96; j <= 96; j++) {
    const u = j / 96,
      a = u * spread;
    const d = radius * (1 - 0.18 * u ** 6 - 0.041 * cos(7 * u + bend) - 0.021 * sin(18 * u) + r() * 0.013);
    edge.lineTo(d * sin(a), -d * cos(a));
  }
  edge.bezierCurveTo(96, -53, 66, -13, 0, 0);
  edge.closePath();
  c.fillStyle = bloom(c, 0, 0, 194, '#dff5e9da', '#f6f7e9c9', near ? '#fff9e669' : '#b3e4e86e', '#fff7d85c');
  c.fill(edge);
  line(c, edge, '#fffbe7ab', 1.34);
  c.save();
  c.clip(edge);
  for (let i = -47; i < 48; i++) {
    const a = (i * spread) / 47;
    const curl = 10 * sin(16 * a + bend);
    const rr = i % 3 ? 209 : 57 + r() * 112;
    const X = sin(a) * rr,
      Y = -cos(a) * rr;
    c.beginPath();
    c.moveTo(0, 0);
    c.bezierCurveTo(0.33 * X + curl, -57, 0.77 * X - curl, -119, X, Y);
    c.strokeStyle = i % 2 ? '#ffeeca92' : '#0736694b';
    c.lineWidth = 0.34 + 1.16 * r();
    c.stroke();
  }
  c.restore();
}
// Black-tipped stamens leave dots around a radiating seed pod.
export function poppy(c) {
  const r = random(548);
  c.translate(210, 210);
  for (let i = 0; i < 6; i++) {
    c.save();
    c.rotate((i * TAU) / 6 + 0.31 * r());
    petal(c, r, 0.58 + r() * 0.26, r() * PI, i > 3);
    c.restore();
  }
  c.globalCompositeOperation = 'destination-out';
  oval(c, 0, 0, 95, 95, bloom(c, 0, 0, 95, '#000a', '#0007', '#0000'));
  c.globalCompositeOperation = 'source-over';
  for (let j = 0; j < 103; j++) {
    const a = j * 2.4,
      d = 49 + r() * 37;
    const x = d * cos(a),
      y = d * sin(a);
    c.beginPath();
    c.moveTo(3, 1);
    c.quadraticCurveTo(x * 0.44 - 5, y * 0.51 + 3.6, x, y);
    c.strokeStyle = '#fffae7ce';
    c.lineWidth = 1;
    c.stroke();
    oval(c, x, y, 4 + 2 * r(), 1.8, '#fffee0', a + PI / 2 + r());
  }
  oval(c, 0, 0, 37, 36, '#8fc7d0', 0, '#ffe8c6', 2.46);
  for (let i = 0; i < 14; i++) {
    const a = (i * TAU) / 14;
    oval(c, 17 * cos(a), 17 * sin(a), 19, 2.93, '#fff7d6', a);
  }
  for (let i = 0; i < 128; i++) {
    const a = r() * TAU,
      d = 31 * min(1, 2 * r());
    oval(c, d * cos(a), d * sin(a), 0.8, 1.2, '#07365f69');
  }
}
