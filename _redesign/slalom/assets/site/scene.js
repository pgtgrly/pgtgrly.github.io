/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// Five views of one ski meet. Readers can reverse a turn or a fold
// halfway through it, or tap once to see the other pose at rest.
import { journey } from './journey.js';
import { loaded } from './faces.js';
import { painted } from './surface.js';
import { releasePaper, min, clip, ease, place } from './paintbox.js';
import { downhill } from './piste.js';
import { frame, scenery } from './card.js';
import { lift } from './lift.js';
import { relay } from './relay.js';
import { guide, chart } from './guide.js';
import { clock } from './clock.js';

const small = matchMedia('(max-width:47.5rem), (max-aspect-ratio:82/100)');
const scenes = [null, lift, relay, guide, clock];
const noises = ['edge', 'cable', 'gear', 'fold', 'tick'];
const speed = [0.784, 0.49, 0, 0.838, 0];
const cut = frame();
const buttons = [...document.querySelectorAll('button[data-tap]')];
const stops = scenes.map(() => ({ time: -25, count: 0 }));
function flip(s, i) {
  const part = stops[i];
  const elapsed = s.t - part.time;
  const rate = speed[i];
  const back = rate && !s.calm && !s.held ? (1 - clip(rate * elapsed)) / rate : 0;
  if (i === 4 && part.count % 2 === 1) s.lostTime = (s.lostTime || 0) + elapsed;
  part.time = s.t - back;
  part.count++;
  const caption = buttons[i];
  if (caption?.dataset?.reverse) {
    const before = caption.textContent;
    caption.textContent = caption.dataset.reverse;
    caption.dataset.reverse = before;
  }
}
function age(s, i) {
  const { time, count } = stops[i];
  if (s.calm || s.held) {
    if (i === 2 && count % 2) return 0.83;
    if (i === 4 && count % 2) return 0;
    return 20;
  }
  return s.t - time;
}
function view(s, i) {
  const f = s.frame(i);
  const k = min(f.w / 833, f.h / 616);
  const y = f.y + (small.matches ? f.top - s.scroll : (i - s.u) * s.H * 0.18);
  const opacity = small.matches ? 1 : s.at(i);
  if (opacity < 0.001 || y - 306 * k > s.H || y + 306 * k < 0) return;
  const { c } = s;
  place(c, f.x, y, 0, k, () => {
    c.globalAlpha = opacity;
    c.drawImage(s.print(i), -410, -304, 820, 608);
    c.clip(cut);
    scenes[i](c, s.t, age(s, i), s, stops[i].count);
  });
}
function draw(s) {
  const { c, W, H, t } = s;
  c.fillStyle = '#f6fbfa';
  c.fillRect(0, 0, W, H);
  c.lineCap = c.lineJoin = 'round';
  const top = s.frame(0).top - s.scroll;
  if (top > -H && s.u < 1) {
    place(c, 0, top, 0, 1, () => {
      c.globalAlpha = 1 - ease(s.u);
      s.piste ??= downhill(s);
      s.piste(c, t, age(s, 0), stops[0].count);
    });
  } else if (s.u > 1.65 && s.piste) {
    s.piste.release();
    s.piste = null;
  }
  if (s.u < 2 && s.map) {
    releasePaper(s.map);
    s.map = null;
  }
  if (s.u < 3 && s.dial) {
    releasePaper(s.dial);
    s.dial = null;
  }
  for (let i = 1; i < 5; i++) view(s, i);
}
await Promise.all([painted(), loaded]);
journey({
  draw,
  topInset: 56,
  density: 1.84,
  pixels: 1870000,
  settle: 0,
  still(s) {
    s.t = 2.48;
  },
  size(s) {
    releasePaper(s.map);
    releasePaper(s.dial);
    s.piste?.release();
    s.print?.release();
    s.map = s.dial = s.piste = null;
    s.print = scenery(s);
  },
  prepare(s, i) {
    s.print(i);
    if (i === 3) s.map ??= chart(s);
  },
  tap(s, x, y, i) {
    flip(s, i);
    document.dispatchEvent(new CustomEvent('noise', { detail: noises[i] }));
  },
  change(s) {
    flip(s, 2);
  },
});
