/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */

// On a narrow strip of felt, the croupier keeps an indexed record of
// the cards. Full titles and controls stay on that slip. The card table,
// chips, wheel, hands and throws are the same ones through a turn.
import { readingApp } from './reader.js';
import { V } from './kit/geo.js';
import { clamp, smooth, mix } from './kit/shape.js';

function sights(w, at, kind, gap) {
  const points = Array.from({ length: 5 }, () => []);
  const box = (i, x, z, width, depth, high) => {
    for (const a of [-0.5, 0.5])
      for (const b of [-0.5, 0.5])
        for (const y of [0, high]) points[i].push(V(i * gap + x + a * width, y, z + b * depth));
  };
  const L = w.chips.L;
  box(0, 0, 0, L.w + 2, L.h + 1, 3);
  const [wx, wz, s] = at.studio.wheel;
  box(1, wx, wz, 17.8 * s, 17.8 * s, 1.8 * s);
  const [mx, mz, k] = at.studio.mach;
  box(1, mx, mz, 10.4 * k, 6.8 * k, 8 * k);
  for (const [x, z] of at.work.cards) box(2, x, z, 7.4, 6.7, 0.4);
  const [x, z] = at.work.shoe;
  box(2, x, z, 4, 6, 5);
  box(
    3,
    0,
    kind === 'tall' ? 4 : 1,
    kind === 'tall' ? 18 : kind === 'wide' ? 31 : 40,
    kind === 'tall' ? 34 : 20,
    2,
  );
  const [ax, az] = at.pack.at;
  box(3, ax, az, at.pack.len, 4, 4);
  for (const [x, z] of at.end.spots) box(4, x, z, at.end.plaque[0], at.end.plaque[1], 1.8);
  const [hx, hz] = at.end.house;
  box(4, hx, hz, 15, 6, 12);
  return points;
}

// The lens is reframed in place. Project the physical limits of the
// current deal first, then bring that rectangle into the open part of
// the table. This also follows the overhead camera and its tap rays.
const v = V();
function frame(w, points, view, amount) {
  if (!(amount > 0 && view)) return;
  const { cam, W, H } = w;
  let x0 = Infinity,
    x1 = -Infinity,
    y0 = Infinity,
    y1 = -Infinity;
  for (const p of points) {
    v.copy(p).applyMatrix4(cam.matrixWorldInverse);
    if (v.z > -0.4) return;
    const x = -v.x / v.z,
      y = v.y / v.z;
    x0 = Math.min(x0, x);
    x1 = Math.max(x1, x);
    y0 = Math.min(y0, y);
    y1 = Math.max(y1, y);
  }
  const { left, right, top, bottom } = view;
  const scale = 0.969 * Math.min((right - left) / (x1 - x0), (bottom - top) / (y1 - y0));
  if (!(scale > 0)) return;
  const pan = (W - left - right + (x0 + x1) * scale) / 2;
  const lift = (H - top - bottom + (y0 + y1) * scale) / 2;
  cam.fov = mix(cam.fov, (Math.atan(H / (2 * scale)) * 360) / Math.PI, amount);
  cam.setViewOffset(W, H, amount * pan, amount * lift, W, H);
}

export function ledger(w, at, kind, gap, apart) {
  const points = sights(w, at, kind, gap);
  const rows = [...document.querySelectorAll('.slip')].map((el, i) => ({
    el,
    i,
    stop: el.closest('.stop'),
    body: el.firstElementChild,
    travel: 0,
    shift: 0,
  }));
  const root = document.documentElement;
  let active = false,
    last = -1,
    raw = 0;

  function move(position) {
    raw = position;
    if (!active) return;
    for (const row of rows) {
      const offset = Math.round(row.travel * clamp((raw - row.i + 0.23) / 0.48));
      if (row.shift !== offset) {
        row.shift = offset;
        row.body.style.transform = offset ? 'translateY(-' + offset + 'px)' : '';
      }
    }
  }
  function read(i, target) {
    const row = rows[i];
    if (!active || !row?.travel) return i;
    if (!target || !row.el.contains(target)) return i - 0.235;
    const app = target.closest('.apps');
    const group = app && app.offsetHeight <= row.room - 12 ? app : target;
    const y =
      group.getBoundingClientRect().top - row.body.getBoundingClientRect().top + group.offsetHeight * 0.5;
    return i - 0.23 + 0.48 * clamp((y - row.room / 2) / row.travel);
  }
  function mark() {
    // Read sizes together so the card count does not determine the number
    // of layouts. A long invitation adds room to the native page scroll.
    const { W, H } = w;
    const narrow = W / H < 0.9;
    for (const row of rows) {
      const b = row.el.getBoundingClientRect();
      row.room = Math.max(1, row.el.clientHeight - 6);
      row.travel = active ? Math.max(0, row.body.offsetHeight - row.room) : 0;
      row.height = row.body.offsetHeight;
      if (!active) continue;
      const tall = narrow || row.i === 0;
      const split = row.i === 1 && root.classList.contains('split-table');
      row.view = {
        left: 6,
        right: tall || split ? W - 6 : b.left - 3,
        top: narrow ? 54 : 48,
        bottom: tall ? b.top - 2 : H - 3,
      };
    }
    for (const row of rows) {
      row.stop.classList.toggle('ruling', !!row.travel);
      row.stop.style.setProperty('--long', row.travel ? Math.ceil(row.travel * 1.7) + 'px' : '');
      if (!row.travel && row.shift) {
        row.shift = 0;
        row.body.style.transform = '';
      }
    }
    w.measure();
    move(raw);
  }
  function fit(reading) {
    const { W, H } = w;
    const narrow = W / H < 0.9;
    const use = kind === 'low' || narrow !== (kind === 'tall') || H < 625 || W < 356 || (!narrow && W < 950);
    root.classList.toggle('ledger', use);
    root.classList.toggle('split-table', use && !narrow && apart && W >= 780);
    if (active !== use) {
      active = use;
      last = -1;
      for (const p of w.prints) p.deal(active);
      for (const { el } of rows) el.classList.remove('current');
    }
    mark();
    if (reading == null) return;
    const i = Math.round(reading);
    const control = rows[i] && readingApp(false, rows[i].el);
    if (control) return read(i, control);
    return reading;
  }
  function show(u) {
    if (!active) return;
    const i = Math.max(0, Math.min(rows.length - 1, Math.round(u)));
    const distance = Math.abs(u - i);
    frame(w, points[i], rows[i].view, smooth(0.32, 0.019, distance));
    const next = distance > 0.28 ? -1 : i;
    if (last === next) return;
    last = next;
    for (const row of rows) row.el.classList.toggle('current', next === row.i);
  }
  const watch = new ResizeObserver((changes) => {
    if (
      !active ||
      changes.every(({ target }) => rows.find((row) => row.body === target)?.height === target.offsetHeight)
    )
      return;
    mark();
    const i = Math.round(raw);
    const focus = rows[i] && readingApp(false, rows[i].el);
    if (focus) scrollTo({ top: w.scrollFor(read(i, focus)), behavior: 'instant' });
  });
  for (const row of rows) watch.observe(row.body);
  w.onSize = fit;
  fit();
  return {
    read,
    move,
    show,
    get active() {
      return active;
    },
  };
}
