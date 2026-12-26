/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// The row of things above a page swings when something passes it. Nothing runs while they hang still.
const row = document.querySelector('.hung .row'),
  on = [...document.querySelectorAll('.hung .on')],
  calm = matchMedia('(prefers-reduced-motion: reduce)');
if (row && on.length) {
  const a = new Float32Array(on.length),
    v = new Float32Array(on.length);
  let run = false,
    last = 0,
    px = 0,
    box = null;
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
    if (e > 0.02) requestAnimationFrame(tick);
    else run = false;
  };
  const wake = () => {
    if (!run) {
      run = true;
      last = performance.now();
      requestAnimationFrame(tick);
    }
  };
  addEventListener('resize', () => {
    box = null;
  });
  addEventListener(
    'scroll',
    () => {
      box = null;
    },
    { passive: true },
  );
  addEventListener(
    'pointermove',
    (e) => {
      if (calm.matches) return;
      box ||= row.getBoundingClientRect();
      const dx = e.clientX - px;
      px = e.clientX;
      if (e.clientY > box.bottom || Math.abs(dx) > 200) return;
      const k = Math.max(box.width / 1600, box.height / 420),
        x = (e.clientX - box.left - box.width / 2) / k + 800;
      let n = 0;
      at.forEach((p, i) => {
        const d = Math.abs(p - x);
        if (d < 70) {
          v[i] -= dx * 0.5 * (1 - d / 70);
          n++;
        }
      });
      if (n) wake();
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
