/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// A wristwatch that tells your time, and comes apart into all of its parts as you scroll. This file starts it and keeps the pictures coming.
import { whileVisible } from './visible.js';
import { bookmark } from './reader.js';
import { reprint, unprint } from './kit/press.js';
import * as T from './kit/three.min.js';
import { clamp, mix, rng, smooth as ease } from './kit/shape.js';
import { apps } from './apps.js';
import { build } from './parts.js';
import { Stage } from './stage.js';
import { Clockwork } from './clockwork.js';
import { Turntable } from './turntable.js';
import { Crew } from './crew.js';
import { Fuse } from './fuse.js';
import { Sparks } from './sparks.js';
import { Hand } from './hand.js';
import { Notes } from './notes.js';
import { poseAt } from './poses.js';
import { place, rehearse } from './place.js';

const root = document.documentElement,
  canvas = document.querySelector('.watch'),
  stops = [...document.querySelectorAll('.act')],
  Q = new URLSearchParams(location.search),
  PIN = Q.has('u'),
  still = matchMedia('(prefers-reduced-motion: reduce)').matches || Q.has('still');
const LONGEST = 0.1, // no step in time is longer than this
  SLOW = 1 / 34, // seconds: pictures that take longer than this make the picture coarser
  // the short word and the long one take turns: seconds, from the start of every round
  ROUND = 13,
  LONG = [4.2, 6.2, 11, 12.6],
  // and after a bang the long one stays for a while
  AFTER = [2.4, 4.6, 22, 23.6];
const upAndDown = ([a, b, c, d], t) => ease(a, b, t) * (1 - ease(c, d, t));

