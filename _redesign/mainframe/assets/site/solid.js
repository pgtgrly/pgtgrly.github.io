/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// Everything that is not a tower: small models, built and lit like the ones in a film studio. A part has a place, a size and a material:
//   paint, metal    lit by the lamps of its place, with soft shadows from the big pieces around it
//   light           shines by itself
//   lit             clear acrylic with light in its edges, the stuff the city is made of: Botch, Fetch and the letters
//   tube            the front of a picture tube, with writing on it
//   clear           a case one can look through
//   screen          a monitor that shows the city
import { HEAD } from './gpu.js';
import { AIR, LENS } from './air.js';
import { SHAPE } from './engrave.js';
import { points } from './shapes.js';

const KIND = { paint: 0, metal: 1, light: 2, lit: 3, tube: 4, clear: 5, screen: 6 };
const LAMPS = 6;
const BOXES = 18;
const PART = 28; // numbers for one part

const VERTEX =
  HEAD +
  LENS +
  `
layout(location=0) in vec3 aIn; layout(location=1) in vec3 aWay;
layout(location=2) in vec4 aX; layout(location=3) in vec4 aY; layout(location=4) in vec4 aZ;
layout(location=5) in vec4 aSize; layout(location=6) in vec4 aCoat; layout(location=7) in vec4 aMore; layout(location=8) in vec4 aSay;
out vec3 vP, vN, vL, vO; flat out mat3 vTurn; flat out vec4 vSize, vCoat, vMore, vSay;
void main(){ vec3 p=aSize.w<0.?aIn*aSize.xyz:aIn*(aSize.xyz-aSize.w)+aWay*aSize.w, n=normalize(aSize.w<0.?aWay/aSize.xyz:aWay);
  vL=p; vO=n; vSize=aSize; vCoat=aCoat; vMore=aMore; vSay=aSay; vTurn=mat3(aX.xyz,aY.xyz,aZ.xyz);
  vP=vec3(dot(aX,vec4(p,1.)),dot(aY,vec4(p,1.)),dot(aZ,vec4(p,1.))); vN=n*vTurn; gl_Position=film(vP); }`;

