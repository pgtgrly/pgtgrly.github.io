/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// What the eye sees of the window: it sits at 0 and looks to -z. X and Y turn px of the window into a place that far away.
import { clip, mix, min } from './paintbox.js';

export const DEEP = 24; // how far away the cabinet is
export function viewOf(W, H) {
  const tall = clip((1.35 - W / H) / 0.65), // 1 on a phone, 0 in a broad window
    ly = mix(0.5, 0.74, tall),
    lens = [(ly * W) / H, ly, 0.35];
  return {
    W,
    H,
    lens,
    tall,
    short: min(lens[0], lens[1]) * 2,
    broad: W > H && W >= 700,
    X: (px, far) => ((px / W) * 2 - 1) * lens[0] * far,
    Y: (py, far) => (1 - (py / H) * 2) * lens[1] * far,
    each: (far) => (2 * lens[1] * far) / H, // one px
    // where a place is in the window, in px
    dot: ([x, y, z]) => [((x / -z / lens[0]) * 0.5 + 0.5) * W, (0.5 - (y / -z / lens[1]) * 0.5) * H],
  };
}
