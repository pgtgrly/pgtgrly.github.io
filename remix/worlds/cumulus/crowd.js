/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */

import{NUMBERS}from'./vapour.js';
import{dice}from'./cloud/puffs.js';

const SETTLES=2.4;
const DRIFT=0.9;
const COMES=2;
const GOES=1.4;

export class Crowd{
constructor(most,seed=1){
this.most=most;
this.list=new Float32Array(most*NUMBERS);
const r=dice(seed);
this.own=Array.from({length:most},()=>({
late:r(0,0.45),
way:r(0,Math.PI*2),
up:r(-0.05,0.14),
turns:r(0.5,1.5),
}));
this.want=Array.from({length:most},()=>null);
this.free=this.own.map(()=>({x:0,y:0,r:0,seen:0,vx:0,vy:0,wait:0}));
this.count=0;
this.t=0;
}


become(puffs,{at=null,slowly=1}={}){
const wanted=puffs.slice(0,this.most).sort((a,b)=>a[0]-b[0]);
const here=this.free
.map((f,i)=>({f,i}))
.sort((a,b)=>(b.f.seen>0.05)-(a.f.seen>0.05)||a.i-b.i);
const chosen=here.slice(0,wanted.length).sort((a,b)=>a.f.x-b.f.x);
this.want.fill(null);
chosen.forEach(({f,i},k)=>{
const[x,y,r,heat=0,dark=0,flat=1]=wanted[k];
this.want[i]={x,y,r,heat,dark,flat};
if(f.seen<=0.05)
Object.assign(f,{
x:(at?at[0]:x-0.7)+this.own[i].up*2,
y:(at?at[1]:y)+this.own[i].up*3,
r:r*0.4,
vx:0,
vy:0,
});
f.wait=this.own[i].late*slowly;
});
this.count=this.most;
}


burst(x,y,hard){
this.free.forEach((f,i)=>{
const[dx,dy]=[f.x-x,f.y-y];
const d=Math.hypot(dx,dy)+0.15;
f.vx+=(dx/d)*(hard/(0.4+d))*this.own[i].turns;
f.vy+=(dy/d)*(hard/(0.4+d))*this.own[i].turns;
f.wait=Math.max(f.wait,0.55+this.own[i].late);
});
}

step(dt){
this.t+=dt;
for(let i=0;i<this.most;i++){
const f=this.free[i],
w=this.want[i],
o=this.own[i];
f.wait=Math.max(0,f.wait-dt);
const slow=Math.exp(-dt*(f.wait?1.6:4));
f.vx*=slow;
f.vy*=slow;
f.x+=f.vx*dt;
f.y+=f.vy*dt;
if(w&&!f.wait){
const k=1-Math.exp(-dt*SETTLES);
f.x+=(w.x-f.x)*k;
f.y+=(w.y-f.y)*k;
f.r+=(w.r-f.r)*k;
f.seen=Math.min(1,f.seen+dt*COMES);
}else if(!w){
f.seen=Math.max(0,f.seen-dt*GOES);
f.x+=dt*DRIFT*o.turns*0.6;
f.y+=dt*o.up;
f.r+=dt*0.05;
}
}
this.write();
}


settle(){
this.free.forEach((f,i)=>{
const w=this.want[i];
if(w)Object.assign(f,{x:w.x,y:w.y,r:w.r,seen:1,vx:0,vy:0,wait:0});
else f.seen=0;
});
this.write();
}

write(){
const{t}=this;
for(let i=0;i<this.most;i++){
const f=this.free[i],
w=this.want[i],
o=this.own[i];

const sway=0.05*f.r;
const p=this.list,
k=i*NUMBERS;
p[k]=f.x+sway*Math.sin(t*o.turns+o.way);
p[k+1]=f.y+sway*Math.cos(t*o.turns*0.8+o.way);
p[k+2]=f.r;
p[k+3]=o.up*0.5;
p[k+4]=f.seen;
p[k+5]=w?.heat??0;
p[k+6]=w?.dark??0;
p[k+7]=w?.flat??1;
}
}
}