const FRAGMENT =
  HEAD +
  LENS +
  AIR +
  `
in vec3 vP, vN, vL, vO; flat in mat3 vTurn; flat in vec4 vSize, vCoat, vMore, vSay; layout(location=0) out vec4 o; layout(location=1) out vec4 oFar;
uniform vec4 uLampC[${LAMPS}], uLampU[${LAMPS}], uLampV[${LAMPS}]; uniform vec3 uLampHue[${LAMPS}]; uniform vec4 uBoxC[${BOXES}], uBoxH[${BOXES}]; uniform float uLamps, uBoxes, uIndoors; uniform sampler2D uScreen;

vec3 inBox(vec3 v, int i){ return vec3(v.x*uBoxC[i].w-v.z*uBoxH[i].w,v.y,v.x*uBoxH[i].w+v.z*uBoxC[i].w); }
float off(vec3 p, vec3 h){ vec3 q=abs(p)-h; return length(max(q,0.))+min(max(q.x,max(q.y,q.z)),0.); }

// how much of a lamp can be seen from p: each big piece near the way there takes some
float free_(vec3 p, vec3 l, float far, float size){ float s=1.; for(int i=0;i<int(uBoxes);i++){ vec3 a=inBox(p-uBoxC[i].xyz,i), r=inBox(l,i), h=uBoxH[i].xyz, iv=inverse_(r), m=-a*iv, k=abs(iv)*h; float t0=max(max(m.x-k.x,m.y-k.y),m.z-k.z), t1=min(min(m.x+k.x,m.y+k.y),m.z+k.z);
    if(t1<.06||t0>far) continue; float t=clamp((t0+t1)*.5,.02,far); float d=off(a+r*t,h); s*=smoothstep(-1.,1.,d/(size*t/far+.02)); } return s; }
float corners(vec3 p, vec3 n){ float s=0.; for(int k=1;k<4;k++){ float a=float(k)*.32, d=a; for(int i=0;i<int(uBoxes);i++) d=min(d,off(inBox(p+n*a-uBoxC[i].xyz,i),uBoxH[i].xyz)); s+=(a-max(d,0.))/a*(1.2-.3*float(k)); } return clamp(1.-s*.52,0.,1.); }

// a lamp is a rectangle: exactly as much light as reaches a flat bit of wall, and its picture in a shiny one
vec3 between(vec3 a, vec3 b){ float c=clamp(dot(a,b),-.9995,.9995); return cross(a,b)*acos(c)/sqrt(1.-c*c); }
vec3 lit(vec3 p, vec3 n, vec3 V, vec3 coat, float rough, float metal){ float open=corners(p,n); vec3 r=reflect(V,n); float F=mix(.04,.75,metal); F+=(1.-F)*pow(1.-clamp(-dot(V,n),0.,1.),5.)*(1.-rough*.8);
  vec3 dif=(uIndoors>.5?vec3(.006,.005,.011):smoke(normalize(n+vec3(0.,.25,0.)))*.55+vec3(.004,.002,.009))*open, spec=(uIndoors>.5?vec3(.004,.003,.008):around(p,r,vMore.z))*open;
  for(int i=0;i<int(uLamps);i++){ vec3 C=uLampC[i].xyz-p, U=uLampU[i].xyz, W=uLampV[i].xyz, N=normalize(cross(U,W)); float front=-dot(C,N); if(front<0.&&uLampC[i].w>.5) continue;
    vec3 a=normalize(C-U-W), b=normalize(C+U-W), c=normalize(C+U+W), d=normalize(C-U+W), e=(between(a,b)+between(b,c)+between(c,d)+between(d,a))/6.2832; if(dot(e,C)<0.) e=-e; float far=length(C), size=.5*(length(U)+length(W)); float s=free_(p+n*.03,C/far,far,size);
    dif+=uLampHue[i]*max(0.,dot(e,n)*.9+length(e)*.1)*s;
    float t=dot(C,N)/dot(r,N); if(t>0.){ vec3 q=r*t-C; vec2 u=abs(vec2(dot(q,U)/dot(U,U),dot(q,W)/dot(W,W))), w=rough*t*vec2(1./length(U),1./length(W))+.02; vec2 k=smoothstep(1.+w,max(1.-w,-w*.2),u); spec+=uLampHue[i]*k.x*k.y/((1.+w.x)*(1.+w.y))*s; } }
  return coat*dif*(1.-metal*.85)+spec*F*mix(vec3(1.),coat*1.6,metal); }

// clear acrylic with light in it: it gathers at the edges, along one thread through the middle, and in the rules that are cut round it
vec3 within(vec3 V, float g, out float clear){ vec3 v=normalize(vTurn*V), n=normalize(vO), h=vSize.xyz, w=vCoat.rgb; float c=clamp(-dot(v,n),.02,1.), s=min(h.x,min(h.y,h.z)), rnd=max(vSize.w,s*.06), F=.04+.96*pow(1.-c,5.); clear=1.-F;
  vec3 pale=mix(w,vec3(1.,.97,.9),.45), col=(around(vP,reflect(V,normalize(vN)),vMore.z)*1.2+uDawn*vec3(.10,.05,.04))*(F+.03); col+=w*(pow(1.-c,2.2)*1.05+.035);
  vec3 p=vL, r=refract(v,n,1./1.35), tint=vec3(1.); vec3 A=h.y>=h.x&&h.y>=h.z?vec3(0,1,0):h.x>=h.z?vec3(1,0,0):vec3(0,0,1);
  vec3 x=cross(r,A); float thread=abs(dot(p,x))/max(length(x),.08); col+=pale*cut(thread,s*.05,g)*1.0+w*exp(-thread/s*3.)*.20;
  for(int i=0;i<2;i++){ vec3 iv=inverse_(r), far=max(vec3(0.),(sign(r)*h-p)*iv); float t=min(far.x,min(far.y,far.z)); p+=r*t; col+=tint*w*t/s*.028; vec3 a=max(h-abs(p),0.); float lo=min(a.x,min(a.y,a.z)), hi=max(a.x,max(a.y,a.z)), mid=a.x+a.y+a.z-lo-hi;
    float e=mid/(rnd*.55); col+=tint*(pale*exp(-e*e)*.95+w*exp(-mid/(s*.5))*.13); float y=dot(p,A), st=s*.62; col+=tint*w*.55*cut(abs(fract(y/st+.5)-.5)*st,s*.018,g);
    if(t==far.x) r.x=-r.x; else if(t==far.y) r.y=-r.y; else r.z=-r.z; tint*=.55; }
  if(vSay.z>0.&&abs(vO.x)>.7){ float line=h.y*1.25, sg=line*${SHAPE.toFixed(4)}; vec2 at=vec2((-vL.z*sign(vO.x)+h.z*.86)/sg,.5+(h.y*.1-vL.y)/line+.0); if(at.y>0.&&at.y<1.&&at.x>0.&&at.x<vSay.w) col+=vec3(.75,1.,.42)*2.6*ink(at,vSay.xyz,g/line,0.,0.); }
  return col*vMore.x; }

// writing on a picture tube: rows of glowing dots, the newest at the foot
vec3 tube(vec3 V, float g){ vec2 u=vL.xy/vSize.xy; float line=2.*vSize.y/vSay.w, sg=line*${SHAPE.toFixed(4)}; vec2 at=vec2((vL.x+vSize.x*.88)/sg,(vSize.y-vL.y)/line+floor(uTime*(1.1+.5*hash1(vMore.z)))); float v=ink(at,vSay.xyz,g/line,0.,wake(vP.xz))*step(at.x,40.)*step(u.y,vMore.w*2.-1.)*smoothstep(1.,.9,max(abs(u.x),abs(u.y)));
  float scan=.72+.28*cos(vL.y/line*6.2832*7.); vec3 w=vCoat.rgb; float fade=1.-.45*dot(u,u)*.6; return (w*(.085+.03*sin(uTime*.7+vMore.z))+w*v*1.7*mix(scan,.8,smoothstep(.05,.16,g/line)))*fade*vMore.x+around(vP,reflect(V,normalize(vN)),vMore.z)*.05; }

void main(){ vec3 E=vec3(uEye.x,uEye.y*uFlip,uEye.z), V=normalize(vP-E), n=normalize(vN); float d=length(vP-E), g=grain(d), A=1., T=uIndoors>.5?1.:reach(d); int kind=int(vCoat.w+.5); vec3 col;
  if(kind<2) col=lit(vP,n,V,vCoat.rgb,vMore.y,kind==1?1.:0.)+vCoat.rgb*vMore.x;
  else if(kind==2){ col=vCoat.rgb*vMore.x; if(vMore.y<0.) A=0.; }
  else if(kind==3){ float clear; col=within(V,g,clear); A=1.-clear*.24; }
  else if(kind==4) col=tube(V,g);
  else if(kind==6){ vec2 u=vL.xy/vSize.xy*1.02, e=smoothstep(1.02,.985,abs(u)); vec3 c=texture(uScreen,u*.5+.5).rgb; col=c*c*(1.9+1.2*c)*e.x*e.y*vMore.x*(.90+.10*cos(vL.y*160.)*smoothstep(.02,.008,g))+vec3(.004,.004,.006); }
  else { float c=clamp(-dot(V,n),.02,1.), F=.04+.96*pow(1.-c,5.); vec3 a=vSize.xyz-abs(vL); float lo=min(a.x,min(a.y,a.z)), hi=max(a.x,max(a.y,a.z)), mid=a.x+a.y+a.z-lo-hi; col=around(vP,reflect(V,n),vMore.z)*F*1.3+vCoat.rgb*(cut(mid,.05+vSize.w*.4,g)*vMore.x+.03+.25*pow(1.-c,3.)); A=.10+.8*F; }
  o=vec4(A==0.?col*T:col*T+smoke(V)*(1.-T)*A,A); oFar=vec4(depth(d)*A,0.,0.,A); }`;

