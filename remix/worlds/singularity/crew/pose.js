/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */

import{clamp}from'/remix/parts/kit/shape.js';
import{add,cross,dot,mul,RX,RY,RZ,times,unit}from'../space/vec.js';


export function reach(a,b,part,to){
let v=add(b,a,-1);
const long=Math.hypot(...v)||1e-6;
const most=part*1.98;
if(long>most){
v=mul(v,most/long);
b=add(a,v);
}
const l=Math.min(long,most);
const along=mul(v,1/l);
const out=unit(add(to,along,-dot(to,along)));
return[add(add(a,v,0.5),out,Math.sqrt(Math.max(0,part*part-(l*l)/4))),b];
}


export const turned=(yaw,pitch,roll)=>times(RY(yaw),times(RX(pitch),RZ(roll)));
export const sideways=(a)=>cross(a,[0,1,0]);


export function ease(pose,want,dt,pace=7){
const k=1-Math.exp(-clamp(dt,0,0.1)*pace);
for(const[name,v]of Object.entries(want)){
const has=pose[name];
if(has===undefined)pose[name]=Array.isArray(v)?[...v]:v;
else if(Array.isArray(v))v.forEach((x,i)=>(has[i]+=(x-has[i])*k));
else pose[name]=has+(v-has)*k;
}
return pose;
}


export const blink=(t,seed)=>{
const a=(t+seed)%4.3;
const b=(t+seed*2)%7.1;
return Math.min(1,Math.abs(a-2)/0.09,Math.abs(b-3)/0.09);
};
