/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// The head of the other pages: one row of houses, made twice. A cloud's edge goes slowly along it, and so does your pointer's light.
const c = document.querySelector('.far canvas'),
  root = document.documentElement,
  still = matchMedia('(prefers-reduced-motion: reduce)'),
  clamp = (v, a = 0, b = 1) => (v < a ? a : v > b ? b : v);
const rng = (s) => () => {
  s = (s + 0x6d2b79f5) | 0;
  let t = Math.imul(s ^ (s >>> 15), 1 | s);
  t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
  return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
};
const COL = [
    [214, 172, 128],
    [160, 184, 184],
    [208, 146, 118],
    [205, 196, 156],
    [218, 188, 140],
    [178, 188, 158],
    [196, 128, 104],
  ],
  page = [...location.pathname].reduce((n, q) => (n * 31 + q.charCodeAt(0)) | 0, 7);
let W = 0,
  H = 0,
  D = 1,
  real,
  drawn,
  ptr = null,
  at = 0,
  last = 0,
  seen = true;
function street() {
  // the plan both pictures are made from
  const r = rng(page),
    S = H,
    out = [];
  let x = -S * 0.1;
  while (x < W + S * 0.2) {
    const w = S * (0.42 + r() * 0.5),
      h = S * (0.42 + r() * 0.26),
      n = Math.max(1, Math.round(w / (S * 0.24)));
    out.push({
      x,
      w,
      h,
      n,
      col: COL[(r() * COL.length) | 0],
      rows: h > S * 0.55 ? 2 : 1,
      tree: r() < 0.32,
      door: (r() * n) | 0,
      seed: (r() * 1e9) | 0,
      gable: r() < 0.35,
    });
    x += w + (r() < 0.25 ? S * 0.1 : 0);
  }
  return out;
}
function make(pencil, plan) {
  const k = document.createElement('canvas');
  k.width = W * D;
  k.height = H * D;
  const g = k.getContext('2d'),
    base = H * 0.9,
    r = rng(page + 3);
  g.scale(D, D);
  const ink = (a) => `rgba(38,36,42,${a})`;
  const line = (x0, y0, x1, y1, w = 1, a = 0.85) => {
    const l = Math.hypot(x1 - x0, y1 - y0),
      j = () => (r() - 0.5) * Math.min(1.6, l * 0.03);
    g.strokeStyle = ink(a);
    g.lineWidth = w * (0.8 + r() * 0.4);
    g.beginPath();
    g.moveTo(x0 + j(), y0 + j());
    g.quadraticCurveTo((x0 + x1) / 2 + j() * 1.5, (y0 + y1) / 2 + j() * 1.5, x1 + j(), y1 + j());
    g.stroke();
  };
  const hatch = (x, y, w, h, gap, a, lean = 0.9) => {
    g.save();
    g.beginPath();
    g.rect(x, y, w, h);
    g.clip();
    for (let q = -h; q < w; q += gap * (0.7 + r() * 0.6))
      if (r() < 0.9) {
        const s = r() * 0.3,
          e = 0.7 + r() * 0.3;
        line(
          x + q + h * lean * (1 - s) - h * lean * 0.2,
          y + h * s,
          x + q + h * lean * (1 - e) - h * lean * 0.2,
          y + h * e,
          0.9,
          a,
        );
      }
    g.restore();
  };
  if (pencil) {
    g.fillStyle = '#f1ead9';
    g.fillRect(0, 0, W, H);
  } else {
    const s = g.createLinearGradient(0, 0, 0, base);
    s.addColorStop(0, '#4c7fb4');
    s.addColorStop(1, '#c4d3d6');
    g.fillStyle = s;
    g.fillRect(0, 0, W, H);
    for (let i = 0; i < W / 130; i++) {
      const x = r() * W,
        y = H * (0.08 + r() * 0.3),
        q = H * (0.1 + r() * 0.16);
      for (let j = 0; j < 9; j++) {
        const a = x + (r() - 0.5) * q * 4,
          b = y + (r() - 0.5) * q * 0.6,
          f = g.createRadialGradient(a, b, 0, a, b, q);
        f.addColorStop(0, '#fff8ee55');
        f.addColorStop(1, '#fff8ee00');
        g.fillStyle = f;
        g.fillRect(a - q, b - q, q * 2, q * 2);
      }
    }
  }
  for (const o of plan) {
    const { x, w, h } = o,
      y = base - h,
      e = H * 0.035,
      roof = H * 0.13,
      R = rng(o.seed);
    if (pencil) {
      g.fillStyle = '#f5efe1';
      g.fillRect(x, y, w, h);
      hatch(x, y, w, h, 6, 0.34);
      hatch(x, y, w, h * 0.3, 5, 0.3, 0.5);
      line(x, y, x, base, 1.6);
      line(x + w, y, x + w, base, 1.6);
      line(x, base, x + w, base, 1.4);
    } else {
      const q = o.col,
        s = g.createLinearGradient(x, y, x, base);
      s.addColorStop(0, `rgb(${q.map((v) => v * 0.66)})`);
      s.addColorStop(0.13, `rgb(${q})`);
      s.addColorStop(0.72, `rgb(${q.map((v) => v * 0.97)})`);
      s.addColorStop(0.74, `rgb(${q[0] * 0.7},${q[1] * 0.5},${q[2] * 0.44})`);
      s.addColorStop(1, `rgb(${q[0] * 0.56},${q[1] * 0.4},${q[2] * 0.36})`);
      g.fillStyle = s;
      g.fillRect(x, y, w, h);
      for (let i = 0; i < 90; i++) {
        g.fillStyle = R() < 0.5 ? '#ffffff12' : '#2a180c12';
        g.beginPath();
        g.ellipse(x + R() * w, y + R() * h, R() * 9 + 1, R() * 13 + 1, 0, 0, 7);
        g.fill();
      }
    }
    {
      const P = [
        [x - e, y + 2],
        [x + w + e, y + 2],
        [x + w - e * 1.4, y - roof],
        [x + e * 1.4, y - roof],
      ];
      g.beginPath();
      P.forEach((p, i) => g[i ? 'lineTo' : 'moveTo'](...p));
      g.closePath();
      if (pencil) {
        g.fillStyle = '#efe7d6';
        g.fill();
        P.forEach((p, i) => line(...p, ...P[(i + 1) % 4], 1.6));
      } else {
        const s = g.createLinearGradient(0, y - roof, 0, y);
        s.addColorStop(0, '#a24f33');
        s.addColorStop(1, '#c97450');
        g.fillStyle = s;
        g.fill();
        g.fillStyle = '#2a140c55';
        g.fillRect(x, y + 2, w, H * 0.02);
      }
      const m = Math.round(w / 6);
      for (let i = 1; i < m; i++) {
        const t = i / m,
          a = [x - e + (w + e * 2) * t, y + 1],
          b = [x + e * 1.4 + (w - e * 2.8) * t, y - roof];
        if (pencil) {
          if (R() < 0.8) line(...a, ...b, 0.9, 0.7);
          g.strokeStyle = ink(0.8);
          g.lineWidth = 1;
          g.beginPath();
          g.arc(a[0], a[1], 3, 0, Math.PI);
          g.stroke();
        } else {
          g.strokeStyle = i % 2 ? '#5a231455' : '#ffd6ae40';
          g.lineWidth = 1.6;
          g.beginPath();
          g.moveTo(...a);
          g.lineTo(...b);
          g.stroke();
        }
      }
    }
    const cw = w / o.n;
    for (let j = 0; j < o.rows; j++)
      for (let i = 0; i < o.n; i++) {
        const ww = Math.min(cw * 0.42, H * 0.1),
          low = j === o.rows - 1,
          dr = low && i === o.door,
          hh = dr ? H * 0.26 : H * 0.15,
          a = x + cw * (i + 0.5) - ww / 2,
          b = dr ? base - hh : y + H * 0.07 + j * H * 0.27;
        if (b + hh > base + 1) continue;
        if (pencil) {
          g.fillStyle = '#d6cdbb';
          g.fillRect(a, b, ww, hh);
          hatch(a, b, ww, hh, 3, 0.7);
          hatch(a, b, ww, hh, 4, 0.5, -0.7);
          for (const [p, q, s, t] of [
            [a, b, a + ww, b],
            [a, b, a, b + hh],
            [a + ww, b, a + ww, b + hh],
            [a - 3, b + hh, a + ww + 3, b + hh],
          ])
            line(p, q, s, t, 1.4);
          if (!dr) {
            line(a + ww / 2, b, a + ww / 2, b + hh, 1.2);
            line(a, b + hh * 0.4, a + ww, b + hh * 0.4, 1.1);
          }
        } else {
          const s = g.createLinearGradient(a, b, a + ww, b + hh);
          s.addColorStop(0, dr ? '#43604f' : '#1d2a33');
          s.addColorStop(1, dr ? '#35503f' : '#6d8592');
          g.fillStyle = s;
          g.fillRect(a, b, ww, hh);
          g.fillStyle = '#1a0e0866';
          g.fillRect(a, b, ww, 3);
          g.fillRect(a, b, 2, hh);
          g.strokeStyle = '#efe4cf';
          g.lineWidth = 1.5;
          if (!dr) {
            g.strokeRect(a + 0.5, b + 0.5, ww - 1, hh - 1);
            g.beginPath();
            g.moveTo(a + ww / 2, b);
            g.lineTo(a + ww / 2, b + hh);
            g.moveTo(a, b + hh * 0.4);
            g.lineTo(a + ww, b + hh * 0.4);
            g.stroke();
            g.fillStyle = '#d9cdb4';
            g.fillRect(a - 3, b + hh, ww + 6, 3);
            g.fillStyle = '#2a140c44';
            g.fillRect(a - 2, b + hh + 3, ww + 6, 3);
          }
        }
      }
    if (o.tree) {
      const X = x + w * 0.98,
        s = H * 0.19;
      if (pencil) {
        line(X, base, X, base - s * 1.4, 3);
        for (let i = 0; i < 60; i++) {
          const a = R() * 7,
            q = Math.sqrt(R()) * s,
            p = [X + Math.cos(a) * q, base - s * 2 + Math.sin(a) * q * 0.9],
            z = 2.5 + R() * 3;
          g.fillStyle = '#f1ead9';
          g.strokeStyle = ink(0.8);
          g.lineWidth = 1;
          g.beginPath();
          g.arc(...p, z, 0, 7);
          g.fill();
          g.stroke();
        }
      } else {
        g.strokeStyle = '#6a5844';
        g.lineWidth = 4;
        g.beginPath();
        g.moveTo(X, base);
        g.lineTo(X, base - s * 1.4);
        g.stroke();
        for (let i = 0; i < 260; i++) {
          const a = R() * 7,
            q = Math.sqrt(R()) * s,
            p = [X + Math.cos(a) * q, base - s * 2 + Math.sin(a) * q * 0.9],
            l = clamp(0.5 - ((Math.sin(a) * q) / s) * 0.5 + (R() - 0.5) * 0.5);
          g.fillStyle = `rgba(${50 + l * 110},${72 + l * 100},${28 + l * 40},.85)`;
          g.beginPath();
          g.ellipse(...p, 3.6, 2.2, R() * 3, 0, 7);
          g.fill();
        }
      }
    }
  }
  if (pencil) {
    for (let i = 0; i < W / 9; i++) {
      const x = r() * W,
        y = base + 3 + r() * (H - base - 5);
      line(x, y, x + 9 + r() * 12, y, 1, 0.5);
    }
    line(0, base, W, base, 1.6);
  } else {
    const s = g.createLinearGradient(0, base, 0, H);
    s.addColorStop(0, '#6e6353');
    s.addColorStop(0.2, '#b3a58e');
    s.addColorStop(1, '#a39680');
    g.fillStyle = s;
    g.fillRect(0, base, W, H - base);
    for (let y = base + 3, i = 0; y < H; y += 5, i++)
      for (let x = (i % 2) * 6 - 6; x < W; x += 12) {
        g.fillStyle = r() < 0.5 ? '#3b302455' : '#fff1d822';
        g.fillRect(x, y, 10.5, 1.2);
      }
  }
  return k;
}
function paint(t) {
  const g = c.getContext('2d'),
    n = Math.max(1, Math.round(W / 900));
  g.setTransform(1, 0, 0, 1, 0, 0);
  g.drawImage(real, 0, 0);
  g.save();
  g.scale(D, D);
  g.beginPath();
  const span = W / n;
  for (let i = -1; i <= n; i++) {
    const x = i * span + span * (0.18 + 0.16 * Math.sin(t * 0.07 + i * 2)),
      w = span * (0.5 + 0.08 * Math.sin(t * 0.05 + i)),
      e = (y) => Math.sin(y * 0.045 + i * 3) * 5 + Math.sin(y * 0.11 + i) * 3;
    for (let y = 0; y <= H; y += 6) g[y ? 'lineTo' : 'moveTo'](x + (H - y) * 0.5 + e(y), y);
    for (let y = H; y >= 0; y -= 6) g.lineTo(x + w + (H - y) * 0.5 + e(y + 90), y);
    g.closePath();
  }
  g.clip();
  g.drawImage(drawn, 0, 0, W, H);
  if (ptr) {
    g.beginPath();
    const [x, y] = ptr,
      a = 0.2,
      s = H * 0.46,
      q = [
        [-1, -0.62],
        [1, -0.62],
        [1, 0.62],
        [-1, 0.62],
      ].map(([u, v]) => [
        x + (u * Math.cos(a) - v * Math.sin(a)) * s,
        y + (u * Math.sin(a) + v * Math.cos(a)) * s,
      ]);
    q.forEach((p, i) => g[i ? 'lineTo' : 'moveTo'](...p));
    g.closePath();
    g.clip();
    g.drawImage(real, 0, 0, W, H);
  }
  g.restore();
}
function fit() {
  const w = c.clientWidth,
    h = c.clientHeight;
  if (!w || !h || (w === W && h === H)) return;
  W = w;
  H = h;
  D = Math.min(2, devicePixelRatio || 1);
  c.width = W * D;
  c.height = H * D;
  const plan = street();
  real = make(false, plan);
  drawn = make(true, plan);
  c.parentElement.classList.add('on');
  paint(at);
}
const loop = (now) => {
  const dt = Math.min(0.1, Math.max(0, now - last) / 1000);
  last = now;
  if (still.matches || document.hidden || !seen) {
    running = false;
    return;
  }
  at += dt;
  if (W) paint(at);
  requestAnimationFrame(loop);
};
let running = false;
const go = () => {
  if (running || still.matches) return;
  running = true;
  last = performance.now();
  requestAnimationFrame(loop);
};
if (c) {
  new IntersectionObserver((e) => {
    seen = e[0].isIntersecting;
    if (seen) go();
  }).observe(c);
  addEventListener('resize', fit);
  document.addEventListener('visibilitychange', go);
  c.addEventListener('pointermove', (e) => {
    const b = c.getBoundingClientRect();
    ptr = [e.clientX - b.left, e.clientY - b.top];
    if (still.matches) paint(at);
  });
  c.addEventListener('pointerleave', () => {
    ptr = null;
    if (still.matches) paint(at);
  });
  fit();
  go();
}
// a small sundial in the corner: its shadow goes round as you read
const read = () =>
  root.style.setProperty('--read', clamp(scrollY / Math.max(1, root.scrollHeight - innerHeight)).toFixed(4));
addEventListener('scroll', read, { passive: true });
addEventListener('resize', read);
read();
