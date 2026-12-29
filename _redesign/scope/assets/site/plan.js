/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// The box is laid out again for every shape of window, and each figure takes the glass its words leave free.
import { state } from './state.js';
import { w, sheets, tube, S, phone } from './box.js';
import { band, FIGS, canvas } from './page.js';
import { clamp } from './kit/shape.js';
import { words } from './writing.js';
import { wide } from './signal.js';
import { place } from './dials.js';
import { frame } from './studio.js';
import own from './words.js';
import { SCREW } from './front.js';

/* the box is laid out again for every shape of window */
function plan() {
  const a = state.W / state.H;
  state.tall = w.tall = !band && a < 1.12;
  if (band) {
    const VH = a < 1.6 ? 7.4 : 6.2,
      VW = VH * a;
    state.L = { VH, VW, cx: 0, cy: 0, TW: VW / 2 - 0.62, TH: VH / 2 - 0.55, r: 1.0, knobs: [], cables: [] };
  } else if (state.tall) {
    const VW = Math.max(clamp(state.W / 44, 8.9, 15), a * 17.5),
      VH = VW / a,
      low = 3.0;
    state.L = { VH, VW, cx: 0, cy: -(low - 0.1) / 2, TW: VW / 2 - 0.66, TH: (VH - low - 0.62) / 2, r: 1.1 };
    const y = -state.L.TH - 1.5,
      s = Math.min(3, VW / 4);
    state.L.knobs = [
      ['channel', 'Channel', 'knob', -1.5],
      ['turn', 'Turn', 'knob', -0.5],
      ['sweep', 'Sweep', 'knob', 0.5],
      ['sound', 'Sound', 'switch', 1.36],
    ].map(([id, label, kind, i]) => ({
      id,
      label,
      kind,
      x: i * s,
      y,
      r: 0.62,
      steps: id === 'channel' ? 4 : 0,
    }));
    state.L.cables = [];
  } else {
    const VH = 13.4,
      VW = VH * a,
      TH = 6.12,
      TW = clamp((VW - 6.7) / 2, 5, TH * 1.62),
      left = Math.max(0.42, (VW - 2 * TW - 0.92 - 5.9) * 0.4),
      cx = VW / 2 - TW - 0.46 - left,
      x0 = TW + 0.46,
      room = VW - left - 2 * TW - 0.92,
      m = x0 + room / 2,
      g = Math.min(1.42, room / 4.1);
    state.L = { VH, VW, cx, cy: 0, TW, TH, r: 1.5 };
    const K = (id, label, x, y, r = 0.66, kind = 'knob', steps = 0) => ({
      id,
      label,
      x,
      y,
      r,
      kind,
      steps,
    });
    state.L.knobs = [
      K('channel', 'Channel', m - g * 0.72, 4.35, 1.02, 'knob', 4),
      K('x', 'X', m + g * 1.18, 5.05, 0.3, 'jack'),
      K('y', 'Y', m + g * 1.18, 3.35, 0.3, 'jack'),
      K('width', 'Width', m - g, 1.35),
      K('height', 'Height', m + g, 1.35),
      K('turn', 'Turn', m - g, -1.0),
      K('sweep', 'Sweep', m + g, -1.0),
      K('focus', 'Focus', m - g, -3.35),
      K('glow', 'Glow', m + g, -3.35),
      K('sound', 'Sound', m - g, -5.55, 0.3, 'switch'),
      K('volume', 'Volume', m + g, -5.45, 0.5),
    ];
    const jx = m + g * 1.18,
      R = cx + VW / 2;
    state.L.cables = [
      [
        [jx, 5.05, 1.35],
        [jx, 4.95, 2.2],
        [jx + 0.5, 4.2, 2.9],
        [R + 0.3, 1.6, 2.6],
        [R + 0.8, -3, 1.6],
      ],
      [
        [jx, 3.35, 1.35],
        [jx, 3.2, 2.0],
        [jx + 0.35, 2.4, 2.4],
        [R - 0.1, -0.5, 1.9],
        [R + 0.4, -4.5, 1.2],
      ],
    ];
  }
  tube.lookX = state.L.cx;
  tube.lookY = state.L.cy;
  tube.build(state.L);
}
// Measuring the print switches the CSS from a page to a stack of
// channels. Wait until the phosphor and box are ready to be shown.
function measure() {
  const { TW, TH } = state.L;
  const a = state.W / state.H;
  state.ver++;
  w.nameGlow = state.tall ? 0.034 : 0.05;
  for (const e of sheets) {
    // CSS measures in hundredths of a division, including the hit areas on the projected glass.
    e.style.setProperty('--tap', Math.ceil((4700 * state.L.VH) / state.H) + 'px');
    e.style.setProperty('--min', Math.ceil((1710 * state.L.VH) / state.H) + 'px');
    e.style.width = TW * 200 + 'px';
    e.style.height = TH * 200 + 'px';
  }
  // the two links at the top keep clear of the screw beside them
  document.documentElement.style.setProperty(
    '--exits-side',
    `${Math.round(((SCREW + 0.66) * state.H) / state.L.VH)}px`,
  );
  w.wide = TW * 2 - 1.6;

  w.lines = band && a > 1.6 ? [w.word] : band ? [w.word] : own.name.toUpperCase().split(' ');
  if (!band) {
    const g = 0.3,
      sx = state.tall ? 0.66 : 1,
      wd = (s) => [...s].reduce((q, c) => q + GL(c) * sx + g, -g),
      A = wd(w.lines[0]) + 0.28,
      B = wd(w.lines[1]) + 0.28,
      full = TW * 2 - (state.tall ? 0.9 : 1.5);
    let h1 = full / A,
      h2 = (full / B) * (state.tall ? 1 : 0.93);
    const max = state.tall ? TH * 1.05 : TH * 1.22,
      k = Math.min(1, max / (h1 + h2 + 0.8));
    h1 *= k;
    h2 *= k;
    w.wound = {
      heights: [h1, h2],
      lead: state.tall ? 0.6 : 0.62,
      turn: state.tall ? 0.05 : 0.047,
      fat: state.tall ? 0.068 : 0.088,
      sx,
    };
  } else {
    const s = w.lines[0],
      wd = [...s].reduce((q, c) => q + GL(c) + 0.3, -0.3) + 0.3,
      h = Math.min(TH * 0.95, (TW * 2 - 2.2) / wd);
    w.wound = { heights: [h], lead: 0, turn: h > 1.6 ? 0.05 : 0.075, fat: h > 1.2 ? 0.085 : 0.07 };
  }
  S[0].f = null;
  // where each figure sits on the glass, and how big it is
  state.L.at = FIGS.map(() => ({ x: 0, y: state.tall ? TH * 0.3 : TH * 0.16, k: 1 }));
  if (band) state.L.at[0] = { x: 0, y: 0, k: 1 };
  else sheets.forEach((el, i) => settle(i));
  state.ver++;
}
// each figure takes the glass its words leave free. The numbers are its width, its height and where its middle is
const FRAME = [null, null, [6.0, 6.0, 0], [0, 3.7, 0], [6.7, 5.4, 0]];
function settle(i) {
  const { TW, TH } = state.L,
    S1 = words(i),
    full = TW * 2 - 1.1,
    side = !state.tall && i === 2,
    nav = i === 0 ? (state.tall ? 2.45 : 1.75) : 0.42;
  let top = -TH;
  for (const s of S1) for (const p of s.p) if (p[1] < TH - nav || i) top = Math.max(top, p[1]);
  if (i === 0) {
    const h = w.wound.heights[0] + w.wound.heights[1] + w.wound.lead,
      a = TH - nav,
      room = a - top - 0.5,
      k = Math.min(1, room / h);
    state.L.at[0] = { x: 0, y: (a + top + 0.2) / 2, k };
    const over = a - top - 0.5 - h * k; // the glass that is left
    if (over > 3.2) {
      const y = top + 0.62 + (h * k) / 2,
        low = y + (h * k) / 2,
        free = a - low,
        high = Math.min(1.25, free * 0.24);
      state.L.at[0] = { x: 0, y, k, waves: { wide: full, high, at: [low + free * 0.74, low + free * 0.32] } };
    }
    return;
  }
  // Choose the path by the remaining glass, including on short
  // phones where a second row of controls can leave a wide strip.
  if (i === 1) w.stackStudio = state.tall && TH - nav - top - 0.34 > full * 0.58;
  const [fw, fh, mid] = i === 1 ? frame(w.stackStudio) : FRAME[i],
    W1 = fw || TW * 2 - 1.6;
  if (side) {
    const k = Math.min((TW * 0.94) / W1, (TH * 1.72) / fh);
    state.L.at[i] = { x: -TW * 0.475, y: -mid * k, k };
    return;
  }
  const a = TH - nav,
    b = top + 0.34,
    k = Math.max(0.3, Math.min(full / W1, (a - b) / fh));
  if (i === 1 && !state.tall) {
    // On a phone turned on its side, the app links and controls
    // fill nearly the whole depth of the right column. Try the
    // spare space over the shorter studio description on the left.
    let left = -TH;
    for (const s of S1) {
      if (s.app != null || s.control) continue;
      for (const p of s.p) left = Math.max(left, p[1]);
    }
    left += 0.36;
    const across = Math.min((TW - 1) / W1, (a - left) / fh);
    if (across > k * 1.15) {
      state.L.at[i] = { x: -TW * 0.48, y: (a + left) / 2 - mid * across, k: across };
      return;
    }
  }
  state.L.at[i] = { x: 0, y: (a + b) / 2 - mid * k, k };
}
const GL = (c) => wide(c.toUpperCase(), 1) || 0.34;
export const fit = (preparing = false) => {
  const W = canvas.clientWidth,
    H = canvas.clientHeight;
  if (!W || !H) return false;
  const changed = state.W !== W || state.H !== H || state.dpr !== devicePixelRatio;
  if (!changed && !state.pending) return false;
  if (changed) {
    state.W = W;
    state.H = H;
    state.dpr = devicePixelRatio;

    if (band && !w.word)
      w.word =
        (document.querySelector('.inner h1')?.textContent || 'Blog')
          .trim()
          .split(/\s+/)
          .slice(0, 2)
          .join(' ')
          .toUpperCase()
          .replace(/[^A-Z0-9 .!:'-]/g, '')
          .slice(0, 14) || 'BLOG';
    plan();
    tube.size(state.W, state.H, Math.min(devicePixelRatio, phone ? 2 : 1.6));
  }
  state.pending = preparing;
  if (!preparing) {
    measure();
    place();
  }
  return true;
};
