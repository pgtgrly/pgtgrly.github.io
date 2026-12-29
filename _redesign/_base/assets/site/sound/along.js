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
//       stroke: 'rustle',                                    a tap on the material when it has no other sound
//       stop: 'slide',                                       the visitor has come to another part of the page
//       app: 'flip',                                         another of the studio's apps
//     },
//
//                                     and the scene can ask for one itself: document.dispatchEvent(new CustomEvent('noise', { detail: 'bark' }))
//
// The score loads only after somebody asks for sound.
import { armOutput, pauseOutput, reachable, outputLife } from './page.js';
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
async function start() {
  const [{ plan }, { Sound }] = await Promise.all([import(file), import('./sound.js')]);
  if (outputLife.aborted) return;
  sound = new Sound({ ...plan, follow: true });
  on = plan.on ?? {};
  let at = where();
  sound.mood(at);
  let asked = 0;
  outputLife.addEventListener(
    'abort',
    () => {
      if (asked) cancelAnimationFrame(asked);
    },
    { once: true },
  );
  addEventListener(
    'scroll',
    () => {
      if (document.hidden) return;
      asked ||= requestAnimationFrame(() => {
        asked = 0;
        const now = where();
        if (now === at) return;
        at = now;
        sound.mood(at);
        play(on.stop);
      });
    },
    { passive: true, capture: true, signal: outputLife },
  );
  if (!own) return sound;

  const controls = Object.entries(on).filter(([k]) => !['scene', 'stroke', 'stop', 'app'].includes(k));
  addEventListener(
    'click',
    (e) => controls.forEach(([css, what]) => e.target.closest?.(css) && play(what)),
    true,
  );
  addEventListener(
    'click',
    (e) => {
      if (!e.target.closest?.(CONTROL)) play(on.scene ?? on.stroke, side(e));
    },
    { passive: true },
  );
  document.addEventListener('noise', (e) => play(e.detail)); // the scene asks for one by name
  if (on.app)
    import('../apps.js').then(({ apps }) => apps.on(({ was }) => was && play(on.app))).catch(() => {});
  return sound;
}
// The button responds immediately. A slow import may only honour the
// latest request, including a second tap before the first note.
let wanted = false;
let turn = 0;
async function ask(on, save = false) {
  if (outputLife.aborted) return;
  const id = ++turn;
  wanted = on;
  if (own) {
    own.setAttribute('aria-pressed', on);
    own.textContent = on ? 'Sound off' : 'Sound on';
  }
  try {
    if (on) armOutput();
    if (!on && !sound) pauseOutput();
    if (!on && !started) return;
    const music = await (started ??= start());
    if (turn !== id || outputLife.aborted) return;
    if (on && own && !reachable(own)) {
      await ask(false);
      pauseOutput();
      return;
    }
    await music.set(on, { save });
  } catch {
    if (turn !== id || outputLife.aborted) return;
    if (!sound) started = null;
    // The world's effects can still play if its score is unavailable.
    if (own) {
      wanted = false;
      pauseOutput();
      own.setAttribute('aria-pressed', 'false');
      own.textContent = 'Sound on';
    }
  }
}

const available = window.AudioContext || window.webkitAudioContext;
if (available && (own || theirs)) {
  document.addEventListener(
    'visibilitychange',
    () => {
      // Sound takes over visibility as soon as its score arrives.
      if (!sound?.on && document.hidden) pauseOutput();
      else if (!sound && wanted && !document.hidden) armOutput();
    },
    { signal: outputLife },
  );
}
if (available && own) {
  own.hidden = false;
  own.addEventListener('click', () => ask(!wanted, true));
  try {
    if (sessionStorage.getItem('sound') === 'on')
      addEventListener(
        'click',
        (e) => {
          if (!document.hidden && !own.contains(e.target) && reachable(own)) ask(true);
        },
        { once: true, capture: true },
      );
  } catch {
    /* private window */
  }
} else if (available && theirs) {
  const says = () =>
    theirs.hasAttribute('aria-pressed')
      ? theirs.getAttribute('aria-pressed') === 'true'
      : /\boff\b/i.test(theirs.textContent);
  const watch = new MutationObserver(() => {
    const on = says();
    if (on !== wanted) ask(on);
  });
  outputLife.addEventListener(
    'abort',
    () => {
      watch.disconnect();
      sound = null;
      started = null;
      wanted = false;
    },
    { once: true },
  );
  watch.observe(theirs, {
    attributes: true,
    attributeFilter: ['aria-pressed'],
    childList: true,
    characterData: true,
    subtree: true,
  });
} else if (own) own.hidden = true;
