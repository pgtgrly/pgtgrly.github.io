/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// Runs beside the page: models one visitor at a time, so nothing waits for it.
import { model } from './players.js';
onmessage = (e) => {
  const r = make(e.data.name, e.data.compact);
  postMessage(r.m, r.list);
};
export function make(name, compact = false) {
  const it = model(name, compact);
  let r;
  while (!(r = it.next()).done);
  const { parts, fur, hands, spec } = r.value,
    m = {
      name,
      parts,
      fur: fur.map((f) => ({ n: f.n, b: f.b.byteLength === f.b.buffer.byteLength ? f.b : f.b.slice() })),
      hands,
      buttons: spec.buttons?.at,
    };
  return {
    m,
    list: [...m.parts, ...(hands ? [hands] : [])]
      .flatMap((p) => [p.v, p.i.buffer])
      .concat(m.fur.map((f) => f.b.buffer)),
  };
}
