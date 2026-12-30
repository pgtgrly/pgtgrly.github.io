/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// A cooling basalt flow. The joints continue right across a row of letters.
// One small seamless study supplies both the shell and its molten interior.
import { dry, max, paper, proof, random } from './paintbox.js';
import { nameRows } from './words.js';
const SIDE = 6,
  STEP = 37,
  SIZE = SIDE * STEP;
function site(sites, i, j) {
  const p = sites[((j + SIDE) % SIDE) * SIDE + ((i + SIDE) % SIDE)];
  return { x: (i + p.x) * STEP, y: (j + p.y) * STEP, heat: p.heat };
}
// Clip the rock at the perpendicular bisectors of the nearest seeds.
// Only the eight immediate neighbours take part. Uneven edges let
// more melt rise where two columns meet at a narrow angle.
function shell(sites, i, j) {
  const s = site(sites, i, j),
    X = s.x,
    Y = s.y;
  let points = [
    [X - STEP, Y - STEP],
    [X + STEP, Y - STEP],
    [X + STEP, Y + STEP],
    [X - STEP, Y + STEP],
  ];
  for (let jj = j - 1; jj <= j + 1; jj++)
    for (let ii = i - 1; ii <= i + 1; ii++) {
      if (i === ii && j === jj) continue;
      const n = site(sites, ii, jj),
        nx = n.x - X,
        ny = n.y - Y,
        off = (nx * nx + ny * ny) * 0.5;
      let a = points.at(-1);
      const side = (p) => (p[0] - X) * nx + (p[1] - Y) * ny - off;
      let da = side(a);
      const cut = [];
      for (const b of points) {
        const db = side(b);
        if (da < 0 !== db < 0) {
          const k = da / (da - db);
          cut.push([a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k]);
        }
        if (db <= 0) cut.push(b);
        a = b;
        da = db;
      }
      points = cut;
    }
  const p = new Path2D();
  let v = points.at(-1);
  p.moveTo(v[0], v[1]);
  for (const q of points) {
    const dx = q[0] - v[0],
      dy = q[1] - v[1];
    p.lineTo(v[0] + dx * 0.34 - 0.023 * dy, v[1] + dy * 0.34 + 0.023 * dx);
    p.lineTo(v[0] + dx * 0.73 + 0.017 * dy, v[1] + dy * 0.73 - 0.017 * dx);
    p.lineTo(q[0], q[1]);
    v = q;
  }
  p.closePath();
  return { ...s, path: p };
}
function joints() {
  const stream = random(44564);
  const sites = Array.from({ length: SIDE * SIDE }, (_, i) => ({
    x: stream() * 0.59 + 0.085 + (Math.floor(i / SIDE) % 2) * 0.24,
    y: stream() * 0.6 + 0.2,
    heat: stream(),
  }));
  const edges = [];
  // Draw the entire grid once, including the neighbours just outside
  // the square: the opposite edges of both plates meet in the letters.
  const shellTile = proof(SIZE, SIZE, (c) => {
    c.fillStyle = '#f26818';
    c.fillRect(0, 0, SIZE, SIZE);
    for (let j = -1; j <= SIDE; j++)
      for (let i = -1; i <= SIDE; i++) {
        const { x, y, heat, path } = shell(sites, i, j);
        const g = c.createRadialGradient(x - 3, y - 4, 0.5, x, y, STEP * 0.75);
        g.addColorStop(0, heat > 0.59 ? '#5e5d6f' : '#434451');
        g.addColorStop(0.69, heat > 0.32 ? '#2a2432' : '#212231');
        g.addColorStop(1, '#481922');
        c.fillStyle = g;
        c.fill(path);
        edges.push({ path, heat });
      }
    for (const [color, radius] of [
      ['#eb321453', 4.7],
      ['#ff5015', 1.76],
      ['#ffce68', 0.81],
    ]) {
      c.strokeStyle = color;
      for (const { path, heat } of edges) {
        c.lineWidth = radius * (0.47 + 0.84 * heat);
        c.stroke(path);
      }
    }
    const s = c.getImageData(0, 0, SIZE, SIZE);
    const p = s.data;
    for (let k = 0; k < p.length; k += 4) {
      const grain = 60 * (stream() - 0.53);
      p[k] += grain;
      p[k + 1] += grain;
      p[k + 2] += grain;
    }
    c.putImageData(s, 0, 0);
  });
  const lava = paper(SIZE, SIZE, (c) => {
    for (const { path, heat } of edges) {
      c.strokeStyle = '#ff67184a';
      c.lineWidth = 2 + heat * 4.2;
      c.stroke(path);
      c.strokeStyle = '#ffae44d7';
      c.lineWidth = 0.55 + heat * 0.83;
      c.stroke(path);
    }
  });
  return { shell: dry(shellTile), lava };
}
function release(tile) {
  if (tile) tile.width = tile.height = 1;
}
let tile;
export function letters(stack, low) {
  const scratch = paper(1, 1, () => {}).getContext('2d');
  const rows = stack ? nameRows : [nameRows.join(' ')];
  const font = (low ? 166 : 242) + 'px Anton';
  scratch.font = font;
  const text = rows.map((t) => scratch.measureText(t));
  const width = Math.ceil(max(...text.map((m) => m.width))) + 20;
  const top = Math.ceil(max(...text.map((m) => m.actualBoundingBoxAscent)));
  const height = top + Math.ceil(max(...text.map((m) => m.actualBoundingBoxDescent)));
  const gap = Math.round(height * 0.127);
  const H = rows.length * (height + gap) + 16;
  const wall = Math.round(height * 0.104);
  const { shell, lava } = (tile ??= joints());
  function face(c, texture, alpha = 1) {
    c.font = font;
    c.textAlign = 'center';
    c.globalAlpha = alpha;
    c.fillStyle = c.createPattern(texture, 'repeat');
    rows.forEach((t, i) => c.fillText(t, width / 2, top + 7 + (height + gap) * i));
    c.globalAlpha = 1;
  }
  const slab = paper(width + wall, H + wall, (c) => {
    c.translate(wall * 0.5, 0);
    c.font = font;
    c.textAlign = 'center';
    for (let y = wall; y > 0; y -= 3) {
      c.fillStyle = y === wall ? '#140812' : '#210914';
      rows.forEach((t, i) => c.fillText(t, width / 2 + y * 0.24, y + top + 7 + (height + gap) * i));
    }
    c.save();
    c.translate(wall * 0.24, wall);
    face(c, shell, 0.14);
    c.restore();
    c.strokeStyle = '#ee3a0e';
    c.lineWidth = 6;
    rows.forEach((t, i) => c.strokeText(t, width / 2, top + 8 + (height + gap) * i));
    c.strokeStyle = '#ffcd62';
    c.lineWidth = 3;
    rows.forEach((t, i) => c.strokeText(t, width / 2, top + 6 + (height + gap) * i));
    face(c, shell);
  });
  const light = paper(width, H, (c) => face(c, lava));
  return {
    slab,
    light,
    wall,
    dispose() {
      release(light);
      release(slab);
    },
  };
}
