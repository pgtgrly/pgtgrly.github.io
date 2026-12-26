/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// Real flames: a blue foot, a dark cone round the wick, a bright body with a soft tip. All of them in one go.
import * as T from './kit/three.min.js';
import { light, LIGHT } from './light.js';

const MOST = 40;
export const TALL = 0.46; // how high a good flame stands, units
const WIDE = 0.34; // the card it is drawn on, for that height
const GLOWS = 3.5; // seconds
const FOOT = 0.16; // how much of the card is below the flame

const VERT = `attribute vec4 aAt,aHow;varying vec2 vU;flat varying vec4 vHow;varying float vUnder;uniform float uUnder;
void main(){vU=vec2(position.x,position.y);vHow=aHow;vec3 right=vec3(viewMatrix[0][0],viewMatrix[1][0],viewMatrix[2][0]);
 vec3 p=aAt.xyz+right*position.x*${WIDE.toFixed(3)}*aAt.w*1.25+vec3(0.,1.,0.)*(position.y*${(1 + FOOT).toFixed(3)}-${FOOT.toFixed(3)})*${TALL.toFixed(3)}*aAt.w;
 vUnder=p.y-uUnder;gl_Position=projectionMatrix*viewMatrix*vec4(p,1.);if(aHow.w<=.01)gl_Position=vec4(9.,9.,9.,1.);}`;
// aHow: lean sideways, how wild, a number of its own, how lit
const FRAG = `varying vec2 vU;flat varying vec4 vHow;varying float vUnder;${LIGHT}
float n1(float x){float i=floor(x),f=fract(x);f=f*f*(3.-2.*f);return mix(hash1(vec2(i,vHow.z)),hash1(vec2(i+1.,vHow.z)),f);}
void main(){if(vUnder<0.)discard;float k=vU.y*${(1 + FOOT).toFixed(3)}-${FOOT.toFixed(3)},t=uTime+vHow.z*7.;
 float up=max(k,0.),wild=.25+vHow.y;
 // a slow sway that grows towards the tip, never a blink
 float sway=(n1(t*1.1)-.5)*.10+(n1(t*2.7+k*1.4)-.5)*.07*wild;float x=vU.x*1.25-vHow.x*pow(up,1.7)*.9-sway*up*up;
 float h=(.93+.10*(n1(t*.9+5.)-.5)+.08*wild*(n1(t*4.)-.5))*(1.-.34*min(abs(vHow.x),1.));float y=k/h;
 float w=y<.27?.150*pow(sin(clamp((y+.075)/.345,0.,1.)*1.5708),.72):.150*pow(cos(clamp((y-.27)/.73,0.,1.)*1.5708),1.12);
 float d=abs(x)/max(w,.0035),soft=mix(.16,.42,smoothstep(.2,1.,y)),in1=smoothstep(1.+soft*.5,1.-soft,d)*step(-.075,y)*smoothstep(1.02,.86,y);
 // round the wick it is dark: nothing burns there yet
 float cone=smoothstep(1.,.35,length(vec2(x/.062,(y-.13)/.20)));
 float body=smoothstep(.04,.40,y)*in1,mid=smoothstep(1.,.1,d);
 vec3 gold=mix(vec3(1.,.33,.04),vec3(1.,.70,.30),clamp(mid*1.15*smoothstep(1.05,.55,y),0.,1.));
 vec3 o=gold*body*mix(1.7,8.5,mid*smoothstep(.16,.5,y))*(1.-.80*cone*smoothstep(.45,.15,y));
 // the blue foot is a thin shell: brightest along its edge
 float rim=smoothstep(.35,1.,d)*in1;o+=vec3(.03,.10,.62)*(rim*1.5+.25*in1)*smoothstep(.36,.02,y)*1.5;
 o+=vec3(.5,.12,.03)*cone*in1*.35;float on=smoothstep(.06,.4,vHow.w);
 float a=in1*mix(.25,.95,body);a*=on;o*=on;if(a<.03)discard;
 gl_FragColor=vec4(o,a*.85);}`;

