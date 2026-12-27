/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */

import{clamp}from'/remix/parts/kit/shape.js';
import{onPage}from'./hand.js';

const SPARE=60;
const INKED=0.75;


const spoken=(b,v)=>{
const[x,y]=onPage(v,v.anchor[b.from]());
const[dx,dy]=[x-b.x-b.w/2,y-b.y-b.h/2];
const far=Math.hypot(dx,dy)||1;
const go=Math.max(0,far-40*clamp(v.w/700,0.5,1.4))/far;
return[dx*go,dy*go,1,Math.min(b.w,b.h)*0.17];
};
const carriedOn=(b,last)=>[
last.x+last.w/2-b.x-b.w/2,
last.y+last.h/2-b.y-b.h/2,
1,
Math.min(b.w,b.h)*0.12,
];


export function speak(press,all,{top,high,still}){
const shown=[];
all.forEach((b,i)=>{
if(b.y+b.h<top-SPARE||b.y>top+high+SPARE)return;
const v=b.view;
const busy=b.from&&v?.breathless;

const on=
!b.el.classList.contains('moves')||!v||Boolean(v.ready&&!busy&&(still||v.age>INKED));
if(b.on!==on)b.el.classList.toggle('on',(b.on=on));
if(!on)return;
const tail=
b.linked&&i?carriedOn(b,all[i-1]):v?.ready&&v.anchor?.[b.from]?spoken(b,v):null;
const m=tail?Math.max(b.m,Math.abs(tail[0])-b.w/2+12,Math.abs(tail[1])-b.h/2+12):b.m;
shown.push({...b,tail,m});
});

for(const b of shown)
if(b.linked&&b.tail)press.say({...b,m:Math.max(b.m,Math.abs(b.tail[0]),Math.abs(b.tail[1]))});
for(const b of shown)press.say(b.linked?{...b,tail:null}:b);
}
