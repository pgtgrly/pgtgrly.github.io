/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// The words of the third sheet are set while you look. The robot speaks, lead letters fly out of the microphone, each comes down on its
// place in the text, face to the paper, and jumps off again: where it was there is ink. It keeps up with whoever scrolls.
//
//   const words = spoken({ s, noise });
//   words.begin(page, done);  words.tick(dt);  words.put(b, down)
//   words.front               what is not printed yet, for the paper, or null when everything is there
import { clamp, mix, smooth } from './ease.js';
import { lead } from './loose.js';
import { sign } from './solids.js';
import { random } from '../paintbox.js';
import { INKS } from './colours.js';
import { level } from '../stage/levels.js';

const SLOPE = 44, // px that the end of a line is behind its beginning
  FLIGHT = 0.46,
  AFTER = 0.8,
  CLEAR = 0.3; // seconds until a letter that has printed is out of the way of what it printed

export function spoken({ s, noise }) {
  let page = null,
    parts = [], // of the page that the browser writes: { e, from, until, last }
    pieces = [], // one lead letter for two or three on the sheet: { x, y, w, h, late, at, … }
    trail = [], // how far the letters had been sent off, and when
    sent = 0,
    down_ = 1e6, // and how far they have come down
    gone = 0; // and up to where they have left again
  const words = () => page.forme.words;
  const late = (x, y) => y + ((x - words().x) / words().w) * SLOPE;
  function clear() {
    for (const { e } of parts) e.style.opacity = '';
    parts = [];
    pieces = [];
    down_ = 1e6;
  }
  return {
    clear,
    begin(its, done) {
      clear();
      page = its;
      if (done) return;
      const box = words(),
        r = random(12),
        top = page.stop.from - scrollY;
      parts = [...page.stop.el.querySelectorAll('.words > p, .words li, .foot')].map((e) => ({
        e,
        from: e.getBoundingClientRect().top - top,
        until: e.getBoundingClientRect().bottom - top,
        last: 0, // where the last letter of it comes down
      }));
      for (const { e } of parts) e.style.opacity = 0;
      for (const l of page.forme.lines) {
        if (l.y < box.y - 4 || l.x < box.x - 4 || l.x > box.x + box.w) continue;
        const n = Math.ceil(l.say.length / (level.now === 'full' ? 2.6 : 3.6));
        for (let i = 0; i < n; i++) {
          const x = l.x + (l.wide * (i + 0.5)) / n,
            y = l.y + l.high / 2,
            say = l.say[Math.floor((i * l.say.length) / n)].toUpperCase();
          pieces.push({
            x,
            y,
            w: Math.max(l.high * 0.8, (l.wide / n) * 0.98),
            h: l.high * 1.2,
            late: late(x, y),
            of: lead(r, { letter: sign(say) || sign('E'), ink: INKS[2][0], wet: 0.8 }),
            u: [r(), r(), r()],
            at: 1e9,
          });
        }
      }
      for (const p of parts)
        for (const q of pieces) if (q.y > p.from && q.y < p.until) p.last = Math.max(p.last, q.late);
      // the small print comes when it is quiet again
      for (const p of parts) p.last ||= box.y + box.h;
      sent = box.y - 10;
      gone = down_ = sent;
      trail = [[s.time, sent]];
    },
    tick(dt) {
      if (!parts.length) return;
      const box = words(),
        foot = box.y + box.h + SLOPE + 30,
        until = Math.min(foot, s.y + s.H + SLOPE - page.stop.from);
      sent = Math.max(sent, s.y - page.stop.from);
      // the further it is behind, the quicker it goes
      if (until > sent) sent = Math.min(until, sent + dt * Math.max(480 * s.e, (until - sent) * 2.6));
      trail.push([s.time, sent]);
      while (trail.length > 1 && trail[1][0] <= s.time - FLIGHT - CLEAR) trail.shift();
      if (trail[0][0] <= s.time - FLIGHT - CLEAR) gone = trail[0][1];
      for (const [at, y] of trail) if (at <= s.time - FLIGHT) down_ = y;
      for (const p of pieces) if (p.at > 1e8 && p.late < sent) p.at = s.time;
      for (const p of parts)
        if (p.last < gone && !p.there) {
          p.there = true;
          p.e.style.opacity = '';
          noise('sort');
        }
      if (down_ >= foot && s.time > pieces.reduce((t, p) => Math.max(t, p.at), 0) + FLIGHT + AFTER) clear();
    },
    get front() {
      if (!parts.length) return null;
      const { x, w } = words();
      return [SLOPE / w, 1, -down_ - (SLOPE / w) * x];
    },
    put(b, down) {
      if (!parts.length) return;
      const { source } = page.forme,
        { e } = s;
      for (const p of pieces) {
        const t = (s.time - p.at) / FLIGHT;
        if (t < 0 || t > 1 + AFTER / FLIGHT) continue;
        const [u, v, q] = p.u,
          deep = 30 * e;
        b.save();
        if (t < 1) {
          const k = smooth(t) * 0.5 + t * 0.5,
            arc = Math.sin(t * Math.PI);
          b.move(
            mix(source.x + (u - 0.5) * source.r, p.x, k) + arc * (v - 0.5) * 120 * e,
            mix(source.y + (v - 0.5) * source.r, p.y, t * t) - arc * 40 * e + down,
            -deep / 2 - arc * (120 + 190 * q) * e,
          );
          // it shows its face on the way, and turns it to the paper at the end
          b.turn('y', Math.PI * smooth((t - 0.45) / 0.5));
          b.turn('z', (1 - t) * (u - 0.5) * 7);
          b.turn('x', (1 - t) * (v - 0.5) * 5);
          b.zoom(mix(0.4, 1, clamp(t * 2.5)));
        } else {
          const f = (t - 1) * FLIGHT,
            g = 2700 * e;
          b.move(
            p.x + (u - 0.5) * 260 * e * f,
            p.y - 330 * e * (0.5 + v) * f + (g * f * f) / 2 + down,
            -deep / 2 - (90 + 420 * q) * e * f,
          );
          b.turn('y', Math.PI * (1 + Math.min(1, f * 2.6)));
          b.turn('x', f * (3 + 6 * u));
          b.turn('z', f * (v - 0.5) * 9);
        }
        b.block(0, 0, 0, p.w, p.h, deep, p.of);
        b.restore();
      }
    },
  };
}
