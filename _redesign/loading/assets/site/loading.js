// The page is a loading bar. The scroll is the clock of the world inside it: nothing here remembers the way it came,
// so going back up takes everything back down.
import { plan, storeys, clamp, mix, smooth, SPAN } from './tube.js';
import { Glass, lens, onPage } from './glass.js';
import { build, AIR } from './ages.js';
import { Folk } from './folk.js';
import { Show } from './show.js';
import { Out } from './out.js';
import { pen, blank } from './things.js';
import { Bell } from './bell.js';

const root = document.documentElement,
  $ = (s, e = document) => e.querySelector(s),
  $$ = (s, e = document) => [...e.querySelectorAll(s)],
  Q = new URLSearchParams(location.search);
const STOPS = [0, 0.14, 0.29, 0.47, 0.665, 0.84, 1],
  HOLD = 0.036;

export async function start() {
  const canvas = $('.glass'),
    reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;
  let pin = Q.has('u') ? +Q.get('u') : null;
  const fixed = pin != null,
    still = reduced || Q.has('still');
  const G = new Glass(canvas),
    W = { hand: [0, 0, 0], talks: [], posts: [], hot: null },
    words = $$('.stop .words'),
    stops = $$('.stop'),
    count = $('.count span'),
    bell = new Bell();
  let pl,
    cells,
    folk,
    show,
    out,
    now = 40,
    p = 0,
    w = 0,
    h = 0,
    tall = null,
    cam,
    lift = 1,
    look = { on: 0, x: 0, y: 0, z: 1 },
    taps = [],
    told = [],
    closer = false,
    sizeAt = 0;
  try {
    told = JSON.parse(localStorage.getItem('loading:taps') || '[]')
      .filter((v) => v >= 0 && v <= 1)
      .slice(-60)
      .map((v) => ({ p: v, at: -99 }));
  } catch {}
  W.told = (T) => told.reduce((n, a) => n + (a.p < T - 0.004), 0);
  W.memory = (T) => {
    let b = 0;
    for (const a of told) if (a.p < T - 0.004) b = Math.max(b, smooth(0.3, 1.9, now - a.at));
    return b;
  };
  W.scare = (x, y) => {
    let s = 0;
    for (const a of taps) {
      const d = Math.hypot(a.x - x, a.y - y),
        t = now - a.at - d * 0.11;
      if (d < 5 && t > 0 && t < 1.6) s = Math.max(s, Math.sin((t / 1.6) * Math.PI) * (1 - d / 5));
    }
    return s;
  };
  const K = [0, ...SPAN.slice(1).map(([a], i) => (a + SPAN[i][1]) / 2)],
    pal = new Float32Array(AIR.flat(2));
  let rate;

  // everything that depends on whether the name is written on one line or two
  function make() {
    const t = innerWidth / innerHeight < 1;
    if (t === tall) return;
    tall = t;
    pl = plan(tall);
    cells = storeys(pl);
    W.talks = [];
    W.posts = [];
    build(pl, cells, W);
    const biggest = (a) => {
      const n = a.length / 22,
        k = Array.from({ length: n }, (_, i) => [
          i,
          Math.hypot(a[i * 22], a[i * 22 + 4], a[i * 22 + 8]) *
            Math.hypot(a[i * 22 + 1], a[i * 22 + 5], a[i * 22 + 9]),
        ]).sort((x, y) => y[1] - x[1]);
      const o = new Float32Array(a.length);
      k.forEach(([i], j) => {
        for (let q = 0; q < 22; q++) o[j * 22 + q] = a[i * 22 + q];
      });
      return o;
    };
    W.still = W.still.map((l) => l.map(biggest));
    G.store(W.still);
    G.bake(pl);
    show = W.show = new Show(W);
    folk = new Folk(W);
    out = W.out = new Out(W);
    rate = pl.L.map(
      (L) =>
        L.strokes[0].all / Math.max(0.001, L.strokes[0].T[L.strokes[0].T.length - 1] - L.strokes[0].T[0]),
    );
  }

  /* where to look */
  const focusOf = (t) => {
    let k = 0;
    for (let i = 1; i < 10; i++) if (t >= K[i]) k = i;
    const L = pl.L[k];
    t = clamp(t, L.t0, L.t1);
    let X = 0,
      Y = 0,
      n = 0;
    for (const s of L.strokes) {
      const T = s.T,
        e = T.length - 1;
      if (t < T[0] || t > T[e] + 0.002) continue;
      let i = 0;
      while (i < e - 1 && T[i + 1] < t) i++;
      const u = clamp((t - T[i]) / (T[i + 1] - T[i]));
      X += mix(s.P[i][0], s.P[i + 1][0], u);
      Y += mix(s.P[i][1], s.P[i + 1][1], u);
      n++;
    }
    return n ? [X / n, Y / n] : [L.x + L.w / 2, L.y + 4];
  };
  const front = (t) => {
    let X = 0,
      Y = 0;
    for (let i = -4; i <= 4; i++) {
      const f = focusOf(clamp(t + i * 0.005, 0.004, 0.966));
      X += f[0];
      Y += f[1];
    }
    return [X / 9, Y / 9];
  };
  const views = () => {
    const L = pl.L,
      mid = (k) => L[k].x + L[k].w / 2,
      a = w / h,
      band = tall ? 0.54 : 0.63,
      U = tall ? Math.min(w / 8.6, (h * band) / 10.7) : Math.min((h * band) / 10.7, w / 15),
      T = h / U,
      all = {
        x: (pl.x0 + pl.x1) / 2,
        y: (pl.y0 + pl.y1) / 2,
        tall: (pl.x1 - pl.x0) / (tall ? 0.955 : 0.94) / a,
        ay: tall ? 0.28 : 0.24,
        flat: 1,
      },
      at = (x, y = 0) => ({ x, y: y + 4, tall: T, ay: 1 - band - 0.012, flat: 0 });
    return tall
      ? [all, at(mid(1) - 0.2), at(mid(2)), at(mid(4)), at(mid(6), L[6].y), at(mid(8), L[8].y), all]
      : [
          all,
          at((L[0].x + L[1].x + L[1].w) / 2 + 1.5),
          at(mid(2)),
          at(mid(4)),
          { ...at(mid(6) + 0.25, -1.75), tall: T / 1.42 },
          at((mid(7) + mid(8)) / 2),
          all,
        ];
  };
  function view(q) {
    const V = views();
    let i = 0;
    while (i < STOPS.length - 2 && q > STOPS[i + 1]) i++;
    const a = STOPS[i],
      b = STOPS[i + 1],
      A = V[i],
      B = V[i + 1],
      out0 = i === 0 ? 0.018 : HOLD * 0.8,
      in1 = i === STOPS.length - 2 ? 0.016 : HOLD * 0.8,
      u = smooth(i === STOPS.length - 2 ? 0.9 : a + out0, b - in1, q),
      dive =
        smooth(a + out0, a + out0 + 0.035, q) *
        (1 - smooth(b - in1 - 0.035, b - in1, q)) *
        (i === STOPS.length - 2 ? 1 - smooth(0.925, 0.975, q) : 1),
      f = front(q),
      near = h / (tall ? w / 5.4 : Math.min(h / 7.2, w / 11)),
      k = (m) => Math.exp(mix(Math.log(A[m]), Math.log(B[m]), u));
    const flat = mix(A.flat, B.flat, u);
    let v = { x: mix(A.x, B.x, u), y: mix(A.y, B.y, u), tall: k('tall'), ay: mix(A.ay, B.ay, u) };
    if (flat > 0 && flat < 1) {
      /* going in from far away, keep the letter in sight all the way */ const s =
          (v.tall - Math.min(A.tall, B.tall)) / (Math.max(A.tall, B.tall) - Math.min(A.tall, B.tall)),
        far = A.flat ? A : B,
        close = A.flat ? B : A;
      v.x = mix(close.x, far.x, s);
      v.y = mix(close.y, far.y, s);
    }
    const o = V[0],
      b_ = tall ? smooth(0.548, 0.564, q) * (1 - smooth(0.584, 0.604, q)) : 0;
    const R = {
      x: mix(v.x, f[0], dive),
      y: mix(v.y, f[1] + 0.1, dive),
      tall: Math.exp(mix(Math.log(v.tall), Math.log(near), dive)),
      ay: mix(v.ay, 0.06, dive),
      flat: flat * (1 - dive),
    };
    if (b_ > 0) {
      const T = Math.exp(mix(Math.log(R.tall), Math.log(o.tall), b_)),
        s = (T - R.tall) / (o.tall - R.tall);
      R.x = mix(R.x, o.x, s);
      R.y = mix(R.y, o.y, s);
      R.tall = T;
      R.ay = mix(R.ay, o.ay, b_);
      R.flat = Math.max(R.flat, b_);
    }
    return R;
  }
  function aim() {
    const v = look.view ? { ...views()[0], ...look.view } : view(p),
      z = look.z,
      L0 = lens({ ...v, pitch: mix(0.115, 0.03, v.flat), yaw: 0 }, w, h);
    if (z > 1.001) {
      const q = look.at || [v.x, v.y];
      v.x = q[0] + (v.x - q[0]) / z;
      v.y = q[1] + (v.y - q[1]) / z;
      v.tall /= z;
    }
    cam = lens(
      {
        ...v,
        pitch: mix(0.115, 0.03, v.flat) - look.y * 0.03 * (1 - v.flat * 0.6),
        yaw: look.x * 0.075 * (1 - v.flat * 0.5),
      },
      w,
      h,
    );
    cam.wide = (v.tall * w) / h / 2 + 1.5;
    cam.flat = v.flat;
    return L0;
  }

  /* one picture */
  const taps4 = new Float32Array(24),
    hand4 = new Float32Array(4);
  let P8;
  function draw(dt) {
    G.size(w, h, sizeAt || dprNow());
    aim();
    const see = pl.L.map(
        (L) =>
          L.x + L.w + 3 > cam.x - cam.wide &&
          L.x - 3 < cam.x + cam.wide &&
          Math.abs(L.y + 4 - cam.y) < (cam.tall / 2) * 1.6 + 6 &&
          p > L.t0 - 0.01,
      ),
      far = cam.px < 26;
    const moving = blank(),
      y = pen(moving, { x: 0, y: 0, z: 0 });
    P8 = moving;
    for (const m of W.movers)
      if (see[m.k] && p > m.a && Math.abs(m.X.x - cam.x) < cam.wide + 4) {
        y.X = { x: m.X.x, y: m.X.y, z: m.X.z, g: smooth(m.a, m.a + 0.006, p) };
        m.f(y, now, p, W);
      }
    // a fire that is being listened to
    if (W.hot && W.hot.kind === 'talk') {
      const f = W.talks[W.hot.i];
      if (f && p > 0.2) {
        y.X = { x: f.x, y: f.y, z: f.z };
        const k = W.hot.k;
        for (let i = 0; i < 16; i++) {
          const u = (now * 0.8 + i / 16) % 1;
          y.ball(
            0.1 * Math.sin(i * 2.4 + now * 2) * (1 - u),
            0.1 + u * 1.15 * k,
            0.08 * Math.cos(i * 1.7),
            0.17 * (1 - u) * k,
            u < 0.3 ? '#ffd27a' : '#ff8a2a',
            { em: 0.9 * (1 - u * 0.5), h: 0.24 * (1 - u) * k },
          );
        }
      }
    }
    y.X = { x: 0, y: 0, z: 0 };
    for (const f of W.fires)
      if (see[f.k] && p > f.a) {
        const g = smooth(f.a, f.a + 0.005, p);
        for (let i = 0; i < 6; i++) {
          const u = (now * 1.1 + i / 6 + f.x) % 1,
            r = 0.13 * f.s * (1 - u) * g;
          y.p(
            3,
            f.x + 0.045 * f.s * Math.sin(now * 5 + i * 2 + f.x) * (1 - u * 0.5),
            f.y + 0.02 + u * 0.42 * f.s,
            f.z + 0.03 * Math.cos(i * 2),
            r,
            r * 1.9,
            r,
            u < 0.25 ? '#ffe08a' : u < 0.6 ? '#ffa03c' : '#f0602a',
            { em: 0.95 - u * 0.3 },
          );
        }
      }
    const lamps = W.lamps.slice();
    if (W.hot) {
      const l = W.hot.kind === 'talk' ? W.talks[W.hot.i] : W.posts[W.hot.i],
        k = W.hot.k;
      if (l)
        lamps.push(
          l.x,
          l.y + 0.45,
          0.6,
          2.1 * k,
          1.5 * k,
          0.85 * k,
          0.38 * k,
          0.2,
          -2,
          l.y - 0.5,
          l.y + 1.9,
          0,
        );
    }
    const n = folk.paint(p, now, dt, see, cam, moving, y, cam.px * 0.4),
      end = pl.end;
    let away = null,
      outN = 0;
    if (cam.flat > 0.3 || p > 0.9) {
      away = blank();
      const q = pen(away, { x: 0, y: 0, z: 0 });
      out.paint(q, now, end, smooth(0.93, 0.968, p));
      outN = out.crowd(q, now, end, W.hand);
    }
    taps.forEach((a, i) => {
      if (i < 6) taps4.set([a.x, a.y, now - a.at, now - a.at < 2.2 ? 1 : 0], i * 4);
    });
    hand4.set([W.hand[0], W.hand[1], W.hand[2], 0]);
    G.draw({
      cam,
      p,
      t: now,
      h,
      show: see.map((s, k) => s && { k, part: far ? 0.55 : 1 }).filter(Boolean),
      moving,
      folk: folk.buf,
      folkN: n,
      lamps,
      pal,
      K,
      row: pl.L[6].y,
      rate,
      page: PAGE,
      taps: taps4,
      sway: [look.x, look.y],
      hand: hand4,
      cut: tall ? mix(mix(-1.15, -24, smooth(0.553, 0.572, p)), -60, smooth(0.25, 0.75, cam.flat)) : -60,
      out: out.buf,
      outN,
      away,
    });
  }
  const PAGE = [0.862, 0.879, 0.886];
  // as sharp as the machine can manage
  const dprNow = () => {
    const d = Math.min(devicePixelRatio || 1, 2);
    if (fixed || still) return d;
    return Math.min(d, Math.sqrt(3.6e6 / (w * h)));
  };

  /* the words */
  let shown = -1;
  const text = () => {
    root.classList.toggle('deep', !!cam && cam.flat < 0.3);
    let best = -1;
    words.forEach((e, i) => {
      const d = Math.abs(p - STOPS[i]),
        a = reduced || still ? +(d < 0.02) : 1 - smooth(HOLD * 0.62, HOLD, d),
        v = i === 6 ? smooth(0.982, 0.992, p) : i ? a : 1 - smooth(0.017, 0.03, p);
      if (v > 0.4) best = i;
      const o = v.toFixed(2);
      if (e.dataset.o !== o) {
        e.dataset.o = o;
        e.style.opacity = o;
        e.classList.toggle('here', v > 0.4);
      }
    });
    if (best !== shown) {
      shown = best;
    }
    root.classList.toggle('away', p > 0.022);
    const c = Math.round(clamp(raw()) * 100) + '%';
    if (count.textContent !== c) count.textContent = c;
    for (const e of mini) {
      const k = clamp((p - e.a) / (e.b - e.a)),
        s = k.toFixed(2);
      if (e.s !== s) {
        e.s = s;
        e.el.style.strokeDasharray = s + ' 2';
        e.el.style.visibility = k > 0 ? '' : 'hidden';
      }
    }
  };
  const mini = $$('.name0 .wide .fill g:last-child path').map((e) => {
    const el = e.cloneNode();
    $('.mini .fill').append(el);
    return { el, a: +el.dataset.a, b: +el.dataset.b, s: '' };
  });
  const raw = () =>
    fixed
      ? STOPS[clamp(Math.round(pin), 0, 6)] +
        (pin % 1
          ? (STOPS[Math.min(6, Math.floor(pin) + 1)] - STOPS[Math.floor(pin)]) * (pin % 1) -
            (Math.round(pin) > pin ? STOPS[Math.round(pin)] - STOPS[Math.floor(pin)] : 0)
          : 0)
      : scrollY / Math.max(1, root.scrollHeight - innerHeight);
  // where people can sit: the tops of the letters at the last stop
  function ledges() {
    const V = views()[6],
      L = lens({ ...V, pitch: 0.03 }, w, h),
      list = [],
      px = clamp(h * 0.03, 19, 28),
      put = (l, r, t) => {
        const a = onPage(L, (l / w) * 2 - 1, 1 - (t / h) * 2, 1.6),
          b = onPage(L, (r / w) * 2 - 1, 1 - (t / h) * 2, 1.6);
        list.push([a[0], b[0], a[1]]);
      };
    $$('[data-ledge]').forEach((e) => {
      const g = document.createRange();
      g.selectNodeContents(e);
      const f = parseFloat(getComputedStyle(e).fontSize),
        seen = {};
      for (const r of g.getClientRects()) {
        const k = Math.round(r.top);
        if (seen[k] || r.width < 6) continue;
        seen[k] = 1;
        put(r.left, r.right, r.top + (r.height - f) / 2 + f * 0.145);
      }
    });
    out.places(list, px / L.px);
    out.floor = pl.y0 - (tall ? 1.4 : 1.2);
  }

  /* moving on */
  // longer words than there is room for get a little smaller, so that none slide under the line at the foot
  function room() {
    $$('.words').forEach((e) => {
      let k = 1;
      e.style.removeProperty('--k');
      const over = () => {
        const b = e.getBoundingClientRect();
        return Math.max(...[...e.children].map((c) => c.getBoundingClientRect().bottom)) - b.bottom;
      };
      while (over() > -16 && k > 0.82) e.style.setProperty('--k', (k = +(k - 0.03).toFixed(2)));
    });
  }
  function fit() {
    w = canvas.clientWidth;
    h = canvas.clientHeight;
    if (!w || !h) return false;
    make();
    aim();
    room();
    ledges();
    return true;
  }
  let idle = 0;
  function tick(dt) {
    now += dt;
    const t = clamp(raw());
    const goal = still ? STOPS.reduce((a, b) => (Math.abs(b - t) < Math.abs(a - t) ? b : a)) : t;
    idle = t > 0 ? 0 : idle + dt;
    const g2 =
      goal + (fixed || still || idle < 2.5 ? 0 : 0.0165 * smooth(0, 1, Math.sin((idle - 2.5) * 0.55)));
    p = fixed || still ? goal : p + (g2 - p) * (1 - Math.exp(-dt * (idle ? 2.4 : 7)));
    const e = 1 - Math.exp(-dt * 5);
    look.x += (look.tx || 0) * e - look.x * e;
    look.y += (look.ty || 0) * e - look.y * e;
    const Z = held || closer ? 2.5 : 1;
    look.z += (Z - look.z) * (1 - Math.exp(-dt * 4));
    if (look.z < 1.002 && Z === 1) {
      look.z = 1;
      look.at = null;
    }
    W.hand[2] += ((look.over ? 1 : 0) - W.hand[2]) * e;
    if (W.hot) {
      W.hot.k += ((W.hot.off ? 0 : 1) - W.hot.k) * e;
      if (W.hot.off && W.hot.k < 0.02) W.hot = null;
    }
    taps = taps.filter((a) => now - a.at < 5);
    {
      const c0 = out.clock;
      out.step(dt, p > 0.9855);
      if (c0 < 0.35 && out.clock >= 0.35) bell.cork();
    }
    const see = pl.L.map(
      (L) => p > L.t0 - 0.01 && (!cam || (L.x + L.w + 3 > cam.x - cam.wide && L.x - 3 < cam.x + cam.wide)),
    );
    folk.step(dt, see);
  }
  let last = 0,
    asked = 0,
    slow = 0,
    fast = 0;
  const loop = (t) => {
    asked = requestAnimationFrame(loop);
    const gap = Math.max(0, t - last);
    last = t;
    if (!w) {
      fit();
      return;
    }
    if (gap > 1500) return;
    if (gap > 27) {
      slow++;
      fast = 0;
    } else if (gap < 18) {
      fast++;
      slow = Math.max(0, slow - 1);
    }
    if (slow > 14 && G.scale > 0.5) {
      G.scale = Math.max(0.5, G.scale * 0.84);
      slow = 0;
    } else if (fast > 900 && G.scale < 1) {
      G.scale = Math.min(1, G.scale / 0.9);
      fast = 0;
    }
    point();
    tick(Math.min(gap, 60) / 1000);
    draw(Math.min(gap, 60) / 1000);
    text();
  };

  /* hands */
  let mouse = null,
    held = null,
    down = null;
  const point = () => {
    if (!mouse || !cam) return;
    const q = onPage(cam, (mouse[0] / w) * 2 - 1, 1 - (mouse[1] / h) * 2);
    W.hand[0] = q[0];
    W.hand[1] = q[1];
    if (held && !look.at) look.at = q;
  };
  const letterAt = (x, y) => {
    let b = -1,
      d = 1.4;
    for (const L of pl.L)
      for (const s of L.strokes)
        for (let i = 0; i < s.P.length - 1; i++) {
          const [ax, ay] = s.P[i],
            [bx, by] = s.P[i + 1],
            dx = bx - ax,
            dy = by - ay,
            k = clamp(((x - ax) * dx + (y - ay) * dy) / (dx * dx + dy * dy)),
            e = Math.hypot(x - ax - dx * k, y - ay - dy * k);
          if (e < d) {
            d = e;
            b = L.k;
          }
        }
    return b;
  };
  function tap(x, y) {
    const k = letterAt(x, y);
    if (k < 0) return false;
    taps.unshift({ x, y, at: now });
    taps.length = Math.min(taps.length, 6);
    taps4.fill(0);
    folk.knock(x, y);
    bell.ring(
      k,
      clamp((p - SPAN[k][0]) / (SPAN[k][1] - SPAN[k][0])),
      clamp((x - cam.x) / cam.wide, -0.8, 0.8),
    );
    if (p > SPAN[k][0]) {
      told.push({ p: Math.max(SPAN[k][0], Math.min(p, SPAN[k][1])), at: now });
      told = told.slice(-60);
      try {
        localStorage.setItem('loading:taps', JSON.stringify(told.map((a) => +a.p.toFixed(3))));
      } catch {}
    }
    settle(1.1);
    return true;
  }
  // someone who asked for no motion gets the next photograph instead
  function settle(s = 1) {
    if (!still || fixed) return;
    for (let i = 0; i < s * 20; i++) tick(0.05);
    draw(0.6);
    text();
  }
  canvas.addEventListener('pointerdown', (e) => {
    if (e.button) return;
    mouse = [e.clientX, e.clientY];
    point();
    down = {
      x: e.clientX,
      y: e.clientY,
      t: performance.now(),
      id: e.pointerId,
      near: setTimeout(() => {
        if (down && !still) {
          held = true;
          look.at = null;
          root.classList.add('near');
          down.used = true;
        }
      }, 260),
    };
  });
  const lift0 = (e) => {
    if (!down) return;
    clearTimeout(down.near);
    const d = down;
    down = null;
    held = null;
    root.classList.toggle('near', closer);
    if (e.type === 'pointerup' && !d.used && Math.hypot(e.clientX - d.x, e.clientY - d.y) < 9) {
      const q = onPage(cam, (e.clientX / w) * 2 - 1, 1 - (e.clientY / h) * 2);
      if (!tap(...q) && p < 0.01) scrollBy({ top: innerHeight * 0.9, behavior: still ? 'auto' : 'smooth' });
    }
    if (e.pointerType !== 'mouse') look.over = false;
  };
  addEventListener('pointerup', lift0);
  addEventListener('pointercancel', lift0);
  addEventListener('contextmenu', (e) => {
    if (e.target === canvas && down && matchMedia('(hover: none)').matches) e.preventDefault();
  });
  addEventListener(
    'pointermove',
    (e) => {
      mouse = [e.clientX, e.clientY];
      if (e.pointerType === 'mouse') {
        look.tx = (e.clientX / w) * 2 - 1;
        look.ty = 1 - (e.clientY / h) * 2;
        look.over = e.target === canvas;
      } else if (down) {
        look.over = true;
        if (!held && Math.hypot(e.clientX - down.x, e.clientY - down.y) > 9) {
          clearTimeout(down.near);
        }
      }
      if (still && !fixed && !queued)
        queued = requestAnimationFrame(() => {
          queued = 0;
        });
    },
    { passive: true },
  );
  root.addEventListener('pointerleave', () => {
    look.over = false;
    look.tx = look.ty = 0;
  });
  let queued = 0;
  canvas.addEventListener(
    'touchmove',
    (e) => {
      if (held && e.cancelable) e.preventDefault();
    },
    { passive: false },
  );
  const DO = {
    light() {
      if (show.light(now)) {
        bell.fuse();
        settle(9.6);
      }
    },
    tap() {
      const q = front(clamp(p, 0.01, 0.966)),
        a = [cam.x, cam.y],
        L = letterAt(...a) >= 0 ? a : q;
      let best = null;
      for (const l of pl.L)
        if (p > l.t0)
          for (const s of l.strokes)
            for (const P of s.P) {
              const d = Math.hypot(P[0] - cam.x, P[1] - cam.y);
              if (!best || d < best[2]) best = [...P, d];
            }
      tap(...(best || L));
    },
    near(b) {
      closer = !closer;
      root.classList.toggle('near', closer);
      b.setAttribute('aria-pressed', closer);
      look.at = closer ? [cam.x, cam.y - 0.5] : look.at;
      if (still) {
        look.z = closer ? 2.5 : 1;
        draw(0.05);
      }
    },
    sound(b) {
      b.setAttribute('aria-pressed', bell.turn());
    },
  };
  addEventListener('click', (e) => {
    const b = e.target.closest('[data-do]');
    if (b) DO[b.dataset.do]?.(b);
    const a = e.target.closest('a[href^="#"]');
    if (a) {
      const i = stops.findIndex((s) => '#' + s.id === a.getAttribute('href'));
      if (i >= 0) {
        e.preventDefault();
        goTo(i);
        history.replaceState(null, '', '#' + stops[i].id);
        stops[i].querySelector('h1,h2')?.setAttribute('tabindex', '-1');
        stops[i].querySelector('h1,h2')?.focus({ preventScroll: true });
      }
    }
  });
  const goTo = (i, smooth_ = true) =>
    scrollTo({
      top: STOPS[i] * (root.scrollHeight - innerHeight),
      behavior: still || !smooth_ ? 'instant' : 'smooth',
    });
  $$('[data-talk],[data-post]').forEach((a) => {
    const kind = a.dataset.talk != null ? 'talk' : 'post',
      i = +(a.dataset.talk ?? a.dataset.post),
      on = () => {
        W.hot = { kind, i, k: W.hot?.k || 0.1 };
        if (still) {
          W.hot.k = 1;
          draw(0.05);
        }
      },
      off = () => {
        if (W.hot) W.hot.off = true;
        if (still) {
          W.hot = null;
          draw(0.05);
        }
      };
    a.addEventListener('pointerenter', on);
    a.addEventListener('focus', on);
    a.addEventListener('pointerleave', off);
    a.addEventListener('blur', off);
  });
  // a link in a part that isn't showing brings its part along when you tab to it
  $('main').addEventListener('focusin', (e) => {
    const i = stops.findIndex((s) => s.contains(e.target));
    if (i >= 0 && Math.abs(raw() - STOPS[i]) > 0.02) goTo(i, false);
  });
  canvas.addEventListener('webglcontextlost', (e) => {
    e.preventDefault();
    cancelAnimationFrame(asked);
    root.classList.remove('lit');
  });
  canvas.addEventListener('webglcontextrestored', () => location.reload());

  /* start */
  G.ready();
  if (!fit()) await new Promise((r) => addEventListener('resize', () => fit() && r()));
  if (location.hash && !fixed) {
    const i = stops.findIndex((s) => '#' + s.id === location.hash);
    if (i > 0) goTo(i, false);
  }
  p = still && !fixed ? p : clamp(raw());
  const run = (n) => {
    for (let i = 0; i < n; i++) tick(0.05);
    draw(0.6);
    text();
    return [Math.round(G.tris), G.calls];
  };
  addEventListener('resize', () => {
    if (canvas.clientWidth !== w || canvas.clientHeight !== h) {
      if (fit()) {
        if (fixed || still) run(1);
        else {
          draw(0.001);
          text();
        }
      }
    }
  });
  document.fonts?.ready.then(() => {
    if (w) {
      room();
      ledges();
    }
  });
  window.world = {
    run,
    tap,
    show,
    folk,
    W,
    DO,
    look,
    G,
    out,
    get cam() {
      return cam;
    },
    get p() {
      return p;
    },
    set closer(v) {
      closer = v;
    },
  };
  window.photograph = (u, warm = 40) => {
    pin = u;
    out.clock = 0;
    return run(warm);
  };
  if (fixed) {
    run(+(Q.get('warm') || 40));
    root.classList.add('lit');
    document.title += ' ready';
  } else if (still) {
    run(60);
    root.classList.add('lit');
    let was = p;
    const again = () => {
      queued = 0;
      const t = clamp(raw()),
        g = STOPS.reduce((a, b) => (Math.abs(b - t) < Math.abs(a - t) ? b : a));
      if (g !== was) {
        was = g;
        if (g === 1) out.clock = 40;
        run(4);
      } else text();
    };
    addEventListener(
      'scroll',
      () => {
        queued ||= requestAnimationFrame(again);
      },
      { passive: true },
    );
  } else {
    run(20);
    root.classList.add('lit');
    const wake = () => {
      cancelAnimationFrame(asked);
      if (!document.hidden) {
        last = performance.now();
        asked = requestAnimationFrame(loop);
      }
    };
    document.addEventListener('visibilitychange', wake);
    wake();
  }
}
