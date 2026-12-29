/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// The postcard's painted town has many small views of the same buildings.
// Store their colour and distant shading in bytes. Keep
// positions and the artist's material choices at full precision.
import * as T from '../kit/three.min.js';
import { Detail } from '../kit/detail.js';

function bytes(g, name, scale, limit) {
  const a = g.attributes[name];
  if (!a || !(a.array instanceof Float32Array)) return;
  const signed = name === 'normal';
  const low = signed ? -limit : 0;
  const out = signed ? new Int8Array(a.array.length) : new Uint8Array(a.array.length);
  for (let i = 0; i < out.length; i++) {
    const value = a.array[i] * scale;
    // Some sunlit highlights are brighter than white. Keep those in float.
    if (value < low - 0.001 || value > limit + 0.001) return;
    out[i] = Math.round(value);
  }
  g.setAttribute(name, new T.BufferAttribute(out, 3, true));
}

export function compact(g, { source = false, shadow = false, scaled = false } = {}) {
  // These paints use the world position for texture. The pictures and
  // banners that need texture coordinates are separate from this town.
  g.deleteAttribute('uv');
  if (g.index?.array instanceof Uint32Array && g.attributes.position.count < 65536)
    g.setIndex(new T.BufferAttribute(new Uint16Array(g.index.array), 1));
  if (shadow) {
    // A shadow variant goes only through the depth shader in sun.js.
    for (const name of ['normal', 'color', 'aM']) g.deleteAttribute(name);
    return;
  }
  // gather works in the raw arrays. It returns unit normals and averages
  // the source colours in the source's scale (either 0–1 or 0–255).
  // Keep source normals exact. Even a tiny change to which axis is
  // largest can make gather put two points on different sides of a seam.
  if (!source) bytes(g, 'normal', 127, 127);
  bytes(g, 'color', scaled ? 1 : 255, 255);
}

export class PostcardDetail extends Detail {
  constructor() {
    super(Infinity, (g, shadow, from) => compact(g, { shadow, scaled: from.attributes.color?.normalized }));
  }
  add(mesh, options = {}) {
    compact(mesh.geometry, { source: true });
    if (options.dark) compact(options.dark, { source: true });
    return super.add(mesh, options);
  }
}
