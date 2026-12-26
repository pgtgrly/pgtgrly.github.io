/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// Runs beside the page: models one visitor at a time, so nothing waits for it.
import { model } from './players.js';
onmessage = (e) => {
  const r = make(e.data);
  postMessage(r.m, r.list);
};
export function make(name) {
  const it = model(name);
  let r;
  while (!(r = it.next()).done);
  const { parts, fur, hands, spec } = r.value,
    m = { name, parts, fur: fur.map((f) => ({ n: f.n, b: f.b.slice() })), hands, buttons: spec.buttons?.at };
  return {
    m,
    list: [...m.parts, ...(hands ? [hands] : [])]
      .flatMap((p) => [p.v, p.i.buffer])
      .concat(m.fur.map((f) => f.b.buffer)),
  };
}
