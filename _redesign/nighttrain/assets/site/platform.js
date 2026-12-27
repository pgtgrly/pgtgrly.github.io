/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// The third stop: the train has halted under a long station roof, and you have stepped out. One enamel board for each talk, each with its own weather.
import * as T from './kit/three.min.js';
import { at, ball, box, can, join, pipe, V } from './kit/geo.js';
import { clamp, mix } from './kit/shape.js';
import { stuff } from './kit/look.js';
import { loaded } from './faces.js';
import { Place } from './place.js';
import { kindOf } from './weather.js';
import { train, SIDE, PITCH, CAR } from './standing.js';
import { boards } from './boards.js';
import { things } from './left.js';

await loaded;

const EDGE = -1.75; // where the platform ends, on the side of our train
const FAR = 2.9; // the other edge
const ROOF = 3.95;

export class Platform extends Place {
  constructor(stage) {
    super(stage);
    this.pace = 0;
    this.sway = 0;
    this.cam.far = 160;
    this.talks = [...document.querySelectorAll('#talks li')].map((li) => ({
      place: li.dataset.place,
      event: li.dataset.event,
    }));
    train(this);
    this.floor();
    this.roof();
    boards(this);
    things(this);
    this.beyond();
    this.lens = {
      ...this.lens,
      exposure: 1.15,
      blur: 0.16,
      focus: 5.5,
      ao: [0.35, 1.1, 26],
      fog: [0.012, 0.016, 0.024, 0.012],
      fogFall: 0.09,
      vignette: 0.8,
      glow: 1.5,
    };
    const hidden = this.signs.map((s) => s.weather.group);
    hidden.forEach((g) => (g.visible = false));
    this.mirror([0.4, 1.7, -1], 1);
    hidden.forEach((g) => (g.visible = true));
  }

  /* the boards hang one behind the other, and all of them can be read from here */
  frame(tall) {
    this.view = tall
      ? {
          at: [0.6, 1.5, 3.4],
          to: [0.6, 1.72, -6],
          fov: 62,
          drift: [0, 0, -1.2],
          turn: [0, 0, 0],
          lean: 0.05,
        }
      : {
          at: [1.4, 1.62, 3.3],
          to: [2.1, 2.02, -6],
          fov: 45,
          drift: [-0.3, 0, -1.3],
          turn: [0, 0, 0],
          lean: 0.08,
        };
    const { at: eye, to, fov } = this.view;
    const n = this.signs.length;
    const half = Math.tan((fov * Math.PI) / 360);
    const wider = innerWidth / innerHeight - 1.6;
    // a long list of talks reaches up to where the first board hangs: then the boards make room for it
    const top = document.querySelector('#talks h2')?.offsetTop ?? innerHeight;
    const crowd = tall ? 0 : clamp((innerHeight * 0.335 + 14 - top) / 60, 0, 1);
    const from = mix(0.52, -0.06, crowd);
    this.clock.visible = !tall || top > innerHeight * 0.42;
    this.signs.forEach((s, i) => {
      // each is as big as the others and hangs as high: only the way to it is longer. Where it should be in the picture says where it hangs
      const t = n < 2 ? 0 : i / (n - 1);
      const away = 4.2 + 2.4 * i;
      const X = tall ? 0.06 - 0.1 * t : from - (from + 0.76) * t ** 0.72 - wider * 0.35;
      const Y = tall
        ? 0.61 - 0.53 * t ** 0.8
        : 0.54 + 0.05 * crowd - mix(0.42, 0.52, crowd) * t ** mix(0.7, 0.5, crowd);
      const d = this.view.at[2] - to[2];
      const [x, y, z] = [
        eye[0] + ((to[0] - eye[0]) / d) * away + X * half * away,
        eye[1] + ((to[1] - eye[1]) / d) * away + Y * half * away,
        eye[2] - away,
      ];
      s.group.position.set(x, 0, z);
      s.hang.position.y = Math.min(y, ROOF - 0.5);
      s.hang.scale.setScalar(tall ? 0.7 : 0.66 - 0.05 * t - 0.13 * crowd);
      s.rods.scale.y = (ROOF + 0.2 - s.hang.position.y) / s.hang.scale.y;
      s.light.position.set(x, s.hang.position.y + 0.82, z + 0.5);
    });
  }

