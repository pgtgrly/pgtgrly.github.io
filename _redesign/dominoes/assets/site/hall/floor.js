/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// The floor: strips of maple under lacquer, with the lines of five games painted on it.
import { gl, Program, Target, COVER, cover, buffer, layout, numbers } from '../gpu.js';
import { ROOM, LIGHT, HALL, GLEAM } from './room.js';

import { arcs } from './scuffs.js';

const STRIP = 0.075;
/* the wood and the paint, as something a shader can ask for. p: where on the floor; w: how much floor one look takes in, across and along */
export const GROUND = `
const float STRIP=${STRIP};
vec4 line(vec4 c,vec3 ink,float k){ return vec4(mix(c.rgb,ink,k),max(c.a,k)); }
vec4 lines(vec2 p,vec2 w){ vec4 c=vec4(0.); vec2 v=max(w,vec2(.0015));
  float r=length(p-vec2(.4,-4.6)),wr=max(v.x,v.y*.5);
  c=line(c,vec3(.05,.2,.5),band(p.x,-5.05,-5.,v.x)*.96+band(p.x,5.8,5.85,v.x)*.96);                // basketball, blue
  c=line(c,vec3(.05,.2,.5),band(r,6.7,6.75,wr)*step(-4.6,p.y)*.96);
  c=line(c,vec3(.74,.56,.05),band(p.x,-3.9,-3.86,v.x)+band(p.x,4.7,4.74,v.x)+band(p.y,4.05,4.09,v.y)); // badminton, yellow
  c=line(c,vec3(.72,.7,.64),band(p.y,1.02,1.07,v.y)*band(p.x,-8.2,9.,v.x)+band(p.x,-8.25,-8.2,v.x)*step(p.y,1.07)); // volleyball, white
  c=line(c,vec3(.56,.05,.04),band(p.y,-7.6,-7.55,v.y)+band(p.y,-11.2,-11.15,v.y)*band(p.x,-4.,5.,v.x)); // handball, red
  return c; }
// colour of the bare strips; lean: how each one lies a little crooked
vec3 strips(vec2 p,vec2 w,out vec3 more){ float k=floor(p.x/STRIP),h=hash(vec2(k,1.7)); float s=p.y/(1.5+.9*h)+h*7.,m=floor(s); vec2 id=vec2(k,m);
  float a=hash(id+.31),b=hash(id*1.3+9.); float far=smoothstep(.5,1.4,w.x/STRIP);
  vec3 c=mix(vec3(.50,.300,.145),vec3(.66,.45,.255),mix(a,.5,far)); c=mix(c,vec3(.40,.215,.095),step(.9,b)*.55*(1.-far));
  float seam=pulse(p.x,STRIP,0.,.0011,w.x),end=pulse(s,1.,0.,.0011/2.,w.y/2.); more=vec3(a-.5,b-.5,max(seam,end));
  return c*(1.-.72*max(seam,end)); }
vec3 ground(vec2 p,vec2 w){ vec3 m; vec3 c=strips(p,w,m); vec4 l=lines(p,w); return mix(c,l.rgb,l.a*.93); }
`;

/* the fine things: fibres, flecks, the marks of a thousand trainers. r: grain, g: scuffs, b and a: how the lacquer waves */
const FIBRE = `in vec2 at; out vec4 o;
float hash(vec2 p){ vec3 q=fract(vec3(p.xyx)*.1031); q+=dot(q,q.yzx+33.33); return fract((q.x+q.y)*q.z); }
float round_(vec2 p,vec2 n){ vec2 i=floor(p),f=fract(p); f=f*f*(3.-2.*f); vec2 a=mod(i,n),b=mod(i+1.,n); return mix(mix(hash(a),hash(vec2(b.x,a.y)),f.x),mix(hash(vec2(a.x,b.y)),hash(b),f.x),f.y); }
uniform sampler2D uScuff;
void main(){ vec2 u=at*.5+.5; float g=.5*round_(u*vec2(420.,9.),vec2(420.,9.))+.3*round_(u*vec2(900.,24.)+5.,vec2(900.,24.))+.2*round_(u*vec2(160.,3.)+2.,vec2(160.,3.));
  float ray=smoothstep(.8,.97,round_(u*vec2(700.,300.),vec2(700.,300.)))*.35; float sc=texture(uScuff,u).r; float dull=round_(u*9.,vec2(9.))*.5+.5*round_(u*23.+3.,vec2(23.));
  o=vec4(g-ray*.4,clamp(sc+.35*smoothstep(.45,.95,dull),0.,1.),round_(u*vec2(26.,7.),vec2(26.,7.))*.7+.3*round_(u*vec2(70.,20.)+3.,vec2(70.,20.)),round_(u*vec2(19.,8.)+8.,vec2(19.,8.))*.7+.3*round_(u*vec2(64.,24.)+6.,vec2(64.,24.))); }`;

