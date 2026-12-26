/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// The second stop: the corridor of the sleeping car, long after everybody has gone to bed. One window is down, and outside a sorting yard goes by.
import * as T from './kit/three.min.js';
import { at, ball, box, can, join, pipe, sheet, V } from './kit/geo.js';

import { pane } from './pane.js';
import { Place } from './place.js';
import { rounded } from './stock.js';
import { Yard } from './yard.js';

const BAY = 1.78; // from one window to the next
const FROM = -1;
const TO = 8; // which windows there are
const WIDE = 1.3;
const HIGH = 1.0;
const SILL = 1.02;
const DEEP = 1.16; // from the windows to the doors
const TOP = 2.36;
const END = BAY * (TO + 0.6);

export class Corridor extends Place {
  constructor(stage) {
    super(stage);
    this.pace = 0.33; // a yard is passed slowly
    this.cam.far = 1500;
    this.cam.near = 0.12;
    this.outside = new Yard({ small: this.small, origin: [0, -11.5, 0] });
    this.scene.add(this.outside.group);
    this.windows();
    this.doors();
    this.lamps();
    this.things();
    this.lens = {
      ...this.lens,
      exposure: 1.12,
      focus: 40,
      blur: 0.005,
      ao: [0.24, 1.2, 14],
      fog: [0.0085, 0.0115, 0.0175, 0.0062],
      fogBase: -11.5,
      fogFall: 0.032,
      vignette: 0.75,
      glow: 1.25,
    };
    this.outside.group.visible = false;
    this.mirror([1.2, 1.5, 0.6], 0.9);
    this.outside.group.visible = true;
  }

  frame(tall) {
    this.view = tall
      ? {
          at: [-0.05, 1.62, 1.02],
          to: [0.6, 1.2, 0],
          fov: 60,
          drift: [0.5, 0, 0],
          turn: [0.7, 0, 0],
          lean: 0.04,
        }
      : {
          at: [-0.34, 1.68, 0.96],
          to: [0.82, 1.48, 0],
          fov: 55,
          drift: [0.7, 0, 0],
          turn: [0.95, 0, 0],
          lean: 0.05,
        };
  }

  /* the side with the windows: panelled to the sill, a brass rail to hold on to, and the first sash pulled down */
  windows() {
    const { wood, cream, brass, rubber } = this.stuff;
    const [x0, x1] = [(FROM - 0.5) * BAY, END];
    const wall = new T.Shape();
    wall.moveTo(x0, 0);
    for (const [x, y] of [
      [x1, 0],
      [x1, TOP],
      [x0, TOP],
    ])
      wall.lineTo(x, y);
    const rims = [];
    const beads = [];
    for (let i = FROM; i <= TO; i++) {
      const x = (i + 0.5) * BAY;
      const y = SILL + HIGH / 2;
      const hole = rounded(WIDE, HIGH, 0.09);
      wall.holes.push(new T.Path(hole.getPoints(8).map((p) => new T.Vector2(p.x + x, p.y + y))));
      const ring = rounded(WIDE + 0.05, HIGH + 0.05, 0.115);
      ring.holes.push(rounded(WIDE - 0.02, HIGH - 0.02, 0.08));
      rims.push(
        at(
          new T.ExtrudeGeometry(ring, {
            depth: 0.022,
            bevelEnabled: true,
            bevelSize: 0.006,
            bevelThickness: 0.006,
            bevelSegments: 2,
            curveSegments: 8,
          }),
          x,
          y,
          0.028,
        ),
      );
      // a panel under each window
      const panel = rounded(WIDE, 0.62, 0.03);
      panel.holes.push(rounded(WIDE - 0.05, 0.57, 0.02));
      beads.push(
        at(
          new T.ExtrudeGeometry(panel, {
            depth: 0.012,
            bevelEnabled: true,
            bevelSize: 0.005,
            bevelThickness: 0.005,
            bevelSegments: 2,
          }),
          x,
          0.56,
          0.028,
        ),
      );
    }
    this.add(new T.ExtrudeGeometry(wall, { depth: 0.09, bevelEnabled: false }), wood, 0, 0, -0.062);
    this.add(join(beads), wood);
    this.add(join(rims), rubber);
    this.add(box(x1 - x0, 0.05, 0.03, 0.01), wood, (x0 + x1) / 2, 0.92, 0.042);
    this.add(box(x1 - x0, 0.17, 0.02, 0.006), wood, (x0 + x1) / 2, 0.085, 0.038);
    this.add(box(x1 - x0, 0.045, 0.03, 0.01), brass, (x0 + x1) / 2, 2.15, 0.04);
    this.add(box(x1 - x0, 0.24, 0.05), cream, (x0 + x1) / 2, 2.29, 0.02);
    // the rail
    const rail = [at(can(0.0135, 0.0135, x1 - x0, 14), (x0 + x1) / 2, 0.965, 0.115, 0, 0, Math.PI / 2)];
    for (let i = FROM; i <= TO + 1; i++)
      rail.push(
        at(can(0.008, 0.008, 0.09, 10), i * BAY, 0.965, 0.07, Math.PI / 2),
        at(can(0.024, 0.024, 0.008, 16), i * BAY, 0.965, 0.032, Math.PI / 2),
      );
    this.add(join(rail), brass);
    // glass: whole in every window but the first
    const glass = [];
    for (let i = FROM; i <= TO; i++)
      if (i !== 0) glass.push(at(new T.PlaneGeometry(WIDE, HIGH), (i + 0.5) * BAY, SILL + HIGH / 2, 0));
    this.glass = pane({
      lamps: [0.9, 2.7, 4.5, 6.2].map((x) => [x, 2.2, 0.58]),
      wet: 0.5,
      cold: [0.05, 0.062, 0.08],
    });
    this.add(join(glass), this.glass).renderOrder = 4;
    const down = this.add(new T.PlaneGeometry(WIDE, 0.13), this.glass, 0.5 * BAY, SILL + 0.065, 0.004);
    down.renderOrder = 5;
    this.add(
      join([
        at(box(WIDE - 0.03, 0.03, 0.026, 0.008), 0.5 * BAY, SILL + 0.14, 0.004),
        ...[-1, 1].map((s) => at(box(0.1, 0.016, 0.05, 0.007), 0.5 * BAY + s * 0.36, SILL + 0.165, 0.018)),
      ]),
      brass,
    );
  }

