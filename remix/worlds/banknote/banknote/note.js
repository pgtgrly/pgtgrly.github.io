/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */

import{M4,soft}from'./gl.js';

export const root=document.documentElement;
export const $=(s)=>document.querySelector(s);
export const $$=(s)=>[...document.querySelectorAll(s)];
export const query=new URLSearchParams(location.search);
export const still=matchMedia('(prefers-reduced-motion: reduce)').matches||query.has('still');
export const pinned=query.has('u');
export const sparse=root.hasAttribute('data-low-power');
export const visit=new AbortController();
export const any=Math.random;
export const PI=Math.PI;
export const prints=$$('.print');
export const stops=$$('.stop');

export const note={
path:[],
lift:0,
W:0,
H:0,
D:0,
NW:0,
NH:0,
windowWidth:0,
windowHeight:0,
paperScale:1,
ledger:false,
stillInk:false,
tiny:false,
pr:1,
scale:soft&&!pinned?(still?0.91:0.68):1,
t:0,
ready:false,
seed:11+((still||pinned?0:(Date.now()/6e4)|0)%97),
stale:-1,
uNow:0,
uAim:0,
shown:-1,
act:null,
worn:0,
spills:[],
creases:[],
sweep:null,
inked:false,
textOf:'',
again:()=>{},
};
export const tilt=[0,0];
export const lamp=[-0.3,0.5];
export const lens={x:0,y:0,R:100,seen:0,zoom:6,big:0};
export const mode={back:0,uv:0};
export const pose={m:M4.one(),lift:0,bend:[0,0]};
export const HAND={x:0,y:0};

export function toNote(x,y){
const m=pose.m,
X=x-note.W/2,
Y=note.H/2-y,
a=m[0]+(X/note.D)*m[2],
b=m[4]+(X/note.D)*m[6],
c=m[1]+(Y/note.D)*m[2],
d=m[5]+(Y/note.D)*m[6],
ex=X-m[12]-(X/note.D)*m[14],
ey=Y-m[13]-(Y/note.D)*m[14],
k=a*d-b*c||1;
return[(ex*d-b*ey)/k,(a*ey-ex*c)/k];
}
