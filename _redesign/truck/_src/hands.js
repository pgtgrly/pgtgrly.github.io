/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// Hands, feet and horn. Drag or the arrow keys steer; a swipe up, the wheel or the up arrow overtake; a tap sounds the horn.
import { $, CALL, canvas, KINDS, say, still } from './page.js';
import { gap } from './driving.js';

const TAP = 8; // a finger that moved less than this many pixels was a tap

/* on: { honk(), tap(x, y), draw() }, drive: from driving.js */
export function hands(w, drive, on) {
  let grab = null;

  function pointers() {
    canvas.addEventListener('pointerdown', (e) => {
      if (still) return;
      grab = { x: e.clientX, y: e.clientY, last: e.clientY, from: w.x, far: 0 };
      w.held = w.x;
      canvas.classList.add('held');
      if (e.pointerType === 'mouse') canvas.setPointerCapture(e.pointerId);
    });
    addEventListener(
      'pointermove',
      (e) => {
        if (!grab) return;
        grab.last = e.clientY;
        grab.far = Math.max(grab.far, Math.hypot(e.clientX - grab.x, e.clientY - grab.y));
        const metre = w.vh / (2 * gap(w) * Math.tan((w.FOV * Math.PI) / 360));
        w.held = grab.from + ((e.clientX - grab.x) / metre) * (w.tall ? 1.9 : 1.15);
      },
      { passive: true },
    );
    const let_go = (e) => {
      if (!grab) return;
      const done = e.type === 'pointerup';
      const [dx, dy] = [e.clientX - grab.x, grab.y - (done ? e.clientY : grab.last)];
      const swipe =
        e.pointerType === 'touch' && Math.abs(dy) > (done ? 60 : 5) && Math.abs(dy) > Math.abs(dx) * 1.6;
      const tap = done && grab.far < TAP;
      grab = null;
      w.held = null;
      canvas.classList.remove('held');
      if (swipe) dy > 0 ? drive.pass() : drive.back();
      else if (tap) on.tap(e.clientX, e.clientY);
    };
    addEventListener('pointerup', let_go);
    addEventListener('pointercancel', let_go);
  }

  function wheel() {
    let roll = 0;
    addEventListener(
      'wheel',
      (e) => {
        if (e.ctrlKey || still) return;
        roll += e.deltaY;
        if (roll > 120) drive.pass();
        else if (roll < -160) drive.back();
        else return;
        roll = 0;
      },
      { passive: true },
    );
    setInterval(() => (roll *= 0.5), 300);
  }

  function keys() {
    const down = {};
    const steer = () => (w.input = (down.ArrowRight ?? 0) - (down.ArrowLeft ?? 0));
    const other = { ArrowUp: drive.pass, ArrowDown: drive.back };
    addEventListener('keydown', (e) => {
      if (e.altKey || e.ctrlKey || e.metaKey || e.target.closest?.('.apps-nav')) return;
      if (e.key === 'ArrowLeft' || e.key === 'ArrowRight') {
        down[e.key] = 1;
        steer();
      } else if (other[e.key]) {
        if (!e.repeat) other[e.key]();
      } else return;
      e.preventDefault();
    });
    addEventListener('keyup', (e) => {
      down[e.key] = 0;
      steer();
    });
  }

  function dash() {
    for (const b of document.querySelectorAll('[data-go]'))
      b.addEventListener('click', () => {
        drive.go(KINDS.indexOf(b.dataset.go));
        say(`Catching up with: ${CALL[b.dataset.go]}`);
        if (still) on.draw();
      });
    $('[data-pass]').addEventListener('click', () => {
      drive.pass();
      if (still) on.draw();
    });
    $('[data-horn]').addEventListener('click', on.honk);
    // tabbing to a link brings its truck
    document.addEventListener('focusin', (e) => {
      const kind = e.target.closest?.('.load')?.dataset.kind;
      if (!kind || kind === KINDS[w.i] || !e.target.matches('a, button')) return;
      drive.jump(KINDS.indexOf(kind));
      on.draw();
    });
  }
  pointers();
  wheel();
  keys();
  dash();
}