  /* the side with the doors: each has its curtain drawn, and behind some of them the light is still on */
  doors() {
    const { wood, cream, brass } = this.stuff;
    const length = END + BAY;
    const x = (END - BAY) / 2;
    this.add(box(length, TOP, 0.05), wood, x, TOP / 2, DEEP + 0.03);
    this.add(box(length, 0.24, 0.02), cream, x, 2.27, DEEP - 0.002);
    this.add(box(length, 0.04, 0.03, 0.01), brass, x, 2.13, DEEP - 0.01);
    this.shades = [];
    const frames = [];
    const knobs = [];
    for (let i = 0; i <= TO; i++) {
      const cx = (i + 0.5) * BAY + 0.2;
      const f = rounded(0.78, 1.98, 0.02);
      f.holes.push(rounded(0.62, 1.82, 0.04));
      frames.push(
        at(
          new T.ExtrudeGeometry(f, {
            depth: 0.03,
            bevelEnabled: true,
            bevelSize: 0.006,
            bevelThickness: 0.006,
            bevelSegments: 2,
          }),
          cx,
          1.0,
          DEEP - 0.035,
        ),
      );
      const lit = [0.0, 0.85, 0, 0.5, 0, 0, 1, 0, 0.3][i % 9];
      const curtain = new T.MeshStandardMaterial({
        color: new T.Color(0.5, 0.36, 0.2),
        roughness: 0.95,
        emissive: new T.Color(1, 0.5, 0.18),
        emissiveIntensity: lit * 0.55,
        side: T.DoubleSide,
      });
      const folds = sheet(50, 4, (u, w) => [
        (u - 0.5) * 0.52,
        (w - 0.5) * 0.92,
        0.01 * Math.sin(u * 60) + 0.004 * Math.sin(u * 23 + w * 3),
      ]);
      const c = this.add(folds, curtain, cx, 1.42, DEEP - 0.012);
      c.rotation.y = Math.PI;
      this.shades.push(curtain);
      knobs.push(
        at(box(0.02, 0.16, 0.03, 0.008), cx - 0.33, 1.02, DEEP - 0.05),
        at(box(0.5, 0.012, 0.012, 0.004), cx, 1.9, DEEP - 0.025),
      );
    }
    this.add(join(frames), wood);
    this.add(join(knobs), brass);
    // the door at the far end, with a round window
    this.add(box(0.05, TOP, DEEP + 0.1), wood, END, TOP / 2, DEEP / 2);
    this.add(
      at(new T.TorusGeometry(0.17, 0.018, 10, 36), 0, 0, 0, 0, Math.PI / 2, 0),
      brass,
      END - 0.03,
      1.55,
      DEEP / 2,
    );
    this.add(
      at(new T.CircleGeometry(0.16, 32), 0, 0, 0, 0, -Math.PI / 2, 0),
      new T.MeshBasicMaterial({ color: new T.Color(0.42, 0.25, 0.11) }),
      END - 0.028,
      1.55,
      DEEP / 2,
    );
    // a pair of shoes outside one door, to be cleaned by morning
    this.add(
      join(
        [0, 0.11].map((d) =>
          at(this.shoe(), 2 * BAY + 0.82 + d, 0.012, DEEP - 0.2, 0, Math.PI + 0.12 * (d ? 1 : -1), 0),
        ),
      ),
      this.stuff.leather,
    );
  }
  shoe() {
    return join([
      at(ball(1, 18, 12), 0, 0.045, 0.07, 0, 0, 0, [0.046, 0.045, 0.085]),
      at(ball(1, 18, 12), 0, 0.062, -0.05, 0, 0, 0, [0.04, 0.062, 0.062]),
      at(can(0.034, 0.038, 0.05, 16), 0, 0.105, -0.055),
      at(box(0.085, 0.014, 0.27, 0.006), 0, 0.007, 0.012),
    ]);
  }