  /* stone and tar, wet. It shows the train and the boards again, upside down and out of breath */
  floor() {
    const tile = this.look.tile({
      size: this.small ? 512 : 1024,
      height:
        'float n=tf(p,6.),g=tf(p,90.);vec2 q=p*vec2(4.,4.);vec2 f=abs(fract(q)-.5);float gap=smoothstep(.485,.47,max(f.x,f.y));h=.02*n+.006*g+.010*gap;id=vec3(n,gap,h21(floor(q)));',
      colour: 'c=mix(vec3(.040,.040,.043),vec3(.105,.100,.094),id.x*.7+id.z*.3)*(.45+.55*id.y);rough=.62;',
      bump: 0.5,
    });
    this.wet = { uPool: { value: [0, 1, 2, 3, 4, 5].map(() => new T.Vector4(0, 0, 0, 0)) } };
    const ground = stuff(tile, {
      map: 'flat',
      scale: 0.42,
      uniforms: this.wet,
      key: 'platform',
      head: 'uniform vec4 uPool[6];',
      extra: `float pool=smoothstep(.40,.62,wn(W*vec3(.9,1.,.55)+3.)*.6+wn(W*3.1)*.25+(1.-h)*.2);
for(int i=0;i<6;i++){vec4 q=uPool[i];vec2 e=(W.xz-q.xy)*vec2(.9,1.35);float in1=smoothstep(1.35,.7,length(e)+.35*wn(W*2.7));if(q.z==1.)pool=max(pool,in1);if(q.z==2.){c=mix(c,vec3(.70,.75,.82),in1);rough=mix(rough,.9,in1);pool*=1.-in1;}if(q.z>2.)pool=mix(pool,pool*.6,in1);}
rough=mix(rough*.8,.045,pool);n=normalize(mix(n,vec3(0.,1.,0.),pool*.94));c*=mix(1.,.45,pool);
vec3 E=normalize(W-cameraPosition),R=reflect(E,n);float fr=.02+.98*pow(1.-max(dot(-E,n),0.),5.);float far=(${SIDE.toFixed(2)}-W.x)/min(R.x,-1e-3);vec3 hit=W+R*far;float bl=.03+far*mix(.35,.055,pool);
float car=mod(7.-hit.z,${CAR.toFixed(1)}),win=(car-2.75+.975)/${PITCH};float z=(fract(win)-.5)*${PITCH};float on=step(0.,win)*step(win,9.)*(.45+.55*fract(sin(floor(win)*91.7+floor((7.-hit.z)/${CAR.toFixed(1)})*37.)*437.5));
float w=smoothstep(.61+bl,.61-bl,abs(z))*smoothstep(.43+bl,.43-bl,abs(hit.y-1.86))*on*step(R.x,0.)*step(far,60.);
glow+=vec3(1.,.56,.24)*w*fr*mix(.35,1.7,pool)*.55;`,
    });
    const g = new T.PlaneGeometry(FAR - EDGE, 90, 1, 1);
    g.rotateX(-Math.PI / 2);
    this.add(g, ground, (FAR + EDGE) / 2, 0, -38).castShadow = false;
    // the edges: a pale line you should stay behind, and then the drop
    const line = new T.MeshStandardMaterial({ color: new T.Color(0.42, 0.4, 0.34), roughness: 0.5 });
    this.add(join([EDGE + 0.34, FAR - 0.34].map((x) => at(box(0.1, 0.006, 90), x, 0.003, -38))), line);
    const stone = new T.MeshStandardMaterial({ color: new T.Color(0.07, 0.068, 0.066), roughness: 0.7 });
    this.add(
      join([
        at(box(0.26, 0.9, 90, 0.02), EDGE + 0.12, -0.44, -38),
        at(box(0.26, 0.9, 90, 0.02), FAR - 0.12, -0.44, -38),
      ]),
      stone,
    );
  }

