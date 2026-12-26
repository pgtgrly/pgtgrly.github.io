/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// Melting is done here, beside the page, so that the picture never waits for it.
import { KINDS } from './kinds.js';

const kept = new Map();
onmessage = ({ data: { id, kind, spec, burnt, drop } }) => {
  if (drop) {
    kept.delete(id);
    return;
  }
  if (kind) {
    kept.set(id, new KINDS[kind](spec));
    return;
  }
  const made = kept.get(id)?.at(burnt);
  if (!made) return;
  postMessage({ id, burnt, ...made }, [made.pos.buffer, made.nor.buffer, made.idx.buffer]);
};