// Stroke only the texels a shoe actually touches. Work in pixels, not
// normalised coordinates, so even a small floor keeps a soft edge.
function scuffs(size) {
  const data = new Uint8Array(size * size);
  const first = (value) => (value >>> 16) / 65535;
  const last = (value) => (value & 65535) / 65535;
  const fade = (x) => (x <= 0 ? 0 : x >= 1 ? 1 : x * x * (3 - 2 * x));
  const outer = Math.max(1.1, size * 0.0011),
    inner = size * 0.0003;
  for (let i = 0; i < arcs.length; i += 3) {
    const a = first(arcs[i + 1]) * Math.PI * 2;
    const r = last(arcs[i + 1]) * size;
    const cx = first(arcs[i]) * size + Math.cos(a) * r - 0.5;
    const cy = last(arcs[i]) * size + Math.sin(a) * r - 0.5;
    const turn = first(arcs[i + 2]);
    const ink = last(arcs[i + 2]) * 255;
    const steps = Math.ceil(2.25 * turn * r);
    for (let j = 1; j < steps; j++) {
      const t = j / steps - 0.5;
      const x = cx - r * Math.cos(a + turn * t);
      const y = cy - r * Math.sin(a + turn * t);
      const strength = ink * fade((0.5 - Math.abs(t)) * 5);
      for (let row = Math.ceil(y - outer); row <= y + outer; row++) {
        const offset = ((row + size) % size) * size;
        const dy = y - row;
        for (let col = Math.ceil(x - outer); col <= x + outer; col++) {
          const dx = x - col;
          const amount = fade((outer - Math.sqrt(dx * dx + dy * dy)) / (outer - inner));
          const index = offset + ((col + size) % size);
          data[index] = Math.max(data[index], Math.round(strength * amount));
        }
      }
    }
  }
  return data;
}

export class Floor {
  constructor(shade, S = 2048) {
    this.fine = new Target(S, S, { hdr: false, mips: true, repeat: true });
    this.fibre = new Program(COVER, FIBRE);
    this.shape = layout([
      [
        0,
        buffer(new Float32Array([ROOM.x0, ROOM.z0, ROOM.x1, ROOM.z0, ROOM.x0, ROOM.z1, ROOM.x1, ROOM.z1])),
        2,
      ],
    ]);
    this.floor = new Program(
      `layout(location=0) in vec2 a; uniform mat4 uAll; out vec3 vP; void main(){ vP=vec3(a.x,0.,a.y); gl_Position=uAll*vec4(vP,1.); }`,
      `in vec3 vP; out vec4 o; uniform vec3 uEye,uBomb; uniform vec2 uSize; uniform sampler2D uFine,uMirror,uNear;` +
        LIGHT +
        GROUND +
        GLEAM +
        shade +
        `
void main(){ vec2 p=vP.xz,w=abs(dFdx(p))+abs(dFdy(p)); vec3 v=vP-uEye; float far=length(v); v/=far;
  vec3 m; vec3 c=strips(p,w,m); vec2 u=p*vec2(.8,.55)+m.xy*3.; vec4 f=textureGrad(uFine,p*vec2(.8,.55)+floor(m.xy*40.)*.137,dFdx(p)*vec2(.8,.55),dFdy(p)*vec2(.8,.55)),g=texture(uFine,p*.31+.2);
  c*=.80+.42*f.r; vec4 l=lines(p,w); c=mix(c,l.rgb*(.92+.16*f.r),l.a*.95*(1.-.25*smoothstep(.6,.9,g.g))); c*=1.-.16*g.g;
  vec3 n=vec3(0,1,0); vec4 near=texture(uNear,(p-RA.xz)/(RB.xz-RA.xz)); vec2 delta=p-uBomb.xy;
  near.r=max(near.r, uBomb.z*(1.-smoothstep(.0003,.022,dot(delta,delta))));
  float open=1.-.86*near.r;
  float sun=sunny(vP); if(sun>0.)sun*=shade(vP,n,0.); 
  vec3 e=daylight(vP,n)*open+SUNRAD*SUN.y*sun; vec3 d=c*e/3.1416;
  // lacquer: each strip lies a little differently, so a window in it breaks up from board to board
  float calm=1./(1.+far*.12); vec2 t=m.xy*vec2(.010,.004)+((g.ba-.5)*.012+(f.ba-.5)*.004)*calm; n=normalize(vec3(t.x,1.,t.y)); vec3 r=reflect(v,n); r.y=abs(r.y);
  float cs=clamp(dot(-v,n),0.,1.),F=.04+.96*pow(1.-cs,5.); F*=.92-.35*f.g-.2*g.g; float rough=.014+.07*f.g+.03*g.g;
  vec3 far_=gleam(vP,r,rough); vec2 q=gl_FragCoord.xy/uSize+vec2(t.x*1.1,t.y*.5)*.55; float lod=1.2+2.*f.g; vec4 mi=textureLod(uMirror,q,lod)*.4+textureLod(uMirror,q+vec2(0.,.0024),lod+.6)*.3+textureLod(uMirror,q-vec2(0.,.0024),lod+.6)*.3;
  vec3 s=far_*(1.-.45*near.r)*(1.-mi.a)+mi.rgb; vec3 h=normalize(SUN-v); float nh=max(dot(n,h),0.),a2=.0016; s+=SUNRAD*sun*a2/(3.1416*pow(nh*nh*(a2-1.)+1.,2.))*.25*step(0.,dot(SUN,n));
  o=vec4(d*(1.-F)+s*F,far); }`,
    );
  }
  paint() {
    const size = this.fine.w;
    const uScuff = numbers(scuffs(size), size, size, { size: 1 });
    this.fine.into();
    this.fibre.use({ uScuff });
    cover();
    gl.deleteTexture(uScuff);
    gl.deleteProgram(this.fibre.id);
    this.fibre = null;
    this.fine.done();
    const more = gl.getExtension('EXT_texture_filter_anisotropic');
    if (more && size >= 1024) gl.texParameterf(gl.TEXTURE_2D, more.TEXTURE_MAX_ANISOTROPY_EXT, 4);
  }
  draw(values) {
    this.floor.use({ ...values, uFine: this.fine });
    gl.bindVertexArray(this.shape);
    gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
  }
}

