/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// The studio's two characters as flat shapes, for designs that draw, print, cut or ink instead of lighting a model.
//
//   draw(ctx, 'robot', { x, y, height, pose: 'wave', time, skin, flip })   feet at x, y on a canvas
//   svg('fetch', { pose: 'sit', skin })                                     the same as SVG markup, in a box of its own
//   shapes('robot', 'mug', time)                                            the list of shapes, to draw your own way
//
// A shape is { part, role, d } to fill, or { part, role, d, line } to stroke. `role` names a colour in the skin.
export const ROBOT = {
  shell: '#f08a32',
  dark: '#b4531f',
  light: '#ffb861',
  belly: '#ffd68c',
  screen: '#10161f',
  glow: '#d6f2d0',
  lamp: '#9fe0ae',
  steel: '#6f8380',
  sole: '#263f45',
  mug: '#ece4d0',
  coffee: '#55301f',
};
export const FETCH = {
  shell: '#d3d4b6',
  light: '#f7f0cf',
  body: '#23595c',
  ear: '#2d7f78',
  joint: '#8b9482',
  screen: '#10161f',
  glow: '#d6f2d0',
  nose: '#5d7773',
  collar: '#e67a2b',
  tail: '#4aa186',
  tip: '#a9e3bc',
  paw: '#ece4c6',
};
export const BOX = { robot: [100, 130], fetch: [122, 96] }; // width and height; feet stand on the bottom edge

const n = (v) => +v.toFixed(2);
const block = (x, y, w, h, r) =>
  `M${n(x + r)} ${n(y)}h${n(w - 2 * r)}a${r} ${r} 0 0 1 ${r} ${r}v${n(h - 2 * r)}a${r} ${r} 0 0 1 ${-r} ${r}h${n(2 * r - w)}a${r} ${r} 0 0 1 ${-r} ${-r}v${n(2 * r - h)}a${r} ${r} 0 0 1 ${r} ${-r}z`;
const oval = (x, y, a, b = a) =>
  `M${n(x - a)} ${n(y)}a${a} ${b} 0 1 0 ${2 * a} 0a${a} ${b} 0 1 0 ${-2 * a} 0z`;
const line = (...p) => 'M' + p.map(([x, y]) => `${n(x)} ${n(y)}`).join('L');
const from = ([x, y], angle, length) => [x + Math.sin(angle) * length, y + Math.cos(angle) * length]; // 0 hangs straight down

// arms: the angle at the shoulder and at the elbow, away from hanging straight down
const RAISED = 1.8; // an arm lifted higher than this is longer, and passes in front of the head
const ARMS = {
  stand: () => [
    [0.25, 0.05],
    [0.25, 0.05],
  ],
  wave: (t) => [
    [0.25, 0.05],
    [1.9, 2.55 + Math.sin(t * 7) * 0.4],
  ],
  cheer: () => [
    [1.95, 2.8],
    [1.95, 2.8],
  ],
  point: () => [
    [0.25, 0.05],
    [1.6, 1.6],
  ],
  mug: () => [
    [0.25, 0.05],
    [0.55, 1.75],
  ],
  sit: () => [
    [0.7, 0.35],
    [0.55, 1.75],
  ],
  sleep: () => [
    [0.3, -0.35],
    [0.3, -0.35],
  ],
};
const EYES = { wave: 'happy', cheer: 'happy', bow: 'happy', sleep: 'shut' };

