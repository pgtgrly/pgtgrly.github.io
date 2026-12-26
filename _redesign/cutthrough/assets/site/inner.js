/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// The blog, the posts and the lost page: the title cut out of the paper, with somewhere behind it. A post shows its year.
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
      ? document.querySelector('.nav a[href="/blog/"]').textContent.trim().toUpperCase()
      : document.querySelector('.meta')?.textContent.match(/\b(19|20)\d\d\b/)?.[0] || '';
const none = () => body.style.setProperty('--band', '5rem');
if (word && able())
  Promise.all([
    import('./cut/gl.js'),
    import('./cut/paper.js'),
    import('./cut/shapes.js'),
    import('./kit/strokes.js'),
  ])
    .then(([G, { Paper }, S, { write }]) => {
      G.open(canvas, { antialias: true, stencil: true });
      canvas.addEventListener('webglcontextlost', () => {
        root.classList.remove('wired');
        none();
      });
      const paper = new Paper(),
        place = lost ? 'dunes' : index ? 'storm' : 'poppies',
        still = matchMedia('(prefers-reduced-motion: reduce)').matches,
        C = [244, 237, 225].map((v) => v / 255),
        T = write([word], { height: 1, gap: 0.47 }),
        fat = 0.335;
      let W,
        H,
        K,
        cut,
        frame,
        res = G.soft ? 0.4 : 1,
        pace = 16,
        last = 0,
        t = 9,
        seen = true,
        n = 0;
      const lean = { x: 0, y: 0, tx: 0, ty: 0 };
      const lay = () => {
        W = canvas.clientWidth;
        H = canvas.clientHeight;
        K = Math.min(devicePixelRatio || 1, 2);
        canvas.width = Math.round(W * K);
        canvas.height = Math.round(H * K);
        let s = Math.min((W * 0.88) / (T.box.w + fat), (H * 0.74) / (1 + fat));
        const sy = Math.min((H * 0.74) / (1 + fat), s * 1.3);
        s = Math.min(s, sy * 1.15);
        const cy = H * 0.55;
        cut = S.letter(T.strokes, W / 2, cy, s, sy, (fat * (s + sy)) / 2);
        frame = { mid: [W / 2, cy], size: sy * (place === 'poppies' ? 0.62 : 0.72) };
      };
      const draw = () => {
        paper.draw(
          W,
          H,
          K,
          G.soft && still ? 0.7 : res,
          t,
          [[0, H, C]],
          [{ shape: cut, world: place, rim: C.map((v) => v * 0.7), shift: [-lean.x * 6, 3 + lean.y * 5] }],
          { [place]: { ...frame, eye: [lean.x * 0.4, lean.y * 0.22] } },
        );
        root.classList.add('wired');
      };
      const tick = (now) => {
        if (!seen || document.hidden) {
          last = 0;
          return;
        }
        requestAnimationFrame(tick);
        const gone = last ? Math.max(0, now - last) : 16;
        last = now;
        if (gone < 200) {
          pace += (gone - pace) * 0.06;
          if (++n > 50) {
            if (pace > 24 && res > 0.3) {
              res *= 0.84;
              n = 0;
            } else if (pace < 13 && res < Math.min(K, 1.25)) {
              res = Math.min(res * 1.1, K, 1.25);
              n = 0;
            }
          }
        }
        const dt = Math.min(0.05, gone / 1000);
        t += dt;
        const e = 1 - Math.exp(-dt * 3.2);
        lean.x += (lean.tx + 0.16 * Math.sin(t * 0.31) - lean.x) * e;
        lean.y += (lean.ty - lean.y) * e;
        draw();
      };
      lay();
      if (still) draw();
      else {
        new IntersectionObserver((e) => {
          const was = seen;
          seen = e.at(-1).isIntersecting;
          if (seen && !was) requestAnimationFrame(tick);
        }).observe(canvas);
        document.addEventListener('visibilitychange', () => {
          if (!document.hidden && seen) requestAnimationFrame(tick);
        });
        addEventListener(
          'pointermove',
          (e) => {
            lean.tx = (e.clientX / innerWidth - 0.5) * 2;
            lean.ty = (0.5 - e.clientY / innerHeight) * 2;
          },
          { passive: true },
        );
        requestAnimationFrame(tick);
      }
      let w = innerWidth,
        hold;
      addEventListener('resize', () => {
        if (innerWidth === w) return;
        w = innerWidth;
        clearTimeout(hold);
        hold = setTimeout(() => {
          lay();
          if (still) draw();
        }, 100);
      });
    })
    .catch((e) => {
      console.warn(e);
      none();
    });
else none();
