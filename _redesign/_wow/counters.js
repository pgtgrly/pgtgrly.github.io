/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// Counts what a page asks of a phone. It has to run before any script of the page: in Playwright, page.addInitScript({ path }).
// It needs no graphics card, because it counts work and not time. Read window.__count afterwards.
//
//   frames        pictures drawn since the start
//   last          the last whole frame: { ms, draws, triangles, dots, uploads, uploadDots, ops }
//   programs      shader programs linked so far. Read it before and after a scroll: it must not grow
//   long          standstills over 50 ms: [start, length] in ms
//   canvases()    [count, million dots] of every canvas that got a context
//
// `dots` adds up the area of the viewport (cut by the scissor) for every draw of at most two triangles, so for whole-screen
// passes. Meshes are left out, since their area is not known here. `uploads` counts canvases, pictures and videos sent to the card.
(() => {
  const S = (window.__count = { frames: 0, programs: 0, long: [], errors: [], last: null, held: [] });
  const fresh = () => ({ ms: 0, draws: 0, triangles: 0, dots: 0, uploads: 0, uploadDots: 0, ops: 0 });
  let now = fresh();
  let stamp = 0;

  addEventListener('error', (e) => S.errors.push(String(e.message).slice(0, 160)));
  try {
    new PerformanceObserver((list) => {
      for (const e of list.getEntries()) S.long.push([Math.round(e.startTime), Math.round(e.duration)]);
    }).observe({ type: 'longtask', buffered: true });
  } catch {}

  // One frame can hold several callbacks. They share a time stamp.
  const ask = window.requestAnimationFrame.bind(window);
  window.requestAnimationFrame = (fn) =>
    ask((t) => {
      if (t !== stamp) {
        if (stamp) {
          S.last = now;
          S.frames++;
        }
        stamp = t;
        now = fresh();
      }
      const from = performance.now();
      try {
        return fn(t);
      } finally {
        now.ms += performance.now() - from;
      }
    });

  const wrap = (c, name, before) => {
    const old = c[name];
    if (typeof old !== 'function') return;
    c[name] = function (...a) {
      before(a);
      return old.apply(c, a);
    };
  };
  const triangles = (mode, n) => (mode === 4 ? n / 3 : mode === 5 || mode === 6 ? Math.max(0, n - 2) : 0);

  function watch3d(c) {
    let view = [0, 0, c.drawingBufferWidth, c.drawingBufferHeight];
    let cut = null;
    let cutting = false;
    wrap(c, 'viewport', (a) => (view = a));
    wrap(c, 'scissor', (a) => (cut = a));
    wrap(c, 'enable', (a) => a[0] === c.SCISSOR_TEST && (cutting = true));
    wrap(c, 'disable', (a) => a[0] === c.SCISSOR_TEST && (cutting = false));
    const drawn = (mode, n, times = 1) => {
      const k = triangles(mode, n) * times;
      now.draws++;
      now.triangles += k;
      if (k > 0 && k <= 2)
        now.dots += cutting && cut ? Math.min(view[2] * view[3], cut[2] * cut[3]) : view[2] * view[3];
    };
    wrap(c, 'drawArrays', (a) => drawn(a[0], a[2]));
    wrap(c, 'drawElements', (a) => drawn(a[0], a[1]));
    wrap(c, 'drawArraysInstanced', (a) => drawn(a[0], a[2], a[3]));
    wrap(c, 'drawElementsInstanced', (a) => drawn(a[0], a[1], a[4]));
    wrap(c, 'linkProgram', () => S.programs++);
    const sent = (a) => {
      const from = a[a.length - 1];
      if (!from || typeof from !== 'object' || ArrayBuffer.isView(from)) return;
      now.uploads++;
      now.uploadDots += (from.videoWidth ?? from.width ?? 0) * (from.videoHeight ?? from.height ?? 0);
    };
    wrap(c, 'texImage2D', sent);
    wrap(c, 'texSubImage2D', sent);
  }
  const watch2d = (c) => {
    for (const name of ['fill', 'stroke', 'drawImage', 'fillRect', 'fillText', 'putImageData', 'clip'])
      wrap(c, name, () => now.ops++);
  };

  const seen = new WeakSet();
  const watch = (Canvas) => {
    if (!Canvas) return;
    const get = Canvas.prototype.getContext;
    Canvas.prototype.getContext = function (kind, options) {
      const c = get.call(this, kind, options);
      if (c && !seen.has(c)) {
        seen.add(c);
        S.held.push(this);
        if (/webgl/.test(kind)) watch3d(c);
        else if (kind === '2d') watch2d(c);
      }
      return c;
    };
  };
  watch(window.HTMLCanvasElement);
  watch(window.OffscreenCanvas);
  S.canvases = () => [S.held.length, S.held.reduce((n, c) => n + c.width * c.height, 0) / 1e6];
})();
