/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// The row of things above a page swings when tapped. Nothing runs while they hang still.
import { whileVisible } from './visible.js';
const row = document.querySelector('.hung .row'),
  on = [...document.querySelectorAll('.hung .on')],
  calm = matchMedia('(prefers-reduced-motion: reduce)');
if (row && on.length) {
  const a = new Float32Array(on.length),
    v = new Float32Array(on.length);
  let run = false,
    last = 0;
  const at = on.map((g) => parseFloat(g.style.transformOrigin));
  const tick = (t) => {
    const dt = Math.min(0.04, Math.max(0, t - last) / 1000 || 0.016);
    last = t;
    let e = 0;
    for (let i = 0; i < a.length; i++) {
      v[i] += (-a[i] * 9 - v[i] * 0.55) * dt;
      a[i] += v[i] * dt;
      e = Math.max(e, Math.abs(a[i]) + Math.abs(v[i]));
      on[i].style.transform = `rotate(${a[i].toFixed(3)}deg)`;
    }
    if (e > 0.02 && !calm.matches) return;
    run = false;
    return false;
  };
  function wake() {
    if (run) return;
    run = true;
    whileVisible(tick, {
      target: row,
      resume(time) {
        last = time;
      },
    });
  }
  addEventListener(
    'click',
    (e) => {
      if (calm.matches || e.target.closest?.('a, button')) return;
      const box = row.getBoundingClientRect();
      if (e.clientY < box.top || e.clientY > box.bottom || e.clientX < box.left || e.clientX > box.right)
        return;
      const k = Math.max(box.width / 1600, box.height / 420);
      const x = (e.clientX - box.left - box.width / 2) / k + 800;
      let moved = false;
      at.forEach((p, i) => {
        const d = Math.abs(p - x);
        if (d > 140) return;
        v[i] = Math.max(-40, Math.min(40, v[i] + (p < x ? -30 : 30) * (1 - d / 140)));
        moved = true;
      });
      if (moved) wake();
    },
    { passive: true },
  );
  if (!calm.matches) {
    v.forEach((_, i) => {
      v[i] = 5 * Math.sin(i * 2.3);
    });
    wake();
  }
}
