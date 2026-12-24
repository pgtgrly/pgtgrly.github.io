// A damaged cron job. One primitive draws everything here: a loose bar.
// Bars make the name, the five fields and every number in them. Knock them down and they fall;
// on the minute, the job runs and puts them back. No libraries: the solver below is all there is.

// A tab opened in the background can start with no size. Wait until there's something to measure.
if (!innerWidth || !innerHeight) await new Promise(go => { const look = () => { if (innerWidth && innerHeight) { removeEventListener('resize', look); go(); } }; addEventListener('resize', look); });

const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
const query = new URLSearchParams(location.search);
const TZ = 'Asia/Kolkata';

// ---------------------------------------------------------------- letters and digits made of straight bars
// Each glyph: [width, [x0, y0, x1, y1] ...] in a box one unit high.
const G = {
  P: [.62, [0, 0, 0, 1], [0, 0, .62, 0], [.62, 0, .62, .54], [.62, .54, 0, .54]],
  R: [.62, [0, 0, 0, 1], [0, 0, .62, 0], [.62, 0, .62, .54], [.62, .54, 0, .54], [.26, .54, .62, 1]],
  A: [.7, [0, 1, .35, 0], [.35, 0, .7, 1], [.14, .66, .56, .66]],
  N: [.64, [0, 0, 0, 1], [0, 0, .64, 1], [.64, 0, .64, 1]],
  V: [.7, [0, 0, .35, 1], [.35, 1, .7, 0]],
  G: [.64, [.64, 0, 0, 0], [0, 0, 0, 1], [0, 1, .64, 1], [.64, 1, .64, .54], [.64, .54, .36, .54]],
  0: [.5, [0, 0, .5, 0], [.5, 0, .5, 1], [.5, 1, 0, 1], [0, 1, 0, 0]],
  1: [.2, [.2, 0, .2, 1], [0, .14, .2, 0]],
  2: [.5, [0, 0, .5, 0], [.5, 0, .5, .46], [.5, .46, 0, 1], [0, 1, .5, 1]],
  3: [.5, [0, 0, .5, 0], [.5, 0, .5, 1], [.5, 1, 0, 1], [.14, .5, .5, .5]],
  4: [.54, [0, 0, 0, .58], [0, .58, .54, .58], [.42, 0, .42, 1]],
  5: [.5, [.5, 0, 0, 0], [0, 0, 0, .48], [0, .48, .5, .48], [.5, .48, .5, 1], [.5, 1, 0, 1]],
  6: [.5, [.5, 0, 0, 0], [0, 0, 0, 1], [0, 1, .5, 1], [.5, 1, .5, .5], [.5, .5, 0, .5]],
  7: [.5, [0, 0, .5, 0], [.5, 0, .14, 1]],
  8: [.5, [0, 0, .5, 0], [.5, 0, .5, 1], [.5, 1, 0, 1], [0, 1, 0, 0], [0, .5, .5, .5]],
  9: [.5, [.5, .5, 0, .5], [0, .5, 0, 0], [0, 0, .5, 0], [.5, 0, .5, 1], [.5, 1, 0, 1]],
  '-': [.22, [0, .5, .22, .5]], ' ': [.3],
};
const ARMS = [6, 8, 10, 12, 7];         // what one arm stands for: 10 minutes, 3 hours, 3 days, 1 month, 1 weekday
const COLORS = ['#e2126b', '#d6330b', '#006a78', '#3a25c0', '#0a6b38'];
const INK = '#2a0a33';

// The bars of a word, scaled so it stands `h` high from (x, y). Returns {bars, w}
function word(text, x, y, h, gap = .3) {
  const bars = []; let cx = x;
  for (const ch of text) { const g = G[ch]; if (!g) continue; for (const [a, b, c, d] of g.slice(1)) bars.push([cx + a * h, y + b * h, cx + c * h, y + d * h]); cx += (g[0] + gap) * h; }
  return { bars, w: cx - x - gap * h };
}
// An asterisk is a dial: the arm for the current value is the long one.
function star(n, value, cx, cy, R, T) {
  const bars = [], r0 = T * .56 / Math.sin(Math.PI / n);
  for (let i = 0; i < n; i++) { const a = i / n * Math.PI * 2 - Math.PI / 2, r1 = i === value ? R : R * .76; bars.push([cx + Math.cos(a) * r0, cy + Math.sin(a) * r0, cx + Math.cos(a) * r1, cy + Math.sin(a) * r1]); }
  return bars;
}
const pose = ([x0, y0, x1, y1]) => ({ x: (x0 + x1) / 2, y: (y0 + y1) / 2, a: Math.atan2(y1 - y0, x1 - x0), hl: Math.hypot(x1 - x0, y1 - y0) / 2 });

