/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// What the visitor's hands do: a breath that lifts the nearest cloth and bends the flute, a gust where they touch, and answers from
// whoever is touched. Scrolling is never held back.
import { apps } from './apps.js';
import { clamp } from './gl.js';
import { KIND } from './sheets.js';
const CONTROL = 'a, button, p, h1, h2, h3, li, nav';

export function hands({
  now,
  world,
  view,
  gust,
  figures,
  play,
  sound,
  still,
  wake,
  show,
  page,
  size,
  signal,
}) {
  // the direction a point of the window lies in
  const way = (e) => {
    const [W, H] = size();
    const { shift, lens } = view();
    return [((e.clientX - W / 2) / H + shift[0]) / lens, ((H / 2 - e.clientY) / H + shift[1]) / lens];
  };
  // the nearest cloth at a tap, and where on it
  function under([x, y]) {
    const { eye } = view();
    const { cloth } = world();
    for (const s of cloth.shown ?? []) {
      const z = s.z - eye[2];
      if (z < 1.2 || s.kind === KIND.figures || s.kind === KIND.cord || s.seen < 0.3) continue;
      const [px, py] = [eye[0] + x * z, eye[1] + y * z];
      if (s.kind === KIND.piece || s.kind === KIND.folding) {
        const [cx, cy, w, h] = s.shape;
        if (Math.abs(px - cx) < w && Math.abs(py - cy + s.down) < h) return { s, x: px, y: py };
        continue;
      }
      let top = cloth.crest(s, px);
      if (s.kind === KIND.houses) top += s.shape[1] * 1.2;
      if (s.muslin && py < top - s.tall * 0.8) continue;
      if (py < top || (s.word && py < top + s.stand * 0.75)) return { s, x: px, y: py };
    }
    return null;
  }
  // A tap is one short gust, even if the reader leaves the finger on the cloth.
  let settle;
  let held;
  let colours = 0;
  addEventListener(
    'click',
    (e) => {
      if (!view() || e.target.closest(CONTROL) || String(getSelection())) return;
      const d = way(e);
      const [w, h] = size();
      figures.look = [clamp((e.clientX / w - 0.5) * 2.4, -1, 1), clamp((0.5 - e.clientY / h) * 2, -1, 1)];
      const cloth = under(d);
      if (held) held.touch.to = 0;
      held = cloth?.s;
      if (held) {
        Object.assign(held.touch, { x: cloth.x, y: cloth.y, to: 1.15 });
        play('lift', {
          gain: 0.55,
          pitch: 0.85 + Math.min(1, 6 / Math.max(1, held.z - view().eye[2])) * 0.4,
          gap: 0.5,
        });
        if (sound.on) sound.band?.bend?.(clamp((0.5 - e.clientY / h) * 150, -70, 70), 0.2);
      }
      clearTimeout(settle);
      settle = setTimeout(() => {
        if (held) held.touch.to = 0;
        if (sound.on) sound.band?.bend?.(0, 0.8);
        held = null;
      }, 550);
      const pan = (e.clientX / size()[0] - 0.5) * 1.2;
      const hit = figures.hit(...d, view());
      if (hit) figures.touch(hit, play);
      else {
        if (cloth?.s.kind === KIND.folding) apps.next();
        else {
          Object.assign(gust, { x: d[0], y: d[1], age: 0, by: 1 });
          play('gust', { pan });
          if (cloth?.s.swings)
            cloth.s.swings.v +=
              clamp((cloth.x - cloth.s.shape[0]) / cloth.s.shape[2], -1, 1) > 0 ? 1.1 : -1.1;
          if (cloth?.s.kind === KIND.houses) play('window', { pan, i: Math.floor(cloth.x) });
          // at the top there is colour for everybody
          if (Math.round(now.u) === 5 && now.u < 5.2) {
            figures.throw(d[0], d[1], { colour: (colours = (colours + 3) % 8), wide: 0.13 });
            play('puff', { pan });
          }
        }
      }
      if (still) wake();
    },
    { signal },
  );

  /* ---- buttons and lists ---- */
  const list = (s) => [...document.querySelectorAll(s)];
  for (const b of list('[data-do="bang"]'))
    b.addEventListener(
      'click',
      () => {
        figures.light(play);
        if (still) wake();
      },
      { signal },
    );
  // a talk or a post that is being read has the light behind it
  const attend = (li, on) => {
    const s = world().cloth.list.find((q) => q.el === li);
    if (!s) return;
    s.touch.to = on ? 0.7 : 0;
    [s.touch.x, s.touch.y] = s.shape;
    if (on) play('lift', { gain: 0.7, gap: 0.3 });
    if (still) wake();
  };
  for (const li of list('.talks li, .stones li')) {
    li.addEventListener('focusin', () => attend(li, true), { signal });
    li.addEventListener('focusout', () => attend(li, false), { signal });
  }
  // the Tab key takes the eye with it
  document.addEventListener(
    'focusin',
    ({ target }) => {
      const y = target.matches(':focus-visible') ? page.showing(target) : null;
      if (y !== null) show(y);
    },
    { signal },
  );

  // The end is the thread of light it all begins with. Going round again goes on from there.
  for (const a of list('.last a[href="#top"]'))
    a.addEventListener(
      'click',
      () => {
        if (!still) now.opened = 1.4;
        figures.stop = -1;
      },
      { signal },
    );
}
