/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// Asks the makers for visitors, and remembers them for the next visit.
import { CAST, RECIPE } from './cast.js';
import { model, thin, Player } from './players.js';
const hash = (s) => {
    let a = 5381,
      b = 52711;
    for (let i = 0; i < s.length; i++) {
      const c = s.charCodeAt(i);
      a = Math.imul(a, 33) ^ c;
      b = Math.imul(b, 31) ^ c;
    }
    return (a >>> 0).toString(36) + (b >>> 0).toString(36);
  },
  STORE = 'exhibit-visitors';
const pack = (m) => {
  const list = [],
    keep = (b) => {
      list.push(new Uint8Array(b.buffer || b, b.byteOffset || 0, b.byteLength));
      return list.length - 1;
    },
    head = JSON.stringify({
      name: m.name,
      buttons: m.buttons,
      parts: m.parts.map((p) => ({ v: keep(p.v), i: keep(p.i), n: p.n, cuts: p.cuts })),
      fur: m.fur.map((f) => ({ b: keep(f.b), n: f.n })),
      hands: m.hands && {
        v: keep(m.hands.v),
        i: keep(m.hands.i),
        n: m.hands.n,
        cuts: m.hands.cuts,
        joints: m.hands.joints,
        size: m.hands.size,
      },
      sizes: list.map((b) => b.byteLength),
    });
  const h = new TextEncoder().encode(head);
  return new Blob([
    new Uint32Array([h.length]),
    h,
    new Uint8Array((4 - (h.length % 4)) % 4),
    ...list.flatMap((b) => [b, new Uint8Array((4 - (b.byteLength % 4)) % 4)]),
  ]);
};
const unpack = (a) => {
  const n = new Uint32Array(a, 0, 1)[0],
    h = JSON.parse(new TextDecoder().decode(new Uint8Array(a, 4, n)));
  let o = 4 + n + ((4 - (n % 4)) % 4);
  const b = h.sizes.map((s) => {
      const r = a.slice(o, o + s);
      o += s + ((4 - (s % 4)) % 4);
      return r;
    }),
    u = (p) => ({ ...p, v: b[p.v], i: new Uint32Array(b[p.i]) });
  return {
    ...h,
    parts: h.parts.map(u),
    fur: h.fur.map((f) => ({ n: f.n, b: new Uint8Array(b[f.b]) })),
    hands: h.hands && u(h.hands),
  };
};
export async function visitors(names, each, pause, { compact, signal }) {
  let store = null;
  try {
    store = await caches.open(STORE);
  } catch {
    /* no memory here, then */
  }
  // Reuse the generated visitors, keeping at most two cuts for each
  // name: full-detail and the one sculpted for small machines.
  const recipe = hash(RECIPE + thin + model);
  const keys = new Map(names.map((n) => [n, `/exhibit-visitor/${n}-${recipe}-${hash(CAST[n].toString())}`]));
  const url = (n) => keys.get(n) + (compact ? '-s' : '');
  const todo = [];
  const dress = (m) => {
    const spec = CAST[m.name]();
    if (spec.buttons) spec.buttons.at = m.buttons;
    each(new Player({ ...m, spec }, compact));
  };
  const stillHere = async () => {
    if (document.hidden && !signal.aborted) await pause();
    return !signal.aborted;
  };
  // Decode one entry at a time. A full cast in cache can exceed 40 MB.
  for (const n of names) {
    if (signal.aborted) return;
    try {
      const r = await store?.match(url(n));
      if (r) {
        const data = await r.arrayBuffer();
        if (!(await stillHere())) return;
        dress(unpack(data));
        continue;
      }
    } catch {
      // A partial or expired one is made again below.
    }
    todo.push(n);
  }
  if (!todo.length) return;
  const keep = (m) => {
    try {
      store?.put(url(m.name), new Response(pack(m))).catch(() => {});
    } catch {
      /* fine */
    }
  };
  try {
    for (const k of await store.keys()) {
      const path = new URL(k.url).pathname;
      if (
        names.some(
          (n) =>
            path.startsWith(`/exhibit-visitor/${n}-`) && path !== keys.get(n) && path !== keys.get(n) + '-s',
        )
      )
        store.delete(k);
    }
  } catch {
    // Caches are optional.
  }

  const team = Math.min(compact ? 2 : 4, todo.length, Math.max(1, (navigator.hardwareConcurrency || 2) - 1));
  async function work() {
    let w;
    try {
      w = new Worker(new URL('./maker.js', import.meta.url), { type: 'module' });
    } catch {
      // The same sequence of jobs is available beside the drawing loop.
    }
    let settle;
    function stop() {
      w?.terminate();
      w = null;
      settle?.(null);
    }
    if (w) {
      w.onmessage = (e) => settle(e.data);
      w.onerror = (e) => {
        e.preventDefault();
        stop();
      };
      signal.addEventListener('abort', stop, { once: true });
    }
    try {
      while (todo.length && (await stillHere())) {
        const name = todo.shift();
        if (!name) return;
        if (w) {
          const visitor = await new Promise((done) => {
            settle = done;
            w.postMessage({ name, compact });
          });
          settle = null;
          if (!(await stillHere())) return;
          if (visitor) {
            keep(visitor);
            dress(visitor);
            continue;
          }
        }
        // If the worker could not start, yield between parts. No packing,
        // unpacking or cache writes on the drawing thread.
        const it = model(name, compact);
        let r;
        while (!(r = it.next()).done) {
          await pause();
          if (signal.aborted) return;
        }
        each(new Player(r.value, compact));
      }
    } finally {
      signal.removeEventListener('abort', stop);
      stop();
    }
  }
  await Promise.all(Array.from({ length: team }, work));
}
