// What is on the paper. Every picture is cut as slots in 88 tracks, one for each note, and every slot plays when it passes the bar.
import { clamp, rng } from './kit/shape.js';
import { write } from './kit/strokes.js';
import { MARK } from './mark.js';

export const TRACKS = 88, LOW = 21; // track 0 is the lowest A on a piano
// colours of tissue glued behind the cuts. 0 is a plain hole
export const TISSUE = ['#000', '#ff5a1f', '#fff2d2', '#ffb52e', '#58b9ff', '#1f52d8', '#ff4b52', '#9ff08a'];
const hex = new Map(TISSUE.map((c, i) => [c, i]));
const penta = n => { const o = Math.floor(n / 12) * 12, m = n - o; return o + [0, 0, 2, 2, 4, 4, 7, 7, 7, 9, 9, 12][m]; };

const word = (x, w, cx, cy, wide, high, bold, c = '#fff2d2', gap = .36) => { const t = write([w], { gap }), s = wide / t.box.w; x.strokeStyle = c; x.lineWidth = bold; x.lineJoin = 'round'; x.lineCap = 'round'; for (const k of t.strokes) { x.beginPath(); k.forEach(([a, b], i) => x[i ? 'lineTo' : 'moveTo'](cx + a * s, cy - b * (high - bold))); x.stroke(); } };
const path = (x, d, c) => { x.fillStyle = c; x.fill(new Path2D(d)); };

