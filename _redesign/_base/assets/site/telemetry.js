/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// What people do with the page, for Google Analytics. Every design loads this by itself (telemetry.html); a design adds nothing.
//
//   select_content  a link was followed: content_type is post, app, page or outside, content_id is its text
//   pick_world      someone chose how the site looks: content_id is a design's folder name, another, plain, or all (the page of worlds)
//   worlds_seen     a world was opened: value is how many different ones this browser has seen so far
//   app_shown       someone moved on to another of the studio's apps: content_id is its name
//   press           a button was used: content_id is what the button says
//   touch_scene     the picture itself was touched, once a visit
//   scroll_depth    percent_scrolled is 25, 50, 75, then 100
//   settled         value is how many milliseconds it took to run smoothly
//   speed           value is frames a second, over five seconds after that
//   exception       something in the page broke: description says what, three at most
//   picture_lost    the browser dropped the 3D picture, or has no WebGL 2 for it
//
// Nothing anyone types is ever sent. A button inside a form or an <output> is counted without its words.
const cut = (s, n = 100) => (s ?? '').replace(/\s+/g, ' ').trim().slice(0, n);
const count = (name, about = {}) => globalThis.gtag?.('event', name, about);

/* ---- links, buttons and the picture ---- */
const kindOf = (a) => {
  if (a.closest('.app')) return 'app';
  if (a.origin !== location.origin) return 'outside';
  return /^\/(remix\/)?blog\/./.test(a.pathname) ? 'post' : 'page';
};
// a link to a world of the site: which one, or ''
const worldOf = (a) => {
  if (a.origin !== location.origin) return '';
  if (a.pathname === '/remix/plain/') return 'plain';
  if (a.pathname === '/remix/worlds/') return 'all';
  return (
    /^\/remix\/worlds\/([\w-]+)\/$/.exec(a.pathname)?.[1] || new URLSearchParams(a.search).get('look') || ''
  );
};
addEventListener(
  'click',
  (e) => {
    const on = e.target.closest?.('a[href], button');
    if (!on) return;
    const says = cut(on.getAttribute('aria-label') || on.textContent);
    if (on.matches('a')) {
      if (on.getAttribute('href').startsWith('#')) return;
      const world = worldOf(on);
      if (world) count('pick_world', { content_type: 'world', content_id: cut(world) });
      else count('select_content', { content_type: kindOf(on), content_id: says, link_url: cut(on.href) });
    } else if (!on.closest('.apps-nav'))
      count('press', { content_type: 'button', content_id: on.closest('form, output') ? '' : says });
  },
  true,
);
document.addEventListener('app-shown', (e) =>
  count('app_shown', { content_type: 'app', content_id: e.detail.name }),
);
// a finger that only scrolls ends in pointercancel, so it doesn't count as touching the picture
addEventListener('pointerup', function touch(e) {
  if (e.target.closest?.('a, button, input, textarea, select, summary, dialog')) return;
  removeEventListener('pointerup', touch);
  count('touch_scene');
});

/* ---- how many worlds ---- */
if (/^\/remix\/(worlds\/.+)?$/.test(location.pathname) && document.documentElement.dataset.look !== 'plain') {
  let seen = 0;
  try {
    seen = JSON.parse(localStorage.getItem('looks')).seen.length;
  } catch {
    // no storage here, so nothing is known
  }
  if (seen) count('worlds_seen', { value: seen });
}

/* ---- how far down ---- */
const marks = [25, 50, 75, 100];
function depth() {
  if (window.loading?.on) return; // the page walks to its own stops while it loads
  const room = document.documentElement.scrollHeight - innerHeight;
  if (room < 40) return;
  const at = (scrollY / room) * 100 + 1;
  while (marks.length && at >= marks[0]) count('scroll_depth', { percent_scrolled: marks.shift() });
  if (!marks.length) removeEventListener('scroll', depth);
}
addEventListener('scroll', depth, { passive: true });

/* ---- how well it runs ---- */
// smooth means twenty frames in a row under 50 ms. A page in a hidden tab gets no frames, so it isn't measured
function pace() {
  let [last, good, frames, from] = [0, 0, 0, 0];
  const tick = (t) => {
    if (document.hidden) return;
    if (from) {
      frames++;
      if (t - from > 5000) {
        count('speed', { value: Math.round((frames * 1000) / (t - from)) });
        return;
      }
    } else {
      good = last && t - last < 50 ? good + 1 : 0;
      if (good === 20 || t > 30000) {
        from = t;
        count('settled', { value: Math.round(t) });
      }
    }
    last = t;
    requestAnimationFrame(tick);
  };
  requestAnimationFrame(tick);
}
if (document.readyState === 'complete') pace();
else addEventListener('load', pace);

/* ---- what broke ---- */
let broke = 0;
const report = (what) => {
  if (what && broke++ < 3) count('exception', { description: cut(what), fatal: false });
};
addEventListener('error', (e) => {
  if (e.filename?.startsWith(location.origin))
    report(`${e.message} (${new URL(e.filename).pathname.split('/').pop()}:${e.lineno})`);
});
addEventListener('unhandledrejection', (e) => report(e.reason?.message ?? String(e.reason)));
document.addEventListener('webglcontextlost', () => count('picture_lost', { content_id: 'lost' }), {
  capture: true,
  once: true,
});
if (!globalThis.WebGL2RenderingContext) count('picture_lost', { content_id: 'no WebGL 2' });
