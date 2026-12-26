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
export async function visitors(names, each, pause) {
  let store = null;
  try {
    store = await caches.open(STORE);
  } catch {
    /* no memory here, then */
  }
  const url = (n) => `/exhibit-visitor/${n}-${hash(CAST[n].toString() + RECIPE + thin)}`,
    todo = [];
  const dress = (m) => {
    const spec = CAST[m.name]();
    if (spec.buttons) spec.buttons.at = m.buttons;
    each(new Player({ ...m, spec }));
  };
  await Promise.all(
    names.map(async (n) => {
      try {
        const r = await store?.match(url(n));
        if (r) return dress(unpack(await r.arrayBuffer()));
      } catch {
        /* made again below */
      }
      todo.push(n);
    }),
  );
  todo.sort((a, b) => names.indexOf(a) - names.indexOf(b));
  if (!todo.length) return;
  const keep = (m) => {
    try {
      store?.put(url(m.name), new Response(pack(m))).catch(() => {});
    } catch {
      /* fine */
    }
  };
  try {
    for (const k of await store.keys())
      if (!names.some((n) => k.url.endsWith(url(n))) && names.some((n) => k.url.includes(`/${n}-`)))
        store.delete(k);
  } catch {
    /* fine */
  }
  const left = [...todo],
    team = Math.min(4, left.length, Math.max(1, (navigator.hardwareConcurrency || 2) - 1));
  await Promise.all(
    Array.from(
      { length: team },
      () =>
        new Promise((done) => {
          let w, name;
          const next = () => {
              name = left.shift();
              if (!name) {
                w?.terminate();
                return done();
              }
              w.postMessage(name);
            },
            self_ = async () => {
              for (; name; name = left.shift()) {
                let r;
                const it = model(name);
                while (!(r = it.next()).done) await pause();
                each(new Player(r.value));
              }
              done();
            };
          try {
            w = new Worker(new URL('./maker.js', import.meta.url), { type: 'module' });
            w.onmessage = (e) => {
              const m = e.data;
              keep(m);
              dress(m);
              next();
            };
            w.onerror = () => {
              w.terminate();
              self_();
            };
            next();
          } catch {
            name = left.shift();
            self_();
          }
        }),
    ),
  );
}
