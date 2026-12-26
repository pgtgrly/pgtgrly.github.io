/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// The breath on the glass: a map of how much there is, wiped by fingers and drips, and the droplets it is made of.
import * as T from './kit/three.min.js';
import { GLSL } from './kit/look.js';
import { rng } from './kit/shape.js';
import { ribbon } from './hand.js';

export const TILE = 0.16; // metres of glass that one square of droplets covers
const LEAST = 103; // three's name for this way of mixing, MinEquation, is not in the small build
const NOISE = `${GLSL.NOISE}float sn(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h21(i),h21(i+vec2(1,0)),f.x),mix(h21(i+vec2(0,1)),h21(i+vec2(1)),f.x),f.y);}`;

/* A square full of droplets that never touch, big ones first, the way they grow by swallowing each other.
   Each point of it says where the middle of its droplet is, how big that is, and a number to tell droplets apart. */
export function droplets(size) {
  const r = rng(77);
  const data = new Uint8Array(size * size * 4);
  const cell = 8;
  const n = size / cell;
  const grid = Array.from({ length: n * n }, () => []);
  const k = size / 1024;
  const wrap = (d) => d - size * Math.round(d / size);
  const free = (x, y, rad) => {
    const [cx, cy] = [Math.floor(x / cell), Math.floor(y / cell)];
    for (let j = -3; j <= 3; j++)
      for (let i = -3; i <= 3; i++)
        for (const o of grid[((cy + j + n) % n) * n + ((cx + i + n) % n)]) {
          const reach = rad + o[2] + 0.12;
          if (wrap(o[0] - x) ** 2 + wrap(o[1] - y) ** 2 < reach * reach) return false;
        }
    return true;
  };
  const sizes = [
    [6.4, 16],
    [5, 60],
    [3.9, 280],
    [3, 1500],
    [2.3, 8000],
    [1.7, 24000],
    [1.25, 42000],
    [0.95, 56000],
  ];
  for (const [rad, tries] of sizes)
    for (let t = 0; t < tries * k * k; t++) {
      const [x, y] = [r() * size, r() * size];
      const R = rad * (0.86 + 0.28 * r());
      if (!free(x, y, R)) continue;
      grid[Math.floor(y / cell) * n + Math.floor(x / cell)].push([x, y, R]);
      const id = 1 + Math.floor(r() * 254);
      const m = Math.ceil(R + 0.5);
      for (let j = -m; j <= m; j++)
        for (let i = -m; i <= m; i++) {
          const [px, py] = [Math.floor(x) + i, Math.floor(y) + j];
          const [dx, dy] = [px + 0.5 - x, py + 0.5 - y];
          if (dx * dx + dy * dy > (R + 0.7) ** 2) continue;
          const o = (((py + size) % size) * size + ((px + size) % size)) * 4;
          data[o] = 128 + dx * 12;
          data[o + 1] = 128 + dy * 12;
          data[o + 2] = R * 24;
          data[o + 3] = id;
        }
    }
  const t = new T.DataTexture(data, size, size, T.RGBAFormat, T.UnsignedByteType);
  t.wrapS = t.wrapT = T.RepeatWrapping;
  t.minFilter = t.magFilter = T.NearestFilter;
  t.needsUpdate = true;
  return t;
}

