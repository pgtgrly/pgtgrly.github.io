/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// Clear acrylic. A block is drawn as its outside only; the light inside it (writing on inner sheets, bright cut edges, the lamp under its foot) is followed through the glass, bounce by bounce.
import { HEAD } from './gpu.js';
import { AIR, LENS } from './air.js';
import { PER, READ, numbers } from './city.js';
import { COLUMN, SHAPE } from './engrave.js';
import { DEEP, TALL, WIDE } from './name.js';

const SIMPLE = 170; // from this far on, a block is one pass: no bounces, one sheet of writing

const BOX = `
const vec3 N[6]=vec3[6](vec3(1,0,0),vec3(-1,0,0),vec3(0,1,0),vec3(0,-1,0),vec3(0,0,1),vec3(0,0,-1));
const vec2 Q[6]=vec2[6](vec2(-1,-1),vec2(1,-1),vec2(1,1),vec2(-1,-1),vec2(1,1),vec2(-1,1));
vec3 corner(int v, out vec3 n){ n=N[v/6]; vec2 q=Q[v%6]; vec3 a=abs(n.y)>.5?vec3(0,0,1):vec3(0,1,0), b=cross(a,n); return n+b*q.x+a*q.y; }
`;

const TOWER_VERTEX =
  HEAD +
  LENS +
  BOX +
  `
layout(location=0) in vec4 aPlace; layout(location=1) in vec4 aTall; layout(location=2) in vec4 aText; layout(location=3) in vec4 aLook;
out vec3 vP; flat out vec3 vN, vC, vH, vEdge, vInk; flat out vec4 vTall, vText, vLook; flat out vec2 vBang;
void main(){ vec3 n, c=corner(gl_VertexID,n); vH=vec3(aPlace.z,aTall.y,aPlace.w); vC=vec3(aPlace.x,aTall.x,aPlace.y); vN=n; vTall=aTall; vText=aText; vLook=aLook;
  vEdge=hue(aLook.x,vC.xz); vInk=hue(aLook.y,vC.xz); vBang=vec2(crest(vC.xz),wake(vC.xz)); vP=vC+vec3(c.x*vH.x,(c.y*.5+.5)*vH.y,c.z*vH.z); gl_Position=film(vP); }`;

