/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// Reads the page and makes one draft of it: how long the cloth is, where the labels are sewn, and where the big words are woven in.
import { Draft } from './draft.js';
import { CLOTHS } from './cloths.js';
import { tiles, guest } from './speller.js';

const all = (s, e = document) => [...e.querySelectorAll(s)];
const light = (h) => [1, 3, 5].map((i) => Math.pow(parseInt(h.slice(i, i + 2), 16) / 255, 2.2));
const at = (e) => {
  const b = e.getBoundingClientRect();
  return { x: b.left, y: b.top + scrollY, w: b.width, h: b.height };
};

/* the words of a heading, each where the page has set it, in threads from the top of its cloth */
function wordsIn(el, y0, pitch) {
  const out = [];
  for (const h of all('.woven', el)) {
    const cs = getComputedStyle(h),
      size = parseFloat(cs.fontSize) / pitch,
      font = `${cs.fontWeight} ${size}px ${cs.fontFamily}`,
      walk = document.createTreeWalker(h, NodeFilter.SHOW_TEXT),
      x = document.createElement('canvas').getContext('2d');
    x.font = font;
    const m = x.measureText('Hg'),
      up = m.fontBoundingBoxAscent ?? size * 0.9,
      down = m.fontBoundingBoxDescent ?? size * 0.2;
    for (let n; (n = walk.nextNode());)
      for (const g of n.data.matchAll(/\S+/g)) {
        const R = document.createRange();
        R.setStart(n, g.index);
        R.setEnd(n, g.index + g[0].length);
        const b = R.getBoundingClientRect();
        out.push({
          text: g[0],
          font,
          size,
          x: b.left / pitch,
          y: (b.top + scrollY - y0 + b.height / 2) / pitch + (up - down) / 2,
        });
      }
  }
  return out;
}

/* what each cloth wants to know besides its words */
const MORE = {
  name(e, box) {
    const n = box('.name'),
      gap = n.h * 0.1;
    e.edge = e.narrow ? 11 : 38;
    e.name = {
      ...{ x: n.x, y: n.y, w: n.w, gap },
      h: (n.h - gap) / 2 - 1,
      t: Math.max(4, n.w * (e.narrow ? 0.046 : 0.0315)),
    };
  },
  studio(e, box, w) {
    const mid = (b) => [b.x + b.w / 2, b.y + b.h / 2],
      g = box('.guest');
    e.art = box('.art');
    e.row = box('.tiles');
    e.spark = mid(box('.spark'));
    e.tile = Math.min(e.row.w / (tiles.length * 1.1 || 1), e.row.h);
    e.row.h = Math.min(e.row.h, tiles.length ? e.tile : e.row.h);
    e.blur = Math.min(1.6, e.tile / 26);
    e.sway = e.narrow ? 0.5 : 1;
    e.guest = guest === 'fizz' && g ? [...mid(g), g.h / 2.8] : null;
    e.crew = { robot: box('.robot'), dog: box('.dog') };
    e.card = w.fuse.card;
  },
};

/* the end of silk over an inner page, with one word in it or none */
function band(w) {
  const { canvas, phone, pitch } = w,
    word = canvas.dataset.word,
    nx = Math.ceil(w.W / pitch) + 1;
  w.END = canvas.clientHeight - (phone ? 66 : 84);
  const ny = Math.ceil(w.END / pitch),
    wide = Math.min(nx * (phone ? 0.68 : 0.8), ny * 1.75),
    high = Math.min(ny * 0.5, wide * (phone ? 0.42 : 0.34));
  w.D = new Draft(nx, ny);
  w.parts = [];
  w.spinner.labels = [];
  CLOTHS.name(w.D, 0, ny, {
    ...{ nx, narrow: phone, edge: phone ? 10 : 30, word: word || ' ' },
    name: word
      ? {
          x: (nx - wide) / 2,
          y: (ny - high) * 0.56,
          w: wide,
          h: high,
          t: high * (phone ? 0.145 : 0.2),
          gap: 0,
        }
      : { x: -900, y: 0, w: 1, h: 1, t: 1, gap: 0 },
  });
}

export function read(w) {
  if (w.band) return band(w);
  const { gl, phone } = w,
    cloths = all('.cloth'),
    most = Math.min(8192, gl.getParameter(gl.MAX_TEXTURE_SIZE));
  // Read the full length inside the moving edge, not the clipped box.
  const page = at(document.querySelector('main'));
  w.start = page.y;
  w.END = page.y + page.h;
  if (w.END / w.pitch > most) w.pitch = w.END / most + 0.01;
  const { pitch } = w,
    nx = Math.ceil(w.W / pitch) + 1,
    ny = Math.ceil(w.END / pitch),
    tops = [...cloths.map((c) => Math.round(at(c).y / pitch)), ny];
  w.D = new Draft(nx, ny);
  w.parts = cloths.map((el, k) => {
    const y0 = tops[k],
      kind = el.dataset.cloth,
      e = { nx, narrow: phone, words: wordsIn(el, y0 * pitch, pitch), kind, y0, n: tops[k + 1] - y0 },
      box = (s) => {
        const h = el.querySelector(s);
        if (!h) return null;
        const z = at(h);
        return { x: z.x / pitch, y: z.y / pitch - y0, w: z.w / pitch, h: z.h / pitch };
      };
    MORE[kind]?.(e, box, w);
    CLOTHS[kind](w.D, y0, e.n, e);
    return e;
  });
  w.spinner.labels = all('.label').map((el) => ({
    ...at(el),
    c: light(el.dataset.c || '#efe4cc'),
    k: +(el.dataset.k || 0),
  }));
}
