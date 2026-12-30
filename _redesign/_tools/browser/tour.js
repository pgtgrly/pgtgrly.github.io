/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// Goes through one world by itself, measures it, tells the computer, and opens the next world. `worlds time` puts this
// script into the pages it serves, so the same tour runs in a window on the computer and on a phone.
{
  const GOING = 1200, // ms on the way to a stop
    STAYING = 2600, // ms at it
    LONGEST = 30000; // ms to wait for a first picture
  const name = location.pathname.split('/')[3];
  const wait = (ms) => new Promise((go) => setTimeout(go, ms));

  /* ---- count triangles as they are drawn ---- */
  let drawn = 0;
  const triangles = (mode, n) => (mode === 4 ? n / 3 : mode === 5 || mode === 6 ? Math.max(0, n - 2) : 0);
  const count = (proto) => {
    if (!proto) return;
    const over = (call, much) => {
      const was = proto[call];
      if (was)
        proto[call] = function (...a) {
          drawn += much(...a);
          return was.apply(this, a);
        };
    };
    over('drawArrays', (mode, _, n) => triangles(mode, n));
    over('drawElements', (mode, n) => triangles(mode, n));
    over('drawRangeElements', (mode, _a, _b, n) => triangles(mode, n));
    over('drawArraysInstanced', (mode, _, n, many) => triangles(mode, n) * many);
    over('drawElementsInstanced', (mode, n, _t, _o, many) => triangles(mode, n) * many);
  };
  count(globalThis.WebGLRenderingContext?.prototype);
  count(globalThis.WebGL2RenderingContext?.prototype);

  /* ---- the clock ---- */
  // Watches every frame for a while: how many a second, the longest one, and the most triangles in one.
  const watch = (ms, each = () => {}) =>
    new Promise((done) => {
      const long = [];
      let from = 0,
        last = 0,
        most = 0;
      const tick = (t) => {
        if (last) {
          long.push(t - last);
          most = Math.max(most, drawn);
        } else from = t;
        drawn = 0;
        last = t;
        each((t - from) / ms);
        if (t - from < ms) requestAnimationFrame(tick);
        else
          done({
            time: t - from,
            frames: long.length,
            worst: Math.max(...long),
            triangles: Math.round(most),
          });
      };
      requestAnimationFrame(tick);
    });

  // Every world puts "lit" on the page when its picture is there. One that doesn't is timed to its first words.
  async function firstPicture() {
    const lit = () => /\b(lit|ready|flat|still)\b/.test(document.documentElement.className);
    while (!lit() && performance.now() < LONGEST) await new Promise(requestAnimationFrame);
    if (lit()) return performance.now();
    return performance.getEntriesByName('first-contentful-paint')[0]?.startTime ?? LONGEST;
  }

  /* ---- the way through ---- */
  const parts = () => {
    const named = [...document.querySelectorAll('.stop')];
    return named.length > 2
      ? named
      : [...document.querySelectorAll('main > *, main > div > section')].filter((e) => e.offsetHeight > 80);
  };
  const placeOf = (e) => {
    const r = e.getBoundingClientRect(),
      end = document.documentElement.scrollHeight - innerHeight;
    return Math.max(0, Math.min(end, scrollY + r.top + Math.max(0, r.height - innerHeight) / 2));
  };
  const soft = (x) => x * x * (3 - 2 * x);

  async function stop(part) {
    const from = scrollY;
    const going = await watch(GOING, (x) =>
      scrollTo({ top: from + (placeOf(part) - from) * soft(Math.min(1, x)), behavior: 'instant' }),
    );
    const staying = await watch(STAYING),
      fps = (staying.frames * 1000) / staying.time;
    return {
      fps: fps < 10 ? +fps.toFixed(1) : Math.round(fps),
      worst: Math.round(Math.max(going.worst, staying.worst)),
      triangles: Math.max(going.triangles, staying.triangles),
    };
  }

  function card() {
    const gl = document.createElement('canvas').getContext('webgl2'),
      info = gl?.getExtension('WEBGL_debug_renderer_info'),
      says = gl ? String(gl.getParameter(info ? info.UNMASKED_RENDERER_WEBGL : gl.RENDERER)) : 'none';
    gl?.getExtension('WEBGL_lose_context')?.loseContext();
    return says.slice(0, 100);
  }

  const send = async (what) =>
    (await fetch('/_tour/done', { method: 'POST', body: JSON.stringify({ name, ...what }) })).json();
  const go = ({ next }) => location.replace(next ? `/remix/worlds/${next}/?tour=1` : '/_tour/end');

  async function tour() {
    const stops = [];
    const first = Math.round(await firstPicture());
    try {
      await window.loading?.opened;
      await wait(1500); // what still loads in the background is part of the first stop's worst frame otherwise
      for (const part of parts()) {
        stops.push(await stop(part));
        await fetch('/_tour/alive');
      }
    } finally {
      go(
        await send({
          first,
          stops,
          level: document.documentElement.dataset.level,
          screen: [innerWidth, innerHeight, devicePixelRatio],
          card: card(),
        }),
      );
    }
  }
  addEventListener('load', tour);
}
