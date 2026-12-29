/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// Run with node _redesign/_tools/browser/paintbox.mjs. Track the backing
// dimensions even when nothing else still holds the canvas.
import { strict as assert } from 'node:assert';
import { paperPair, backedBy } from '../../_base/assets/site/paintbox.js';

const tiles = [];
const active = new Set();
function paint(index) {
  for (const t of active) {
    if (t.width === 0 && t.height === 0) active.delete(t);
  }
  assert.ok(active.size < 2, 'make room before painting a third sheet');
  if (index === -1) throw Error('out of space');
  const tile = { index, width: 640, height: 360 };
  tiles.push(tile);
  active.add(tile);
  return tile;
}

const page = paperPair(paint);
const a = page(1);
const b = page(2);
assert.equal(page(1), a);
assert.equal(page(1), a);
assert.equal(page(2), b);
assert.equal(tiles.length, 2);
const c = page(3);
assert.equal(a.width, 0);
assert.equal(a.height, 0);
assert.equal(b.width, 640);
assert.equal(c.width, 640);

// A failed allocation must not return a discarded sheet on the way back.
assert.throws(() => page(-1), /out of space/);
assert.equal(page(3), c);
assert.equal(page(2).width, 640);
for (let i = 0; i < 25000; i++) {
  const j = ((i * 137) % 53) % 4;
  const tile = page(j);
  assert.equal(tile.index, j);
  assert.equal(tile.width, 640);
  assert.equal(tile.height, 360);
  if (i % 179 === 0) page.release();
}
page.release();
page.release();
assert.ok(tiles.every((t) => !t.width && !t.height));

const draw = backedBy((v) => v + 1, paint(4), paint(5));
assert.equal(draw(4), 5);
draw.release();
assert.ok(tiles.every((t) => !t.width && !t.height));
console.log('Canvas sheets released after turns, reversals, failed paints and resets.');