// uWho: the number of the tower that is being read, uRead: how much it has come to rest, uLine: which line of its text is at the height of the eyes, uMark: the words that were found, from one place in the text to another
const TOWER = (near) =>
  HEAD +
  LENS +
  AIR +
  `
in vec3 vP; flat in vec3 vN, vC, vH, vEdge, vInk; flat in vec4 vTall, vText, vLook; flat in vec2 vBang; layout(location=0) out vec4 o; layout(location=1) out vec4 oFar;
uniform float uRead, uWho, uLine; uniform vec2 uMark;
float seed, tall, mine; vec3 edgeHue, inkHue;

// the light on one wall, at a point q of it: its cut edges, and the thin rules engraved along it
float wall(vec3 q, int a, float g){ float b=a==0?vH.z-abs(q.z):vH.x-abs(q.x), y=q.y; if(a==1){ float c=vH.z-abs(q.z); return cut(b,.16,g)+cut(c,.16,g)+.10*exp(-min(b,c)*.7); }
  float side=cut(b,.16,g), top=cut(tall-y,.16,g), foot=cut(y,.2,g);
  float w=side*(rise(y+vTall.x,tall+vTall.x)+3.2*pulse(y,seed+sign(a==0?q.z:q.x)*2.+float(a),uTime))+1.5*top+.8*foot;
  w+=.040*exp(-b*.9)*rise(y,tall)+.030*exp(-(tall-y)*.45);
  float s=3.1+1.7*fract(seed*7.); w+=.045*cut(abs(fract(y/s)-.5)*s,.05,g)*rise(y,tall)*smoothstep(1.2,1.5,b); w+=.16*cut(b-1.2,.05,g)*rise(y,tall);
  return w*min(1.,.05+min(vH.x,vH.z)*.7); } // a mast is so thin that it is all edge, so it gets less

// the page on the front of the tower that is being read: every line steady, the title and the words that were found brighter
vec3 page(vec2 at, float g){ float row=mod(floor(at.y),vText.z), place=row*${COLUMN.step}.+floor(at.x); float found=step(uMark.x,place)*step(place,uMark.y-.5), any=step(.5,uMark.y);
  float v=ink(at,vText.xyz,g,0.,vBang.y), title=step(row,1.5)*(1.-any); return mix(mix(inkHue,vec3(1.,.86,.62),.35+.3*title),vec3(.75,1.,.42),found)*v*mix(mix(1.5,.75,any)+1.5*title,4.2,found)*uRead; }

// a sheet of writing at the point q
vec3 sheet(vec3 q, int a, float side, float k, float g){ float b=(a==0?q.z:q.x)*side, half_=(a==0?vH.z:vH.x)*(k>.5?vLook.w*.55:vLook.w); float line=vText.w*(k>.5?1.55:1.), sign_=line*${SHAPE.toFixed(4)};
  float speed=vLook.z*(k>.5?-.7:1.)*(a==0?1.3:1.), n=floor(seed+k*3.+float(a)*5.+side*2.); bool still=vLook.z==0.&&k<.1;
  vec2 at=vec2((b+half_)/sign_-1.,(tall-1.-q.y)/line+uTime*speed+(still?0.:hash1(n)*vText.z));
  if(still&&mine>0.){ at.y=(${READ.eye.toFixed(1)}-q.y)/line+uLine+(a==0?31.:0.); if(at.y<0.) return vec3(0.); }
  if(q.y>tall-1.||abs(b)>half_-sign_) return vec3(0.); if(still&&mine>.5&&a==2) return page(at,g/line);
  float v=ink(at,vText.xyz,g/line,abs(speed)*.085,vBang.y);
  return mix(inkHue,edgeHue,k>.5?.75:.0)*v*loud(at.y,n,g/line)*(.30+.9*rise(q.y,tall))*(k>.5?.45:1.); }

void main(){ vec3 E=vec3(uEye.x,uEye.y*uFlip,uEye.z), V=normalize(vP-E), n=vN; float d=length(vP-E); seed=vTall.z; tall=vH.y; edgeHue=vEdge; inkHue=vInk; mine=abs(seed-uWho)<.001?uRead:0.;
  float c=clamp(-dot(V,n),.001,1.), F=.04+.96*pow(1.-c,5.), T=reach(d), g=grain(d);
  vec3 p=vP-vC; int a=abs(n.x)>.5?0:abs(n.y)>.5?1:2;
  vec3 col=${near ? 'around(vP,reflect(V,n),seed)' : 'smoke(reflect(V,n))*1.8'}*F, r=refract(V,n,1./1.49); float clear=1.-F;
  col+=edgeHue*wall(p,a,g/max(c,.25))*1.5;
  float gone=0., over=1.; vec3 tint=vec3(1.); ${near ? 'const int STEPS=3, LAYERS=2;' : 'const int STEPS=1, LAYERS=1;'}
  for(int i=0;i<STEPS;i++){ vec3 iv=inverse_(r), far=max(vec3(0.),(vec3(r.x<0.?-vH.x:vH.x,r.y<0.?0.:tall,r.z<0.?-vH.z:vH.z)-p)*iv); float t=min(far.x,min(far.y,far.z)); int w=t==far.x?0:t==far.y?1:2; float gg=grain(d+(gone)/1.49);
    for(int k=0;k<LAYERS;k++){ vec2 h=vH.xz*(k==1?vLook.w*.55:vLook.w), inv=iv.xz, m=-p.xz*inv, s=abs(inv)*h, t0=m-s, t1=m+s; float in_=max(t0.x,t0.y), out_=min(t1.x,t1.y);
      if(in_<out_){ if(in_>0.&&in_<t){ vec3 q=p+r*in_; int b=t0.x>t0.y?0:2; vec3 s=sheet(q,b,b==0?sign(r.x):-sign(r.z),float(k),gg)*(k==0?1.6:mix(1.6,.06,mine)); if(mine>0.){ if(i==0&&k==0&&b==2) over=mix(1.,.07,mine*smoothstep(tall-.6,tall-1.6,q.y)); else s*=over*mix(1.,.45,mine); } col+=tint*s; }
        if(out_>0.&&out_<t){ vec3 q=p+r*out_; int b=t1.x<t1.y?0:2; col+=tint*sheet(q,b,b==0?sign(r.x):-sign(r.z),float(k)+.25,gg)*mix(.32,.03,mine); } } }
    p+=r*t; gone+=t; col+=tint*edgeHue*exp(-p.y/(tall*.22+4.))*t*.0008;
    if(w==1){ if(r.y<0.){ col+=tint*mix(edgeHue,vec3(1.),.2)*(vTall.x<.5?.30:.04); clear*=.25; } else col+=tint*edgeHue*wall(p,1,gg); break; }
    col+=tint*edgeHue*wall(p,w,gg)*(i==0?.95:.7)*over;
    float ci=abs(w==0?r.x:r.z); if(1.-ci*ci>1./(1.49*1.49)){ if(w==0) r.x=-r.x; else r.z=-r.z; tint*=vec3(.80,.84,.88); clear*=.45; } else break; }
  col*=vTall.w*(1.+5.*vBang.x)*(1.-.55*vBang.y*(1.-mine)); float A=1.-clear*mix(.70,.38,mine); o=vec4(min(col,vec3(60.))*T+smoke(V)*(1.-T)*A,A); oFar=vec4(depth(d)*A,0.,0.,A); }`;