// each picture is painted flat, w tracks wide and as tall as its box, then read off track by track
const PICTURES = {
  name(x, w, h) { const b = w * .037, H = h * .478; word(x, 'PRANAV', w / 2, H / 2, w - b, H, b, '#000100', .50); word(x, 'GARG', w / 2, h - H / 2, w * .81, H, b, '#000100', .42); },
  cloud(x, w, h) { const g = h * .56, c = '#fff2d2'; x.fillStyle = c; for (const [a, b, r] of [[.24, .66, .17], [.42, .46, .25], [.64, .52, .21], [.80, .70, .14]]) { x.beginPath(); x.arc(w * a, g * b, Math.min(w, g * 1.82) * r, 0, 7); x.fill(); } x.fillRect(w * .12, g * .66, w * .78, g * .24); x.clearRect(0, g * .90, w, h); const r = rng(5); for (let i = 0; i < 24; i++) { const X = w * (.14 + .74 * ((i * 7 % 24) / 23)), Y = g * 1.02 + (h - g * 1.1) * ((i * 5 % 24) / 24) * .9, L = h * (.035 + r() * .05); x.fillStyle = '#58b9ff'; x.fillRect(X - .5, Y, 1, L); } },
  mark(x, w, h) { const s = Math.min(w, h) / 64; x.save(); x.translate((w - 64 * s) / 2, (h - 64 * s) / 2); x.scale(s, s); path(x, MARK[0][1], '#fff2d2'); x.globalCompositeOperation = 'destination-out'; x.beginPath(); x.arc(32, 32, 28.2, 0, 7); x.fill(); x.globalCompositeOperation = 'source-over'; path(x, MARK[1][1], '#ff5a1f'); x.globalCompositeOperation = 'destination-out'; x.lineWidth = 1.6; for (const i of [2, 3, 4, 8]) { x.fill(new Path2D(MARK[i][1])); } x.globalCompositeOperation = 'source-over'; path(x, MARK[7][1], '#fff2d2'); path(x, MARK[9][1], '#fff2d2'); x.restore(); },
  tiles(x, w, h) { const n = 5, g = w * .022, k = (w - g * (n - 1)) / n; [...'CATER'].forEach((l, i) => { const X = i * (k + g), c = i < 3 ? '#fff2d2' : '#ffb52e'; x.fillStyle = c; x.beginPath(); x.roundRect(X, 0, k, h, [k * .2, k * .2]); x.fill(); x.save(); x.globalCompositeOperation = 'destination-out'; word(x, l, X + k / 2, h / 2, k * .62, h * .74, k * .165, '#000'); x.restore(); }); },
  penguin(x, w, h) { const e = (cx, cy, a, b, c, r = 0) => { x.fillStyle = c; x.beginPath(); x.ellipse(cx * w, cy * h, a * w, b * h, r, 0, 7); x.fill(); }, cut = f => { x.globalCompositeOperation = 'destination-out'; f(); x.globalCompositeOperation = 'source-over'; };
    e(.15, .56, .085, .20, '#1f52d8', .35); e(.86, .44, .085, .20, '#1f52d8', -2.5); e(.5, .54, .34, .45, '#58b9ff'); cut(() => e(.5, .65, .265, .31, '#000')); e(.5, .66, .235, .275, '#fff2d2'); cut(() => { e(.37, .31, .125, .115, '#000'); e(.63, .31, .125, .115, '#000'); }); e(.37, .31, .10, .092, '#fff2d2'); e(.63, .31, .10, .092, '#fff2d2'); cut(() => { e(.39, .32, .042, .045, '#000'); e(.61, .32, .042, .045, '#000'); e(.5, .43, .115, .06, '#000'); }); e(.5, .43, .085, .040, '#ffb52e'); e(.34, .975, .13, .026, '#ffb52e'); e(.66, .975, .13, .026, '#ffb52e'); },
  star(x, w, h) { x.strokeStyle = '#000100'; x.lineCap = 'round'; x.lineWidth = w * .15; for (let i = 0; i < 3; i++) { const a = Math.PI / 6 + i * Math.PI / 3, r = w * .42; x.beginPath(); x.moveTo(w / 2 - Math.cos(a) * r, h / 2 - Math.sin(a) * r * h / w); x.lineTo(w / 2 + Math.cos(a) * r, h / 2 + Math.sin(a) * r * h / w); x.stroke(); } },
};
// box: where it sits on the paper in css px. pitch: width of a track. Returns slots
export function cut(kind, box, left, pitch) {
  const first = Math.max(0, Math.round((box.x - left) / pitch)), n = Math.min(TRACKS - first, Math.round(box.w / pitch)), k = 6, fine = 2, w = n * k, h = Math.max(8, Math.round(box.h * fine)), cv = document.createElement('canvas'); cv.width = w; cv.height = h; const x = cv.getContext('2d', { willReadFrequently: true }); x.scale(k, fine * pitch); const tall = box.h / pitch; kind.startsWith('word:') ? word(x, kind.slice(5), n / 2, tall / 2, n * .94, tall, n * .040, '#000100', .42) : PICTURES[kind](x, n, tall); const d = x.getImageData(0, 0, w, h).data, out = [], hw = pitch * .40;
  const pal = TISSUE.map(c => [parseInt(c.slice(1, 3), 16), parseInt(c.slice(3, 5), 16), parseInt(c.slice(5, 7), 16)]); pal[0] = [0, 0, 0];
  const col = o => { if (d[o + 3] < 128) return -1; let b = 0, m = 1e9; pal.forEach((p, i) => { const q = (p[0] - d[o]) ** 2 + (p[1] - d[o + 1]) ** 2 + (p[2] - d[o + 2]) ** 2; if (q < m) { m = q; b = i; } }); return b; };
  for (let t = 0; t < n; t++) { let c = -1, a = 0; const X = Math.floor((t + .5) * k), end = j => { if (c < 0) return; let y0 = a / fine, y1 = j / fine; if (kind !== 'cloud' && a > 0) y0 += c ? .8 : 0; if (y1 - y0 < hw * 1.1) { if (y1 - y0 < hw * .7) return; const m = (y0 + y1) / 2; y0 = m - hw; y1 = m + hw; } if (y1 - y0 < hw * 2) { const m = (y0 + y1) / 2; y0 = m - hw; y1 = m + hw; }
      // a long slot would let the paper tear, so it is left with small bridges
      const L = y1 - y0, most = pitch * (kind === 'name' ? 9 : 14), parts = Math.max(1, Math.ceil(L / most)), gap = Math.max(1.3, pitch * .16); for (let i = 0; i < parts; i++) out.push({ t: first + t, a: box.y + y0 + L * i / parts + (i ? gap / 2 : 0), b: box.y + y0 + L * (i + 1) / parts - (i < parts - 1 ? gap / 2 : 0), c, n: penta(clamp(LOW + first + t, 31, 91)), v: .22, pic: i ? 2 : 1, q: kind === 'tiles' ? Math.floor((t + .5) / n * 5) : 0 }); };
    for (let j = 0; j < h; j++) { const v = col((j * w + X) * 4); if (v !== c) { end(j); c = v; a = j; } } end(h); }
  return out;
}

