// Takes the words of a stop exactly where the browser has set them and draws them as white on black, so that the room can carry them as paint.
export function paintWords(cv, copy, W, H, k = 1.5) {
  const w = Math.round(W * k),
    h = Math.round(H * k);
  if (cv.width !== w || cv.height !== h) {
    cv.width = w;
    cv.height = h;
  }
  const x = cv.getContext('2d');
  x.setTransform(1, 0, 0, 1, 0, 0);
  x.fillStyle = '#000';
  x.fillRect(0, 0, w, h);
  x.setTransform(k, 0, 0, k, 0, 0);
  x.fillStyle = x.strokeStyle = '#fff';
  x.textBaseline = 'alphabetic';
  const walk = document.createTreeWalker(copy, NodeFilter.SHOW_TEXT),
    range = document.createRange(),
    cs = new Map(),
    css = (e) => cs.get(e) || (cs.set(e, getComputedStyle(e)), cs.get(e));
  for (const b of copy.querySelectorAll('button')) {
    const r = b.getBoundingClientRect();
    if (r.width < 2) continue;
    x.fillRect(r.left, r.top, r.width, r.height);
  }
  while (walk.nextNode()) {
    const t = walk.currentNode,
      e = t.parentElement;
    if (!t.data.trim() || e.closest('.vh')) continue;
    const s = css(e);
    if (s.display === 'none' || s.visibility === 'hidden') continue;
    const inv = e.closest('button');
    x.font = `${s.fontStyle} ${s.fontWeight} ${s.fontSize} ${s.fontFamily}`;
    if ('letterSpacing' in x) x.letterSpacing = s.letterSpacing === 'normal' ? '0px' : s.letterSpacing;
    x.fillStyle = inv ? '#000' : '#fff';
    const a = e.closest('a'),
      m = x.measureText('Hg'),
      up = m.fontBoundingBoxAscent,
      all = up + m.fontBoundingBoxDescent;
    for (const q of t.data.matchAll(/\S+/g)) {
      range.setStart(t, q.index);
      range.setEnd(t, q.index + q[0].length);
      const rs = range.getClientRects();
      if (!rs.length) continue;
      const r = rs[0],
        y = r.top + (r.height - all) / 2 + up;
      x.fillText(q[0], r.left, y);
      if (a) {
        const px = parseFloat(s.fontSize),
          last = q.index + q[0].length >= t.data.trimEnd().length;
        x.fillRect(r.left, y + px * 0.13, r.width + (last ? 0 : px * 0.24), Math.max(1.2, px * 0.07));
      }
    }
  }
}