export async function begin(sound) {
  const stage = new Stage(canvas, { still, keep: PIN }),
    { parts, group } = build(root.hasAttribute('data-low-power') ? 0.56 : innerWidth < 800 ? 0.7 : 1),
    r = rng(7);
  // everything the others may look at or change
  const w = {
    stage,
    parts,
    group,
    still,
    t: 0,
    at: [0, 0, 0], // [stop, how far through it, how far on the way to the next]
    pick: null, // the part that is being held up
    picked: 0, // how far up it is, 0 to 1
    shut: false, // it is on its way back
    bang: 0, // when the last one was
    bangs: 0,
    out: 0, // how far apart that has everything, 0 to 1
    rotor: 0.5,
    word: 0, // 0 the short word, 1 the long one
    lap: 0, // how far round the disc has gone under Fetch
    sit: new T.Vector3(),
    v: new T.Vector3(),
    axis: new T.Vector3(0, 0, 1),
    by: (kind) => parts.find((p) => p.kind === kind),
    say: (name, o) => sound.play(name, o),
  };
  stage.scene.add(group);
  stage.unshadowed.push(...parts.filter((p) => p.glass).map((p) => p.mesh));
  rehearse(parts, r);
  w.clockwork = new Clockwork(w, PIN || Q.has('still'));
  w.sparks = new Sparks(stage.scene, r);
  w.fuse = new Fuse(w, r);
  const opening = apps.app;
  w.turntable = new Turntable(w);
  w.crew = new Crew(w);
  for (const e of document.querySelectorAll('[data-count]')) e.textContent = parts.length - 1;

  if (stage.soft && !PIN && !still) stage.look.scale = 0.5;
  // Start the materials together while the first page, including its links, is available.
  stage.size();
  await stage.look.warm(stage.scene, stage.cam);
  if (apps.app !== opening) {
    w.turntable.show(apps.app, 1);
    w.turntable.step(1);
  }
  const restore = bookmark('.act');
  for (const stop of stops) {
    const hold = document.createElement('div');
    hold.className = 'hold';
    hold.append(...stop.childNodes);
    stop.append(hold);
  }
  root.classList.add('js', 'lit');
  root.classList.toggle('now', PIN || still);

  /* scrolling */
  let tops = [],
    lost = false;
  const size = () => {
    stage.size();
    tops = stops.map((stop) => {
      const b = stop.getBoundingClientRect();
      return [b.top + scrollY, b.height];
    });
  };
  const where = () => {
    for (let i = 0; i < stops.length; i++) {
      const [top, high] = tops[i],
        held = Math.max(1, high - innerHeight),
        y = scrollY - top;
      if (y < held) return [i, clamp(y / held), 0];
      if (y < high) return [i, 1, clamp((y - held) / Math.min(innerHeight, high))];
    }
    return [stops.length - 1, 1, 0];
  };

  /* time goes by */
  let beat = 0,
    lately = 0, // how long the last step was
    mood = -1;
  const step = (dt) => {
    w.t += dt;
    const { fuse } = w;
    w.rotor += Math.sin(w.t * 0.5) * 0.24 * dt;
    w.word = fuse.since < AFTER[3] ? upAndDown(AFTER, fuse.since) : upAndDown(LONG, w.t % ROUND);
    w.picked = clamp(w.picked + (w.pick && !w.shut ? dt : -dt) / 0.85);
    if (w.picked === 0 && w.shut) {
      w.pick = null;
      w.shut = false;
      root.classList.remove('picked');
    }
    fuse.step(dt);
    w.clockwork.step(dt, w.bangs && w.backwards, fuse.since);
    w.turntable.step(dt);
    w.crew.step(dt);
    w.sparks.step(dt);
    lately = dt;
    const now = Math.floor(w.clockwork.time * 5);
    if (now === beat) return;
    beat = now;
    // near the balance it is loud
    if (w.out < 0.02) w.say('tick', { pitch: beat % 2 ? 1.1 : 0.9, gain: w.at[0] === 3 ? 1 : 0.3 });
  };
  w.draw = () => {
    if (lost) return;
    const P = poseAt(stage.tall, w.at);
    place(w, P);
    w.crew.place(P, lately);
    lately = 0;
    w.notes.draw();
    w.sparks.hide();
    stage.draw(P, w.picked, w.t, () => w.sparks.show(stage.look.H));
    const i = w.at[2] > 0.5 ? w.at[0] + 1 : w.at[0];
    if (i !== mood) sound.mood((mood = i));
  };
  w.onBang = () => {
    w.hand.shut();
    w.crew.cheer();
  };
  w.run = (n) => {
    for (let i = 0; i < n; i++) step(0.05);
    w.draw();
  };
  w.hand = new Hand(w, () => w.run(20));
  w.notes = new Notes(w, stops);
  apps.onFrame(({ app, d }) => {
    if (w.pick) w.hand.shut();
    w.turntable.show(app, d);
    w.crew.cheer();
    w.say('ratchet');
    if (still) {
      w.turntable.step(1);
      w.run(1);
    }
  });
  const read = (i, target, held = 0.1) => {
    const [top, high] = tops[i];
    const note = target?.closest('.note');
    if (stage.stacked && note?.classList.contains('b')) held = 0.9;
    scrollTo({ top: top + Math.max(0, high - innerHeight) * held, behavior: 'instant' });
    if (note && note.scrollHeight > note.clientHeight) {
      const r = target.getBoundingClientRect(),
        bounds = note.getBoundingClientRect();
      if (r.top < bounds.top || r.bottom > bounds.bottom - 4) note.scrollTop += r.bottom - bounds.bottom + 4;
    }
    w.at = where();
  };
  const resume = (i, _, control) => read(i, control);
  size();
  restore(resume);
  addEventListener('resize', () => {
    if (!innerWidth || !innerHeight || lost) return;
    const [i, held, part] = w.at;
    size();
    if (!PIN) read(i, null, held + (part * innerHeight) / Math.max(1, tops[i][1] - innerHeight));
    w.draw();
  });
  canvas.addEventListener('webglcontextlost', (event) => {
    event.preventDefault();
    const back = bookmark('.act');
    lost = true;
    unprint();
    stage.sweep.forget();
    root.classList.remove('lit', 'js');
    back();
  });
  canvas.addEventListener('webglcontextrestored', (event) => {
    // The blank sheet remains a working page while WebGL is away.
    const { look } = stage;
    reprint(look.r);
    look.envs.clear();
    stage.scene.environment = look.envFor('studio');
    const back = bookmark('.act');
    root.classList.add('js', 'lit');
    lost = false;
    size();
    back(resume);
    w.draw();
    event.preventDefault(); // The page is whole again. Keep its controls and camera in place.
  });

  // Tab can find links in a later note. Bring the right watch parts with them.
  document.addEventListener('focusin', ({ target }) => {
    const note = target.closest('.note');
    if (lost || PIN || !note || !target.matches(':focus-visible')) return;
    const i = stops.indexOf(note.closest('.act'));
    if (i < 0) return;
    if (w.pick) w.hand.shut();
    read(i, target);
    w.draw();
  });
  if (PIN) pinned(w, () => tops);
  else {
    w.at = where();
    w.run(4);
  }
  root.classList.remove('developing');
  if (PIN) return;
  if (still) {
    // one picture for each stop, and no movement between them
    let asked = 0;
    addEventListener(
      'scroll',
      () => {
        cancelAnimationFrame(asked);
        asked = requestAnimationFrame(() => {
          if (lost) return;
          const [i, held, on] = where();
          w.at = on > 0.5 ? [i + 1, 0, 0] : [i, on > 0 ? 1 : held, 0];
          w.draw();
        });
      },
      { passive: true },
    );
    if (Q.has('still')) document.title += ' ready';
    return;
  }

  let last = performance.now(),
    slow = 0;
  const loop = (now) => {
    if (lost) {
      last = now;
      return;
    }
    const took = Math.max(0, now - last) / 1000;
    last = now;

    if (took < 1.5) slow = took > SLOW ? slow + took : Math.max(0, slow - took * 0.5); // else the tab was away
    if (slow > 1.4 && stage.coarser()) slow = -1; // before the picture: a new size empties the canvas
    // the watch follows the scrolling a little later, so that a wheel's jumps don't show
    const from = w.at[0] * 2 + w.at[1] + w.at[2],
      [i, held, on] = where(),
      n = mix(from, i * 2 + held + on, 1 - Math.exp(-took * 9)),
      stop = Math.min(stops.length - 1, Math.floor(n / 2)),
      f = n - stop * 2;
    w.at = [stop, Math.min(1, f), Math.max(0, f - 1)];
    step(clamp(took, 0.001, LONGEST));
    w.draw();
  };
  whileVisible(loop, {
    resume(time) {
      last = time;
    },
  });
}

/** For tests: ?u=2.5 is half way through the third stop, and nothing moves by itself. */
function pinned(w, tops) {
  window.world = w;
  window.photograph = (u, n = 20) => {
    // A narrow page reads the studio and the apps in turn.
    const studio = stops.findIndex((el) => el.dataset.act === 'studio');
    if (w.stage.stacked && u >= studio && stops[studio].querySelector('.b')) {
      const d = u - studio;
      u = studio + (d < 1 ? 0.425 * d : d < 2 ? 0.425 + (d - 1) * 0.575 : d - 1);
    }
    u = clamp(u, 0, stops.length - 1);
    const i = Math.min(stops.length - 1, Math.floor(u)),
      f = u - i,
      [top, high] = tops()[i],
      held = Math.max(1, high - innerHeight);
    w.at = f < 0.5 ? [i, f * 2, 0] : [i, 1, (f - 0.5) * 2];
    scrollTo({
      top: top + (f < 0.5 ? held * f * 2 : held + (high - held) * (f - 0.5) * 2),
      behavior: 'instant',
    });
    w.run(n);
    return [w.stage.look.tris, w.stage.look.calls];
  };
  window.photograph(+(Q.get('u') || 0), +(Q.get('warm') || 10));
  document.title += ' ready';
}