/* The walls and windows themselves, and the cube they are photographed into for everything that shines */
export class Hall {
  constructor() {
    const see = LIGHT + GROUND + HALL;
    this.wall = new Program(
      COVER,
      `in vec2 at; out vec4 o; uniform vec3 uEye,uR,uU,uF; uniform vec2 uSize;` +
        see +
        `
void main(){ vec3 d=uF+at.x*uR+at.y*uU; float l=length(d); vec2 blur=vec2(length(uR)*2./uSize.x,length(uU)*2./uSize.y)/l*1.2; vec3 h; vec3 c=hall(uEye,d/l,blur,h); o=vec4(c,distance(h,uEye)); }`,
    );
    this.side = new Program(
      COVER,
      `in vec2 at; out vec4 o; uniform vec3 uX,uY,uZ;` +
        see +
        `
void main(){ vec3 h; vec3 d=normalize(uZ+at.x*uX+at.y*uY); o=vec4(hall(vec3(0.,1.6,-1.),d,vec2(.004),h),1.); }`,
    );
  }
  photograph(size = 512) {
    const t = (this.cube = gl.createTexture());
    gl.bindTexture(gl.TEXTURE_CUBE_MAP, t);
    gl.texStorage2D(gl.TEXTURE_CUBE_MAP, Math.log2(size) + 1, gl.RGBA16F, size, size);
    gl.texParameteri(gl.TEXTURE_CUBE_MAP, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR);
    gl.texParameteri(gl.TEXTURE_CUBE_MAP, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
    const frame = gl.createFramebuffer();
    gl.bindFramebuffer(gl.FRAMEBUFFER, frame);
    gl.viewport(0, 0, size, size);
    const sides = [
      [
        [0, 0, -1],
        [0, -1, 0],
        [1, 0, 0],
      ],
      [
        [0, 0, 1],
        [0, -1, 0],
        [-1, 0, 0],
      ],
      [
        [1, 0, 0],
        [0, 0, 1],
        [0, 1, 0],
      ],
      [
        [1, 0, 0],
        [0, 0, -1],
        [0, -1, 0],
      ],
      [
        [1, 0, 0],
        [0, -1, 0],
        [0, 0, 1],
      ],
      [
        [-1, 0, 0],
        [0, -1, 0],
        [0, 0, -1],
      ],
    ];
    sides.forEach(([uX, uY, uZ], i) => {
      gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_CUBE_MAP_POSITIVE_X + i, t, 0);
      this.side.use({ uX, uY, uZ });
      cover();
    });
    gl.bindTexture(gl.TEXTURE_CUBE_MAP, t);
    gl.generateMipmap(gl.TEXTURE_CUBE_MAP);
    gl.deleteFramebuffer(frame);
    gl.deleteProgram(this.side.id);
    this.side = null;
  }
  draw(values) {
    this.wall.use(values);
    cover();
  }
}
