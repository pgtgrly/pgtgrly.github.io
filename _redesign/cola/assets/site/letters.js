// The ten letters, as strokes of one width with round ends: the shape a glass cutter would scratch.
const A = (cx, cy, rx, ry, a, b, n = 26) => Array.from({ length: n + 1 }, (_, i) => { const g = (a + (b - a) * i / n) * Math.PI / 180; return [cx + Math.cos(g) * rx, cy - Math.sin(g) * ry]; });
// x across, y down from 0 at the top of a capital to 1 on the line
const G = {
  P: [.62, [[.0, 1], [.0, 0], [.32, 0], ...A(.32, .30, .30, .30, 90, -90), [.0, .60]]],
  R: [.66, [[.0, 1], [.0, 0], [.33, 0], ...A(.33, .285, .30, .285, 90, -90), [.0, .57]], [[.34, .57], [.66, 1]]],
  A: [.78, [[.0, 1], [.39, 0], [.78, 1]], [[.135, .67], [.645, .67]]],
  N: [.66, [[.0, 1], [.0, 0], [.66, 1], [.66, 0]]],
  V: [.76, [[.0, 0], [.38, 1], [.76, 0]]],
  G: [.76, [...A(.40, .5, .40, .5, 42, 318, 40), [.745, .56], [.47, .56]]],
};
// a few more, for the blog and for a page that isn't there
Object.assign(G, { B: [.62, [[.0, 1], [.0, 0], [.31, 0], ...A(.31, .245, .26, .245, 90, -90), [.0, .49]], [[.31, .49], ...A(.32, .745, .30, .255, 90, -90), [.0, 1]]], L: [.54, [[.0, 0], [.0, 1], [.54, 1]]], O: [.80, [...A(.40, .5, .40, .5, 0, 360, 44)]], 0: [.66, [...A(.33, .5, .33, .5, 0, 360, 44)]], 4: [.66, [[.50, 1], [.50, 0], [.0, .70], [.66, .70]]] });
G.G[1] = [...A(.40, .5, .40, .5, 44, 330, 44), [.755, .545], [.46, .545]];
// lays words out in a box: every line as wide as the box, letters `tall` high (all in the same units), strokes `w` thick
export function lay(lines, wide, gap, w, talls, leads) {
  const segs = [], boxes = []; let y = 0;
  lines.forEach((s, i) => { const tall = talls[i], n = s.length, sum = [...s].reduce((a, c) => a + G[c][0], 0), k = (wide - w - (n - 1) * (gap + w)) / sum; let x = w / 2;
    [...s].forEach(c => { const [g, ...st] = G[c]; for (const l of st) for (let j = 1; j < l.length; j++) { const p = l[j - 1], q = l[j], Y = v => y + w / 2 + v * (tall - w); segs.push([x + p[0] * k, Y(p[1]), x + q[0] * k, Y(q[1]), boxes.length]); } boxes.push([x - w / 2, y, x + g * k + w / 2, y + tall]); x += g * k + gap + w; }); y += tall + leads; });
  return { segs, boxes, w: wide, h: y - leads, pen: w };
}
export function away(L, x, y) { let b = 1e9, who = 0; for (const [x0, y0, x1, y1, k] of L.segs) { const dx = x1 - x0, dy = y1 - y0, t = Math.max(0, Math.min(1, ((x - x0) * dx + (y - y0) * dy) / (dx * dx + dy * dy || 1))), ex = x - x0 - dx * t, ey = y - y0 - dy * t, d = ex * ex + ey * ey; if (d < b) { b = d; who = k; } } return [Math.sqrt(b) - L.pen / 2, who]; }
export function mask(L, px, pad) { const c = document.createElement('canvas'), k = px / (L.w + pad * 2); c.width = px; c.height = Math.round((L.h + pad * 2) * k); const x = c.getContext('2d'); x.fillRect(0, 0, c.width, c.height); x.scale(k, k); x.translate(pad, pad); x.strokeStyle = '#fff'; x.lineWidth = L.pen; x.lineCap = x.lineJoin = 'round'; if (x.filter !== undefined) x.filter = `blur(${Math.max(1, L.pen * k * .05)}px)`; x.beginPath(); for (const [a, b, d, e] of L.segs) { x.moveTo(a, b); x.lineTo(d, e); } x.stroke(); return c; }
