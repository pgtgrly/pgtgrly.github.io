/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// The black head, orange pronotum and two light organs distinguish the
// beetle from the longer, paler species one sees over the water.
import {
  backedBy,
  random,
  sin,
  cos,
  TAU,
  oval,
  min,
  max,
  paper,
  place,
  line,
  brush,
  wash,
  bloom,
  ease,
  dry,
  proof,
} from './paintbox.js';
import { shell, lamp } from './terraces.js';
import { font } from './faces.js';
import words from './words.js';

export function bug(c, x, y, a, k, t, flash, sign = 1) {
  place(c, x, y, a, k, () => {
    c.scale(sign, 1);
    const beat = 0.5 + 0.5 * sin(t * 25);
    const light = 0.44 + 0.46 * (0.5 + 0.5 * sin(t * 3.1)) + 0.32 * flash;
    lamp(c, -39, 7, 92 + light * 38, '#dcff36', min(1, light));
    for (const s of [-1, 1]) {
      line(c, 'M13 -1 Q36 4 21 35 L25 41', '#021529', 3.5);
      line(c, 'M6 1 Q4 18 ' + (s * 14 - 8) + ' 34l-7 1', '#05172a', 3.2);
      line(c, 'M32 -5 Q40 -21 ' + (54 + 11 * s) + ' ' + (-44 + 11 * s), '#04172a', 3.1);
      oval(c, 54 + 11 * s, -44 + 11 * s, 3.6, 3.6, '#a9693e', 0, '#07172c', 1.3);
    }
    place(c, 12, -5, -0.71 * beat - 0.19, 1, () => {
      brush(
        c,
        'M0 0C-27 7 -92 1 -90 -28C-79 -55 -33 -32 0 0Z',
        wash(c, 0, -26, -68, 0, '#c5fff29e', '#66abce7d'),
        '#bef2dd96',
        1.3,
      );
      line(c, 'M0 0Q-42 -7 -87 -26M-30 -7L-49 -30M-40 -12L-58 -6', '#c8ffff66', 1.4);
    });
    brush(
      c,
      'M15 -15C-4 -28 -59 -13 -64 4C-49 32 -7 32 18 7Z',
      wash(c, 12, -13, -40, 18, '#001226', '#285151', '#d9f721', '#ffff89'),
      '#082031',
      3.8,
    );
    oval(c, -39, 10, 22, 11, shell, 0.15);
    line(c, 'M-28 -4Q-18 4 -26 19M-45 -2Q-39 8 -44 18', '#879321', 2.1);
    oval(c, 33, -6, 17, 17, '#070c27', 0, '#00152a', 3);
    oval(c, 37, -11, 8, 8, '#163d56');
    oval(c, 40, -15, 3.2, 3.2, '#bcfaeb');
    oval(c, 18, -6, 17, 18, wash(c, 4, -21, 27, 10, '#fff37e', '#fb6728', '#ad252c'), 0, '#021825', 3);
    oval(c, 15, -1, 8, 6, '#501527');
    place(c, 10, -15, 0.44 + beat * 0.33, 1, () => {
      brush(
        c,
        'M3 3C-19 19 -84 3 -80 -13Q-44 -36 0 -12Z',
        wash(c, 0, -25, 0, 10, '#54adc3', '#133d66', '#050f30'),
        '#061029',
        3,
      );
      line(c, 'M-75 -12Q-44 -26 -6 -12M-64 -8Q-49 -5 -29 -7', '#a6ffce91', 2);
      oval(c, -29, -10, 5, 2, '#dfffe3ac');
    });
  });
}
// Cache the undisturbed characters and a sparse set of points on their strokes.
// Only the points which wander away from a letter are redrawn as sprites.
export function swarm(s, frame) {
  const w = frame.w,
    h = frame.h,
    portrait = w / h < 1.37;
  const text = words.name.trim().split(/\s+/);
  const lines = portrait && text.length > 1 ? [text[0], text.slice(1).join(' ')] : [words.name];
  const fontSize = min(224, h * (lines.length > 1 ? 0.347 : 0.61), w * 0.285);
  const scale = min(1.8, s.sharp, Math.sqrt((s.low ? 300000 : 840000) / (w * h)));
  const r = random(8130),
    lettered = proof(
      w,
      h,
      (c) => {
        c.font = font(fontSize, 900);
        const mx = max(...lines.map((l) => c.measureText(l).width));
        const size = fontSize * min(1, (w * 0.879) / mx);
        c.font = font(size, 900);
        c.textAlign = 'center';
        c.lineJoin = 'round';
        const height = size * 1.025;
        for (let j = 0; j < lines.length; j++) {
          const y = h * 0.49 + (j - (lines.length - 1) * 0.5) * height;
          const base = y + size * 0.337;
          c.strokeStyle = '#092441';
          c.lineWidth = size * 0.099;
          c.strokeText(lines[j], w / 2, base + size * 0.047);
          c.strokeStyle = '#859142';
          c.lineWidth = size * 0.053;
          c.strokeText(lines[j], w / 2, base + size * 0.032);
          c.strokeStyle = '#051f36';
          c.lineWidth = size * 0.044;
          c.strokeText(lines[j], w / 2, base);
          c.fillStyle = wash(
            c,
            0,
            y - 0.435 * size,
            0,
            y + 0.39 * size,
            '#fffdec',
            '#fffdb0',
            '#f9ff8b',
            '#cee957',
          );
          c.fillText(lines[j], w / 2, base);
        }
      },
      scale,
    );
  const col = lettered.getContext('2d').getImageData(0, 0, lettered.width, lettered.height).data;
  const tile = dry(lettered);
  const points = [],
    rw = tile.width;
  const full = s.low ? 105 : 275;
  for (let j = 0; j < full * 30 && points.length < full; j++) {
    const x = r() * w,
      y = r() * h;
    const i = 4 * (Math.floor(y * scale) * rw + Math.floor(x * scale));
    if (col[i + 1] < 205 || col[i + 3] < 245) continue;
    points.push({ x, y, a: r() * TAU, b: r(), size: 0.4 + r() ** 2 * 1.46 });
  }
  for (let i = 0; i < (s.low ? 12 : 46); i++) {
    const x = r() * w,
      y = (0.048 + r() * 0.915) * h;
    points.push({ x, y, a: r() * TAU, b: r(), size: 0.87 + r() ** 2 * 1.35, roam: true });
  }
  const globe = paper(52, 52, (q) => lamp(q, 26, 26, 25, '#f7fc53'));
  function draw(c, t, age) {
    const unfold = ease(age * 2.56) * (1 - ease((age - 0.48) * 0.86));
    const k = min(1.5, max(0.78, w / 704));
    c.save();
    c.translate(-w / 2, -h / 2);
    const width = w * 0.59;
    const pool = bloom(c, w / 2, h * 0.5, width, '#345c488a', '#12294f57', '#08192900');
    c.fillStyle = pool;
    c.fillRect(0, 0, w, h);
    const alpha = c.globalAlpha;
    c.globalAlpha = alpha * (1 - unfold * 0.47);
    c.drawImage(tile, 0, 0, w, h);
    for (const p of points) {
      const phase = p.a + t * 1.91;
      const spark = 0.5 + 0.5 * sin(phase * 1.39);
      const distance =
        (p.roam ? 4 : 1) * (2.35 + 3.1 * p.b) * (1 + sin(phase)) + unfold * min(w, h) * (0.1 + 0.29 * p.b);
      const x = p.x + distance * cos(phase),
        y = p.y + distance * sin(phase);
      const z = k * p.size * (5 + spark * 6 + unfold * 4);
      c.globalAlpha = alpha * (0.043 + 0.957 * spark * spark);
      c.drawImage(globe, x - z, y - z, z * 2, z * 2);
    }
    c.globalAlpha = alpha;
    const travel = t * 0.47;
    const span = min(w, h);
    const fly = (dir) => {
      const a = travel + (dir < 0 ? 1.7 : 0);
      const x = w * (0.5 + dir * 0.269 + 0.093 * cos(a));
      const y = h * (0.5 + dir * (portrait ? 0.391 : 0.326)) + 0.031 * span * sin(a * 2.73);
      const z = min(0.82, span / (portrait ? 547 : 738)) * (0.98 + 0.11 * cos(a));
      bug(c, x, y, dir * (0.28 + cos(a) * 0.17), z, t + dir * 0.676, unfold, -dir);
    };
    fly(1);
    fly(-1);
    c.restore();
  }
  return backedBy(draw, tile, globe);
}
