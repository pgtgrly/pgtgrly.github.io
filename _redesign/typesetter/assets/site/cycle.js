/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// A return stroke can speed up to accept another pass, never jump off the rails.
import { clip } from './paintbox.js';

export function cycle(n, time) {
  const hurry = time * 0.46;
  let edition = 0,
    from = 0,
    chosen = 0,
    started = -8,
    duration = time;
  // Keep the carriage on its rails even if somebody taps in mid-stroke.
  // Finish quickly, then pull the last edition they asked for.
  function progress(s) {
    if (s.calm) {
      edition = from = chosen;
      started = s.t - time;
      return 1;
    }
    if (s.t - started >= duration && chosen !== edition) {
      from = edition;
      edition = chosen;
      started += duration;
      duration = time;
    }
    return clip((s.t - started) / duration);
  }
  function tap(s) {
    const u = progress(s);
    chosen = (chosen + 1) % n;
    if (u === 1) {
      from = edition;
      edition = chosen;
      started = s.t;
      duration = time;
    } else if (u < 0.044) edition = chosen;
    else if (duration !== hurry) {
      duration = hurry;
      started = s.t - u * duration;
    }
  }
  return {
    tap,
    progress,
    get current() {
      return edition;
    },
    get previous() {
      return from;
    },
  };
}
