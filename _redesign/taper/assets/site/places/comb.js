/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// The third table: a honeycomb with a light behind it. Press on it and the search runs from cell to cell until it finds the one that it is looking for.
import * as T from '../kit/three.min.js';
import { rng, smooth } from '../kit/shape.js';
import { material } from '../light.js';
import { $, calm, clamp, ease, mix } from '../page.js';
import { Place } from './place.js';

const ACROSS = 0.37; // from one side of a cell to the other
const DEEP = 0.34;
const ROUNDS = 24; // corners of a cell, so that its own six are a little soft
const BEHIND = 0.42; // how far behind the comb the light is
const FAST = 5.2; // units a second that the search runs
const HOLD = 7; // seconds that the found cell stays bright
const KINDS = {
  wide: {
    w: 10.6,
    h: 4.7,
    y: 3.05,
    frame: { at: [0, 2.72, 1.2], pitch: 3.5, wide: 9, high: 5.4, blur: 0.6 },
    rise: 6.2,
    text: 5.1,
    ty: 0.35,
  },
  tall: {
    w: 5.4,
    h: 7.4,
    y: 4.62,
    frame: { at: [0, 4.05, 1.2], pitch: 3.5, wide: 4.2, high: 8.4, blur: 0.5 },
    rise: 8.9,
    text: 3.35,
    ty: 1.08,
  },
};
const KIND = { open: 0, honey: 1, capped: 2 };

// a cell is six-sided with soft corners. r: from the middle to a side
const ring = (r, a) => {
  const k = Math.PI / 3;
  const b = ((((a + k / 2) % k) + k) % k) - k / 2;
  return (r / Math.cos(b)) * 0.82 + r * 1.03 * 0.18;
};
function shell(list) {
  const pos = [];
  const nor = [];
  const deep = [];
  const idx = [];
  list.forEach(([share, z, tilt, d]) => {
    for (let j = 0; j <= ROUNDS; j++) {
      const a = (j / ROUNDS) * Math.PI * 2;
      const r = ring((ACROSS / 2) * share, a);
      pos.push(Math.cos(a) * r, Math.sin(a) * r, z);
      nor.push(-Math.cos(a) * Math.cos(tilt), -Math.sin(a) * Math.cos(tilt), Math.sin(tilt));
      deep.push(d);
    }
  });
  const n = ROUNDS + 1;
  for (let i = 0; i < list.length - 1; i++)
    for (let j = 0; j < ROUNDS; j++) {
      const a = i * n + j;
      idx.push(a, a + n, a + 1, a + 1, a + n, a + n + 1);
    }
  const g = new T.InstancedBufferGeometry();
  g.setIndex(idx);
  g.setAttribute('position', new T.Float32BufferAttribute(pos, 3));
  g.setAttribute('normal', new T.Float32BufferAttribute(nor, 3));
  g.setAttribute('aDeep', new T.Float32BufferAttribute(deep, 1));
  return g;
}

