/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// The room around the machine, at night: a desk, a wall, a lamp, and the things somebody left there.
import * as T from './kit/three.min.js';
import { box, mesh, join, at } from './kit/geo.js';
import { rng } from './kit/shape.js';
import { matter, dye, turned } from './matter.js';
import { monitor } from './machine.js';
import { Jar } from './jar.js';

const SHADE = { x: 3.35, z: -1.75 }; // where the lamp stands
const GLOW = { front: 46, bulb: 17 }; // how strong the light from the lamp is, on the front of things and on the wall

export class Room {
  constructor(look, tube) {
    this.scene = new T.Scene();
    this.look = look;
    this.face = new T.Vector3(0, tube.h / 2 + 1.1, 0); // the middle of the glass
    this.m = matter(look, tube);
    this.lights();
    this.desk();
    this.scene.add(monitor(tube, this.m, this.face));
    this.shade(tube.w / 2 - 1.6);
    this.things(tube.w / 2 - 1.6);
    this.jar = new Jar(this.m, tube);
    this.scene.add(this.jar.group);
  }

  dispose() {
    const materials = new Set(),
      parts = new Set();
    this.scene.traverse((part) => {
      if (part === this.look.dome) return;
      if (part.geometry) parts.add(part.geometry);
      if (part.material) materials.add(part.material);
      part.shadow?.dispose();
    });
    for (const g of parts) g.dispose();
    for (const m of materials) m.dispose();
  }
  lights() {
    const s = this.scene;
    const sky =
      this.look.dome ??
      this.look.sky({
        extra: `c=vec3(.010,.009,.020)+vec3(.02,.014,.03)*max(d.y,0.);
        vec2 q=vec2(d.x/max(d.z,.01),d.y/max(d.z,.01));float pane=step(.0,d.z)*smoothstep(.55,.53,abs(q.x+1.1))*smoothstep(.62,.60,abs(q.y-.75));
        c+=vec3(.20,.27,.46)*pane*(.35+.65*smoothstep(.42,.5,abs(fract(q.y*7.)-.5)*2.+.1))*.9;
        vec2 hood=vec2(atan(d.x,d.z)-1.18,asin(clamp(d.y,-1.,1.))-.46);float up=(hood.y+.17)/.34;
        c+=mix(vec3(.55,.22,.07),vec3(1.9,1.0,.42),exp(-pow((up-.45)*2.4,2.)))*smoothstep(.03,-.03,abs(hood.x)-mix(.27,.17,up))*smoothstep(.02,-.02,abs(up-.5)*.34-.17);`,
      });
    sky.visible = false;
    s.add(sky);
    s.environment = this.look.envFor('night');
    s.environmentIntensity = 0.55;
    s.background = new T.Color(0.004, 0.0035, 0.008);
    // the lamp's light on the front of things
    const lamp = (this.lamp = new T.SpotLight(new T.Color(1, 0.74, 0.48), GLOW.front, 26, 0.5, 0.9, 1.7));
    lamp.position.set(6.4, 5.6, 6.6);
    lamp.target.position.set(0.6, 1.0, 0.6);
    lamp.castShadow = true;
    lamp.shadow.mapSize.set(1024, 1024);
    lamp.shadow.camera.near = 2;
    lamp.shadow.camera.far = 20;
    lamp.shadow.bias = -0.0006;
    lamp.shadow.normalBias = 0.02;
    lamp.shadow.radius = 4;
    s.add(lamp, lamp.target);
    // the bulb inside the shade, which reaches the wall and the desk
    this.bulb = new T.PointLight(new T.Color(1, 0.55, 0.22), GLOW.bulb, 14, 1.8);
    s.add(this.bulb);
    // night from a window on the left
    const night = new T.DirectionalLight(new T.Color(0.32, 0.45, 0.95), 0.34);
    night.position.set(-6, 5, 5);
    s.add(night);
  }

  desk() {
    const top = mesh(box(26, 0.5, 9, 0.08, 3), this.m.desk);
    top.position.set(0, -0.25, 0.4);
    const wall = mesh(new T.PlaneGeometry(40, 18), this.m.wall, { cast: false });
    wall.position.set(0, 6, -4.0);
    this.scene.add(top, wall);
  }

