/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// Music for a design whose scene does not run any itself. `music: along` in look.yml puts this file on the page, and tune.js says what to play.
//
//   The scene makes its own noises    its sound button stays as it is, and the tune starts and stops with it.
//   The scene is silent               the page carries <button type="button" data-tune aria-pressed="false">Sound on</button>, which is run from here.
//                                     tune.js then also says which noise belongs to what the visitor does:
//
//     on: {
//       '[data-boom]': ['fuse', ['bang', { wait: 2.4 }]],    a control, by its selector: one noise, or several, with options for sound.play
//       scene: 'knock',                                      the picture was pressed
//       stroke: 'rustle',                                    a pointer is moving over it: louder when it is quick
//       stop: 'slide',                                       the visitor has come to another part of the page
//       app: 'flip',                                         another of the studio's apps
//     },
//
//                                     and the scene can ask for one itself: document.dispatchEvent(new CustomEvent('noise', { detail: 'bark' }))
//
// Nothing is loaded until somebody asks for sound.
const CONTROL = 'a, button, input, textarea, select, summary, dialog, label';
const own = document.querySelector('[data-tune]');
const theirs = own ? null : document.querySelector('[data-sound], [data-do="sound"], button.sound');
const file = document.querySelector('script[data-music]').dataset.music;

let sound = null;
let on = {};
let started = null;

/* where on the page somebody is: the number of the stop that fills most of the window */
const stops = (() => {
  const marked = [...document.querySelectorAll('.stop')];
  return marked.length > 2 ? marked : [...document.querySelectorAll('main > *, main ~ footer')];
})();
const where = () => {
  let at = 0;
  stops.forEach((s, i) => s.getBoundingClientRect().top < innerHeight * 0.55 && (at = i));
  return at;
};

const play = (what, more) => {
  if (!what || !sound?.on) return;
  for (const w of Array.isArray(what) ? what : [what]) {
    const [name, options] = Array.isArray(w) ? w : [w];
    sound.play(name, { ...options, ...more });
  }
};
const side = (e) => ({ pan: (e.clientX / innerWidth - 0.5) * 1.2 });

/* the first time somebody asks for sound: fetch the tune, and start to follow what they do */
async function start(options) {
  const [{ plan }, { Sound }] = await Promise.all([import(file), import('./sound.js')]);
  sound = new Sound({ ...plan, ...options });
  on = plan.on ?? {};
  let at = where();
  sound.mood(at);
  let asked = 0;
  addEventListener(
    'scroll',
    () => {
      asked ||= requestAnimationFrame(() => {
        asked = 0;
        const now = where();
        if (now === at) return;
        at = now;
        sound.mood(at);
        play(on.stop);
      });
    },
    { passive: true, capture: true },
  );
  if (!own) return sound;

  const controls = Object.entries(on).filter(([k]) => !['scene', 'stroke', 'stop', 'app'].includes(k));
  addEventListener(
    'click',
    (e) => controls.forEach(([css, what]) => e.target.closest?.(css) && play(what)),
    true,
  );
  addEventListener('pointerdown', (e) => e.target.closest?.(CONTROL) || play(on.scene, side(e)), {
    passive: true,
  });
  if (on.stroke)
    addEventListener(
      'pointermove',
      (e) => {
        const quick = Math.hypot(e.movementX, e.movementY);
        if (quick > 6 && !e.target.closest?.(CONTROL))
          play(on.stroke, { ...side(e), gap: 0.16, gain: Math.min(1, quick / 60) });
      },
      { passive: true },
    );
  document.addEventListener('noise', (e) => play(e.detail)); // the scene asks for one by name
  if (on.app)
    import('../apps.js').then(({ apps }) => apps.on(({ was }) => was && play(on.app))).catch(() => {});
  return sound;
}
const get = (options) => (started ??= start(options));

if (window.AudioContext && own) {
  own.hidden = false;
  // the first press makes the music and starts it. After that the button and the music know each other
  const first = async (e) => {
    removeEventListener('click', first);
    removeEventListener('keydown', first);
    (await get({ button: '[data-tune]' })).set(true, { save: own.contains(e.target) });
  };
  let before = null;
  try {
    before = sessionStorage.getItem('sound');
  } catch {
    /* private window */
  }
  if (before === 'on') {
    // they had it on earlier in this tab, so it starts again as soon as they touch anything
    addEventListener('click', first);
    addEventListener('keydown', first);
  } else own.addEventListener('click', first, { once: true });
} else if (window.AudioContext && theirs) {
  const says = () =>
    theirs.hasAttribute('aria-pressed')
      ? theirs.getAttribute('aria-pressed') === 'true'
      : /\boff\b/i.test(theirs.textContent); // a label that offers to turn it off: it is on
  let was = false;
  new MutationObserver(async () => {
    const now = says();
    if (now === was) return;
    was = now;
    if (now || started) (await get({ follow: true })).set(was, { save: false });
  }).observe(theirs, { attributes: true, childList: true, characterData: true, subtree: true });
} else if (own) own.hidden = true;
