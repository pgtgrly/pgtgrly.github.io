/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */

import{calm,clamp,mix,pinned,smooth,stops}from'./page.js';

export const pin={v:pinned};
let tops=[];
let L=null;
const ends=()=>tops.length-1;
export function lengthen(plan){
L=plan;
stops.forEach((el,k)=>el.style.setProperty('--over',`${plan.at[k].over}px`));
tops=stops.map((el)=>el.getBoundingClientRect().top+scrollY);
}

export function where(){
if(pin.v!==null)return pin.v;
let k=0;
while(k<ends()&&scrollY>=tops[k+1]-1)k++;
if(k===ends())return k;
const y=scrollY-tops[k];
const long=tops[k+1]-tops[k];

const rest=0.13*(long-L.at[k].over);
const hold=L.at[k].over+rest;
if(calm)return k+(y>(hold+long-rest)/2?1:0);
return k+clamp((y-hold)/(long-rest-hold));
}
const down=(k)=>clamp(scrollY-tops[k],0,L.at[k].over)/L.at[k].s;

export function eye(v){
const k=Math.min(ends(),Math.floor(v));
const f=smooth(0,1,v-k);
const[a,b]=[L.at[k],L.at[Math.min(ends(),k+1)]];
const pull=1-0.13*Math.sin(Math.PI*f);
return{x:mix(a.x,b.x,f),y:mix(a.y-down(k),b.y,f),s:mix(a.s,b.s,f)*pull};
}
export const top=(k,by=0)=>tops[Math.round(k)]+Math.min(by,L.at[Math.round(k)].over);
export const go=(k,by=0,how=calm?'instant':'smooth')=>
scrollTo({top:top(k,by),behavior:how});
