/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
/* A reconnaissance strip reconstructed as an elevation model. The contours
   were surveyed in the morning. Fresh tyre impressions mark the current run. */
import {
  sin,
  cos,
  PI,
  TAU,
  atan2,
  min,
  ease,
  place,
  random,
  spray,
  wash,
  line,
  brush,
  oval,
} from './paintbox.js';
import {
  aqua,
  brass,
  bone,
  butter,
  night,
  bolt,
  ring,
  box,
  stripe,
  steel,
  rust,
  lamp,
  star,
  glass,
} from './workshop.js';

function bluff(c, x, y, w, h, a, r) {
  place(c, x, y, a, 1, () => {
    // One contour is projected at every clearing of the rock. Rescale the
    // line width, so the highest terrace keeps the same engraving as the foot.
    const g = new Path2D();
    const b = TAU * r();
    for (let j = 0; j < 54; j++) {
      const t = (TAU * j) / 54;
      const key = 0.83 + 0.189 * cos(3 * t + b) + 0.093 * sin(6 * t + b) + 0.085 * r();
      g.lineTo(cos(t) * w * key, sin(t) * h * key);
    }
    g.closePath();
    const print = (x, y, q, fill, edge, weight = 1.8) => {
      c.save();
      c.translate(x, y);
      c.scale(q, q);
      if (fill) brush(c, g, fill);
      if (edge) line(c, g, edge, weight / q);
      c.restore();
    };
    for (let i = 0; i < 5; i++) print(0, 0, 1.06 + i * 0.117, null, '#be643f80', 1.9);
    print(9, 29, 1.05, '#823b36aa');
    const inks = ['#d67129', '#862929', '#ef8631', '#b94f27', '#80312d', '#e56824', '#ffb553', '#ffd787'];
    for (let i = 0; i < inks.length; i++) {
      print(-i * h * 0.032, -i * h * 0.076, 1 - i * 0.087, inks[i], i % 2 ? '#732329' : '#ffa23e');
    }
    print(-h * 0.19, -h * 0.49, 0.284, null, '#ab4028', 3);
    print(-h * 0.2, -h * 0.54, 0.162, null, '#cf7036');
  });
}
function delta(c, r, x, y, start, span, depth) {
  const path = new Path2D();
  path.moveTo(x, y);
  let alpha = start;
  for (let i = 0; i < 12; i++) {
    alpha += r() * 0.51 - 0.26;
    x += (cos(alpha) * span) / 12;
    y += (sin(alpha) * span) / 12;
    path.lineTo(x, y);
    if (depth > 1 && (i === 4 || i === 8))
      delta(c, r, x, y, alpha + (i === 8 ? 0.634 : -0.51), span * 0.58, depth - 1);
  }
  line(c, path, '#a34e259b', depth * depth + 5);
  line(c, path, '#fff3bc', depth * depth + 1);
  if (depth > 2) line(c, path, '#54a8a8', depth * depth * 0.56);
}
function frame(c) {
  box(c, -525, -360, 1050, 727, 38, '#7c3628', night, 9);
  box(c, -528, -374, 1056, 720, 35, steel(c, -505, -365, 460, 358), night, 9);
  box(c, -490, -327, 980, 638, 19, '#332834', night, 8);
  box(c, -481, -317, 962, 620, 12, wash(c, -384, -329, 350, 386, '#fff4c7', '#fbcd78', '#f19349', '#ffd281'));
  c.save();
  c.clip();
  const r = random(946);
  for (let i = 0; i < 280; i++) {
    const x = r() * 980 - 490,
      y = r() * 655 - 327;
    const w = r() * 48;
    oval(c, x, y, w, r() * 2.5, '#ffefad61', -0.5);
  }
  delta(c, r, 55, 396, -1.7, 795, 4);
  for (const [x, y, a, w, h] of [
    [-502, -140, 0.081, 241, 204],
    [-88, -261, -0.26, 192, 65],
    [277, 88, -0.39, 215, 99],
    [521, -237, 1, 201, 155],
    [-145, 41, -0.42, 136, 75],
    [-364, 296, 0.47, 162, 92],
    [139, 323, 0.09, 242, 77],
  ])
    bluff(c, x, y, w, h, a, r);
  for (let i = 0; i < 11; i++)
    bluff(c, r() * 880 - 440, r() * 550 - 275, r() * 40 + 20, r() * 17 + 14, r() * 4, r);
  spray(c, r, 1600, -490, -327, 980, 654, '#9d422746', 2.3);
  c.strokeStyle = '#6533314d';
  c.lineWidth = 1.4;
  c.beginPath();
  for (let j = -5; j <= 5; j++) {
    c.moveTo(j * 90, -327);
    c.lineTo(j * 90, 337);
  }
  for (let j = -3; j <= 3; j++) {
    c.moveTo(-517, j * 90);
    c.lineTo(517, j * 90);
  }
  c.stroke();
  c.restore();
  for (const side of [-1, 1]) {
    c.save();
    if (side < 0) c.rotate(PI);
    for (let i = -18; i <= 18; i++) box(c, i * 23 - 3, -367, 4, i % 4 ? 12 : 23, 1, night);
    for (let i = -15; i <= 14; i++) box(c, 497, i * 19, i % 3 ? 11 : 19, 4, 1, night);
    bolt(c, -501, -344, 11, 0.6);
    bolt(c, 503, -344, 11, 0.7);
    c.restore();
  }
  box(c, -126, -383, 252, 40, 5, rust(c, 0, -383, 0, -342), night, 5);
  stripe(c, -104, -375, 208, 23);
}
function positions() {
  const count = document.querySelectorAll('.stories li').length;
  const landmarks = [
    [-366, 145],
    [-233, -159],
    [43, -73],
    [315, -178],
    [361, 186],
  ];
  if (count) return landmarks.slice(0, count);
  return [[0, 0]];
}
function journey(p, q) {
  const vx = q[0] - p[0],
    vy = q[1] - p[1],
    sign = vy > 0 ? 1 : -1;
  const path = [],
    track = new Path2D();
  for (let i = 0; i <= 72; i++) {
    const t = i / 72;
    const twist = sign * sin(TAU * t) * 0.113;
    const x = p[0] + vx * t + vy * twist,
      y = p[1] + vy * t - vx * twist;
    const a = atan2(vy - vx * sign * cos(TAU * t) * 0.113 * TAU, vx + vy * sign * cos(TAU * t) * 0.113 * TAU);
    path.push({ x, y, a });
    track.lineTo(x, y);
  }
  return { track, path };
}
function scaleModel(c) {
  for (const side of [-1, 1])
    for (let k = 0; k < 3; k++) {
      const x = k * 55 - 59,
        y = side * 57 - 14;
      box(c, x - 16, y, 38, 29, 6, night, night, 6);
      for (let m = 0; m < 4; m++) box(c, x - 13 + m * 8, y + 2, 4, 24, 2, '#7b807b');
    }
  box(c, -82, -41, 167, 85, 19, steel(c, -20, -43, 10, 55), night, 6);
  box(c, -68, -37, 91, 75, 4, '#16446b', night, 4);
  for (let j = 0; j < 5; j++) line(c, `M${j * 17 - 61}-35v70`, aqua, 1.5);
  box(c, 34, -32, 31, 64, 8, brass, night, 4);
  glass(c, 48, 0, 16);
  lamp(c, 72, 18, 5);
  lamp(c, 72, -18, 5);
}
function road(c, path, track) {
  line(c, track, '#ffeac4', 23);
  line(c, track, '#f1cd84', 17);
  c.save();
  c.setLineDash([7, 7]);
  for (const side of [-1, 1]) {
    const half = new Path2D();
    for (const p of path) half.lineTo(p.x - 7 * sin(p.a) * side, p.y + 7 * cos(p.a) * side);
    line(c, half, '#9d3c24', 4);
  }
  c.restore();
}
function pin(c, x, y, i) {
  ring(c, x + 3, y + 8, 39, '#662b2d99');
  ring(c, x, y, 36, night, butter, 5);
  ring(c, x, y, 31, null, aqua, 2);
  c.textAlign = 'center';
  c.font = '750 51px "Anek Latin",sans-serif';
  c.fillStyle = bone;
  c.fillText(String(i + 1), x, y + 18);
}
export function survey({ stamp }, k) {
  const sites = positions();
  const next = sites.map((site, i) => journey(site, sites[(i + 1) % sites.length]));
  const paper = stamp(1072, 784, k, (c) => {
    frame(c);
    next.forEach(({ path, track }) => road(c, path, track));
    sites.forEach(([x, y], i) => pin(c, x, y, i));
  });
  const scout = stamp(212, 168, k, scaleModel);
  return (c, t, step, when, still) => {
    paper(c);
    const position = step % sites.length;
    const { path } = next[position];
    const a = still ? 0.45 : 0.43 + 0.14 * sin(t * 0.8);
    const elapsed = when < 0 ? 0 : ease((t - when) / 1.31);
    // While moving to a new leg, leave no gap at the station.
    let chosen = path,
      q = a;
    if (!still && when >= 0 && elapsed < 1) {
      const progress = elapsed + a;
      if (progress < 1) {
        chosen = next[(position + sites.length - 1) % sites.length].path;
        q = progress;
      } else q = progress - 1;
    }
    const mark = chosen[min(72, Math.round(q * 72))];
    const [x, y] = sites[(position + 1) % sites.length];
    ring(c, x, y, 43 + 4 * sin(t * 4), null, night, 5);
    ring(c, x, y, 43 + 4 * sin(t * 4), null, aqua, 2.5);
    place(c, mark.x, mark.y, mark.a, 0.82, () => {
      oval(c, -12, 7, 98, 64, '#54253585');
      brush(c, 'M81-16L202-72L202 72L81 16Z', wash(c, 81, 0, 202, 0, '#ffffd579', '#ffffb900'));
      scout(c);
      star(c, 72, 17, 11 + 5 * sin(t * 6), bone);
    });
  };
}
