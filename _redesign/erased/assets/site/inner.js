/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// The blog, the posts and the lost page: one word in charcoal, and someone who walks in front of it. On the lost page the word is what gets rubbed out.
const body = document.body,
  root = document.documentElement,
  canvas = document.querySelector('.strip .view'),
  able = () => {
    try {
      const g = document.createElement('canvas').getContext('webgl2');
      g?.getExtension('WEBGL_lose_context')?.loseContext();
      return !!g;
    } catch {
      return false;
    }
  };
const lost = body.classList.contains('lost'),
  index = body.classList.contains('index'),
  word = lost
    ? document.querySelector('[data-title]').textContent.trim()
    : index
      ? document.querySelector('.nav a[href="/blog/"]').textContent.trim()
      : document.querySelector('.meta')?.textContent.match(/\b(19|20)\d\d\b/)?.[0] || '';
const none = () => body.style.setProperty('--band', '5rem');
if (word && able())
  Promise.all([
    import('./coal/gl.js'),
    import('./coal/sheet.js'),
    import('./coal/marks.js'),
    import('./coal/figures.js'),
    import('./kit/strokes.js'),
  ])
    .then(async ([G, { Paper }, { Marks, length }, F, { write }]) => {
      G.open(canvas);
      canvas.addEventListener('webglcontextlost', () => {
        root.classList.remove('wired');
        none();
      });
      const paper = new Paper(),
        marks = new Marks(),
        still = matchMedia('(prefers-reduced-motion: reduce)').matches,
        r = G.rng(9),
        { clamp } = G;
      await G.waitForCoal();
      let W,
        H,
        K,
        script = [],
        a,
        t = 0,
        last = 0,
        wait = 0,
        seen = true;
      const put = (P, at, secs, width, how) =>
          script.push({ P, at, secs, width, how, seed: 1 + r() * 999, u: 0 }),
        wob = (P, k) => P.map(([x, y]) => [x + (r() - 0.5) * k, y + (r() - 0.5) * k]);
      const strike = (s, how) => {
        for (const P of a.paths) {
          const d = clamp(length(P) / 1900, 0.05, 0.28);
          put(P, s, d, a.wide, how);
          s += d * 0.9;
        }
        return s;
      };
      function lay() {
        W = canvas.clientWidth;
        H = canvas.clientHeight;
        K = Math.min(devicePixelRatio || 1, 2, Math.sqrt((G.soft && !still ? 4e5 : 4e6) / (W * H)));
        canvas.width = Math.round(W * K);
        canvas.height = Math.round(H * K);
        paper.size(W, H, K);
        paper.s.forEach((s) => s.begin([0, 0, 0, 0]));
        marks.size(W, H);
        script = [];
        t = 0;
        const text = word.toUpperCase().replace(/[‘’]/g, "'"),
          slim = W < 760,
          L =
            lost && slim
              ? text.split(' ').reduce(
                  (o, w) => {
                    const k = (o.at(-1) + ' ' + w).trim();
                    if (k.length > 9 && o.at(-1)) o.push(w);
                    else o[o.length - 1] = k;
                    return o;
                  },
                  [''],
                )
              : [text],
          T = write(L, { height: 1, gap: 0.36, lead: 1.4 });
        const top = 58,
          tall = H - top - (lost ? 60 : 26);
        let sy = tall / (T.box.h + 0.34),
          sx = Math.min((W * 0.9) / (T.box.w + 0.34), sy * 1.05);
        sy = Math.min(sy, sx * 2.2);
        const cy = top + tall / 2,
          floor = H - 20;
        a = {
          paths: T.strokes.map((s) =>
            wob(
              s.map(([x, y]) => [W / 2 + x * sx, cy - y * sy]),
              3,
            ),
          ),
          wide: Math.min(sx, sy) * 0.32,
          x: -0.6,
          step: 0.1,
          size: ((floor - top) * (lost ? 0.62 : 0.86)) / 1.86,
          floor,
          away: 0,
          beat: 0,
        };
        a.paths.forEach((P, i) => put(wob(P, 6), 0.05 + i * 0.03, 0.25, 2, 0.4));
        a.done = strike(0.5, 1);
        put(
          Array.from({ length: 40 }, (_, i) => [(W * i) / 39, floor + 4 + r() * 3]),
          0.3,
          0.7,
          6,
          0.4,
        );
      }
      function beat(dt) {
        a.beat++;
        for (const s of script) {
          const u = clamp((t - s.at) / s.secs);
          if (u > s.u) {
            marks.drag(s.P, s.u, u, s.width, s.how, 'r', s.seed);
            s.u = u;
          }
        }
        script = script.filter((s) => s.u < 1);
        let o = {},
          rag = null;
        if (t > a.done + 0.4 && a.away <= 0) {
          const v = 0.66;
          a.step += dt * v;
          const dx = dt * v * 1.033;
          a.x += dx;
          const m = F.walker(a.step, { x: a.x });
          paper.model({
            ...m,
            at: [0, a.floor],
            size: a.size,
            scene: 1,
            foot: a.x,
            hold: 0,
            seed: (a.beat * 0.37) % 50,
          });
          o = { form: 1, line: 1, gone: a.beat % 5 ? 0.95 : 0.7, move: [dx * a.size, 0] };
          if (lost) {
            const X = (a.x - 0.1) * a.size,
              R = H * 0.24,
              Y = 58 + (H - 118) * (0.5 + 0.42 * Math.sin(a.beat * 1.3));
            rag = { s: [a.rx ?? X - 40, a.ry ?? Y, X, Y], r: R, k: 0.72 };
            a.rx = X;
            a.ry = Y;
          }
          if (a.x > W / a.size + 1.4) {
            a.away = lost ? 6 : 5;
            a.x = -1;
            a.rx = undefined;
            strike(t + (lost ? 2.4 : 0.2), lost ? 0.9 : 0.8);
          }
        } else if (a.away > 0) a.away -= dt;
        if (rag) paper.beat({ rag, seed: (a.beat * 0.7) % 40 });
        if (marks.any || o.form)
          paper.beat({ ...o, marks: marks.any ? marks.c : null, seed: (a.beat * 0.37) % 50 });
        marks.clear();
      }
      const show = () => {
        paper.show([], 0);
        root.classList.add('wired');
      };
      const tick = (now) => {
        if (!seen || document.hidden) {
          last = 0;
          return;
        }
        requestAnimationFrame(tick);
        const dt = Math.min(0.1, last ? Math.max(0, now - last) / 1000 : 0.016);
        last = now;
        t += dt;
        wait -= dt;
        if (wait <= 0) {
          beat(Math.min(0.2, 0.095 - wait));
          wait = 0.095;
          show();
        }
      };
      const all = () => {
        lay();
        t = 9;
        beat(0.1);
        a.x = (W / a.size) * 0.74;
        t = 99;
        for (let i = 0; i < 7; i++) beat(0.35);
        show();
      };
      if (still) all();
      else {
        lay();
        show();
        new IntersectionObserver((e) => {
          const was = seen;
          seen = e.at(-1).isIntersecting;
          if (seen && !was) requestAnimationFrame(tick);
        }).observe(canvas);
        document.addEventListener('visibilitychange', () => {
          if (!document.hidden && seen) requestAnimationFrame(tick);
        });
        requestAnimationFrame(tick);
      }
      let w = innerWidth,
        hold;
      addEventListener('resize', () => {
        if (innerWidth === w) return;
        w = innerWidth;
        clearTimeout(hold);
        hold = setTimeout(() => {
          if (still) all();
          else lay();
        }, 160);
      });
    })
    .catch((e) => {
      console.warn(e);
      none();
    });
else none();
