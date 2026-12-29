/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// The words: the browser lays them out, then the beam writes every line in the same place.
import { sheets, phone, NN } from './box.js';
import { state } from './state.js';
import { wide, line, need, Loop } from './signal.js';
import { clamp, mix } from './kit/shape.js';
import { FIGS } from './page.js';
import { speller } from './words.js';
import { apps } from './apps.js';
import { swept } from './sweep.js';
import { ring } from './signal.js';

const STUDIO = 1;
const tray = apps.list.indexOf(speller);

/* the words: let the browser lay them out, then have the beam write every line in the same place */
const text = sheets.map(() => null);
export const stale = (i) => (text[i] = null); // its words have changed
export function words(i) {
  const el = sheets[i];
  if (!el) return [];
  const c = text[i];
  if (c && c.ver === state.ver) return c.S;
  const tf = el.style.transform;
  el.style.transform = 'none';
  const base = el.getBoundingClientRect(),
    out = [],
    R = document.createRange(),
    walk = document.createTreeWalker(el, NodeFilter.SHOW_TEXT);
  while (walk.nextNode()) {
    const n = walk.currentNode,
      P = n.parentElement;
    if (!n.data.trim() || P.closest('.vh')) continue;
    const cs = getComputedStyle(P),
      fs = parseFloat(cs.fontSize) / 100,
      h = fs * 0.7,
      link = P.closest('a,button'),
      b = +(cs.getPropertyValue('--b') || 1),
      card = P.closest('.app'),
      lean = cs.fontStyle === 'italic' ? 0.2 : 0,
      app = card
        ? cards(card).indexOf(card)
        : P.closest('[data-speller]')
          ? tray
          : P.closest('[data-do=pulse]')
            ? -1
            : null; // whose words these are
    let L1 = null;
    const lines = [];
    for (const m of n.data.matchAll(/\S+/g)) {
      R.setStart(n, m.index);
      R.setEnd(n, m.index + m[0].length);
      const r = R.getClientRects()[0];
      if (!r) continue;
      if (!L1 || Math.abs(r.top - L1.top) > 4)
        lines.push((L1 = { s: m[0], l: r.left, r: r.right, top: r.top, b: r.bottom }));
      else {
        L1.s += ' ' + m[0];
        L1.r = r.right;
      }
    }
    for (const q of lines) {
      const x = (q.l - base.left) / 100 - state.L.TW,
        mid = state.L.TH - ((q.top + q.b) / 2 - base.top) / 100,
        y = mid - h * 0.47,
        want = (q.r - q.l) / 100,
        have = wide(q.s, h),
        k = clamp(want / have, 0.8, 1.25),
        ps = line(q.s, 0, 0, h, [], b);
      for (const s of ps)
        for (const p of s.p) {
          p[0] = x + p[0] * k + lean * p[1];
          p[1] += y;
        }
      if (app != null) for (const s of ps) s.app = app;
      out.push(...ps);
      if (link)
        out.push({
          p: [
            [x, y - h * 0.42],
            [x + want, y - h * 0.42],
          ],
          b: 0.14 * b,
          link,
          app,
        });
    }
  }
  if (i === STUDIO) {
    const start = out.length;
    arrows(el, base, out);
    for (const s of out.slice(start)) s.control = true;
  }
  el.style.transform = tf;
  text[i] = { ver: state.ver, S: out };
  return out;
}
const cards = (card) => [...card.parentElement.querySelectorAll('.app')];
// the way from app to app: two arrows, and a dot for each
function arrows(el, base, out) {
  for (const b of el.querySelectorAll('.apps-nav button')) {
    const r = b.getBoundingClientRect(),
      x = (r.left + r.width / 2 - base.left) / 100 - state.L.TW,
      y = state.L.TH - (r.top + r.height / 2 - base.top) / 100,
      k = r.height / 100;
    if (!r.width) continue;
    if (b.dataset.step) {
      const s = b.dataset.step * k * 0.11;
      out.push({
        p: [
          [x - s, y + k * 0.24],
          [x + s, y],
          [x - s, y - k * 0.24],
        ],
        b: 1.5,
      });
    } else {
      // The lights, including the core of the selected lamp, need the
      // full beam. Only the letters have type on top of the glass.
      const r = k * 0.11;
      const lamp = [0.75, 0.45, 0.15].map((f) => ({
        p: ring(x, y, r * f, 0, 6.284, 10),
        b: 0.82,
        control: true,
      }));
      out.push({ p: ring(x, y, r, 0, 6.284, 14), b: 0.9, dot: +b.dataset.app, lamp });
    }
  }
}
// what stands there at this moment: the app that is shown, or the sweep from one to the next
let still = {};
// Page words stay fixed during a sweep. Walk them once to find its ends.
function limits(source, sweep, now) {
  const from = [],
    to = [];
  let a = Infinity,
    z = -Infinity,
    lo = Infinity,
    hi = -Infinity;
  for (const stroke of source) {
    if (stroke.app !== sweep.from && stroke.app !== now) continue;
    (stroke.app === now ? to : from).push(stroke);
    for (const [x, y] of stroke.p) {
      a = Math.min(a, x);
      z = Math.max(z, x);
      lo = Math.min(lo, y);
      hi = Math.max(hi, y);
    }
  }
  return (sweep.bounds = { from, to, a, z, flat: (lo + hi) * 0.5, source });
}
function shown(all) {
  const { sweep, L } = state,
    now = apps.at;
  if (!sweep && still.src === all && still.now === now) return still.S;
  const S = all.filter((s) => s.app == null || (!sweep && s.app === now) || (s.app === -1 && now !== tray));
  for (const s of all) if (s.dot === now) S.push(...s.lamp);
  if (sweep) {
    const at = mix(-L.TW - 0.6, L.TW + 0.6, sweep.p),
      { from, to, flat, a, z } = sweep.bounds?.source === all ? sweep.bounds : limits(all, sweep, now);
    S.push(...swept(from, at, true, flat), ...swept(to, at, false, flat));
    if (at > a - 1 && at < z + 1)
      S.push(
        {
          p: [
            [clamp(at - 1, a, z), flat],
            [clamp(at + 1, a, z), flat],
          ],
          b: 1.6,
        },
        { p: ring(at, flat, 0.06, 0, 6.284, 10), b: 4 },
      );
  }
  if (!sweep) still = { src: all, now, S };
  return S;
}
const loops = FIGS.map(() => null);
const DS = phone ? 0.05 : 0.04;
export function writing(i) {
  const S1 = i === STUDIO ? shown(words(i)) : words(i),
    c = loops[i];
  if (c && c.src === S1) return c;
  // while the sweep is on, the size of the last loop does
  const n =
    state.sweep && c
      ? c.l.n
      : Math.min(
          Math.round(NN * (i === 0 ? 0.4 : i === STUDIO ? 0.5 : 0.66)),
          Math.ceil(need(S1, DS) * 1.35) + 60,
        );
  const l = c?.l.n === n ? c.l : new Loop(n);
  let ds = (state.sweep && c?.ds) || DS;
  for (let tries = 0; tries < 30; tries++) {
    l.reset();
    // The fine centre of each stroke is set in type on the glass. Only the halo and the luminous
    // controls need rasterising by the tube, so the titles stay sharp at low resolution.
    for (const s of S1) l.trace(s.p, s.b * (s.control ? 0.052 : 0.0014), ds, 0.00012);
    if (l.k < n) break;
    ds *= 1.07;
  }
  l.rest();
  return (loops[i] = { src: S1, l, ds });
}
