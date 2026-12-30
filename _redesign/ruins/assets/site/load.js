/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// Fetches a load of ready-made stones. It's a file of its own so that threshold.js can ask for the first one at once, long before
// the code that knows what to do with it has arrived. The answer is null when there is none, or this browser can't unpack it.
const loads = {};
export const load = (name) =>
  (loads[name] ??= (async () => {
    if (!globalThis.DecompressionStream) return null;
    const answer = await fetch(new URL(`./baked/${name}.bin`, import.meta.url));
    if (!answer.ok) return null;
    return new Response(answer.body.pipeThrough(new DecompressionStream('gzip'))).arrayBuffer();
  })().catch(() => null));
