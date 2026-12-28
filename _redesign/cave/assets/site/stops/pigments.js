/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// Only one batch of four canvases need exist at once. Keep the dry pigment
// for a few labels, and upload just the one needed on the wall.
import { loops } from '../marks.js';
import { spelling } from '../words.js';
import { mural } from './block.js';
export function pigments(size) {
  let worker,
    painting,
    timer,
    closed = false;
  let possible = typeof OffscreenCanvas !== 'undefined' && typeof Worker !== 'undefined';
  const pending = [],
    dry = new Map();
  let bytes = 0;

  function finish({ data }) {
    if (closed) return;
    const { key, resolve } = painting;
    painting = null;
    while (dry.size && (dry.size >= 5 || bytes + data.pixels.byteLength > 6000000)) {
      const first = dry.keys().next().value;
      bytes -= dry.get(first).pixels.byteLength;
      dry.delete(first);
    }
    bytes += data.pixels.byteLength;
    dry.set(key, data);
    resolve(data);
    next();
    if (!painting && !pending.length) {
      worker?.terminate();
      worker = null;
    }
  }
  function onPage() {
    possible = false;
    worker?.terminate();
    worker = null;
    timer = setTimeout(() => {
      if (!closed) finish({ data: mural(painting.plate) });
    }, 0);
  }
  function next() {
    if (closed || painting || !pending.length || document.hidden) return;
    clearTimeout(timer);
    painting = pending.shift();
    const { app, after } = painting;
    const words = spelling(app);
    painting.plate = { ...size, words, after, motion: app.motion, paths: words.after ? null : loops(app, 2) };
    if (!possible) return onPage();
    try {
      if (!worker) {
        worker = new Worker('/assets/site/stops/grind.js', { type: 'module' });
        worker.onmessage = finish;
        worker.onerror = (event) => {
          event.preventDefault();
          onPage();
        };
      }
      worker.postMessage(painting.plate);
    } catch {
      onPage();
    }
  }
  function get(app, after = false, background = false) {
    const key = after ? 'after:' + app.slug : app;
    if (dry.has(key)) {
      const art = dry.get(key);
      dry.delete(key);
      dry.set(key, art);
      return Promise.resolve(art);
    }
    if (painting?.key === key) return painting.done;
    const i = pending.findIndex((p) => p.key === key);
    if (i >= 0) {
      const job = pending[i];
      if (!background) pending.unshift(...pending.splice(i, 1));
      return job.done;
    }
    const job = { app, key, after };
    job.done = new Promise((resolve) => {
      job.resolve = resolve;
    });
    if (background) pending.push(job);
    else pending.unshift(job);
    next();
    return job.done;
  }
  function warm(current, list) {
    if (!possible || !current || closed) return;
    for (const app of list.slice(0, 4)) if (app !== current) get(app, false, true);
    if (current.spell?.length) get(current, true, true);
  }
  function dispose() {
    closed = true;
    clearTimeout(timer);
    document.removeEventListener('visibilitychange', next);
    worker?.terminate();
    for (const job of pending) job.resolve(null);
    painting?.resolve(null);
    painting = null;
    pending.length = 0;
    dry.clear();
  }
  document.addEventListener('visibilitychange', next);
  return { get, warm, dispose };
}