  lamps() {
    const { cream, brass } = this.stuff;
    const x = (END - BAY) / 2;
    const length = END + BAY;
    // the ceiling is a low arch
    this.add(
      sheet(2, 14, (u, w) => [
        x + (u - 0.5) * length,
        TOP + 0.02 + 0.13 * Math.sin(w * Math.PI),
        -0.05 + w * (DEEP + 0.1),
      ]),
      cream.clone(),
    ).material.side = T.DoubleSide;
    this.globes = new T.MeshBasicMaterial({ color: new T.Color(5.4, 3.3, 1.55) });
    const globes = [];
    const rims = [];
    for (let i = 1; i <= TO; i++) {
      const at0 = [i * BAY, TOP + 0.13, DEEP / 2];
      globes.push(at(ball(0.075, 24, 12), at0[0], at0[1] - 0.03, at0[2], 0, 0, 0, 1).scale(1, 1, 1));
      rims.push(at(new T.TorusGeometry(0.082, 0.012, 10, 32), at0[0], at0[1], at0[2], Math.PI / 2));
    }
    const g = this.add(join(globes), this.globes);
    g.castShadow = g.receiveShadow = false;
    this.add(join(rims), brass);
    const warm = [1, 0.6, 0.29];
    this.on = [
      this.light(warm, 1.5, [0.7 * BAY, 2.28, DEEP / 2], { shadow: this.small ? 512 : 1024 }),
      this.light(warm, 1.5, [2.5 * BAY, 2.28, DEEP / 2]),
      this.light(warm, 2.2, [5 * BAY, 2.2, DEEP / 2]),
      this.light(warm, 1.8, [8 * BAY, 2.2, DEEP / 2]),
    ];
    this.fill([0.8, 0.6, 0.4], [0.35, 0.2, 0.12], 0.16);
    // what the yard's lamps send in as they go by
    this.cold = this.light([0.75, 0.88, 1], 0, [0.9, 2.6, -1.6]);
  }

  things() {
    const { cloth, brass, china } = this.stuff;
    const x = (END - BAY) / 2;
    this.add(box(END + BAY, 0.02, DEEP + 0.1), this.stuff.wood, x, -0.01, DEEP / 2);
    const runner = cloth.clone();
    runner.onBeforeCompile = cloth.onBeforeCompile;
    runner.customProgramCacheKey = cloth.customProgramCacheKey;
    runner.color.setRGB(5.5, 0.75, 0.6);
    this.add(box(END + BAY, 0.012, 0.72, 0.005), runner, x, 0.004, DEEP / 2);
    // short curtains, blown in where the window is down
    this.blown = [];
    for (const [i, s] of [
      [0, -1],
      [0, 1],
      [1, -1],
      [1, 1],
      [2, -1],
      [2, 1],
      [3, -1],
      [3, 1],
    ]) {
      const c = this.add(
        sheet(26, 16, (u, w) => [u, w, 0]),
        this.stuff.drape,
      );
      c.userData = { x: (i + 0.5) * BAY + s * (WIDE / 2 + 0.05), s, loose: i ? 0.12 : 1, seed: i * 3 + s };
      this.blown.push(c);
    }
    this.add(join([at(can(0.007, 0.007, END + BAY, 10), x, 2.075, 0.075, 0, 0, Math.PI / 2)]), brass);
    // a tea glass left on the folding shelf under the second window
    this.add(box(0.34, 0.02, 0.2, 0.008), this.stuff.wood, 1.5 * BAY - 0.2, 1.0, 0.15);
    this.add(at(can(0.034, 0.028, 0.075, 24), 0, 0.048, 0), china, 1.5 * BAY - 0.2, 1.0, 0.15);
    this.add(
      pipe([V(0, 0.03, 0), V(0.035, 0.035, 0), V(0.035, 0.065, 0), V(0, 0.07, 0)], 0.004, 8),
      china,
      1.5 * BAY - 0.168,
      1.0,
      0.15,
    );
    this.steam();
  }
  steam() {
    const m = new T.ShaderMaterial({
      transparent: true,
      depthWrite: false,
      side: T.DoubleSide,
      blending: T.AdditiveBlending,
      uniforms: { uT: (this.t = { value: 0 }) },
      vertexShader:
        'varying vec2 vQ;void main(){vQ=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
      fragmentShader:
        'varying vec2 vQ;uniform float uT;void main(){float y=vQ.y,x=vQ.x-.5+.12*sin(y*7.-uT*1.3)*y+.05*sin(y*17.-uT*2.1);float a=exp(-x*x*(260.-190.*y))*smoothstep(0.,.15,y)*smoothstep(1.,.35,y)*(.6+.4*sin(y*11.-uT*2.+x*20.));gl_FragColor=vec4(vec3(.30,.22,.15)*a*.55,1.);}',
    });
    const s = this.add(new T.PlaneGeometry(0.16, 0.26), m, 1.5 * BAY - 0.2, 1.2, 0.15);
    s.rotation.y = 0.7;
    s.castShadow = false;
  }

