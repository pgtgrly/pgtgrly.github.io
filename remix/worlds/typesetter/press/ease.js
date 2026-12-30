/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */

export const TAU=Math.PI*2;
export const clamp=(v,a=0,b=1)=>Math.min(b,Math.max(a,v));
export const mix=(a,b,t)=>a+(b-a)*t;
export const smooth=(v)=>((v=clamp(v)),v*v*(3-2*v));

export const land=(v)=>1-(1-clamp(v))**3;

export function jump(t,high,long=0.42){
if(t<0||t>long*1.5)return 0;
const q=t<long?t/long:(t-long)/(long*0.5);
return 4*q*(1-q)*(t<long?high:high*0.14);
}

export function blink(time,seed=0){
const t=(time+seed*1.7)%3.9;
return t<0.16?Math.sin((t/0.16)*Math.PI):0;
}
