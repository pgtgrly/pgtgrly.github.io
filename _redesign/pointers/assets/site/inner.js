/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// The blog, the posts and the lost page: a narrow window on the same flats. Text cursors wade over the blog, arrows stand as a post's year, and on the lost page they wait by the sign.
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
const kind = body.classList.contains('lost') ? 'lost' : body.classList.contains('index') ? 'index' : 'post',
  year = document.querySelector('.meta')?.textContent.match(/\b(19|20)\d\d\b/)?.[0] || '';
const none = () => {
  root.classList.remove('deep');
  body.style.setProperty('--band', '4.5rem');
};
if (able())
  Promise.all([
    import('./wild/gl.js'),
    import('./wild/shore.js'),
    import('./wild/beasts.js'),
    import('./wild/flock.js'),
    import('./wild/day.js'),
    import('./kit/strokes.js'),
  ])
    .then(([G, { Shore }, { Beasts, KIND }, { Flock, seats }, { DAY, grade }, { write }]) => {
      const { clamp, mix, smooth, rng, Sheet, cover } = G;
      G.open(canvas);
      const { gl, soft } = G;
      canvas.addEventListener('webglcontextlost', none);
      root.classList.add('deep');
      const still = matchMedia('(prefers-reduced-motion: reduce)').matches,
        R = rng(5),
        shore = new Shore(),
        B = new Beasts(1500),
        see = new Sheet('four'),
        GRADE = grade(),
        L = DAY[{ post: 0, index: 4, lost: 3 }[kind]],
        MANY = kind === 'index' ? 0 : 760,
        flock = new Flock(MANY + (kind === 'index' ? 0 : 120), R),
        rings = new Float32Array(40);
      let W,
        H,
        cam = {},
        t = 2,
        last = 0,
        seen = true,
        slim,
        res = soft && !still ? 0.55 : 1,
        pace = 16,
        count = 0,
        at = 0;
      const ring = (x, z, a) => {
          const i = (at++ % 10) * 4;
          rings.set([x, z, 0, a], i);
        },
        waders =
          kind === 'index'
            ? Array.from({ length: 26 }, (_, i) => ({
                z: 9 + 46 * (i / 26) ** 1.4,
                side: (i * 0.618 + 0.13) % 1,
                h: 2.5 + R() * 0.6,
                ph: R(),
                clock: 1 + R() * 7,
                step: 0,
                dir: 1,
                bend: 0,
              }))
            : [];
      const size = () => {
        const K = Math.min(devicePixelRatio || 1, 2) * res;
        canvas.width = Math.round(W * K);
        canvas.height = Math.round(H * K);
        see.size(canvas.width, canvas.height);
        B.size(canvas.width, canvas.height, soft ? 0.6 : 0.5);
      };
      function lay() {
        W = canvas.clientWidth;
        H = canvas.clientHeight;
        slim = W < 760;
        cam =
          kind === 'index'
            ? { x: 0, h: 2.1, f: slim ? 620 : 860, y: H * 0.42, z: 11, b: 2.4 }
            : kind === 'post'
              ? { x: 0, h: 10, f: 1700, y: H * 0.3, z: 90, b: 0.3 }
              : { x: 0, h: 3.4, f: slim ? 640 : 980, y: H * 0.44, z: 13, b: 1.4 };
        const edge = Math.max(20, (W - 992) / 2),
          stand = (i, px, py, s) => {
            const z = (cam.h * cam.f) / Math.max(5, py - cam.y);
            flock.home(i, ((px - W / 2) * z) / cam.f, z, (s * z) / cam.f, i % 3);
            flock.settle(i);
          };
        let n = 0;
        if (kind === 'post' && year) {
          const T = write([year], { height: 1, gap: 0.26 }),
            tall = Math.min(H * 0.5, (W * 0.82) / T.box.w),
            y0 = H * 0.4 + tall / 2,
            x0 = slim ? W / 2 : edge + (T.box.w * tall) / 2,
            bird = clamp(tall / 14, 9, 16),
            seg = [];
          for (const S of T.strokes)
            for (let i = 1; i < S.length; i++)
              seg.push([
                x0 + S[i - 1][0] * tall,
                y0 - S[i - 1][1] * tall,
                x0 + S[i][0] * tall,
                y0 - S[i][1] * tall,
              ]);
          const out = seats(seg, tall * 0.085, bird * 0.47, 700);
          for (const [x, y] of out) stand(n++, x, y + bird * 0.5, bird * (0.94 + 0.12 * R()));
          for (let i = 0; i < 26; i++) {
            const x = slim ? R() * W : edge + T.box.w * tall + 60 + R() * (W - edge - T.box.w * tall - 60);
            stand(n++, x, H * (slim ? 0.9 + 0.1 * R() : 0.44 + 0.54 * R()), bird);
          }
        }
        if (kind === 'lost') {
          const r = rng(8);
          for (let i = 0; i < (slim ? 12 : 26); i++) {
            const z = 9.5 + 20 * r() ** 1.5,
              x = (slim ? 0 : 2.2) + (((r() * 2 - 1) * z * W) / 2 / cam.f) * (slim ? 0.9 : 0.8);
            if (Math.abs(x - (slim ? 0 : 3.75)) < 2.4 && z > 14) continue;
            flock.home(n, x, z, 0.74 + 0.1 * r(), 0);
            flock.settle(n++);
          }
        }
        for (let i = n; i < MANY; i++) {
          flock.home(i, -900, 60, 0.6);
          flock.settle(i);
        }
        for (let i = MANY; i < flock.n; i++) {
          flock.home(i, 0, 60, 0.7);
          if (flock.mode[i] !== 1) flock.air(i);
        }
        for (const o of waders) {
          const w = ((W / 2) * o.z) / cam.f;
          o.lo = -w;
          o.hi = w;
          o.x = mix(o.lo, o.hi, o.side);
        }
        size();
      }
      const upright = (x, y, z, s, k, a, ...r) => {
        const c = Math.cos(a),
          q = Math.sin(a);
        B.put(x, y, z, s, -q, c, 0, 0, c, q, 0, k, ...r);
      };
      function move(dt) {
        t += dt;
        for (let i = 0; i < 10; i++) if ((rings[i * 4 + 2] += dt) > 5) rings[i * 4 + 3] = 0;
        if (MANY)
          flock.step(dt, {
            x: 0,
            wide: (W * 0.36 * 95) / cam.f,
            far: 95,
            high: cam.h + (cam.y * 0.4 * 95) / cam.f,
            rise: (cam.y * 0.16 * 95) / cam.f,
            size: clamp((12 * 95) / cam.f, 0.4, 1.4),
            near: kind === 'post' ? 26 : 8,
          });
        for (const o of waders) {
          o.clock -= dt;
          if (o.clock <= 0) {
            o.dir = o.x > mix(o.lo, o.hi, 0.92) ? -1 : o.x < mix(o.lo, o.hi, 0.08) ? 1 : R() < 0.5 ? -1 : 1;
            o.step = 1;
            o.clock = 3 + R() * 8;
          }
          if (o.step > 0) {
            const w = o.step;
            o.step = Math.max(0, o.step - dt / 0.9);
            o.x += o.dir * dt * 0.7 * Math.sin(Math.PI * o.step);
            o.bend = Math.sin(Math.PI * o.step) * 0.2 * o.dir;
            if (w > 0.5 && o.step <= 0.5 && o.z < 30) ring(o.x, o.z, 0.5);
          }
        }
      }
      function draw() {
        B.clear();
        if (MANY) flock.show(B, -400, 400);
        if (kind === 'lost') {
          const x = slim ? 0 : 3;
          upright(x * 1.25, 1.15, 18, 4.3, KIND.no, 0.05 * Math.sin(t * 0.5) - 0.1);
          B.put(x - 3.6, 0.05, 14.6, 1.3, 0, 0.1, 0.995, 0, 1, 0, 0, KIND.wait, (t * 0.75) % 1, 0);
        }
        for (const o of waders) {
          const c = (t / 2.6 + o.ph * 7.3) % 1,
            on = still ? 1 : smooth(0, 0.07, c) * smooth(0.62, 0.55, c);
          if (on > 0.01) upright(o.x, -0.03, o.z, o.h, KIND.beam, 0, on, o.bend);
        }
        const u = {
          uCam: [cam.x, cam.h, cam.f, cam.y],
          uRes: [W, H],
          uT: t,
          uK: canvas.width / W,
          uGnd: kind === 'post' ? [0.9, 0.035, 0.8, 0.0007] : kind === 'lost' ? [0.3, 0.06, 1, 0.005] : L.gnd,
          uSpot: [0, 58, 60, 50],
          uFog: L.fog,
          uTop: L.top,
          uMid: L.mid,
          uHor: L.hor,
          uSun: L.sun,
          uSand: L.sand,
          uSky: L.sky,
          uOrb: L.orb,
          uCalm: L.calm,
          uRip: 1,
          uSunDir: [...L.dir, 0],
          uFocus: [cam.z, cam.b],
          uNoise: shore.noise,
          uGlyph: shore.noise,
          uRing: rings,
          uPool: [0, 0, 0, 0],
        };
        B.before(u);
        see.begin();
        shore.draw({ ...u, uMir: B.mirror, uSha: B.shade });
        B.draw(u);
        gl.bindFramebuffer(gl.FRAMEBUFFER, null);
        gl.viewport(0, 0, canvas.width, canvas.height);
        GRADE.use({ uSee: see, uRes: [W, H], uT: still ? 0.3 : t });
        cover();
        root.classList.add('lit');
      }
      const tick = (now) => {
        if (!seen || document.hidden) {
          last = 0;
          return;
        }
        requestAnimationFrame(tick);
        const gone = last ? Math.max(0, now - last) : 16;
        last = now;
        if (gone < 250) {
          pace += (gone - pace) * 0.06;
          if (++count > 60 && pace > 25 && res > 0.4) {
            res *= 0.85;
            count = 0;
            size();
          }
        }
        move(Math.min(0.05, gone / 1000));
        draw();
      };
      const scare = (sx, sy, r) => {
        const z = (cam.h * cam.f) / Math.max(5, sy - cam.y),
          g = [((sx - W / 2) * z) / cam.f, z];
        for (let i = 0; i < MANY; i++) {
          if (flock.mode[i]) continue;
          const d = Math.hypot(
            W / 2 + (flock.x[i] * cam.f) / flock.z[i] - sx,
            cam.y + (cam.h * cam.f) / flock.z[i] - sy,
          );
          if (d < r * (0.8 + 0.4 * R())) flock.up(i, g, 1, d / 900 + R() * 0.05);
        }
        return g;
      };
      lay();
      for (let i = 0; i < 40; i++) move(0.05);
      draw();
      if (still) flock.t = 3;
      else {
        const strip = canvas.parentElement;
        let sum = 0,
          px = 0,
          py = 0;
        strip.addEventListener('pointerdown', (e) => {
          const b = canvas.getBoundingClientRect(),
            g = scare(e.clientX - b.left, e.clientY - b.top, 2400);
          if (e.clientY - b.top > cam.y + 6) ring(g[0], g[1], 1);
        });
        strip.addEventListener(
          'pointermove',
          (e) => {
            if (e.pointerType !== 'mouse') return;
            const b = canvas.getBoundingClientRect();
            sum = sum * 0.8 + Math.hypot(e.clientX - px, e.clientY - py);
            px = e.clientX;
            py = e.clientY;
            if (sum > 160) {
              scare(px - b.left, py - b.top, 90);
              sum = 0;
            }
          },
          { passive: true },
        );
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
      let wide = innerWidth,
        hold;
      addEventListener('resize', () => {
        if (innerWidth === wide) return;
        wide = innerWidth;
        clearTimeout(hold);
        hold = setTimeout(() => {
          lay();
          draw();
        }, 160);
      });
    })
    .catch((e) => {
      none();
      reportError(e); // the site's telemetry listens for it
    });
else none();