const LETTER_VERTEX =
  HEAD +
  LENS +
  BOX +
  `
layout(location=0) in vec4 aLetter; out vec3 vP; flat out vec3 vC; flat out vec2 vWho; flat out vec3 vN;
void main(){ vec3 n, c=corner(gl_VertexID,n); vec3 h=vec3(${(WIDE / 2).toFixed(1)},${(TALL / 2).toFixed(1)},${DEEP.toFixed(1)}); vN=n; vC=vec3(aLetter.x,0.,aLetter.y); vWho=aLetter.zw; vP=vC+vec3(h.x,h.y,0.)+c*h; gl_Position=film(vP); }`;

const LETTER =
  HEAD +
  LENS +
  AIR +
  `
in vec3 vP; flat in vec3 vC, vN; flat in vec2 vWho; layout(location=0) out vec4 o; layout(location=1) out vec4 oFar; uniform vec4 uText[10]; uniform float uGlow;
const float D=${DEEP.toFixed(1)}; float who, calm; vec3 HOT, CORE;
// from far away the walls speak and the writing is only a glow, so the name is read first; close by it is the other way round
vec3 face(vec2 q, float g){ float s=solid(q,who); float e=cut(s,.34,g); vec3 c=HOT*e*(mix(2.3,3.7,calm)*rise(q.y,SIZE.y)+2.6*pulse(q.y,vWho.y+floor(q.x*.1),uTime)); c+=HOT*.10*exp(s*.55)*rise(q.y,SIZE.y); c+=HOT*.45*cut(s+1.7,.09,g); return c; }
vec3 sheet(vec3 q, float k, float g){ float line=2.9-.35*k, sign_=line*${SHAPE.toFixed(4)}; float speed=k==1.?1.5:k==0.?.45:-2.4; float s=solid(q.xy,who); if(s>-1.7) return vec3(0.);
  vec2 at=vec2(q.x/sign_+k*1.3,(SIZE.y-q.y)/line+uTime*speed); vec4 tx=uText[int(vWho.y+.5)%10]; float v=ink(at,tx.xyz,g/line,abs(speed)*.05,wake(vC.xz))*loud(at.y,who+k*3.,g/line);
  v=mix(v,.034+v*.30,calm*(k==0.?1.:.8)); return (k==0.?CORE:k==1.?mix(HOT,vec3(1.,.55,.16),.45):HOT*vec3(1.,.7,1.5))*v*(.40+.8*rise(q.y,SIZE.y)); }
void main(){ vec3 E=vec3(uEye.x,uEye.y*uFlip,uEye.z), V=normalize(vP-E); who=vWho.x; HOT=hue(0.,vC.xz); CORE=mix(HOT,vec3(1.,.86,.52),.42); vec3 p=vP-vC, n=vN; float flat_=length(V.xy), s=solid(p.xy,who);
  if(abs(n.z)<.5||s>0.){ bool hit=false; for(int i=0;i<40;i++){ s=solid(p.xy,who); if(s<.05){ hit=true; break; } p+=V*max(s,.12)/max(flat_,.02); if(abs(p.z)>D+.01||p.x<-1.||p.x>SIZE.x+1.||p.y<-1.||p.y>SIZE.y+1.) break; } if(!hit) discard; if(abs(n.z)<.5||length(p-(vP-vC))>.2) n=vec3(away(p.xy,who),0.); }
  float d=length(p+vC-E), g=grain(d), T=reach(d*.62), c=clamp(-dot(V,n),.02,1.), F=.04+.96*pow(1.-c,5.); calm=smoothstep(140.,330.,d);
  vec3 col=around(vP,reflect(V,n),vWho.y)*F*1.2, r=refract(V,n,1./1.49); float clear=1.-F;
  if(abs(n.z)>.5) col+=face(p.xy,g)*1.5; else { float e=cut(D-abs(p.z),.30,g); col+=HOT*(e*2.2+.10+.5*(cut(p.z,.12,g)+cut(abs(p.z)-7.5,.12,g)))*rise(p.y,SIZE.y); }
  vec3 tint=vec3(1.); float gone=0.;
  for(int i=0;i<3;i++){ float fr=max(length(r.xy),.02), iz=inverse_(r).z, end=max(0.,((r.z<0.?-D:D)-p.z)*iz), t=0.; bool side=false; vec3 q=p;
    for(int j=0;j<14;j++){ float w=-solid(q.xy,who); if(w<.05&&j>0){ side=true; break; } t+=max(w,.15)/fr; if(t>end){ t=end; break; } q=p+r*t; }
    float gg=grain(d+gone/1.49);
    for(int k=0;k<3;k++){ float z=7.5-7.5*float(k), tk=(z-p.z)*iz; if(tk>0.&&tk<t) col+=tint*sheet(p+r*tk,float(k),gg)*(k==0?2.6:k==1?.55:.30); }
    p+=r*t; gone+=t; col+=tint*HOT*t*.0022*(.30+1.3*exp(-p.y/38.)+.25*smoothstep(110.,150.,p.y));
    if(!side){ col+=tint*face(p.xy,gg)*mix(1.,.55,calm); break; }
    vec3 m=vec3(-away(p.xy,who),0.); float ci=-dot(r,m); col+=tint*HOT*(cut(D-abs(p.z),.30,gg)*1.5+.35*(cut(p.z,.12,gg)+cut(abs(p.z)-7.5,.12,gg)))*rise(p.y,SIZE.y);
    if(1.-ci*ci>1./(1.49*1.49)){ r=reflect(r,m); p+=m*.12; tint*=vec3(.86,.80,.76); clear*=.35; } else break; }
  col*=uGlow*(1.+2.2*crest(vC.xz)); float A=1.-clear*.55; o=vec4(col*T+smoke(V)*(1.-T)*A,A); oFar=vec4(depth(d)*A,0.,0.,A); }`;

