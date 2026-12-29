/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// Two cut-paper figures hinge the exposure frame shut. The type and the stencil are separate negatives.
import { list, spelling } from './words.js';
import { draw as stencil } from './marks.js';
import {
  paper,
  oval,
  brush,
  line,
  wash,
  bloom,
  place,
  shadow,
  random,
  sin,
  cos,
  PI,
  TAU,
  min,
  ease,
  clip,
} from './paintbox.js';
import { compact } from './stock.js';
import { PAPER } from './herbarium.js';

import { BLUE, DEEP, FOIL, GILT, ICE, bolt, helpers } from './hands.js';

function clipBar(c, x, y, a) {
  place(c, x, y, a, 1, () => {
    const p = 'M-43 14L-50 -15Q-51 -22 -44 -22H44Q51 -22 50 -15L43 14Z';
    c.save();
    shadow(c, 7, 2, 6, '#03183fb3');
    brush(c, p, wash(c, 0, -22, 0, 14, '#b08755', '#ffeca7', '#c18935', '#eec47d', '#744829'));
    c.restore();
    brush(
      c,
      'M-49 -8H49V11H-49Z',
      wash(c, -50, 0, 50, 0, '#975722', '#fecd6a', '#fffcd0', '#e2aa55', '#794926'),
    );
    line(c, 'M-49 -7H49', '#ffefb0', 1.83);
    line(c, 'M-17 5V-23Q-22 -57 0 -57Q22 -57 17 -23V5', '#785333', 6.4);
    line(c, 'M-17 5V-23Q-22 -57 0 -57Q22 -57 17 -23V5', '#ffeab1', 3.4);
    for (const i of [-1, 1]) bolt(c, 38 * i, 1, 4.1);
  });
}
const unsigned = list.filter((entry) => !entry.mark);
// The contact frame can hold a cutting while a game awaits its own stencil.
const cuttings = ['poppy', 'fern', 'silver', 'ginkgo', 'lace', 'oat'];
function burns(herbs) {
  const stamp = paper(306, 306, () => {});
  const c = stamp.getContext('2d');
  let last, dark;
  return (app, positive) => {
    if (app === last && dark === positive) return stamp;
    c.clearRect(0, 0, 306, 306);
    c.fillStyle = positive
      ? wash(c, 0, 0, 305, 230, '#265778', BLUE, '#092a58', '#16738c')
      : wash(c, 0, 0, 305, 230, '#cfebe6', PAPER, '#fefee7', '#bbdee0');
    if (app?.mark) stencil(c, app, 153, 153, 320);
    else {
      const specimen = cuttings[Math.max(0, unsigned.indexOf(app)) % cuttings.length];
      herbs.stamp(c, specimen, 154, 274, 246, 0);
      c.globalCompositeOperation = 'source-in';
      c.fillRect(0, 0, 306, 306);
      c.globalCompositeOperation = 'source-over';
    }
    c.save();
    c.globalCompositeOperation = 'destination-out';
    herbs.stamp(c, 'fern', 73, 365, 350, 0.21, 0.21);
    herbs.stamp(c, 'lace', 290, 310, 362, -0.32, 0.31);
    c.restore();
    last = app;
    dark = positive;
    return stamp;
  };
}
function border(herbs, tint) {
  return paper(
    856,
    648,
    (c) => {
      c.translate(42, 72);
      // The board, shadow and brass clips stay nailed together.
      c.save();
      shadow(c, 22, 6, 18, '#031737a4');
      c.fillStyle = PAPER;
      c.fillRect(0, 0, 772, 524);
      c.restore();
      c.drawImage(tint, 13, 12, 746, 497);
      c.save();
      c.beginPath();
      c.rect(14, 13, 744, 495);
      c.clip();
      herbs.stamp(c, 'lace', 119, 572, 449, -0.08, 0.38);
      herbs.stamp(c, 'fern', 24, 456, 572, 0.51, 0.8);
      herbs.stamp(c, 'silver', 622, 584, 633, 0.26, 0.64);
      herbs.stamp(c, 'oat', 754, 449, 556, -0.42, 0.93);
      herbs.stamp(c, 'fern', 562, 530, 459, 0.36, 0.18, -1);
      c.fillStyle = wash(c, 69, 0, 226, 510, '#d0eccc2b', '#f7ffe500', '#b9efd701', '#cfecf01e');
      c.fillRect(0, 0, 772, 524);
      c.strokeStyle = '#cdf0e18c';
      c.lineWidth = 0.86;
      c.strokeRect(29, 28, 714, 463);
      c.strokeRect(34, 33, 704, 453);
      c.restore();
      const r = random(8733);
      for (let i = 0; i < 1900; i++) {
        const x = r() * 762,
          y = 11 + r() * 497;
        oval(c, x, y, 0.42 + r() * 0.82, r() * 0.7, r() > 0.6 ? '#fff9d97b' : '#eaffea43');
      }
      c.translate(386, 262);
      clipBar(c, -255, -254, -0.03);
      clipBar(c, 267, -254, 0.035);
    },
    compact ? 0.75 : 1.14,
  );
}
// The print's little assistant only appears after the paper lifts.
function peek(c, y, amount) {
  place(c, 0, y, -0.07, 0.95 * amount, () => {
    brush(c, 'M-45 36Q-55 7 -44 -22Q-35 -46 1 -47Q39 -43 43 -19Q52 4 42 33Z', DEEP, PAPER, 3);
    brush(c, 'M-37 20C-42 -20 -22 -43 1 -20C28 -41 46 -18 36 24Q2 54 -37 20Z', PAPER, ICE, 1.5);
    for (const i of [-1, 1]) {
      oval(c, i * 17, -3, 5, 9, DEEP);
      oval(c, i * 17 - 1, -6, 1.9, 2.5, PAPER);
      oval(c, i * 41, 23, 10, 16, BLUE, -i * 0.4, PAPER, 2);
    }
    brush(c, 'M-13 9Q-4 2 11 8L0 18Z', FOIL, '#af561e', 1.2);
  });
}
function letters(c, text, lift) {
  if (!text) return;
  const width = min(52, 315 / text.length);
  c.font = '820 36px "Bodoni Moda",Georgia,serif';
  c.textBaseline = 'middle';
  c.textAlign = 'center';
  for (let i = 0; i < text.length; i++) {
    const ch = text[i];
    const j = i - 0.5 * (text.length - 1);
    const shift = lift * 26 * sin(i * 5.3 + 0.8);
    place(c, j * width, 173 + shift, shift * 0.016 + 0.017 * sin(3 * i), 1, () => {
      c.fillStyle = DEEP;
      c.fillRect(-width * 0.45 + 1.6, -25, width * 0.9, 57);
      c.fillStyle = PAPER;
      c.fillRect(-width * 0.45, -28, width * 0.9, 56);
      c.strokeStyle = '#4384a4';
      c.lineWidth = 0.7;
      c.strokeRect(-width * 0.45 + 3, -25, width * 0.9 - 6, 50);
      c.fillStyle = DEEP;
      c.fillText(ch, 0, 1, width * 0.72);
    });
  }
}

