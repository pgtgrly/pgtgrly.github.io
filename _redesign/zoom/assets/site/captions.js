/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// The words, which go with the picture they stand in.
import { state } from './state.js';
import { clamp } from './kit/shape.js';
import { root, N, TAN, stops, $, mod } from './zoom.js';
import { vh, plan } from './pages.js';
import { out, into, cam } from './draw.js';

// the words go with the picture they stand in
let openAt = -2;
export const words_ = () => {
  const v = cam(state.z);
  let c = out(v.c, mod(v.g)),
    g = v.g - 1;
  const got = new Set();
  for (let k = 0; k < 4; k++, c = into(c, mod(++g))) {
    const i = mod(g),
      s = stops.find((s) => +s.dataset.stop === i);
    if (!s || c.z <= 0 || got.has(s)) {
      continue;
    }
    const m = plan[i].rest.z / c.z,
      f = vh / 2 / (c.z * TAN),
      a = -c.r,
      X = c.x - plan[i].rest.x,
      Y = c.y - plan[i].rest.y,
      x = -(X * Math.cos(a) - Y * Math.sin(a)) * f,
      y = (X * Math.sin(a) + Y * Math.cos(a)) * f;
    if (m < 0.05 || m > 6.5) continue;
    got.add(s);
    s.style.visibility = 'visible';
    s.style.transform =
      Math.abs(m - 1) < 0.0008 && Math.abs(x) < 0.3 && Math.abs(y) < 0.3
        ? 'none'
        : `translate(${x.toFixed(2)}px, ${y.toFixed(2)}px) rotate(${c.r.toFixed(4)}rad) scale(${m.toFixed(4)})`;
    s.style.opacity = m > 2.4 ? clamp(1 - (m - 2.4) / 3.6) : 1;
    s.classList.toggle('on', m > 0.72 && m < 1.5);
    s.toggleAttribute('data-far', m < 0.5); // still far away: a press on it goes to the picture
  }
  for (const s of stops)
    if (!got.has(s)) {
      s.style.visibility = 'hidden';
      s.classList.remove('on');
    }
  const at = mod(Math.round(state.z));
  if (at !== openAt) {
    openAt = at;
    root.dataset.at = at;
  }
  tell();
};
const much = $('[data-much]'),
  tell = () => {
    if (!much) return;
    const v = cam(state.z);
    let m = plan[0].rest.z / v.c.z;
    const lap0 = Math.floor(state.z / N) * N;
    for (let g = lap0 + 1; g <= v.g; g++) m /= plan[mod(g)].at[3];
    const r =
        m < 9.5
          ? m.toFixed(1)
          : m < 9.5e5
            ? Math.round(+m.toPrecision(2)).toLocaleString('en')
            : m < 9.5e8
              ? +(m / 1e6).toPrecision(2) + ' million'
              : m < 9.5e11
                ? +(m / 1e9).toPrecision(2) + ' billion'
                : +(m / 1e12).toPrecision(2) + ' trillion',
      s = m < 1.05 && m > 0.95 ? (lap0 ? 'Life size again' : 'Life size') : `${r} times closer`;
    if (much.textContent !== s) much.textContent = s;
  };
