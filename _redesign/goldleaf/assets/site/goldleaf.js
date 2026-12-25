import { press, QUAD, SKIN, LIGHT } from './press.js';
import { SOLID_V, SOLID_F, SPR_V, SPR_F, LAND_F, RULE_F, STRIP } from './plates.js';
import { Sheet, rng, mix, clamp, smooth } from './pen.js';
import { Atlas, paint, name } from './places.js';
import { Stage } from './stage.js';
import { border, below } from './margin.js';
import { WAY, END, road, spot, terrain, play, height, bay } from './acts.js';
import { before, tiles } from './words.js';
import { band } from './sound.js';
const $ = (s, e = document) => e.querySelector(s),
  $$ = (s, e = document) => [...e.querySelectorAll(s)],
  root = document.documentElement,
  canvas = $('.leafage'),
  Q = new URLSearchParams(location.search),
  pin = Q.has('u') ? +Q.get('u') : null,
  still = Q.has('still'),
  calm = still || matchMedia('(prefers-reduced-motion: reduce)').matches,
  stops = $$('.stop'),
  LAST = stops.length - 1,
  later = tiles.filter((t) => t.late), // the letters that are only ruled until something happens
  views = canvas.dataset.view?.split(' '), // a post has three to choose from, by the length of its title
  view = views?.[canvas.dataset.pick % views.length || 0];
const fail = (e) => {
  console.info(
    'The picture could not start, so the page is showing its words alone.',
    String(e?.stack || e).slice(0, 1500),
  );
  root.classList.remove('deep', 'lit');
  for (const s of $$('.stop, .stop li')) s.removeAttribute('style');
};

// the page: its margins, the frame of the picture, and the point under it where everything you have passed comes together
function layout(W, H) {
  let tall = W / H <= 0.8; // the same line as the aspect-ratio rule in site.css
  const L = { W, H, tall, D: 10 };
  let mx = tall ? clamp(W * 0.042, 12, 40) : clamp(W * 0.094, 60, 190),
    my = tall ? 26 : clamp(H * 0.068, 34, 90),
    foot = tall ? clamp(H * 0.368, 270, 470) : clamp(H * 0.285, 176, 330);
  L.tk = tall ? 9 : clamp(W * 0.0115, 9, 22);
  L.mx = mx;
  L.my = my;
  L.box = [mx, my, W - mx, H - foot];
  if (view !== undefined) {
    const p = clamp(W * 0.012, 6, 18);
    L.tall = tall = false;
    L.tk = clamp(W * 0.0115, 7, 18);
    L.box = [p + L.tk, p + L.tk + clamp(W * 0.035, 30, 50), W - p - L.tk, H - p - L.tk];
    mx = p + L.tk;
    my = L.box[1];
  }
  const short = !tall && view === undefined && H < 520;
  if (short) {
    L.short = true;
    L.tk = 8;
    mx = L.mx = 16;
    my = L.my = 14;
    L.box = [mx, my, W * 0.585, H - 16];
  }
  const fw = L.box[2] - mx,
    fh = L.box[3] - my;
  L.X0 = mx + fw / 2;
  L.Y0 = L.box[3] + (tall ? 16 : fh * 0.05);
  L.up = fh * (tall ? 0.365 : 0.43);
  L.yh = my + L.up;
  L.wh = 1.75;
  L.w1 = tall ? 2.02 : 2.05;
  L.w2 = tall ? 3.75 : 4.5;
  L.fw = fw;
  L.fh = fh;
  L.turf = tall ? 0.62 : clamp(H * 0.00095, 0.6, 1.2);
  const turf = L.turf * 40;
  L.bas = short
    ? { x0: W * 0.625, x1: W - 16, y: H - turf - 4, h: clamp(H * 0.2, 48, 84) }
    : tall
      ? { x0: mx + 6, x1: W - mx - 6, y: H - turf - 2, h: clamp(H * 0.155, 84, 190) }
      : {
          x0: W * 0.655,
          x1: L.box[2] - 4,
          y: H - turf - clamp(W * 0.009, 9, 18),
          h: foot - L.tk - turf - clamp(W * 0.009, 9, 18) - 14,
        };
  return L;
}

