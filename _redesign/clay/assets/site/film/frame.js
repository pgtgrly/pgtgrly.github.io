/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// A phone's window is only as tall as its browser lets it be. Every shot is composed for a window of 390 by 844, and says between
// which heights everything that matters stands. Here that picture is moved, and made smaller if need be, until it fits above the words.
const WIDE = 390,
  HIGH = 844;

// band: from and to, in the composed picture, and how much room to leave at the top. words: where they begin. w, h: the window
export function fit(cam, [from, to, top], words, w = innerWidth, h = innerHeight) {
  const k = Math.min(w / WIDE, Math.max(0.5, (words - top) / (to - from)));
  cam.aspect = WIDE / HIGH;
  cam.setViewOffset(WIDE, HIGH, (WIDE - w / k) / 2, to - words / k, w / k, h / k);
}

// the wide pictures are composed for 16 to 10. In a squarer window the lens opens up, so that nothing at the sides is lost
export function widen(cam) {
  const more = 1.6 / cam.aspect;
  if (more > 1) cam.fov = (360 / Math.PI) * Math.atan(Math.tan((cam.fov * Math.PI) / 360) * more);
}