  // the lamp itself: a round clay foot and a cloth shade with the bulb inside
  shade(aside) {
    const x = SHADE.x + aside;
    this.bulb.position.set(x, 2.95, SHADE.z);
    const foot = turned(
      [
        [0, 0],
        [0.4, 0],
        [0.45, 0.035],
        [0.4, 0.1],
        [0.25, 0.18],
        [0.3, 0.42],
        [0.5, 0.78],
        [0.57, 1.08],
        [0.5, 1.42],
        [0.3, 1.7],
        [0.13, 1.86],
        [0.07, 1.98],
        [0.06, 2.4],
      ],
      { smooth: 72, round: 72 },
    );
    const base = mesh(dye(foot, [0.03, 0.13, 0.16], { rough: 0.2 }), this.m.coat);
    base.position.set(x, 0, SHADE.z);
    const weave = new T.ShaderMaterial({
      side: T.DoubleSide,
      uniforms: { uWarm: (this.warm = { value: 1 }) },
      vertexShader:
        'varying vec3 vP;varying vec2 vT;void main(){vP=position;vT=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
      fragmentShader:
        'varying vec3 vP;varying vec2 vT;uniform float uWarm;void main(){float h=(vP.y-2.15)/1.4,b=exp(-pow((h-.46)*2.3,2.));float w=.92+.08*sin(vT.x*900.)*sin(vP.y*160.);float hem=smoothstep(.0,.03,h)*smoothstep(1.,.97,h);gl_FragColor=vec4(mix(vec3(.42,.13,.03),vec3(1.75,.82,.27),b)*w*(.55+.45*hem)*uWarm,1.);}',
    });
    const cover = new T.Mesh(
      turned([
        [1.0, 2.15],
        [0.985, 2.17],
        [0.62, 3.55],
        [0.61, 3.56],
      ]),
      weave,
    );
    cover.position.copy(base.position);
    this.scene.add(base, cover);
  }

  things(aside) {
    const R = rng(11);
    // a pile of disks with paper labels
    const disks = [];
    const inks = [
      [0.06, 0.065, 0.09],
      [0.5, 0.09, 0.05],
      [0.05, 0.2, 0.34],
      [0.62, 0.44, 0.07],
      [0.07, 0.065, 0.075],
      [0.08, 0.26, 0.17],
    ];
    inks.forEach((ink, i) => {
      const y = 0.03 + i * 0.058;
      const spin = new T.Matrix4().makeRotationY((R() - 0.5) * 0.9);
      const x = -2.95 - aside + (R() - 0.5) * 0.12;
      const z = -1.5 + (R() - 0.5) * 0.12;
      const put = (g) => at(g.applyMatrix4(spin), x, y, z);
      disks.push(dye(put(box(0.9, 0.05, 0.94, 0.012)), ink, { rough: 0.42 }));
      disks.push(
        dye(put(at(box(0.7, 0.052, 0.52, 0.004), 0, 0.001, 0.17)), [0.72, 0.68, 0.58], { rough: 0.8 }),
      );
      disks.push(
        dye(put(at(box(0.44, 0.054, 0.28, 0.006), 0.03, 0, -0.33)), [0.55, 0.55, 0.56], {
          rough: 0.3,
          metal: 0.9,
        }),
      );
    });
    this.scene.add(mesh(join(disks), this.m.paint));
    // a mug of coffee
    const clay = [0.83, 0.27, 0.07];
    const mug = [
      [0, 0.03],
      [0.28, 0.03],
      [0.31, 0.0],
      [0.345, 0.02],
      [0.36, 0.08],
      [0.36, 0.78],
      [0.352, 0.8],
      [0.335, 0.8],
      [0.325, 0.78],
      [0.32, 0.6],
      [0, 0.6],
    ];
    const cup = mesh(
      join([
        dye(turned(mug), clay, { rough: 0.25 }),
        dye(at(new T.TorusGeometry(0.2, 0.05, 14, 32), 0.38, 0.4, 0), clay, { rough: 0.25 }),
        dye(at(new T.CylinderGeometry(0.322, 0.322, 0.01, 40), 0, 0.66, 0), [0.05, 0.022, 0.01], {
          rough: 0.08,
        }),
      ]),
      this.m.coat,
    );
    cup.position.set(2.62 + aside, 0, 1.0);
    cup.rotation.y = 2.4;
    this.scene.add(cup);
  }

  // an old bulb is never quite still
  tick(time) {
    const k = 1 + 0.012 * Math.sin(time * 7.1) + 0.008 * Math.sin(time * 17.3);
    this.lamp.intensity = GLOW.front * k;
    this.bulb.intensity = GLOW.bulb * k;
    this.warm.value = k;
  }
}
