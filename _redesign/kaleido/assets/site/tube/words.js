/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// The words of a stop are solid, so the stones lie round them, and they are printed for the mirrors to repeat.
import { $ } from '../page.js';

// every word of an element, where it stands and in what face
function* printed(el) {
  const walk = document.createTreeWalker(el, NodeFilter.SHOW_TEXT),
    range = document.createRange();
  for (let n = walk.nextNode(); n; n = walk.nextNode()) {
    const p = n.parentElement;
    if (!n.data.trim() || p.closest('h1, .app:not([data-on])')) continue;
    const style = getComputedStyle(p);
    for (const { 0: text, index } of n.data.matchAll(/\S+/g)) {
      range.setStart(n, index);
      range.setEnd(n, index + text.length);
      const box = range.getBoundingClientRect();
      if (box.width) yield { text, box, style, link: p.tagName === 'A' };
    }
  }
}

export function wordsOf(w) {
  const { g } = w,
    pen = document.createElement('canvas').getContext('2d'),
    print = g.tex(4, 4, { bytes: true, mips: true });

  const size = (el) => {
    const box = el.getBoundingClientRect(),
      d = Math.min(1.5, w.dpr);
    w.print = [
      2 * Math.max(Math.abs(box.left - w.mid), Math.abs(box.right - w.mid)) + 20,
      2 * Math.max(Math.abs(box.top - w.my), Math.abs(box.bottom - w.my)) + 20,
    ].map(Math.ceil);
    const width = Math.ceil(w.print[0] * d),
      height = Math.ceil(w.print[1] * d);
    if (pen.canvas.width !== width) pen.canvas.width = width;
    if (pen.canvas.height !== height) pen.canvas.height = height;
    pen.resetTransform();
    pen.clearRect(0, 0, width, height);
    pen.setTransform(d, 0, 0, d, (w.print[0] / 2) * d, (w.print[1] / 2) * d);
  };
  // one word, with its line under it if it is a link
  const write = ({ text, box, style, link }) => {
    pen.font = `${style.fontStyle} ${style.fontWeight} ${style.fontSize} ${style.fontFamily}`;
    pen.fillStyle = style.color;
    if ('letterSpacing' in pen)
      pen.letterSpacing = style.letterSpacing === 'normal' ? '0px' : style.letterSpacing;
    const m = pen.measureText(text),
      up = m.fontBoundingBoxAscent,
      x = box.left - w.mid,
      y = box.top - w.my + (box.height - up - m.fontBoundingBoxDescent) / 2 + up;
    pen.fillText(text, x, y);
    if (!link) return;
    pen.globalAlpha = 0.7;
    pen.fillRect(x, y + 4, box.width, 1.3);
    pen.globalAlpha = 1;
  };
  const here = (box) => [box.left - w.mid, box.top - w.my, box.right - w.mid, box.bottom - w.my];
  const linesOf = (el) => {
    const lines = [];
    for (const one of printed(el)) {
      write(one);
      const [x, y, x1, y1] = here(one.box),
        last = lines.at(-1);
      if (last && Math.abs(last[1] - y) < 6 && x - last[2] < 40 && x > last[0]) {
        last[2] = x1;
        last[3] = Math.max(last[3], y1);
      } else lines.push([x, y, x1, y1]);
    }
    pen.strokeStyle = '#ffd98a';
    pen.lineWidth = 1.5;
    for (const b of $('button', el)) {
      const [x, y, x1, y1] = here(b.getBoundingClientRect());
      if (x1 === x) continue;
      lines.push([x, y, x1, y1]);
      pen.beginPath();
      pen.roundRect(x, y, x1 - x, y1 - y, 20);
      pen.stroke();
    }
    return lines;
  };

  return {
    print,
    read(i) {
      const el = w.ins[i];
      if (!el) return;
      size(el);
      const lines = linesOf(el);
      w.boxes = lines.map(([a, b, c, d]) => [a - 9, b - 1, c + 9, d + 1]);
      w.calm = [0, 0, 0, 0];
      if (lines.length) {
        const [a, b, c, d] = [0, 1, 2, 3].map((k) => Math[k < 2 ? 'min' : 'max'](...lines.map((l) => l[k])));
        w.calm = [(a + c) / 2, (b + d) / 2, (c - a) / 2, (d - b) / 2];
        // a stop with blocks of its own to keep clear says which. The others are one block
        const blocks = $('[data-solid]', el).map((e) => here(e.getBoundingClientRect()));
        // In landscape the hint moves to the left, above the last line.
        // Keep both columns clear all the way down the glass.
        if (blocks.length)
          w.boxes.push([
            a - 9,
            Math.min(...blocks.map((b) => b[1])) - 6,
            c + 9,
            Math.max(...blocks.map((b) => b[3])) + 6,
          ]);
        else w.boxes.push([a - 9, b - 2, c + 9, d + 9]);
      }
      w.homes = {};
      for (const s of $('[data-home]', el)) {
        const [x, y, x1, y1] = here(s.getBoundingClientRect());
        w.homes[s.dataset.home] = { x: (x + x1) / 2, y: (y + y1) / 2, w: x1 - x, h: y1 - y };
      }
      g.show(print, pen.canvas, true);
    },
  };
}
