/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
import { whileVisible } from './visible.js';
// The zoetrope card at the top of the inner pages: twelve little runners on a painted disc. Scrolling turns it, a strobe samples it.
const c = document.querySelector('.strip'),
  x = c?.getContext('2d'),
  calm =
    matchMedia('(prefers-reduced-motion: reduce)').matches ||
    new URLSearchParams(location.search).has('still'),
  TAU = Math.PI * 2,
  K = 12,
  S = Math.sin,
  C = Math.cos;
if (x) {
  const PAL = document.body.matches('.lost')
    ? ['#ff9fbd', '#0f7d5b', '#12936b', '#ffd23c']
    : ['#ffc21f', '#1833a8', '#1c3fd0', '#f0532f'];
  let W,
    H,
    D,
    ang = 0,
    shown = 0,
    v = 1,
    clock = 0,
    last = 0,
    y0 = scrollY;
  const fit = () => {
    D = Math.min(devicePixelRatio, document.documentElement.hasAttribute('data-low-power') ? 1 : 2);
    W = c.clientWidth;
    H = c.clientHeight;
    if (!W) return;
    c.width = W * D;
    c.height = H * D;
    draw();
  };
  const limb = (a, b, w) => {
      x.lineWidth = w;
      x.beginPath();
      x.moveTo(...a);
      x.lineTo(...b);
      x.stroke();
    },
    leg = (t, h) => {
      const q = ((t % 1) + 1) % 1;
      let X, Y;
      if (q < 0.32) {
        X = 0.26 - (q / 0.32) * 0.6;
        Y = 0;
      } else {
        const r = (q - 0.32) / 0.68;
        X = -0.34 + r * 0.6 + 0.14 * S(r * Math.PI);
        Y = 0.42 * Math.pow(S(r * Math.PI), 0.8);
      }
      const dx = X,
        dy = 0.05 + Y - h,
        L = Math.min(0.7, Math.hypot(dx, dy)),
        k = Math.sqrt(Math.max(0, 0.355 ** 2 - (L * L) / 4)),
        n = Math.hypot(dx, dy);
      return [
        [dx / 2 - (dy / n) * k, h + dy / 2 + (dx / n) * k],
        [X, h + dy],
      ];
    };
  function runner(p) {
    const h = 0.68 + 0.05 * Math.abs(S(TAU * p));
    x.lineCap = x.lineJoin = 'round';
    for (const s of [1, 0]) {
      const [k, f] = leg(p + s * 0.5, h),
        a = -0.95 * C(TAU * (p + s * 0.5)),
        sh = [0.12, h + 0.4],
        el = [sh[0] + 0.22 * S(a), sh[1] - 0.22 * C(a)];
      x.strokeStyle = s ? '#a9a6c0' : '#fff8ea';
      limb([0, h], k, 0.14);
      limb(k, f, 0.095);
      limb(f, [f[0] + 0.1, f[1]], 0.08);
      limb(sh, el, 0.09);
      limb(el, [el[0] + 0.2 * S(a + 1.4), el[1] - 0.2 * C(a + 1.4)], 0.08);
    }
    x.strokeStyle = PAL[3];
    limb([0.02, h + 0.06], [0.12, h + 0.4], 0.22);
    x.fillStyle = '#fff8ea';
    x.beginPath();
    x.arc(0.2, h + 0.68, 0.135, 0, TAU);
    x.fill();
  }
  function draw() {
    if (!W) return;
    const R = Math.max(W * 0.62, 560),
      cx = W / 2,
      cy = Math.max(64, H * 0.2) + R;
    x.setTransform(D, 0, 0, D, 0, 0);
    x.fillStyle = PAL[0];
    x.fillRect(0, 0, W, H);
    const near = Math.asin(Math.min(1, (W / 2 + 90) / R)) + 0.3;
    x.save();
    x.translate(cx, cy);
    x.rotate(shown);
    for (let i = 0; i < K * 4; i++) {
      x.fillStyle = PAL[1 + (i % 2)];
      x.beginPath();
      x.moveTo(0, 0);
      x.arc(0, 0, R, ((i - 0.5) / K / 4) * TAU, ((i + 0.52) / K / 4) * TAU);
      x.fill();
    }
    x.restore();
    const n = 36,
      size = Math.min(H * 0.5, ((R * TAU) / n) * 0.82);
    for (let i = 0; i < n; i++) {
      let a = (i / n) * TAU + shown;
      a = ((((a + Math.PI) % TAU) + TAU) % TAU) - Math.PI;
      if (Math.abs(a) > near) continue;
      x.save();
      x.translate(cx, cy);
      x.rotate(a);
      x.fillStyle = PAL[0];
      for (let j = -1.5; j < 2; j++)
        x.fillRect(((R * TAU) / n / 4) * j - (R * TAU) / n / 16, -R + 7, (R * TAU) / n / 8, 6);
      x.translate(-size * 0.1, -R + 26 + size * 1.42);
      x.scale(size, -size);
      x.scale(0.98, 0.98);
      runner(-i / K);
      x.restore();
    }
  }
  const place = TAU / 36,
    frame = (now) => {
      const dt = Math.min(0.05, Math.max(0, now - last) / 1000);
      last = now;
      const s = scrollY;
      if (!document.hidden && s < H + 40) {
        v += (s - y0) * 0.012;
        v = Math.max(-5, Math.min(5, v));
        v += (1 - v) * (1 - Math.exp(-dt * 1.8));
        ang += v * place * dt * 12;
        clock += dt * 12;
        if (clock >= 1) {
          clock %= 1;
          if (Math.abs(v - Math.round(v)) < 0.06) ang -= (ang - Math.round(ang / place) * place) * 0.3;
          shown = ang;
          draw();
        }
      }
      y0 = s;
    };
  fit();
  addEventListener('resize', fit);
  if (!calm)
    whileVisible(frame, {
      target: c,
      resume(now) {
        last = now;
        y0 = scrollY;
      },
    });
}
