/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */

export const clamp=(v,a=0,b=1)=>Math.min(b,Math.max(a,v));
export const mix=(a,b,t)=>a+(b-a)*t;
export const smooth=(a,b,v)=>{
const t=clamp((v-a)/(b-a));
return t*t*(3-2*t);
};

export const near=(now,goal,speed,dt)=>goal+(now-goal)*Math.exp(-speed*dt);

export function spring(s,goal,stiff,loose,dt){
const w=stiff*6.283;
for(let left=Math.min(dt,0.1);left>0;left-=0.008){
const h=Math.min(0.008,left);
s.by+=(-w*w*(s.at-goal)-2*w*(1-loose)*s.by)*h;
s.at+=s.by*h;
}
return s.at;
}
export function dice(seed){
let s=seed%2147483647||1;
return()=>(s=(s*48271)%2147483647)/2147483647;
}
