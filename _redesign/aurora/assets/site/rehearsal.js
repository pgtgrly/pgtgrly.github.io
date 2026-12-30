/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// A card gets a program ready only when it draws with it for the first time, and on a weak one the page can stand still for
// that. So every place is drawn behind the loader, very small and out of sight. In each round only one program draws, the
// next one that was not there before, and then the page has room again.
const DRAWS = ['drawArrays', 'drawElements', 'drawArraysInstanced', 'drawElementsInstanced'],
  ROUNDS = 40;

export function rehearsal(gl) {
  const known = new Set(),
    numbers = new Map();
  const kind = () => {
    const p = gl.getParameter(gl.CURRENT_PROGRAM);
    if (!numbers.has(p)) numbers.set(p, numbers.size);
    return numbers.get(p) * 2 + (gl.isEnabled(gl.BLEND) ? 1 : 0);
  };
  // `picture` draws a whole place, `rest` waits until the card is done
  return async (picture, rest) => {
    for (let i = 0; i < ROUNDS; i++) {
      const real = DRAWS.map((name) => gl[name]);
      let turn = -1;
      DRAWS.forEach((name, n) => {
        gl[name] = (...a) => {
          const k = kind();
          if (turn < 0 && !known.has(k)) turn = k;
          if (k === turn) real[n].apply(gl, a);
        };
      });
      try {
        picture();
      } finally {
        DRAWS.forEach((name, n) => (gl[name] = real[n]));
      }
      if (turn < 0) return;
      known.add(turn);
      await rest();
    }
  };
}
