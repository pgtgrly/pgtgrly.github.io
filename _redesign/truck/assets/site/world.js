/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// Puts the road together: the land, the trucks, your cab, Botch and Fetch, the words and the sound, and what your hands do to them.
import { early } from './linking.js';
import { surface } from './surface.js';
import { bookmark } from './reader.js';
import * as T from './kit/three.min.js';
import { Look } from './kit/look.js';
import { apps } from './apps.js';
import { crew as makeCrew } from './crew/crew.js';
import { driving, stateOf } from './driving.js';
import { loaded } from './faces.js';
import { fleet } from './fleet.js';
import { frame } from './frame.js';
import { hands, park } from './hands.js';
import { crops } from './land/crops.js';
import { ground } from './land/ground.js';
import { props } from './land/props.js';
import { loads } from './loads.js';
import { sizeBoards } from './paint/board.js';
import { loop } from './loop.js';
import { noise } from './noise.js';
import { $, CALL, canvas, KINDS, PIN, POSTS, root, say, still, STUDIO } from './page.js';
import { air as makeAir } from './road/air.js';
import { life } from './road/life.js';
import { marigolds } from './road/marigolds.js';
import { signs } from './road/signs.js';
import { cab as makeCab } from './view/cab.js';
import { eye as makeEye } from './view/eye.js';
import { light as makeLight } from './view/light.js';
import { measure, shapes, software } from './view/size.js';
import { windscreen } from './view/windscreen.js';

