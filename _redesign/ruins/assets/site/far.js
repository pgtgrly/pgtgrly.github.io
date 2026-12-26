/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// The other pages: the city from a long way off, in one drawing. Reading sends light down the line; at the end of a page the star has had enough to wake.
import './faces.js';
const c = document.querySelector('.city'),
  x = c.getContext('2d'),
  still = matchMedia('(prefers-reduced-motion: reduce)').matches;
let W = 0,
  H = 0,
  k = 1,
  back,
  wake = 0,
  want = 0,
  last = 0,
  seen = true,
  t = 0;
const rnd = (s) => () => (s = (s * 16807) % 2147483647) / 2147483647,
  mix = (a, b, t) => a + (b - a) * t;
/* one house in outline, w wide and h high, standing on 0. Each kind mixes what the front page's houses mix */
const KIND = [
  (g, w, h) => {
    let y = 0,
      s = w;
    for (let i = 0; i < 4; i++) {
      const f = h * 0.22;
      g.rect(-s * 0.36, -y - f, s * 0.72, f);
      g.moveTo(-s * 0.62, -y - f + 2);
      g.quadraticCurveTo(-s * 0.4, -y - f - 1, -s * 0.3, -y - f - f * 0.24);
      g.lineTo(s * 0.3, -y - f - f * 0.24);
      g.quadraticCurveTo(s * 0.4, -y - f - 1, s * 0.62, -y - f + 2);
      g.closePath();
      y += f;
      s *= 0.84;
    }
    g.moveTo(-s * 0.4, -y);
    g.lineTo(0, -h * 1.12);
    g.lineTo(s * 0.4, -y);
  },
  (g, w, h) => {
    const n = 6;
    for (let i = 0; i < n; i++) {
      const s = w * (1 - i * 0.14);
      g.rect(-s / 2, (-h * 0.8 * (i + 1)) / n, s, (h * 0.8) / n + 1);
      for (const q of [-1, 1]) {
        g.moveTo((q * s) / 2 - q * 4, (-h * 0.8 * (i + 1)) / n);
        g.lineTo((q * s) / 2 - q * 2, (-h * 0.8 * (i + 1)) / n - h * 0.05);
        g.lineTo((q * s) / 2, (-h * 0.8 * (i + 1)) / n);
      }
    }
    g.moveTo(-w * 0.14, -h * 0.8);
    g.quadraticCurveTo(-w * 0.16, -h * 0.93, 0, -h * 0.97);
    g.quadraticCurveTo(w * 0.16, -h * 0.93, w * 0.14, -h * 0.8);
    g.rect(-0.8, -h * 1.07, 1.6, h * 0.12);
  },
  (g, w, h) => {
    g.rect(-w / 2, -h * 0.46, w, h * 0.46);
    g.rect(-w * 0.37, -h * 0.7, w * 0.74, h * 0.26);
    g.rect(-w * 0.23, -h * 0.86, w * 0.46, h * 0.18);
    g.moveTo(-w * 0.2, -h * 0.86);
    g.quadraticCurveTo(-w * 0.2, -h * 0.98, 0, -h);
    g.quadraticCurveTo(w * 0.2, -h * 0.98, w * 0.2, -h * 0.86);
    g.rect(-0.8, -h * 1.14, 1.6, h * 0.16);
  },
  (g, w, h) => {
    g.moveTo(-w / 2, 0);
    g.lineTo(-w * 0.36, -h * 0.9);
    for (let i = 0; i < 7; i++) {
      const a = -w * 0.36 + (i * w * 0.72) / 7;
      g.lineTo(a, -h * (i % 2 ? 0.9 : 0.94));
      g.lineTo(a + (w * 0.72) / 7, -h * (i % 2 ? 0.9 : 0.94));
    }
    g.lineTo(w / 2, 0);
  },
  (g, w, h) => {
    g.moveTo(-w * 0.5, 0);
    g.quadraticCurveTo(-w * 0.16, -h * 0.6, -w * 0.34, -h * 0.93);
    g.lineTo(-w * 0.1, -h * 0.99);
    g.lineTo(w * 0.06, -h * 0.9);
    g.lineTo(w * 0.32, -h * 0.97);
    g.quadraticCurveTo(w * 0.16, -h * 0.6, w * 0.5, 0);
  },
];
function paint() {
  // the houses hold still, so they're drawn once, three rows deep
  back = [0, 1, 2].map((row) => {
    const o = document.createElement('canvas');
    o.width = c.width;
    o.height = c.height;
    const g = o.getContext('2d'),
      r = rnd(97 + row * 31);
    g.scale(k, k);
    g.translate(0, H * 0.8);
    const lit = document.createElement('canvas');
    lit.width = c.width;
    lit.height = c.height;
    const l = lit.getContext('2d');
    l.scale(k, k);
    l.translate(0, H * 0.8);
    g.fillStyle = ['#70504a', '#4a3331', '#241a18'][row];
    g.beginPath();
    for (let p = -20; p < W + 40;) {
      const h = H * [0.52, 0.46, 0.34][row] * (0.55 + r() * 0.75),
        w = h * (0.34 + r() * 0.24),
        m = p + w / 2,
        d = Math.abs(m - W / 2),
        kind = KIND[Math.floor(r() * 5)];
      if (d > H * [0.34, 0.5, 0.62][row]) {
        g.save();
        g.translate(m, 0);
        kind(g, w, h);
        g.restore();
        for (let i = 0; i < 9 + row * 5; i++)
          if (r() < 0.7) {
            l.fillStyle = r() < 0.3 ? '#fff0cf' : '#ffb955';
            l.fillRect(m + (r() - 0.5) * w * 0.5, -h * (0.08 + r() * 0.66), 1.4 + row * 0.5, 2.2 + row * 0.9);
          }
      }
      p += w * (row ? 0.92 : 0.8);
    }
    g.fill('nonzero');
    return [o, lit];
  });
}
function draw() {
  const s = (a, b) => `rgb(${a.map((v, i) => Math.round(mix(v, b[i], wake))).join()})`,
    R = H * 0.17,
    cx = W / 2,
    cy = H * 0.44,
    y = H * 0.8;
  x.setTransform(k, 0, 0, k, 0, 0);
  let g = x.createLinearGradient(0, 0, 0, y);
  g.addColorStop(0, s([52, 45, 66], [10, 11, 24]));
  g.addColorStop(0.7, s([165, 104, 80], [58, 44, 46]));
  g.addColorStop(1, s([214, 146, 96], [104, 78, 58]));
  x.fillStyle = g;
  x.fillRect(0, 0, W, H);
  const halo = (r, a) => {
    const g = x.createRadialGradient(cx, cy, R * 0.8, cx, cy, r);
    g.addColorStop(0, `rgba(255,${Math.round(mix(110, 214, wake))},${Math.round(mix(40, 140, wake))},${a})`);
    g.addColorStop(1, 'rgba(255,150,60,0)');
    x.fillStyle = g;
    x.fillRect(0, 0, W, H);
  };
  x.drawImage(back[0][0], 0, 0, W, H);
  halo(R * (3 + wake * 5), 0.5 + wake * 0.4);
  g = x.createRadialGradient(cx, cy, 0, cx, cy, R);
  g.addColorStop(0, s([255, 120, 30], [255, 252, 236]));
  g.addColorStop(0.75, s([170, 42, 12], [255, 226, 160]));
  g.addColorStop(1, s([70, 16, 8], [255, 178, 84]));
  x.fillStyle = g;
  x.beginPath();
  x.arc(cx, cy, R, 0, 7);
  x.fill();
  x.save();
  x.clip();
  x.globalAlpha = 1 - wake;
  const r = rnd(7);
  x.strokeStyle = '#ffb347';
  x.lineWidth = 1.5;
  x.fillStyle = '#2a0d08';
  for (let i = 0; i < 16; i++) {
    const a = r() * 6.3 + t * 0.02,
      q = R * Math.sqrt(r()) * 0.95,
      z = R * (0.12 + r() * 0.24);
    x.beginPath();
    for (let j = 0; j <= 8; j++) {
      const b = (j / 8) * 6.283,
        m = z * (0.7 + 0.5 * Math.sin(b * 3 + i));
      x.lineTo(cx + Math.cos(a) * q + Math.cos(b) * m, cy + Math.sin(a) * q + Math.sin(b) * m);
    }
    x.fill();
    x.stroke();
  }
  x.restore();
  x.strokeStyle = s([48, 32, 28], [40, 30, 26]);
  for (const [e, a, w] of [
    [1.22, 0.5, 2],
    [1.34, -0.9, 1.6],
    [1.46, 1.5, 1.4],
  ]) {
    x.lineWidth = (w * H) / 190;
    x.beginPath();
    x.ellipse(cx, cy, R * e, R * e * 0.34, a + t * 0.03 * (1 + wake * 4), 0, 7);
    x.stroke();
  }
  x.lineWidth = H * 0.022;
  for (const q of [-1, -0.45, 0.45, 1]) {
    x.beginPath();
    x.moveTo(cx + q * R * 1.5, y);
    x.quadraticCurveTo(cx + q * R * 2.05, cy - R * 0.5, cx, cy - R * 1.75);
    x.stroke();
  }
  for (const i of [1, 2]) {
    x.drawImage(back[i][0], 0, 0, W, H);
  }
  if (wake > 0.02) {
    x.globalAlpha = wake;
    for (const b of back) x.drawImage(b[1], 0, 0, W, H);
    x.globalAlpha = 1;
  }
  x.fillStyle = '#1b1612';
  x.fillRect(0, y, W, H - y);
  x.save();
  x.beginPath();
  x.rect(0, y, W, H - y);
  x.clip();
  x.globalAlpha = 0.55;
  x.translate(0, y * 2);
  x.scale(1, -1);
  x.drawImage(c, 0, 0, c.width, y * k, 0, 0, W, y);
  x.restore();
  x.fillStyle = 'rgba(20,18,15,.45)';
  for (let i = 0; i < 9; i++) x.fillRect(0, y + ((H - y) * (i + 0.5 + 0.2 * Math.sin(t + i))) / 9, W, 1.2);
  g = x.createLinearGradient(0, H * 0.9, 0, H);
  g.addColorStop(0, 'rgba(27,24,20,0)');
  g.addColorStop(1, '#1b1814');
  x.fillStyle = g;
  x.fillRect(0, H * 0.9, W, H * 0.1 + 1);
}
const read = () => {
  const e = document.documentElement,
    n = e.scrollHeight - innerHeight,
    p = n < 40 ? 0 : Math.min(1, scrollY / n);
  e.style.setProperty('--read', p.toFixed(3));
  want = p > 0.985 ? 1 : want > 0.9 && p > 0.5 ? 1 : 0;
  document.querySelector('.line')?.classList.toggle('full', p > 0.985);
};
function fit() {
  const w = c.clientWidth,
    h = c.clientHeight;
  if (!w || !h) return;
  W = w;
  H = h;
  k = Math.min(devicePixelRatio || 1, 2);
  c.width = W * k;
  c.height = H * k;
  paint();
  draw();
}
fit();
addEventListener('resize', fit);
addEventListener('scroll', read, { passive: true });
read();
new IntersectionObserver((e) => {
  seen = e[0].isIntersecting;
}).observe(c);
c.addEventListener('pointerdown', () => {
  want = want ? 0 : 1;
  if (still) {
    wake = want;
    draw();
  }
});
if (!still)
  requestAnimationFrame(function f(now) {
    const d = Math.min(0.1, Math.max(0, now - last) / 1000);
    last = now;
    wake += (want - wake) * Math.min(1, d * 1.6);
    if (seen && !document.hidden) {
      t += d;
      draw();
    }
    requestAnimationFrame(f);
  });