function robot(pose, t) {
  const out = [];
  const add = (part, role, d, width) => out.push(width ? { part, role, d, line: width } : { part, role, d });
  const low = pose === 'sit' || pose === 'sleep' ? 9 : 0;
  const hop = pose === 'cheer' ? Math.abs(Math.sin(t * 6)) * 6 : 0;
  const y = low - hop;
  const nod = pose === 'sleep' ? 5 : 0;
  // legs
  if (low) for (const s of [-1, 1]) add('leg', 'dark', line([50 + s * 9, 120], [50 + s * 19, 123]), 10);
  else for (const s of [-1, 1]) add('leg', 'dark', block(50 + s * 9.5 - 5, 111 + y, 10, 12, 3));
  for (const s of [-1, 1]) {
    const x = 50 + s * (low ? 23 : 10.5);
    add('foot', 'shell', block(x - 8.5, (low ? 116 : 118) - hop, 17, 10, 4.5));
    add('foot', 'sole', block(x - 8.5, (low ? 124 : 126) - hop, 17, 3.4, 1.5));
  }
  // body
  add('neck', 'steel', block(43, 81 + y, 14, 9, 2));
  add('body', 'shell', block(31, 87 + y, 38, 29, 12));
  add('body', 'belly', oval(50, 101 + y, 11, 11.5));
  add('body', 'lamp', block(48, 96 + y, 4, 9.5, 1.5));
  // arms
  const arm = ([a, b], i) => {
    const long = a > RAISED ? 1.4 : 1;
    const s = i ? 1 : -1;
    const shoulder = [50 + s * 19, 94 + y];
    const elbow = from(shoulder, a * s, 11 * long);
    const hand = from(elbow, b * s, 11 * long);
    add('arm', 'dark', oval(...shoulder.map(n), 6));
    add('arm', 'shell', line(shoulder, elbow, hand), 8.5);
    add('arm', 'steel', oval(...elbow.map(n), 4));
    if (i && (pose === 'mug' || pose === 'sit')) {
      const [hx, hy] = hand;
      add('mug', 'mug', `M${n(hx + 9)} ${n(hy - 8)}a5 5 0 0 1 0 10`, 2.6);
      add('mug', 'mug', block(hx - 7, hy - 12, 16, 17, 2.5));
      add('mug', 'coffee', block(hx - 5.4, hy - 12, 12.8, 2.8, 1.2));
    }
    add('arm', 'light', oval(...hand.map(n), 6.4));
  };
  const arms = (ARMS[pose] ?? ARMS.stand)(t);
  arms.forEach((a, i) => a[0] <= RAISED && arm(a, i));
  // head
  const h = y + nod;
  const sway = Math.sin(t * 1.7) * 1.2;
  add('antenna', 'steel', `M32 ${n(33 + h)}Q31 ${n(24 + h)} ${n(27 + sway)} ${n(13 + h)}`, 3);
  add('antenna', 'shell', block(20.5 + sway, 2 + h, 12, 12, 3));
  add('antenna', 'light', block(22.5 + sway, 4 + h, 5, 5, 1.5));
  for (const s of [-1, 1]) {
    add('head', 'dark', oval(50 + s * 37, 58 + h, 9.5, 11.5));
    add('head', 'light', oval(50 + s * 40, 58 + h, 5, 6.5));
    add('head', 'steel', oval(50 + s * 42, 58 + h, 2, 2.4));
  }
  add('head', 'shell', block(14, 30 + h, 72, 54, 17));
  add('head', 'light', block(22, 36 + h, 56, 42, 9));
  add('screen', 'screen', block(26, 40 + h, 48, 34, 6));
  add('screen', 'steel', block(45, 69 + h, 10, 2.4, 1.1));
  const look = EYES[pose] ?? (t % 4.2 > 4.05 ? 'shut' : 'open');
  for (const x of [38, 62]) {
    if (look === 'open') add('eyes', 'glow', block(x - 3.3, 47 + h, 6.6, 17, 1.6));
    if (look === 'happy') add('eyes', 'glow', line([x - 5, 58 + h], [x, 52 + h], [x + 5, 58 + h]), 3.4);
    if (look === 'shut') add('eyes', 'glow', block(x - 5.5, 56 + h, 11, 2.8, 1.3));
  }
  arms.forEach((a, i) => a[0] > RAISED && arm(a, i));
  return out;
}