const flat = (list, size, each) => {
  const out = new Float32Array(size * 4);
  list.forEach((l, i) => out.set(each(l), i * 4));
  return out;
};

// lamps: { at, u, v, hue, both } where u and v reach from the middle to two of its sides. boxes: { at, half, turn }, the pieces that throw shadows
export function lights(lamps, boxes) {
  const hues = new Float32Array(LAMPS * 3);
  lamps.forEach((l, i) => hues.set(l.hue, i * 3));
  if (lamps.length > LAMPS || boxes.length > BOXES) throw new Error('too many lamps or shadows');
  return {
    uLamps: lamps.length,
    uLampC: flat(lamps, LAMPS, (l) => [...l.at, l.both ? 0 : 1]),
    uLampU: flat(lamps, LAMPS, (l) => [...l.u, 0]),
    uLampV: flat(lamps, LAMPS, (l) => [...l.v, 0]),
    uLampHue: hues,
    uBoxes: boxes.length,
    uBoxC: flat(boxes, BOXES, (b) => [...b.at, Math.cos(b.turn ?? 0)]),
    uBoxH: flat(boxes, BOXES, (b) => [...b.half, Math.sin(b.turn ?? 0)]),
  };
}

export function solids({ gl, program, use }) {
  const paint = program('models', FRAGMENT, VERTEX);
  const { data: shape, from } = points();
  const shapes = gl.createBuffer();
  gl.bindBuffer(gl.ARRAY_BUFFER, shapes);
  gl.bufferData(gl.ARRAY_BUFFER, shape, gl.STATIC_DRAW);

  // a number of parts that are drawn together: { shape, m, half, round, coat, kind, glow, rough, seed, extra, say }
  return function group(most, dark = lights([], [])) {
    const data = new Float32Array(most * PART);
    const array = gl.createVertexArray();
    const store = gl.createBuffer();
    gl.bindVertexArray(array);
    gl.bindBuffer(gl.ARRAY_BUFFER, shapes);
    for (const i of [0, 1]) {
      gl.enableVertexAttribArray(i);
      gl.vertexAttribPointer(i, 3, gl.FLOAT, false, 24, i * 12);
    }
    gl.bindBuffer(gl.ARRAY_BUFFER, store);
    gl.bufferData(gl.ARRAY_BUFFER, data, gl.DYNAMIC_DRAW);
    for (let i = 2; i < 9; i++) {
      gl.enableVertexAttribArray(i);
      gl.vertexAttribDivisor(i, 1);
    }
    let runs = [];
    return {
      lights: dark,
      get size() {
        return runs.reduce((sum, r) => sum + (from[r.shape].count / 3) * (r.b - r.a), 0);
      },
      set(parts) {
        if (parts.length > most) throw new Error(`${parts.length} parts, room for ${most}`);
        runs = [];
        parts.forEach((p, i) => {
          const m = p.m;
          // Pack directly into the persistent instance buffer. No temporary array per part.
          const k = i * PART;
          for (let j = 0; j < 3; j++) {
            const a = k + j * 4,
              b = j * 3;
            data[a] = m[b];
            data[a + 1] = m[b + 1];
            data[a + 2] = m[b + 2];
            data[a + 3] = m[9 + j];
          }
          data.set(p.half, k + 12);
          data[k + 15] = p.round ?? 0;
          data.set(p.coat, k + 16);
          data[k + 19] = KIND[p.kind ?? 'paint'];
          data[k + 20] = p.glow ?? 0;
          data[k + 21] = p.rough ?? 0.5;
          data[k + 22] = p.seed ?? 1;
          data[k + 23] = p.extra ?? 0;
          if (p.say) data.set(p.say, k + 24);
          else data.fill(0, k + 24, k + 28);
          const shape = p.shape ?? 'box';
          if (runs.at(-1)?.shape === shape) runs.at(-1).b = i + 1;
          else runs.push({ shape, a: i, b: i + 1 });
        });
        gl.bindBuffer(gl.ARRAY_BUFFER, store);
        gl.bufferSubData(gl.ARRAY_BUFFER, 0, data, 0, parts.length * PART);
      },
      relamp(rods, start) {
        for (let i = 0; i < rods.length; i++) data[(i + start) * PART + 20] = rods[i].part.glow;
        gl.bindBuffer(gl.ARRAY_BUFFER, store);
        gl.bufferSubData(gl.ARRAY_BUFFER, start * PART * 4, data, start * PART, rods.length * PART);
      },
      draw(values) {
        if (!runs.length) return;
        use(paint, { uIndoors: 0, ...values, ...this.lights });
        gl.bindVertexArray(array);
        gl.bindBuffer(gl.ARRAY_BUFFER, store);
        for (const r of runs) {
          for (let i = 0; i < 7; i++)
            gl.vertexAttribPointer(i + 2, 4, gl.FLOAT, false, PART * 4, r.a * PART * 4 + i * 16);
          gl.drawArraysInstanced(gl.TRIANGLES, from[r.shape].first, from[r.shape].count, r.b - r.a);
        }
      },
    };
  };
}
