/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// One shape drawn many times, each with its own numbers. `layout` names the numbers, `list` holds a row of them for each copy.
import * as T from '../kit/three.min.js';

export function instanced(shape, layout, list) {
  const g = new T.InstancedBufferGeometry();
  g.index = shape.index;
  for (const [name, a] of Object.entries(shape.attributes)) g.setAttribute(name, a);
  let first = 0;
  for (const [name, size] of layout) {
    const a = new Float32Array(list.length * size);
    list.forEach((row, i) => a.set(row.slice(first, first + size), i * size));
    g.setAttribute(name, new T.InstancedBufferAttribute(a, size));
    first += size;
  }
  g.instanceCount = list.length;
  return g;
}
