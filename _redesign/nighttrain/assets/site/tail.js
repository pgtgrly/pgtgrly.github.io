/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// The last stop: the window at the back of the last carriage. The sun comes up, the rails run away beside the sea, and the breath goes off the glass.
import * as T from './kit/three.min.js';
import { at, box, mesh } from './kit/geo.js';
import { smooth } from './kit/shape.js';
import words from './words.js';
import { porter, steward } from './crew.js';
import { Dawn } from './dawn.js';
import { lines, width } from './hand.js';
import { rounded, stock } from './stock.js';
import { Window } from './window.js';

const lowPower = document.documentElement.hasAttribute('data-low-power');

export class Tail extends Window {
  constructor(stage) {
    super(stage);
    this.hush = ['.top', '#end .words'];
    this.lamp = undefined; // nothing to switch on: it is day
    this.lampOn = false;
    this.on = 0;
    this.pace = 0.75;
    this.light = 1;
    this.turned = 0;
    this.glass.u.uHaze.value = 0.46;
    this.view.open = 0.0015;
    this.front(stage);
  }
  make(look) {
    this.land = new Dawn(look);
    this.room = null;
  }

  sit() {
    const { view } = this;
    const aspect = innerWidth / innerHeight;
    const tall = (this.tall = aspect < 0.86);
    view.focus = tall ? 0.44 : 0.36;
    view.eye.set(0, 0, view.focus);
    view.span = tall ? [0.17, 0.17 / aspect] : [0.25 * aspect, 0.25];
    view.mid = tall ? [-0.022, -0.036] : [-0.012, -0.02];
    view.fine = tall ? 1.6 : 1.3;
    view.lamp = [9, 9, 9];
    const [w, h] = view.span;
    // the opening: a band of wood above for the menu, a deep ledge below for the words
    const px = h / innerHeight;
    const [left, right] = [
      view.mid[0] - w / 2 + (tall ? 0.004 : 0.011),
      view.mid[0] + w / 2 - (tall ? 0.004 : 0.011),
    ];
    const top = view.mid[1] + h / 2 - (tall ? 92 : 88) * px;
    const low = view.mid[1] - h / 2 + (tall ? 0.4 : 0.312) * h;
    this.hole = { left, right, top, low };
    const name = words.name.toUpperCase();
    const rows = tall ? name.split(' ') : [name];
    const wide = tall ? 0.78 : 0.95;
    const gap = (text) => text.split(' ').map((t) => width(t, wide));
    const space = 0.5;
    const long = Math.max(...rows.map((r) => gap(r).reduce((a, b) => a + b + space, -space)));
    const high = Math.min(tall ? 0.034 : 0.052, ((right - left) * (tall ? 0.86 : 0.8)) / long);
    this.finger = high * 0.088;
    const x0 = tall ? (left + right) / 2 - (long * high) / 2 : left + (right - left) * 0.075;
    const y0 = top - (top - low) * (tall ? 0.1 : 0.12) - high;
    this.strokes = rows.flatMap((r, i) => {
      let x = x0 + (tall ? i * 0.018 : 0);
      return r.split(' ').flatMap((t) => {
        const s = lines([{ text: t, x: 0 }], { at: [x, y0 - i * high * 1.34], high, wide, lead: 1.34 });
        x += (width(t, wide) + space) * high;
        return s;
      });
    });
    const tallness = high * (1 + 1.34 * (rows.length - 1));
    const cx = x0 + (long * high) / 2;
    const cy = y0 + high - tallness / 2;
    const puffs = [
      [cx, cy, long * high * 0.72, tallness * 1.1 + 0.03],
      [cx - long * high * 0.3, cy - 0.006, long * high * 0.4, tallness + 0.034],
      [cx + long * high * 0.32, cy + 0.004, long * high * 0.4, tallness + 0.03],
    ];
    this.wet(puffs, top + 0.002, this.finger, { rain: 0.42 });
    this.breath.wipe(this.water.wiped, 0.01);
    this.age = 0;
    this.stand();
  }

