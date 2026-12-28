/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// A scene and its score use the same live output. Ask for it inside
// the gesture that starts sound, even when the score is still loading.
let context;
export function output() {
  if (!context || context.state === 'closed') {
    const Audio = window.AudioContext || window.webkitAudioContext;
    context = new Audio({ latencyHint: 'interactive' });
  }
  return context;
}
export function pauseOutput() {
  if (context && context.state !== 'closed') context.suspend();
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
