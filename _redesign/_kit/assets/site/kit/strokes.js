// Letters as lines. No font file: every letter is a few strokes. This part needs nothing else, so flat designs can use it alone.
import { clamp } from './shape.js';

const arc = (x, y, rx, ry, a, b, n = 14) => Array.from({ length: n + 1 }, (_, i) => { const t = (a + (b - a) * i / n) * Math.PI / 180; return [x + rx * Math.cos(t), y + ry * Math.sin(t)]; });
const bowl = (y0, y1, w, x0 = 0) => { const r = (y1 - y0) / 2, k = Math.max(0, w - r); return [[x0, y1], [x0 + k, y1], ...arc(x0 + k, (y0 + y1) / 2, r, r, 90, -90, 14), [x0, y0]]; };
export const GLYPH = { ' ': [.34, []],
  A: [.74, [[[0, 0], [.37, 1], [.74, 0]], [[.13, .34], [.61, .34]]]], B: [.6, [[[0, 0], [0, 1]], bowl(.52, 1, .52), bowl(0, .52, .6)]], C: [.74, [arc(.5, .5, .5, .5, 48, 312, 26)]], D: [.72, [[[0, 0], [0, 1]], [[0, 1], [.22, 1], ...arc(.22, .5, .5, .5, 90, -90, 22), [0, 0]]]], E: [.54, [[[.54, 1], [0, 1], [0, 0], [.54, 0]], [[0, .52], [.46, .52]]]], F: [.52, [[[.52, 1], [0, 1], [0, 0]], [[0, .5], [.44, .5]]]],
  G: [.82, [[...arc(.5, .5, .5, .5, 45, 318, 26), [.87, .165], [.87, .46], [.55, .46]]]], H: [.66, [[[0, 0], [0, 1]], [[.66, 0], [.66, 1]], [[0, .52], [.66, .52]]]], I: [.02, [[[0, 0], [0, 1]]]], J: [.46, [[[.46, 1], [.46, .24], ...arc(.23, .24, .23, .24, 0, -165, 14)]]], K: [.62, [[[0, 0], [0, 1]], [[.6, 1], [0, .4]], [[.2, .6], [.62, 0]]]], L: [.5, [[[0, 1], [0, 0], [.5, 0]]]],
  M: [.84, [[[0, 0], [0, 1], [.42, .28], [.84, 1], [.84, 0]]]], N: [.68, [[[0, 0], [0, 1], [.68, 0], [.68, 1]]]], O: [.98, [[...arc(.49, .5, .49, .5, 90, 450, 40)]]], P: [.56, [[[0, 0], [0, 1]], bowl(.44, 1, .56)]], Q: [.98, [[...arc(.49, .5, .49, .5, 90, 450, 40)], [[.6, .26], [.94, -.04]]]], R: [.58, [[[0, 0], [0, 1]], bowl(.46, 1, .56), [[.3, .46], [.58, 0]]]],
  S: [.56, [[...arc(.28, .75, .26, .25, 30, 270, 18), ...arc(.28, .25, .28, .25, 90, -155, 18)]]], T: [.62, [[[0, 1], [.62, 1]], [[.31, 1], [.31, 0]]]], U: [.66, [[[0, 1], [0, .33], ...arc(.33, .33, .33, .33, 180, 360, 20), [.66, 1]]]], V: [.72, [[[0, 1], [.36, 0], [.72, 1]]]], W: [1.04, [[[0, 1], [.26, 0], [.52, .82], [.78, 0], [1.04, 1]]]], X: [.66, [[[0, 1], [.66, 0]], [[.66, 1], [0, 0]]]], Y: [.68, [[[0, 1], [.34, .46], [.68, 1]], [[.34, .46], [.34, 0]]]], Z: [.6, [[[0, 1], [.6, 1], [0, 0], [.6, 0]]]],
  0: [.62, [arc(.31, .5, .31, .5, 90, 450, 32)]], 1: [.26, [[[0, .8], [.24, 1], [.24, 0]]]], 2: [.56, [[...arc(.28, .72, .27, .28, 165, -30, 16), [0, 0], [.56, 0]]]], 3: [.56, [arc(.26, .75, .25, .25, 150, -90, 16), arc(.26, .25, .29, .25, 90, -150, 18)]], 4: [.62, [[[.46, 0], [.46, 1], [0, .28], [.62, .28]]]], 5: [.56, [[[.5, 1], [.08, 1], [.04, .56], ...arc(.26, .32, .29, .32, 120, -150, 18)]]], 6: [.58, [[[.42, 1], ...arc(.29, .3, .29, .3, 165, 525, 26)]]], 7: [.56, [[[0, 1], [.56, 1], [.18, 0]]]], 8: [.56, [arc(.28, .76, .23, .24, -90, 270, 24), arc(.28, .26, .28, .26, 90, 450, 26)]], 9: [.58, [[[.16, 0], ...arc(.29, .7, .29, .3, -15, 345, 26)]]],
  '.': [.02, [[[0, .02], [.01, .02]]]], '-': [.34, [[[0, .46], [.34, .46]]]], '+': [.5, [[[0, .46], [.5, .46]], [[.25, .2], [.25, .72]]]], '/': [.4, [[[0, 0], [.4, 1]]]], ':': [.02, [[[0, .12], [.01, .12]], [[0, .62], [.01, .62]]]], "'": [.02, [[[0, 1], [0, .8]]]], '!': [.02, [[[0, 1], [0, .32]], [[0, .02], [.01, .02]]]], '&': [.7, [[[.7, 0], [.16, .7], ...arc(.32, .8, .18, .2, 200, -20, 12), [.08, .4], ...arc(.28, .24, .27, .24, 150, 350, 14), [.68, .5]]]] };