export function press(herbs, tint) {
  let tapTime = -12,
    switched = -12,
    direction = 1,
    extended = false;
  let frame, couple, make, typed;
  let last;
  function expose(s) {
    tapTime = s.t;
    extended = !extended;
  }
  function change(s, d) {
    switched = tapTime = s.t;
    direction = d;
    extended = false;
  }
  function prepare() {
    frame ??= border(herbs, tint);
    couple ??= helpers();
    make ??= burns(herbs);
  }
  function draw(s) {
    prepare();
    const { c, app } = s;
    const t = s.calm ? 0 : s.t;
    const action = s.calm ? 0 : sin(PI * clip((t - tapTime) / 0.88));
    const swap = s.calm ? 0 : 1 - ease((t - switched) / 0.82);
    const wave = sin(t * 1.45) * 4;
    const process = app?.motion;
    c.save();
    c.rotate(-0.045);
    c.drawImage(frame, -428, -334, 856, 648);
    if (!typed || app !== last) {
      typed = spelling(app);
      last = app;
    }
    const type = extended ? typed.after : typed.before;
    const stamp = make(app, extended);
    const marker = type ? -74 : -30;
    const rr = type ? 303 : 359;
    const moves = process === 'orbit' ? 0.41 : process === 'attract' ? 0.14 : 0.064;
    const up = process === 'pour' ? -43 : process === 'attract' ? 24 : -23;
    const depth = (1 - 0.25 * swap + 0.023 * sin(t * 1.72) + 0.08 * action) * (extended && !type ? 1.09 : 1);
    // The two hands stay in contact with the hoop as it rocks.
    const rocking = 0.025 * sin(t * 1.5) + direction * swap * moves;
    const cx = 13 + swap * 29 * direction,
      cy = marker + action * up + wave;
    place(c, cx, cy, rocking, depth, () => {
      const h = rr * 0.49;
      // A contact negative leaves a cream image. The second sheet reverses it.
      const ground = extended
        ? bloom(c, -21, -42, h * 1.3, '#fff8df', '#f6efce', '#8bcbd0')
        : bloom(c, -9, -14, h * 1.3, '#072757', '#0b4278', '#11659a');
      oval(c, 0, 0, h, h, ground, 0, extended ? GILT : ICE, 2);
      if (extended) {
        oval(c, 0, 0, h - 7, h - 7, null, 0, '#02517c67', 2.1);
        oval(c, 0, 0, h - 12, h - 12, null, 0, '#02517c44', 1.1);
      }
      oval(c, 0, 0, h + 6, h + 6, null, 0, '#d0f0e0ac', 1.2);
      const angle = t * 0.24 + (1 - swap) * TAU * direction * (process === 'orbit' ? 1 : 0);
      for (let i = 0; i < 20; i++) {
        const a = (i * TAU) / 20 + angle;
        const motif = i % 5 === 0;
        let d = h + 9;
        if (process === 'attract') d += action * 16 + 7 * sin(6 * a + t * 3);
        if (process === 'orbit') d += 31 * (0.5 + 0.5 * sin(2 * a + t * 2.6));
        const f = process === 'pour' ? 3 * (1 + sin(3 * a + t * 1.5)) : 0;
        oval(c, d * cos(a), d * sin(a) + f, motif ? 4.5 : 2.4, 1.68 + f * 0.22, motif ? FOIL : PAPER, a);
      }
      c.drawImage(stamp, -rr * 0.5, -rr * 0.5, rr, rr);
      // The flash blossoms like the flower overleaf.
      if (process === 'pop') {
        const pulse = 1 + 0.12 * sin(t * 5) + 0.41 * action;
        for (let i = 0; i < 9; i++) {
          const a = (TAU * i) / 9 + t * 0.34;
          const d = (8 + 5 * (i % 2)) * pulse;
          oval(c, 2 + cos(a) * d, -117 + sin(a) * d, 5 * pulse, 1.7, i % 2 ? PAPER : GILT, a);
        }
        oval(c, 2, -117, 4.1 * pulse, 4 * pulse, FOIL);
      }
      if (action) {
        c.fillStyle = bloom(c, 0, 0, h, '#fffbe38a', '#cae5e300');
        c.globalAlpha *= action;
        c.fillRect(-h, -h, 2 * h, 2 * h);
      }
    });
    if (type) {
      if (app.guest === 'fizz' && extended) {
        const reveal = s.calm ? 1 : ease((t - tapTime) / 0.64);
        peek(c, 123 + 12 * (1 - reveal), reveal);
      }
      letters(c, type, action);
    }
    const pull = process === 'attract' ? 0.29 + 0.34 * sin(t * 2.18) + 0.31 * action : 0;
    couple(c, t, cx, cy, rr * depth, action, +extended, pull);
    c.restore();
  }
  return { draw, expose, change, prepare };
}
