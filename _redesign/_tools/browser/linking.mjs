/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// Exercise driver behaviour without waiting for a real graphics card.
// Run with node _redesign/_tools/browser/linking.mjs.
import { strict as assert } from 'node:assert';
import { linked, prepared } from '../../_base/assets/site/linking.js';

let frame = 0;
const previous = { performance, requestAnimationFrame: globalThis.requestAnimationFrame };
try {
  globalThis.performance = { now: () => frame * 1000 };
  globalThis.requestAnimationFrame = (callback) => queueMicrotask(() => callback(++frame * 1000));
  const seen = [];
  const gl = {
    flushes: 0,
    flush() {
      this.flushes++;
    },
    getExtension: () => ({ COMPLETION_STATUS_KHR: 7 }),
    getProgramParameter: (program, key) => key === 7 && frame >= program.end,
    isContextLost: () => false,
  };
  const one = { end: 3 },
    two = { end: 5 };
  linked(gl, one, () => seen.push('one'));
  linked(gl, two, () => seen.push('two'));
  await prepared(gl, [one]);
  assert.deepEqual(seen, ['one', 'two']);
  assert.equal(frame, 5);
  await prepared(gl);
  assert.equal(gl.flushes, 1);
  const stuck = { end: Infinity };
  linked(gl, stuck, () => {
    throw new Error('Compile error');
  });
  await assert.rejects(prepared(gl), /Compile error/);
  assert.ok(frame > 5 && frame < 30);
  gl.isContextLost = () => true;
  await assert.rejects(prepared(gl, [stuck]), /Lost WebGL context/);
  gl.isContextLost = () => false;
  gl.getExtension = () => null;
  const before = frame;
  linked(gl, stuck, () => seen.push('checked'));
  await prepared(gl);
  assert.equal(frame, before);
  assert.equal(seen.at(-1), 'checked');
  console.log('Link checks passed for normal, stalled, lost and synchronous contexts.');
} finally {
  Object.assign(globalThis, previous);
}
