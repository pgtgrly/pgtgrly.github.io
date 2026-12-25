// The other pages: the lettering, and a printed panel behind the title. Flat canvas, no 3D.
import { letter } from './font.js';
import { noise } from './kit/shape.js';
const inked = letter().catch(() => {});
const host = document.querySelector('.mast-in'),
  lost = document.body.classList.contains('lost');
if (host) {
  const c = document.createElement('canvas');
  c.className = 'halftone';
  c.setAttribute('aria-hidden', 'true');
  host.prepend(c);
  const x = c.getContext('2d');
  const paint = () => {
    const w = host.clientWidth,
      h = host.clientHeight,
      s = Math.min(2, devicePixelRatio || 1);
    if (!w || !h) return;
    c.width = w * s;
    c.height = h * s;
    x.setTransform(s, 0, 0, s, 0, 0);
    x.fillStyle = '#efe7d2';
    x.fillRect(0, 0, w, h);
    const p = 5,
      cx = w * 0.72,
      cy = h * 0.62,
      bx = w - Math.min(w * 0.17, 190),
      by = h * 0.56,
      R = Math.min(h * 0.27, w * 0.11, 105);
    const plate = (col, ang, ox, oy, f) => {
      x.fillStyle = col;
      x.globalCompositeOperation = 'multiply';
      const co = Math.cos(ang),
        si = Math.sin(ang),
        n = Math.ceil(Math.hypot(w, h) / p);
      x.beginPath();
      for (let i = -n; i < n; i++)
        for (let j = -n; j < n; j++) {
          const X = (i * co - j * si) * p,
            Y = (i * si + j * co) * p;
          if (X < -4 || Y < -4 || X > w + 4 || Y > h + 4) continue;
          const v = f(X, Y);
          if (v < 0.03) continue;
          const r = Math.sqrt(v / Math.PI) * p * 1.06;
          x.moveTo(X + ox + r, Y + oy);
          x.arc(X + ox, Y + oy, r, 0, 7);
        }
      x.fill();
      x.globalCompositeOperation = 'source-over';
    };
    const ray = (X, Y) => {
      const a = Math.atan2(Y - by, X - bx);
      return Math.floor((a * 26) / 6.2832 + 100) % 2;
    };
    plate(
      '#0a99c9',
      0.26,
      -1.4,
      0.8,
      (X, Y) => (ray(X, Y) ? 0.62 : 0.2) * Math.min(1, 0.25 + Math.hypot(X - bx, Y - by) / 420),
    );
    plate('#ffd41a', 0, 0.5, -1, (X, Y) => {
      const d = Math.hypot(X - bx, Y - by);
      return d < R * 2.1 ? 0.95 : Y > h * 0.86 ? 0.7 : 0;
    });
    plate('#e6216b', 1.31, 1.2, 1.2, (X, Y) => {
      const d = Math.hypot(X - bx, Y - by);
      return d < R * 2.1 ? 0.25 + 0.4 * Math.max(0, (Y - by) / R / 2) : Y > h * 0.86 ? 0.55 : 0;
    });
    x.strokeStyle = x.fillStyle = '#151216';
    x.lineCap = 'round';
    const line = (pts, wd) => {
        for (let i = 1; i < pts.length; i++) {
          x.lineWidth = wd * (0.65 + 0.7 * (noise(pts[i][0] * 0.03, pts[i][1] * 0.03, 2) * 0.5 + 0.5));
          x.beginPath();
          x.moveTo(...pts[i - 1]);
          x.lineTo(...pts[i]);
          x.stroke();
        }
      },
      circ = (X, Y, r, wd, a = 0, b = 6.3) =>
        line(
          [...Array(70)].map((_, i) => {
            const t = a + ((b - a) * i) / 69;
            return [X + Math.cos(t) * r, Y + Math.sin(t) * r];
          }),
          wd,
        );
    line(
      [
        [0, h * 0.86],
        [w * 0.4, h * 0.862],
        [w, h * 0.855],
      ],
      3,
    );
    circ(bx, by, R * 2.1, 3.4);
    // the bomb, asleep
    x.beginPath();
    x.ellipse(bx + R * 0.25, h * 0.885, R * 1.3, R * 0.16, 0, 0, 7);
    x.fill();
    x.beginPath();
    x.arc(bx, by + R * 0.3, R, 0, 7);
    x.fill();
    x.save();
    x.translate(bx + R * 0.42, by - R * 0.62);
    x.rotate(0.42);
    x.fillRect(-R * 0.3, -R * 0.24, R * 0.6, R * 0.4);
    x.restore();
    x.strokeStyle = '#151216';
    const fu = [...Array(20)].map((_, i) => {
      const t = i / 19;
      return [bx + R * (0.52 + 0.55 * t * t), by - R * (0.84 + 0.75 * Math.sin(t * 1.5))];
    });
    line(fu, R * 0.15);
    const ty = '#efe7d2';
    x.fillStyle = ty;
    x.strokeStyle = ty;
    x.save();
    x.translate(fu.at(-1)[0], fu.at(-1)[1]);
    x.lineWidth = R * 0.19;
    for (let i = 0; i < 3; i++) {
      x.rotate(Math.PI / 3);
      x.strokeStyle = '#151216';
      x.lineWidth = R * 0.3;
      x.beginPath();
      x.moveTo(0, -R * 0.3);
      x.lineTo(0, R * 0.3);
      x.stroke();
    }
    for (let i = 0; i < 3; i++) {
      x.rotate(Math.PI / 3);
      x.strokeStyle = ty;
      x.lineWidth = R * 0.19;
      x.beginPath();
      x.moveTo(0, -R * 0.3);
      x.lineTo(0, R * 0.3);
      x.stroke();
    }
    x.restore();
    x.strokeStyle = ty;
    x.lineWidth = R * 0.075;
    x.lineJoin = 'miter';
    x.beginPath();
    [
      [0.25, -0.1],
      [0.02, 0.16],
      [0.27, 0.32],
      [0.06, 0.55],
      [0.18, 0.76],
    ].forEach(([a, b], i) => x[i ? 'lineTo' : 'moveTo'](bx + a * R, by + b * R));
    x.stroke();
    x.beginPath();
    x.ellipse(bx - R * 0.42, by - R * 0.16, R * 0.2, R * 0.13, -0.7, 0, 7);
    x.fillStyle = '#8d8a86';
    x.fill();
    if (lost) {
      x.fillStyle = '#ebe2cc';
      x.strokeStyle = '#151216';
      const n = 46,
        H1 = host.querySelector('h1'),
        hr = host.getBoundingClientRect(),
        g = document.createRange();
      g.selectNodeContents(H1);
      const q = g.getBoundingClientRect(),
        mx = q.left - hr.left + q.width / 2,
        my = q.top - hr.top + q.height / 2,
        P = [...Array(n)].map((_, i) => {
          const a = (i / n) * 6.2832,
            r = 0.8 + 0.2 * noise(Math.cos(a) * 3, Math.sin(a) * 3, 4) + (i % 2 ? 0.035 : 0);
          return [
            mx + Math.cos(a) * r * (q.width * 0.72 + 26),
            my + Math.sin(a) * r * (q.height * 0.62 + 14),
          ];
        });
      x.beginPath();
      P.forEach((q, i) => x[i ? 'lineTo' : 'moveTo'](...q));
      x.closePath();
      x.save();
      x.shadowColor = '#0009';
      x.shadowBlur = 0;
      x.shadowOffsetX = -4 * s;
      x.shadowOffsetY = -4 * s;
      x.fill();
      x.restore();
      x.lineWidth = 1.5;
      x.stroke();
    }
  };
  paint();
  inked.then(paint);
  new ResizeObserver(paint).observe(host);
}
