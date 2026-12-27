/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// The blog's pages: one shot of the film across the top. Botch types the title of the page, Fetch reads along, and when the
// title is done they hold still and the picture gets as good as it gets.
import * as T from './kit/three.min.js';
import { Desk } from './acts/desk.js';
import { Botch, Fetch } from './acts/puppets.js';
import { Develop } from './film/develop.js';
import { Film } from './film/exposure.js';
import { fit } from './film/frame.js';
import { Lamps } from './film/lamps.js';
import { sampleLimit } from './surface.js';
import { skin } from './film/skin.js';
import { dust, light } from './film/stuff.js';
import { workshop } from './film/workshop.js';

const BEAT = 1000 / 12,
  ENOUGH = 40; // samples in a finished picture

async function start(canvas) {
  const gl = new T.WebGLRenderer({ canvas, antialias: false }),
    ctx = gl.getContext(),
    info = ctx.getExtension('WEBGL_debug_renderer_info'),
    soft = /swiftshader|llvmpipe|software|basic render/i.test(
      ctx.getParameter(info ? info.UNMASKED_RENDERER_WEBGL : ctx.RENDERER),
    ),
    calm = matchMedia('(prefers-reduced-motion: reduce)').matches,
    scene = new T.Scene(),
    cam = new T.PerspectiveCamera(24, 1, 0.5, 60),
    lamps = new Lamps(gl, { unit: soft ? 256 : 384 }),
    shutter = new Film(gl, lamps, { smooth: soft ? 0 : sampleLimit(ctx)(2) }),
    lab = new Develop(gl);
  gl.outputColorSpace = T.LinearSRGBColorSpace;
  light.dust.value = dust();
  workshop.start(1.75);
  const wanted = Promise.all([workshop.order('crew', null), workshop.order('desk', { stacked: true })]);
  light.skin.value = skin(gl, soft ? [768, 7] : [1024, 12]);
  const [crew, root] = await wanted,
    [b, f] = [...crew.children],
    film = { botch: new Botch(b), fetch: new Fetch(f), calm, phone: false, sound: { play() {} } },
    shot = new Desk(film, root);
  scene.add(root, film.botch.root, film.fetch.root);
  shot.typed = calm ? shot.title.length : Math.floor(shot.title.length * 0.4);

  let lens = null,
    beat = 0,
    due = 0,
    hold = 0,
    seen = true,
    asked = 0,
    fence = null;
  const size = () => {
    const w = canvas.clientWidth,
      h = canvas.clientHeight,
      dpr = Math.min(devicePixelRatio || 1, 1.5, Math.sqrt((soft ? 360000 : 840000) / Math.max(1, w * h)));
    if (!w || !h || (Math.round(w * dpr) === shutter.w && Math.round(h * dpr) === shutter.h)) return false;
    gl.setSize(Math.round(w * dpr), Math.round(h * dpr), false);
    shutter.resize(Math.round(w * dpr), Math.round(h * dpr));
    lab.resize(Math.round(w * dpr), Math.round(h * dpr));
    film.phone = w < h;
    if (film.phone) {
      // on a phone the machine stands between the menu and the title
      lens = shot.view(cam, 0.5, true);
      fit(cam, [48, 440, 58], document.querySelector('.mast-in').offsetTop, w, h);
    } else {
      // the machine stands at the right end, whatever the width
      cam.fov = 24;
      cam.aspect = w / h;
      cam.position.set(1.7, 3.3, 7.2);
      cam.lookAt(0.35, 1.0, 0.1);
      cam.setViewOffset(w, h, h * 0.72 - w / 2, 0, w, h);
      lens = { sharp: cam.position.distanceTo(new T.Vector3(0.2, 1.1, -0.4)), open: 0.07 };
    }
    cam.updateProjectionMatrix();
    cam.updateMatrixWorld();
    shot.act(0, true);
    scene.updateMatrixWorld(true);
    lamps.set(scene, shot.rig(film.phone));
    return true;
  };
  const develop = (tex) => {
    const { u } = lab.print;
    u.frame.value = calm ? 1 : beat % 211;
    u.weave.value.set(0, calm ? 0 : Math.sin(beat * 4.1) * 0.3);
    if (!calm) lab.dirt(beat);
    lab.show(tex);
  };
  const snap = () => {
    film.botch.boil(beat);
    film.fetch.boil(beat);
    scene.updateMatrixWorld();
    lamps.fresh();
    hold = 0;
    develop(shutter.snap(cam, lens));
  };
  const loop = (now) => {
    if (document.hidden || !seen) return;
    pending = requestAnimationFrame(loop);
    const x = gl.getContext();
    if (fence) {
      if (x.clientWaitSync(fence, 0, 0) === x.TIMEOUT_EXPIRED) return;
      x.deleteSync(fence);
      fence = null;
    }
    const took = asked ? now - asked : 0;
    asked = 0;
    if (now - due >= BEAT) {
      due = Math.max(due + BEAT, now - BEAT);
      beat++;
      if (beat % 3 === 0 && shot.typed < shot.title.length) shot.key();
      if (shot.act(0)) snap();
      else if (++hold && shutter.n >= ENOUGH) return;
    } else if (hold && shutter.n < ENOUGH) {
      if (!shutter.strip && took > 60 && shutter.strips < 24) shutter.strips *= 2;
      const tex = shutter.expose(cam, lens),
        { n } = shutter;
      if (tex && (n < 9 || n % 4 === 0)) develop(shutter.blend(tex, Math.min(1, n / 12)));
    } else return;
    fence = x.fenceSync(x.SYNC_GPU_COMMANDS_COMPLETE, 0);
    x.flush();
    asked = now;
  };
  let pending = 0,
    revision = 0;
  const still = async (ticket) => {
    snap();
    for (let i = 0; i < (soft ? 2 : 16); i++) {
      await new Promise(requestAnimationFrame);
      if (ticket !== revision || document.hidden || !seen) return;
      while (!shutter.expose(cam, lens));
      develop(shutter.blend(shutter.was.texture, Math.min(1, (i + 1) / 8)));
    }
  };
  const paint = (resized = false) => {
    cancelAnimationFrame(pending);
    revision++;
    if (document.hidden || !seen) return;
    if (calm) still(revision);
    else {
      if (resized) snap();
      pending = requestAnimationFrame(loop);
    }
  };
  if (!size()) return;
  addEventListener('resize', () => {
    if (size()) paint(true);
  });
  document.addEventListener('visibilitychange', () => paint(true));
  new IntersectionObserver(([e]) => {
    if (e.isIntersecting === seen) return;
    seen = e.isIntersecting;
    paint(true);
  }).observe(canvas);
  document.documentElement.classList.add('lit');
  paint(true);
}
const canvas = document.querySelector('canvas.band');
if (canvas) start(canvas).catch((e) => console.info('The picture over the title could not start.', e));
