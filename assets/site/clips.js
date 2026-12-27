/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// Keep the poster until a clip enters the page. Native controls also work without this script.
(() => {
  if (!('IntersectionObserver' in window)) return;
  const motion = matchMedia('(prefers-reduced-motion: reduce)');
  const clips = document.querySelectorAll('video.clip');
  const paused = new WeakSet();
  const view = new IntersectionObserver(entries => {
    for (const { target, isIntersecting } of entries) {
      if (!isIntersecting) {
        if (target.paused && target.currentTime > 0) paused.add(target);
        target.pause();
      } else if (!motion.matches && !paused.has(target)) {
        target.play().catch(() => {}); // if playback is blocked, the play button is still there
      }
    }
  });
  for (const clip of clips) {
    clip.addEventListener('play', () => paused.delete(clip));
    view.observe(clip);
  }
  motion.addEventListener('change', () => {
    if (motion.matches) for (const clip of clips) clip.pause();
  });
})();