// ---------------------------------------------------------------- time
const fmt = new Intl.DateTimeFormat('en-GB', { timeZone: TZ, year: 'numeric', month: 'numeric', day: 'numeric', hour: 'numeric', minute: 'numeric', second: 'numeric', hour12: false });
function clock(ms = Date.now()) {
  const p = {}; for (const { type, value } of fmt.formatToParts(ms)) p[type] = +value;
  p.hour %= 24; p.dow = new Date(Date.UTC(p.year, p.month - 1, p.day)).getUTCDay(); return p;
}
const armOf = (c, i) => [Math.floor(c.minute / 10), Math.floor(c.hour / 3), Math.min(9, Math.floor((c.day - 1) / 3.1)), c.month - 1, c.dow][i];
const inField = (f, v) => f === '*' || f.split(',').some(p => { const [a, b] = p.split('-').map(Number); return b === undefined ? v === a : v >= a && v <= b; });
// Days until an expression is next due, looking at whole days in Bangalore.
function due(expr) {
  const [m, h, d, mo, w] = expr.split(' '), c = clock(), t0 = Date.UTC(c.year, c.month - 1, c.day);
  for (let i = 0; i < 800; i++) {
    const t = new Date(t0 + i * 864e5); if (!inField(d, t.getUTCDate()) || !inField(mo, t.getUTCMonth() + 1) || !inField(w, t.getUTCDay())) continue;
    if (i === 0 && m !== '*' && h !== '*' && (+h * 60 + +m) < c.hour * 60 + c.minute) continue;
    return { days: i, date: t, now: i === 0 && (m === '*' || (+h === c.hour && +m === c.minute)) };
  }
  return null;
}
const MONTHS = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];
const say = d => !d ? '' : d.now ? 'running now' : d.days === 0 ? 'today' : d.days === 1 ? 'tomorrow' : `in ${d.days} days`;

// ---------------------------------------------------------------- a board of bars, with an optional floor
const wrapHalf = a => { a = (a + Math.PI / 2) % Math.PI; if (a < 0) a += Math.PI; return a - Math.PI / 2; };
class Board {
  constructor(canvas, opt) { this.cv = canvas; this.x2 = canvas.getContext('2d'); this.opt = opt; this.bars = []; this.solids = []; this.grab = null; this.loose = 0; this.raf = 0; this.T = 20; this.last = 0; this.tick = this.tick.bind(this); }
  // slots: [{key, color, T, bars: [[x0,y0,x1,y1]...], pool}] — pool bars are kept so that fields can become numbers
  set(slots, instant) {
    const old = new Map(); for (const b of this.bars) { if (!old.has(b.key)) old.set(b.key, []); old.get(b.key).push(b); }
    const next = [];
    for (const s of slots) {
      const have = old.get(s.key) || [], n = Math.max(s.pool || 0, s.bars.length);
      // match each home to the nearest bar we already have, so morphs travel short distances
      const homes = Array.from({ length: n }, (_, i) => pose(s.bars[i % s.bars.length]));
      const free = have.slice();
      for (const h of homes) {
        let b = null; if (free.length) { let k = 0, best = 1e9; free.forEach((f, i) => { const d = (f.home.x - h.x) ** 2 + (f.home.y - h.y) ** 2 + 900 * Math.abs(wrapHalf(f.home.a - h.a)); if (d < best) { best = d; k = i; } }); b = free.splice(k, 1)[0]; }
        if (!b) b = { ...h, vx: 0, vy: 0, w: 0, held: true, from: null, t: 1, delay: 0 };
        b.key = s.key; b.color = s.color; b.r = s.T / 2; b.home = h;
        if (instant && b.held) Object.assign(b, h, { t: 1, from: null }); else if (b.held) { b.from = { x: b.x, y: b.y, a: b.a, hl: b.hl }; b.t = 0; b.dur = .5; b.delay = Math.random() * .08; }
        next.push(b);
      }
    }
    this.bars = next; this.wake();
  }
  size(w, h) { const k = Math.min(devicePixelRatio || 1, 2); this.W = w; this.H = h; this.k = k; this.cv.width = Math.round(w * k); this.cv.height = Math.round(h * k); }
  release(b, vx = 0, vy = 0, w = 0) {
    if (b.held) { b.held = false; const m = (b.hl * 2 + b.r) * b.r / 260; b.im = 1 / m; b.ii = 1 / (m * ((b.hl * 2 + b.r * 2) ** 2) / 12); b.still = 0; b.born = performance.now(); }
    b.vx += vx; b.vy += vy; b.w += w; this.wake();
  }
  repair(stagger = .5) {
    for (const b of this.bars) if (!b.held) { b.held = true; b.from = { x: b.x, y: b.y, a: b.a, hl: b.hl }; b.t = 0; b.dur = .75; b.delay = (b.home.x / Math.max(1, this.W)) * stagger + Math.random() * .12; b.vx = b.vy = b.w = 0; }
    this.grab = null; this.wake();
  }
  knock(x, y, R, power) {
    let n = 0; for (const b of this.bars) { const c = Math.cos(b.a) * b.hl, s = Math.sin(b.a) * b.hl, t = Math.max(-1, Math.min(1, ((x - b.x) * c + (y - b.y) * s) / (b.hl * b.hl || 1))), px = b.x + c * t, py = b.y + s * t, dx = px - x, dy = py - y, d = Math.hypot(dx, dy);
      if (d < R) { const k = power * (1 - d / R * .6), u = 1 / (d || 1); this.release(b, (dx * u + (Math.random() - .5) * .7) * k, (dy * u - .55) * k, (Math.random() - .5) * 14); n++; } }
    return n;
  }
  hit(x, y, slop = 6) { let best = null, bd = 1e9; for (const b of this.bars) { const c = Math.cos(b.a) * b.hl, s = Math.sin(b.a) * b.hl, t = Math.max(-1, Math.min(1, ((x - b.x) * c + (y - b.y) * s) / (b.hl * b.hl || 1))), d = Math.hypot(b.x + c * t - x, b.y + s * t - y) - b.r; if (d < slop && d < bd) { bd = d; best = b; best.gt = t; } } return best; }