const PUFFS = 7;
export class Breath {
  /* mid, span: the glass that can be breathed on, in metres; puffs: [x, y, width, height] of each breath; top: the glass above this stays dry */
  constructor(look, { mid, span, size, puffs, top }) {
    this.look = look;
    this.mid = mid;
    this.span = span;
    const map = (w, h, format) =>
      new T.WebGLRenderTarget(w, h, {
        type: T.HalfFloatType,
        format,
        depthBuffer: false,
        minFilter: T.LinearFilter,
        magFilter: T.LinearFilter,
      });
    this.map = map(...size, T.RGBAFormat); // red: how much breath (1 is a good breath), green: the film a finger leaves
    this.home = map(size[0] >> 1, size[1] >> 1, T.RGBAFormat); // the breath before anybody touched it
    this.tracks = map(size[0] >> 1, size[1] >> 1, T.RGBAFormat); // red: where a drop has just run over the outside
    this.camera = new T.OrthographicCamera();
    this.uniforms = { uMid: { value: new T.Vector2(...mid) }, uSpan: { value: new T.Vector2(...span) } };
    const list = Array.from({ length: PUFFS }, (_, i) => new T.Vector4(...(puffs[i] ?? [0, 0, 0, 0])));
    const cloud = look.mat(
      `${NOISE}uniform vec2 uMid,uSpan;uniform vec4 uPuff[${PUFFS}];uniform float uTop;void main(){vec2 p=uMid+(vUv-.5)*uSpan;vec2 w=vec2(sn(p*38.),sn(p*38.+9.))-.5+.5*vec2(sn(p*110.),sn(p*110.+5.))-.25;float s=0.;
for(int i=0;i<${PUFFS};i++){vec4 q=uPuff[i];if(q.z<=0.)continue;float d=length((p+w*.030-q.xy)/q.zw);s=max(s,smoothstep(1.,.45,d)*(.93+.14*sin(float(i)*3.)));}
s*=smoothstep(uTop,uTop-.016,p.y+w.y*.012);s*=.90+.20*sn(p*24.)+.10*sn(p*300.);gl_FragColor=vec4(s,0.,0.,1.);}`,
      { ...this.uniforms, uPuff: { value: list }, uTop: { value: top } },
    );
    look.blit(cloud, this.map);
    look.blit(cloud, this.home);
    this.back = look.mat(
      'uniform sampler2D tHome;uniform float uPart;void main(){gl_FragColor=vec4(texture2D(tHome,vUv).rgb,uPart);}',
      { tHome: { value: this.home.texture }, uPart: { value: 0 } },
    );
    this.back.transparent = true;
    this.owed = 0; // seconds of healing still to be done
    look.r.setRenderTarget(this.tracks);
    look.r.setClearColor(0, 1);
    look.r.clear();
    this.fade = look.mat('uniform float uKeep;void main(){gl_FragColor=vec4(0.,0.,0.,1.-uKeep);}', {
      uKeep: { value: 1 },
    });
    this.fade.transparent = true;
    this.capsules();
  }

  paint(fragmentShader, vertexShader, uniforms) {
    return new T.ShaderMaterial({
      vertexShader,
      fragmentShader,
      uniforms,
      depthTest: false,
      depthWrite: false,
      transparent: true,
      side: T.DoubleSide,
      blending: T.CustomBlending,
      blendEquation: T.AddEquation,
      blendSrc: T.OneFactor,
      blendDst: T.OneMinusSrcAlphaFactor,
    });
  }

  /* the breath closes over whatever was wiped. It is done twice a second: smaller steps than that would be lost in rounding */
  heal(dt, slowness = 80) {
    this.owed += dt;
    if (this.owed < 0.5) return;
    this.back.uniforms.uPart.value = 1 - Math.exp(-this.owed / slowness);
    this.owed = 0;
    this.look.blit(this.back, this.map);
  }

  /* or the glass gets warm, and it goes: the breath first, what the finger left much later */
  clear(dt, slowness = 20) {
    this.owed += dt;
    if (this.owed < 0.4) return;
    this.less ??= Object.assign(
      this.look.mat('uniform vec3 uLess;void main(){gl_FragColor=vec4(uLess,0.);}', {
        uLess: { value: new T.Vector3() },
      }),
      {
        blending: T.CustomBlending,
        blendEquation: T.AddEquation,
        blendSrc: T.ZeroFactor,
        blendDst: 203, // one minus what is drawn, for each colour by itself
        transparent: true,
      },
    );
    const go = 1 - Math.exp(-this.owed / slowness);
    this.less.uniforms.uLess.value.set(go, go * 0.15, go * 0.4);
    this.owed = 0;
    this.look.blit(this.less, this.map);
  }

