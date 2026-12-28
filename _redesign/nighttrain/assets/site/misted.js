/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// The windows of the dining car: warm inside and cold outside, so they have steamed up. Somebody draws in the steam with a finger, and lights go by behind the lines.
import * as T from './kit/three.min.js';
import { GLSL } from './kit/look.js';
import { drawn } from './kit/geo.js';
import { loops } from './marks.js';

const [W, H] = [768, 448];
const clear = (x, w, h) => {
  x.fillStyle = '#ff00ff';
  x.fillRect(0, 0, w, h);
};
// The outer panes never carry a drawing and can share one pixel of steam.
const mist = drawn(1, 1, clear, { data: true, mips: false });

export class Misted {
  /* wide, high: the pane in metres. mark: how big a drawing is, against the height of the pane */
  constructor({ wide, high, lamps = [], mark = 0.74, at = [0.5, 0.5] }) {
    Object.assign(this, { mark, at });
    this.map = mist;
    this.app = null;
    this.paths = [];
    this.u = {
      tMap: { value: this.map },
      uS: { value: 0 },
      uBlur: { value: 0.02 },
      uFog: { value: 1 },
      uDark: { value: 1 },
      uSize: { value: new T.Vector2(wide, high) },
      uSeed: { value: 0 },
      uLamps: {
        value: Array.from(
          { length: 3 },
          (_, i) => new T.Vector4(...(lamps[i] ?? [0, 0, 0]), lamps[i] ? 1 : 0),
        ),
      },
    };
    this.mesh = new T.Mesh(
      new T.PlaneGeometry(wide, high),
      new T.ShaderMaterial({
        uniforms: this.u,
        vertexShader:
          'varying vec2 vQ;varying vec3 vW;void main(){vQ=uv;vec4 w=modelMatrix*vec4(position,1.);vW=w.xyz;gl_Position=projectionMatrix*viewMatrix*w;}',
        fragmentShader: `${GLSL.NOISE}uniform sampler2D tMap;uniform float uS,uBlur,uFog,uDark,uSeed;uniform vec2 uSize;uniform vec4 uLamps[3];varying vec2 vQ;varying vec3 vW;
float sn(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h21(i),h21(i+vec2(1,0)),f.x),mix(h21(i+vec2(0,1)),h21(i+vec2(1)),f.x),f.y);}
// lights a long way off, in three rows, each drawn out by its own speed
vec3 lights(vec2 p,float soft){vec3 c=mix(vec3(.010,.015,.026),vec3(.018,.026,.044),smoothstep(-.4,.5,p.y));
for(int k=0;k<3;k++){float f=float(k),far=1.+f*1.5,each=.55+.25*f;float x=p.x*far+uS*(.55-.16*f)+f*7.;float i=floor(x/each);for(int j=-1;j<=1;j++){float n=i+float(j);vec3 r=h23(vec2(n,f*3.+uSeed));if(r.z>.62)continue;vec2 d=vec2((x-(n+.2+.6*r.x)*each)/far,p.y-(-.20+.13*f+.16*(r.y-.5)));
float R=.012/far+soft,w=R+uBlur/far;d.x=max(abs(d.x)-w*.6,0.)*1.;float a=smoothstep(R,R*.55,length(d))*.012*.012/(R*w)*2.;vec3 t=r.z<.36?vec3(1.,.52,.18):r.z<.50?vec3(.75,.88,1.):vec3(1.,.72,.42);c+=t*a*(1.5+3.*r.x);}}return c;}
void main(){vec2 p=(vQ-.5)*uSize;vec4 t=texture2D(tMap,vQ);float drawing=t.r,wet=t.g;
// the steam is thinner where the glass is warm, in the middle of the pane
float n=sn(p*5.+uSeed*9.)*.6+sn(p*13.)*.4;vec2 e=abs(vQ-.5)*2.;float edge=max(e.x,e.y);float fog=clamp(.62+.30*uFog+.25*(n-.5)-.22*(1.-edge)*(1.4-uFog),0.,1.)*drawing;
vec3 V=normalize(vW-cameraPosition),R=reflect(V,vec3(0.,0.,1.));vec3 clear=lights(p,.004),soft=lights(p,.085)*1.5;
// what the steam is made of: grains that catch the room
float g=sn(p*430.)*.6+sn(p*220.)*.4;vec3 room=vec3(.13,.098,.066)*(.55+.45*smoothstep(-.5,.5,-p.y));vec3 c=mix(clear,soft+room*(.62+.40*g)*(.55+.45*uFog),fog);
// a line of drops along the lower side of every stroke
c+=vec3(.55,.40,.24)*wet*step(.62,sn(p*170.))*.55;
for(int i=0;i<3;i++){vec3 l=uLamps[i].xyz-vW;float k=max(dot(R,normalize(l)),0.);c+=uLamps[i].w*vec3(1.,.60,.27)*(pow(k,900.)*1.1*(1.-fog*.9)+pow(k,40.)*.030);}
gl_FragColor=vec4(c*mix(1.,uDark,.75*(1.-fog*.7)),1.);}`,
      }),
    );
  }
  /* somebody starts to draw this app's picture */
  draw(app, { now = false } = {}) {
    this.app = app;
    this.paths = app ? loops(app, 1.4) : [];
    this.long = this.paths.map((p) =>
      p.reduce((s, q, i) => s + Math.hypot(q[0] - p.at(i - 1)[0], q[1] - p.at(i - 1)[1]), 0),
    );
    this.total = this.long.reduce((a, b) => a + b, 0);
    this.done = now ? 1 : 0;
    this.u.uFog.value = now ? 1 : 1.3;
    this.paint(this.done);
  }
  paint(part) {
    if (this.map === mist) {
      const k = Math.min(innerWidth, innerHeight) < 600 ? 0.5 : 1;
      this.map = drawn(W * k, H * k, clear, { data: true, mips: false });
      this.map.ctx.scale(k, k);
      this.u.tMap.value = this.map;
    }
    this.lastPaint = part;
    const size = H * this.mark;
    const [cx, cy] = [W * this.at[0], H * (1 - this.at[1])];
    let left = part * this.total;
    this.map.repaint((x) => {
      clear(x, W, H);
      const stroke = (pts, upto, dx, dy, style, width) => {
        x.strokeStyle = style;
        x.lineWidth = width;
        x.lineCap = x.lineJoin = 'round';
        x.beginPath();
        let gone = 0;
        for (let i = 0; i <= pts.length; i++) {
          const q = pts[i % pts.length];
          const w = pts[Math.max(0, i - 1)];
          const l = i ? Math.hypot(q[0] - w[0], q[1] - w[1]) : 0;
          if (gone + l > upto) break;
          gone += l;
          x[i ? 'lineTo' : 'moveTo'](cx + q[0] * size + dx, cy - q[1] * size + dy);
        }
        x.stroke();
      };
      this.paths.forEach((p, i) => {
        const upto = Math.min(this.long[i], left);
        left -= upto;
        if (upto <= 0) return;
        // red: steam left, green: beads of water
        stroke(p, upto, 0, 4, 'rgb(200,255,255)', 25);
        stroke(p, upto, 0, 0, 'rgb(18,0,255)', 19);
      });
    });
  }
  step(dt, { moved, dark = 0, fast = 24 }) {
    this.u.uS.value += moved;
    this.u.uDark.value = 1 - dark;
    this.u.uBlur.value = fast * 0.0016;
    this.u.uFog.value += (1 - this.u.uFog.value) * (1 - Math.exp(-dt * 0.5));
    if (this.done >= 1 || !this.total) return false;
    const was = this.done;
    this.done = Math.min(1, this.done + dt / Math.min(1.4, 0.62 + this.total * 0.12));
    if (this.done === 1 || this.done - this.lastPaint > 1 / 58) this.paint(this.done);
    return was < 1;
  }
}
