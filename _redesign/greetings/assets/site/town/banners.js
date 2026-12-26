/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// Cloth between the posts of the bandstand: one for each place he has talked in, as painted by somebody with a steady hand.
import * as T from '../kit/three.min.js';
import { TAU, mix } from '../kit/shape.js';
import { drawn, geo, mesh } from '../kit/geo.js';
import { INK, gouache } from '../paint.js';
import { dab } from './build.js';

const R = 5.32,
  HIGH = 1.02,
  CLOTHS = [
    [INK.cream, INK.coral],
    [INK.butter, INK.teal],
    [INK.cream, INK.navy],
  ];

// texts: up to three. They hang on the three sides that face the people
export function banners(texts, sides = [0, -1, 1]) {
  const list = texts.slice(0, 3),
    n = Math.max(1, list.length),
    art = drawn(1024, 292 * n, (x, W) =>
      list.forEach((t, i) => {
        const [cloth, ink] = CLOTHS[i % 3],
          y = i * 292;
        x.fillStyle = cloth;
        x.fillRect(0, y, W, 292);
        x.strokeStyle = ink;
        x.lineWidth = 9;
        x.strokeRect(20, y + 24, W - 40, 244);
        x.fillStyle = ink;
        x.textAlign = 'center';
        x.textBaseline = 'middle';
        x.font = "150px 'Wish You'";
        const k = Math.min(1, (W * 0.84) / x.measureText(t).width);
        x.font = `${150 * k}px 'Wish You'`;
        x.fillText(t, W / 2, y + 154);
      }),
    ),
    P = [],
    U = [],
    I = [];
  list.forEach((_, i) => {
    const mid = (sides[i] * TAU) / 8,
      a = mid - TAU / 16,
      b = mid + TAU / 16,
      o = P.length / 3,
      m = 16;
    for (let k = 0; k <= m; k++)
      for (let j = 0; j < 2; j++) {
        const t = k / m,
          e = mix(0.06, 0.94, t),
          sag = Math.sin(t * Math.PI) * 0.2,
          x = mix(Math.sin(a), Math.sin(b), e) * R,
          z = mix(Math.cos(a), Math.cos(b), e) * R,
          out = Math.sin(t * 9 + i) * 0.05 * j;
        P.push(x + Math.sin(mid) * out, 4.94 - sag - j * HIGH, z + Math.cos(mid) * out);
        U.push(t, 1 - (i + j) / n);
        if (k < m && !j)
          I.push(o + k * 2, o + k * 2 + 1, o + k * 2 + 2, o + k * 2 + 1, o + k * 2 + 3, o + k * 2 + 2);
      }
  });
  const g = dab(geo(P, null, I, U), INK.cream, 0.25);
  return mesh(
    g,
    gouache({
      side: T.DoubleSide,
      uniforms: { tCloth: { value: art } },
      extra: 'varying vec2 vQ; uniform sampler2D tCloth;',
      bend: 'vQ = uv;',
      coat: 'c = texture2D(tCloth, vQ).rgb;',
    }),
  );
}
