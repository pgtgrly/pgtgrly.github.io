/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// What every stop after the first has in common: a set built in the round, a camera that rocks with the train, and lamps that a set of real things is lit by.
import * as T from './kit/three.min.js';
import { mesh } from './kit/geo.js';
import { clamp } from './kit/shape.js';
import { stock } from './stock.js';

const LENS = {
  focus: 4,
  blur: 0.4,
  exposure: 1,
  grain: 0.03,
  warm: 0,
  vignette: 0.8,
  haze: 0,
  ao: [0.22, 1.1, 9],
  fog: [0, 0, 0, 0],
  fogBase: 0,
  fogFall: 0.05,
  fogSun: 0,
  fogSky: 400,
  rays: 0,
  sat: 1.05,
  glow: 1,
  lift: 0,
  low: [0.93, 1, 1.09],
  high: [1.03, 1, 0.965],
};

export class Place {
  constructor(stage) {
    this.stage = stage;
    this.look = stage.look;
    this.small = stage.small;
    this.scene = new T.Scene();
    this.cam = new T.PerspectiveCamera(40, 1.6, 0.05, 60);
    this.stuff = stock(stage.look, stage.small);
    this.lens = { ...LENS };
    this.view = { at: [0, 1.6, 2], to: [0, 1.4, 0], fov: 40 };
    this.sway = 1; // how much the carriage rocks
    this.time = 0;
    this.kick = 0;
    this.v = 0;
    this.lean = [0, 0]; // a little to where the pointer is
  }
  get tall() {
    return innerWidth / innerHeight < 0.86;
  }
  add(geometry, material, x = 0, y = 0, z = 0, parent = this.scene) {
    const m = mesh(geometry, material);
    m.position.set(x, y, z);
    parent.add(m);
    return m;
  }
  /* a lamp. power: about how bright it is a metre away */
  light([r, g, b], power, [x, y, z], { shadow = 0, reach = 0 } = {}) {
    const l = new T.PointLight(0xffffff, power, reach, 2);
    l.color.setRGB(r, g, b);
    l.position.set(x, y, z);
    if (shadow) {
      l.castShadow = true;
      l.shadow.mapSize.set(shadow, shadow);
      l.shadow.camera.near = 0.04;
      l.shadow.camera.far = 9;
      l.shadow.bias = -0.003;
      l.shadow.radius = 4;
    }
    this.scene.add(l);
    return l;
  }
  fill(sky, ground, power) {
    const h = new T.HemisphereLight(0xffffff, 0xffffff, power);
    h.color.setRGB(...sky);
    h.groundColor.setRGB(...ground);
    this.scene.add(h);
    return h;
  }
  /* let brass, china and wet things reflect the room they stand in: the room is photographed once, all round */
  mirror(at, power = 1) {
    const pm = new T.PMREMGenerator(this.look.r);
    this.scene.environment = null;
    const e = pm.fromScene(this.scene, 0.02, 0.05, 60, { position: new T.Vector3(...at) });
    this.scene.environment = e.texture;
    this.scene.environmentIntensity = power;
    pm.dispose();
    this.look.r.setRenderTarget(null);
    this.look.r.setClearColor(0, 1);
  }
  /* which way a point of the page looks, as a ray */
  ray(x, y) {
    this.caster ??= new T.Raycaster();
    this.caster.setFromCamera({ x: (x / innerWidth) * 2 - 1, y: 1 - (y / innerHeight) * 2 }, this.cam);
    return this.caster;
  }
  size() {
    this.cam.aspect = innerWidth / innerHeight;
    this.frame?.(this.tall);
  }
  /* the camera: where it stands, a slow look along the way as you scroll, and the train under its feet */
  move(dt, v) {
    const { cam, view, stage, lean } = this;
    this.time += dt;
    const { hand } = stage;
    const calm = stage.calm();
    const want =
      hand.over && !calm ? [(hand.x / innerWidth) * 2 - 1, 1 - (hand.y / innerHeight) * 2] : [0, 0];
    for (const k of [0, 1]) lean[k] += (want[k] - lean[k]) * (1 - Math.exp(-dt * 2.2));
    const t = this.time;
    const s = calm ? 0 : (this.sway * clamp(stage.speed / 24, 0, 1.6)) / 1000;
    const [ax, ay, az] = view.at;
    const d = view.drift ?? [0, 0, 0];
    cam.position.set(
      ax + d[0] * v + lean[0] * (view.lean ?? 0.03) + s * 2.2 * Math.sin(t * 5.3),
      ay + d[1] * v + lean[1] * 0.015 + s * (1.8 * Math.sin(t * 8.1) + 1.2 * Math.sin(t * 13.7)),
      az + d[2] * v,
    );
    cam.up.set(s * 3.2 * Math.sin(t * 3.1 + 1), 1, 0);
    const [tx, ty, tz] = view.to;
    const g = view.turn ?? [0, 0, 0];
    cam.lookAt(tx + g[0] * v, ty + g[1] * v, tz + g[2] * v);
    cam.fov = view.fov;
    cam.updateProjectionMatrix();
    cam.updateMatrixWorld();
  }
  step(dt, v, dark) {
    this.v = v;
    this.move(dt, v);
    this.live?.(dt, v, dark);
  }
  draw(dark) {
    Object.assign(this.look.lens, this.lens);
    this.look.lens.exposure *= 1 - 0.22 * dark; // the lights go down a little in a tunnel
    this.before?.();
    this.look.render(this.scene, this.cam);
  }
}