  /* iron and glass overhead, on a row of columns */
  roof() {
    const iron = (this.iron = new T.MeshStandardMaterial({
      color: new T.Color(0.016, 0.03, 0.028),
      roughness: 0.42,
      metalness: 0.4,
    }));
    const parts = [];
    const x0 = 2.35;
    for (let z = 2.6; z > -58; z -= 4.6) {
      parts.push(
        at(can(0.075, 0.095, ROOF, 14), x0, ROOF / 2, z),
        at(can(0.15, 0.17, 0.42, 14), x0, 0.21, z),
        at(new T.TorusGeometry(0.1, 0.022, 8, 22), x0, 0.5, z, Math.PI / 2),
        at(new T.TorusGeometry(0.1, 0.022, 8, 22), x0, 2.9, z, Math.PI / 2),
      );
      for (const s of [-1, 1])
        parts.push(
          pipe([V(x0, 2.95, z), V(x0 + s * 0.42, 3.45, z), V(x0 + s * 1.15, ROOF - 0.04, z)], 0.03, 8, 14),
          at(new T.TorusGeometry(0.17, 0.018, 8, 26), x0 + s * 0.27, 3.62, z),
        );
      parts.push(at(box(5.6, 0.12, 0.09), 0.62, ROOF, z), at(box(5.6, 0.05, 0.05), 0.62, ROOF - 0.32, z));
      for (let k = 0; k < 8; k++)
        parts.push(at(box(0.03, 0.42, 0.03), -1.85 + k * 0.7, ROOF - 0.16, z, 0, 0, k % 2 ? 0.9 : -0.9));
    }
    for (const x of [-2.05, -0.3, 1.1, 3.35]) parts.push(at(box(0.07, 0.14, 62), x, ROOF + 0.06, -28));
    this.add(join(parts), iron);
    const glass = new T.MeshStandardMaterial({
      color: new T.Color(0.014, 0.017, 0.022),
      roughness: 0.3,
      side: T.DoubleSide,
    });
    this.add(at(new T.PlaneGeometry(5.6, 62), 0.62, ROOF + 0.14, -28, Math.PI / 2), glass);
    // lamps along it
    this.shine = new T.MeshBasicMaterial({ color: new T.Color(8, 5, 2.4) });
    const shades = [];
    const bulbs = [];
    for (let z = 0.3; z > -56; z -= 4.6) {
      shades.push(
        at(new T.ConeGeometry(0.2, 0.13, 26, 1, true), -0.95, 3.28, z),
        at(can(0.01, 0.01, 0.62, 8), -0.95, 3.62, z),
      );
      bulbs.push(at(ball(0.052, 14, 10), -0.95, 3.2, z));
    }
    const s = this.add(join(shades), iron.clone());
    s.material.side = T.DoubleSide;
    const b = this.add(join(bulbs), this.shine);
    b.castShadow = b.receiveShadow = false;
    const warm = [1, 0.64, 0.32];
    this.light(warm, 7, [-0.95, 3.05, 0.3], { shadow: this.small ? 512 : 1024 });
    this.light(warm, 7, [-0.95, 3.05, -4.3]);
    this.light(warm, 12, [-0.95, 3.0, -11.5]);
    this.light(warm, 20, [-0.95, 3.0, -25]);
    this.fill([0.3, 0.4, 0.6], [0.3, 0.2, 0.12], 0.1);
  }

