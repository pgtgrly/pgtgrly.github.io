/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// Where everything stands, for one size of window. All in the page's own pixels.
import { measure } from './flock/places.js';

const TREES = 0.8; // how far down the page the water begins
const LOW = 790; // on a phone with less height than this, the pictures leave more room for the words

export function layout(w, h, dpr, name, band) {
  const wide = w > h * 1.02;
  // Sideways on a phone, leave the left half of the sky to the text.
  const beside = wide && !band && h <= 520;
  const short = !wide && !band && w < 700 && h < LOW;
  const span = Math.min(h * 1.1, w * 1.6);
  const view = { w, h, dpr, wide, short, band, span, horizon: Math.round(h * TREES) };
  view.bird = Math.max(3.7, Math.min(8, Math.min(w / 160, h / 92))); // how far a bird's wings reach
  view.each = view.bird ** 2 * 0.115; // square pixels to a bird, where they fly close

  // the name, a word to a line, with the sun for its full stop
  const rows = (name || ' ').toUpperCase().split(' ', 2).filter(Boolean);
  const sizes = rows.map((text) => measure(text));
  const widest = Math.max(0.6, ...sizes.map((m) => m.width));
  const up = Math.max(0.6, sizes[0]?.up ?? 0);
  const top = band
    ? h * 0.24
    : beside
      ? Math.max(60, h * 0.2)
      : Math.max(h * (wide ? 0.115 : 0.125), w <= 608 ? 108 : 64);
  const room = band ? 0.86 : beside ? 0.73 : 0.62; // how much of the sky the letters have, from top to foot
  const size = Math.min(
    (beside ? w * 0.45 : wide ? w * 0.76 : w - 30) / (widest + (band ? 0.9 : 0)),
    ((view.horizon - top) * room) / (up * (1 + 1.22 * (rows.length - 1) || 1)),
  );
  const cap = up * size;
  const left = beside
    ? w * 0.755 - (widest * size) / 2
    : wide
      ? (w - (widest + (band ? 0.9 : 0)) * size) / 2
      : 15;
  view.lines = rows.map((text, i) => ({ text, x: left, y: top + cap * (1 + 1.2 * i), size }));
  const foot = top + cap * (1 + 1.2 * Math.max(0, rows.length - 1));
  const r = cap * (band ? 0.3 : 0.49);
  const end = left + (sizes.at(-1)?.width ?? 0) * size;
  const edge = Math.min(w - r - 8, left + widest * size - r);
  view.stop = rows.length
    ? [Math.min(w - r * 0.7, Math.max(end + r * 1.35, band ? 0 : edge)), foot - (band ? r : cap / 2), r]
    : [w * 0.68, h * 0.42, h * 0.15];

  // the jetty comes in from the right. In a tall window it has a lower step, for the letters
  view.duo = band
    ? Math.min(h * 0.24, w * 0.2)
    : Math.min(h * (wide ? 0.16 : short ? 0.1 : 0.115), w * (wide ? 0.115 : 0.24));
  view.step = wide || band ? 0 : Math.min(44, w * 0.108);
  const under = Math.min(h * 0.075, Math.max(22, 25 + (h - 660) * 0.3)); // the water below the step
  view.deck = view.step ? h - view.step - under : h * 0.885;
  view.water = view.deck + (view.step ? view.step + 14 : Math.min(48, h * 0.06));
  view.jetty = band ? view.duo * 3.2 : wide ? Math.max(w * 0.5, view.duo * 5) : w * 0.94;
  const tall = h < 560 ? 0.12 : 0.33; // in a low window the words stand where the high reeds would be
  view.reeds = (t) =>
    Math.max(
      0.085,
      wide ? tall * Math.max(0, (0.12 - t) / 0.12) ** 0.8 : 0.1,
      0.24 * Math.max(0, (t - 0.93) / 0.07),
    );

  view.sway = Math.min(1, span / 880); // how far moving air carries a letter

  // the studio's disc
  const [disc, sits, lies] = short ? [0.76, 0.8, 0.8] : [1, 1, 1]; // on a low phone: how much smaller, and higher up
  view.disc = wide
    ? [w * 0.72, h * 0.38, Math.min(h * 0.25, w * 0.17)]
    : [w * 0.5, h * 0.18 * disc, Math.min(w * 0.25, h * 0.125) * disc];
  // where the giant sits, and how big one unit of him is
  view.giant = wide
    ? { x: w * 0.64, y: view.horizon + h * 0.005, size: Math.min(h * 0.68, w * 0.44) }
    : { x: w * 0.45, y: h * 0.425 * sits, size: Math.min(h * 0.33 * sits, w * 0.72) };
  view.nest = wide
    ? { x: w * 0.62, y: view.horizon + h * 0.02, size: Math.min(h * 0.62, w * 0.38) }
    : { x: w * 0.36, y: h * 0.4 * lies, size: Math.min(h * 0.34 * lies, w * 0.66) };
  view.dawn = wide
    ? [w * 0.68, view.horizon - h * 0.045, h * 0.12]
    : [w * 0.74, view.horizon - h * 0.085, h * 0.075];
  return view;
}
