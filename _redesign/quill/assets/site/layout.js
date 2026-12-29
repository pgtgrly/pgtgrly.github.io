/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// Where everything goes. The words are laid out by the page; the pictures take the rooms the page leaves for them.
// On the card x runs to the right and y runs up, so the top of the page is 0 and everything below it is less than 0.
import { wide } from './pictures/name.js';
import { trail, reach } from './pictures/path.js';
import { clamp } from './kit/shape.js';

const box = (el) => {
  const r = el.getBoundingClientRect();
  return [r.left + scrollX, -(r.bottom + scrollY), r.right + scrollX, -(r.top + scrollY)];
};
/* the words of a block, without the empty part beside short lines */
const words = (el) => {
  const all = [...el.children].filter((c) => c.offsetHeight).map(box);
  return [
    Math.min(...all.map((b) => b[0])),
    Math.min(...all.map((b) => b[1])),
    Math.max(...all.map((b) => b[2])),
    Math.max(...all.map((b) => b[3])),
  ];
};
export function measure(stops) {
  const [W, H] = [innerWidth, innerHeight];
  const narrow = W < H * 0.85;
  const sizes = narrow
    ? { u: 0.74, h: 10.5, thick: 0.82 }
    : { u: clamp(Math.min(W / 1280, H / 760), 0.8, 1.5), h: 0, thick: 0 };
  if (!narrow) Object.assign(sizes, { h: 15 * sizes.u, thick: 1.08 * sizes.u });
  const parts = Object.fromEntries(
    stops.map((el) => {
      const room = el.querySelector('.room');
      return [
        el.dataset.stop,
        { all: box(el), room: room && box(room), text: words(el.querySelector('.text')) },
      ];
    }),
  );
  const links = stops[0].querySelector('.top');
  if (links) parts.name.menu = box(links);
  return { W, H, narrow, sizes, parts };
}
/* the two words of the name, one above the other, as wide as the window allows */
export function lettering(name, { W, H, narrow, parts }) {
  // what stands up leans outwards, and the shadows fall to the right: on a phone that needs some paper
  const side = narrow ? W * 0.06 : W * 0.045;
  const gap = narrow ? 5 : W * 0.011;
  // On a phone turned sideways the roll needs its own column over
  // the introduction. Keep the raised letters out of both.
  const beside = !narrow && H <= 624;
  const room = beside
    ? Math.max(W * 0.36, parts.name.text[0] - side - W * 0.06)
    : W - side - (narrow ? W * 0.085 : side);
  const fit = (w) => (room - gap * (w.length - 1)) / wide(w);
  if (narrow) {
    const unit = name.map(fit);
    // The paper leans towards the lens. Leave space for the raised
    // edges below the links, and for the full roll above the first line.
    const top = Math.max(H * 0.15, parts.name.menu ? -parts.name.menu[1] + 20 : 128);
    const bottom = -parts.name.text[3] - Math.max(144, Math.sqrt(W * H) * 0.23);
    const tall = Math.max(W * 0.36, Math.min(H * 0.5, W * 1.16, bottom - top - 18));
    const all = unit.reduce((a, b) => a + Math.min(b, W * 0.24) * 2.6, 0);
    const high = unit.map((v) => (Math.min(v, W * 0.24) * 2.6 * tall) / all);
    return { at: [side, -top], form: { gap, between: 18, high, unit } };
  }
  const between = H * 0.032;
  const top = Math.max(H * 0.098, 74, parts.name.menu ? -parts.name.menu[1] + 25 : 0);
  const tall = (H * 0.943 - top - between * (name.length - 1)) / name.length;
  const unit = Math.min(...name.map(fit), tall / 0.98);
  return {
    at: [side, -top],
    form: { gap, between, high: name.map(() => Math.min(tall, unit * 1.75)), unit: name.map(() => unit) },
  };
}
/* The way of the one strip: down the margins, and in wide bends from one side to the other between two pictures.
   least: how much of it lies there from the beginning; most: how far the page can be scrolled */
export function ribbon({ W, H, narrow, parts }, start, least, most) {
  const side = narrow ? 11 : W * 0.018;
  const [left, right] = [side, W - side];
  const list = Object.values(parts);
  const way = [...start, [right, start.at(-1)[1] - H * 0.12], [right, list[0].all[1] - H * 0.02]];
  let at = right;
  const gaps = [];
  for (let i = 1; i < list.length; i++) {
    const [top, low] = [list[i - 1].all[1], list[i].all[3]];
    const gap = top - low;
    const to = at === right ? left : right;
    const swing = Math.min(gap * 0.36, W * 0.13);
    const inward = to === left ? -1 : 1;
    const bends = narrow ? 4 : clamp(Math.round((W / swing) * 0.62) * 2, 4, 10);
    way.push(
      [at + inward * W * 0.07, top - gap * 0.36],
      ['river', bends, swing],
      [to - inward * W * 0.07, low + gap * 0.3],
    );
    if (i < list.length - 1) way.push([to, low - H * 0.08], [to, list[i].all[1] + H * 0.03]);
    else way.push([to, low - H * 0.08], [to, low - H * 0.3], [to + inward * 90, low - H * 0.42]);
    gaps.push({ top, low, gap, to });
    at = to;
  }
  const points = trail(way);
  // The bends are laid while somebody sees them; beside the words the roll runs ahead, out of the window
  const knots = [[0, least]];
  const seams = [];
  const lefts = []; // where it runs down the left margin
  for (const { top, low, gap, to } of gaps) {
    const a = reach(points, top - gap * 0.25, knots.at(-1)[1]);
    const b = reach(points, low - H * 0.05, a);
    const y = Math.max(-top - H, knots.at(-1)[0] + H * 0.2);
    knots.push([y, a], [Math.max(-low - H * 0.64, y + 40), b]);
    seams.push((a + b) / 2);
    if (lefts.at(-1)?.length === 1) lefts.at(-1).push(a);
    if (to === left) lefts.push([b - 130]);
  }
  knots.push([Math.max(most, knots.at(-1)[0] + 40), (points.length - 1) * 2.5]);
  const laid = (y) => {
    const i = clamp(knots.findIndex((k) => k[0] > y) - 1, 0, knots.length - 2);
    if (y >= knots.at(-1)[0]) return knots.at(-1)[1];
    const [[y0, a], [y1, b]] = [knots[i], knots[i + 1]];
    return a + (b - a) * clamp((y - y0) / (y1 - y0));
  };
  const turned = (l) => (lefts.some(([a, b = 1e9]) => l > a && l < b) ? -1 : 1);
  return { points, seams, laid, side: turned };
}
