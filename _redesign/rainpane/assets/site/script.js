/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// Handwriting: letters as lines for a fingertip, and no two of them quite alike.
import { clamp, mix } from './kit/shape.js';
import { of } from './hand.js';
import { tall, $ } from './page.js';

const GAP = 0.26; // between letters, when a capital is 1 high

// a number from -0.5 to 0.5 that is always the same for the same two
export const wobble = (i, j) => {
  const s = Math.sin(i * 12.9898 + j * 78.233) * 43758.5453;
  return s - Math.floor(s) - 0.5;
};
const wide = (line) => [...line].reduce((w, c) => w + of(c)[0] + GAP, -GAP);

// one letter with its left edge at x and its foot at y + size. tallness: letters of the name are stretched on a phone
export function letter(c, x, y, size, id, { width = 0.16, tallness = 1, lean = 1 } = {}) {
  const [w, lines] = of(c),
    turn = wobble(id, 1) * 0.1 * lean,
    big = 1 + wobble(id, 3) * 0.08 * lean,
    drop = wobble(id, 2) * 0.07 * size * lean;
  return lines.map((line, si) => {
    const p = [];
    let last = null;
    for (const to of line) {
      const n = last ? Math.max(1, Math.ceil(Math.hypot(to[0] - last[0], to[1] - last[1]) / 0.07)) : 1;
      for (let i = 1; i <= n; i++) {
        const f = i / n,
          lx = ((last ? mix(last[0], to[0], f) : to[0]) - w / 2) * big,
          ly = ((last ? mix(last[1], to[1], f) : to[1]) - 0.5) * big,
          a = p.length * 0.31 + id * 3 + si;
        p.push([
          x +
            (w / 2 + lx * Math.cos(turn) - ly * Math.sin(turn) + 0.1 * ly * lean + Math.sin(a) * 0.01) * size,
          y +
            drop +
            size *
              tallness *
              (1 - (0.5 + ly * Math.cos(turn) + lx * Math.sin(turn) + Math.cos(a * 1.3) * 0.009)),
        ]);
      }
      last = to;
    }
    return { p, w: size * width * (1 + wobble(id, si + 5) * 0.12) };
  });
}

// how high the lines of a heading may be in the room they have
function sizes(e, box, lines, name) {
  const all = Math.max(...lines.map(wide));
  if (!name) {
    const room = box.height / (lines.length + (lines.length - 1) * 0.36 + 0.22);
    return lines.map(() => Math.min(box.width / (all + 0.2), room, innerHeight * 0.19));
  }
  if (tall()) return lines.map((l) => Math.min(box.width / (wide(l) + 0.2), (box.height * 0.5) / 1.62));
  // on a wide pane the second line of the name moves to the right, over the small print
  const note = $('.note', e.parentElement).getBoundingClientRect(),
    beside = (box.right - note.right - 36) / wide(lines[1] || lines[0]);
  const h = Math.min(
    box.width / (wide(lines[0]) + 0.2),
    box.height / 2.62,
    Math.max(18, (note.top - box.top - 12) / 1.2),
    Math.max((note.top - box.top) / 2.62, beside),
  );
  return lines.map(() => h);
}

// a heading, written into the room that the page keeps for it: `data-write`, with | between its lines
export function heading(e) {
  const box = e.getBoundingClientRect(),
    [a, b, c] = e.dataset.write.split('|'),
    lines = c && (tall() || box.height < 82) ? [a + b, c] : [a, b, c].filter(Boolean), // three short lines are two long ones on a phone
    name = e.classList.contains('name'),
    stretched = name && tall(),
    high = sizes(e, box, lines, name),
    out = [];
  let y = box.top + high[0] * (name ? 0.1 : 0.12),
    id = lines[0].length;
  lines.forEach((line, li) => {
    const h = high[li],
      full = wide(line) * h;
    let x = box.left + h * 0.1;
    if (stretched) x = box.left + (box.width - full) / 2;
    else if (name) x = li ? box.right - full - h * 0.06 : box.left + h * 0.06;
    for (const c of line) {
      out.push(
        ...letter(c, x, y, h, ++id, {
          width: name ? 0.172 : clamp(h / 300, 0.116, 0.16),
          tallness: stretched ? 1.62 : 1,
        }),
      );
      x += (of(c)[0] + GAP) * h;
    }
    y += h * (stretched ? 1.92 : name ? 1.34 : 1.36);
  });
  return out;
}

// how far a finger travels along a line
export const length = (s) => {
  let l = 0;
  for (let i = 1; i < s.p.length; i++) l += Math.hypot(s.p[i][0] - s.p[i - 1][0], s.p[i][1] - s.p[i - 1][1]);
  return Math.max(l, s.w);
};
