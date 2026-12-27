/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// Puts the road together: the land, the trucks, your cab, Botch and Fetch, the words and the sound, and what your hands do to them.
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
import { loop } from './loop.js';
import { noise } from './noise.js';
import { $, canvas, KINDS, PIN, POSTS, root, still, STUDIO } from './page.js';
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
  if (!document.createElement('canvas').getContext('webgl2')) throw new Error('no WebGL 2');
  await loaded;
  const look = new Look(canvas, { still });
  const soft = software(look.r) && !PIN && !still;
  if (soft) look.scale = 0.5;
  const w = {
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
    crew.met();
    sound.at(i);
    root.dataset.truck = KINDS[i];
    $('[data-pass]').textContent = i === KINDS.length - 1 ? 'First truck' : 'Next truck';
    for (const b of document.querySelectorAll('[data-go]')) {
      if (b.dataset.go === KINDS[i]) b.setAttribute('aria-current', 'true');
      else b.removeAttribute('aria-current');
    }
  }
  const drive = driving(w, told);

  w.trucks = trucks.get;
  const parts = { trucks, drive, eye, light, screen, cab, folk, air, flowers, crew, text, sound };
  const { step, draw, run } = frame(w, parts);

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
    if (still) draw();
  }
  function tap(x, y) {
    const who = crew.tap(x, y);
    if (!who) return honk();
    sound.met(who);
    if (still) draw();
  }
  w.blink = -9;
  apps.on(({ app }) => {
    trucks.studio?.letters.show(app);
    crew.show();
    if (w.i === STUDIO) sound.plank();
    if (still) requestAnimationFrame(draw);
  });

  // Keep the boards readable, including while the graphics driver prepares its first programs.
  trucks.get(0);
  if (look.r.getContext().getExtension('KHR_parallel_shader_compile')) {
    // A target with the final colour and depth formats, before the cab has a layout.
    look.size(2, 2, 1);
    await look.warm(w.scene, w.cam);
  }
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
  canvas.addEventListener('webglcontextlost', () => fail('the graphics card let go'));
  addEventListener('resize', () => {
    if (!innerWidth || !innerHeight) return;
    const now = shapes(soft);
    if (now.tall !== w.tall) {
      Object.assign(w, now);
      crew.fit();
      trucks.scrap();
      drive.start(w.i);
    }
    measure(w);
    park(w.i);
    text.again();
    draw();
  });
  return {
    w,
    drive,
    look,
    run,
    go() {
      if (still) return run(6);
      run(2);
      loop(look, { step, draw, resize: () => measure(w) });
      setTimeout(trucks.rest, 2500);
    },
  };
}