// text -> { strokes: [[[x, y], ...]], of: [letter number of each stroke], letters: [{ c, x, y, w }], box: { w, h } }, centred on 0,0
export function write(lines, { height = 1, gap = .24, lead = 1.45 } = {}) {
  lines = [].concat(lines); const strokes = [], of = [], letters = [], box = { w: 0, h: height * (1 + (lines.length - 1) * lead) }; lines.forEach((s, li) => { s = s.toUpperCase(); const wide = [...s].reduce((a, c) => a + (GLYPH[c] || GLYPH[' '])[0], 0) + (s.length - 1) * gap; let x = -wide / 2; const y = ((lines.length - 1) / 2 - li) * lead - .5; box.w = Math.max(box.w, wide * height);
    for (const c of s) { const [w, st] = GLYPH[c] || GLYPH[' ']; if (c !== ' ') { for (const t of st) { strokes.push(t.map(p => [(x + p[0]) * height, (y + p[1]) * height])); of.push(letters.length); } letters.push({ c, x: (x + w / 2) * height, y: (y + .5) * height, w: w * height }); } x += w + gap; } }); return { strokes, of, letters, box, height };
}
export const nameLines = w => w.word ? [w.word] : w.narrow ? ['PRANAV', 'GARG'] : w.oneLine ? ['PRANAV GARG'] : ['PRANAV', 'GARG'];
// evenly spaced places along the strokes: [x, y, direction, letter, how far along 0..1]
export function beads(t, gap) { const out = []; t.strokes.forEach((s, k) => { const L = [0]; for (let i = 1; i < s.length; i++) L.push(L[i - 1] + Math.hypot(s[i][0] - s[i - 1][0], s[i][1] - s[i - 1][1])); const len = L.at(-1), n = Math.max(1, Math.round(len / gap)); let j = 1; for (let i = 0; i <= n; i++) { const d = len * i / n; while (j < s.length - 1 && L[j] < d) j++; const a = s[j - 1], b = s[j] || a, f = clamp((d - L[j - 1]) / (L[j] - L[j - 1] || 1)); out.push([a[0] + (b[0] - a[0]) * f, a[1] + (b[1] - a[1]) * f, Math.atan2(b[1] - a[1], b[0] - a[0]), t.of[k], d / (len || 1)]); } }); return out; }
// how far a point is from the nearest stroke
export function distance(strokes) { const seg = []; for (const s of strokes) for (let i = 1; i < s.length; i++) seg.push([s[i - 1][0], s[i - 1][1], s[i][0] - s[i - 1][0], s[i][1] - s[i - 1][1]]); for (const s of seg) s.push(s[2] * s[2] + s[3] * s[3] || 1e-9); return (x, y) => { let m = 1e9; for (const [a, b, dx, dy, l] of seg) { const px = x - a, py = y - b, t = clamp((px * dx + py * dy) / l), ex = px - dx * t, ey = py - dy * t, d = ex * ex + ey * ey; if (d < m) m = d; } return Math.sqrt(m); }; }


// paint written letters on a flat canvas, with square corners and feet cut level. t is what write() returned for height 1; it is centred on cx,cy
export function ink(x, t, cx, cy, sx, sy, width) {
  const H = width / 2, far = width * 1.6; x.save(); x.beginPath(); x.rect(cx - t.box.w * sx - width, cy - sy / 2 - H, (t.box.w * sx + width) * 2, sy + width); x.clip(); x.lineWidth = width; x.lineCap = 'butt'; x.lineJoin = 'miter';
  for (const [k, s] of t.strokes.entries()) {
    x.miterLimit = 'GCS'.includes(t.letters[t.of[k]].c) ? 1.7 : 9; const p = s.map(([a, b]) => [cx + a * sx, cy - b * sy]), n = p.length; if (n < 2) continue; const shut = Math.hypot(p[0][0] - p[n - 1][0], p[0][1] - p[n - 1][1]) < .5;
    // an end that stands on the baseline or touches the top runs on past it, and the clip cuts it flat
    const run = (e, q) => { const dx = e[0] - q[0], dy = e[1] - q[1], l = Math.hypot(dx, dy) || 1, edge = Math.abs(Math.abs(e[1] - cy) - sy / 2) < sy * .02; if (!edge) return e; const k = Math.abs(dy) > l * .5 ? far : H; return [e[0] + dx / l * k, e[1] + dy / l * k]; };
    if (!shut) { const a = run(p[0], p[1]), b = run(p[n - 1], p[n - 2]); p[0] = a; p[n - 1] = b; }
    x.beginPath(); p.forEach((q, i) => x[i ? 'lineTo' : 'moveTo'](...q)); if (shut) x.closePath(); x.stroke();
  } x.restore();
}