export function glass(g, texts, name, most) {
  const { gl, program, use } = g;
  const close = program('towers', TOWER(true), TOWER_VERTEX);
  const simple = program('far towers', TOWER(false), TOWER_VERTEX);
  const letter = program('letters', LETTER, LETTER_VERTEX);
  const data = new Float32Array(most * PER);

  const array = gl.createVertexArray();
  const store = gl.createBuffer();
  gl.bindVertexArray(array);
  gl.bindBuffer(gl.ARRAY_BUFFER, store);
  gl.bufferData(gl.ARRAY_BUFFER, data, gl.DYNAMIC_DRAW);
  for (let i = 0; i < 4; i++) {
    gl.enableVertexAttribArray(i);
    gl.vertexAttribDivisor(i, 1);
  }
  const from = (n) => {
    for (let i = 0; i < 4; i++) gl.vertexAttribPointer(i, 4, gl.FLOAT, false, PER * 4, n * PER * 4 + i * 16);
  };

  const row = gl.createVertexArray();
  const feet = gl.createBuffer();
  gl.bindVertexArray(row);
  gl.bindBuffer(gl.ARRAY_BUFFER, feet);
  gl.bufferData(gl.ARRAY_BUFFER, name.all.length * 16, gl.DYNAMIC_DRAW);
  gl.enableVertexAttribArray(0);
  gl.vertexAttribDivisor(0, 1);
  gl.vertexAttribPointer(0, 4, gl.FLOAT, false, 0, 0);
  const says = new Float32Array(40);
  for (let i = 0; i < 10; i++) {
    const t = texts[(i * 3) % texts.length];
    says.set([t.column * COLUMN.step, t.row, t.rows, 0], i * 4);
  }

  // what is drawn, one after the other, far things first: runs of blocks, rows of letters, and anything else that stands among them
  let order = [];
  return {
    count: () => order.reduce((sum, o) => sum + (o.b ? o.b - o.a : (o.many ?? 0)) * 12, 0),
    // `towers` must be sorted, far ones first; `others` are { past, far, draw(view, mirror) }
    arrange(towers, eye, others = []) {
      gl.bindBuffer(gl.ARRAY_BUFFER, store);
      gl.bufferSubData(gl.ARRAY_BUFFER, 0, numbers(towers, data), 0, towers.length * PER);
      const near = [...name.all].sort(
        (a, b) =>
          Math.abs(b.z - eye[2]) - Math.abs(a.z - eye[2]) ||
          Math.abs(b.x + WIDE / 2 - eye[0]) - Math.abs(a.x + WIDE / 2 - eye[0]),
      );
      gl.bindBuffer(gl.ARRAY_BUFFER, feet);
      gl.bufferSubData(gl.ARRAY_BUFFER, 0, new Float32Array(near.flatMap((l) => [l.x, l.z, l.plan, l.seed])));

      order = [];
      const rows = [...name.rows].sort((a, b) => Math.abs(b - eye[2]) - Math.abs(a - eye[2]));
      const rest = [...others].sort((a, b) => b.past - a.past || b.far - a.far);
      let said = 0;
      let last = null;
      const upTo = (past, far) => {
        while (rest.length && (rest[0].past > past || (rest[0].past === past && rest[0].far > far))) {
          letters(rest[0].past);
          order.push((last = rest.shift()));
        }
      };
      // every row of letters that is farther than this group must be there first
      const letters = (past) => {
        while (rows.length > past) {
          const many = near.filter((l) => l.z === rows[0]).length;
          order.push((last = { letters: said, many }));
          said += many;
          rows.shift();
        }
      };
      towers.forEach((t, i) => {
        const p = t.far > SIMPLE ? simple : close;
        upTo(t.past, t.far);
        letters(t.past);
        if (last?.p === p) last.b = i + 1;
        else order.push((last = { p, a: i, b: i + 1 }));
      });
      upTo(-1, 0);
      letters(0);
    },
    draw(view, mirror) {
      const values = { ...view, uFlip: mirror ? -1 : 1 };
      gl.enable(gl.BLEND);
      gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA);
      gl.enable(gl.CULL_FACE);
      gl.frontFace(mirror ? gl.CW : gl.CCW);
      for (const o of order) {
        gl.depthMask(false);
        if (o.p) {
          use(mirror ? simple : o.p, values);
          gl.bindVertexArray(array);
          gl.bindBuffer(gl.ARRAY_BUFFER, store);
          from(o.a);
          gl.drawArraysInstanced(gl.TRIANGLES, 0, 36, o.b - o.a);
        } else if (o.many) {
          use(letter, values);
          gl.uniform4fv(letter.at.uText, says);
          gl.bindVertexArray(row);
          gl.bindBuffer(gl.ARRAY_BUFFER, feet);
          gl.vertexAttribPointer(0, 4, gl.FLOAT, false, 0, o.letters * 16);
          gl.drawArraysInstanced(gl.TRIANGLES, 0, 36, o.many);
        } else {
          gl.depthMask(true);
          o.draw(values, mirror);
        }
      }
      gl.depthMask(true);
      gl.disable(gl.CULL_FACE);
      gl.disable(gl.BLEND);
    },
  };
}
