/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */



export const H=0.048;
export const W=0.024;
export const D=0.0075;
export const PITCH=0.03;
export const FAR=10;
export const ENDS=9;
const FINE=48;

const TOUCH=Math.asin((PITCH-D)/H);
const leaning=(b)=>b+Math.asin((PITCH*Math.cos(b)-D)/H);

const tip=(k)=>TOUCH*(0.3*k+0.7*k*k);

function last(s){
if(s<=1)return tip(s);
const k=Math.min(1,(s-1)/1.7);
const flat=Math.PI/2;
if(k<1)return TOUCH+(flat-TOUCH)*(0.55*k+0.45*k*k*k);
const q=Math.min(1,(s-2.7)/1.6);
return flat-0.05*4*q*(1-q);
}

export function lean(s,e){
if(s<=0)return 0;
const front=Math.floor(s);
const ends=front>=e;
let a=ends?last(s-e):tip(s-front);
for(let i=Math.min(ends?e:front,24);i>0;i--)a=leaning(a);
return a;
}
export const table={w:FAR*FINE,h:ENDS+1};
export function filled(){
const out=new Float32Array(table.w*table.h);
for(let e=0;e<table.h;e++)
for(let i=0;i<table.w;i++)
out[e*table.w+i]=lean((i/(table.w-1))*FAR,e===ENDS?99:e);
return out;
}
