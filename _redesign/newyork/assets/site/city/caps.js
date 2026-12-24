// The big letters of the sign: capitals cut like an old playbill, with a line down the middle of each stroke for the bulbs.
import * as T from '../kit/three.min.js';
const e = (cx, cy, rx, ry, a, b, n = 28) => Array.from({ length: n + 1 }, (_, i) => { const t = (a + (b - a) * i / n) * Math.PI / 180, c = Math.cos(t), s = Math.sin(t), k = .86; return [cx + rx * Math.sign(c) * Math.abs(c) ** k, cy + ry * Math.sign(s) * Math.abs(s) ** k]; });
const S = .25, bowl = (y0, y1, x0, r, w) => [[x0, y0], ...e(x0, (y0 + y1) / 2, r, (y1 - y0) / 2, -90, 90, 18), [x0, y1]];
export const CAPS = {
  P: { w: .7, o: [[0, 0], [S, 0], [S, .34], ...bowl(.34, 1, .36, .34), [0, 1]], h: [[S, .55], ...bowl(.55, .79, .36, .11), [S, .79]].reverse(), c: [[[.125, .08], [.125, .895]], [[.125, .895], ...bowl(.445, .895, .36, .225).reverse(), [.125, .445]]] },
  R: { w: .76, o: [[0, 0], [S, 0], [S, .34], [.3, .34], [.46, 0], [.76, 0], [.57, .39], ...e(.36, .67, .35, .33, -52, 90, 18), [0, 1]], h: [[S, .55], ...bowl(.55, .79, .36, .11), [S, .79]].reverse(), c: [[[.125, .08], [.125, .895]], [[.125, .895], ...bowl(.445, .895, .36, .225).reverse(), [.125, .445]], [[.4, .4], [.585, .08]]] },
  A: { w: .84, o: [[0, 0], [.255, 0], [.3, .19], [.54, .19], [.585, 0], [.84, 0], [.575, 1], [.265, 1]], h: [[.345, .39], [.42, .72], [.495, .39]], c: [[[.145, .08], [.42, .93], [.695, .08]], [[.25, .29], [.59, .29]]] },
  N: { w: .78, o: [[0, 0], [S, 0], [S, .56], [.53, 0], [.78, 0], [.78, 1], [.53, 1], [.53, .44], [S, 1], [0, 1]], c: [[[.125, .08], [.125, .92], [.655, .08], [.655, .92]]] },
  B: { w: .74, o: [[0, 0], ...e(.36, .27, .38, .27, -90, 58, 16), ...e(.36, .755, .345, .245, -62, 90, 16), [0, 1]], hs: [[[S, .19], ...bowl(.19, .4, .36, .13), [S, .4]].reverse(), [[S, .61], ...bowl(.61, .81, .35, .11), [S, .81]].reverse()], c: [[[.125, .08], [.125, .91]], [[.125, .905], ...bowl(.51, .905, .36, .23).reverse()], [[.125, .5], ...bowl(.1, .5, .36, .255).reverse(), [.125, .1]]] },
  L: { w: .66, o: [[0, 0], [.66, 0], [.66, .22], [S, .22], [S, 1], [0, 1]], c: [[[.125, .92], [.125, .11], [.6, .11]]] },
  O: { w: .86, o: e(.43, .5, .43, .5, 0, 351, 40), hs: [e(.43, .5, .18, .29, 351, 0, 32)], c: [e(.43, .5, .305, .395, 0, 352, 40)] },
  0: { w: .72, o: e(.36, .5, .36, .5, 0, 351, 40), hs: [e(.36, .5, .115, .29, 351, 0, 32)], c: [e(.36, .5, .238, .395, 0, 352, 40)] },
  4: { w: .8, o: [[.43, 0], [.68, 0], [.68, .2], [.8, .2], [.8, .41], [.68, .41], [.68, 1], [.4, 1], [0, .4], [0, .2], [.43, .2]], hs: [[[.21, .41], [.43, .74], [.43, .41]]], c: [[[.73, .305], [.09, .305], [.09, .37], [.48, .93]], [[.555, .08], [.555, .93]]] },
  V: { w: .84, o: [[0, 1], [.265, 0], [.575, 0], [.84, 1], [.58, 1], [.42, .33], [.26, 1]], c: [[[.135, .92], [.42, .08], [.705, .92]]] },
  G: { w: .82, o: [...e(.41, .5, .41, .5, 30, 312, 44), [.82, .1], [.82, .56], [.43, .56], [.43, .37], [.57, .37], [.57, .25], ...e(.41, .5, .17, .29, -48, -318, 30)], c: [[...e(.41, .5, .29, .395, 40, 318, 40), [.695, .2], [.695, .465], [.5, .465]]] },
};
// lay a word out: its letters as solid shapes, and where the bulbs go. x is the middle, y the underside
export function sign(word, x, y, z, H, depth, step, sq = 1) { // sq: how narrow the letters are
  const L = [...word], gap = .055, W = L.reduce((a, c) => a + CAPS[c].w, 0) + gap * (L.length - 1), faces = [], dots = [], mids = []; let at = -W / 2;
  L.forEach((c, k) => { const g = CAPS[c], v = p => p.map(q => new T.Vector2((at + q[0]) * H + x, q[1] * H + y)), s = new T.Shape(v(g.o)); for (const h of g.hs || (g.h ? [g.h] : [])) s.holes.push(new T.Path(v(h))); const G = new T.ExtrudeGeometry(s, { depth, bevelEnabled: false, curveSegments: 1 }); G.translate(0, 0, z); faces.push(G); mids.push([(at + g.w / 2) * H + x, y + H / 2, c]);
    for (const l of g.c) { const p = l.map(q => [(at + q[0]) * H + x, q[1] * H + y]); let len = 0; const D = [0]; for (let i = 1; i < p.length; i++) D.push(len += Math.hypot(p[i][0] - p[i - 1][0], p[i][1] - p[i - 1][1])); const n = Math.max(1, Math.round(len / step)); let j = 1; for (let i = 0; i <= n; i++) { const s = len * i / n; while (j < p.length - 1 && D[j] < s) j++; const f = (s - D[j - 1]) / (D[j] - D[j - 1] || 1), X = p[j - 1][0] + (p[j][0] - p[j - 1][0]) * f, Y = p[j - 1][1] + (p[j][1] - p[j - 1][1]) * f; if (!dots.some(d => d[3] === k && Math.hypot(d[0] - X, d[1] - Y) < step * .55)) dots.push([X, Y, z + depth + .1, k]); } } at += g.w + gap; });
  if (sq !== 1) { for (const G of faces) G.scale(sq, 1, 1); for (const d of dots) d[0] *= sq; for (const m of mids) m[0] *= sq; }
  return { faces, dots, mids, W: W * H * sq };
}
