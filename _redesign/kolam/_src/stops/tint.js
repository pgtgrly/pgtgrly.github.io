/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// Colours a closed shape: colour runs out from the finger until it meets a line.
import { field } from './field.js';
import { POWDER, raw } from '../page.js';
import { T } from '../floor/things.js';
import { shake } from '../line/pour.js';
import { noises } from '../voice.js';
import { taps, flour } from '../stage.js';
import { pinch } from '../floor/flour.js';
import * as K from '../line/knot.js';

function tint(x, z) {
  const N = 420,
    s = N / field.half / 2,
    c = document.createElement('canvas');
  c.width = c.height = N;
  const g = c.getContext('2d', { willReadFrequently: true });
  g.fillStyle = '#000';
  g.fillRect(0, 0, N, N);
  g.strokeStyle = '#fff';
  g.lineWidth = field.u * 0.15 * s;
  g.lineCap = 'round';
  for (const pts of field.now.values()) {
    g.beginPath();
    for (let i = 0; i < pts.length; i += 2)
      g[i ? 'lineTo' : 'moveTo'](N / 2 + pts[i] * field.u * s, N / 2 - pts[i + 1] * field.u * s);
    g.stroke();
  }
  const wall = g.getImageData(0, 0, N, N).data,
    hit = new Uint8Array(N * N),
    out = g.createImageData(N, N);
  let any = false;
  const px = (x - field.x) * s,
    py = (z - field.zz) * s;
  for (const [a, b, d, e] of K.turns(field.ways)) {
    const sx = Math.round(N / 2 + a * px + b * py),
      sy = Math.round(N / 2 + d * px + e * py),
      st = [sy * N + sx],
      got = [];
    if (sx < 0 || sy < 0 || sx >= N || sy >= N || hit[st[0]] || wall[st[0] * 4] > 90) continue;
    let open = false;
    hit[st[0]] = 1;
    while (st.length) {
      const i = st.pop(),
        X = i % N,
        Y = (i / N) | 0;
      got.push(i);
      if (!X || !Y || X === N - 1 || Y === N - 1) {
        open = true;
        continue;
      }
      for (const j of [i - 1, i + 1, i - N, i + N])
        if (!hit[j] && wall[j * 4] < 90) {
          hit[j] = 1;
          st.push(j);
        }
    }
    if (open) continue;
    any = true;
    for (const i of got) {
      out.data[i * 4] = 1;
      out.data[i * 4 + 3] = 255;
    }
  }
  if (!any) return false;
  g.putImageData(out, 0, 0);
  g.globalCompositeOperation = 'source-in';
  g.fillStyle = POWDER[field.powder];
  g.fillRect(0, 0, N, N);
  const t = new T.CanvasTexture(c);
  t.colorSpace = T.NoColorSpace;
  t.premultiplyAlpha = true;
  t.generateMipmaps = false;
  t.minFilter = T.LinearFilter;
  field.p.start(
    shake(
      { tex: t, x: field.x, z: field.z, w: field.half * 2, h: field.half * 2 },
      { time: 0.8, seed: Math.random() * 90 },
    ),
  );
  noises.pour(0.3);
  return true;
}
taps.push((x, z) => {
  if (!field.near(x, z)) return false;
  if (field.powder && tint(x, z)) return true;
  flour.to();
  pinch(flour, x, z, 0.011, raw(POWDER[field.powder || 'white']), 110);
  flour.send();
  noises.pour(0.02);
  return true;
});
