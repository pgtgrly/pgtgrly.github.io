/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */

const{max,min}=Math;
export const clamp=(v,a=0,b=1)=>max(a,min(b,v));
export const ease=(v)=>v*v*(3-2*v);


const GAPS=[0,1,1,1,1,1.5];
export const AT=GAPS.map((_,i)=>GAPS.slice(0,i+1).reduce((a,b)=>a+b,0));
export const EXIT=4.66;
export const LAST=AT.length-1;
export const FAR=60;

const stops=[...document.querySelectorAll('[data-stop]')],
holds=stops.map((s)=>s.querySelector('.hold')),
said=stops.map((s)=>s.querySelector('.words'));

export const belt={
stops,
wide:true,
across:true,
w:0,
h:0,
tall:0,
unit:0.02,
marks:[],
areas:[],

measure(canvas,free){
this.w=innerWidth;
this.wide=innerWidth>innerHeight*0.95;

this.across=
free&&
this.wide&&
this.w>=780&&
innerHeight>=640&&
said.every((el)=>el.offsetHeight+122<=innerHeight);
document.documentElement.classList.toggle('riding',this.across);
this.h=holds[0].offsetHeight||innerHeight;
this.tall=canvas.clientHeight||innerHeight;
const span=this.wide?[23.4,14.3]:[10.2,20.6];
this.unit=max(span[0]/this.w,span[1]/this.tall);
this.marks=stops.map((s)=>{
const r=s.getBoundingClientRect(),
pad=parseFloat(getComputedStyle(s).paddingTop)||0;
return{top:r.top+scrollY+pad,pin:max(1,r.height-pad-this.h)};
});

this.areas=said.map((el,i)=>{
const o=holds[i].getBoundingClientRect(),
r=el.getBoundingClientRect(),
box={
left:r.left-o.left,
right:r.right-o.left,
top:r.top-o.top,
bottom:r.bottom-o.top,
},
aside=stops[i].querySelector('.hold > .aside')?.getBoundingClientRect(),
foot=aside&&aside.height&&this.wide?max(14,this.h-(aside.top-o.top)+10):26,
nav=this.wide?62:88;
let[x0,y0,x1,y1]=[box.right+34,nav,this.w-24,this.h-foot];
if(!i)
[x0,y0,x1,y1]=[12,nav,this.w-12,min(box.top,aside?.height?aside.top-o.top:1e4)-14];
else if(!this.wide)[x0,y0,x1,y1]=[8,16,this.w-8,box.top-14];
else if(stops[i].dataset.stop==='talks')
[x0,y0,x1,y1]=[0,box.bottom+26,this.w,this.h-max(18,foot)];
else if(stops[i].dataset.stop==='studio')x1-=30;
const u=this.unit;
return{
x:((x0+x1)/2-this.w/2)*u,
y:(this.tall/2-(y0+y1)/2)*u,
w:max(1,x1-x0)*u,
h:max(40,y1-y0)*u,
};
});
},

read(y){
let go=0;
this.marks.forEach((m,i)=>{
const top=m.top-y;
if(i&&top<GAPS[i]*this.h)go=AT[i]-max(0,top)/this.h;
});
return{go,turn:clamp((y-this.marks[0].top)/this.marks[0].pin)};
},

find(u){
const i=clamp(Math.floor(u),0,LAST),
m=this.marks[i],
f=u-i;
return f<0.001?m.top+(i?1:0):m.top+m.pin+f*GAPS[i+1]*this.h;
},
nearest:(go)=>AT.reduce((best,at,i)=>(Math.abs(at-go)<Math.abs(AT[best]-go)?i:best),0),

carry(go){
if(!this.across){
if(this.moved)holds.forEach((h)=>(h.style.transform=h.style.opacity=''));
this.moved=false;
return;
}
this.moved=true;
holds.forEach((h,i)=>{
const x=clamp(AT[i]-go,-1.6,1.6);
h.style.transform=`translate3d(${(x*this.w).toFixed(1)}px,0,0)`;
h.style.opacity=clamp((0.31-Math.abs(x))/0.17);
});
},

spot(at){
return this.across?[at*this.w*this.unit,0]:[0,-at*this.h*this.unit];
},

view(go){
const[x,y]=this.spot(go),
near=20,
far=100,
b=FAR/((this.tall*this.unit)/2),
a=FAR/((this.w*this.unit)/2),
eye=[x,y,FAR],
v=[
a,
0,
0,
0,
0,
b,
0,
0,
0,
0,
(far+near)/(near-far),
-1,
0,
0,
(2*far*near)/(near-far),
0,
];
for(let i=0;i<4;i++)v[12+i]-=v[i]*x+v[4+i]*y+v[8+i]*FAR;
return{view:v,eye};
},

screen(eye,[x,y,z=0]){
const k=FAR/(FAR-z)/this.unit;
return[this.w/2+(x-eye[0])*k,this.tall/2-(y-eye[1])*k];
},
world(eye,sx,sy,z=0){
const k=((FAR-z)/FAR)*this.unit;
return[eye[0]+(sx-this.w/2)*k,eye[1]+(this.tall/2-sy)*k];
},
};


addEventListener('focusin',(e)=>{
if(!belt.across||!belt.marks.length)return;
const i=stops.findIndex((s)=>s.contains(e.target));
if(i<0||!holds[i].contains(e.target))return;
const m=belt.marks[i];
if(scrollY<m.top-2||scrollY>m.top+m.pin+2)
scrollTo({top:m.top+(i?1:0),behavior:'instant'});
});