const VERT = `attribute vec4 aCell;attribute float aDeep;varying vec3 vP,vN;varying float vUnder,vDeep;varying vec4 vCell;varying vec2 vQ;uniform float uUnder;
void main(){float a=(aCell.w-.5)*.10;vec3 q=position;q.z+=(aCell.w-.5)*.035;vQ=position.xy;vec4 p=modelMatrix*vec4(q+vec3(aCell.xy,0.),1.);vP=p.xyz;vN=normalize(normal+vec3(a,a*1.7,0.)*.4);vDeep=aDeep;vCell=aCell;vUnder=p.y-uUnder;gl_Position=projectionMatrix*viewMatrix*p;}`;
const HEAD = `varying float vDeep;varying vec4 vCell;varying vec2 vQ;uniform vec4 uLamp,uRead,uWave;uniform vec3 uFound;uniform vec2 uHome;
// how much light comes through from behind at this place, and how far it had to go sideways
vec2 back(vec2 c){float r=length(c-uLamp.xy);float s=uLamp.w/(r*r*1.15+.34);vec2 q=(c-uRead.xy)/uRead.zw;s+=uHome.x*(1.-smoothstep(.55,1.5,length(max(abs(q)-.5,0.))*2.4+max(abs(q.x),abs(q.y))*.35));
 float w=length(c-uWave.xy);s+=uWave.w*2.1*exp(-pow((w-uWave.z)*3.2,2.));s+=.05;return vec2(s,r);}
`;
const WALL = `${HEAD}void main(){if(vUnder<0.)discard;vec3 p=vP,v=normalize(cameraPosition-p),n=normalize(vN);vec3 e=vec3(lump2(p*16.),lump2(p*16.+9.),lump2(p*16.+21.))-.5;n=normalize(n+e*.22);
 vec2 b=back(vP.xy);float found=smoothstep(.02,.0,length(vCell.xy+uHome.y*vec2(0.)-uFound.xy))*uFound.z;
 // the back is one thin leaf; the walls get their light through the wax itself
 float thin=mix(.95,.10,smoothstep(.2,1.,vDeep))+.25*lump(p*7.);vec3 through=exp(-(thin+b.y*.10)*vec3(.42,1.75,5.2));
 vec3 c=vec3(.82,.50,.15)*(.75+.5*vCell.w);vec3 o=through*(b.x+found*3.)*mix(.62,2.3,vDeep*vDeep)*(.7+.6*vCell.w);
 o+=c*(lit(p,n,.35)*.7*(1.-.6*vDeep)+day(n,.4)*(1.-.8*vDeep));o+=gleam(p,n,v,.34,.045)*(1.-.7*vDeep);gl_FragColor=vec4(o,1.);}`;
const HONEY = `${HEAD}void main(){if(vUnder<0.)discard;vec3 p=vP,v=normalize(cameraPosition-p),n=normalize(vN);n=normalize(n+vec3(lump2(p*5.)-.5,lump2(p*5.+7.)-.5,0.)*.10);
 vec2 b=back(vP.xy);float found=smoothstep(.02,.0,length(vCell.xy-uFound.xy))*uFound.z;float edge=length(vQ)/${(ACROSS / 2).toFixed(3)};
 vec3 through=exp(-(.42+.5*vCell.w+.35*edge*edge+b.y*.10)*vec3(.30,1.55,7.));vec3 o=through*(b.x*2.6+found*9.);
 o+=vec3(.20,.06,.006)*lit(p,n,.3)*.6;o+=gleam(p,n,v,.10,.05)*1.6;o+=uDay*pow(max(dot(reflect(-v,n),normalize(uDayAt)),0.),4.)*.6;gl_FragColor=vec4(o,1.);}`;
const LID = `${HEAD}void main(){if(vUnder<0.)discard;vec3 p=vP,v=normalize(cameraPosition-p),n=normalize(vN);float crease=lump2(p*vec3(19.,19.,4.));vec3 e=vec3(lump2(p*13.),lump2(p*13.+9.),0.)-.5;n=normalize(n+e*.30);
 vec2 b=back(vP.xy);float edge=smoothstep(.72,1.,length(vQ)/${(ACROSS / 2).toFixed(3)});vec3 through=exp(-(.30+.16*crease+.2*edge+b.y*.06)*vec3(.35,1.1,3.));
 vec3 c=vec3(.88,.68,.38);vec3 o=through*b.x*1.12*c*1.5*(.86+.2*crease)*(1.-.22*edge);o+=c*(lit(p,n,.4)*.7+day(n,.4));o+=gleam(p,n,v,.42,.045)*.8;gl_FragColor=vec4(o,1.);}`;

