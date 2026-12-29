/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// The railway runs through the letters, on to the signal box and out over town.

import { whenVisible } from './visible.js';
import { select, fit } from './press.js';
import { journey } from './journey.js';
import { abs, min, max, cos, sin, place } from './paintbox.js';
import { map } from './lines.js';
import { trackScale } from './rolling.js';
import { ticket, ticketSize } from './ticket.js';
import { interchange } from './interchange.js';
import { platform, destination } from './platform.js';
import { turnstile } from './turnstile.js';
import { skyline, cityScale } from './skyline.js';

const type = Promise.allSettled([
  document.fonts.load('700 88px "Asap Condensed"'),
  document.fonts.load('900 347px "Public Sans"'),
]);
await type;
await whenVisible();
let sheet;
const scenes = [ticket, interchange, platform, turnstile, skyline];
const formed = [];
const made = (i) => {
  select(i);
  return (formed[i] ??= scenes[i]());
};
function scale(s, i) {
  const { w, h } = s.frame(i);
  if (!i) return ticketSize(w, h);
  if (i === 4) return cityScale(w, h);
  return min(w / (i === 2 ? 1104 : 1116), min(h, s.H) / (i === 2 ? 824 : 787));
}
const play = (detail) => document.dispatchEvent(new CustomEvent('noise', { detail }));
const effects = ['punch', 'route', 'bell', 'token', 'depart'];
const switches = { pop: 'flaps', attract: 'coupling', orbit: 'orbit', pour: 'reservoir' };
// Leave the corners of the three instruments below the site links.
// The map and split-flap destinations match the same painted centre.
const headroom = [0, 19, 13, 21, 0];
function centre(s, f, i) {
  const side = abs(f.x - s.W / 2) > 0.096 * s.W;
  const y = side
    ? min(f.end, max(f.top, s.scroll)) - (f.end - f.top) / 2
    : f.top + min(headroom[i], f.h * 0.072);
  return y + f.y - s.scroll;
}
function transition(s, i) {
  return s.calm ? 0 : Math.sign(s.u - i) * (1 - s.at(i));
}
function stop(s, i) {
  const { W, H, c } = s;
  const f = s.frame(i);
  const { x, w, h } = f;
  const double = abs(x - W / 2) > 0.096 * W;
  const y = centre(s, f, i);
  const reach = i === 4 && double ? H * 0.5 : h * (i === 0 || i === 4 ? 0.5 : 0.537);
  if (y + reach <= 0 || y - reach >= H || !w || !h) return;
  const slide = transition(s, i);
  c.save();
  if (i === 0 || i === 4) {
    c.beginPath();
    const pad = i === 4 && double ? (H - h) / 2 : 0;
    c.rect(x - w / 2, y - h / 2 - pad, w, h + pad * 2);
    c.clip();
    place(c, x, y, 0, 1, () => made(i).draw(s, w, h + pad * 2));
  } else {
    const k = scale(s, i);
    const advance = i === 2 ? 0 : slide * 0.04;
    place(c, x, y + 0.033 * h * slide, advance, k * (1 - abs(slide) * 0.054), () => made(i).draw(s));
  }
  c.restore();
}
function answer(s, i, x, y) {
  if (i === 1 || (i === 2 && x != null)) {
    const f = s.frame(i);
    // Caption activation comes from the centre of the map's space in
    // the document. On a short screen the instrument stays in view as the
    // timetable scrolls by, so map this command to a plain advance.
    const caption = x === f.x && y === f.top + f.y - s.scroll;
    const z = transition(s, i);
    const k = scale(s, i) * (1 - abs(z) * 0.054);
    const dx = x - f.x;
    const dy = y - centre(s, f, i) - 0.033 * f.h * z;
    if (i === 2) {
      if (destination(dx, dy, k)) return;
      made(i).press(s);
    } else if (caption || !k) made(i).press(s, 0, 0);
    else
      made(i).press(
        s,
        (dx * cos(0.04 * z) + dy * sin(0.04 * z)) / k,
        (dy * cos(0.04 * z) - dx * sin(0.04 * z)) / k,
      );
  } else made(i).press(s);
  play(effects[i]);
}
const train = journey({
  pixels: 2830000,
  settle: 0,
  size(s) {
    for (let i = 0; i < 5; i++) fit(i, s.sharp * scale(s, i));
    fit(5, s.sharp * max(s.W / 1644, s.H / 968));
    fit(6, s.sharp * max(trackScale(s.W, s.frame(0).h), scale(s, 4) * 0.69));
    const frame = s.frame(4);
    formed[4]?.resize(frame.w, frame.h);
    select(5);
    sheet ??= map();
  },
  prepare(_, i) {
    made(i);
  },
  change(s, d) {
    formed[2]?.change(s, d);
    play(switches[s.app?.motion] ?? 'doors');
  },
  tap(s, x, y, i) {
    answer(s, i, x, y);
  },
  draw(s) {
    s.c.lineJoin = s.c.lineCap = 'round';
    sheet(s);
    for (let i = 0; i < 5; i++) stop(s, i);
  },
});
document.querySelector('[data-doors]')?.addEventListener('click', () => train?.act((s) => answer(s, 2)));
