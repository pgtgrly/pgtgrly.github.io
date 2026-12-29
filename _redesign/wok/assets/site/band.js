/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// The blog's pages: one bowl of noodles at the top, beside the title, lifted now and then. Drawn only while it can be seen.
import { whileVisible } from './visible.js';
import * as T from './kit/three.min.js';
import { Talks } from './shots/talks.js';
import { back, bulbs } from './wok/air.js';
import { Lens } from './wok/lens.js';
import { Shade, U } from './wok/light.js';
import { Noodles } from './wok/noodles.js';
import { Strands } from './wok/strands.js';

const STEP = 1 / 240; // of the noodles' own time
const LINKS = 22;

function start(canvas) {
  const gl = new T.WebGLRenderer({ canvas, antialias: false });
  gl.toneMapping = T.NoToneMapping;
  gl.outputColorSpace = T.LinearSRGBColorSpace;
  gl.setClearColor(0x000000, 1);
  gl.info.autoReset = false;
  const calm = matchMedia('(prefers-reduced-motion: reduce)').matches,
    scene = new T.Scene(),
    cam = new T.PerspectiveCamera(24, 1, 4, 420),
    strands = new Strands(90, LINKS, 0.36),
    noodles = new Noodles(strands),
    shade = new Shade(1024),
    lens = new Lens(gl),
    stall = { gl, eye: { value: cam.position }, strands, links: LINKS, lite: true, calm },
    shot = new Talks(stall),
    aim = new T.Vector3(0, 6, 0);
  shot.build(false);
  strands.load(shot.set);
  scene.add(
    shot.group,
    noodles.mesh,
    back(),
    bulbs([
      [-40, 44, -100, 3.4, 0.5],
      [-10, 52, -110, 3, 0.6],
      [34, 47, -105, 3.6, 0.45],
      [62, 40, -100, 5, 0.2, '#ff8a3a'],
    ]),
  );
  let time = 0,
    odd = 0,
    last = 0;
  const size = () => {
    const w = canvas.clientWidth,
      h = canvas.clientHeight,
      dpr = Math.min(
        devicePixelRatio || 1,
        document.documentElement.hasAttribute('data-low-power') ? 1 : 1.5,
      );
    if (!w || !h) return false;
    gl.setSize(Math.round(w * dpr), Math.round(h * dpr), false);
    lens.size(Math.round(w * dpr), Math.round(h * dpr));
    cam.aspect = w / h;
    // the bowl stands at the right end, whatever the width
    cam.position.set(0, 24, 66);
    cam.lookAt(0, w > h ? 9 : 3, 0);
    cam.setViewOffset(w, h, w > h ? h * 0.42 - w / 2 : 0, 0, w, h);
    return true;
  };
  const tick = (dt, n = 1) => {
    time += dt;
    U.uTime.value = time;
    shot.update(Math.sin(time * 0.35) * 0.4, dt, stall);
    for (let i = 0; i < n; i++) strands.step(STEP);
  };
  const draw = () => {
    cam.updateMatrixWorld();
    lens.focus = 68;
    lens.open = 0.7;
    lens.expose = 0.62;
    noodles.send(cam.position, odd++ % 3 === 0);
    shade.aim(aim, 20);
    shade.draw(gl, scene);
    lens.shoot(scene, cam, time);
  };
  const loop = (now) => {
    const dt = Math.min(Math.max(0, now - last) / 1000, 0.05);
    last = now;
    if (!dt) return;
    tick(dt);
    draw();
  };
  addEventListener('resize', () => size() && draw());
  if (!size()) return;
  tick(1 / 60, 60);
  draw();
  document.documentElement.classList.add('lit');
  if (!calm)
    whileVisible(loop, {
      resume(time) {
        last = time;
      },
      target: canvas,
    });
}

const canvas = document.querySelector('canvas.band');
try {
  if (document.documentElement.classList.contains('js')) start(canvas);
} catch (e) {
  console.info('No picture on this page.', e);
  document.documentElement.classList.remove('js', 'lit');
}
