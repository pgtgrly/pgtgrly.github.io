/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */


import{FOCUS}from'./place.js';

const NEAR=[0.4,11.4];
const AIR=0.25;
const PUSH=0.3;
const MOST=7;
const FREE={x:0.8,y:[3.1,-3.3]};
const TWO={x:[-0.7,2],y:[-0.2,1.9]};


const seen=(it,o,sunk)=>{
const k=FOCUS/(it.z-o[2]+FOCUS);
let[x0,y0,x1,y1]=it.thing.box;
if(it.flip)[x0,x1]=[-x1,-x0];
const x=(it.x-o[0])*k;
const y=(it.y-o[1]+sunk)*k;
return[x+x0*it.s*k,y-y0*it.s*k,x+x1*it.s*k,y-y1*it.s*k];
};
const over=(a,b,dx)=>a[0]+dx<b[2]&&a[2]+dx>b[0]&&a[3]<b[1]&&a[1]>b[3];

export const clearFront=(places,sizes)=>{
places.forEach((place,n)=>{
if(!n)return;
const{o,v,fall}=place;
const before=places[n-1].sheets
.flatMap((s)=>s.list)
.filter((it)=>it.thing&&!it.way&&o[2]-it.z>NEAR[0]&&o[2]-it.z<NEAR[1]);

const boards=place.signs.map((s)=>{
const[w,h]=sizes(s.what,s.i);
const sunk=s.lift?0:Math.max(0,Math.min(fall,o[1]-s.y));
const k=FOCUS/(s.z-o[2]+FOCUS);
const[x,y]=[(s.x-o[0])*k,(s.y-o[1]+sunk)*k];
return{box:[x-w/2-AIR,y+h/2+AIR,x+w/2+AIR,y-h/2-AIR],sunk};
});
const[hx,hy]=place.way.home;
boards.push({box:[hx+TWO.x[0],hy+TWO.y[1],hx+TWO.x[1],hy+TWO.y[0]],sunk:0});
boards.push({box:[(-v.w/2)*FREE.x,FREE.y[0],(v.w/2)*FREE.x,FREE.y[1]],sunk:0});

const own=place.sheets
.flatMap((s)=>s.list)
.filter((it)=>it.frame&&it.thing&&(it.thing.box[2]-it.thing.box[0])*it.s<v.w);
for(const it of[...before,...own]){
const views=(own.includes(it)?boards.slice(0,-1):boards).map(({box,sunk})=>[
seen(it,o,sunk),
box,
]);
const free=(dx)=>views.every(([a,b])=>!over(a,b,dx));
if(free(0))continue;
const[a]=views[0];
const side=(a[0]+a[2])/2>0?1:-1;
let dx=0;
while(Math.abs(dx)<MOST&&!free(dx))dx+=side*PUSH;
if(free(dx)&&Math.abs((a[0]+a[2])/2+dx)-(a[2]-a[0])/2<v.w/2)
it.x+=(dx*(it.z-o[2]+FOCUS))/FOCUS;
else it.gone=true;
}
});
};
