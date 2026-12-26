/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// The words on the note are ordinary text. When the note bends, or the loupe is over them, the same words are drawn here into its ink.
const box = (e, base) => {
  const r = e.getBoundingClientRect();
  return [r.left - base.left, r.top - base.top, r.width, r.height];
};
export function setting(el) {
  // read where every line of a printed side sits, with the side laid flat
  const keep = el.style.transform;
  el.style.transform = 'none';
  const base = el.getBoundingClientRect(),
    out = [],
    walk = document.createTreeWalker(el, NodeFilter.SHOW_TEXT),
    r = document.createRange();
  for (const e of el.querySelectorAll('.go a, .go button')) {
    const s = getComputedStyle(e);
    if (s.display === 'none' || !e.offsetParent || e.closest('[inert]')) continue;
    out.push({
      box: box(e, base),
      fill: s.backgroundColor,
      line: s.borderTopColor,
      w: parseFloat(s.borderTopWidth),
    });
  }
  while (walk.nextNode()) {
    const n = walk.currentNode,
      p = n.parentElement,
      text = n.nodeValue;
    if (!text.trim() || p.closest('.vh, h1, [inert]') || !p.offsetParent) continue; // an app that is not shown is inert
    const s = getComputedStyle(p),
      font = `${s.fontStyle} ${s.fontWeight} ${s.fontSize} ${s.fontFamily}`,
      under = p.closest('a') && !p.closest('.go, .top') ? 1 : 0;
    let from = 0,
      top = null,
      last = null;
    const flush = (to) => {
      const w = text.slice(from, to).replace(/\s+/g, ' ').trimEnd();
      if (w.trim() && last)
        out.push({
          text: w.replace(/^ /, ''),
          font,
          color: s.color,
          x: last.x - base.left,
          y: last.top - base.top,
          h: last.h,
          w: last.right - last.x,
          under,
          size: parseFloat(s.fontSize),
          gap: s.letterSpacing,
        });
    };
    for (let i = 0; i < text.length; i++) {
      if (/\s/.test(text[i])) continue;
      let j = i;
      while (j < text.length && !/\s/.test(text[j])) j++;
      r.setStart(n, i);
      r.setEnd(n, j);
      const q = r.getClientRects()[0];
      if (!q) {
        i = j;
        continue;
      }
      if (top === null || Math.abs(q.top - top) > 4) {
        if (top !== null) flush(i);
        from = i;
        top = q.top;
        last = { x: q.left, top: q.top, h: q.height, right: q.right };
      } else last.right = q.right;
      i = j;
    }
    flush(text.length);
  }
  el.style.transform = keep;
  return out;
}
export function ink(c, items, x0, y0, k) {
  const g = c.getContext('2d');
  g.setTransform(1, 0, 0, 1, 0, 0);
  g.clearRect(0, 0, c.width, c.height);
  g.setTransform(k, 0, 0, k, -x0 * k, -y0 * k);
  g.textBaseline = 'alphabetic';
  for (const i of items) {
    if (i.box) {
      const [x, y, w, h] = i.box;
      if (!/, 0\)$|transparent/.test(i.fill)) {
        g.fillStyle = i.fill;
        g.fillRect(x, y, w, h);
      }
      if (i.w) {
        g.strokeStyle = i.line;
        g.lineWidth = i.w;
        g.strokeRect(x + i.w / 2, y + i.w / 2, w - i.w, h - i.w);
      }
      continue;
    }
    g.font = i.font;
    if ('letterSpacing' in g) g.letterSpacing = i.gap === 'normal' ? '0px' : i.gap;
    g.fillStyle = i.color;
    const m = g.measureText(i.text),
      a = m.fontBoundingBoxAscent,
      d = m.fontBoundingBoxDescent,
      y = i.y + i.h / 2 + (a - d) / 2;
    g.fillText(i.text, i.x, y);
    if (i.under) g.fillRect(i.x, y + i.size * 0.17, i.w, Math.max(1, i.size * 0.06));
  }
  return c;
}
