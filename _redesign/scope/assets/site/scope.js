// One beam draws every line and every letter on this page. This file decides where it goes next.
import { TAU, clamp, mix, smooth, noise } from './kit/shape.js';
import { V } from './kit/geo.js';
import * as T from './kit/three.min.js';
import { Loop, line, wide, need, box } from './signal.js';
import * as F from './figures.js';
import { Tube } from './tube.js';
import { Voice } from './voice.js';

const root = document.documentElement,
  canvas = document.querySelector('.tube'),
  band = canvas.dataset.tube === 'band',
  q = new URLSearchParams(location.search),
  reduced = matchMedia('(prefers-reduced-motion: reduce)').matches,
  still = reduced || q.has('still'),
  FIGS = ['name', 'studio', 'radar', 'wave', 'play', 'tennis'],
  MAJOR = [24, 27, 30, 32, 36, 40, 45, 48],
  KEYS = 'asdfghjk';
let pin = q.has('u') ? +q.get('u') : null;

export function start() {
  if (still || pin != null) canvas.style.transition = 'none';
  const probe = document.createElement('canvas').getContext('webgl2'),
    info = probe.getExtension('WEBGL_debug_renderer_info'),
    soft = /swiftshader|llvmpipe|software|basic render/i.test(
      probe.getParameter(info ? info.UNMASKED_RENDERER_WEBGL : probe.RENDERER),
    );
  probe.getExtension('WEBGL_lose_context')?.loseContext();
  const phone = Math.min(innerWidth, innerHeight) < 560,
    live = !still && pin == null,
    NN = band ? 9000 : phone ? 12000 : soft && live ? 13000 : 18000,
    tube = new Tube(canvas, { still: still || pin != null, soft: soft && live, phone, N: NN }),
    { u } = tube;
  canvas.addEventListener('webglcontextlost', () => root.classList.remove('lit'));
  canvas.addEventListener('webglcontextrestored', () => location.reload());
  const sheets = [...document.querySelectorAll('.glass')],
    N = band ? 1 : FIGS.length,
    titles = [...document.querySelectorAll('[data-wave]')].map((a) => a.textContent),
    voice = new Voice();
  const w = {
      t: 0,
      dt: 0.016,
      level: 0,
      pick: null,
      notes: [2, 3],
      titles,
      wide: 11,
      nameGlow: 0.05,
      blip: (i) => {
        voice.ping([520, 660, 392, 880, 988][i % 5], 0.09);
        buzz = Math.max(buzz, 0.5);
      },
    },
    S = FIGS.map(() => ({ hit: 0 }));
  let buzz = 0,
    L = {},
    W = 0,
    H = 0,
    ver = 0,
    current = -1,
    warmup = still || pin != null ? 1 : 0,
    boom = 0,
    off = 0,
    tall = false;
  Object.assign(S[4], { ph: 0.6 });
  const knob = { width: 1, height: 1, turn: 0, sweep: 0, focus: 0, glow: 0.35, volume: 0.5, channel: 0 },
    rest = { ...knob },
    seen = { ...knob };

  /* the box is laid out again for every shape of window */
  function plan() {
    const a = W / H;
    tall = w.tall = !band && a < 1.12;
    if (band) {
      const VH = a < 1.6 ? 7.4 : 6.2,
        VW = VH * a;
      L = { VH, VW, cx: 0, cy: 0, TW: VW / 2 - 0.62, TH: VH / 2 - 0.55, r: 1.0, knobs: [], cables: [] };
    } else if (tall) {
      const VW = Math.max(clamp(W / 44, 8.9, 15), a * 17.5),
        VH = VW / a,
        low = 3.3;
      L = { VH, VW, cx: 0, cy: -(low - 0.1) / 2, TW: VW / 2 - 0.66, TH: (VH - low - 0.62) / 2, r: 1.1 };
      const y = -L.TH - 1.62,
        s = Math.min(3, VW / 4);
      L.knobs = [
        ['channel', 'Channel', 'knob', -1.5],
        ['turn', 'Turn', 'knob', -0.5],
        ['sweep', 'Sweep', 'knob', 0.5],
        ['sound', 'Sound', 'switch', 1.36],
      ].map(([id, label, kind, i]) => ({
        id,
        label,
        kind,
        x: i * s,
        y,
        r: 0.62,
        steps: id === 'channel' ? 5 : 0,
      }));
      L.cables = [];
    } else {
      const VH = 13.4,
        VW = VH * a,
        TH = 6.12,
        TW = clamp((VW - 6.7) / 2, 5, TH * 1.62),
        side = VW - 2 * TW - 0.92,
        left = Math.max(0.42, (VW - 2 * TW - 0.92 - 5.9) * 0.4),
        cx = VW / 2 - TW - 0.46 - left,
        x0 = TW + 0.46,
        room = VW - left - 2 * TW - 0.92,
        m = x0 + room / 2,
        g = Math.min(1.42, room / 4.1);
      L = { VH, VW, cx, cy: 0, TW, TH, r: 1.5 };
      const K = (id, label, x, y, r = 0.66, kind = 'knob', steps = 0) => ({
        id,
        label,
        x,
        y,
        r,
        kind,
        steps,
      });
      L.knobs = [
        K('channel', 'Channel', m - g * 0.72, 4.35, 1.02, 'knob', 5),
        K('x', 'X', m + g * 1.18, 5.05, 0.3, 'jack'),
        K('y', 'Y', m + g * 1.18, 3.35, 0.3, 'jack'),
        K('width', 'Width', m - g, 1.35),
        K('height', 'Height', m + g, 1.35),
        K('turn', 'Turn', m - g, -1.0),
        K('sweep', 'Sweep', m + g, -1.0),
        K('focus', 'Focus', m - g, -3.35),
        K('glow', 'Glow', m + g, -3.35),
        K('sound', 'Sound', m - g, -5.55, 0.3, 'switch'),
        K('volume', 'Volume', m + g, -5.45, 0.5),
      ];
      const jx = m + g * 1.18,
        R = cx + VW / 2;
      L.cables = [
        [
          [jx, 5.05, 1.35],
          [jx, 4.95, 2.2],
          [jx + 0.5, 4.2, 2.9],
          [R + 0.3, 1.6, 2.6],
          [R + 0.8, -3, 1.6],
        ],
        [
          [jx, 3.35, 1.35],
          [jx, 3.2, 2.0],
          [jx + 0.35, 2.4, 2.4],
          [R - 0.1, -0.5, 1.9],
          [R + 0.4, -4.5, 1.2],
        ],
      ];
    }
    const { TW, TH } = L;
    ver++;
    w.nameGlow = tall ? 0.034 : 0.05;
    for (const e of sheets) {
      e.style.width = TW * 200 + 'px';
      e.style.height = TH * 200 + 'px';
    }
    tube.lookX = L.cx;
    tube.lookY = L.cy;
    tube.build(L);
    w.wide = TW * 2 - 1.6;
    const nk = Math.min((TW * 2 - 1.3) / 12.3, tall ? 1 : 1);
    w.lines = band && a > 1.6 ? [w.word] : band ? [w.word] : ['PRANAV', 'GARG'];
    if (!band) {
      const g = 0.3,
        sx = tall ? 0.66 : 1,
        wd = (s) => [...s].reduce((q, c) => q + GL(c) * sx + g, -g),
        A = wd('PRANAV') + 0.28,
        B = wd('GARG') + 0.28,
        full = TW * 2 - (tall ? 0.9 : 1.5);
      let h1 = full / A,
        h2 = (full / B) * (tall ? 1 : 0.93);
      const max = tall ? TH * 1.05 : TH * 1.22,
        k = Math.min(1, max / (h1 + h2 + 0.8));
      h1 *= k;
      h2 *= k;
      w.wound = {
        heights: [h1, h2],
        lead: tall ? 0.6 : 0.62,
        turn: tall ? 0.05 : 0.047,
        fat: tall ? 0.068 : 0.088,
        sx,
      };
    } else {
      const s = w.lines[0],
        wd = [...s].reduce((q, c) => q + GL(c) + 0.3, -0.3) + 0.3,
        h = Math.min(TH * 0.95, (TW * 2 - 2.2) / wd);
      w.wound = { heights: [h], lead: 0, turn: h > 1.6 ? 0.05 : 0.075, fat: h > 1.2 ? 0.085 : 0.07 };
    }
    S[0].f = null;
    // where each figure sits on the glass, and how big it is
    L.at = FIGS.map(() => ({ x: 0, y: tall ? TH * 0.3 : TH * 0.16, k: 1 }));
    if (band) L.at[0] = { x: 0, y: 0, k: 1 };
    else sheets.forEach((el, i) => settle(i));
    ver++;
  }
  // each figure takes the glass its words leave free. The numbers are its width, its height and where its middle is
  const FRAME = [null, [13.1, 5.5, 0.12], [6.0, 6.0, 0], [0, 3.7, 0], [6.7, 5.4, 0], [9.6, 4.1, 0.2]];
  function settle(i) {
    const { TW, TH } = L,
      S1 = words(i),
      full = TW * 2 - 1.1,
      side = !tall && i === 2,
      nav = i === 0 ? 1.15 : 0.42;
    let top = -TH;
    for (const s of S1) for (const p of s.p) if (p[1] < TH - 1.5 || i) top = Math.max(top, p[1]);
    if (i === 0) {
      const h = w.wound.heights[0] + w.wound.heights[1] + w.wound.lead,
        a = TH - nav,
        room = a - top - 0.5,
        k = Math.min(1, room / h);
      L.at[0] = { x: 0, y: (a + top + 0.2) / 2, k };
      return;
    }
    const [fw, fh, mid] = i === 1 && tall ? [7.6, 5.95, 0.05] : FRAME[i],
      W1 = fw || TW * 2 - 1.6;
    if (side) {
      const k = Math.min((TW * 0.94) / W1, (TH * 1.72) / fh);
      L.at[i] = { x: -TW * 0.475, y: -mid * k, k };
      return;
    }
    const a = TH - nav,
      b = top + 0.34,
      k = Math.max(0.3, Math.min(full / W1, (a - b) / fh));
    L.at[i] = { x: 0, y: (a + b) / 2 - mid * k, k };
  }
  const GL = (c) => wide(c.toUpperCase(), 1) || 0.34;
  const fit = () => {
    W = canvas.clientWidth;
    H = canvas.clientHeight;
    if (!W || !H) return false;
    const a = W / H;
    if (band && !w.word)
      w.word =
        (document.querySelector('.inner h1')?.textContent || 'Blog')
          .trim()
          .split(/\s+/)
          .slice(0, 2)
          .join(' ')
          .toUpperCase()
          .replace(/[^A-Z0-9 .!:'-]/g, '')
          .slice(0, 14) || 'BLOG';
    plan();
    tube.size(W, H, Math.min(devicePixelRatio, phone ? 2 : 1.6));
    place();
    return true;
  };

  /* the words: let the browser lay them out, then have the beam write every line in the same place */
  const text = sheets.map(() => null);
  function words(i) {
    const el = sheets[i];
    if (!el) return [];
    const c = text[i];
    if (c && c.ver === ver) return c.S;
    const tf = el.style.transform;
    el.style.transform = 'none';
    const base = el.getBoundingClientRect(),
      out = [],
      R = document.createRange(),
      walk = document.createTreeWalker(el, NodeFilter.SHOW_TEXT);
    while (walk.nextNode()) {
      const n = walk.currentNode,
        P = n.parentElement;
      if (!n.data.trim() || P.closest('.vh')) continue;
      const cs = getComputedStyle(P),
        fs = parseFloat(cs.fontSize) / 100,
        h = fs * 0.7,
        link = P.closest('a,button'),
        b = +(cs.getPropertyValue('--b') || 1);
      let L1 = null;
      const lines = [];
      for (const m of n.data.matchAll(/\S+/g)) {
        R.setStart(n, m.index);
        R.setEnd(n, m.index + m[0].length);
        const r = R.getClientRects()[0];
        if (!r) continue;
        if (!L1 || Math.abs(r.top - L1.top) > 4)
          lines.push((L1 = { s: m[0], l: r.left, r: r.right, top: r.top, b: r.bottom }));
        else {
          L1.s += ' ' + m[0];
          L1.r = r.right;
        }
      }
      for (const q of lines) {
        const x = (q.l - base.left) / 100 - L.TW,
          mid = L.TH - ((q.top + q.b) / 2 - base.top) / 100,
          y = mid - h * 0.47,
          want = (q.r - q.l) / 100,
          have = wide(q.s, h),
          k = clamp(want / have, 0.8, 1.25),
          ps = line(q.s, 0, 0, h, [], b);
        for (const s of ps)
          for (const p of s.p) {
            p[0] = x + p[0] * k;
            p[1] += y;
          }
        out.push(...ps);
        if (link)
          out.push({
            p: [
              [x, y - h * 0.42],
              [x + want, y - h * 0.42],
            ],
            b: 0.42 * b,
            link,
          });
      }
    }
    el.style.transform = tf;
    text[i] = { ver, S: out };
    return out;
  }
  const loops = FIGS.map(() => null),
    DS = phone ? 0.05 : 0.04;
  function writing(i) {
    const S1 = words(i),
      c = loops[i];
    if (c && c.src === S1) return c;
    const n = Math.min(Math.round(NN * (i === 0 ? 0.4 : 0.66)), Math.ceil(need(S1, DS) * 1.35) + 60);
    let l,
      ds = DS;
    for (let tries = 0; tries < 30; tries++) {
      l = new Loop(n);
      for (const s of S1) l.trace(s.p, s.b * 0.052, ds, 0.00012);
      if (l.k < n) break;
      ds *= 1.07;
    }
    l.rest();
    return (loops[i] = { src: S1, l });
  }

  /* one whole trip of the beam: the figure first, then the words */
  const A = new Loop(NN),
    B = new Loop(NN),
    out = { n: NN, z: new Float32Array(NN), fx: new Float32Array(NN), fy: new Float32Array(NN) };
  let used = NN,
    hover = null,
    bx = 0,
    by = 0,
    vx = 0,
    vy = 0;
  function trip(i, loop) {
    const txt = band ? null : writing(i).l,
      room = NN - (txt ? txt.n : 0),
      spare = hover && i === current ? 190 : 0,
      pl = L.at[i];
    loop.reset();
    if (i === 0) F.name(S[0], w, loop, room - 40 - spare, pl);
    else {
      const P = F[FIGS[i]](S[i], w);
      let len = 0;
      for (const s of P) {
        for (let j = 1; j < s.p.length; j++)
          len += Math.hypot(s.p[j][0] - s.p[j - 1][0], s.p[j][1] - s.p[j - 1][1]);
      }
      const ds = Math.max(0.018, (len * pl.k) / Math.max(100, room - 60 - spare - P.length * 15));
      for (const s of P) {
        const p =
          i === 4 && S[4].ink?.length ? s.p : s.p.map((a) => [pl.x + a[0] * pl.k, pl.y + a[1] * pl.k]);
        loop.trace(p, s.b * 0.075, ds, 0.0006, 3);
      }
    }
    const drawn = loop.k;
    if (spare) {
      const e = hover.r;
      loop.trace(
        box(e[0] - 0.1, e[1] - 0.06, e[2] + 0.2, e[3] + 0.12, 0.1),
        0.11 + 0.03 * Math.sin(w.t * 11),
        0.06,
      );
    }
    while (loop.k < room) loop.put(loop.px, loop.py, 0);
    if (txt) {
      loop.x.set(txt.x, room);
      loop.y.set(txt.y, room);
      loop.z.set(txt.z, room);
    }
    return drawn;
  }
  function compose(pos) {
    const i = clamp(Math.floor(pos + 1e-4), 0, N - 1),
      f = clamp(pos - i),
      e = smooth(0.12, 0.88, f);
    used = trip(i, A);
    if (e > 0.001 && i < N - 1) {
      trip(i + 1, B);
      const k = Math.sin(e * Math.PI);
      for (let j = 0; j < NN; j++) {
        const g = j / NN,
          a = clamp(e * 1.5 - g * 0.5 * 1),
          s = a * a * (3 - 2 * a),
          x = mix(A.x[j], B.x[j], s),
          y = mix(A.y[j], B.y[j], s),
          r = Math.sin(s * Math.PI) * 0.55;
        A.x[j] = x + Math.sin(y * 1.1 + w.t * 2) * r;
        A.y[j] = y + Math.sin(x * 0.9 - w.t * 2.3) * r * 0.8;
        A.z[j] = mix(A.z[j], B.z[j], s) * (1 - 0.45 * Math.sin(s * Math.PI));
      }
    }
    // knobs, the magnet in your hand, noises, faults: all just more voltage
    const { TW, TH } = L,
      ca = Math.cos(seen.turn),
      sa = Math.sin(seen.turn),
      sw = seen.sweep,
      gx = seen.width,
      gy = seen.height,
      mg = magnet.k,
      mx = magnet.x,
      my = magnet.y,
      wake = warmup < 1 ? smooth(0.0, 0.28, warmup) : 1,
      open = warmup < 1 ? smooth(0.22, 0.75, warmup) : 1,
      cx = off ? 1 - smooth(0.0, 0.16, off) * (1 - smooth(1.0, 1.35, off)) : 1,
      cy = off ? 1 - smooth(0.0, 0.08, off) * (1 - smooth(0.85, 1.1, off)) : 1,
      bang = boom;
    const K = 0.52,
      C = 0.92;
    for (let j = 0; j < NN; j++) {
      let x = A.x[j],
        y = A.y[j],
        z = A.z[j];
      if (bang > 0) {
        const h = Math.sin(j * 12.9898) * 43758.5453,
          r = h - Math.floor(h),
          g = noise(j * 0.02, 3, 1),
          d = bang * (0.6 + 2.2 * r);
        x += (x - L.at[1].x) * d * 0.5 + g * d * 2.2 + (r - 0.5) * d;
        y += (y - L.at[1].y) * d * 0.5 + noise(j * 0.02, 9, 4) * d * 2.0 + (r - 0.5) * d;
      }
      if (mg > 0.001) {
        const dx = x - mx,
          dy = y - my,
          r2 = dx * dx + dy * dy,
          a = mg * Math.exp(-r2 / 1.5) * (j < used ? 1 : 0.0);
        x += (-dy * 0.55 + dx * 0.5) * a;
        y += (dx * 0.55 + dy * 0.5) * a;
      }
      if (buzz > 0.003) {
        y += Math.sin(j * 0.011 + w.t * 90) * buzz * 0.05;
      }
      if (sw > 0.001) x = mix(x, ((j / NN) * 2 - 1) * TW * 0.96, sw);
      x *= gx;
      y *= gy;
      const X = x * ca - y * sa,
        Y = x * sa + y * ca;
      x = X * open * cx;
      y = Y * mix(open, 1, 0) * open * cy;
      if (cx < 0.02 && cy < 0.02) z = 0.00035;
      vx += (x - bx) * K - vx * C;
      bx += vx;
      vy += (y - by) * K - vy * C;
      by += vy;
      out.fx[j] = bx;
      out.fy[j] = by;
      out.z[j] = z * wake;
    }
  }
  const magnet = { x: 0, y: 0, k: 0, on: 0 },
    mouse = { x: 0, y: 0, sx: 0, sy: 0 };
  let idle = 0,
    lastY = -1,
    touching = false;
  addEventListener(
    'touchstart',
    () => {
      touching = true;
    },
    { passive: true },
  );
  for (const e of ['touchend', 'touchcancel'])
    addEventListener(
      e,
      (ev) => {
        touching = ev.touches.length > 0;
        idle = 0;
      },
      { passive: true },
    );
  // whatever stops the page between two channels, the tuner clicks into the nearer one
  const settleDown = (dt) => {
    if (scrollY !== lastY || touching) {
      lastY = scrollY;
      idle = 0;
      return;
    }
    idle += dt;
    const v = scrollY / step();
    if (idle > 0.3 && Math.abs(v - Math.round(v)) > 0.004 && Math.round(v) < N) {
      idle = 0;
      go(Math.round(v));
    }
  };
  const step = () => {
      const a = document.querySelectorAll('.ch');
      return a[1] ? a[1].offsetTop - a[0].offsetTop : innerHeight;
    },
    where = () => {
      const v = pin ?? scrollY / step();
      return band ? 0 : clamp(reduced && pin == null ? Math.round(v) : v, 0, N - 1);
    };
  let shown = 0;
  function tick(dt, blind) {
    if (!still && pin == null && !band) settleDown(dt);
    w.dt = dt;
    w.t += dt;
    const pos = where();
    shown = still || pin != null ? pos : shown + (pos - shown) * Math.min(1, dt * 13);
    if (Math.abs(shown - pos) < 0.002) shown = pos;
    const c = Math.round(shown);
    if (c !== current) {
      current = c;
      sheets.forEach((e, i) => e.classList.toggle('here', i === c));
      hover = null;
      if (document.activeElement?.closest?.('.here')) ring(document.activeElement);
      w.pick = null;
      if (S[4].down) S[4].down = false;
      for (const k of ['turn', 'sweep', 'width', 'height']) if (knob[k] !== rest[k]) set(k, rest[k]);
    }
    const st = S[1];
    if (st.state) {
      st.when += dt;
      if (st.state === 'lit' && st.when > 2.1) {
        st.state = 'gone';
        st.when = 0;
        voice.ping(58, 0.5);
        voice.ping(41, 0.7);
        boom = 0.001;
        u.uFlash.value = 1.6;
      } else if (st.state === 'gone') {
        boom = 2.6 * (1 - Math.exp(-st.when * 5));
        if (st.when > 0.75) {
          off = st.when - 0.75;
          if (st.when > 1.6 && boom) {
            boom = 0;
            F.shuffle(st);
          }
        }
        if (st.when > 2.3) {
          st.state = null;
          off = 0;
          boom = 0;
          st.hit = 1;
        }
      }
    }
    if (c !== 1 && st.state) {
      st.state = null;
      off = boom = 0;
    }
    if (off) off = Math.max(0.001, off);
    u.uFlash.value *= Math.exp(-dt * 9);
    buzz *= Math.exp(-dt * 9);
    w.level += ((voice.on ? 0.55 : 0) - w.level) * Math.min(1, dt * 4);
    if (warmup < 1) warmup = Math.min(1, warmup + dt / 0.9);
    magnet.k += ((magnet.on ? 0.9 : 0) - magnet.k) * Math.min(1, dt * 8);
    knob.channel = pos;
    for (const k in seen) seen[k] += (knob[k] - seen[k]) * Math.min(1, dt * (still ? 60 : 14));
    if (knob.turn === 0 && Math.abs(seen.turn) < 0.002) seen.turn = 0;
    for (const k of ['x', 'y']) {
      const d = mouse[k] - mouse['s' + k];
      mouse['s' + k] = Math.abs(d) < 0.002 ? mouse[k] : mouse['s' + k] + d * Math.min(1, dt * 2.5);
    }
    compose(shown);
    const f = knob.focus,
      base = Math.max(tall ? 0.021 : 0.0185, 0.95 / (tube.look.H / L.VH)),
      sig = mix(base, 0.13, seen.focus ** 1.4);
    tube.expose(out, {
      sigma: sig,
      fast: 0.028,
      slow: mix(0.12, 5, seen.glow ** 2),
      tail: 0.5,
      dt,
      power: 1 + buzz * 0.3,
    });
    if (blind) return;
    hands(dt);
    place();
    tube.draw(still ? 1 : w.t);
    u.uLamp.value = voice.on ? 1 : 0.06;
    if (voice.on && (beat += dt) > 0.06) {
      beat = 0;
      sing();
    }
  }
  let beat = 0;
  function sing() {
    // the part of the trip that draws the figure, smoothed down to something an ear can follow
    const K = 2048,
      a = new Float32Array(K * 2),
      n = Math.max(64, used),
      c = L.at[current] || L.at[0];
    if (current === 4 && !S[4].ink?.length) {
      const [p, r] = w.notes;
      for (let i = 0; i < K; i++) {
        const t = (i / K) * TAU;
        a[i * 2] = Math.sin(t * p) * 0.8 + 0.1 * Math.sin(3 * t * p);
        a[i * 2 + 1] = Math.sin(t * r) * 0.8 + 0.1 * Math.sin(2 * t * r);
      }
      voice.play(a, 10.9 / (w.div || 1));
      return;
    }
    for (let i = 0; i < K; i++) {
      const s = Math.floor((i / K) * n),
        e = Math.max(s + 1, Math.floor(((i + 1) / K) * n));
      let x = 0,
        y = 0;
      for (let j = s; j < e; j++) {
        x += out.fx[j];
        y += out.fy[j];
      }
      a[i * 2] = clamp((x / (e - s) - c.x) / L.TH, -1, 1);
      a[i * 2 + 1] = clamp((y / (e - s) - c.y) / L.TH, -1, 1);
    }
    voice.play(a, [27.5, 36.7, 32.7, 55, 40, 49][current] || 30);
  }
  // knobs on the box follow the numbers
  function hands() {
    for (const id in tube.knob) {
      const o = tube.knob[id].o,
        v = seen[id];
      if (tube.knob[id].kind === 'knob') {
        const t =
          id === 'channel'
            ? v / (N - 1)
            : id === 'turn'
              ? v / TAU + 0.5
              : id === 'width' || id === 'height'
                ? (v - 0.2) / 1.6
                : v;
        o.rotation.z = ((135 - 270 * clamp(t)) * Math.PI) / 180;
      }
      if (id === 'sound') {
        const b = o.getObjectByName('bat'),
          to = voice.on ? -0.42 : 0.42;
        b.rotation.x += (to - b.rotation.x) * (still ? 1 : 0.3);
      }
    }
  }

  /* the real words and the real controls lie exactly over the drawn ones */
  const mvp = new T.Matrix4(),
    inputs = [...document.querySelectorAll('.knobs [data-knob]')];
  let ox = 0,
    oy = 0;
  function place() {
    ox = still ? 0 : mouse.sx * 1.1;
    oy = still ? 0 : -mouse.sy * 0.8;
    tube.aim(L.cx + (band ? 0 : tall ? 0 : -2.2) + ox, L.cy + (band ? 0 : tall ? 0 : 0.8) + oy, 1.0);
    mvp.multiplyMatrices(tube.cam.projectionMatrix, tube.cam.matrixWorldInverse);
    const m = mvp.elements,
      col = (x, y, c) => {
        const X = m[0] * x + m[4] * y + (m[8] * 0.12 + m[12]) * c,
          Y = m[1] * x + m[5] * y + (m[9] * 0.12 + m[13]) * c,
          w1 = m[3] * x + m[7] * y + (m[11] * 0.12 + m[15]) * c;
        return [0.5 * W * (X + w1), 0.5 * H * (w1 - Y), w1];
      },
      gx = seen.width,
      gy = seen.height,
      ca = Math.cos(seen.turn),
      sa = Math.sin(seen.turn),
      a = col(0.01 * gx * ca, 0.01 * gx * sa, 0),
      b = col(0.01 * gy * sa, -0.01 * gy * ca, 0),
      o = col(-L.TW * gx * ca - L.TH * gy * sa, -L.TW * gx * sa + L.TH * gy * ca, 1);
    const el = sheets[current < 0 ? 0 : current];
    if (el)
      el.style.transform = `matrix3d(${[a[0], a[1], 0, a[2], b[0], b[1], 0, b[2], 0, 0, 1, 0, o[0], o[1], 0, o[2]].map((n) => +n.toPrecision(8)).join()})`;
    for (const e of inputs) {
      const k = tube.knob[e.dataset.knob];
      e.hidden = !k;
      if (!k) continue;
      const c = V(k.x, k.y + (k.kind === 'switch' ? 0.4 : 0), 0.5).project(tube.cam),
        r = ((k.kind === 'switch' ? 0.8 : k.r * 1.15) * H) / L.VH,
        x = (c.x * 0.5 + 0.5) * W,
        y = (0.5 - c.y * 0.5) * H;
      e.style.cssText = `left:${(x - r).toFixed(1)}px;top:${(y - r).toFixed(1)}px;width:${(2 * r).toFixed(1)}px;height:${(2 * r).toFixed(1)}px`;
    }
  }
  const ray = new T.Raycaster(),
    ndc = new T.Vector2(),
    glass = new T.Plane(V(0, 0, 1), -0.12),
    onGlass = (x, y) => {
      ndc.set((x / W) * 2 - 1, 1 - (y / H) * 2);
      ray.setFromCamera(ndc, tube.cam);
      const p = ray.ray.intersectPlane(glass, V());
      return p && Math.abs(p.x) < L.TW && Math.abs(p.y) < L.TH ? p : null;
    };
  const go = (i) => {
    i = clamp(i, 0, N - 1);
    const y = i * step();
    if (reduced) return scrollTo(0, y);
    cancelAnimationFrame(gl0);
    const a = scrollY,
      t0 = performance.now();
    root.classList.add('free');
    const f = (n) => {
      const k = clamp((n - t0) / 850);
      scrollTo({ top: mix(a, y, k * k * (3 - 2 * k)), behavior: 'instant' });
      if (k < 1) gl0 = requestAnimationFrame(f);
      else setTimeout(() => root.classList.remove('free'), 60);
    };
    gl0 = requestAnimationFrame(f);
  };
  let gl0 = 0;
  const set = (id, v) => {
      if (id === 'channel') return go(Math.round(v));
      knob[id] = v;
      if (id === 'volume') {
        voice.v = v;
        voice.level();
      }
      const e = inputs.find((e) => e.dataset.knob === id);
      if (e) e.value = v;
      soon();
    },
    soon = () => {
      if (still) {
        cancelAnimationFrame(queued);
        queued = requestAnimationFrame(() => run(8));
      }
    };
  let queued = 0;
  const ring = (el) => {
    const sh = el?.closest?.('.here');
    if (!sh || !el.closest('a,button')) {
      hover = null;
      return;
    }
    el = el.closest('a,button');
    const tf = sh.style.transform;
    sh.style.transform = 'none';
    const b = sh.getBoundingClientRect(),
      r = el.getBoundingClientRect();
    sh.style.transform = tf;
    hover = {
      el,
      r: [(r.left - b.left) / 100 - L.TW, L.TH - (r.bottom - b.top) / 100, r.width / 100, r.height / 100],
    };
    const i = el.dataset.pick;
    w.pick = i != null ? +i : w.pick;
    soon();
  };
  document.addEventListener('pointerover', (e) => {
    if (e.target.closest?.('.glass a,.glass button')) ring(e.target);
    else if (hover && !document.activeElement?.matches?.('.glass :focus-visible')) {
      hover = null;
      w.pick = null;
      soon();
    }
  });
  document.addEventListener('focusin', (e) => {
    const i = sheets.findIndex((s) => s.contains(e.target));
    if (i < 0) {
      hover = null;
      return;
    }
    if (i !== Math.round(where())) {
      scrollTo({ top: i * step(), behavior: 'instant' });
      if (still) {
        cancelAnimationFrame(queued);
        queued = requestAnimationFrame(() => {
          run(20);
          ring(e.target);
        });
        return;
      }
    }
    if (e.target.matches(':focus-visible')) ring(e.target);
  });

  /* playing it */
  const light = () => {
      const s = S[1];
      if (!s.state) {
        s.state = 'lit';
        s.when = 0;
        voice.ping(1400, 0.5);
      }
      if (still) run(130);
    },
    strike = (p) => {
      const s = S[5];
      s.auto = false;
      F.hit(s, w, p ? clamp((p.y - L.at[5].y) / 3 + 0.4) : 0.5);
    },
    note = (i) => {
      w.notes = [w.notes[1], MAJOR[i]];
      w.div = 1;
      S[4].ink = [];
      S[4].ring = 1;
      buzz = 0.6;
      soon();
    },
    tap = (p) => {
      buzz = 0.7;
      if (current === 0) S[0].hit = 1;
      if (current === 1) {
        const a = L.at[1];
        if (F.touch(S[1], w, (p.x - a.x) / a.k, (p.y - a.y) / a.k) === 'light') light();
      }
      if (current === 5) strike(p);
      voice.ping(330, 0.1);
    };
  let drag = null;
  canvas.addEventListener('pointerdown', (e) => {
    const p = onGlass(e.clientX, e.clientY);
    if (!p) return;
    if (current === 4 && p.y > L.at[4].y - 3.4 * L.at[4].k) {
      const s = S[4];
      if (s.age > 0) s.ink = [];
      s.age = 0;
      s.down = true;
      (s.ink ||= []).push([[p.x, p.y]]);
      drag = { ink: true, id: e.pointerId };
      canvas.setPointerCapture(e.pointerId);
    } else drag = { x: e.clientX, y: e.clientY, id: e.pointerId, p };
  });
  addEventListener(
    'pointermove',
    (e) => {
      mouse.x = (e.clientX / W) * 2 - 1;
      mouse.y = (e.clientY / H) * 2 - 1;
      const p = onGlass(e.clientX, e.clientY);
      magnet.on =
        p && e.pointerType === 'mouse' && !band && !drag?.ink && current !== 4 ? 1 : band && p ? 1 : 0;
      if (p) {
        magnet.x = p.x;
        magnet.y = p.y;
      }
      if (drag?.ink && p && e.pointerId === drag.id) {
        const q1 = S[4].ink.at(-1),
          l = q1.at(-1);
        if (Math.hypot(p.x - l[0], p.y - l[1]) > 0.05) q1.push([p.x, p.y]);
        let n = 0;
        for (const s of S[4].ink) n += s.length;
        if (n > 1500) S[4].ink.shift();
      }
    },
    { passive: true },
  );
  const up = (e) => {
    if (!drag || e.pointerId !== drag.id) return;
    if (drag.ink) S[4].down = false;
    else if (e.type === 'pointerup' && Math.hypot(e.clientX - drag.x, e.clientY - drag.y) < 9) tap(drag.p);
    drag = null;
    soon();
  };
  addEventListener('pointerup', up);
  addEventListener('pointercancel', up);
  document.addEventListener('pointerleave', () => {
    magnet.on = 0;
  });
  for (const e of inputs) {
    const id = e.dataset.knob;
    if (id === 'sound') {
      e.addEventListener('click', () => sound());
      continue;
    }
    const lo = +e.min,
      hi = +e.max;
    let d = null;
    e.addEventListener('input', () => {
      if (!d) set(id, +e.value);
    });
    e.addEventListener('pointerdown', (v) => {
      v.preventDefault();
      e.focus({ preventScroll: true });
      d = { x: v.clientX, y: v.clientY, v: id === 'channel' ? current : knob[id] };
      e.setPointerCapture(v.pointerId);
    });
    e.addEventListener('pointermove', (v) => {
      if (!d) return;
      const t = d.v + ((v.clientX - d.x + d.y - v.clientY) / 190) * (hi - lo);
      d.moved = d.moved || Math.hypot(v.clientX - d.x, v.clientY - d.y) > 5;
      if (id !== 'channel') set(id, clamp(t, lo, hi));
      else if (Math.round(clamp(t, lo, hi)) !== current && !d.busy) {
        d.busy = 1;
        go(clamp(Math.round(t), lo, hi));
        setTimeout(() => {
          if (d) d.busy = 0;
        }, 420);
      }
    });
    const done = (v) => {
      if (!d) return;
      if (!d.moved && v.type === 'pointerup') {
        if (id === 'channel') go(current === N - 1 ? 0 : current + 1);
      }
      d = null;
    };
    e.addEventListener('pointerup', done);
    e.addEventListener('pointercancel', done);
    e.addEventListener('dblclick', () => {
      if (id !== 'channel') set(id, rest[id]);
    });
  }
  const sound = async () => {
    const on = await voice.toggle();
    document
      .querySelectorAll('[data-do=sound],[data-knob=sound]')
      .forEach((b) => b.setAttribute('aria-pressed', on));
    if (on) sing();
    soon();
  };
  document.addEventListener('click', (e) => {
    const b = e.target.closest?.('[data-do]'),
      a = e.target.closest?.('a[href="#top"]');
    if (a) {
      e.preventDefault();
      go(0);
    }
    if (!b) return;
    const d = b.dataset.do;
    buzz = 0.5;
    if (d === 'light') light();
    if (d === 'take' && !S[1].state) {
      S[1].taking = 2.6;
      if (still) run(70);
    }
    if (d === 'wait') {
      F.drop(S[1]);
      if (still) run(40);
    }
    if (d === 'sound') sound();
    if (d === 'clear') {
      S[4].ink = [];
      soon();
    }
    if (d === 'note') (note(+b.dataset.note), voice.ping(MAJOR[b.dataset.note] * 10.9, 0.25));
    if (d === 'hit') strike();
    if (d === 'reset') {
      for (const k in rest) if (k !== 'channel') set(k, rest[k]);
    }
  });
  addEventListener('keydown', (e) => {
    if (e.metaKey || e.ctrlKey || e.altKey || band) return;
    const typing = e.target.closest?.('input'),
      onLink = e.target.closest?.('a,button');
    if (!typing && (e.key === 'ArrowRight' || e.key === 'ArrowLeft')) {
      e.preventDefault();
      go(current + (e.key === 'ArrowRight' ? 1 : -1));
      return;
    }
    if (/^[1-6]$/.test(e.key)) go(e.key - 1);
    const n = KEYS.indexOf(e.key.toLowerCase());
    if (n >= 0 && !e.repeat) {
      if (current === 4) note(n);
      voice.ping(MAJOR[n] * 10.9, 0.25);
      buzz = 0.8;
      S[0].hit = Math.max(S[0].hit, 0.6);
    }
    if (e.key === ' ' && !onLink) {
      if (current === 5) {
        e.preventDefault();
        if (!e.repeat) strike();
      }
      if (current === 1) {
        e.preventDefault();
        light();
      }
    }
  });

  const run = (n) => {
    for (let i = 0; i < n; i++) tick(0.05, i < n - 1);
  };
  for (const el of sheets) {
    const W0 = document.createTreeWalker(el, NodeFilter.SHOW_TEXT),
      Q = [];
    while (W0.nextNode()) if (W0.currentNode.data.trim()) Q.push(W0.currentNode);
    for (const n of Q) {
      const s = document.createElement('span');
      s.className = 'pr';
      n.replaceWith(s);
      s.append(n);
    }
  }
  let last = 0,
    slow = 0;
  const adapt = (raw) => {
    if (raw > 1.5 || document.hidden) return;
    raw = Math.min(raw, 0.5);
    slow = raw > 1 / 38 ? slow + raw : Math.max(0, slow - raw * 0.5);
    if (slow > 1.6 && tube.look.scale > 0.6) {
      slow = -1;
      tube.look.scale = Math.max(0.6, tube.look.scale * 0.84);
      if (tube.look.scale < 0.75) tube.look.samples = 2;
      tube.size(W, H, Math.min(devicePixelRatio, phone ? 2 : 1.6));
    }
  };
  const frame = (now) => {
    const raw = Math.max(0, now - last) / 1000;
    last = now;
    if (!(band && scrollY > H + 40)) {
      if (warmup < 1) warmup = Math.min(1, warmup + clamp(raw - 0.05, 0, 0.4) / 0.9);
      tick(Math.min(0.05, raw));
      adapt(raw);
    }
    requestAnimationFrame(frame);
  };
  S[5].auto = true;
  if (!fit()) return addEventListener('resize', () => start(), { once: true });
  if (still || pin != null) S.forEach((s) => (s.hit = 0));
  if (pin != null) {
    shown = pin;
    run(+(q.get('warm') || 40));
    root.classList.add('lit');
    window.photograph = (v, n = 20) => {
      pin = shown = v;
      run(n);
      return [tube.look.tris, tube.look.calls];
    };
    document.title += ' ready';
  } else if (still) {
    shown = where();
    run(30);
    root.classList.add('lit');
    addEventListener(
      'scroll',
      () => {
        cancelAnimationFrame(queued);
        queued = requestAnimationFrame(() => run(12));
      },
      { passive: true },
    );
  } else {
    shown = where();
    tick(0.016);
    root.classList.add('lit');
    last = performance.now();
    requestAnimationFrame(frame);
  }
  window.world = { run, S, w, knob, set, light, tube, voice };
  addEventListener('resize', () => {
    if (!canvas.clientWidth) return;
    fit();
    if (still || pin != null) run(12);
    else tick(0.001);
  });
  document.addEventListener('visibilitychange', () => {
    last = performance.now();
    if (document.hidden && voice.on) voice.c?.suspend();
    else if (voice.on) voice.c?.resume();
  });
}
