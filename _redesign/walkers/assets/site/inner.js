/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
import { whileVisible, whenVisible } from './visible.js';
// The blog, the posts and the lost page: one word on treadmills across the top. Nobody has taught these letters anything; they start when you arrive.
import { surface, paced } from './surface.js';
import { prepared } from './linking.js';
const body = document.body,
  root = document.documentElement,
  canvas = document.querySelector('.strip .view');
const lost = body.classList.contains('lost'),
  index = body.classList.contains('index'),
  word = lost
    ? document.querySelector('[data-title]').textContent.trim()
    : index
      ? document.querySelector('.nav a[href="/blog/"]').textContent.trim()
      : document.querySelector('.meta')?.textContent.match(/\b(19|20)\d\d\b/)?.[0] || '';
const none = () => body.style.setProperty('--band', '5rem');
if (word && (await surface(canvas, { colour: false })))
  Promise.all([
    import('./walk/gl.js'),
    import('./walk/hall.js'),
    import('./walk/runner.js'),
    import('./kit/strokes.js'),
  ])
    .then(async ([G, { Hall }, { Runner, TINTS, row }, { GLYPH }]) => {
      G.open(canvas);
      const lifetime = new AbortController(),
        { signal } = lifetime;
      canvas.addEventListener(
        'webglcontextlost',
        () => {
          lifetime.abort();
          root.classList.remove('wired');
          none();
        },
        { once: true },
      );
      const hall = new Hall(),
        motion = matchMedia('(prefers-reduced-motion: reduce)'),
        { soft } = G,
        all = word
          .toUpperCase()
          .split(/\s+/)
          .map((w) => [...w].filter((c) => GLYPH[c]?.[1]?.length))
          .filter((w) => w.length);
      await prepared(G.gl);
      await whenVisible();
      if (signal.aborted) return;
      let n = 0,
        still = motion.matches;
      const words = all.map((w) =>
          w.map((l) => new Runner(l, { tint: TINTS[n % 10], id: 'i' + n, wait: 1.2 + n++ * 0.12 })),
        ),
        list = words.flat();
      let W,
        H,
        cam,
        t = 0,
        last = 0,
        school = null,
        res = soft && !still ? 0.5 : 1,
        pace = 16,
        count = 0;
      function lay() {
        W = canvas.clientWidth;
        H = canvas.clientHeight;
        const slim = W < 760,
          rows = slim ? words : [list],
          K = Math.min(devicePixelRatio || 1, 2, Math.sqrt(1_800_000 / (W * H))) * res;
        let y = 0.36 + (rows.length - 1) * 1.5;
        const top = y + 1.22;
        rows.forEach((r) => {
          let x = 0;
          if (rows.length === 1 && words.length > 1) {
            for (const v of words) x = row(v, x, y) + 0.42;
          } else row(r, 0, y);
          y -= 1.5;
        });
        const x0 = Math.min(...list.map((r) => r.x - r.p.w / 2)) - 0.2,
          x1 = Math.max(...list.map((r) => r.x + r.p.w / 2)) + 0.2;
        const f = 0.88,
          s = Math.min((W * 0.94) / (x1 - x0), (H * f - 62) / top);
        cam = { x: slim || lost ? (x0 + x1) / 2 : x0 + (W / 2 - Math.max(20, (W - 992) / 2)) / s, s, f };
        const width = Math.round(W * K),
          height = Math.round(H * K);
        if (canvas.width !== width) canvas.width = width;
        if (canvas.height !== height) canvas.height = height;
        hall.size(canvas.width, canvas.height);
      }
      function draw() {
        const L = [];
        for (const r of list) r.wire(L, 12);
        hall.draw({
          cam,
          W,
          H,
          t: still ? 3 : t,
          tall: Math.max(2.6, (H * cam.f) / cam.s - 0.5),
          belts: list.map((r) => r.belt()),
          bodies: list.map((r) => r.body()),
          lines: [{ list: L, tint: [0.12, 0.12, 0.13], w: 0.008 }],
          w: canvas.width,
          h: canvas.height,
        });
        root.classList.add('wired');
      }
      const show = paced(G.gl, draw);
      const tick = (now) => {
        if (!W) lay();
        const gone = last ? Math.max(0, now - last) : 16;
        last = now;
        if (gone < 250) {
          pace += (gone - pace) * 0.06;
          if (++count > 60 && pace > 25 && res > 0.4) {
            res *= 0.85;
            count = 0;
            lay();
          }
        }
        const dt = Math.min(0.05, gone / 1000);
        t += dt;
        for (const r of list) r.move(dt);
        show();
        if (!school) learn();
      };
      function learn() {
        try {
          school = new Worker('/assets/site/walk/worker.js', { type: 'module' });
          school.onmessage = ({ data: m }) => {
            const r = list.find((o) => o.id === m.id);
            r?.learn(m.best[0].g, m.gen, m.best[0].far);
          };
          school.onerror = (e) => console.warn('no lessons:', e.message);
          school.postMessage({
            want: list.map((r) => ({
              id: r.id,
              letter: r.letter,
              seed: (Math.random() * 1e9) | 0,
              keen: 2,
              most: 120,
            })),
          });
        } catch (e) {
          school = {};
          console.warn(e);
        }
      }
      let observer,
        frame = 0,
        stop;
      function resize() {
        if (document.hidden || frame || signal.aborted) return;
        frame = requestAnimationFrame(() => {
          frame = 0;
          if (canvas.clientWidth === W && canvas.clientHeight === H && root.classList.contains('wired'))
            return;
          lay();
          show(null, true);
        });
      }
      function cancel() {
        cancelAnimationFrame(frame);
        frame = 0;
        show.cancel();
      }
      function change() {
        stop?.();
        cancel();
        still = motion.matches;
        res = soft && !still ? 0.5 : 1;
        last = count = W = 0;
        pace = 16;
        resize();
        if (!still) {
          stop = whileVisible(tick, {
            signal,
            target: canvas,
            resume() {
              last = 0;
              school?.postMessage?.({ on: true });
            },
            pause() {
              show.cancel();
              school?.postMessage?.({ on: false });
            },
          });
        }
      }
      change();
      observer = new ResizeObserver(resize);
      observer.observe(canvas);
      motion.addEventListener('change', change, { signal });
      document.addEventListener('visibilitychange', () => (document.hidden ? cancel() : resize()), {
        signal,
      });
      signal.addEventListener(
        'abort',
        () => {
          cancel();
          observer.disconnect();
          school?.terminate?.();
        },
        { once: true },
      );
    })
    .catch((e) => {
      console.warn(e);
      none();
    });
else none();
