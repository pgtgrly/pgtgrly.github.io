/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */

import{dwell}from'/remix/parts/dwell.js';
import*as T from'/remix/parts/kit/three.min.js';

export const REST=0.23;
const smooth=(t)=>t*t*(3-2*t);
const mix=(a,b,t)=>a+(b-a)*t;


const stops=[...document.querySelectorAll('.stop')];

let marks=[];

export let studioEdge=0;
export let headroom=0;
export function measure(){
const heights=stops.map((el)=>el.querySelector('.words').offsetHeight);
stops.forEach((el,i)=>el.style.setProperty('--h',heights[i]+'px'));
marks=stops.map((el,i)=>{
const extra=Math.max(0,heights[i]-innerHeight);
return{
top:el.getBoundingClientRect().top+scrollY,
span:Math.max(1,el.offsetHeight-extra),
extra,
};
});


const exits=document.querySelector('.exits');
headroom=Math.min(0.2,exits?(exits.offsetTop+exits.offsetHeight-10)/innerHeight:0);
const heading=document.querySelector('#studio h2');
if(heading){
studioEdge=heading.getBoundingClientRect().left/innerWidth;
heading.parentElement.style.setProperty('--caption',heading.offsetTop+'px');
}
}
export function reading(){
const i=Math.max(
0,
marks.findLastIndex(({top})=>top<=scrollY),
);
const{top,span,extra}=marks[i];

const u=i+Math.max(0,scrollY-top-extra)/span-REST;
return u<stops.length-1?dwell(u,0.18):u;
}
export function spot(u){
if(u<=0)return 0;
const i=Math.max(0,Math.min(stops.length-1,Math.floor(u+REST)));
const{top,span,extra}=marks[i];
return top+(u-i+REST)*span+extra;
}



export function findWord(i,target){
const{top,extra}=marks[i];
let y=spot(i);
if(extra&&target){
const words=stops[i].querySelector('.words');
const over=target.getBoundingClientRect().bottom-words.getBoundingClientRect().top-innerHeight;
y=top+Math.max(0,Math.min(extra,over+16));
}
scrollTo({top:y,behavior:'instant'});
}


export function pose(path,v){
let i=1;
while(i<path.length-1&&path[i][0]<v)i++;
const[[v0,a],[v1,b]]=[path[i-1],path[i]];
const t=smooth(Math.min(1,Math.max(0,(v-v0)/(v1-v0))));
return{
p:a.p.map((q,k)=>mix(q,b.p[k],t)),
yaw:mix(a.yaw,b.yaw,t),
tilt:mix(a.tilt,b.tilt,t),
fov:mix(a.fov,b.fov,t),
};
}


export class Hand{
constructor(cam){
this.cam=cam;
this.to=new T.Vector3();
this.point=null;
this.still=0;
this.leave=0;
this.ray=new T.Raycaster();
this.plane=new T.Plane();
this.a=new T.Vector3();
this.b=new T.Vector3();
this.pull=null;
this.words=null;
addEventListener('click',(e)=>{
if(e.target.closest?.('a,button,.top,.words > *')||!getSelection()?.isCollapsed)return;
this.point=[e.clientX,e.clientY];
this.leave=2.4;
this.still=0;
this.pending=true;
});
}

clearWords(p){
const b=this.box;
if(!b||b.top>innerHeight)return;
const s=this.a.copy(p).project(this.cam);
if(!Number.isFinite(s.z)||s.z>1)return;
const x=(innerWidth*(s.x+1))/2,
y=(innerHeight*(1-s.y))/2;
if(b.left<innerWidth*0.28){
const top=Math.max(-48,b.top-Math.max(45,innerHeight*0.07));
if(y<top)return;
s.y=1-(2*top)/innerHeight;
}else{
const left=b.left-Math.max(80,innerHeight*0.1);
if(x<left||y<b.top-52)return;
s.x=(2*left)/innerWidth-1;
}
p.copy(s.unproject(this.cam));
}
step(dt,room,away){
this.still+=dt;
if(this.leave>0&&(this.leave-=dt)<=0)this.point=null;
const{at,n=[0,0,1],min,max}=room.reach;
this.to.set(...room.rest);
if(this.point){
this.ray.setFromCamera(
{x:(this.point[0]/innerWidth)*2-1,y:1-(this.point[1]/innerHeight)*2},
this.cam,
);
this.plane.setFromNormalAndCoplanarPoint(this.a.set(...n),this.b.set(...at));
const hit=this.ray.ray.intersectPlane(this.plane,this.a);
if(hit)this.to.set(hit.x,hit.y-0.16,hit.z);
}

if(this.pull){
this.still=0;
[this.to.x,this.to.y]=this.pull;
}
this.to.clamp(this.a.set(...min),this.b.set(...max));
if(away>0)this.to.lerp(this.a.set(0.34,-0.2,-1.15).applyMatrix4(this.cam.matrixWorld),away);
this.box=room.last?null:this.words?.();
this.clearWords(this.to);
return this.to;
}
}
