/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// Two lines of cut lettering under fern and lace. The next sheet develops from the point of contact.
import words from './words.js';
import {
  place,
  paper,
  ease,
  random,
  wash,
  bloom,
  oval,
  line,
  PI,
  TAU,
  min,
  max,
  sin,
  cos,
  hypot,
} from './paintbox.js';
import { compact } from './stock.js';
import { PAPER } from './herbarium.js';

const W = 954,
  H = 534;
function cut(c, word, width, rise, y) {
  if (!word) return;
  c.save();
  c.font = '760 210px "Bodoni Moda",Georgia,serif';
  c.textAlign = 'center';
  c.textBaseline = 'alphabetic';
  const m = c.measureText(word),
    ascent = m.actualBoundingBoxAscent || 161,
    descent = m.actualBoundingBoxDescent || 3;
  c.translate(W / 2, y);
  c.scale(width / (m.actualBoundingBoxLeft + m.actualBoundingBoxRight || m.width), rise / (ascent + descent));
  const h = (ascent - descent) * 0.5;
  c.fillStyle = '#7dc6d2';
  c.fillText(word, 2, h + 1.65);
  c.fillStyle = wash(c, 0, -h, 0, h, '#f5f9e8', PAPER, '#fffcee', '#c8ebe5', '#f8f5e1');
  c.fillText(word, 0, h);
  c.restore();
}
function letters({ stamp }) {
  const [first, ...tail] = words.name.trim().toUpperCase().split(/\s+/);
  const one = !tail.length;
  return paper(
    W,
    H,
    (c) => {
      cut(c, first, 902, one ? 370 : 198, one ? H / 2 : 138);
      cut(c, tail.join(' '), 748, 214, 386);
      c.globalCompositeOperation = 'destination-out';
      // Bluish leaf veins on the underside of individual pieces of type.
      stamp(c, 'fern', 88, 310, 521, 0.17, 0.29);
      stamp(c, 'lace', 374, 506, 645, 0.33, 0.19);
      stamp(c, 'fern', 738, 544, 585, 0.12, 0.22, -1);
      stamp(c, 'silver', 603, 571, 397, -1.06, 0.24);
      const r = random(68);
      for (let i = 0; i < 5500; i++) {
        const a = r() * W,
          b = r() * H;
        oval(c, a, b, 0.21 + r() * 1.37, 0.22 + r() * 0.71, r() < 0.86 ? '#0002' : '#0009', r() * PI);
      }
    },
    compact ? 1 : 1.32,
  );
}
function crest(c, x, y, k, turn) {
  place(c, x, y, turn, k, () => {
    c.strokeStyle = '#d3ebdc94';
    c.lineWidth = 1;
    for (let j = 0; j < 2; j++) {
      c.beginPath();
      c.moveTo(-84, -2 + j * 4);
      c.lineTo(-19, j * 2);
      c.moveTo(19, j * 2);
      c.lineTo(84, -2 + j * 4);
      c.stroke();
    }
    oval(c, 0, 1, 5, 5, PAPER);
    for (let j = 0; j < 12; j++) {
      const a = (j * TAU) / 12;
      oval(c, cos(a) * 11, 1 + sin(a) * 11, 4.8, 1.6, '#c0e8d8', a);
    }
  });
}
// A fan of ginkgo leaves and a spread of translucent poppies are the other two sheets.
function pressed(c, box, stamp, flowering) {
  const { w, h, y, ih, narrow } = box;
  const unit = min(w * (narrow ? 0.6 : 0.31), h * 0.54);
  const top = y - ih * 0.5,
    bottom = y + ih * 0.5;
  const left = w * (narrow ? 0.181 : 0.108),
    right = w - left;
  const head = narrow ? top - 0.32 * unit : y - 0.35 * unit;
  const low = narrow ? bottom + 0.23 * unit : y + 0.4 * unit;
  const bloomAt = (x, yy, size, turn, alpha) => {
    const plate = flowering ? 'poppy' : 'ginkgo';
    place(c, x, yy, turn, size, () => stamp(c, plate, 0, flowering ? 0.5 : 0.71, 1, 0, alpha));
  };
  stamp(c, 'silver', -0.02 * w, y + 0.32 * h, unit * 2.3, 0.12, 0.28);
  stamp(c, 'lace', w * 0.91, y - unit * 0.89, unit * 1.91, PI + 0.68, 0.39);
  stamp(c, 'oat', w * 0.97, y - unit * 0.24, unit * 1.62, PI - 0.23, 0.72);
  stamp(c, 'silver', left + 0.13 * unit, low + 0.71 * unit, unit * 1.52, -0.35, 0.56, -1);
  if (flowering) {
    stamp(c, 'fern', 0, top + 0.43 * unit, unit * 1.43, 0.56, 0.81);
    stamp(c, 'lace', w * 0.68, head + 0.21 * unit, unit * 0.83, 0.57, 0.7);
    stamp(c, 'fern', w, bottom - 0.11 * unit, unit * 1.76, PI + 0.55, 0.76, -1);
    bloomAt(left - 0.09 * unit, low, unit, -0.7, 0.96);
    bloomAt(left + 0.44 * unit, low + 0.45 * unit, unit * 0.58, 0.17, 0.81);
    bloomAt(right + 0.007 * unit, head, unit * 1.12, 0.22, 0.98);
    bloomAt(right - 0.46 * unit, head - 0.26 * unit, unit * 0.41, 1.8, 0.83);
    bloomAt(right + 0.19 * unit, low + 0.29 * unit, unit * 0.72, -1.47, 0.76);
    stamp(c, 'lace', left, top + unit * 0.14, unit * 0.99, -0.05, 0.93);
  } else {
    stamp(c, 'oat', w * 0.22, top + 0.15 * unit, unit * 1.16, 0.68, 0.48);
    stamp(c, 'silver', right - 0.07 * unit, top + 0.22 * unit, unit * 1.34, 0.21, 0.8);
    bloomAt(left, head, unit * 0.91, -0.74, 0.96);
    bloomAt(left + 0.43 * unit, head + 0.23 * unit, unit * 0.58, 0.62, 0.92);
    bloomAt(right + unit * 0.11, head + unit * 0.26, unit * 0.61, 0.79, 0.82);
    bloomAt(right + 0.07 * unit, low, unit * 1.2, 2.29, 0.97);
    bloomAt(right - 0.52 * unit, low + 0.31 * unit, unit * 0.69, -2.53, 0.68);
    bloomAt(left - unit * 0.11, low + unit * 0.31, unit * 0.67, -0.49, 0.73);
    stamp(c, 'fern', 0, bottom + unit * 0.31, unit * 1.15, 0.73, 0.69);
  }
}
function ornaments(c, box, stamp, variant) {
  if (variant) return pressed(c, box, stamp, variant === 2);
  const { x, y, w, h, narrow, iw, ih } = box;
  const sweep = narrow ? min(w * 1.5, h * 0.67) : min(w * 0.63, h * 1.08);

  // The specimen frame is made of real prints, turned and re-used as in a bound herbarium.
  const tall = narrow ? 1 : 0;
  stamp(c, 'fern', w * 0.17, y + ih * 0.19, sweep * 1.03, -0.28, 0.18, -1);
  stamp(c, 'silver', w * 0.93, y - ih * 0.19, sweep * 0.83, PI + 0.54, 0.29);
  const baseL = x - iw * (narrow ? 0.62 : 0.575),
    baseR = x + iw * (narrow ? 0.624 : 0.581);
  stamp(c, 'oat', w * 0.045, y + ih * 0.39, sweep * 0.74, -0.12, 0.76);
  stamp(c, 'oat', baseR, y - ih * 0.33, sweep * 0.7, PI - 0.29, 0.72);
  stamp(c, 'fern', baseL - sweep * 0.015, y + ih * (0.11 + 0.14 * tall), sweep * 0.91, -0.13, 0.92);
  stamp(c, 'silver', baseR + sweep * 0.032, y - ih * 0.04, sweep * (0.61 + 0.12 * tall), -0.16, 0.84, -1);
  stamp(c, 'lace', w * 0.075, y + ih * 0.91, sweep * (0.77 + 0.13 * tall), -0.39, 0.84);
  stamp(c, 'fern', w * 0.997, y + ih * 0.83, sweep * (0.91 + 0.06 * tall), 0.14, 0.86, -1);
  // Across the two corners, a softer second exposure.
  stamp(c, 'lace', x - iw * 0.53, y - ih * 0.36, iw * 0.44, 0.87, 0.71);
  stamp(c, 'fern', x + iw * 0.73, y + ih * 0.12, iw * 0.57, -0.76, 0.29, -1);
  const top = y - ih * 0.523,
    bottom = y + ih * 0.528;
  if (narrow) {
    stamp(c, 'lace', x - iw * 0.49, top - 7, iw * 0.56, 0.91, 0.86);
    stamp(c, 'silver', x + iw * 0.49, top + 4, iw * 0.57, -0.23, 0.87);
    stamp(c, 'fern', x + iw * 0.54, bottom + 2, iw * 0.62, -2.13, 0.97);
    stamp(c, 'oat', x - iw * 0.44, bottom + 13, iw * 0.53, 2.12, 0.9);
  } else {
    stamp(c, 'oat', w * 0.78, y - ih * 0.33, sweep * 0.47, -0.86, 0.66);
    stamp(c, 'lace', baseL + sweep * 0.08, y + ih * 0.97, sweep * 0.49, 0.74, 0.62);
    stamp(c, 'fern', baseR + sweep * 0.09, y + ih * 0.35, sweep * 0.46, -2.22, 0.86);
  }
}
// Once the paper is exposed the shadows stay fixed. Re-use both sheets on a second wash.
function exposure(stamp) {
  let sheet, last;
  function draw(c, state, variant, top, sharp) {
    const { w, h, x, y, iw, narrow } = state;
    if (
      !last ||
      last.variant !== variant ||
      last.w !== w ||
      last.h !== h ||
      last.x !== x ||
      last.y !== y ||
      last.iw !== iw ||
      last.narrow !== narrow ||
      last.sharp !== sharp
    ) {
      const d = min(sharp, 1.42, Math.sqrt((compact ? 610000 : 1340000) / (w * h)));
      sheet ??= document.createElement('canvas');
      const width = Math.ceil(w * d),
        height = Math.ceil(h * d);
      if (sheet.width !== width) sheet.width = width;
      if (sheet.height !== height) sheet.height = height;
      const image = sheet.getContext('2d', { willReadFrequently: true });
      image.setTransform(d, 0, 0, d, 0, 0);
      image.clearRect(0, 0, width / d, height / d);
      ornaments(image, state, stamp, variant);
      // Slow the exposure near the type and above the navigation.
      place(image, x, y, 0, iw, () => {
        image.scale(1, 0.77);
        image.fillStyle = bloom(image, 0, 0, 0.741, '#092d5fe7', '#082957d8', '#092b5db7', '#07326b00');
        image.fillRect(-0.73, -0.73, 1.46, 1.46);
      });
      const nav = min(h * 0.26, narrow ? 158 : 138);
      image.fillStyle = wash(image, 0, 0, 0, nav, '#0a2853d9', '#092859d6', '#11377068', '#09295600');
      const rim = min(16, Math.max(7, min(w, h) * 0.013));
      image.fillRect(rim, rim, w - 2 * rim, nav);
      last = { ...state, variant, sharp };
    }
    c.drawImage(sheet, 0, top, w, h);
  }
  draw.release = () => {
    if (!last) return;
    sheet.width = sheet.height = 1;
    last = null;
  };
  return draw;
}
export function cover(herbs, stock) {
  const title = letters(herbs);
  const sheets = [exposure(herbs.stamp), exposure(herbs.stamp)];
  let current = 0;
  let variant = 0,
    old = 0,
    turned = -9,
    from = { x: 0, y: 0 };
  function washOut(s, x, y) {
    from = { x, y };
    old = variant;
    if (s.calm) dry();
    else {
      turned = s.t;
      current = 1 - current;
    }
    variant = (variant + 1) % 3;
  }
  // A second sheet is only useful during a wash. Keep the finished
  // print for the return trip and free the other once it is offscreen.
  function dry() {
    turned = -9;
    sheets[1 - current].release();
  }
  function draw(s) {
    const { c, W: w, H: h } = s,
      view = s.frame(0),
      narrow = s.narrow;
    const x = view.x,
      y = view.y - s.scroll;
    const iw = min(w * (narrow ? 0.925 : 0.639), (view.h * W) / H),
      ih = (iw * H) / W;
    if (y < -h * 0.7) return;
    const state = { x, y: view.y, w, h, narrow, iw, ih };
    const t = s.calm ? 1 : ease((s.t - turned) / 1.54);
    if (t < 1) {
      sheets[1 - current](c, state, old, -s.scroll, s.sharp);
      c.save();
      const radius =
        max(
          hypot(w - from.x, h - from.y),
          hypot(from.x, from.y),
          hypot(w - from.x, from.y),
          hypot(from.x, h - from.y),
        ) * t;
      const crest = new Path2D();
      for (let i = 0; i < 181; i++) {
        const a = (i * TAU) / 180;
        const d = radius * (1 + 0.005 * sin(a * 7 - s.t * 2) + 0.009 * cos(a * 4 + s.t * 4));
        crest.lineTo(from.x + d * cos(a), from.y + d * sin(a));
      }
      crest.closePath();
      line(c, crest, '#ace7e6a3', 7);
      c.clip(crest);
      stock.base(s);
      sheets[current](c, state, variant, -s.scroll, s.sharp);
      c.globalAlpha *= 1 - ease((t - 0.54) / 0.46);
      c.fillStyle = bloom(c, from.x, from.y, max(2, radius), '#0e4b7488', '#31949d2e', '#ffffff50');
      c.fillRect(0, 0, w, h);
      c.restore();
    } else sheets[current](c, state, variant, -s.scroll, s.sharp);
    if (!narrow) {
      crest(c, x, y - ih * 0.5, iw / 940, 0);
      crest(c, x, y + ih * 0.527, iw / 1000, PI);
    }
    c.drawImage(title, x - iw * 0.5, y - ih * 0.5, iw, ih);
  }
  return { washOut, draw, dry };
}
