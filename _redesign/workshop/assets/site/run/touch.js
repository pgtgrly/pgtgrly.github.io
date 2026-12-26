/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// What can be touched, and what the buttons do.
import { apps } from '../apps.js';
import { $, calm, noise } from './page.js';
import { Bang } from './bang.js';

export function touch(scene, { redraw }) {
  const { canvas } = scene;
  const here = (e) => {
    const box = canvas.getBoundingClientRect();
    return [(e.clientX - box.left) / scene.f.k + scene.cam, (e.clientY - box.top) / scene.f.k + scene.lift];
  };
  const inside = ([x0, y0, x1, y1], x, y, by = 1.5) =>
    x > x0 - by && x < x1 + by && y > y0 - by && y < y1 + by;

  // the thing under a point: what to do with it
  const find = (x, y) => {
    const { w, s, botch, fetch, theatre, tube, search } = scene;
    if (Math.hypot(x - w.orb.x, y - w.orb.y) < 15 && s.stop === 1) return () => put(!!scene.awake);
    if (inside([fetch.x - 13, fetch.y - 24, fetch.x + 13, fetch.y], x, y))
      return () => hello('fetch', 'bark');
    if (inside([botch.x - 12, botch.y - 34, botch.x + 12, botch.y], x, y))
      return () => hello('botch', 'beep');
    if (s.stop === 1 && inside(tube.lamp.box, x, y, 0))
      return apps.list.length > 1 ? () => apps.next() : null;
    if (s.stop === 3) {
      const seat = theatre.seats.find((o) => inside([o.x, o.y - o.who.h, o.x + o.who.w, o.y], x, y));
      if (seat) return () => ((seat.hop = 1), noise('hop'));
    }
    if (s.stop === 2) {
      const o = search.all.find((i) => Math.hypot(i.x - x, i.y - y) < 9);
      if (o) return () => ((o.lit = 1), noise('found'));
    }
    const pane = w.lamps.all
      .filter((l) => l.px.size && l !== tube.lamp && l !== w.stage.lamp && inside(l.box, x, y))
      .sort((a, b) => a.px.size - b.px.size)[0];
    return pane ? () => scene.flick(pane) : null;
  };
  const hello = (who, sound) => {
    scene.pet = { who, t: 0 };
    noise(sound);
  };

  const beds = document.querySelectorAll('[data-lights]');
  const put = (asleep) => {
    scene.sleep(asleep, scene.s.stop === 1 ? scene.w.orb : { x: scene.cam + scene.f.W / 2 });
    for (const b of beds) b.textContent = asleep ? b.dataset.wake : b.dataset.sleep;
    redraw();
  };
  for (const b of beds) {
    b.hidden = false;
    b.dataset.sleep = b.textContent;
    b.addEventListener('click', () => put(!!scene.awake));
  }

  const fuse = $('[data-fuse]');
  if (fuse) {
    fuse.hidden = false;
    fuse.addEventListener('click', () => {
      const { s } = scene;
      if (s.bang || scene.swap) return;
      if (calm) {
        s.long = true;
        for (const word of scene.words.values()) word.reset({ ...s, spelled: word.mine });
        noise('bang');
        return redraw();
      }
      s.long = false;
      s.bang = new Bang(scene);
    });
  }

  let down = null;
  canvas.addEventListener('pointermove', (e) => {
    const [x, y] = here(e);
    const mouse = e.pointerType === 'mouse';
    scene.pointer = mouse ? { x, y, fly: !calm, cx: e.clientX, cy: e.clientY } : null;
    if (mouse) canvas.style.cursor = find(x, y) ? 'pointer' : '';
  });
  canvas.addEventListener('pointerleave', () => (scene.pointer = null));
  document.addEventListener(
    'pointerover',
    (e) => scene.pointer && e.target !== canvas && (scene.pointer.over = true),
  );
  canvas.addEventListener('pointerdown', (e) => (down = [e.clientX, e.clientY]));
  canvas.addEventListener('pointerup', (e) => {
    if (!down || Math.hypot(e.clientX - down[0], e.clientY - down[1]) > 9) return;
    find(...here(e))?.();
    redraw();
  });

  // pointing at a title lights its lantern, or puts its slide on the cloth
  const point = (list, tell) =>
    document.querySelectorAll(`${list} li`).forEach((li, i) => {
      for (const [on, type] of [
        [true, 'pointerenter'],
        [true, 'focusin'],
        [false, 'pointerleave'],
        [false, 'focusout'],
      ])
        li.addEventListener(type, () => (tell(on ? i : null), redraw()));
    });
  point('.hung', (i) => (scene.s.post = i));
  point('.given', (i) => (scene.theatre.pinned = i));

  apps.on(({ app, was }) => {
    if (!calm) return scene.other(app, was);
    Object.assign(scene.s, { app, was, long: false });
    scene.word();
    for (const word of scene.words.values()) word.reset({ ...scene.s, spelled: word.mine });
    redraw();
  });
}
