/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */

import{TAU,rng}from'/remix/parts/kit/shape.js';


export const near=(a,b,k,dt)=>(dt===0?b:a+(b-a)*Math.min(1,k*dt));
export const rnd=rng(91);

export const settle=(P,x,y,dt,k=2.4)=>{
if(P.held)return;
P.x=near(P.x,x,k,dt);
P.y=near(P.y,y,k,dt);
};

export const spark=(w,x,y,n,v,o={})=>{
for(let i=0;i<n&&w.sparks.length<1500;i++){
const a=rnd()*TAU,
s=v*(0.3+rnd());
w.sparks.push({
x,
y,
vx:Math.cos(a)*s,
vy:Math.sin(a)*s+(o.up||0),
l:1,
life:(o.life||0.5)*(0.5+rnd()),
s:(o.size||0.1)*(0.6+rnd()),
g:o.g??5,
drag:o.drag??1.5,
c:o.c||[3,1.5,0.45],
});
}
};

export const drift=(w,m,dt)=>{
for(const q of m.back||[]){
q.x+=q.v*dt;
const e=w.hx+3;
if(q.x>e)q.x-=2*e;
if(q.x<-e)q.x+=2*e;
}
};

export const scenery=(w,m,fade,lift)=>{
for(const q of m.back||[]){
if(!q.p.tex)w.put(q.p);
const s=q.s/100;
w.light.draw(
q.p,
[s*(q.f||1),0,0,-s,q.x,q.y+(q.bob?Math.sin(w.t*q.bob+q.x)*0.08:0)],
[q.d+lift,0,-(q.t||0)],
fade*(q.o??1),
);
}
};


export function fly(w,b,u,y,span){
const x=Math.sin(u)*span,
v=Math.cos(u);
b.turnTo=v>0?0:Math.PI;
if(!b.held){
b.x=x;
b.y=y+Math.sin(u*3.1)*0.5;
}
b.a=-0.12;
const f=Math.sin(w.t*13+b.ph)*0.9;
b.set('w',f+0.2,60).set('v',-f*0.7+0.6,60);
b.d=0.7+0.5*Math.sin(u*1.7);
}


export function stepSparks(w,dt){
for(let i=w.sparks.length;i--;){
const s=w.sparks[i];
s.l-=dt/s.life;
if(s.l<=0){
w.sparks.splice(i,1);
continue;
}
s.vy-=s.g*dt;
const q=Math.exp(-s.drag*dt);
s.vx*=q;
s.vy*=q;
s.x+=s.vx*dt;
s.y+=s.vy*dt;
}
}

export const litSparks=(w)=>
w.sparks.map((s)=>[s.x,s.y,s.s,0,s.c[0],s.c[1],s.c[2],s.l*s.l*(3-2*s.l)]);