function fetch(pose, t) {
  const out = [];
  const add = (part, role, d, width) => out.push(width ? { part, role, d, line: width } : { part, role, d });
  const step = pose === 'trot' ? Math.sin(t * 9) * 0.6 : 0;
  const tip = { sit: 0.42, bow: -0.36, sniff: -0.12 }[pose] ?? 0; // the back leans up or down towards the head
  const drop = { sleep: 22, bow: 6, sit: 2 }[pose] ?? 0;
  const at = (x, y) => {
    // turn the body about its back end
    const [cx, cy] = [36, 52 + drop];
    const [c, s] = [Math.cos(-tip), Math.sin(-tip)];
    return [cx + (x - 36) * c - (y - 52) * s, cy + (x - 36) * s + (y - 52) * c];
  };
  const wag = Math.sin(t * (pose === 'bow' ? 14 : 5)) * (pose === 'sleep' ? 0 : 5);
  // tail
  const root = at(29, 46);
  const end = pose === 'sleep' ? [10, 76] : [root[0] - 15 + wag, root[1] - 29];
  add(
    'tail',
    'tail',
    `M${root.map(n).join(' ')}Q${n(root[0] - 16)} ${n(root[1] - 3)} ${end.map(n).join(' ')}`,
    5,
  );
  add('tail', 'tip', oval(...end.map(n), 4.2));
  // legs, the far pair first
  const leg = (x, angle, far) => {
    const top = at(x, 58);
    const foot =
      pose === 'sleep'
        ? [top[0] + 14, 91]
        : pose === 'bow' && x > 50
          ? [top[0] + 17, 91]
          : pose === 'sit' && x < 50
            ? [top[0] + 13, 91]
            : [top[0] + Math.sin(angle) * 20, 91 - Math.abs(Math.sin(angle)) * 4];
    add('leg', far ? 'joint' : 'shell', line(top, foot), 6);
    add('leg', far ? 'joint' : 'paw', block(foot[0] - 4, foot[1] - 3.5, 14, 8, 3));
  };
  leg(41, -step, true);
  leg(73, step, true);
  // body
  const body = [at(38, 53), at(72, 53)];
  add('body', 'body', line(...body), 24);
  add('body', 'shell', line(at(36, 45), at(70, 45)), 12);
  leg(35, step, false);
  leg(67, -step, false);
  const hip = at(35, 55).map(n);
  add('body', 'joint', line([hip[0] - 5, hip[1]], [hip[0] + 5, hip[1]]), 4);
  add('body', 'joint', line([hip[0], hip[1] - 5], [hip[0], hip[1] + 5]), 4);
  add('body', 'tip', block(at(56, 55)[0] - 2, at(56, 55)[1] - 2, 4.4, 4.4, 1));
  // neck and head
  const [nx, ny] = at(77, 46);
  const hx = nx + ({ sleep: 6, sniff: 9 }[pose] ?? 2) - 70;
  const hy = ny - 38 + ({ sleep: 14, sniff: 40 }[pose] ?? 0);
  add('neck', 'body', line([nx - 3, ny + 2], [78 + hx, 32 + hy]), 13);
  add(
    'neck',
    'collar',
    pose === 'sniff' ? line([nx - 1, ny + 14], [nx + 10, ny + 7]) : line([nx - 5, ny - 6], [nx + 8, ny + 1]),
    5,
  );
  add('antenna', 'joint', line([84 + hx, 12 + hy], [84 + hx, 4 + hy]), 2.4);
  add('antenna', 'collar', block(79.5 + hx, -3 + hy, 9, 9, 2));
  add('head', 'body', block(88 + hx, 33 + hy, 18, 6.5, 3));
  add('head', 'shell', block(66 + hx, 9 + hy, 32, 29, 8.5));
  add('head', 'light', block(69 + hx, 9 + hy, 27, 6.5, 3));
  add('head', 'light', block(88 + hx, 24 + hy, 22, 11.5, 4.5));
  add('head', 'nose', oval(108.5 + hx, 25 + hy, 3.4, 3));
  add('screen', 'screen', block(77 + hx, 15 + hy, 21, 13, 3.4));
  const look = EYES[pose] ?? ((t + 1.3) % 3.6 > 3.45 ? 'shut' : 'open');
  for (const x of [83 + hx, 92 + hx]) {
    if (look === 'open') add('eyes', 'glow', block(x - 1.7, 17.5 + hy, 3.4, 8, 1));
    if (look === 'happy')
      add('eyes', 'glow', line([x - 2.6, 23 + hy], [x, 19.6 + hy], [x + 2.6, 23 + hy]), 2);
    if (look === 'shut') add('eyes', 'glow', block(x - 2.8, 21.5 + hy, 5.6, 1.8, 0.8));
  }
  add('ear', 'ear', block(63 + hx, 11 + hy, 11, 22, 5));
  add('ear', 'collar', oval(70 + hx, 13.5 + hy, 2));
  return out;
}

const DRAW = { robot, fetch };
const SKIN = { robot: ROBOT, fetch: FETCH };
export const shapes = (who, pose = 'stand', time = 0) => DRAW[who](pose, time);

export function draw(
  ctx,
  who,
  { x = 0, y = 0, height = 100, pose = 'stand', time = 0, skin = {}, flip = false } = {},
) {
  const [w, h] = BOX[who];
  const s = height / h;
  const tone = { ...SKIN[who], ...skin };
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(flip ? -s : s, s);
  ctx.translate(-w / 2, -h);
  ctx.lineCap = ctx.lineJoin = 'round';
  for (const q of shapes(who, pose, time)) {
    const p = new Path2D(q.d);
    if (q.line) {
      ctx.lineWidth = q.line;
      ctx.strokeStyle = tone[q.role];
      ctx.stroke(p);
    } else {
      ctx.fillStyle = tone[q.role];
      ctx.fill(p);
    }
  }
  ctx.restore();
}

export function svg(who, { pose = 'stand', time = 0, skin = {} } = {}) {
  const tone = { ...SKIN[who], ...skin };
  const [w, h] = BOX[who];
  const one = ({ part, role, d, line: width }) =>
    `<path class="${part} ${role}" d="${d}" ${width ? `fill="none" stroke="${tone[role]}" stroke-width="${width}" stroke-linecap="round" stroke-linejoin="round"` : `fill="${tone[role]}"`}/>`;
  return `<svg viewBox="0 -4 ${w} ${h + 4}" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">${shapes(who, pose, time).map(one).join('')}</svg>`;
}
