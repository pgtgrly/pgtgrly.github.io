/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// The end. The whole page as it comes out of the sand: the name above, the moulds of the talks and the plates of the apps on
// its trunk, the wheel at the foot. Drawn with the same painters as the boxes, so it is the same thing. It starts right before
// your eyes, still buried; then the sand falls off and the view backs away.
import { all, HEARD, line, shape, word } from './moulds.js';
import { stand } from './clay.js';
import { TAU, clip, cos, ease, max, min, mix, sin } from './paintbox.js';

// letters set on one line, `wide` px across, standing on `base`
function row(text, face, x, wide, base, tall) {
  const c = document.createElement('canvas').getContext('2d');
  c.font = `900 100px ${face}`;
  const size = (wide / c.measureText(text).width) * 100,
    k = size / 100;
  let at = x;
  return word(
    [...text].map((q) => {
      const w = c.measureText(q).width * k,
        m = { q, x: at, w, base, tall, size, high: 63 * k * tall };
      at += w;
      return m;
    }),
    face,
  );
}

export function* casting({ beds, face, k, old }) {
  const { frames, W, H, e, wide, marks } = k,
    f = frames.at(-1),
    v = f.view,
    texts = [...document.querySelectorAll('h1 span')].map((q) => q.textContent.toUpperCase());
  const above = wide ? 30 * e : 50, // a place for the menu
    h = v.h - above - 14 * e,
    w = min(v.w - 26 * e, h * (wide ? 1.05 : 0.86)),
    px = w / 340, // how large it is, next to a phone
    mid = w / 2,
    T = 7.5 * px;
  // the name takes what is left of the height
  const count = frames[1].moulds.length || 1,
    apps = marks.length,
    r = min(h * 0.115, w * 0.17),
    plate = min(h * 0.1, (w * 0.92) / max(apps, 1) - 8 * px),
    heard = min(h * 0.14, (w * 0.9) / count - 12 * px);
  const rest = h - 2 * r - plate - heard - 74 * px,
    tall = min(1.7, rest / (0.63 * ((w * 0.96) / 3.84 + (w * 0.96) / 2.52) * 1.0 + 1) / 1.0);
  const high = (n) => (w * 0.96 * 0.63 * tall) / n;
  let y = high(3.84) + 2 * px;
  const a = row(texts[0], face, w * 0.02, w * 0.96, y, tall);
  const bar1 = y + 11 * px;
  y = bar1 + 9 * px + (texts[1] ? high(2.52) : 0);
  const b = texts[1] && row(texts.slice(1).join(' '), face, w * 0.02, w * 0.96, y, tall),
    bar2 = b ? y + 11 * px : bar1;
  y = bar2 + 14 * px;
  const legs = (o, low) => o.feet.map(([x, q]) => line([[x, low], [x, o.base - 6 * px]], min(q * 0.7, 8 * px))); // prettier-ignore
  const spread = (n, size) =>
    Array.from({ length: n }, (_, i) => ((i + 0.5) / n) * w * 0.94 + w * 0.03 - size / 2);
  const bells = spread(count, heard).map((x, i) => ({
      x,
      y,
      w: heard,
      h: heard,
      d: HEARD[i % HEARD.length],
    })),
    bar3 = y + heard + 9 * px;
  y = bar3 + 14 * px;
  const plates = spread(apps, plate).map((x, i) => ({ x, y, w: plate, h: plate, d: marks[i] })),
    bar4 = y + plate + 9 * px,
    hub = h - r - 2 * px;
  const branch = (list, bar) =>
    all([
      line([[list[0]?.x + list[0]?.w / 2 || mid, bar], [list.at(-1)?.x + list.at(-1)?.w / 2 || mid, bar]], T), // prettier-ignore
      ...list.flatMap((m) => [shape(m.d, m), line([[m.x + m.w / 2, bar], [m.x + m.w / 2, m.y + m.h * 0.84]], 7 * px)]), // prettier-ignore
    ]);
  const spokes = 8,
    wheel = (c) => {
      c.lineWidth = 6.5 * px;
      for (const q of [r * 0.94, r * 0.62]) {
        c.beginPath();
        c.arc(mid, hub, q, 0, TAU);
        c.stroke();
      }
      for (let i = 0; i < spokes; i++) {
        const t = (i / spokes) * TAU;
        line([[mid, hub], [mid + sin(t) * r * 0.94, hub - cos(t) * r * 0.94]], 5.5 * px)(c); // prettier-ignore
      }
      c.beginPath();
      c.arc(mid, hub, r * 0.2, 0, TAU);
      c.fill();
    };
  const regions = [
    { draw: wheel, from: [mid, h - 4 * px], to: [mid, hub], secs: 2, lag: 0.3 },
    { draw: all([line([[mid, hub], [mid, bar4]], T * 1.5), branch(plates, bar4)]), from: [mid, hub - r], to: [mid, bar4], secs: 2, lag: 0.3 }, // prettier-ignore
    { draw: all([line([[mid, bar4], [mid, bar3]], T * 1.4), branch(bells, bar3)]), from: [mid, bar4 - 4 * px], to: [mid, bar3], secs: 2, lag: 0.3 }, // prettier-ignore
    { draw: all([line([[mid, bar3], [mid, bar2]], T * 1.3), line([[w * 0.05, bar2], [w * 0.95, bar2]], T), ...(b ? [b.draw, ...legs(b, bar2)] : [])]), from: [mid, bar3 - 4 * px], to: [mid, bar2], secs: 4, lag: 0.3 }, // prettier-ignore
    ...(b ? [{ draw: all([line([[mid, b.top + 12 * px], [mid, bar1]], T * 1.2), line([[w * 0.05, bar1], [w * 0.95, bar1]], T), a.draw, ...legs(a, bar1)]), from: [mid, b.top], to: [mid, bar1], secs: 4, lag: 0.3 }] : []), // prettier-ignore
  ];
  // on a page of its own, around the middle, with some sand on every side
  const more = 34 * px,
    moved = ([a, b]) => [a + more, b + more],
    set = (r) => ({ ...r, from: moved(r.from), to: moved(r.to), draw: (c) => (c.save(), c.translate(more, more), r.draw(c), c.restore()) }); // prettier-ignore
  const bed = yield* beds.bed({ x: -w / 2 - more, y: -h / 2 - more, w: w + 2 * more, h: h + 2 * more, regions: regions.map(set), px, old }); // prettier-ignore
  Object.assign(bed, { bare: true, deepest: [0, 15 * px], calm: null, i: 4, t: 9, plug: -1 });
  const home = { x: v.x + v.w / 2, y: v.y + above + h / 2 },
    close = max((W / w) * 1.75, (H / h) * 1.35 || 1);
  const top = f.top,
    begins = k.beds[3].y + k.beds[3].h; // the lower edge of the last box
  return {
    bed,
    more,
    words: [a, b].filter(Boolean),
    bells,
    plates,
    y: home.y,
    home,
    w,
    h,
    big: 1,
    gone: 0,
    middle: [0, 0, 0],
    stand: {
      x: home.x + w * (wide ? 0.4 : 0.38),
      low: k.ground(home.x + w * (wide ? 0.4 : 0.38)),
      big: wide ? 0.7 : 0.5,
    },
    // where it hangs, for a page that is `y` px down
    place(y, t, calm) {
      const from = begins - H * 0.55,
        q = clip((y - from) / (top - from)),
        away = ease(clip((q - 0.42) / 0.58)),
        big = Math.exp(mix(Math.log(close), 0, away));
      this.part = q;
      this.gone = clip((q - 0.3) / 0.3);
      // first the sand comes up from below like a wall, then it stands still before the eye
      const rise = clip((q - 0.02) / 0.3),
        wall = begins + H * 0.45 + (this.h * big) / 2,
        held = y + H * 0.5 + (1 - rise) * 0;
      const cy = mix(max(held, wall - (y - from) * 0.35 - 0), this.home.y, away);
      const cx = mix(W / 2, this.home.x, away),
        sway = calm ? 0 : 1,
        yaw = (0.17 * sin(t * 0.5) + 0.05 * sin(t * 0.83)) * sway * away - 0.12 * (1 - away),
        roll = 0.012 * sin(t * 0.71) * sway * away;
      this.big = big;
      const m = stand([cx, -cy, 0], { turn: [0, yaw, roll], big });
      this.middle = [cx, cy];
      bed.put = m;
      bed.turned = [m[0], m[4], m[8], m[1], m[5], m[9], m[2], m[6], m[10]].map((v) => v / big);
      bed.gone = this.gone;
      // nothing else can be seen: the wall of sand is all over the window, and still whole
      this.whole = this.gone < 0.02 && cy - (h / 2 + more - 90 * px) * big < y && cy + (h / 2 + more - 90 * px) * big > y + H && cx - (w / 2 + more - 90 * px) * big < 0 && cx + (w / 2 + more - 90 * px) * big > W; // prettier-ignore
      return q;
    },
    // a place in the window, in px of the casting's own sheet
    under(x, py) {
      return [(x - this.middle[0]) / this.big, (py - this.middle[1]) / this.big];
    },
  };
}