async function start() {
  const G = press(canvas),
    { gl } = G,
    pS = G.make(SOLID_V, SOLID_F, 'solid'),
    pI = G.make(SPR_V, SPR_F, 'part'),
    pL = G.make(QUAD, LAND_F, 'land'),
    pR = G.make(QUAD, RULE_F, 'rule'),
    pK = G.make(QUAD, SKIN, 'skin'),
    pZ = G.make(QUAD, LIGHT, 'light');
  const S = {
    mute: view === undefined ? 0 : 1,
    u: pin ?? +(view || 0),
    U: pin ?? +(view || 0),
    T: 0,
    dt: 0.05,
    speed: 0,
    calm,
    grow: calm || pin !== null ? 9 : 0.3,
    tilt: [0, 0],
    want: [0, 0],
    flame: null,
    dpr: Math.min(devicePixelRatio || 1, 2),
    q: 1,
    stay: [0, 0, 0, 0, 0, 0],
    show: [1, 0, 0, 0, 0, 0],
    gilt: later.map(() => 0), // how golden each of the later letters is
    read: -1,
    fuse: null,
    boom: null,
    bits: [],
    hoist: 0,
    cam: 0,
    lean: 0,
  };
  let L,
    W = 0,
    H = 0,
    buf = null,
    tex = [],
    atlas = null,
    rows = null,
    solids = [],
    ground = null,
    leaves = [],
    figures = 0;
  const MAXI = 9000,
    N = 20,
    inst = new Float32Array(MAXI * N),
    stage = new Stage(),
    snd = band();
  const iv = G.vao([
    {
      bytes: MAXI * N * 4,
      usage: gl.DYNAMIC_DRAW,
      stride: N,
      div: 1,
      attrs: [
        [0, 4],
        [1, 4],
        [2, 4],
        [3, 4],
        [4, 4],
      ],
    },
  ]);
  const buffers = (w, h) => {
    if (buf) {
      for (const t of buf.t) gl.deleteTexture(t);
      for (const t of buf.r) gl.deleteRenderbuffer(t);
      for (const t of buf.f) gl.deleteFramebuffer(t);
    }
    const a = G.tex(w, h, gl.RGBA8, { fil: gl.NEAREST }),
      b = G.tex(w, h, gl.RGBA8, { fil: gl.NEAREST }),
      v = G.tex(w, h, gl.RGBA8, { fil: gl.NEAREST }),
      fa = G.fbo(a),
      fb = G.fbo(b),
      fv = G.fbo(v),
      n = Math.min(S.dpr > 1.5 ? 2 : 4, gl.getParameter(gl.MAX_SAMPLES)),
      rb = (f) => {
        const r = gl.createRenderbuffer();
        gl.bindRenderbuffer(gl.RENDERBUFFER, r);
        gl.renderbufferStorageMultisample(gl.RENDERBUFFER, n, f, w, h);
        return r;
      },
      r = [rb(gl.RGBA8), rb(gl.RGBA8), rb(gl.DEPTH_COMPONENT24)],
      f = gl.createFramebuffer();
    gl.bindFramebuffer(gl.FRAMEBUFFER, f);
    gl.framebufferRenderbuffer(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.RENDERBUFFER, r[0]);
    gl.framebufferRenderbuffer(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT1, gl.RENDERBUFFER, r[1]);
    gl.framebufferRenderbuffer(gl.FRAMEBUFFER, gl.DEPTH_ATTACHMENT, gl.RENDERBUFFER, r[2]);
    gl.drawBuffers([gl.COLOR_ATTACHMENT0, gl.COLOR_ATTACHMENT1]);
    buf = { a, b, v, w, h, F: f, t: [a, b, v], r, f: [f, fa, fb, fv], fs: [fa, fb, fv] };
  };
  // where we stand. At the very end the land is drawn together into one hand
  function camera() {
    const e = smooth(4.14, 4.86, S.u),
      cam = S.cam,
      wf = L.D + cam - END,
      f1 = ((L.fw * (L.tall ? 0.335 : 0.36)) / L.isle) * (L.D + WAY[5] - END),
      h1 = (L.fh * (L.tall ? 0.32 : 0.43) * (L.D + WAY[5] - END)) / f1;
    const E = e * e * (3 - 2 * e);
    return {
      cam,
      lean: S.lean,
      D: L.D,
      f: L.f * Math.pow(((f1 / (L.D + WAY[5] - END)) * Math.max(wf, 1)) / L.f, smooth(4.08, 4.62, S.u)),
      hi: mix(L.hi, h1, E),
      X: mix(L.X0, L.X0 + L.fw * (L.tall ? 0.0 : 0.02), E),
      Y: mix(L.Y0, L.box[3] - L.fh * (L.tall ? 0.215 : 0.165), E),
      wh: Math.max(L.wh, wf),
      e: E,
    };
  }
  const base = (V) => ({
    uRes: [W, H],
    uDpr: buf.w / W,
    uCam: [V.cam, V.lean, V.hi, V.f],
    uCen: [V.X, V.Y, V.D, 0],
    uBox: L.box,
    uFar: [L.wh * 0.56, L.wh * 1.0, 0],
    uT: S.T,
    tN: 0,
    uGo: [(L.fw / (L.tall ? 6 : 8)) * 1.15, L.road, L.sway, Math.min(W, H) * 0.26],
    uRiv: [L.river[0], L.river[1], 0, 0],
    uEnd: [mix(60, L.isle, smooth(4.0, 4.5, S.u)), 0, 0, 0],
  });
  function build() {
    L = layout(W, H);
    const tall = L.tall;
    if (!atlas || atlas.tall !== tall) {
      const q = clamp(((S.dpr * Math.min(W, H)) / 800) * 0.9 + 0.25, 0.5, 1),
        sheets = [new Sheet(2048, 3072), new Sheet(2048, 3072)],
        A = new Atlas(sheets, q);
      A.tall = tall;
      A.G = paint(A, tall);
      for (const t of tex) {
        gl.deleteTexture(t.a);
        gl.deleteTexture(t.m);
      }
      tex = sheets.slice(0, A.n + 1).map((s) => G.sheet(s));
      if (!tex[1]) tex[1] = tex[0];
      for (const s of sheets) for (const c of [s.a, s.b]) c.canvas.width = c.canvas.height = 1;
      atlas = A;
      S.used = [A.n, A.y + A.row];
    }
    // how big the name can be decides the scale of everything
    const g = atlas.G,
      gap = tall ? 0.045 : 0.085,
      wide1 = g.P.W + g.R.w + g.A.w * 2 + g.N.w + g.V.w + gap * 5,
      wide2 = g.G.W + g.A2.w + g.R2.w + g.G2.w + gap * 3,
      p1 = Math.min((L.fw * (tall ? 0.895 : 0.9)) / wide1, L.fh * 0.42),
      p2 = Math.min(p1 * (tall ? 0.92 : 0.63), (L.fw * 0.82) / wide2);
    L.f = p1 * L.w1;
    L.h1 = 1;
    L.h2 = (p2 * L.w2) / L.f;
    L.hi = ((L.Y0 - L.yh) * L.wh) / L.f;
    L.half = (w) => (L.fw / 2 / L.f) * w;
    L.road = L.half(1.75) * (tall ? 0.56 : 0.5);
    L.sway = tall ? 0.22 : 0.8;
    L.isle = L.half(2.2) * (tall ? 1.55 : 1.45);
    L.river = [23.75, 0.62];
    L.line = 1;
    rows = name(L, g);
    ground = terrain(L);
    for (const o of solids) {
      gl.deleteVertexArray(o.v);
      o.bufs.forEach((b) => gl.deleteBuffer(b));
    }
    solids = [rows.A, rows.B, ground.S, ground.W].map((s) => {
      const d = new Float32Array(s.v),
        o = G.vao([
          {
            data: d,
            stride: 16,
            attrs: [
              [0, 3],
              [1, 2],
              [2, 2],
              [3, 4],
              [4, 3],
              [5, 2],
            ],
          },
        ]);
      o.n = d.length / 16;
      return o;
    });
    leaves = view === undefined ? border(L) : [];
    words(true);
    $('.books')?.classList.toggle('small', ((L.books[0].k * L.f) / L.shelfW) * 190 < 88);
  }
  // the words that hang in the picture: on cloths, on books, on the little things in the hand
  const cloth = $$('.cloths li'),
    book = $$('.books li'),
    tiny = $$('.tiny a'),
    bombB = $('.bomb');
  function words(fresh) {
    const V = S.V || camera(),
      put = (el, q, w, h, dy) => {
        const [x, y, k] = stage.see(q.x, q.y + dy * q.k, q.s),
          full = (L.f / (q.at || 2.15)) * q.k;
        if (fresh) {
          el.style.width = w * full * (q.kx || 1) + 'px';
          el.style.fontSize =
            (q.cl
              ? clamp(full * 27, 11, 26)
              : L.tall || L.short
                ? clamp(full * 21, L.short ? 9.4 : 10.5, 26)
                : clamp(full * (q.big || 20), 12.5, 34)) + 'px';
        }
        el.style.transform = `translate(${x.toFixed(1)}px,${y.toFixed(1)}px) translate(-50%,-50%) scale(${((k * q.k) / full).toFixed(4)})`;
      };
    stage.L = L;
    stage.V = V;
    if (fresh || Math.abs(S.u - 3) < 0.6)
      cloth.forEach((e, i) => put(e, { ...L.cloths[i], big: 25, at: L.lineW, cl: L.stack }, 356, 0, 118));
    if (fresh || Math.abs(S.u - 4) < 0.6)
      book.forEach((e, i) => put(e, { ...L.books[i], big: 19.5, at: L.shelfW }, 200, 0, 95));
    if (S.u > 4.4 && tiny.length) {
      const o = (i) => spot(L, i),
        T = [
          [0, 0.1, L.D - L.w1 - 1.5, 6.4, 1.9],
          [L.work.x, 0.75 * L.work.k, L.work.s, L.work.k * 3.4, L.work.k * 1.7],
          [L.room.x, 0.19 * L.room.w, L.room.s, L.room.w, L.room.w * 0.44],
          [L.line.x, L.line.top * 0.5, L.line.s, (L.fw / L.f) * 2.0, L.line.top],
          [o(4).cx, L.books[0].y * 0.62, L.books[0].s, (L.fw / L.f) * 1.9, L.books[0].y * 1.5],
        ];
      tiny.forEach((a, i) => {
        const [x, y, s, w, h] = T[i],
          [X, Y, k] = stage.see(x, y, s),
          ww = Math.max(w * k, 34),
          hh = Math.max(h * k, 24);
        a.style.cssText = `left:${(X - ww / 2).toFixed(1)}px;top:${(Y - hh / 2).toFixed(1)}px;width:${ww.toFixed(1)}px;height:${hh.toFixed(1)}px`;
      });
    }
  }
  // ---- the bomb
  const bombAt = () => {
    const B = L.bas,
      r = L.tall ? clamp(B.h * 0.36, 34, 58) : B.h * 0.47;
    return { x: L.tall ? B.x1 - r * 1.05 : B.x0 + (B.x1 - B.x0) * 0.6, y: B.y - r - (L.tall ? 0 : 2), r };
  };
  function light() {
    if (S.fuse !== null || S.boom !== null) return;
    if (calm) {
      S.gilt = later.map(() => 1);
      draw();
      return;
    }
    S.fuse = 0;
    snd.play('fuse');
  }
  function bang() {
    const r = rng((S.T * 1000) | 0),
      b = bombAt();
    S.boom = 0;
    S.fuse = null;
    S.jolt = 1;
    snd.play('bang');
    S.bits = Array.from({ length: L.tall ? 90 : 130 }, (_, i) => {
      const to = i < 22 * later.length ? later[i % later.length].i : -1,
        a = -0.35 - r() * 2.4,
        v = (0.35 + r() * 0.9) * L.H;
      return {
        to,
        x: b.x,
        y: b.y,
        vx: Math.cos(a) * v * (L.tall ? 0.55 : 1.1),
        vy: Math.sin(a) * v * 1.25,
        t: 0,
        d: to > 0 ? 0.75 + r() * 1.5 : 9,
        ox: (r() - 0.5) * 1.0,
        oy: (r() - 0.5) * 1.0,
        k: ((L.tall ? 9 : 14) * (0.5 + r())) / 40,
        w: 3 + r() * 6,
        p: r() * 6,
        bend: (r() - 0.5) * 0.9,
        on: 1,
      };
    });
  }
  function mind(dt) {
    if (S.fuse !== null) {
      S.fuse += dt;
      if (S.fuse > 2.3) bang();
    }
    if (S.boom !== null) {
      S.boom += dt;
      if (S.boom > 6.5) {
        S.boom = null;
      }
    }
    S.jolt = Math.max(0, (S.jolt || 0) - dt * 1.4);
    const want = S.fuse !== null ? smooth(0.5, 1.5, S.fuse) : S.boom !== null && S.boom < 0.9 ? 1 : 0;
    S.scare = (S.scare || 0) + (want - (S.scare || 0)) * Math.min(1, dt * 9);
    S.joy = S.boom > 1.6 && S.boom < 4.4 ? 1 : 0;
    
    for (const f of S.bits) {
      f.t += dt;
      if (f.to > 0) {
        if (f.t > f.d) {
          if (f.on) {
            f.on = 0;
            S.gilt[f.to - before.length] = Math.min(1, S.gilt[f.to - before.length] + 1 / 20);
            snd.play('tick');
          }
        }
      } else {
        const g = L.H * 0.55,
          drag = Math.exp(-dt * 1.6);
        f.vx *= drag;
        f.vy = f.vy * drag + g * dt * 0.55;
        f.x += (f.vx + Math.sin(f.t * f.w + f.p) * 60) * dt;
        f.y += f.vy * dt;
        if (f.y > L.bas.y - 4) {
          f.y = L.bas.y - 4 + (f.p % 1) * 10;
          f.vx = f.vy = 0;
          f.w = 0;
          f.on -= dt * 0.22;
        }
      }
    }
    S.bits = S.bits.filter((f) => f.on > 0);
    if (pin === null && !calm && S.stay[2] > 2.2 && !S.once && S.gilt[0] < 1) {
      S.once = 1;
      light();
    }
  }
  function studio(v) {
    const b = bombAt(),
      t = S.T,
      r = b.r,
      k = (r / 64) * v,
      gone = S.boom !== null,
      back = gone ? smooth(4.9, 5.6, S.boom) : 1,
      wob = S.fuse !== null ? Math.sin(t * 38) * 0.05 * smooth(0.4, 2.2, S.fuse) : Math.sin(t * 1.4) * 0.02,
      p = (n, x, y, kk, o, top) => stage.page(n, x, y, kk, { py: 0.5, ...o }, top);
    if (v < 0.02) return;
    p('mark', b.x, b.y, k, { rot: wob * 0.3 });
    if (back > 0) {
      const c = Math.cos(wob),
        s = Math.sin(wob);
      p(
        'bomb',
        b.x,
        b.y,
        k * back * (S.fuse !== null ? 1 + 0.05 * Math.sin(t * 30) * smooth(1, 2.3, S.fuse) : 1),
        { rot: wob },
      );
      const dx = 15 * 2 * k * back,
        dy = -16.5 * 2 * k * back;
      p(
        'star',
        b.x + dx * c + dy * s,
        b.y - dx * s + dy * c,
        k * back * 1.18 * (S.fuse !== null ? 1.15 + 0.35 * Math.sin(t * 27) : 1 + 0.05 * Math.sin(t * 5)),
        { rot: t * (S.fuse !== null ? 7 : 0.6), lit: S.fuse !== null ? 1 : 0 },
      );
    }
    if (gone) {
      const q = S.boom;
      if (q < 6) p('soot', b.x, b.y, k * 1.0, { a: 0.85 * smooth(6, 3, q) * smooth(0, 0.1, q) });
      if (q < 0.75)
        p(
          'burst',
          b.x,
          b.y,
          k * 1.25 * smooth(-0.04, 0.16, q) * (1 + q * 0.25),
          { rot: q * 0.5, a: 1 - smooth(0.35, 0.75, q) },
          true,
        );
      if (q > 0.12 && q < 2.6)
        for (let i = 0; i < 7; i++) {
          const a = i * 0.9 + 0.3,
            z = q - 0.12;
          p(
            'puff',
            b.x + Math.cos(a) * r * (0.5 + z * 0.8),
            b.y + Math.sin(a) * r * (0.4 + z * 0.5) - z * 26,
            k * (0.35 + z * 0.28),
            { a: clamp(z * 8) * (1 - smooth(1.2, 2.4, z)) * 0.95, rot: z * 0.5 + i },
            true,
          );
        }
    }
    // Botch, with a light, and Fetch, who would rather have the stick
    const fk = (L.bas.h / (L.tall ? 400 : 300)) * v,
      fx = L.tall ? b.x - r * 1.75 : b.x - r * 1.72,
      sc = S.scare;
    stage.walk('botch', fx, L.bas.y, fk, {
      id: 'botch',
      duck: sc,
      flipB: S.joy ? 2.2 + 0.4 * Math.sin(t * 13) : 1.05 + 0.06 * Math.sin(t * 1.7),
      flipF: S.joy ? -2.2 - 0.4 * Math.sin(t * 13) : undefined,
      seed: 1,
    });
    stage.walk('fetch', L.tall ? b.x + r * 1.7 : fx - 175 * fk, L.bas.y, fk * 0.86, {
      id: 'fetch',
      flip: L.tall ? 1 : 0,
      duck: sc,
      glad: S.joy,
      seed: 2,
    });
    if (sc < 0.3 && !S.joy) {
      stage.page('brush', fx + 92 * fk, L.bas.y - 148 * fk, fk * 0.62, {
        rot: -0.55 + 0.06 * Math.sin(t * 1.7),
        py: 0.1,
      });
      stage.page(
        'star',
        fx + 92 * fk + 46 * fk,
        L.bas.y - 148 * fk - 74 * fk,
        fk * 0.5 * (1 + 0.12 * Math.sin(t * 21)),
        { rot: t * 3, py: 0.5 },
      );
    }
    if (!L.tall) {
      stage.walk('scribe', L.bas.x0 + (L.bas.x1 - L.bas.x0) * 0.93, L.bas.y, fk * 0.92, {
        id: 'by',
        duck: sc,
        seed: 4,
        flipF: S.joy ? -2 - 0.3 * Math.sin(t * 12) : undefined,
        flipB: S.joy ? 2 + 0.3 * Math.sin(t * 12) : undefined,
      });
    }
  }
  function gold() {
    for (const f of S.bits) {
      let x = f.x,
        y = f.y;
      if (f.to > 0) {
        const q = bay(L, f.to),
          k = L.room.k,
          [X, Y] = stage.see(q.x + f.ox * 48 * k, q.y + (68 + f.oy * 44) * k, q.s),
          u = clamp(f.t / f.d),
          e = 1 - (1 - u) ** 2;
        if (f.t > f.d) continue;
        const mx = mix(f.x, X, 0.5) + f.bend * W * 0.35,
          my = Math.min(f.y, Y) - H * 0.12;
        x = (1 - e) * (1 - e) * f.x + 2 * e * (1 - e) * mx + e * e * X;
        y = (1 - e) * (1 - e) * f.y + 2 * e * (1 - e) * my + e * e * Y;
      }
      stage.page(
        'flake',
        x,
        y,
        f.k,
        { rot: f.p + f.t * f.w * 0.4, py: 0.5, kx: Math.cos(f.t * f.w + f.p) || 0.1, a: clamp(f.on * 1.4) },
        true,
      );
    }
  }
  // the hand
  function hand(V) {
    if (V.e < 0.01) return;
    const k = L.tall ? 0.5 : clamp((L.fh / 552) * 0.6, 0.4, 1),
      x = V.X + (L.tall ? 6 : 4) * k,
      y = V.Y + (1 - smooth(0.35, 1, V.e)) * L.H * 0.55,
      r = L.tall ? 0.18 : 0.12;
    const F = L.tall ? 3 : 2;
    stage.page('cuff', x + 104 * k, y + 176 * k, k * 0.92, { rot: r + 0.04, py: 0.96, free: F }, true);
    stage.page('handFront', x, y, k, { px: 212 / 420, py: 1 - 205 / 420, rot: r, free: F }, true);
    if (V.e > 0.98)
      stage.walk('moth', x - 14 * k, y - 78 * k, k * 0.62, { rest: 1, seed: 1, id: 'last' }, true);
  }

  const push = (o, n) => {
    const a = atlas.at[o.name];
    if (!a || n >= MAXI) return n;
    const w = (o.w || a.w) * o.k * (o.kx || 1),
      h = (o.h || a.h) * o.k * (o.ky || 1),
      i = n * N;
    inst[i] = o.x;
    inst[i + 1] = o.y + (o.sink || 0);
    inst[i + 2] = o.s + (o.ds || 0);
    inst[i + 3] = o.rot;
    inst[i + 4] = w;
    inst[i + 5] = h;
    inst[i + 6] = o.px;
    inst[i + 7] = o.py;
    inst[i + 8] = a.u[0];
    inst[i + 9] = a.u[1];
    inst[i + 10] = a.u[2];
    inst[i + 11] = a.u[3];
    inst[i + 12] = o.free;
    inst[i + 13] = o.a;
    inst[i + 14] = o.flip;
    inst[i + 15] = o.seed || 0;
    inst[i + 16] = o.wave || 0;
    inst[i + 17] = a.p;
    inst[i + 18] = o.force || 0;
    inst[i + 19] = o.lit || 0;
    return n + 1;
  };
  function draw() {
    const V = (S.V = camera()),
      u = base(V),
      w = buf.w,
      h = buf.h,
      t = S.T;
    stage.begin(L, V, t);
    play(stage, S);
    const slide = V.cam * (1 - L.w2 / L.w1);
    for (const o of rows.items) {
      o.ds = o.grp === 2 ? slide : 0;
      stage.list.push({ ...o, s: o.s + o.ds, ds: 0 });
    }
    if (view === undefined) {
      for (let j = 0; j <= LAST; j++) {
        const v = S.show[j],
          w = v * (1 + 0.55 * v * (1 - v));
        if (v > 0.02) j === 2 ? studio(w) : below(stage, j, w, S);
      }
      const p = S.u / Math.max(1, LAST),
        k = L.turf * 0.3,
        x0 = (L.short ? L.bas.x0 : L.box[0]) + 130 * k,
        x1 = (L.short ? L.bas.x1 : L.box[2]) - 130 * k;
      stage.walk(
        'snail',
        mix(x0, x1, clamp(p)),
        L.bas.y + L.turf * 24,
        k * (L.tall ? 1.1 : 1.3),
        { id: 'pace', flip: 1, go: S.cam * 1.2 + (calm ? 0 : t * 0.1), seed: 7 },
        true,
      );
      gold();
      hand(V);
    }
    let n = 0;
    for (const l of leaves) {
      const k = clamp((S.grow - l.t) * 9),
        e = k * k * (3 - 2 * k) * (1 + 0.35 * Math.sin(k * Math.PI));
      if (k > 0.01)
        n = push(
          {
            ...l,
            k: l.k * (l.still ? 1 : e),
            rot:
              l.rot +
              (l.live && !calm ? l.live * 0.5 * Math.sin(t * 0.8 + l.seed) : 0) +
              (l.still ? 0 : (1 - k) * 0.9),
          },
          n,
        );
    }
    for (const o of stage.low) n = push(o, n);
    const nl = n;
    const dyn = stage.list.sort((a, b) => b.s - a.s),
      fix = ground.items;
    let i = 0,
      j = 0;
    const see = (o) => {
      const ww = L.D + V.cam - o.s;
      if (ww < 0.4) return false;
      o.sink = o.free !== 1 && ww < V.wh ? -V.hi * (1 - ww / V.wh) : 0;
      const k = V.f / ww;
      if (
        V.e > 0 &&
        o.free === 0 &&
        Math.abs(o.x - road(L, o.s)) > mix(9, L.isle * 0.97, smooth(0, 0.3, V.e))
      )
        return false;
      if (o.free === 0 && k * o.k * 100 < 2.4) return false;
      if (o.free === 0 && o.grows) {
        if (ww < V.wh * 0.96) return false;
        o.a = smooth(V.wh * 0.96, V.wh * 1.03, ww);
      }
      const X = Math.abs(V.X + (o.x - V.lean) * k - W / 2);
      return X < W * 0.5 + 460 * o.k * k;
    };
    while (i < dyn.length || j < fix.length) {
      const o = j >= fix.length || (i < dyn.length && dyn[i].s > fix[j].s) ? dyn[i++] : fix[j++];
      if (see(o)) n = push(o, n);
    }
    const nw = n;
    for (const o of stage.top) n = push(o, n);
    figures = n;
    gl.bindBuffer(gl.ARRAY_BUFFER, iv.bufs[0]);
    gl.bufferSubData(gl.ARRAY_BUFFER, 0, inst, 0, n * N);
    gl.bindFramebuffer(gl.FRAMEBUFFER, buf.F);
    gl.viewport(0, 0, w, h);
    gl.depthMask(true);
    gl.clearColor(0, 0, 0, 0);
    gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);
    gl.disable(gl.DEPTH_TEST);
    gl.disable(gl.BLEND);
    G.bind(0, G.tN);
    G.bind(1, tex[0].a);
    G.bind(2, tex[0].m);
    G.bind(3, tex[1].a);
    G.bind(4, tex[1].m);
    const spr = { ...u, tA: 1, tM: 2, tA2: 3, tM2: 4 };
    const some = (a, b) => {
      if (b <= a) return;
      G.set(pI, spr);
      gl.bindVertexArray(iv.v);
      gl.bindBuffer(gl.ARRAY_BUFFER, iv.bufs[0]);
      for (let l = 0; l < 5; l++) gl.vertexAttribPointer(l, 4, gl.FLOAT, false, N * 4, a * N * 4 + l * 16);
      gl.drawArraysInstanced(gl.TRIANGLE_STRIP, 0, STRIP, b - a);
    };
    G.set(pL, { ...u, uHor: V.wh });
    G.tri();
    gl.enable(gl.BLEND);
    gl.blendFuncSeparate(gl.SRC_ALPHA, gl.ONE_MINUS_SRC_ALPHA, gl.ONE, gl.ONE_MINUS_SRC_ALPHA);
    G.set(pR, { ...u, uTk: L.tk });
    G.tri();
    some(0, nl);
    gl.disable(gl.BLEND);
    gl.enable(gl.DEPTH_TEST);
    gl.depthFunc(gl.LEQUAL);
    solids.forEach((o, i) => {
      G.set(pS, {
        ...u,
        uHor: V.wh,
        uOff: [0, 0, i === 1 ? slide : 0],
        uRise: i === 3 ? [height(S) * L.work.k * 1.35, S.u > 1.62 ? 0 : 1] : [0, 0],
      });
      gl.bindVertexArray(o.v);
      gl.drawArrays(gl.TRIANGLES, 0, o.n);
    });
    gl.enable(gl.BLEND);
    gl.depthMask(false);
    some(nl, nw);
    gl.disable(gl.DEPTH_TEST);
    some(nw, n);
    gl.bindVertexArray(null);
    gl.depthMask(true);
    gl.disable(gl.BLEND);
    gl.bindFramebuffer(gl.READ_FRAMEBUFFER, buf.F);
    for (const [i, f] of [
      [0, buf.fs[0]],
      [1, buf.fs[1]],
    ]) {
      gl.readBuffer(gl.COLOR_ATTACHMENT0 + i);
      gl.bindFramebuffer(gl.DRAW_FRAMEBUFFER, f);
      gl.blitFramebuffer(0, 0, w, h, 0, 0, w, h, gl.COLOR_BUFFER_BIT, gl.NEAREST);
    }
    gl.bindFramebuffer(gl.FRAMEBUFFER, null);
    gl.viewport(0, 0, w, h);
    G.bind(1, buf.a);
    G.bind(2, buf.b);
    G.bind(3, buf.v);
    const fl = S.flame || [W * 0.62, H * 0.3];
    G.set(pZ, {
      uRes: [W, H],
      uDpr: w / W,
      uTilt: S.tilt,
      uFlame: [fl[0], H - fl[1], 0],
      uGlow: 1,
      tA: 1,
      tB: 2,
      tV: 3,
    });
    G.tri();
    words(false);
  }
  function size() {
    const w = canvas.clientWidth || innerWidth,
      h = canvas.clientHeight || innerHeight;
    if (!w || !h) return false;
    const d = S.dpr * S.q,
      pw = Math.round(w * d),
      ph = Math.round(h * d);
    if (W === w && H === h && buf?.w === pw && buf.h === ph) return true;
    const re = W !== w || H !== h;
    W = w;
    H = h;
    canvas.width = pw;
    canvas.height = ph;
    buffers(pw, ph);
    if (re) build();
    G.bind(0, G.tN);
    gl.disable(gl.BLEND);
    gl.disable(gl.DEPTH_TEST);
    gl.bindFramebuffer(gl.FRAMEBUFFER, buf.fs[2]);
    gl.viewport(0, 0, pw, ph);
    G.set(pK, { uRes: [W, H], uDpr: pw / W, uSide: 0, tN: 0 });
    G.tri();
    gl.bindFramebuffer(gl.FRAMEBUFFER, null);
    if (re && bombB) {
      const b = bombAt();
      bombB.style.cssText = `left:${b.x - b.r}px;top:${b.y - b.r}px;width:${b.r * 2}px;height:${b.r * 2}px`;
    }
    return true;
  }
  const noHover = matchMedia('(hover: none)').matches;
  const far = () => Math.max(1, root.scrollHeight - innerHeight);
  function step(dt) {
    S.T += dt;
    S.dt = dt;
    if (pin === null && LAST > 0) {
      const p = clamp(scrollY / far()) * LAST,
        i = Math.min(LAST - 1, Math.floor(p)),
        f = p - i;
      S.U = i + mix(f, smooth(0.04, 0.96, f), 0.8);
      if (calm) S.U = Math.round(p);
    }
    const k = calm || pin !== null ? 1 : 1 - Math.exp(-dt * 5),
      was = S.cam;
    S.u += (S.U - S.u) * k;
    if (Math.abs(S.U - S.u) < 1e-4) S.u = S.U;
    const i = Math.min(WAY.length - 2, Math.floor(S.u));
    S.cam = mix(WAY[i], WAY[i + 1], S.u - i);
    S.speed = Math.abs(S.cam - was) / dt;
    S.grow = Math.min(9, S.grow + dt * 0.62);
    for (const j of [0, 1])
      S.tilt[j] +=
        (S.want[j] +
          (calm ? 0 : Math.sin(S.T * (0.31 + j * 0.12) + j) * 0.06 + Math.sin(S.cam * 0.5 + j * 2) * 0.14) -
          S.tilt[j]) *
        k;
    S.lean = road(L, S.cam + 7.6) + S.tilt[0] * 0.22 * (1 - smooth(4.2, 5, S.u));
    stops.forEach((e, j) => {
      const d = Math.abs(S.u - j),
        at = Math.round(S.u) === j ? 1 : 0,
        q = (S.show[j] =
          calm || pin !== null
            ? at
            : clamp(S.show[j] + Math.sign(at - S.show[j] || 0) * dt * (at ? 2.6 : 4.4))),
        v = at ? smooth(0.35, 1, q) : smooth(0.4, 1, q);
      if (d < 0.3) S.stay[j] += dt;
      else if (d > 0.8) S.stay[j] = 0;
      e.style.opacity = v;
      e.classList.toggle('on', v > 0.5);
    });
    if (noHover) S.read = S.stay[4] > 0.6 && Math.abs(S.u - 4) < 0.4 ? Math.floor(S.stay[4] / 3.4) % 5 : -1;
    mind(dt);
    snd.at(S.u, S.boom !== null && S.boom < 1);
  }
  // ---- your side of it
  const go = (j, quick) =>
    scrollTo({ top: Math.round((j / LAST) * far()), behavior: calm || quick ? 'instant' : 'smooth' });
  addEventListener(
    'pointermove',
    (e) => {
      S.want = [(e.clientX / innerWidth - 0.5) * 0.9, (0.5 - e.clientY / innerHeight) * 0.7];
      S.flameTo = [e.clientX, Math.min(e.clientY, L.box[1] + L.fh * 0.72)];
      S.flameAt = S.T;
      S.flame = S.flame || [W * 0.62, H * 0.3];
      const h = hit(e.clientX, e.clientY);
      root.classList.toggle('press', !!h && !e.target.closest?.('a, button'));
    },
    { passive: true },
  );
  const hit = (x, y) => {
    for (let i = stage.hits.length - 1; i >= 0; i--) {
      const h = stage.hits[i];
      if (Math.abs(x - h.x) < Math.max(h.w * 0.42, 14) && Math.abs(y - h.y) < Math.max(h.h * 0.5, 14))
        return h;
    }
    return null;
  };
  addEventListener('click', (e) => {
    if (e.target.closest('a, button')) return;
    const h = hit(e.clientX, e.clientY);
    if (h) {
      stage.poke[h.id] = S.T;
      snd.play(h.kind);
      if (h.id === 'walker') S.hoist += 0.12;
      if (h.id === 'botch') light();
      if (calm) return;
    }
  });
  if (LAST > 0) {
    const near = () => Math.round(S.U);
    document.addEventListener('click', (e) => {
      const a = e.target.closest('a[href^="#"]');
      if (!a) return;
      const el = document.getElementById(a.getAttribute('href').slice(1)),
        j = stops.indexOf(el);
      if (j < 0) return;
      e.preventDefault();
      go(j);
      el.focus({ preventScroll: true });
    });
    document.addEventListener('focusin', (e) => {
      const s = e.target.closest?.('.stop'),
        j = stops.indexOf(s);
      if (j >= 0 && Math.abs(S.U - j) > 0.3 && !(e.target === s && near() === j)) go(j);
    });
    for (const [i, e] of book.entries()) {
      e.addEventListener('pointerenter', () => (S.read = i));
      e.addEventListener('focusin', () => (S.read = i));
      e.addEventListener('pointerleave', () => (S.read = -1));
      e.addEventListener('focusout', () => (S.read = -1));
    }
    bombB?.addEventListener('click', light);
    const b = $('[data-sound]');
    b?.addEventListener('click', () => {
      const on = snd.toggle();
      b.setAttribute('aria-pressed', on);
      b.textContent = on ? 'Sound off' : 'Sound on';
    });
    const at = stops.findIndex((s) => '#' + s.id === location.hash);
    if (at > 0 && pin === null) {
      history.scrollRestoration = 'manual';
      setTimeout(() => go(at, true), 0);
    }
  }
  // keys reach what is hidden, so nothing is ever only for a mouse
  if (!size())
    await new Promise((r) => {
      const t = setInterval(() => {
        if (size()) {
          clearInterval(t);
          r();
        }
      }, 200);
    });
  S.ready = 1;
  if (LAST > 0 && pin === null) {
    step(0);
    S.u = S.U;
  }
  step(0);
  draw();
  root.classList.add('lit');
  let last = performance.now(),
    slow = 0;
  const loop = (now) => {
    const gap = Math.max(0, now - last),
      dt = Math.min(0.05, gap / 1000);
    last = now;
    if (!document.hidden && pin === null && !calm && size()) {
      step(dt);
      if (S.flameTo && noHover && S.T - S.flameAt > 2.2)
        S.flameTo = [W * (0.5 + 0.3 * Math.sin(S.T * 0.23)), H * (0.24 + 0.08 * Math.sin(S.T * 0.31))];
      if (S.flameTo)
        for (const j of [0, 1]) S.flame[j] += (S.flameTo[j] - S.flame[j]) * (1 - Math.exp(-dt * 7));
      draw();
      slow = gap > 26 && gap < 400 ? slow + 1 : Math.max(0, slow - 0.5);
      if (slow > 45 && S.q > 0.5) {
        S.q = Math.max(0.5, S.q * 0.84);
        slow = 0;
      }
    }
    requestAnimationFrame(loop);
  };
  requestAnimationFrame(loop);
  const once = () => {
    if (calm || pin !== null) {
      size();
      step(0);
      draw();
    }
  };
  addEventListener('resize', once);
  addEventListener(
    'scroll',
    () => {
      if (calm && pin === null && LAST > 0) once();
    },
    { passive: true },
  );
  addEventListener(
    'pointermove',
    () => {
      if (calm && S.read !== S.readWas) {
        S.readWas = S.read;
        once();
      }
    },
    { passive: true },
  );
  window.world = {
    S,
    stage,
    light,
    get L() {
      return L;
    },
    get n() {
      return figures;
    },
    run(n = 1) {
      size();
      for (let i = 0; i < n; i++) step(0.05);
      draw();
      gl.finish();
    },
    atlas: () => atlas,
  };
  window.photograph = (u, warm = 0) => {
    S.u = S.U = u;
    world.run(Math.max(1, warm));
    return figures;
  };
  if (pin !== null) world.run(+(Q.get('warm') || 1));
  document.title += ' ready';
}
root.classList.add('deep');
start().catch(fail);