  /* what is on our side of the glass: the frame, the ledge, and two friends who have got up early */
  front(stage) {
    this.stuff = stock(stage.look, stage.small);
    const scene = (this.near = new T.Scene());
    this.camera = new T.PerspectiveCamera();
    const sun = new T.DirectionalLight(0xffffff, 5);
    sun.color.setRGB(1, 0.58, 0.28);
    sun.position.set(-0.3, 0.13, -1);
    const sky = new T.HemisphereLight(0xffffff, 0xffffff, 0.28);
    sky.color.setRGB(0.6, 0.62, 0.8);
    sky.groundColor.setRGB(0.4, 0.24, 0.15);
    // light that comes round their edges from the whole bright sky
    const rim = [
      [0.34, [0.5, 0.5, -0.8]],
      [0.5, [-0.6, 0.4, -0.7]],
    ].map(([k, p]) => {
      const l = new T.DirectionalLight(0xffffff, k * 3);
      l.color.setRGB(1, 0.72, 0.52);
      l.position.set(...p);
      return l;
    });
    scene.add(sun, sky, ...rim);
    this.ledge = new T.MeshStandardMaterial({
      color: new T.Color(0.15, 0.088, 0.04),
      metalness: 0.9,
      roughness: 0.46,
    });
    this.frameOf = new T.Group();
    scene.add(this.frameOf);
    this.bot = steward();
    this.dog = porter();
    for (const p of [this.bot, this.dog])
      p.group.traverse((o) => o.isMesh && (o.castShadow = o.receiveShadow = false));
    this.two = new T.Group();
    this.two.add(this.bot.group, this.dog.group);
    scene.add(this.two);
    this.print = stage.look.mat(
      'uniform sampler2D tF;uniform float uDark;void main(){vec4 c=texture2D(tF,vUv);vec3 v=c.rgb/max(c.a,1e-3)*uDark;float m=max(v.r,max(v.g,v.b));v*=m>.34?(.34+.32*(1.-exp((.34-m)/.32)))/m:1.;v=v*(v+.0245786)/(v*(.983729*v+.4329510)+.238081);gl_FragColor=vec4(pow(clamp(v*1.5,0.,1.),vec3(1./2.2)),c.a);}',
      { tF: { value: null }, uDark: { value: 1 } },
    );
    this.print.transparent = true;
  }
  stand() {
    const { hole, view, tall } = this;
    const { wood, brass } = this.stuff;
    for (const o of [...this.frameOf.children]) {
      o.geometry.dispose();
      this.frameOf.remove(o);
    }
    const put = (g, m) => this.frameOf.add(mesh(g, m, { cast: false, receive: false }));
    const [w, h] = view.span;
    const [W, H] = [hole.right - hole.left, hole.top - hole.low];
    const [cx, cy] = [(hole.left + hole.right) / 2, (hole.top + hole.low) / 2];
    const r = tall ? 0.012 : 0.02;
    const wall = new T.Shape();
    const [a, b] = [w * 1.2, h * 1.2];
    for (const [i, p] of [
      [-a, -b],
      [a, -b],
      [a, b],
      [-a, b],
    ].entries())
      i ? wall.lineTo(...p) : wall.moveTo(...p);
    wall.holes.push(
      new T.Path(
        rounded(W, H, r)
          .getPoints(10)
          .map((p) => new T.Vector2(p.x + cx, p.y + cy)),
      ),
    );
    put(new T.ExtrudeGeometry(wall, { depth: 0.012, bevelEnabled: false }), wood);
    const bead = rounded(W + 0.004, H + 0.004, r + 0.002);
    bead.holes.push(rounded(W - 0.0015, H - 0.0015, r - 0.0008));
    put(
      at(
        new T.ExtrudeGeometry(bead, {
          depth: 0.012,
          bevelEnabled: true,
          bevelSize: 0.0012,
          bevelThickness: 0.0012,
          bevelSegments: 3,
          curveSegments: 12,
        }),
        cx,
        cy,
        0.002,
      ),
      brass,
    );
    const deep = tall ? 0.12 : 0.085;
    put(at(box(a * 2, 0.012, deep, 0.003), 0, hole.low - 0.0065, deep / 2 + 0.002), this.ledge);
    put(at(box(a * 2, 0.2, 0.01, 0.002), 0, hole.low - 0.112, deep - 0.004), this.ledge);
    // they stand on the ledge, close to the glass
    const s = tall ? 0.031 : 0.04;
    this.two.scale.setScalar(s);
    this.two.position.set(hole.right - (tall ? 0.05 : 0.088), hole.low - 0.0005, tall ? 0.03 : 0.026);
    this.bot.group.position.set(-0.55, 0, 0);
    this.dog.group.position.set(0.72, 0, 0.1);
    this.dog.group.scale.setScalar(0.88);
  }
  /* they look out until somebody taps them on the shoulder */
  touch(x, y) {
    const [gx, gy] = this.at(x, y);
    const k = this.two.position;
    const away = Math.hypot(gx - k.x, gy - k.y - 0.03);
    if (away > 0.06) return;
    this.turned = 3.2;
    this.stage.sound('hello');
    this.stage.sound('bark', { wait: 0.35 });
    this.stage.redraw();
  }
  friends(dt) {
    const { bot, dog, stage } = this;
    this.turned = Math.max(0, this.turned - dt);
    const back = this.turned > 0;
    const turn = (g, to) => (g.rotation.y += (to - g.rotation.y) * (1 - Math.exp(-dt * 6)));
    turn(bot.group, back ? 0.1 : Math.PI + 0.2);
    turn(dog.group, back ? -0.2 : Math.PI + 0.25);
    bot.pose(back ? 'wave' : 'stand').tick(dt, !stage.calm());
    dog.pose('sit').tick(dt, !stage.calm());
    if (!back) dog.look(0.25, 0.25);
    if (!back) bot.look(-0.2, 0.05);
  }

