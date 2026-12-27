/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// Your hands on the tube: turn it, catch a thing in it (or in a mirror), light what can be lit.
import { $, reduced, root, still } from './page.js';
import { clamp, TAU } from './tools.js';
import { notch, seenAt } from './tube/mirrors.js';

export function hands(w) {
  const { mouse: m, hold } = w;
  let from = 0, // the angle the hand was at
    id = -1,
    moved = 0,
    hit = null,
    timer = 0;
  const angle = (e) => Math.atan2(e.clientY - w.my, e.clientX - w.mx),
    under = (X, Y) => {
      const [x, y] = seenAt(w, X, Y);
      let [best, near] = [null, 0.95];
      for (const t of w.T) {
        const d = Math.hypot(t.x - x, t.y - y) / t.s;
        if (t.k > 0.5 && d < near * (t.set === 'charm' ? 1.5 : 1)) [best, near] = [t, d];
      }
      return best;
    };
  // letters, stones and all jump when they are tapped. A bomb is lit, and the two charms have their own ideas
  const tap = (t) => {
    if (t.set === 'bomb') w.light();
    else if (t.set === 'charm') w.crew.touch(t);
    else {
      t.vy -= 260;
      t.w += 5;
      w.noise('chime', { gain: 0.5 });
    }
  };
  const letGo = () => {
    if (hold.thing) {
      const c = w.crew.find(hold.thing);
      if (c) c.held = null;
      else hold.thing.grab = null;
    }
    hold.thing = null;
    hold.turn = false;
    root.classList.remove('hand');
  };

  addEventListener('pointerdown', (e) => {
    const touch = e.pointerType === 'touch';
    if (e.button || e.target.closest('a, button, .tray')) return;
    if (!touch && e.target.closest('.in p, .in h2, .in h3, .in li')) return; // words can be selected
    w.idle = w.auto = moved = 0;
    id = e.pointerId;
    m.x = e.clientX;
    m.y = e.clientY;
    hit = w.aim === 0 ? under(e.clientX, e.clientY) : null;
    clearTimeout(timer);
    root.classList.add('hand');
    if (hit && !touch) {
      hold.thing = hit;
      return;
    }
    hold.turn = true;
    from = angle(e);
    if (!hit) return;
    const t = hit; // a finger turns, unless it rests on something
    timer = setTimeout(() => {
      if (id < 0 || moved >= 9) return;
      hold.turn = false;
      hold.thing = t;
      w.noise('chime', { gain: 0.5 });
    }, 260);
  });
  const turnBy = (e, dx) => {
    w.idle = 0;
    if (e.pointerType === 'touch') w.dragTo += dx * 0.009;
    else if (Math.hypot(e.clientX - w.mx, e.clientY - w.my) < 70) w.dragTo += dx * 0.008;
    else {
      const d = angle(e) - from;
      w.dragTo += d - Math.round(d / TAU) * TAU;
    }
    from = angle(e);
  };
  addEventListener(
    'pointermove',
    (e) => {
      const [dx, dy] = [e.clientX - m.x, e.clientY - m.y];
      if (m.x > -999) {
        m.vx = clamp(m.vx + dx * 0.5, -40, 40);
        m.vy = clamp(m.vy + dy * 0.5, -40, 40);
      }
      m.x = e.clientX;
      m.y = e.clientY;
      m.on = 1;
      if (w.aim === 1) w.sheet.to = [(e.clientX - w.mx) * 1.5, (e.clientY - w.my) * 1.5];
      if (e.pointerId === id) {
        moved += Math.abs(dx) + Math.abs(dy);
        if (hold.turn) turnBy(e, dx);
      }
      if (still && (w.aim || hold.thing || hold.turn)) w.redraw();
    },
    { passive: true },
  );
  const up = (e) => {
    if (e.pointerId !== id) return;
    id = -1;
    clearTimeout(timer);
    const t = moved < 8 ? hold.thing || hit : null;
    letGo();
    if (t && e.type === 'pointerup') tap(t);
    if (still) {
      w.settle(60);
      w.redraw();
    }
  };
  addEventListener('pointerup', up);
  addEventListener('pointercancel', up);
  addEventListener('touchmove', (e) => hold.thing && e.preventDefault(), { passive: false });
  addEventListener('selectstart', (e) => id >= 0 && e.preventDefault());

  addEventListener('keydown', (e) => {
    const s = { ArrowLeft: -1, ArrowRight: 1 }[e.key];
    if (!s || e.defaultPrevented || e.ctrlKey || e.metaKey || e.altKey) return;
    if (e.target.closest?.('.apps-nav, input, textarea, select')) return;
    e.preventDefault();
    w.auto = 0;
    w.turn(s * notch(w));
  });
  goTo(w);
}

// links and the Tab key go to a stop, not to a place on the page
function goTo(w) {
  const { secs } = w;
  document.addEventListener('focusin', (e) => {
    const i = secs.indexOf(e.target.closest?.('.stop'));
    if (i >= 0 && Math.abs(scrollY - i * w.stopH) > w.stopH * 0.2)
      scrollTo({ top: i * w.stopH, behavior: 'instant' });
  });
  for (const a of $('a[href^="#"]'))
    a.addEventListener('click', (e) => {
      const to = document.getElementById(a.hash.slice(1));
      if (!to) return;
      e.preventDefault();
      const i = Math.max(0, secs.indexOf(to)),
        jump = reduced || a.classList.contains('skip');
      scrollTo({ top: i * w.stopH, behavior: jump ? 'instant' : 'smooth' });
      if (i) to.focus({ preventScroll: true });
    });
}
