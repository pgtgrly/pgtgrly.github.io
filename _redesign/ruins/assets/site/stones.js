/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// Unpacks the ready-made stones. baked/<load>.bin is one gzipped file: how long the list is, the list, then the numbers of every
// shape, each kind of number on its own and as a difference from the one before, because that packs best. _src/quarry.mjs writes it.
import * as T from './kit/three.min.js';
import { load } from './load.js';

export const FINE = 128; // a place is a whole number of 128ths of a metre
export const fetched = (name) => load(name).then((buffer) => buffer && read(buffer));
export function read(buffer) {
  const long = new DataView(buffer).getUint32(0, true),
    bytes = new Uint8Array(buffer),
    list = JSON.parse(new TextDecoder().decode(bytes.subarray(4, 4 + long)));
  let from = 4 + long;
  for (const lot of Object.values(list.lots))
    for (const o of lot) {
      o.from = from;
      from += o.size;
    }
  return {
    extra: list.extra,
    lots: Object.keys(list.lots),
    // the shapes of one lot, unpacked: a millisecond or two
    lot: (name) =>
      list.lots[name].map((o) => ({ ...o, g: shape(bytes.subarray(o.from, o.from + o.size), o) })),
  };
}
function shape(b, { n, count, extra, low, high }) {
  const g = new T.BufferGeometry(),
    place = new Int16Array(n * 4),
    normal = new Int8Array(n * 4);
  let at = 0;
  for (let k = 0; k < 3; k++) {
    let v = 0;
    for (let i = 0; i < n; i++) {
      const d = b[at + i] | (b[at + n + i] << 8);
      v += (d >>> 1) ^ -(d & 1);
      place[i * 4 + k] = v;
    }
    at += n * 2;
  }
  // a direction is a point on an unfolded octahedron
  for (let i = 0; i < n; i++) {
    let x = b[at + i] - 63,
      y = b[at + n + i] - 63;
    const z = 63 - Math.abs(x) - Math.abs(y);
    if (z < 0) {
      const was = x;
      x = (63 - Math.abs(y)) * (x < 0 ? -1 : 1);
      y = (63 - Math.abs(was)) * (y < 0 ? -1 : 1);
    }
    const k = 127 / Math.hypot(x, y, z);
    normal[i * 4] = x * k;
    normal[i * 4 + 1] = y * k;
    normal[i * 4 + 2] = z * k;
  }
  at += n * 2;
  g.setAttribute('position', new T.BufferAttribute(place, 4));
  g.setAttribute('normal', new T.BufferAttribute(normal, 4, true));
  if (extra) {
    const uv = new Float32Array(n * 2);
    // tag: a window, and which. uv: a place on the picture of the material, in 512ths
    if (extra === 'tag')
      for (let i = 0; i < n; i++)
        if (b[at + i]) {
          uv[i * 2] = 1000;
          uv[i * 2 + 1] = b[at + i] / 256;
        }
    if (extra === 'uv')
      for (let k = 0; k < 2; k++) {
        let v = 0;
        for (let i = 0; i < n; i++) {
          const d = b[at + i] | (b[at + n + i] << 8);
          v += (d >>> 1) ^ -(d & 1);
          uv[i * 2 + k] = v / 512;
        }
        at += n * 2;
      }
    if (extra === 'tag') at += n;
    g.setAttribute('uv', new T.BufferAttribute(uv, 2));
  }
  // most corners are used for the first time right after the one before
  const index = n > 65535 ? new Uint32Array(count) : new Uint16Array(count);
  for (let i = 0, top = 0; i < count; i++) {
    const back = b[at + i] | (b[at + count + i] << 8) | (b[at + count * 2 + i] << 16);
    index[i] = top - back;
    if (!back) top++;
  }
  g.setIndex(new T.BufferAttribute(index, 1));
  g.boundingBox = new T.Box3(new T.Vector3(...low), new T.Vector3(...high));
  g.boundingSphere = g.boundingBox.getBoundingSphere(new T.Sphere());
  return g;
}
