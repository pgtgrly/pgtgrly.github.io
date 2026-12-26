/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */

export const root=document.documentElement,
query=new URLSearchParams(location.search),
canvas=document.querySelector('.table'),
$=(s,e=document)=>e.querySelector(s),
$$=(s,e=document)=>[...e.querySelectorAll(s)];

export const calm=matchMedia('(prefers-reduced-motion: reduce)').matches,
pinned=query.has('u'),
still=query.has('still'),
quiet=calm||still||pinned;

export const TAU=Math.PI*2,
RAD=Math.PI/180,
clamp=(v,a=0,b=1)=>Math.min(b,Math.max(a,v)),
mix=(a,b,t)=>a+(b-a)*t,

ss=(a,b,v)=>{
const t=clamp((v-a)/(b-a));
return t*t*(3-2*t);
},

ease=(k,d)=>1-Math.exp(-d*k);
