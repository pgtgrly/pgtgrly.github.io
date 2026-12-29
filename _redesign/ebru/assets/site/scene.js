/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// Each leaf of the book rests on the same water.
import { journey } from './journey.js';
import { paced } from './surface.js';
import { rosette } from './rosette.js';
import { studio } from './marblers.js';
import { garden, bud } from './garden.js';
import { quill } from './quill.js';
import { water } from './water.js';
import { fly, specimen } from './wings.js';
import { signature } from './illuminate.js';
import { clip, min, max, ease } from './paintbox.js';

const sheets = [
  { page: signature },
  { page: garden, motif: bud },
  { page: studio, motif: rosette },
  { page: quill },
  { page: specimen, motif: fly },
];
const events = ['drop', 'bloom', 'comb', 'feather', 'wings'];
const sound = (detail) => document.dispatchEvent(new CustomEvent('noise', { detail }));
const spills = [];
const marks = new Float32Array(20);
const actions = sheets.map(() => ({ value: 0, goal: 0, start: 0, time: -2 }));
let hue = 0;
const hues = [2, 4, 3, 5, 0, 1];

function spread(s, x, y) {
  const f = s.frame(0),
    k = min(f.w, f.h);
  const px = (x - f.x) / k;
  const py = (y + s.scroll - f.top - f.y) / k;
  const inside = Math.abs(py) * k < f.h / 2 && Math.abs(px) * k < f.w / 2;
  const here = inside && Math.abs(px) + Math.abs(py) > 0.002;
  const a = 0.76 + hue * 2.4;
  if (spills.length === 5) spills.shift();
  spills.push({
    x: here ? px : (Math.sin(a) * 0.35 * f.w) / k,
    y: here ? py : (Math.cos(a) * 0.35 * f.h) / k,
    radius: 0.17 + 0.075 * (0.5 + 0.5 * Math.cos(a)),
    family: hues[hue++ % hues.length],
    since: s.t,
  });
}

async function book() {
  const [d] = await Promise.all([
    water(),
    document.fonts.load('700 130px "Cormorant Infant"').catch(() => {}),
  ]);
  if (!d) return;
  journey({
    topInset: 56,
    gl: d.gl,
    size: d.size,
    pixels: 1780000,
    density: 2,
    prepare(s, i) {
      d.use(s, i, sheets[i]);
    },
    draw: paced(d.gl, (s) => {
      for (let n = 0; n < spills.length; n++) {
        const p = spills[n],
          t = s.calm ? 1 : clip((s.t - p.since) / 1.08);
        marks[4 * n] = p.x;
        marks[4 * n + 1] = p.y;
        marks[4 * n + 2] = p.radius * (1 - 0.97 * (1 - t) ** 4);
        marks[4 * n + 3] = p.family;
      }
      d.begin(s.calm ? 0 : s.t, marks, spills.length);
      const scroll = s.scroll;
      for (let i = 0; i < sheets.length; i++) {
        const f = s.frame(i);
        const y =
          i && !s.narrow ? s.H / 2 + max(0, f.top - scroll) + min(0, f.end - scroll) : f.top + f.y - scroll;
        if (y - f.h / 2 >= s.H || y + f.h / 2 <= 0) continue;
        const a = actions[i];
        a.value = s.calm ? a.goal : a.start + (a.goal - a.start) * ease((s.t - a.time) / 0.92);
        d.sheet(s, i, y, sheets[i], a.value);
      }
    }),
    tap(s, x, y, i) {
      if (!i) spread(s, x, y);
      else {
        const a = actions[i];
        a.start = a.value;
        a.time = s.t;
        a.goal = a.goal ? 0 : 1;
      }
      sound(events[i]);
    },
    change(s, dir) {
      const a = actions[2];
      a.start = -dir;
      a.time = s.t;
      a.goal = 0;
    },
  });
}
await book().catch((e) => console.info('The bath could not be drawn.', e));