  /* the other side of the tracks: another platform with nobody on it, a signal, and the dark */
  beyond() {
    const dark = new T.MeshStandardMaterial({ color: new T.Color(0.02, 0.021, 0.023), roughness: 0.9 });
    const g = new T.PlaneGeometry(60, 130);
    g.rotateX(-Math.PI / 2);
    this.add(g, dark, 14, -0.92, -50).castShadow = false;
    const steel = new T.MeshStandardMaterial({
      color: new T.Color(0.4, 0.42, 0.46),
      roughness: 0.25,
      metalness: 1,
    });
    this.add(join([3.9, 5.35, 7.6, 9.05].map((x) => at(box(0.07, 0.14, 120), x, -0.8, -50))), steel);
    this.add(
      join([
        at(box(3.4, 0.9, 110), 12.4, -0.44, -52),
        at(box(4.4, 0.12, 100), 12.2, 3.8, -52),
        ...Array.from({ length: 12 }, (_, i) => at(can(0.08, 0.1, 3.9, 8), 12.6, 1.9, 2 - i * 8)),
      ]),
      dark,
    );
    const spots = [];
    for (let i = 0; i < 13; i++) spots.push(at(ball(0.07, 10, 8), 11.6, 3.35, 2 - i * 7));
    const lamps = this.add(join(spots), new T.MeshBasicMaterial({ color: new T.Color(6, 3.6, 1.6) }));
    lamps.castShadow = false;
    this.light([1, 0.62, 0.3], 30, [11.4, 3.2, -12]);
    this.add(
      join([at(can(0.06, 0.06, 4.6, 8), 3.25, 1.4, -19), at(box(0.34, 0.86, 0.2, 0.03), 3.25, 3.6, -19)]),
      dark,
    );
    this.add(
      ball(0.085, 14, 10),
      new T.MeshBasicMaterial({ color: new T.Color(0.3, 5.5, 2.4) }),
      3.25,
      3.4,
      -18.86,
    ).castShadow = false;
  }

  /* a talk on the page is pointed at: its board gets all the light */
  point(i) {
    this.pointed = i;
    this.stage.sound('lamp', { gap: 0.2 });
    this.stage.redraw();
  }
  touch(x, y) {
    if (x < 0) return;
    const hit = this.ray(x, y).intersectObjects(
      this.signs.map((s) => s.hang),
      true,
    )[0];
    const i = hit ? this.signs.findIndex((s) => s.hang === hit.object.parent) : -1;
    if (i >= 0 || this.under !== i) {
      this.under = i;
      if (i >= 0) this.signs[i].push = 1;
      if (i >= 0) this.stage.sound('creak', { gap: 0.4 });
    }
  }
  live(dt) {
    const d = new Date();
    const m = d.getMinutes() + d.getSeconds() / 60;
    this.hands[1].rotation.z = -(m / 60) * Math.PI * 2;
    this.hands[0].rotation.z = -(((d.getHours() % 12) + m / 60) / 12) * Math.PI * 2;
    const t = this.time;
    this.signs.forEach((s, i) => {
      const chosen = this.pointed >= 0 ? this.pointed : this.under;
      s.want = chosen === undefined || chosen < 0 ? 1 : chosen === i ? 1.9 : 0.32;
      s.bright += (s.want - s.bright) * (1 - Math.exp(-dt * 6));
      s.light.intensity = 1.7 * s.bright;
      s.bulb.material.color.setRGB(6 * s.bright, 4.1 * s.bright, 2.1 * s.bright);
      s.push = Math.max(0, (s.push ?? 0) - dt * 0.5);
      if (!this.stage.calm())
        s.hang.rotation.x = 0.006 * Math.sin(t * 1.1 + i * 2) + 0.05 * s.push * Math.sin(t * 5);
      if (!this.stage.calm()) s.weather.step(dt);
      this.wet.uPool.value[i]?.set(
        s.group.position.x,
        s.group.position.z - 0.75,
        { rain: 1, snow: 2 }[kindOf(i)] ?? 3,
        0,
      );
    });
    if (!this.stage.calm())
      this.brolly.rotation.z = 0.75 + 0.05 * Math.sin(t * 0.9) + 0.02 * Math.sin(t * 2.7);
  }
}
