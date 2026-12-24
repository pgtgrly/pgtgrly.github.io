// Poster letters, built from upright bars. W and H are the box, s is how thick the uprights are, b the crossbars. y goes down.
export function glyph(c, W, H, s, b = s * .82) {
  const p = new Path2D(), M = (...q) => { q.forEach((a, i) => i ? p.lineTo(a[0], a[1]) : p.moveTo(a[0], a[1])); p.closePath(); }, R = Math.min(W * .46, H * .24), r = Math.max(2, R - s * .72);
  const run = q => { q.forEach((a, i) => !i ? p.moveTo(a[0], a[1]) : a.length === 4 ? p.quadraticCurveTo(...a) : p.lineTo(a[0], a[1])); p.closePath(); };
  if (c === 'P' || c === 'R') { const h = H * (c === 'P' ? .56 : .53), n = s * .34;
    if (c === 'P') run([[0, 0], [W - R, 0], [W, 0, W, R], [W, h - R], [W, h, W - R, h], [s, h], [s, H], [0, H]]); else run([[0, 0], [W - R, 0], [W, 0, W, R], [W, h - R * .9], [W, h - b * .25, W - n, h - b * .1], [W, h + b * .2, W, h + R * .8], [W, H], [W - s, H], [W - s, h + b * .5 + r * .6], [W - s, h + b * .45, W - s - r * .6, h + b * .45], [s, h + b * .45], [s, H], [0, H]]);
    const k = c === 'P' ? h - b : h - b * .55; run([[s, b], [s, k], [W - s - r, k], [W - s, k, W - s, k - r], [W - s, b + r], [W - s, b, W - s - r, b]]); }
  else if (c === 'A') { const t = Math.min(s * .74, W * .4), e = y => (W / 2 - t) * (1 - y / H), i = y => e(y) + s * .98, y1 = H * .60, y2 = y1 + b, k = (W / 2 - t) / H, top = Math.max(b * 1.1, (W / 2 - t + s * .98 - W / 2) / k); M([W / 2 - t, 0], [W / 2 + t, 0], [W, H], [W - s * .98, H], [W - i(y2), y2], [i(y2), y2], [s * .98, H], [0, H]); if (top < y1 - 4) M([Math.min(i(top), W / 2 - 1), top], [i(y1), y1], [W - i(y1), y1], [Math.max(W - i(top), W / 2 + 1), top]); }
  else if (c === 'V') { const t = Math.min(s * .74, W * .4), y = H - Math.max(b * 1.3, (s * .98 - t) / ((W / 2 - t) / H) + b * .2), x = Math.min(W / 2 - .5, s * .98 + (W / 2 - t) * y / H); M([0, 0], [s * .98, 0], [x, y], [W - x, y], [W - s * .98, 0], [W, 0], [W / 2 + t, H], [W / 2 - t, H]); }
  else if (c === 'N') M([0, 0], [s * 1.02, 0], [W - s * .94, H * .60], [W - s * .94, 0], [W, 0], [W, H], [W - s * 1.02, H], [s * .94, H * .40], [s * .94, H], [0, H]);
  else if (c === 'G') { const a = H * .345, d = H * .56; run([[W, a], [W - s, a], [W - s, b + r], [W - s, b, W - s - r, b], [s + r, b], [s, b, s, b + r], [s, H - b - r], [s, H - b, s + r, H - b], [W - s - r, H - b], [W - s, H - b, W - s, H - b - r], [W - s, d + b * 1.05], [W * .47, d + b * 1.05], [W * .47, d], [W, d], [W, H - R], [W, H, W - R, H], [R, H], [0, H, 0, H - R], [0, R], [0, 0, R, 0], [W - R, 0], [W, 0, W, R]]); }
  else if (c === 'C') { const a = H * .36, d = H * .64; run([[W, a], [W - s, a], [W - s, b + r], [W - s, b, W - s - r, b], [s + r, b], [s, b, s, b + r], [s, H - b - r], [s, H - b, s + r, H - b], [W - s - r, H - b], [W - s, H - b, W - s, H - b - r], [W - s, d], [W, d], [W, H - R], [W, H, W - R, H], [R, H], [0, H, 0, H - R], [0, R], [0, 0, R, 0], [W - R, 0], [W, 0, W, R]]); }
  else if (c === 'T') M([0, 0], [W, 0], [W, b * 1.05], [W / 2 + s / 2, b * 1.05], [W / 2 + s / 2, H], [W / 2 - s / 2, H], [W / 2 - s / 2, b * 1.05], [0, b * 1.05]);
  else if (c === 'E') M([0, 0], [W, 0], [W, b], [s, b], [s, H / 2 - b * .5], [W * .9, H / 2 - b * .5], [W * .9, H / 2 + b * .5], [s, H / 2 + b * .5], [s, H - b], [W, H - b], [W, H], [0, H]);
  return p;
}
const WIDE = { P: 1, R: 1.03, A: 1.1, N: 1.06, V: 1.08, G: 1.2, C: 1, T: .96, E: .86 };
// a row of letters fitted to a width: [{ c, x, w }]
export function row(text, x, width, gap) { const L = [...text], sum = L.reduce((a, c) => a + WIDE[c], 0), u = (width - gap * (L.length - 1)) / sum; let at = x; return L.map(c => { const o = { c, x: at, w: WIDE[c] * u }; at += o.w + gap; return o; }); }
