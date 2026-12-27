/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
import { prepared } from './linking.js';
// The blog, the posts and the lost page: a narrow window on the same animal. The blog has its tail, a post has its year combed into the side, and the lost page has a sheep that went too far.
const body = document.body,
  root = document.documentElement,
  canvas = document.querySelector('.strip .view'),
  able = () => {
    try {
      const g = document.createElement('canvas').getContext('webgl2'),
        ok = !!g?.getExtension('EXT_color_buffer_float');
      g?.getExtension('WEBGL_lose_context')?.loseContext();
      return ok;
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
    import('./fur/gl.js'),
    import('./fur/light.js'),
    import('./fur/coat.js'),
    import('./fur/place.js'),
    import('./fur/beast.js'),
    import('./kit/strokes.js'),
  ])
    .then(async ([G, L, { Coat, Solid }, { Place, I4 }, { solid, LID, SLAB, fromHead }, { write }]) => {
      const { clamp, smooth, Sheet, Shade, cover, vec, mul, lens, box, look, frame } = G;
      G.open(canvas);
      const { gl, soft } = G;
      canvas.addEventListener('webglcontextlost', none);
      root.classList.add('deep');
      const still = matchMedia('(prefers-reduced-motion: reduce)').matches,
        small = innerWidth < 760,
        coat = new Coat({ seg: soft || small ? 3 : 4 }),
        place = new Place(),
        view = new Sheet({ deep: true }),
        half = new Sheet(),
        half2 = new Sheet(),
        shade = new Shade(1024),
        combs = new Sheet().size(4, 4),
        BLUR = L.blur(),
        GRADE = L.grade(),
        grain = L.grit(),
        dreams = L.dreamed(),
        day = L.DAY[{ index: 0, post: 1, lost: 3 }[kind]],
        skins = new Map();
      await prepared(gl);
      combs.begin([0, 0, 0, 0]);
      const VIEW = {
          index: small
            ? { e: [10.6, 4.2, 25], a: [10.6, 2.0, 7], f: 30 }
            : { e: [9.4, 3.9, 25], a: [9.8, 2.35, 7], f: 19 },
          post: { e: [16.5, 7.4, 26], a: [16.5, 7.4, 0], f: small ? 22 : 15 },
          lost: { e: [28.0, 13.2, 18], a: [28.0, small ? 13.9 : 13.2, 0], f: small ? 34 : 27 },
        }[kind],
        NEED = {
          index: [-2, 1, 4, 7, 10, 13, 16, 19, 'turf'],
          post: small ? [10, 13, 16, 19] : [4, 7, 10, 13, 16, 19, 22, 25],
          lost: small ? [19, 22, 25, 28, 31] : [16, 19, 22, 25, 28, 31, 34],
        }[kind];
      const word =
        kind === 'post' && year
          ? L.combed(write([year], { height: 1, gap: 0.26 }), {
              cx: 16.5,
              cy: 7.4,
              h: small ? 2.0 : 2.5,
              weight: small ? 0.25 : 0.29,
            })
          : null;
      let W,
        H,
        t = 3,
        last = 0,
        seen = true,
        res = soft && !still ? 0.55 : 1,
        share = soft && !still ? 0.3 : 1,
        pace = 16,
        count = 0,
        flick = 0,
        ph = 0.2,
        breath = 0,
        up = 0;
      const topAt = (x, z) => {
          let y = 14.5;
          for (let i = 0; i < 26; i++) {
            const d = solid(x, y, z);
            if (d < 0.02) break;
            y -= d * 0.9;
          }
          return y;
        },
        sheep =
          kind === 'lost'
            ? [{ x: small ? 27.4 : 30.2, z: 0.4, a: -1.0, s: 1.5 }]
            : kind === 'index'
              ? [
                  [19.6, 11, 0.4],
                  [18.2, 13.2, 2.4],
                  [21.4, 12.6, 3.3],
                  [3.8, 14.2, 1.2],
                ].map(([x, z, a]) => ({ x, z, a, s: 1, low: true }))
              : [];
      for (const s of sheep) s.y = s.low ? 0.1 : topAt(s.x, s.z) + 0.42;
      const size = () => {
          const K = Math.min(devicePixelRatio || 1, 2) * res;
          canvas.width = Math.round(W * K);
          canvas.height = Math.round(H * K);
          view.size(canvas.width, canvas.height, soft ? 0 : Math.min(G.most, 4));
          half.size(canvas.width / 4, canvas.height / 4);
          half2.size(canvas.width / 4, canvas.height / 4);
        },
        lay = () => {
          W = canvas.clientWidth;
          H = canvas.clientHeight;
          size();
        };
      function move(dt) {
        t += dt;
        ph += dt / 5.4;
        const c = ph % 1;
        breath +=
          ((c < 0.42 ? smooth(0, 0.42, c) : 1 - smooth(0.47, 0.97, c)) - breath) * (1 - Math.exp(-dt * 6));
        flick = Math.max(0, flick - dt * 0.4);
        up = Math.max(0, up - dt * 0.5);
        if (kind === 'lost')
          for (const s of sheep)
            s.a = -1.0 + 0.9 * smooth(-0.2, 0.2, Math.sin(t * 0.35)) + 0.1 * Math.sin(t * 0.9);
      }
      function draw() {
        const asp = W / H,
          wide = Math.max(1, asp < 1.2 ? (1.2 / asp) * 0.8 : 1),
          f = Math.min(60, VIEW.f * wide),
          fy = 1 / Math.tan((f * Math.PI) / 360),
          VP = mul(lens(fy, asp, 1.2, 420), look(VIEW.e, VIEW.a)),
          Z = vec.norm(vec.sub(VIEW.a, VIEW.e)),
          X = vec.norm(vec.cross(Z, [0, 1, 0])),
          Y = vec.cross(X, Z),
          sun = vec.norm(day.sun),
          mid = [VIEW.a[0], 5, 4],
          SV = mul(box(17, 14, 1, 90), look(vec.add(mid, sun, 45), mid)),
          zero = [0, 0, 0, 0];
        const U = {
          uT: t % 1000,
          uBreath: breath,
          uPurr: 0,
          uShift: 0,
          uTail: [
            0.1 * Math.sin(t * 0.8) + 0.06 * Math.sin(t * 2.1) + flick * 0.5 * Math.sin(t * 7),
            0.1 * flick,
            0,
            0,
          ],
          uEarN: [...fromHead(-0.5, 2.9, 2.05), 0],
          uEarF: [...fromHead(-0.5, 2.9, -2.05), 0],
          uPaw: zero,
          uLidN: [...LID[0].c, 0],
          uLidNA: LID[0].ax,
          uLidF: [...LID[1].c, 0],
          uLidFA: LID[1].ax,
          uVP: VP,
          uEye: VIEW.e,
          uSun: sun,
          uSunC: day.sunC,
          uSkyC: day.sky,
          uLowC: day.low,
          uFogC: day.fog,
          uFog: [day.fogD, 0, 0, 0],
          uSunVP: SV,
          uShade: shade.t,
          uShadeN: shade.n,
          uDreams: dreams,
          uGrain: grain,
          uM: I4,
          uWindow: 1,
          uTint: zero,
          uFlap: 0,
          uLamp: [34.7, 1.05, 15.3, 0],
          uLampC: [0, 0, 0],
          uDream: new Float32Array(24),
          uDreamC: new Float32Array(24),
        };
        const things = (p) => {
          p.set({ uOwn: 0 });
          const put = (m, M) => place.item.call({ p }, m, M);
          put(place.trees, I4);
          for (const s of sheep)
            put(place.sheep, frame([s.x, s.y + (s.low ? 0 : breath * 0.3), s.z], s.s, s.a));
        };
        gl.enable(gl.DEPTH_TEST);
        gl.depthFunc(gl.LEQUAL);
        gl.disable(gl.BLEND);
        shade.begin();
        place.s.use({ ...U, uVP: SV, uOwn: 1, uPuff: 0.16 });
        for (const [n, s] of skins) if (n !== 'turf') s.draw();
        things(place.s);
        view.begin([0, 0, 0, 1]);
        gl.disable(gl.DEPTH_TEST);
        place.sky.use(U, {
          uX: X,
          uY: Y,
          uZ: Z,
          uCam: [asp / fy, 1 / fy, 0, 0],
          uTop: day.top,
          uMid: day.mid,
          uHor: day.hor,
          uStars: day.stars,
          uCloud: day.cloud,
          uMoon: kind === 'lost' ? [small ? -0.12 : -0.3, 0.15, -0.95] : L.MOON,
        });
        cover();
        gl.enable(gl.DEPTH_TEST);
        place.p.use(U, { uOwn: 1, uPuff: 0, uBare: clamp(1.1 - share * 1.4) });
        for (const [n, s] of skins) if (n !== 'turf') s.draw();
        place.p.set({ uOwn: 0 });
        place.item(place.ground, I4);
        place.item(place.woods, I4);
        things(place.p);
        if (view.s) gl.enable(gl.SAMPLE_ALPHA_TO_COVERAGE);
        coat.draw(
          {
            ...U,
            uWide: 0.078,
            uUp: up * 0.8,
            uNap: 2.2 / (fy * view.h),
            uWave: [0, 0, 1, 0],
            uWind: [still ? 0 : 0.07, 1.1, 0, 0],
            uComb: combs,
            uCombAt: [-6, -2, 60, 20],
            uCut: view.s ? 0.04 : 0.5,
          },
          () => 1,
          share,
        );
        gl.disable(gl.SAMPLE_ALPHA_TO_COVERAGE);
        gl.disable(gl.DEPTH_TEST);
        view.end();
        half.begin();
        BLUR.use({ uSee: view, uStep: [1.4 / half.w, 0], uCut: 0 });
        cover();
        half2.begin();
        BLUR.use({ uSee: half, uStep: [0, 1.4 / half2.h], uCut: 0 });
        cover();
        gl.bindFramebuffer(gl.FRAMEBUFFER, null);
        gl.viewport(0, 0, canvas.width, canvas.height);
        GRADE.use({
          uSee: view,
          uGlow: half2,
          uGrain: grain,
          uRes: [W, H],
          uT: still ? 0.3 : t % 1000,
          uGain: day.gain,
          uFogged: 0,
          uFrom: [0, 0],
        });
        cover();
      }
      let nextFrame = 0;
      function wake() {
        if (!nextFrame && seen && !document.hidden) nextFrame = requestAnimationFrame(tick);
      }
      const tick = (now) => {
        nextFrame = 0;
        if (!seen || document.hidden) {
          last = 0;
          return;
        }
        wake();
        const gone = last ? Math.max(0, now - last) : 16;
        last = now;
        if (gone < 900) {
          pace += (gone - pace) * (gone > 60 ? 0.2 : 0.06);
          if (++count > (pace > 60 ? 12 : 50) && pace > 25 && (res > 0.4 || share > 0.25)) {
            res = Math.max(0.4, res * 0.85);
            share = Math.max(0.25, share * 0.75);
            count = 0;
            size();
          }
        }
        move(Math.min(0.05, gone / 1000));
        draw();
      };
      lay();
      const n = clamp((navigator.hardwareConcurrency || 2) - 1, 1, 3),
        left = ['meadow', ...(kind === 'lost' ? ['sheep'] : []), ...NEED];
      let doing = 0;
      const begin = () => {
        if (still) breath = 0.6;
        else for (let i = 0; i < 20; i++) move(0.05);
        draw();
        root.classList.add('lit');
        if (still) return;
        const strip = canvas.parentElement;
        strip.addEventListener('click', () => {
          flick = 1;
          up = 1;
        });
        new IntersectionObserver((e) => {
          const was = seen;
          seen = e.at(-1).isIntersecting;
          if (seen && !was) wake();
        }).observe(canvas);
        document.addEventListener('visibilitychange', () => {
          if (document.hidden) {
            cancelAnimationFrame(nextFrame);
            nextFrame = 0;
            last = 0;
          } else wake();
        });
        wake();
      };
      for (let i = 0; i < n; i++) {
        const w = new Worker('/assets/site/fur/grow.js', { type: 'module' }),
          next = () => {
            if (!left.length) {
              w.terminate();
              if (!doing) begin();
              return;
            }
            const k = left.shift();
            doing++;
            w.postMessage({
              k,
              density: (small ? 380 : 480) * (soft ? 0.55 : 1),
              small: true,
              word: word && typeof k === 'number' && k + SLAB > word.x && k < word.x + word.w ? word : null,
              thin: small ? 1.2 : 1,
            });
          };
        w.onmessage = ({ data }) => {
          doing--;
          if (data.meshes) place.receive(data);
          else {
            skins.set(data.k, new Solid(data.skin));
            coat.add(data.k, data.coat);
          }
          next();
        };
        w.onerror = (e) => {
          console.warn(e.message);
          w.terminate();
          left.length = 0;
          none();
        };
        next();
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
      console.warn(e);
      none();
    });
else none();
