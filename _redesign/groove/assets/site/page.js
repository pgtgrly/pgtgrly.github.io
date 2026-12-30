/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// Where the visitor is on the page, and what that means for the camera: how far down the fall, how far along the groove, how much of the sleeve lies on the picture, where in the room.
const { max, min, abs } = Math,
  DARK = 0.8;
const clamp = (v, a = 0, b = 1) => max(a, min(b, v));

// a smooth way through points [y, value] that never swings past any of them
function track(points) {
  const p = points.filter((q, i) => !i || q[0] > points[i - 1][0]),
    n = p.length,
    d = p.slice(1).map((q, i) => (q[1] - p[i][1]) / (q[0] - p[i][0])),
    m = p.map((_, i) =>
      i === 0 || i === n - 1 || d[i - 1] * d[i] <= 0 ? 0 : (2 * d[i - 1] * d[i]) / (d[i - 1] + d[i]),
    );
  return (y) => {
    if (y <= p[0][0]) return p[0][1];
    if (y >= p[n - 1][0]) return p[n - 1][1];
    const i = p.findIndex((q) => q[0] > y) - 1,
      h = p[i + 1][0] - p[i][0],
      t = (y - p[i][0]) / h,
      [t2, t3] = [t * t, t * t * t];
    return (
      p[i][1] * (2 * t3 - 3 * t2 + 1) +
      m[i] * h * (t3 - 2 * t2 + t) +
      p[i + 1][1] * (3 * t2 - 2 * t3) +
      m[i + 1] * h * (t3 - t2)
    );
  };
}
const $ = (q) => document.querySelector(q);
export const talks = [...document.querySelectorAll('[data-stop="talks"] .list li')];

export class Page {
  constructor(ride) {
    this.ride = ride;
    this.words = [...document.querySelectorAll('.words, .aside, .exits, .top')].filter(
      (e) => !e.closest('.sleeve'),
    );
    this.measure();
  }
  measure() {
    const h = (this.h = innerHeight),
      top = (e) => e.getBoundingClientRect().top + scrollY,
      [fall, work, list, sleeve, studio, box, end] = [
        '.fall',
        '[data-stop="work"]',
        '[data-stop="talks"]',
        '.sleeve',
        '[data-stop="studio"]',
        '.singles',
        '[data-stop="end"]',
      ].map((q) => $(q)),
      { stops } = this.ride,
      n = max(1, talks.length),
      last = document.documentElement.scrollHeight - h,
      landed = top(fall) + fall.offsetHeight * 0.589,
      each = (list.offsetHeight - h) / max(1, n - 1 || 1),
      tracks = Array.from({ length: n }, (_, i) => top(list) + (n > 1 ? i * each : 0)),
      card = top(sleeve),
      out = tracks[n - 1] + h * 0.35;
    // past the name slowly: on a tall window one wall after the other
    const name = (
      h > innerWidth * 1.1
        ? [
            [0.35, 1.2],
            [0.6, 10.6],
            [0.95, 12.6],
          ]
        : [
            [0.4, 1.6],
            [0.9, 15],
          ]
    ).map(([k, s]) => [landed + Math.min(h, (top(work) - landed) * 0.94) * k, s]);
    this.tracks = tracks;
    this.marks = {
      landed,
      work: top(work),
      out,
      card,
      studio: top(studio),
      box: box ? top(box) : top(studio),
      end: min(last, top(end)),
    };
    this.fall = track([
      [0, 0],
      [landed * 0.12, 0.05],
      [landed * 0.9, 0.9],
      [landed, 1],
      [out + h * 0.1, 1],
      [card - h * 0.1, 0.42],
      [card + h, 0.36],
    ]);
    this.along = track([
      [landed, 0],
      ...name,
      [top(work), stops[1]],
      ...tracks.map((y, i) => [y, stops[i + 2] ?? stops.at(-1)]),
      [out + h * 0.25, this.ride.edges.at(-1) - 8],
    ]);
    this.room = track([
      [card + h, 0],
      [this.marks.studio, 0],
      [this.marks.studio + h * 0.25, 0],
      [this.marks.box, 1],
      [this.marks.box + h * (box ? 0.5 : 0.2), 1],
      [this.marks.end, 2],
    ]);
    this.sleeve = { top: card, tall: sleeve.offsetHeight };
  }
  #nearest(y) {
    const { marks, tracks, h } = this;
    if (y > marks.card - h * 0.5) return y;
    return [0, marks.landed, marks.work, ...tracks].reduce((best, t) =>
      abs(t - y) < abs(best - y) ? t : best,
    );
  }
  // calm: no journeys, only the places themselves
  at(y, calm = false) {
    if (calm) y = this.#nearest(y);
    const { marks, sleeve, h } = this,
      top = sleeve.top - y,
      bottom = top + sleeve.tall,
      here = bottom > -40 && top < h + 40;
    return {
      y,
      fall: this.fall(y),
      along: this.along(y),
      room: calm ? Math.round(this.room(y)) : this.room(y),
      inRoom: y > sleeve.top + min(sleeve.tall * 0.4, sleeve.tall - h * 0.6),
      cover: here ? clamp((min(bottom, h) - max(top, 0)) / h) : 0,
      stop:
        y < marks.landed * 0.6
          ? 0
          : y < marks.work - h * 0.5
            ? 1
            : y < this.tracks[0] - h * 0.5
              ? 2
              : y < sleeve.top - h * 0.5
                ? 3
                : y < marks.studio - h * 0.5
                  ? 4
                  : y < marks.end - h * 0.5
                    ? 5
                    : 6,
      talk: this.tracks.reduce((best, t, i) => (abs(t - y) < abs(this.tracks[best] - y) ? i : best), 0),
    };
  }
  // the blocks of words on the screen now, each with how dark the picture should be behind it. All of it is darker while the sleeve lies on it
  veils({ cover }) {
    const out = cover > 0.5 ? [{ box: [0, 0, innerWidth, this.h], dark: (cover - 0.5) * 1.5 }] : [];
    for (const e of this.words) {
      const b = e.getBoundingClientRect(),
        dark = e.matches('.aside') ? 0.88 : e.closest('[data-stop=talks]') ? DARK + 0.06 : DARK, // white grooves run behind the talks
        head = e.querySelector('h2');
      if (b.bottom < 0 || b.top > this.h || !b.width || getComputedStyle(e).visibility === 'hidden') continue;
      let { top } = b;
      if (head) {
        // a heading is narrower than what follows it: the picture stays light beside it
        const letters = document.createRange();
        letters.selectNodeContents(head);
        const a = letters.getBoundingClientRect();
        out.push({ box: [a.left, a.top, a.right, a.bottom], dark });
        top = a.bottom;
      }
      if (b.bottom - top > 8) out.push({ box: [b.left, top, b.right, b.bottom], dark });
    }
    return out.filter(({ box }) => box[3] > 0 && box[1] < this.h).slice(0, 4);
  }
}