  /* a finger goes over the glass: strokes, one after the other. It pushes the water aside, so the edges are wetter than before.
     upto: how far along the finger is, in metres, when a stroke is not finished yet */
  write(strokes, radius, upto = 9) {
    const all = strokes.flatMap((s, i) => ribbon(s, radius, i * 3.7 + 1));
    const b = new T.InterleavedBuffer(new Float32Array(all), 6);
    const g = new T.BufferGeometry();
    g.setAttribute('position', new T.InterleavedBufferAttribute(b, 2, 0));
    g.setAttribute('way', new T.InterleavedBufferAttribute(b, 4, 2));
    this.finger ??= this.paint(
      `${NOISE}varying vec4 vW;uniform float uR,uPass,uTo;void main(){float stop=min(vW.z,uTo),u=vW.x,v=vW.y,past=max(max(-u,u-stop),0.)/uR,k=vW.w,end=smoothstep(uR*2.2,0.,vW.z-u);
float lift=smoothstep(uR*3.4,0.,vW.z-u);float d=length(vec2(past,v))*(1.+.20*(sn(vec2(u*75.,k))-.5)+.20*lift);d+=.10*(sn(vec2(u*330.,k+sign(v)*3.))-.5)+.05*(sn(vec2(u*1100.,k*3.+sign(v)))-.5)-.05*end;
float wipe=smoothstep(1.,.88,d);float line=sn(vec2(v*13.+k*3.,u*34.+k))*.6+sn(vec2(v*31.+k,u*60.))*.4;float left=smoothstep(.58,.92,line)*.26*smoothstep(.1,.85,abs(v))*(.4+.6*sn(vec2(u*70.,k)))*(1.+1.8*lift)+.03*sn(vec2(u*200.,v*8.));
if(uPass<.5){float ridge=exp(-pow((d-1.09)/.085,2.))*(.35+.95*sn(vec2(u*520.,k*7.+sign(v)*2.)))*(1.+1.1*end);gl_FragColor=vec4(ridge*.55,0.,0.,ridge*.2);}
else gl_FragColor=vec4(wipe*left,wipe*(.35+.65*line),0.,wipe);}`,
      `attribute vec4 way;varying vec4 vW;uniform vec2 uMid,uSpan;void main(){vW=way;gl_Position=vec4((position.xy-uMid)/uSpan*2.,0.,1.);}`,
      { ...this.uniforms, uR: { value: radius }, uPass: { value: 0 }, uTo: { value: 9 } },
    );
    this.finger.uniforms.uR.value = radius;
    this.finger.uniforms.uTo.value = upto;
    const m = new T.Mesh(g, this.finger);
    m.frustumCulled = false;
    for (const pass of [0, 1]) {
      this.finger.uniforms.uPass.value = pass;
      this.show(m, this.map);
    }
    g.dispose();
  }

  /* what drops clear on their way */
  capsules() {
    this.most = 400;
    const g = new T.InstancedBufferGeometry();
    g.setAttribute('position', new T.Float32BufferAttribute([-1, -1, 0, 1, -1, 0, 1, 1, 0, -1, 1, 0], 3));
    g.setIndex([0, 1, 2, 0, 2, 3]);
    this.lines = new T.InstancedBufferAttribute(new Float32Array(this.most * 4), 4);
    this.wide = new T.InstancedBufferAttribute(new Float32Array(this.most), 1);
    g.setAttribute('line', this.lines);
    g.setAttribute('wide', this.wide);
    this.trail = new T.Mesh(
      g,
      this.paint(
        `uniform float uOut,uDot;varying vec2 vP;varying float vL,vR;void main(){float d=length(vec2(max(0.,max(-vP.x,vP.x-vL)),vP.y)),a=smoothstep(1.05,.72,d/vR);gl_FragColor=uOut>.5?vec4(a,0.,0.,a):vec4(vec2(max(0.,(d-vR)/uDot*.55+.5)),0.,1.);}`,
        `attribute vec4 line;attribute float wide;varying vec2 vP;varying float vL,vR;uniform vec2 uMid,uSpan;uniform float uDot;void main(){float wider=wide*1.1+uDot*1.5;vec2 d=line.zw-line.xy;float l=length(d);d=l>1e-7?d/l:vec2(1.,0.);vP=vec2(position.x>0.?l+wider:-wider,position.y*wider);vL=l;vR=wide;gl_Position=vec4((line.xy+d*vP.x+vec2(-d.y,d.x)*vP.y-uMid)/uSpan*2.,0.,1.);}`,
        { ...this.uniforms, uOut: { value: 0 }, uDot: { value: this.span[0] / this.map.width } },
      ),
    );
    this.trail.frustumCulled = false;
  }
  show(mesh, target) {
    this.stage ??= new T.Scene();
    this.stage.clear();
    this.stage.add(mesh);
    this.look.r.setRenderTarget(target);
    this.look.r.render(this.stage, this.camera);
  }
  wipe(list, dt) {
    for (const out of [0, 1]) {
      if (out && dt > 0) {
        this.fade.uniforms.uKeep.value = Math.exp(-dt / 5);
        this.look.blit(this.fade, this.tracks);
      }
      const some = list.filter((w) => w[5] === out);
      for (let at = 0; at < some.length; at += this.most) {
        const part = some.slice(at, at + this.most);
        part.forEach((w, i) => {
          this.lines.array.set(w.slice(0, 4), i * 4);
          this.wide.array[i] = w[4];
        });
        this.lines.needsUpdate = this.wide.needsUpdate = true;
        this.trail.geometry.instanceCount = part.length;
        this.trail.material.uniforms.uOut.value = out;
        // on the inside the least breath wins, so going over the same place twice does not sharpen its edge into steps
        this.trail.material.blendEquation = out ? T.AddEquation : LEAST;
        this.show(this.trail, out ? this.tracks : this.map);
      }
    }
    list.length = 0;
  }
  dispose() {
    for (const m of [this.map, this.home, this.tracks]) m.dispose();
    this.trail.geometry.dispose();
  }
}