/* The music, written for this roll: a waltz that keeps changing its mind. Beats of paper, notes by number, 60 is middle C */
const CH = { C: [36, 48, 52, 55], Am: [33, 45, 48, 52], F: [41, 48, 53, 57], G: [43, 47, 50, 53], Dm: [38, 50, 53, 57], Em: [40, 47, 52, 55], E: [40, 47, 50, 56], Bb: [34, 46, 50, 53], Fm: [41, 48, 53, 56] };
const BARS = ['C', 'Am', 'F', 'G', 'C', 'E', 'F', 'G', 'Am', 'Em', 'F', 'C', 'Dm', 'Fm', 'G', 'C'];
const TUNE = [ // one bar each: [beat, note, how long]
  [[0, 76, 1.8], [2, 79, .8]], [[0, 72, 2.6]], [[0, 69, .9], [1, 72, .9], [2, 77, .9]], [[0, 74, 1.8], [2, 71, .8]],
  [[0, 76, .9], [1, 79, .9], [2, 84, .9]], [[0, 83, 1.4], [1.5, 80, .4], [2, 76, .9]], [[0, 81, .9], [1, 77, .9], [2, 72, .9]], [[0, 74, 2.7]],
  [[0, 72, .4], [.5, 76, .4], [1, 81, 1.8]], [[0, 79, .4], [.5, 76, .4], [1, 71, 1.8]], [[0, 69, .4], [.5, 72, .4], [1, 77, .9], [2, 76, .9]], [[0, 72, 2.6]],
  [[0, 74, .9], [1, 77, .9], [2, 81, .9]], [[0, 80, 1.8], [2, 77, .8]], [[0, 79, .4], [.5, 77, .4], [1, 74, .4], [1.5, 71, .4], [2, 67, .9]], [[0, 72, 2.4]]];
export function waltz(from, to, beat, busy) { const out = [], put = (y, n, len, v) => { const a = y, b = y + Math.max(beat * .3, len * beat - beat * .16); if (b < to && !busy(n - LOW, a - 8, b + 8)) out.push({ t: n - LOW, a, b, c: 0, n, v, pic: 0 }); };
  for (let bar = 0; from + bar * 3 * beat < to; bar++) { const y = from + bar * 3 * beat, k = bar % 16, round = bar / 16 | 0, c = CH[BARS[k]]; put(y, c[0], .8, .5); for (const q of [1, 2]) c.slice(1).forEach(n => put(y + q * beat, n, .5, .28)); TUNE[k].forEach(([b, n, l], i) => { put(y + b * beat, n, l, .62); if (round % 2 && !(i % 2)) put(y + b * beat, n - 12, l, .4); if (round > 1 && k % 4 === 3) put(y + (2 + i * .25) * beat, n + 12, .22, .3); }); } return out; }
export const TILEKEYS = [-4, -2, 0, 2, 4], TILENOTES = [53, 57, 60, 64, 67]; // F A C, then E and G on top of it