  // Position-based rigid capsules. Small steps, one pass each.
  physics(dt) {
    const L = this.bars.filter(b => !b.held), n = L.length; if (!n) return false; const SUB = 7, h = dt / SUB, W = this.W, H = this.H, g = 2300;
    const pairs = []; for (let i = 0; i < n; i++) for (let j = i + 1; j < n; j++) { const a = L[i], b = L[j], R = a.hl + b.hl + a.r + b.r + 24; if ((a.x - b.x) ** 2 + (a.y - b.y) ** 2 < R * R) pairs.push(a, b); }
    for (let s = 0; s < SUB; s++) {
      for (const b of L) { b.vy += g * h; b.px = b.x; b.py = b.y; b.pa = b.a; b.x += b.vx * h; b.y += b.vy * h; b.a += b.w * h; b.hits = 0; }
      if (this.grab) { const b = this.grab.b, c = Math.cos(b.a), q = Math.sin(b.a), rx = c * b.hl * this.grab.t, ry = q * b.hl * this.grab.t; this.push(b, rx, ry, (this.grab.x - b.x - rx) * .22, (this.grab.y - b.y - ry) * .22); }
      for (let i = 0; i < pairs.length; i += 2) this.touch(pairs[i], pairs[i + 1]);
      for (const b of L) {
        const c = Math.cos(b.a) * b.hl, q = Math.sin(b.a) * b.hl;
        for (const e of [-1, 1]) {
          const rx = c * e, ry = q * e, x = b.x + rx, y = b.y + ry;
          if (y + b.r > H) this.wall(b, rx, ry, 0, -1, y + b.r - H);
          if (x - b.r < 0) this.wall(b, rx, ry, 1, 0, b.r - x); if (x + b.r > W) this.wall(b, rx, ry, -1, 0, x + b.r - W);
          for (const z of this.solids) { const qx = Math.max(z.x, Math.min(z.x + z.w, x)), qy = Math.max(z.y, Math.min(z.y + z.h, y)); let dx = x - qx, dy = y - qy, d = Math.hypot(dx, dy);
            if (d > 0 && d < b.r) this.wall(b, rx, ry, dx / d, dy / d, b.r - d);
            else if (d === 0) { const l = x - z.x, r = z.x + z.w - x, u = y - z.y, m = Math.min(l, r, u); if (m === u) this.wall(b, rx, ry, 0, -1, u + b.r); else if (m === l) this.wall(b, rx, ry, -1, 0, l + b.r); else this.wall(b, rx, ry, 1, 0, r + b.r); } }
        }
        for (const z of this.solids) for (const [zx, zy] of [[z.x, z.y], [z.x + z.w, z.y]]) { // a bar lying across a corner
          const t = ((zx - b.x) * c + (zy - b.y) * q) / (b.hl * b.hl || 1); if (Math.abs(t) >= 1) continue; const rx = c * t, ry = q * t, dx = b.x + rx - zx, dy = b.y + ry - zy, d = Math.hypot(dx, dy);
          if (d < b.r && d > 0 && dy <= 0) this.wall(b, rx, ry, dx / d, dy / d, b.r - d); }
      }
      for (const b of L) {
        b.vx = (b.x - b.px) / h; b.vy = (b.y - b.py) / h; b.w = (b.a - b.pa) / h;
        const drag = b.hits ? .986 : .9995; b.vx *= drag; b.vy *= drag; b.w *= b.hits ? .965 : .998;
        const v = Math.hypot(b.vx, b.vy); if (v > 3200) { b.vx *= 3200 / v; b.vy *= 3200 / v; } b.w = Math.max(-26, Math.min(26, b.w));
      }
    }
    let moving = false; for (const b of L) { const e = Math.hypot(b.vx, b.vy) + Math.abs(b.w) * b.hl; b.still = e < 26 ? b.still + dt : 0; if (b.still < .6) moving = true; }
    return moving || !!this.grab;
  }
  push(b, rx, ry, dx, dy) { const d = Math.hypot(dx, dy); if (!d) return; const nx = dx / d, ny = dy / d, rn = rx * ny - ry * nx, w = b.im + rn * rn * b.ii, l = d / w; b.x += nx * l * b.im; b.y += ny * l * b.im; b.a += rn * l * b.ii; }
  wall(b, rx, ry, nx, ny, depth) {
    b.hits++; const pre = b.vx * nx + b.vy * ny; this.push(b, rx, ry, nx * Math.min(depth, 5), ny * Math.min(depth, 5));
    if (pre < -240) { b.px += nx * pre * .0009; b.py += ny * pre * .0009; }                      // a little bounce
    const tx = -ny, ty = nx, c = b.a - b.pa, sx = (b.x - b.px - c * ry) * tx + (b.y - b.py + c * rx) * ty, f = Math.max(-depth * .7, Math.min(depth * .7, sx)); this.push(b, rx, ry, -tx * f, -ty * f);
  }
  touch(a, b) {
    const ac = Math.cos(a.a) * a.hl, as = Math.sin(a.a) * a.hl, bc = Math.cos(b.a) * b.hl, bs = Math.sin(b.a) * b.hl, R = a.r + b.r;
    const near = (A, c, s, B, d, q, flip) => { for (const e of [-1, 1]) {
      const rx = c * e, ry = s * e, x = A.x + rx, y = A.y + ry, t = Math.max(-1, Math.min(1, ((x - B.x) * d + (y - B.y) * q) / (B.hl * B.hl || 1))), qx = d * t, qy = q * t; let nx = x - B.x - qx, ny = y - B.y - qy; const D = Math.hypot(nx, ny); if (D >= R || D < .001) continue;
      nx /= D; ny /= D; const deep = Math.min(R - D, 2.2), r1 = rx * ny - ry * nx, r2 = qx * ny - qy * nx, w = A.im + r1 * r1 * A.ii + B.im + r2 * r2 * B.ii, l = deep / w;
      A.x += nx * l * A.im; A.y += ny * l * A.im; A.a += r1 * l * A.ii; B.x -= nx * l * B.im; B.y -= ny * l * B.im; B.a -= r2 * l * B.ii; A.hits++; B.hits++;
      const tx = -ny, ty = nx, ca = A.a - A.pa, cb = B.a - B.pa, sl = ((A.x - A.px - ca * ry) - (B.x - B.px - cb * qy)) * tx + ((A.y - A.py + ca * rx) - (B.y - B.py + cb * qx)) * ty, m = deep * .45, f = Math.max(-m, Math.min(m, sl)) * .5;
      this.push(A, rx, ry, -tx * f, -ty * f); this.push(B, qx, qy, tx * f, ty * f);
    } };
    near(a, ac, as, b, bc, bs); near(b, bc, bs, a, ac, as);
  }
  wake() { if (!this.raf) { this.last = 0; this.raf = requestAnimationFrame(this.tick); } }
  tick(now) {
    this.raf = 0; const dt = this.last ? Math.min(.033, (now - this.last) / 1000) : .016; this.last = now; let busy = false;
    for (const b of this.bars) if (b.held && b.t < 1) {
      busy = true; if (b.delay > 0) { b.delay -= dt; continue; } b.t = Math.min(1, b.t + dt / (calm ? .01 : b.dur)); const t = b.t, e = 1 + 2.2 * Math.pow(t - 1, 3) + 1.2 * Math.pow(t - 1, 2), f = b.from, h = b.home;
      b.x = f.x + (h.x - f.x) * e; b.y = f.y + (h.y - f.y) * e; b.a = f.a + wrapHalf(h.a - f.a) * e; b.hl = f.hl + (h.hl - f.hl) * Math.min(1, t * 1.4); if (t === 1) { b.x = h.x; b.y = h.y; b.a = h.a; b.hl = h.hl; b.from = null; }
    }
    if (this.physics(dt)) busy = true; this.draw(); if (busy) this.raf = requestAnimationFrame(this.tick); if (this.opt && this.opt.onframe) this.opt.onframe(this);
  }
  draw() {
    const x = this.x2, k = this.k; x.setTransform(k, 0, 0, k, 0, 0); x.clearRect(0, 0, this.W, this.H); x.lineCap = 'round'; const edge = this.opt && this.opt.ground || '#ffbe0b';
    for (const pass of [true, false]) for (const b of this.bars) { if (b.held !== pass) continue; const c = Math.cos(b.a) * b.hl, s = Math.sin(b.a) * b.hl; const line = (w, col) => { x.lineWidth = w; x.strokeStyle = col; x.beginPath(); x.moveTo(b.x - c, b.y - s); x.lineTo(b.x + c + .01, b.y + s); x.stroke(); }; if (!pass || b.t < 1) line(b.r * 2 + 3.5, edge); line(b.r * 2, b.color); }
  }
}

