/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// Writing: every word on the page stays where the browser has set it, unseen, and is written on the sheet in the same place.
// Headings are written stroke by stroke in the brush alphabet; reading text is set from the brush typeface.
import { span } from './paint.js';
import { body } from './faces.js';
import { $$, MOODS, page } from './page.js';

// each run of text gets a wrapper, so that it can be hidden and measured. The name has its own (`big1`): it is painted, not set
export function wrap(section) {
  const walk = document.createTreeWalker(section, NodeFilter.SHOW_TEXT),
    texts = [];
  while (walk.nextNode()) if (walk.currentNode.data.trim()) texts.push(walk.currentNode);
  for (const n of texts) {
    if (n.parentElement.closest('.vh')) continue;
    const e = document.createElement('span');
    e.className = n.parentElement.closest('h1') ? 'pr big1' : 'pr';
    // The sheet carries the ink. Keep its text selectable in the same place.
    e.setAttribute('data-painted', '');
    n.replaceWith(e);
    e.append(n);
  }
}
// the runs of a section that are to be written
export const runs = (el) => $$('.pr:not(.big1)', el);

// S takes the strokes, and bareS the ones that are left white in a wash. `width`, `height` are the picture's, and `k` how many
// of its dots make one on the page. Hands back what was set from the typeface: [canvas, is it white?]
export const write = (pieces, S, bareS, { width, height, k }, reuse = []) => {
  const M = MOODS[page.mood],
    cvs = {},
    get = (b) =>
      (cvs[b] ||= (() => {
        const c = reuse.pop() || document.createElement('canvas');
        if (c.width !== width) c.width = width;
        if (c.height !== height) c.height = height;
        const g = c.getContext('2d');
        g.resetTransform();
        g.clearRect(0, 0, width, height);
        g.scale(k, k);
        return g;
      })()),
    r = document.createRange(),
    lines = new Map();
  let sd = 3;
  for (const e of pieces) {
    const box = e.parentElement,
      cs = getComputedStyle(box),
      size = parseFloat(cs.fontSize),
      bare = !!e.closest('.night'),
      br = e.closest('[data-brush]'),
      n = e.firstChild,
      t = n.data,
      col = box.closest('a, button') ? M.acc : M.ink;
    if (cs.display === 'none' || !e.getClientRects().length) continue;
    for (const m of t.matchAll(/\S+/g)) {
      r.setStart(n, m.index);
      r.setEnd(n, m.index + m[0].length);
      const b = r.getBoundingClientRect();
      if (!b.width) continue;
      const y = b.top + (b.height * 900) / 1220,
        a = box.closest('a, button');
      if (a) {
        const key = lines.get(a) || lines.set(a, []).get(a),
          l = key.find((l) => Math.abs(l.y - y) < size * 0.4);
        if (l) {
          l.x1 = b.right;
        } else key.push({ x0: b.left, x1: b.right, y, size, bare });
      }
      if (br) {
        const nat = span(m[0], size),
          track = (((b.width - nat) / m[0].length) * 100) / size,
          T = bare ? bareS : S;
        T.write(m[0], b.left, y, size, {
          c: a ? M.ACC : M.INK,
          weight: +br.dataset.brush,
          dry: 0.5,
          con: 1.25,
          track,
          seed: sd++,
          wander: 0.8,
          slant: 0.04,
        });
      } else {
        const g = get(bare ? 'bare' : 'ink');
        g.fillStyle = bare ? '#fff' : col;
        g.font = `${cs.fontWeight} ${size}px Brush, ${body}`;
        g.fillText(m[0], b.left, y);
        if (bare) {
          g.lineWidth = 0.7;
          g.strokeStyle = '#fff';
          g.strokeText(m[0], b.left, y);
        }
      }
    }
  }
  // a link has a line brushed under it; a button has a loop drawn round it
  for (const [a, ls] of lines) {
    const T = ls[0].bare ? bareS : S,
      c = ls[0].bare ? [9, 9, 9] : M.ACC;
    if (a.tagName === 'BUTTON') {
      const l = ls[0],
        x0 = l.x0 - l.size * 0.75,
        x1 = l.x1 + l.size * 0.75,
        cx = (x0 + x1) / 2,
        rx = (x1 - x0) / 2,
        cy = l.y - l.size * 0.27,
        ry = l.size * 1.02,
        p = [];
      for (let i = 0; i <= 18; i++) {
        const an = -2.5 + (i / 18) * 6.75,
          sq =
            1 /
            Math.pow(Math.pow(Math.abs(Math.cos(an)), 3.2) + Math.pow(Math.abs(Math.sin(an)), 3.2), 1 / 3.2);
        p.push([
          cx + Math.cos(an) * rx * sq * (1 + 0.02 * Math.sin(i)),
          cy + Math.sin(an) * ry * sq + Math.sin(an * 0.5 + 1) * ry * 0.1,
          0.35 + 0.6 * Math.abs(Math.sin(i * 0.35 + 0.6)),
        ]);
      }
      T.stroke(p, { w: l.size * 0.17, c, dry: 0.75, seed: sd++ });
    } else
      for (const l of ls) {
        const d = l.x1 - l.x0,
          y = l.y + l.size * 0.24;
        T.stroke(
          [
            [l.x0 - l.size * 0.1, y + 1, 0.3],
            [l.x0 + d * 0.3, y - l.size * 0.02, 0.7],
            [l.x0 + d * 0.75, y + l.size * 0.03, 0.5],
            [l.x1 + l.size * 0.12, y - l.size * 0.02, 0.1],
          ],
          { w: l.size * 0.13, c, dry: 0.9, seed: sd++ },
        );
      }
  }
  return [cvs.ink && [cvs.ink.canvas, 0], cvs.bare && [cvs.bare.canvas, 1]].filter(Boolean);
};