  live(dt, v, dark) {
    const { stage } = this;
    const calm = stage.calm();
    if (this.t) this.t.value += dt;
    // in the tunnel the yard is put where its story begins
    const start = this.tall ? 72 : 96;
    if (dark > 0.97 || this.begun !== start) this.outside.arrive(start);
    this.outside.stay = false;
    if (this.begun !== start && calm) for (let i = 0; i < 180; i++) this.outside.step(0.05, 0.4, dark);
    this.outside.stay = calm;
    this.begun = start;
    const heard = this.outside.step(dt, calm ? 0 : stage.speed * dt, dark);
    if (heard && !calm) stage.sound(heard === 'joined' ? 'couple' : heard === 'found' ? 'found' : 'company');
    // light from outside slides along the wood
    const lamp = 0.5 + 0.5 * Math.sin(this.outside.u.uShift.value * 0.066);
    this.cold.intensity = (0.25 + 0.75 * lamp) * (1 - dark) * 0.9;
    this.cold.position.x = 0.4 + 1.6 * lamp;
    const t = this.time;
    if (!this.hung || (!calm && this.v > -0.4 && this.v < 0.4)) {
      this.hung = true;
      for (const c of this.blown) this.drape(c, t, calm ? 0.4 : 1);
    }
  }
  drape(c, t, wind) {
    const { x, s, loose, seed } = c.userData;
    const p = c.geometry.attributes.position;
    const blow = loose * wind * (0.55 + 0.3 * Math.sin(t * 1.7 + seed) + 0.15 * Math.sin(t * 4.1 + seed * 2));
    let k = 0;
    for (let j = 0; j <= 16; j++)
      for (let i = 0; i <= 26; i++, k++) {
        const [u, w] = [i / 26, 1 - j / 16];
        const down = 1 - w;
        const fold = 0.016 * Math.sin(u * 36 + 1.5 * Math.sin(down * 3 + t * 2.2 * loose + seed));
        p.setXYZ(
          k,
          x + s * u * 0.2 - s * 0.07 + blow * 0.12 * down * down,
          2.07 - down * 0.98 + blow * 0.1 * down * down,
          0.075 +
            fold * (0.5 + 0.6 * down) +
            blow * down * (0.13 + 0.05 * Math.sin(u * 5 - t * 5 + down * 4)),
        );
      }
    p.needsUpdate = true;
    c.geometry.computeVertexNormals();
  }

  /* ---- the light that finds a wagon ---- */
  hover(x, y) {
    if (x < 0) return;
    const { ray } = this.ray(x, y);
    // only through a window: where does this look go through the wall?
    const t = -ray.origin.z / ray.direction.z;
    const [wx, wy] = [ray.origin.x + ray.direction.x * t, ray.origin.y + ray.direction.y * t];
    const off = Math.abs(((((wx / BAY) % 1) + 1) % 1) - 0.5) * BAY;
    if (t < 0 || off > WIDE / 2 || wy < SILL || wy > SILL + HIGH) return;
    const wagon = this.outside.under(ray);
    if (wagon && this.outside.light(wagon))
      this.stage.sound('found', { gap: 0.3, pan: (x / innerWidth) * 1.4 - 0.7 });
  }
  touch(x, y) {
    this.hover(x, y);
  }
}