export async function open(fail) {
  if (!(await surface(canvas, { depth: true, colour: 'half' }))) throw new Error('no WebGL 2');
  await loaded;
  const look = new Look(canvas, { still });
  const soft = software(look.r) && !PIN;
  const shortSide = Math.min(innerWidth, innerHeight);
  // Cheap glass still gets crisp type. Spend the smaller texture budget
  // on the close-up paint and keep the sampling cost of distant crops low.
  sizeBoards(look.low ? Math.min(475, shortSide) : shortSide);
  if (shortSide < 610 && devicePixelRatio > 1.3) look.samples = 2;
  if (look.low) Object.assign(look, { pixels: 615000, samples: 0 });
  if (soft) {
    // Text is set separately at screen resolution. Leave the still picture
    // sharp while keeping the dozen colour and depth buffers small.
    look.scale = still ? 0.94 : 0.5;
    if (still) look.pixels = 640000;
    look.samples = 0;
  }
  const rideLife = new AbortController();
  const { signal } = rideLife;
  const w = {
    signal,
    ...stateOf(),
    ...shapes(soft),
    look,
    scene: new T.Scene(),
    time: { value: 0 },
    wind: { value: 0 },
    calm: still,
    get heard() {
      return w.hoot > 0;
    },
  };
  w.U = {
    uS: { value: 0 },
    uWet: { value: 0 },
    uFast: { value: 1 },
    uT: w.time,
    uAway: { value: innerWidth < 800 ? 90 : 130 },
  };
  const eye = makeEye(w);
  w.cam = eye.cam;

  /* ---- what there is ---- */
  w.side = props(w, signs);
  const light = makeLight(w);
  const screen = windscreen(look);
  w.scene.add(ground(w.U), crops(w.U, w.low ? 2600 : 5200));
  const cab = makeCab(w);
  const folk = life(w);
  const air = makeAir(w);
  const flowers = marigolds(w);
  const sound = noise(w);
  const trucks = fleet(w, flowers);
  const crew = makeCrew(w);
  const text = loads(w);
  function told(i) {
    trucks.studio?.odd.stop();
    if (i !== STUDIO) trucks.studio?.gate?.rest();
    crew.met();
    sound.at(i);
    if (root.dataset.truck) say(CALL[KINDS[i]]);
    root.dataset.truck = KINDS[i];
    $('[data-pass]').textContent = i === KINDS.length - 1 ? 'First truck' : 'Overtake';
    for (const b of document.querySelectorAll('[data-go]')) {
      if (b.dataset.go === KINDS[i]) b.setAttribute('aria-current', 'true');
      else b.removeAttribute('aria-current');
    }
  }
  const drive = driving(w, told);

  w.trucks = trucks.get;
  const parts = { trucks, drive, eye, light, screen, cab, folk, air, flowers, crew, text, sound };
  const { step, draw, run } = frame(w, parts);

  let queued = 0;
  function refresh() {
    cancelAnimationFrame(queued);
    if (!document.hidden) queued = requestAnimationFrame(draw);
  }
  if (still)
    document.addEventListener(
      'visibilitychange',
      () => {
        if (document.hidden) cancelAnimationFrame(queued);
        else if (root.classList.contains('driving')) refresh();
      },
      { signal },
    );
  /* ---- what you do ---- */
  function honk() {
    w.hoot = 0.8;
    w.jolt = 1.4;
    sound.horn();
    crew.horn();
    if (w.mode === 'follow') {
      if (w.i === POSTS) w.blink = w.t;
      if (w.i === STUDIO && trucks.studio.odd.start()) {
        crew.bang();
        sound.bang();
      }
    }
    if (still) refresh();
  }
  function tap(x, y) {
    const who = crew.tap(x, y);
    if (!who) return honk();
    sound.met(who);
    if (still) refresh();
  }
  w.blink = -9;
  const unlisten = apps.onFrame(({ app }) => {
    trucks.studio?.letters.show(app);
    crew.show();
    if (w.i === STUDIO) sound.plank();
    if (still) refresh();
  });

  // On loss the HTML boards take over. Stop all callbacks that
  // bend them onto planks, including an app change in flight.
  // Recovery starts a new ride with a fresh set of boards.
  function close() {
    if (signal.aborted) return;
    rideLife.abort();
    cancelAnimationFrame(queued);
    unlisten();
    sound.stop();
    trucks.scrap();
    look.r.dispose();
  }
  canvas.addEventListener(
    'webglcontextlost',
    () => {
      try {
        close();
      } finally {
        fail('the graphics card let go');
      }
    },
    { signal },
  );

  // Keep the boards readable, including while the graphics driver prepares its first programs.
  trucks.get(0);
  if (early(look.r.getContext())) {
    // A target with the final colour and depth formats, before the cab has a layout.
    look.size(2, 2, 1);
    // Nobody drives yet: the other trucks are painted while the card gets its programs ready
    if (window.loading?.on && !still && !look.low && !soft)
      window.loading.wait(
        trucks.whole(
          (g) => look.link([g], w.scene, w.cam),
          () => look.warm(w.scene, w.cam),
        ),
      );
    await look.warm(w.scene, w.cam);
  }
  if (signal.aborted) throw new Error('lost the graphics card while getting ready');
  const restoreReading = bookmark('.load');
  root.classList.add('driving');
  $('.dash').hidden = $('.tools').hidden = false;
  if (PIN || still) root.classList.add('now');
  park(0);
  measure(w);
  crew.fit();
  let start = 0;
  restoreReading((i) => {
    start = i;
    park(i);
  });
  drive.start(start);
  hands(w, drive, { tap, draw });
  let wide = innerWidth;
  addEventListener(
    'resize',
    () => {
      if (!innerWidth || !innerHeight) return;
      const now = shapes(soft);
      // A phone's own bar comes and goes while you scroll. That is no reason to go back to the truck.
      const turned = innerWidth !== wide;
      wide = innerWidth;
      if (now.tall !== w.tall) {
        Object.assign(w, now);
        crew.fit();
        trucks.scrap();
        drive.start(w.i);
      }
      measure(w);
      if (turned) {
        drive.start(w.i);
        park(w.i);
      }
      text.again();
      draw();
    },
    { signal },
  );
  return {
    w,
    drive,
    look,
    run,
    go() {
      if (still) return run(6);
      run(2);
      loop(look, { step, draw, signal, resize: () => measure(w) });
      // The smaller budget makes only the trucks and gates the rider
      // asks for. Full quality can paint the others in idle slices.
      if (!look.low && !soft) trucks.rest();
    },
  };
}
