/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */

import{dwell}from'/remix/parts/dwell.js';
import{SPREADS}from'./spreads.js';
import{w,scene}from'./lamp.js';
import{band,reduced,beside}from'./page.js';
import{state}from'./state.js';
import{clamp}from'/remix/parts/kit/shape.js';


export const pops=[];
export const build=(i)=>{
if(pops[i])return pops[i];
const p=SPREADS[i](w);
p.i=i;
p.group.scale.setScalar(p.S);
p.group.position.set(0,0,p.Z0);
p.group.visible=false;
scene.add(p.group);
pops[i]=p;
return p;
};
export const N=band?1:SPREADS.length;

export const light=1;
const acts=[...document.querySelectorAll('.spread')];


export const step=(i)=>{
if(!acts.length)return 0;
const at=clamp(Math.floor(i),0,acts.length-1),
a=acts[at].offsetTop;
return a+(i-at)*((acts[at+1]?.offsetTop??a)-a);
};
const progress=()=>{
if(!beside())return scrollY/step(1);
const y=scrollY;
for(let i=1;i<acts.length;i++){
const last=step(i)-innerHeight;
if(y<last)return i-1;
if(y<step(i))return i-1+(y-last)/innerHeight;
}
return acts.length-1;
};
export const where=()=>{
if(band)return 0;
const v=state.pin??dwell(progress(),0.3);
return clamp(reduced&&state.pin==null?Math.round(v):v,0,N-1);
};
