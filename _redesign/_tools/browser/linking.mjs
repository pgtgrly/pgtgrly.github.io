/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// Exercise driver behaviour without waiting for a real graphics card.
// Run with node _redesign/_tools/browser/linking.mjs.
import { strict as assert } from 'node:assert';
import { paced, sampleLimit } from '../../_base/assets/site/surface.js';
import { compileScene, linked, prepared } from '../../_base/assets/site/linking.js';

let frame = 0;
const previous = { performance, requestAnimationFrame: globalThis.requestAnimationFrame };
try {
  globalThis.performance = { now: () => frame * 1000 };
  globalThis.requestAnimationFrame = (callback) => queueMicrotask(() => callback(++frame * 1000));
  // The next tick skips a busy GPU without blocking input. A final still
  // must replace the moving frame, even with no more ticks to follow it.
  const draws = [],
    fences = new Set();
  let busy = false;
  const gpu = {
    SYNC_GPU_COMMANDS_COMPLETE: 1,
    TIMEOUT_EXPIRED: 2,
    ALREADY_SIGNALED: 3,
    fenceSync(condition, flags) {
      assert.equal(condition, 1);
      assert.equal(flags, 0);
      assert.equal(fences.size, 0);
      const fence = {};
      fences.add(fence);
      return fence;
    },
    clientWaitSync(fence, flags, timeout) {
      assert(fences.has(fence));
      assert.equal(flags, 0);
      assert.equal(timeout, 0);
      return busy ? this.TIMEOUT_EXPIRED : this.ALREADY_SIGNALED;
    },
    deleteSync(fence) {
      assert(fences.delete(fence));
    },
  };
  const paint = paced(gpu, (value) => draws.push(value));
  paint(1);
  busy = true;
  paint(2);
  paint(3);
  assert.deepEqual(draws, [1]);
  busy = false;
  paint(4);
  busy = true;
  paint(5, true);
  assert.equal(fences.size, 0);
  paint(6);
  frame++;
  paint(7);
  paint.cancel();
  paint.cancel();
  assert.deepEqual(draws, [1, 4, 5, 6, 7]);
  assert.equal(fences.size, 0);
  frame = 0;
  console.log('Verified nonblocking frame pacing, stills, stalled fences and cleanup.');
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
  const page = new EventTarget();
  globalThis.document = page;
  try {
    const scene = {},
      camera = {},
      lights = {};
    let start = frame;
    const program = { program: {}, isReady: () => frame >= start + 3 };
    const renderer = {
      getContext: () => gl,
      compile(s, c, l) {
        assert.equal(s, scene);
        assert.equal(c, camera);
        assert.equal(l, lights);
        return new Set([{}, {}, { gone: true }]);
      },
      properties: { get: (material) => ({ currentProgram: material.gone ? undefined : program }) },
    };
    const compile = () => compileScene(renderer, scene, camera, lights);
    // Two passes can use the same program. They share one frame request.
    const [a, b] = await Promise.all([compile(), compile()]);
    assert.equal(a, scene);
    assert.equal(a, b);
    assert.equal(frame - start, 3);

    page.hidden = true;
    start = frame;
    const pending = compile();
    await Promise.resolve();
    assert.equal(frame, start);
    frame += 90;
    start = frame;
    page.hidden = false;
    page.dispatchEvent(new Event('visibilitychange'));
    await pending;
    assert.equal(frame - start, 3);

    start = frame;
    const disposed = compile();
    program.program = null;
    await disposed;
    assert.equal(frame - start, 1);
  } finally {
    delete globalThis.document;
  }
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
// A request for two samples can allocate four. Both attachments must
// support the chosen count, or the scene draws straight to its texture.
const counts = (a, b) =>
  sampleLimit(
    {
      getInternalformatParameter: (_, format) => new Int32Array(format === 'colour' ? a : b),
    },
    'colour',
    'depth',
  );
assert.equal(counts([4], [4])(2), 0);
assert.equal(counts([2, 4], [4, 2])(3), 2);
assert.equal(counts([2, 4], [4])(2), 0);
assert.equal(counts([], [2])(2), 0);
assert.equal(counts([2, 4], [4, 2])(4), 4);
assert.equal(counts([1], [1])(1), 0);
console.log('Verified exact colour and depth sample counts.');