const WICK_VERT = `attribute vec4 aAt,aHow;varying vec3 vN,vP;varying float vUp,vLit,vUnder;uniform float uUnder;void main(){float a=aHow.z*17.;mat2 r=mat2(cos(a),-sin(a),sin(a),cos(a));vec3 p=position;p.xz=r*p.xz;vN=normal;vN.xz=r*vN.xz;vUp=uv.x;vLit=aHow.w;p=aAt.xyz+p*(.6+.4*min(aAt.w,1.));vP=p;vUnder=p.y-uUnder;gl_Position=projectionMatrix*viewMatrix*vec4(p,1.);if(aAt.w<=.02)gl_Position=vec4(9.,9.,9.,1.);}`;
const WICK_FRAG = `varying vec3 vN,vP;varying float vUp,vLit,vUnder;${LIGHT}void main(){if(vUnder<0.)discard;vec3 n=normalize(vN);float t=lump(vP*90.);vec3 o=vec3(.018,.013,.010)*(.5+t)*(lit(vP,n,.4)*.4+uDay*2.);o+=vec3(1.,.20,.03)*smoothstep(.80,1.,vUp+.12*(t-.5))*(3.5*vLit+.5*smoothstep(0.,.2,vLit));gl_FragColor=vec4(o,1.);}`;

export class Flames {
  constructor() {
    this.list = [];
    this.group = new T.Group();
    this.at = new T.InstancedBufferAttribute(new Float32Array(MOST * 4), 4);
    this.how = new T.InstancedBufferAttribute(new Float32Array(MOST * 4), 4);
    for (const a of [this.at, this.how]) a.setUsage(T.DynamicDrawUsage);
    const own = { ...light };
    const add = (flat, vertexShader, fragmentShader, more) => {
      const g = new T.InstancedBufferGeometry();
      g.setIndex(flat.index);
      for (const k of ['position', 'normal', 'uv']) g.setAttribute(k, flat.attributes[k]);
      g.setAttribute('aAt', this.at);
      g.setAttribute('aHow', this.how);
      const m = new T.Mesh(g, new T.ShaderMaterial({ uniforms: own, vertexShader, fragmentShader, ...more }));
      m.frustumCulled = false;
      this.group.add(m);
      return m;
    };
    const card = new T.PlaneGeometry(1, 1);
    card.translate(0, 0.5, 0);
    card.scale(2, 1, 1);
    const bend = new T.CatmullRomCurve3(
      [
        [0, -0.05, 0],
        [0, 0.02, 0],
        [0.004, 0.06, 0],
        [0.022, 0.092, 0.004],
        [0.046, 0.104, 0.006],
      ].map((p) => new T.Vector3(...p)),
    );
    this.wicks = add(new T.TubeGeometry(bend, 14, 0.0095, 6), WICK_VERT, WICK_FRAG, {});
    this.fire = add(card, VERT, FRAG, {
      transparent: true,
      blending: T.CustomBlending,
      blendSrc: T.OneFactor,
      blendDst: T.OneMinusSrcAlphaFactor,
    });
    this.fire.renderOrder = 9;
  }
  // a flame: { x, y, z, size, lean, wild, seed, lit }
  add(flame) {
    const f = {
      x: 0,
      y: -99,
      z: 0,
      size: 1,
      lean: 0,
      wild: 0,
      seed: this.list.length * 0.618 + 0.13,
      lit: 1,
      ...flame,
    };
    this.list.push(f);
    return f;
  }
  draw() {
    let n = 0;
    for (const f of this.list) {
      if (f.size <= 0.02 || f.off) continue;
      this.at.setXYZW(n, f.x, f.y, f.z, f.size * (0.45 + 0.55 * f.lit));
      // a wick that has just gone out goes on glowing for a while
      this.how.setXYZW(
        n,
        f.lean,
        f.wild,
        f.seed,
        Math.max(f.lit, f.put ? 0.055 * Math.max(0, 1 - f.out / GLOWS) : 0),
      );
      n++;
    }
    for (const a of [this.at, this.how]) a.needsUpdate = true;
    for (const m of [this.wicks, this.fire]) m.geometry.instanceCount = n;
  }
}