// ---------------------------------------------------------------- the five fields
function fieldBars(expr, i, cx, cy, h, T) {
  const f = expr.split(' ')[i];
  if (f === '*') return star(ARMS[i], armOf(clock(), i), cx, cy, h * .62, T);
  let s = h * .92, w = word(f, 0, 0, s, .32).w; const max = h * 1.34; if (w > max) { s *= max / w; w = max; }
  return word(f, cx - w / 2, cy - s / 2, s, .32).bars;
}

// ---------------------------------------------------------------- opening: the name and the dial, breakable
function opening(el) {
  const cv = document.createElement('canvas'); cv.className = 'bars'; cv.setAttribute('aria-hidden', 'true'); el.prepend(cv);
  const board = new Board(cv, { ground: getComputedStyle(el).backgroundColor });
  const name = el.querySelector('[data-bars]'), dial = el.querySelector('[data-dial]'), count = el.querySelector('[data-count]'), btn = el.querySelector('[data-break]'), live = el.querySelector('[data-live]');
  const slots = () => {
    const B = el.getBoundingClientRect(), rel = r => ({ x: r.left - B.left, y: r.top - B.top, w: r.width, h: r.height }), out = [];
    board.size(Math.round(B.width), Math.round(B.height));
    if (name) [...name.querySelectorAll('span')].forEach((sp, li) => {
      const r = rel(sp.getBoundingClientRect()), txt = sp.textContent.trim().toUpperCase(), gap = .34, unit = word(txt, 0, 0, 1, gap).w, T = .21, h = Math.min(r.h / (1 + T), r.w / (unit + T)); let x = r.x + h * T / 2;
      [...txt].forEach((ch, i) => { const w = word(ch, x, r.y + h * T / 2, h); out.push({ key: `n${li}-${i}`, color: el.dataset.ink || INK, T: h * T, bars: w.bars }); x += (G[ch][0] + gap) * h; });
    });
    if (dial) [...dial.querySelectorAll('[data-f]')].forEach((d, i) => { const r = rel(d.getBoundingClientRect()), h = Math.min(r.h / 1.26, r.w / 1.3), T = h * .125; out.push({ key: 'f' + i, color: COLORS[i], T, pool: 12, bars: fieldBars('* * * * *', i, r.x + r.w / 2, r.y + r.h / 2, h, T) }); });
    board.solids = [...el.querySelectorAll('[data-solid]')].map(e => { const r = rel(e.getBoundingClientRect()); return { x: r.x - 8, y: r.y - 8, w: r.w + 16, h: r.h + 16 }; });
    return out;
  };
  const labels = () => { const c = clock(); if (!dial) return; const v = [c.minute, c.hour, c.day, c.month, ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'][c.dow]]; dial.querySelectorAll('[data-v]').forEach((e, i) => { e.textContent = i === 1 || i === 0 ? String(v[i]).padStart(2, '0') : i === 3 ? MONTHS[c.month - 1].slice(0, 3) : v[i]; }); };
  board.set(slots(), true); labels(); el.classList.add('live');
  const broken = () => board.bars.some(b => !b.held);

  // The page arrives broken, and the first run fixes it.
  if (!calm && !query.has('still')) {
    for (const b of board.bars) { b.held = true; Object.assign(b, { x: b.home.x + (Math.random() - .5) * 240, y: -60 - Math.random() * 620, a: Math.random() * 3 }); board.release(b, (Math.random() - .5) * 200, 500, (Math.random() - .5) * 9); }
    setTimeout(() => board.repair(.55), 1500);
  }
  // Damaged: some time after every run, one bar works loose by itself.
  let slip = 0; const loosen = () => { clearTimeout(slip); if (calm || query.has('still')) return; slip = setTimeout(() => { if (!document.hidden && !broken() && scrollY < innerHeight * .6) { const b = board.bars[Math.random() * board.bars.length | 0]; board.release(b, (Math.random() - .5) * 90, -160, (Math.random() - .5) * 7); } }, 6500 + Math.random() * 5000); };
  loosen();
  const run = () => { labels(); if (broken()) { board.repair(); if (live) live.textContent = 'Repaired.'; } board.set(slots(), false); loosen(); };
  let minute = clock().minute;
  const beat = () => { const c = clock(), left = 60 - c.second; if (count) count.textContent = `0:${String(left % 60).padStart(2, '0')}`; if (c.minute !== minute) { minute = c.minute; run(); } setTimeout(beat, 1000 - Date.now() % 1000 + 5); }; beat();

  if (btn) btn.addEventListener('click', () => { for (const b of board.bars) board.release(b, (Math.random() - .5) * 900, -Math.random() * 900 - 100, (Math.random() - .5) * 20); if (live) live.textContent = 'Broken. It repairs itself on the minute.'; });
  // Grab, throw, or hit
  const at = e => { const r = cv.getBoundingClientRect(); return [e.clientX - r.left, e.clientY - r.top]; }; let lx = 0, ly = 0;
  el.addEventListener('pointerdown', e => {
    if (e.button || e.target.closest('a,button')) return; const [x, y] = at(e), b = board.hit(x, y, e.pointerType === 'touch' ? 14 : 6); if (!b) return;
    board.knock(x, y, e.pointerType === 'touch' ? 70 : 90, 620); board.release(b); board.grab = { b, t: b.gt, x, y }; lx = x; ly = y; el.classList.add('grabbing'); try { el.setPointerCapture(e.pointerId); } catch {} e.preventDefault();
  });
  el.addEventListener('pointermove', e => { const [x, y] = at(e); if (board.grab) { board.grab.x = x; board.grab.y = y; board.wake(); if (Math.hypot(x - lx, y - ly) > 14) { for (const b of board.bars) if (b.held) { const c = Math.cos(b.a) * b.hl, s = Math.sin(b.a) * b.hl, t = Math.max(-1, Math.min(1, ((x - b.x) * c + (y - b.y) * s) / (b.hl * b.hl || 1))); if (Math.hypot(b.x + c * t - x, b.y + s * t - y) < b.r + board.grab.b.r + 6) board.release(b, (x - lx) * 14, (y - ly) * 14, (Math.random() - .5) * 12); } lx = x; ly = y; } } else if (e.pointerType === 'mouse') el.classList.toggle('can-grab', !e.target.closest('a,button') && !!board.hit(x, y)); });
  const drop = () => { board.grab = null; el.classList.remove('grabbing'); }; addEventListener('pointerup', drop); addEventListener('pointercancel', drop);
  // On touch, a drag that starts on a bar moves the bar; anywhere else it scrolls the page.
  el.addEventListener('touchstart', e => { const r = cv.getBoundingClientRect(), t = e.touches[0]; if (!e.target.closest('a,button') && board.hit(t.clientX - r.left, t.clientY - r.top, 14)) e.preventDefault(); }, { passive: false });
  let w = 0; new ResizeObserver(() => { const n = el.clientWidth * 1e5 + el.clientHeight; if (n === w) return; const first = !w; w = n; if (!first) { board.set(slots(), true); board.draw(); } }).observe(el);
  if (document.fonts) document.fonts.ready.then(() => { board.set(slots(), !broken()); });
  return board;
}

// ---------------------------------------------------------------- one expression, drawn large (posts and the crontab's header)
function expression(el) {
  const cv = document.createElement('canvas'); cv.setAttribute('aria-hidden', 'true'); el.append(cv); const board = new Board(cv, { ground: getComputedStyle(el.closest('[data-ground]') || document.body).backgroundColor }); let expr = el.dataset.expr || '* * * * *';
  const show = (e, instant) => { expr = e; const w = el.clientWidth, h = el.clientHeight; if (!w) return; if (w !== board.W || h !== board.H) { board.size(w, h); instant = true; } const col = w / 5, H = Math.min(h / 1.28, col / 1.5), T = H * .13; board.set([0, 1, 2, 3, 4].map(i => ({ key: 'f' + i, color: COLORS[i], T, pool: 12, bars: fieldBars(expr, i, col * (i + .5), h / 2, H, T) })), instant || calm); };
  show(expr, true); new ResizeObserver(() => { if (el.clientWidth !== board.W || el.clientHeight !== board.H) show(expr, true); }).observe(el);
  return show;
}

// ---------------------------------------------------------------- the crontab: sorted by what runs next
function table(el) {
  const list = el.querySelector('[data-jobs]'), jobs = [...list.children], head = el.querySelector('[data-expr]'), msg = el.querySelector('[data-msg]'), sub = el.querySelector('[data-sub]'), show = head ? expression(head) : null;
  for (const j of jobs) { j.due = due(j.dataset.cron); const t = j.querySelector('[data-due]'); if (t && j.due) { t.textContent = say(j.due); if (j.due.days === 0) j.classList.add('hot'); } }
  jobs.sort((a, b) => (a.due ? a.due.days : 1e9) - (b.due ? b.due.days : 1e9)); list.append(...jobs);
  let cur = null, hover = false; const pick = j => { if (j === cur || !j) return; if (cur) cur.classList.remove('on'); cur = j; j.classList.add('on'); show && show(j.dataset.cron);
    if (msg && j.due) { const d = j.due.date, y = d.getUTCFullYear() - +j.dataset.year, th = y % 100 > 10 && y % 100 < 14 ? 'th' : ['th', 'st', 'nd', 'rd'][y % 10] || 'th';
      msg.textContent = say(j.due); sub.textContent = `${y}${th} anniversary, ${/-/.test(j.dataset.cron) ? '' : d.getUTCDate() + ' '}${MONTHS[d.getUTCMonth()]} ${d.getUTCFullYear()}`; } };
  pick(jobs[0]);
  list.addEventListener('pointerover', e => { if (e.pointerType !== 'mouse') return; hover = true; pick(e.target.closest('[data-cron]')); }); list.addEventListener('pointerleave', () => { hover = false; });
  list.addEventListener('focusin', e => pick(e.target.closest('[data-cron]')));
  const scan = () => { if (hover) return; const y = (head ? head.getBoundingClientRect().bottom : 0) + 60 + innerHeight * .12; let best = null, bd = 1e9; for (const j of jobs) { const r = j.getBoundingClientRect(), d = Math.abs((r.top + r.bottom) / 2 - y); if (d < bd) { bd = d; best = j; } } pick(best); };
  let q = 0; addEventListener('scroll', () => { if (!q) q = requestAnimationFrame(() => { q = 0; const r = el.getBoundingClientRect(); if (r.top < innerHeight && r.bottom > 0) scan(); }); }, { passive: true });
  list.addEventListener('pointermove', e => { if (e.pointerType === 'mouse') hover = true; });
}

const boards = [...document.querySelectorAll('[data-opening]')].map(opening);
document.querySelectorAll('[data-crontab]').forEach(table);
document.querySelectorAll('[data-expr]').forEach(e => { if (!e.closest('[data-crontab]')) expression(e); });
window.__cron = { boards, due, clock };
