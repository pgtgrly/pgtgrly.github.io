/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// The parts of the page that lie flat on the wood: his first words beside the name, and the machine's own words on strips of red tape.
import { lay } from './pin.js';
import { CARD } from './table.js';

// where the strips are stuck: x, z, inches to a point of the page, turned by. One for every stop where there is room
const PLACES = {
  wide: { 0: [1.3, -7.9, 0.0155, -0.02], 1: [-3.1, 13.6, 0.0165, 0.01], 4: [-2.9, 13.6, 0.0218, 0.02] },
  tall: { 0: [-1.85, -7.8, 0.0375, -0.02], 1: [-4.5, 13.3, 0.026, 0.015] },
};

// first: his first words, if they are printed on the wood
export function tapes(first, wide) {
  const all = [...document.querySelectorAll('[data-tape]')].map((el) => {
    const stop = Number(el.dataset.tape);
    const place =
      !first && wide && stop === 0 ? [-4.71, -7.8, 0.033, -0.02] : PLACES[wide ? 'wide' : 'tall'][stop];
    return { el, stop, place };
  });
  // the four corners of a sheet that lies on the table, in points of the window
  const flat = (view, x, z, w, h, turn = 0) => {
    const [c, s] = [Math.cos(turn), Math.sin(turn)];
    return [
      [0, 0],
      [w, 0],
      [w, h],
      [0, h],
    ].map(([a, b]) => {
      const [u, v] = view.spot([x + a * c - b * s, 0, z + a * s + b * c]);
      return [u * innerWidth, v * innerHeight];
    });
  };
  return {
    // way: from the ride
    lay(view, way) {
      const top = way <= 1.08;
      if (first) first.classList.toggle('away', !top);
      if (first && top) lay(first, flat(view, ...CARD), CARD[2] * 80, CARD[3] * 80);
      for (const { el, stop, place } of all) {
        const on = Boolean(place) && Math.abs(way - 2 * stop - 0.5) <= 0.58;
        el.classList.toggle('away', !on);
        if (!on) continue;
        const [x, z, unit, turn] = place;
        const [w, h] = [el.offsetWidth, el.offsetHeight];
        lay(el, flat(view, x, z, w * unit, h * unit, turn), w, h);
      }
    },
  };
}
