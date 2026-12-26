/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// What the visitor's hands do: a breath that lifts the nearest cloth and bends the flute, a gust where they touch, and answers from
// whoever is touched. Scrolling is never held back.
import { apps } from './apps.js';
import { clamp } from './gl.js';
import { KIND } from './sheets.js';
import { cast } from './words.js';

const SPELL = 1600; // ms between two letters of a typed name
const CONTROL = 'a, button, input, label, p, h1, h2, h3, li, nav';

export function hands({ now, world, view, gust, figures, play, sound, still, wake, page, size }) {
  // the direction a point of the window lies in
  const way = (e) => {
    const [W, H] = size();
    const { shift, lens } = view();
    return [((e.clientX - W / 2) / H + shift[0]) / lens, ((H / 2 - e.clientY) / H + shift[1]) / lens];
  };
  // the nearest cloth under the pointer, and where on it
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
  let held = null;
  let bent = 0;
  function breathe(d, hard = 0.95) {
    const hit = under(d);
    if (held && held !== hit?.s) held.touch.to = 0;
    if (!hit) return void (held = null);
    const t = hit.s.touch;
    if (held !== hit.s) {
      play('lift', {
        gain: 0.55,
        pitch: 0.85 + Math.min(1, 6 / Math.max(1, hit.s.z - view().eye[2])) * 0.4,
        gap: 0.5,
      });
      if (t.by < 0.05) [t.x, t.y] = [hit.x, hit.y];
    }
    held = hit.s;
    t.to = hard;
    t.x += (hit.x - t.x) * 0.35;
    t.y += (hit.y - t.y) * 0.35;
  }
  let last = null;
  let since = 0;
  addEventListener(
    'pointermove',
    (e) => {
      const d = way(e);
      const [W, H] = size();
      figures.look = [clamp((e.clientX / W - 0.5) * 2.4, -1, 1), clamp((0.5 - e.clientY / H) * 2, -1, 1)];
      if (e.pointerType === 'touch' && !last) return;
      if (e.target.closest?.('a, button')) return;
      breathe(d);
      const hit = figures.hit(...d, view());
      document.documentElement.classList.toggle('touchable', Boolean(hit) || held?.kind === KIND.folding);
      // the flute leans towards where the breath comes from
      const cents = clamp((0.5 - e.clientY / H) * 150, -70, 70);
      if (sound.on && Math.abs(cents - bent) > 6) {
        bent = cents;
        sound.band?.bend?.(cents, 0.25);
      }
      since = e.timeStamp;
      if (still) wake();
    },
    { passive: true },
  );
  // nobody breathes any more: everything settles
  setInterval(() => {
    if (!since || performance.now() - since < 1400) return;
    since = 0;
    if (held) held.touch.to = 0;
    held = null;
    if (sound.on && bent) sound.band?.bend?.((bent = 0), 0.8);
  }, 400);
  addEventListener('pointerdown', (e) => {
    if (e.button) return;
    last = { x: e.clientX, y: e.clientY };
    if (!e.target.closest?.(CONTROL)) breathe(way(e), 1.15);
  });
  const up = (e) => {
    const from = last;
    last = null;
    if (e.type !== 'pointerup' || !from || Math.hypot(e.clientX - from.x, e.clientY - from.y) > 12) return;
    if (e.target.closest?.(CONTROL)) return;
    const d = way(e);
    const pan = (e.clientX / size()[0] - 0.5) * 1.2;
    const hit = figures.hit(...d, view());
    if (hit) figures.touch(hit, play);
    else {
      const cloth = under(d);
      if (cloth?.s.kind === KIND.folding) apps.next();
      else {
        Object.assign(gust, { x: d[0], y: d[1], age: 0, by: 1 });
        play('gust', { pan });
        if (cloth?.s.swings)
          cloth.s.swings.v += clamp((cloth.x - cloth.s.shape[0]) / cloth.s.shape[2], -1, 1) > 0 ? 1.1 : -1.1;
        if (cloth?.s.kind === KIND.houses) play('window', { pan, i: Math.floor(cloth.x) });
        // at the top there is colour for everybody
        if (Math.round(now.u) === 5 && now.u < 5.2) {
          figures.throw(d[0], d[1], { colour: (colours = (colours + 3) % 8), wide: 0.13 });
          play('puff', { pan });
        }
      }
    }
    if (held) setTimeout(() => e.pointerType === 'touch' && held && (held.touch.to = 0), 500);
    since = e.timeStamp;
    if (still) wake();
  };
  let colours = 0;
  addEventListener('pointerup', up);
  addEventListener('pointercancel', up);

  /* ---- buttons, lists and names ---- */
  const list = (s) => [...document.querySelectorAll(s)];
  for (const b of list('[data-do="bang"]'))
    b.addEventListener('click', () => {
      figures.light(play);
      if (still) wake();
    });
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
    li.addEventListener('pointerenter', () => attend(li, true));
    li.addEventListener('pointerleave', () => attend(li, false));
    li.addEventListener('focusin', () => attend(li, true));
    li.addEventListener('focusout', () => attend(li, false));
  }
  let [said, when] = ['', 0];
  addEventListener('keydown', (e) => {
    if (e.key.length !== 1 || e.ctrlKey || e.metaKey || e.altKey) return;
    said = (e.timeStamp - when < SPELL ? said : '') + e.key.toLowerCase();
    when = e.timeStamp;
    if (cast.robot && said.endsWith(cast.robot.toLowerCase())) figures.call('robot', play);
    if (cast.dog && said.endsWith(cast.dog.toLowerCase())) figures.call('dog', play);
    if (still) wake();
  });
  // the Tab key takes the eye with it
  document.addEventListener('focusin', ({ target }) => {
    const y = target.matches(':focus-visible') ? page.showing(target) : null;
    if (y !== null) requestAnimationFrame(() => scrollTo({ top: y, behavior: 'instant' }));
  });

  /* ---- round again ---- */
  // at the very end the page is only the thread it began with. Whoever goes on scrolling goes on with the beginning
  const again = () => {
    now.opened = 1.4;
    figures.stop = -1;
    scrollTo({ top: 0, behavior: 'instant' });
  };
  let push = 0;
  const over = (by) => {
    if (scrollY < page.end - 2) return void (push = 0);
    push += Math.max(0, by);
    if (push < 420) return;
    push = 0;
    again();
  };
  addEventListener('wheel', (e) => over(e.deltaY), { passive: true });
  let finger = null;
  addEventListener('touchstart', (e) => (finger = e.touches[0].clientY), { passive: true });
  addEventListener(
    'touchmove',
    (e) => {
      const y = e.touches[0].clientY;
      over((finger - y) * 1.5);
      finger = y;
    },
    { passive: true },
  );
  for (const a of list('.round a[href="#top"]'))
    a.addEventListener('click', (e) => {
      e.preventDefault();
      again();
    });
}
