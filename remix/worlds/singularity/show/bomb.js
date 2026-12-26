/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */


import{clamp,smooth}from'/remix/parts/kit/shape.js';
import{KIND}from'../glsl/things.js';
import{line,place,seen,sized}from'../space/sight.js';
import{ROPE}from'../glsl/things.js';
import{mul,unit}from'../space/vec.js';

export const FUSE=10;
const FROM=13.5;
const EDGE=2+1e-7;
const PACE=2;
const own=(r)=>((2/3)*r**1.5)/Math.SQRT2;
const WHOLE=own(FROM);

export class Bomb{
on=false;
r=FROM;
t=0;
count=0;
#dir=[0,0,1];
#half=0;
drop(C,L,sx,sy,half){
this.on=true;
this.r=FROM;
this.t=0;
this.count++;
const X=place(C,L,sx,sy,FROM);
this.#dir=unit(X);
this.#half=sized(C,X,half);
}

get clock(){
return((WHOLE-own(this.r))/WHOLE)*FUSE;
}
get outside(){
return((this.t*PACE)/WHOLE)*FUSE;
}
get X(){
return mul(this.#dir,this.r);
}
move(dt){
if(!this.on)return;
this.t+=dt;
for(let j=0;j<4;j++){
const{r}=this;
this.r=Math.max(EDGE,r-((1-2/r)*Math.sqrt(2/r)*dt*PACE)/4);
}
}

thing(whole){
const g=Math.sqrt(Math.max(0,1-2/this.r));
const beat=(0.5+0.5*Math.cos(this.clock*Math.PI*2))**3;
return{
X:this.X,
size:this.#half*smooth(-0.1,0.45,this.t)*whole,
is:[KIND.bomb,0.25+0.75*beat,clamp(0.34+0.72*g),1.05*smooth(0,0.12,g)],
how:[0,0,1,this.clock/FUSE],
};
}

rope(C,L,hand,tight,wide){
const out=new Float32Array(ROPE*4);
const top=mul(this.#dir,this.r+this.#half*0.6);
line(hand,top,ROPE,0.08*(1-tight)).forEach((X,i)=>{
const s=seen(C,L,X)||[9,9];
const g=Math.sqrt(Math.max(0,1-2/Math.hypot(...X)));
out.set([...s,clamp(g*2-0.75),wide],i*4);
});
return out;
}
}