export class Comb extends Place {
  constructor(world) {
    super(world, 'job');
    this.set = KINDS[this.kind];
    this.frame = this.set.frame;
    this.lamp = new T.Vector2(-1.6, 0.8);
    this.aim = null;
    this.wave = { t: 99, x: 0, y: 0 };
    this.found = 0;
    this.key = 9;
  }
  plan() {
    this.rise = this.set.rise;
    this.front = 3.1;
    const { set } = this;
    const el = $('[data-pin="job"]');
    this.words = this.pin(el, set.text, [-set.text / 2, set.y, 1.05]);
    this.tallText = this.words.high;
    this.words.o[1] = set.y + set.ty + this.tallText / 2;
  }
  build() {
    const { set, group, world } = this;
    const any = rng(41);
    const box = [set.text / 2 + 0.34, this.tallText / 2 + 0.34];
    const cells = { open: [], honey: [], capped: [] };
    const step = ACROSS * Math.sin(Math.PI / 3);
    const rows = Math.ceil(set.h / step);
    const cols = Math.ceil(set.w / ACROSS);
    const targets = [];
    for (let j = 0; j <= rows; j++)
      for (let i = 0; i <= cols; i++) {
        const x = (i - cols / 2 + (j % 2) * 0.5) * ACROSS;
        const y = set.h / 2 - j * step;
        // a comb hangs down in soft lobes
        const foot =
          -set.h / 2 + 0.55 * (0.5 + 0.5 * Math.cos(x * 1.25 + 0.6)) + 0.35 * (0.5 + 0.5 * Math.cos(x * 2.9));
        if (y < foot) continue;
        const [ax, ay] = [Math.abs(x) / box[0], Math.abs(y - set.ty) / box[1]];
        const under = Math.max(ax, ay) < 1 || Math.hypot(ax, ay) < 1.12 + 0.12 * any();
        const r = any();
        const kind = under
          ? 'capped'
          : r < 0.3 + 0.3 * smooth(0.4, 2.2, y)
            ? 'honey'
            : r > 0.96
              ? 'capped'
              : 'open';
        cells[kind].push(x, y, KIND[kind], any());
        if (
          kind === 'honey' &&
          Math.abs(x) < world.aspect * this.high * 0.42 &&
          y < -set.h * 0.14 &&
          y > -set.h * 0.36
        )
          targets.push([x, y]);
      }
    const target = targets.sort((a, b) => b[0] - a[0])[1] ?? targets[0] ?? [0, 0];
    this.target = target;
    this.own = {
      uLamp: { value: new T.Vector4() },
      uRead: { value: new T.Vector4(0, this.o.y + set.y + set.ty, box[0] * 1.02, box[1] * 1.02) },
      uWave: { value: new T.Vector4(0, 0, 0, 0) },
      uFound: { value: new T.Vector3(target[0], target[1], 0) },
      uHome: { value: new T.Vector2(1, 0) },
    };
    const add = (g, list, frag) => {
      g.setAttribute('aCell', new T.InstancedBufferAttribute(new Float32Array(list), 4));
      g.instanceCount = list.length / 4;
      const m = new T.Mesh(g, material(frag, { uniforms: this.own, vert: VERT, side: T.DoubleSide }));
      m.position.set(0, set.y, 0.85);
      m.frustumCulled = false;
      group.add(m);
    };
    const wall = [
      [1.02, -0.03, 0.9, 0],
      [0.985, 0.006, 1.5, 0],
      [0.93, 0.004, 0.9, 0.02],
      [0.89, -0.03, 0.1, 0.1],
      [0.87, -DEEP * 0.5, 0.05, 0.5],
      [0.85, -DEEP * 0.86, 0.1, 0.82],
      [0.6, -DEEP * 0.98, 1.3, 1],
      [0, -DEEP * 1.04, 1.57, 1],
    ];
    add(shell(wall), [...cells.open, ...cells.honey, ...cells.capped], WALL);
    add(
      shell([
        [0.9, -0.03, 0.5, 0],
        [0.8, -0.055, 1.1, 0],
        [0.45, -0.075, 1.4, 0],
        [0, -0.08, 1.57, 0],
      ]),
      cells.honey,
      HONEY,
    );
    add(
      shell([
        [1, 0.004, 2.2, 0],
        [0.86, 0.022, 1.95, 0],
        [0.5, 0.04, 1.75, 0],
        [0, 0.045, 1.57, 0],
      ]),
      cells.capped,
      LID,
    );
    this.hang();
    const aside = $('.aside', this.el);
    this.pin(
      aside,
      world.tall ? 2.35 : 3.6,
      world.tall ? [-1.6, -0.3, this.front + 0.01] : [-3.5, -0.12, this.front + 0.01],
    );
  }
  // the wooden frame that the bees built it in
  hang() {
    const { set, group, world } = this;
    const wood = world.steps.wood(9, null);
    const bar = (w, h, d, x, y) => {
      const m = new T.Mesh(new T.BoxGeometry(w, h, d), wood);
      m.position.set(x, y, 0.72);
      group.add(m);
    };
    const top = set.y + set.h / 2 + 0.24;
    bar(set.w + 1.2, 0.26, 0.42, 0, top);
    for (const s of [-1, 1]) bar(0.2, top, 0.34, s * (set.w / 2 + 0.22), top / 2);
  }
  // where the pointer is, on the comb
  point(x, y) {
    this.aim = [x, y - this.o.y - this.set.y];
  }
  tap(x, y) {
    if (this.here < 0.6) return false;
    this.wave = { t: 0, x, y: y - this.o.y - this.set.y, told: false };
    this.world.sound('search', this.world.side(x));
    return true;
  }
  // the flame that comes down the wax is the light behind it
  goal() {
    return [this.o.x + this.lamp.x, this.o.y + this.set.y + this.lamp.y, this.o.z + 0.85 - BEHIND];
  }
  streams() {
    const x = this.world.tall ? 0.95 : 1.65;
    return [
      { x, long: 1 },
      { x: x - 0.4, long: 0.36, born: 0.1, lasts: 0.8 },
      { x: x + 0.5, long: 0.6, born: 0, lasts: 0.8, fat: 0.07 },
      { x: x - 1.0, long: 0.7, born: 0.1, lasts: 0.8, fat: 0.075 },
      { x: x + 1.1, long: 0.2, born: 0.1, lasts: 0.5 },
    ].filter((s) => !this.world.tall || s.x > 0.2); // on a phone a heading stands there
  }
  step({ come, go, seen }, dt, time) {
    this.here = Math.min(come, 1 - go);
    if (!seen) return;
    // left alone, the light looks about for itself
    const idle = [
      Math.sin(time * 0.23) * this.set.w * 0.3,
      Math.sin(time * 0.31 + 1) * this.set.h * 0.3 - 0.2,
    ];
    const to = this.aim && !calm() ? this.aim : idle;
    this.lamp.x = ease(this.lamp.x, to[0], dt, this.aim ? 5 : 1.2);
    this.lamp.y = ease(this.lamp.y, to[1], dt, this.aim ? 5 : 1.2);
    const { own, set, wave, target } = this;
    const live = 0.96 + 0.04 * Math.sin(time * 2.3);
    own.uLamp.value.set(
      this.lamp.x,
      this.o.y + set.y + this.lamp.y,
      this.o.z + 0.85 - BEHIND,
      0.78 * live * mix(0.06, 1, smooth(0.86, 0.96, come)),
    );
    own.uRead.value.y = this.o.y + set.y + set.ty;
    own.uHome.value.x = 0.6 * live;
    wave.t += dt;
    const far = wave.t * FAST;
    own.uWave.value.set(
      wave.x,
      this.o.y + set.y + wave.y,
      far,
      wave.t < 3 ? smooth(0, 0.15, wave.t) * (1 - smooth(1.2, 3, wave.t)) : 0,
    );
    const hit = Math.hypot(target[0] - wave.x, target[1] - wave.y) / FAST;
    if (!wave.told && wave.t >= hit && wave.t < 9) {
      wave.told = true;
      this.world.sound('found', this.world.side(target[0]));
    }
    this.found = ease(
      this.found,
      wave.t > hit && wave.t < hit + HOLD ? 1 : clamp(0.16 + 0.05 * Math.sin(time * 1.7)),
      dt,
      wave.t < hit + 1 ? 9 : 1.5,
    );
    own.uFound.value.set(target[0], target[1], this.found);
  }
}