  step(dt, v) {
    const { stage, land, water, breath } = this;
    this.time += dt;
    this.gone += stage.speed * dt;
    const u = land.uniforms;
    u.uS.value = this.gone;
    u.uT.value = this.time;
    const day = smooth(-0.36, 0.02, v) * 0.8 + 0.2 * smooth(0, 60, this.age);
    u.uDay.value = stage.calm() ? 0.9 : day;
    water.step(dt, stage.speed);
    breath.wipe(water.wiped, dt);
    this.age += dt;
    // the sun is on it: in a minute there is only the name left, and then a trace of the name
    if (this.age > 5 && this.age < 75 && !stage.calm()) breath.clear(dt, 26);
    this.friends(dt);
  }
  draw(dark = 0) {
    const { land } = this;
    this.glass.u.uMist.value.set(0.13, 0.11, 0.125).multiplyScalar(0.35 + 0.65 * land.uniforms.uDay.value);
    this.light = 0.92;
    this.bright = 1 + 7 * land.uniforms.uDay.value; // by day a drop is a small bright picture of the sky
    super.draw(dark);
    // the frame, over it all
    const { r } = this.stage.look;
    const { view, t, camera } = this;
    const { eye, mid, span } = view;
    const near = 0.02;
    const k = near / eye.z;
    camera.position.copy(eye);
    camera.updateMatrixWorld();
    camera.projectionMatrix.makePerspective(
      (mid[0] - span[0] / 2 - eye.x) * k,
      (mid[0] + span[0] / 2 - eye.x) * k,
      (mid[1] + span[1] / 2 - eye.y) * k,
      (mid[1] - span[1] / 2 - eye.y) * k,
      near,
      4,
    );
    camera.projectionMatrixInverse.copy(camera.projectionMatrix).invert();
    r.setRenderTarget(t.front);
    r.setClearColor(0, 0);
    r.clear();
    r.render(this.near, camera);
    r.setClearColor(0, 1);
    this.print.uniforms.tF.value = t.front.texture;
    this.print.uniforms.uDark.value = 1 - 0.7 * dark;
    this.stage.look.blit(this.print, null);
  }
  size(W, H, dpr) {
    if (!super.size(W, H, dpr)) return;
    this.t.front = new T.WebGLRenderTarget(W, H, {
      type: T.HalfFloatType,
      samples: lowPower || W * H > 1.8e6 ? 0 : 4,
    });
  }
}
