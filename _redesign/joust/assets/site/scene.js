/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// Tournament, ring, banner, charter, farewell. The long captions stay in
// normal flow. On a small screen the pictures travel with their own page.
import { journey } from './journey.js';
import { loaded } from './faces.js';
import { painted } from './surface.js';
import { place, min, max, ease } from './paintbox.js';
import { precinct } from './court.js';
import { pennon } from './banner.js';
import { arms } from './blazon.js';
import { champion } from './court-games.js';
import { writ } from './writ.js';
import { visor } from './visor.js';

const narrow = matchMedia('(max-width:47.5rem), (max-aspect-ratio:82/100)');
const cue = ['hooves', 'ring', 'salute', 'seal', 'lark'];
const moments = cue.map(() => ({ time: -12, turn: 0 }));
function mark(s, i) {
  moments[i].time = s.t;
  moments[i].turn++;
}
function age(s, i) {
  const e = moments[i];
  if (s.held || s.calm) return e.turn % 2 ? [0.51, 0.83, 0.65, 0.83, 1.07][i] : 12;
  return s.t - e.time;
}
function draw(s) {
  const { c, t, H } = s;
  const y = s.frame(0).top - s.scroll;
  s.court(c, s.u, y);
  if (y > -H && y < H) {
    place(c, 0, y, 0, 1, () => {
      c.globalAlpha = 1 - ease(s.u);
      s.title(c, t, age(s, 0), moments[0].turn);
    });
  }
  const small = narrow.matches;
  for (let i = 1; i < 5; i++) {
    const f = s.frame(i);
    const h = min(H, f.h);
    const opacity = small ? 1 : s.at(i);
    if (opacity <= 0.001) continue;
    const k = min(f.w / (i === 2 ? 701 : 672), max(76, h) / 572);
    const middle = f.y + (small ? f.top - s.scroll : (i - s.u) * h * 0.29);
    if (middle - 318 * k > H || middle + 318 * k < 0) continue;
    const a = age(s, i),
      n = moments[i].turn;
    place(c, f.x, middle, 0, k, () => {
      c.globalAlpha = opacity;
      if (i === 1) champion(c, t, a, n);
      if (i === 2) arms(c, t, s.app, ease(a * 3.09) * (1 - ease((a - 0.82) * 1.68)), n);
      if (i === 3) writ(c, t, a);
      if (i === 4) visor(c, t, a);
    });
  }
}
await Promise.all([painted(), loaded]);
journey({
  topInset: 56,
  draw,
  size(s) {
    s.court?.release();
    s.title?.release();
    s.court = precinct(s);
    s.title = pennon(s);
  },
  settle: 0,
  density: 1.94,
  pixels: 2150000,
  still(s) {
    s.t = 2.46;
  },
  tap(s, x, y, i) {
    mark(s, i);
    document.dispatchEvent(new CustomEvent('noise', { detail: cue[i] }));
  },
  change(s) {
    mark(s, 2);
  },
});
