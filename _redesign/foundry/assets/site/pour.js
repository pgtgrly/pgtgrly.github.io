/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// How far the iron has got. It goes through the page piece by piece: down through the air, through a box of sand, to the plug
// at its lower end, and on when the reader comes along. Whoever is faster than the iron waits in the dark for less than a
// second, because then it hurries.
const G = 1500, // px a second, each second, for what falls
  HURRY = 7; // how much faster it goes when the reader is ahead

// pieces: { band, page: [top, low] } or { bed, … }, in the order of the iron. `after` is how far the page has to be down for it
export function pour(pieces, e) {
  const p = {
    pieces,
    // everything as it is for somebody who has been at this place for `t` seconds
    jump(y, t, H = 800) {
      let on = true;
      const held = t !== undefined;
      for (const q of pieces) {
        on &&= y >= q.after;
        q.t = on ? (q.lasts ?? 0) + (t ?? 1.6) + Math.min(9, Math.max(0, y - q.after - 400) / 260) : -1;
        // for a picture of the opening itself
        if (held && y < 2) q.t = -1;
        q.done = q.t >= q.lasts;
      }
      if (held && y < 2) {
        pieces[0].t = 0;
        for (let i = 0; i < t * 60; i++) p.step(1 / 60, y, H);
      }
      p.show();
    },
    again() {
      pieces.forEach((q, i) => Object.assign(q, { t: i ? -1 : 0, done: false }));
      p.show();
    },
    // true while something runs
    step(dt, y, H) {
      let left = dt;
      for (const [i, q] of pieces.entries()) {
        if (q.t < 0) {
          if ((i && !pieces[i - 1].done) || y < q.after || (q.ready && !q.ready(left))) break;
          q.t = 0;
          q.begins?.();
        }
        const rate =
          q.done || y < 2 ? 1 : y > q.page[1] - H * 0.2 ? HURRY * 2 : y > q.after + H * 0.5 ? HURRY : 1;
        q.t += left * rate;
        if (!q.done && q.t >= q.lasts) {
          q.done = true;
          q.ends?.();
        }
      }
      p.show();
    },
    show() {
      for (const q of pieces) {
        if (q.band) {
          q.band.head = q.t < 0 ? -1 : 260 * e * q.t + (G * e * q.t * q.t) / 2;
          if (q.band.head > q.band.long) q.band.head = q.band.long + 50;
          // the last of it: the stream gets an end as well
          const t = q.ends ? q.t - 0.75 : -1;
          q.band.tail = t > 0 ? 260 * e * t + (G * e * t * t) / 2 : -1e4;
        }
        if (q.bed) q.bed.t = q.t;
        if (q.plug) q.plug.plug = q.t;
      }
    },
  };
  return p;
}
// how long the iron needs for a band
export const fall = (long, e) => {
  const a = (G * e) / 2,
    b = 260 * e;
  return (-b + Math.sqrt(b * b + 4 * a * long)) / (2 * a);
};
