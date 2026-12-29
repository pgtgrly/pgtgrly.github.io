/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// A scene and its score use the same live output. Ask for it inside
// the gesture that starts sound, even when the score is still loading.
let context,
  requested = false;
// Muting and switching tabs keep the instrument for the next gesture.
// A scene that has permanently lost its controls can give it all back.
const lifetime = new AbortController();
export const outputLife = lifetime.signal;
export function releaseOutput() {
  requested = false;
  lifetime.abort();
  if (context && context.state !== 'closed') context.close().catch(() => {});
  context = null;
}
export function output() {
  if (!context || context.state === 'closed') {
    const Audio = window.AudioContext || window.webkitAudioContext;
    context = new Audio({ latencyHint: 'interactive' });
    // Effects may also resume the shared output directly. Catch a driver
    // completing that operation after the page has already gone away.
    const live = context;
    live.addEventListener('statechange', () => {
      if (document.hidden && live.state === 'running') live.suspend();
    });
  }
  return context;
}
// Suspending an already suspended output can succeed immediately even
// when a previous resume is still in flight. Check again when it resolves.
export function resumeOutput() {
  if (outputLife.aborted) return Promise.resolve();
  if (document.hidden) return Promise.resolve(pauseOutput());
  const live = output();
  requested = true;
  return live.resume().then(() => {
    if ((!requested || document.hidden || live !== context) && live.state === 'running')
      return live.suspend();
  });
}
// Keep the user gesture while the music downloads. The score will
// await its own attempt, even if this first request was declined.
export function armOutput() {
  if (!document.hidden) resumeOutput().catch(() => {});
}
export function pauseOutput() {
  requested = false;
  if (context && context.state !== 'closed') context.suspend().catch(() => {});
}

// Never bring sound back on another gesture if the means of muting
// it has gone away, for instance when an illustration falls back to HTML.
export function reachable(button) {
  if (!button?.isConnected || button.disabled || button.closest('[hidden], [inert]')) return false;
  return (
    button.checkVisibility?.({ visibilityProperty: true, opacityProperty: true }) ??
    (button.getClientRects().length > 0 && getComputedStyle(button).visibility === 'visible')
  );
}

// Keep one clock per repeating sound and no ticks while the tab is away.
// A scene creates this switch once, not on every press of the button.
export function rhythm(ms, play) {
  let timer = 0;
  let wanted = false;
  const refresh = () => {
    clearInterval(timer);
    timer = wanted && !document.hidden ? setInterval(play, ms) : 0;
  };
  document.addEventListener('visibilitychange', refresh);
  return (on) => {
    wanted = on;
    refresh();
  };
}
