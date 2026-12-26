/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// The same skin with fewer sides, over the same points: for shadows, and for what lies under a coat of hair.

// Points that lie in one small cube and face the same way become one of them. some(i): may this one go
function plainer({ P, I, first }, nn, cell, some) {
  const N = P.length / 3,
    best = new Map(),
    key = new Float64Array(N);
  for (let i = 0; i < N; i++) {
    key[i] = -1;
    if (!some(i)) continue;
    const fine = i >= first ? 1 : 0,
      size = cell * (fine ? 1 : 2),
      n = [nn[i * 3], nn[i * 3 + 1], nn[i * 3 + 2]],
      m = n.map(Math.abs),
      a = m[0] > m[1] && m[0] > m[2] ? 0 : m[1] > m[2] ? 1 : 2;
    let k = (fine * 2 + (n[a] > 0 ? 1 : 0)) * 3 + a,
      off = 0;
    for (let c = 0; c < 3; c++) {
      const q = P[i * 3 + c] / size,
        f = Math.floor(q);
      k = k * 4096 + f + 2048;
      off += (q - f - 0.5) ** 2;
    }
    key[i] = k;
    const was = best.get(k);
    if (!was || off < was[1]) best.set(k, [i, off]);
  }
  const to = (i) => (key[i] < 0 ? i : best.get(key[i])[0]),
    out = [];
  for (let i = 0; i < I.length; i += 3) {
    const a = to(I[i]),
      b = to(I[i + 1]),
      c = to(I[i + 2]);
    if (a !== b && b !== c && c !== a) out.push(a, b, c);
  }
  return out;
}
/* What to draw: first the skin as it is seen, then the one that throws the shadow. seen: how long the first of them is */
export function sides(M, S, cell, furred) {
  const skin = furred ? plainer(M, S.nn, cell, (i) => S.hair[i] > 0.04) : M.I,
    shadow = plainer(M, S.nn, cell, () => true),
    I = new Uint32Array(skin.length + shadow.length);
  I.set(skin);
  I.set(shadow, skin.length);
  return { I, seen: skin.length };
}
