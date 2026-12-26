/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// Small loose things: popcorn, salt, pepper, crumbs, leaves. They are thrown, fall, bounce and stay where they land.
import { gl, Program } from './gl.js';
import { NOISE } from './stuff.js';
const V = `layout(location=0) in vec4 aA; layout(location=1) in vec4 aB; uniform vec4 uView; uniform vec2 uOff; out vec2 vQ; flat out vec4 vA,vB; void main(){ vec2 c=vec2(gl_VertexID&1,gl_VertexID>>1)*2.-1.; vQ=c; vA=aA; vB=aB; vec2 p=aA.xy+uOff+c*aA.w; gl_Position=vec4((p-uView.xy)/uView.zw*2.-1.,0.,1.); }`;
// aA: x, y, height, radius   aB: kind, turn, number, how far it is cooked
const F = `in vec2 vQ; flat in vec4 vA,vB; layout(location=0) out vec4 oC; layout(location=1) out vec4 oG; layout(location=2) out vec4 oM; ${NOISE}
vec3 c; float ro,ss,cov;
float shape(vec2 q){ float k=vB.x,id=vB.z; q=rot(vB.y)*q; cov=1.; ss=.2; ro=.5; float l=length(q);
 if(k<.5){ // popcorn: a burst of soft lobes round a brown scrap of husk
  float z=-1.; float a=0.; for(int i=0;i<7;i++){ vec2 r=h2(vec2(id,float(i)*3.1)); float an=(float(i)+r.x*.7)*.8976,d=i==0?0.:.34+.22*r.y,R=i==0?.46:.24+.20*r.x; vec2 o=vec2(cos(an),sin(an))*d; float e=length(q-o)+.05*(vn(q*7.+id+float(i))-.5); if(e<R){ float h=sqrt(R*R-e*e)+(i==0?.10:.0)+r.y*.12; if(h>z){ z=h; a=e/R; } } } if(z<0.){ cov=0.; return 0.; } float cr=smoothstep(.62,1.,a); c=mix(vec3(.90,.83,.66),vec3(.80,.60,.27),cr*.75); vec2 hq=q-(h2(vec2(id,9.))-.5)*.5; float hu=smoothstep(.17,.09,length(hq*vec2(1.,1.6))+.05*vn(q*12.)); c=mix(c,vec3(.36,.13,.025),hu); z-=hu*.10; z+=.07*vn(q*6.+id*3.); ss=.75; ro=mix(.62,.3,hu); return z; }
 if(k<1.5){ // a kernel that did not pop
  float d=length(q*vec2(1.,1.25+.35*q.x)); cov=step(d,.92); c=mix(vec3(.72,.33,.045),vec3(.80,.60,.30),smoothstep(.35,.85,q.x)); ro=.2; ss=.6; return .75*sqrt(max(0.,1.-d*d/.85)); }
 if(k<2.5){ // salt, a flake
  float d=box(q,vec2(.62,.55),.08); cov=step(d,0.); c=vec3(.93); ro=.18; ss=1.; return .55+.3*q.x*(h1(vec2(id))-.5); }
 if(k<3.5){ // pepper
  float d=l+.35*(vn(q*2.6+id)-.5); cov=step(d,.72); c=mix(vec3(.030,.022,.017),vec3(.22,.16,.10),step(.72,vn(q*3.+id*2.))); ro=.6; ss=0.; return .7*sqrt(max(0.,1.-d*d/.52)); }
 if(k<4.5){ // a crumb of something baked
  float d=l+.55*(vn(q*2.1+id)-.5)+.2*(vn(q*6.+id)-.5); cov=step(d,.74); c=mix(vec3(.80,.56,.26),vec3(.40,.17,.045),vn(q*2.+id*5.))*(.7+.5*vn(q*9.)); ro=.75; ss=.5; return .75*sqrt(max(0.,1.-d*d/.56))+.18*vn(q*5.+id); }
 if(k<5.5){ // a parsley leaf
  float a=atan(q.y,q.x),R=.62+.30*cos(a*3.)+.07*cos(a*15.+id); cov=step(l,R); float ve=abs(sin(a*1.5+1.5708)); c=mix(vec3(.030,.135,.012),vec3(.10,.30,.03),.3+.5*vn(q*4.+id)); c=mix(c,vec3(.22,.42,.08),smoothstep(.10,.02,abs(ve))*.6); ro=.38; ss=.7; return .20*vn(q*2.+id)+.1; }
 if(k>6.5){ // a blueberry
  float d=l; cov=step(d,.94); float a=atan(q.y,q.x); float cr=smoothstep(.10,.0,abs(l-.30-.05*cos(a*5.+id))); c=mix(vec3(.030,.040,.105),vec3(.115,.150,.270),smoothstep(.3,.8,fb3(q*2.4+id*9.))); c=mix(c,vec3(.018,.016,.035),cr); ro=.42; ss=.2; return .94+sqrt(max(0.,.89-d*d))-(l<.28?.12:0.); }
 { // burnt
  float d=l+.6*(vn(q*2.3+id)-.5)+.25*(vn(q*7.+id)-.5); cov=step(d,.74); c=vec3(.012,.010,.009)+.03*vn(q*8.); ro=.8; ss=0.; return .6*sqrt(max(0.,1.-d*d/.56))+.3*vn(q*5.+id); } }
void main(){ float R=vA.w,e=.045,h=shape(vQ),v=cov; vec3 cc=c; float r=ro,s=ss; if(v<.5) discard; float a=shape(vQ+vec2(e,0.)); if(cov<.5) a=0.; float b=shape(vQ-vec2(e,0.)); if(cov<.5) b=0.; float d=shape(vQ+vec2(0.,e)); if(cov<.5) d=0.; float f=shape(vQ-vec2(0.,e)); if(cov<.5) f=0.; vec2 g=vec2(a-b,d-f)/(2.*e); g*=min(1.,2.6/max(.001,length(g))); cc=mix(cc,vec3(.012,.010,.009),vB.w); oC=vec4(sqrt(clamp(cc,0.,1.)),1.); oG=vec4(g,vA.z+h*R,1.); oM=vec4(r,0.,s,1.); }`;
export const KIND = { popcorn: 0, kernel: 1, salt: 2, pepper: 3, crumb: 4, leaf: 5, burnt: 6, berry: 7 };
export class Bits {
  constructor(max = 260) {
    this.list = [];
    this.max = max;
    this.p = new Program(V, F);
    this.vao = gl.createVertexArray();
    this.buf = gl.createBuffer();
    gl.bindVertexArray(this.vao);
    gl.bindBuffer(gl.ARRAY_BUFFER, this.buf);
    for (let i = 0; i < 2; i++) {
      gl.enableVertexAttribArray(i);
      gl.vertexAttribPointer(i, 4, gl.FLOAT, false, 32, i * 16);
      gl.vertexAttribDivisor(i, 1);
    }
    gl.bindVertexArray(null);
  }
  add(kind, x, y, z, r, v = [0, 0, 0], more = {}) {
    const b = {
      kind,
      x,
      y,
      z,
      r,
      v,
      a: Math.random() * 6.3,
      w: (Math.random() - 0.5) * 9,
      id: Math.floor(Math.random() * 97),
      burn: 0,
      down: false,
      ...more,
    };
    this.list.push(b);
    if (this.list.length > this.max) this.list.shift();
    return b;
  }
  // floor(x, y, bit) says how high the ground is there; hit(bit, speed) hears about landings and may take the bit away
  run(dt, floor, hit) {
    let n = 0;
    for (const b of this.list) {
      if (!b.down) {
        b.v[2] -= 260 * dt * (b.slow || 1);
        b.x += b.v[0] * dt;
        b.y += b.v[1] * dt;
        b.z += b.v[2] * dt;
        b.a += b.w * dt;
        if (b.z > 10.4) {
          b.z = 10.4;
          b.v[2] = Math.min(b.v[2], 0);
        }
        const f = floor(b.x, b.y, b);
        if (b.z <= f && b.v[2] < 0) {
          const s = -b.v[2];
          b.z = f;
          if (hit && hit(b, s) === false) continue;
          if (s < 26) {
            b.down = true;
            b.v = [0, 0, 0];
          } else {
            b.v[2] = s * 0.34;
            b.v[0] *= 0.55;
            b.v[1] *= 0.55;
            b.w *= 0.5;
          }
        }
      }
      this.list[n++] = b;
    }
    this.list.length = n;
  }
  draw(view, off = [0, 0]) {
    if (!this.list.length) return;
    const s = this.list.slice().sort((a, b) => a.z - b.z),
      f = new Float32Array(s.length * 8);
    s.forEach((b, i) => f.set([b.x, b.y, b.z, b.r, b.kind, b.a, b.id, b.burn], i * 8));
    this.p.use({ uView: view, uOff: off });
    gl.bindVertexArray(this.vao);
    gl.bindBuffer(gl.ARRAY_BUFFER, this.buf);
    gl.bufferData(gl.ARRAY_BUFFER, f, gl.DYNAMIC_DRAW);
    gl.drawArraysInstanced(gl.TRIANGLE_STRIP, 0, 4, s.length);
  }
}
