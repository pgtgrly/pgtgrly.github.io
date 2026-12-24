// The name, drawn once as real letters and then read by the books: every spine looks up its own slice of it and is bound to match, pale leather below the line and dark above, or the other way round.
import * as T from './kit/three.min.js';
import { BAY, Y0, Y1, RH } from './light.js';

const rr = (x, X, Y, w, h, a, b = a, back = false) => { const k = .45, L = [['M', X, Y], ['L', X + w - b, Y], ['C', X + w - b * k, Y, X + w, Y + b * k, X + w, Y + b], ['L', X + w, Y + h - b], ['C', X + w, Y + h - b * k, X + w - b * k, Y + h, X + w - b, Y + h], ['L', X + a, Y + h], ['C', X + a * k, Y + h, X, Y + h - a * k, X, Y + h - a], ['L', X, Y + a], ['C', X, Y + a * k, X + a * k, Y, X + a, Y]]; L[0][1] += a; for (const [c, ...p] of L) c === 'M' ? x.moveTo(...p) : c === 'L' ? x.lineTo(...p) : x.bezierCurveTo(...p); x.closePath(); };
const poly = (x, p) => { p.forEach((q, i) => i ? x.lineTo(...q) : x.moveTo(...q)); x.closePath(); };
// a letter w wide and h high, v the thickness of its uprights and t of its bars
const G = {
  P(x, w, h, v, t, b = .6 * h) { x.beginPath(); rr(x, 0, 0, w, b, .001, Math.min(b / 2, w * .46)); rr(x, v, t, w - v * 2, b - t * 2, .001, Math.min(b / 2 - t, w * .26)); x.fill('evenodd'); x.fillRect(0, 0, v, h); },
  R(x, w, h, v, t) { G.P(x, w, h, v, t, .57 * h); x.beginPath(); poly(x, [[w * .4, .57 * h - t * .6], [w * .4 + v * 1.12, .57 * h - t * .6], [w, h], [w - v * 1.16, h]]); x.fill(); },
  A(x, w, h, v, t) { const a = v * .56, q = v * 1.08, e = y => (w / 2 - a) * (1 - y / h) + q, y0 = h * (1 - (w / 2 - q) / (w / 2 - a)), b0 = .655 * h, b1 = b0 + t * .84; x.beginPath(); poly(x, [[w / 2 - a, 0], [w / 2 + a, 0], [w, h], [0, h]]); poly(x, [[w / 2, y0], [w - e(b0), b0], [e(b0), b0]]); poly(x, [[e(b1), b1], [w - e(b1), b1], [w - q, h], [q, h]]); x.fill('evenodd'); },
  V(x, w, h, v) { const a = v * .56, q = v * 1.08, y0 = h * (w / 2 - q) / (w / 2 - a); x.beginPath(); poly(x, [[0, 0], [q, 0], [w / 2, y0], [w - q, 0], [w, 0], [w / 2 + a, h], [w / 2 - a, h]]); x.fill(); },
  N(x, w, h, v) { x.fillRect(0, 0, v, h); x.fillRect(w - v, 0, v, h); x.beginPath(); poly(x, [[0, 0], [v * 1.12, 0], [w, h], [w - v * 1.12, h]]); x.fill(); },
  G(x, w, h, v, t) { const r = Math.min(w * .44, h * .34); x.beginPath(); rr(x, 0, 0, w, h, r); rr(x, v, t, w - v * 2, h - t * 2, Math.max(.05, r - v * .8)); x.fill('evenodd'); x.clearRect(w * .56, h * .31, w * .5, h * .19); x.fillRect(w * .54, h * .5, w * .46, t * .9); x.fillRect(w - v, h * .5, v, h * .22); }
};
export class Name {
  constructor(narrow) { // wide: a letter to a bay, so the uprights are the space between letters. Narrow: two to a bay above, and one long shelf with no uprights below
    this.narrow = narrow; const x0 = this.x0 = narrow ? -BAY : -3 * BAY, x1 = this.x1 = narrow ? 2 * BAY : 3 * BAY; this.mid = (x0 + x1) / 2; this.span = x1 - x0; this.h = Y1 - Y0; const K = this.k = narrow ? 200 : 142, c = document.createElement('canvas'); c.width = Math.round(this.span * K); c.height = Math.round(this.h * K); const x = c.getContext('2d', { willReadFrequently: true }); x.fillStyle = '#000'; x.fillRect(0, 0, c.width, c.height);
    const put = (g, X, top, w, h, v, t) => { const q = document.createElement('canvas'); q.width = Math.ceil(w * K) + 4; q.height = Math.ceil(h * K) + 4; const y = q.getContext('2d'); y.fillStyle = '#fff'; y.setTransform(K, 0, 0, K, 2, 2); G[g](y, w, h, v, t); x.drawImage(q, Math.round((X - x0) * K) - 2, Math.round((Y1 - top) * K) - 2); };
    const lines = narrow ? [['PRANAV', Y1 - .05, 9 * RH - .06], ['GARG', Y0 + 9 * RH - .05, 9 * RH - .06]] : [['PRANAV', Y0 + 18 * RH - .05, 8 * RH - .06], ['GARG', Y0 + 9 * RH - .05, 8 * RH - .06]];
    lines.forEach(([t, top, h], j) => { [...t].forEach((g, i) => { if (!narrow) put(g, (i - t.length / 2) * BAY + .11, top, BAY - .22, h, .475, .41); else if (!j) put(g, x0 + Math.floor(i / 2) * BAY + .1 + (i % 2) * 1.19, top, 1.01, h, .275, .33); else { const w = (this.span - .2 - 3 * .18) / 4; put(g, x0 + .1 + i * (w + .18), top, w, h, .4, .37); } }); });
    this.px = x.getImageData(0, 0, c.width, c.height); const f = document.createElement('canvas'); f.width = c.width >> 1; f.height = c.height >> 1; f.getContext('2d').drawImage(c, 0, 0, f.width, f.height); this.tex = new T.CanvasTexture(f); this.tex.colorSpace = T.NoColorSpace; this.tex.generateMipmaps = false; this.tex.minFilter = T.LinearFilter; this.box = { value: new T.Vector4(x0, Y0, 1 / this.span, 1 / this.h) }; this.u = { tName: { value: this.tex }, uBox: this.box };
  }
  at(x, y) { const X = Math.floor((x - this.x0) * this.k), Y = Math.floor((Y0 + this.h - y) * this.k); return X >= 0 && Y >= 0 && X < this.px.width && Y < this.px.height ? this.px.data[(Y * this.px.width + X) * 4] / 255 : 0; }
  cover(x, y, h) { let s = 0; for (let i = 0; i < 6; i++) s += this.at(x, y + h * (i + .5) / 6); return s / 6; }
  // no uprights below on a narrow screen, and an archway each side of GARG on a wide one
  wide(k, row) { return this.narrow && row > 9 && k >= -1 && k <= 1; } gone(k, row) { return !this.narrow && row > 9 && (k === -3 || k === 2); } has(k) { return (k + .5) * BAY > this.x0 && (k + .5) * BAY < this.x1; }
}
export const NAME = 'uniform sampler2D tName;uniform vec4 uBox;float named(vec2 p){vec2 q=(p-uBox.xy)*uBox.zw;return q.x<0.||q.x>1.||q.y<0.||q.y>1.?0.:texture2D(tName,q).r;}';
