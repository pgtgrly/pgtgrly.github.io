/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */

import{clamp,mix,smooth}from'./gl.js';

export const STEP=20;
const EYES=[
[0,2.2],
[1,3.4],
[-0.8,5.6],
[0.6,8],
[-0.4,10.4],
[0,13.6],
].map(([x,y],i)=>[x,y,i*STEP]);
export const eyeAt=(stop)=>EYES[Math.min(stop,EYES.length-1)];
export const LENS=1.3;
export const LINE=-0.0144;


const keys=(narrow,near)=>[
{
u:0,
eye:EYES[0],
lens:LENS,
shift:narrow?[0,0.042]:[0,0.03],
focus:10,
aperture:0.008,
},
{
u:0.24,
eye:[near[0]-0.05,near[1]-(narrow?0.07:0.02),2.78],
lens:1.42,
shift:[0,0],
focus:0.8,
aperture:0.0075,
},
{
u:0.36,
eye:[near[0]+0.06,near[1]-(narrow?0.05:0.01),2.93],
lens:1.45,
shift:[0,0.01],
focus:0.66,
aperture:0.0075,
},
{u:0.62,eye:[0.8,3.9,12],lens:1.25,shift:[0,-0.02],focus:5,aperture:0.008},
{u:1,eye:EYES[1],lens:LENS,shift:[0,0],focus:5.8,aperture:0.007},
{u:2,eye:EYES[2],lens:LENS,shift:[0,0],focus:5,aperture:0.007},
{u:3,eye:EYES[3],lens:LENS,shift:[0,0],focus:5,aperture:0.007},
{u:4,eye:EYES[4],lens:LENS,shift:[0,0],focus:5,aperture:0.006},
{u:5,eye:EYES[5],lens:LENS,shift:narrow?[0,0.042]:[0,0.02],focus:10,aperture:0.008},
{u:6,eye:EYES[5],lens:LENS,shift:narrow?[0,0.042]:[0,0.02],focus:12,aperture:0.005},
];
export class Climb{
layout(narrow,near){
this.keys=keys(narrow,near);
}
at(u){
const L=this.keys;
let i=0;
while(i<L.length-2&&u>L[i+1].u)i++;
const[a,b]=[L[i],L[i+1]];
const k=smooth(0,1,clamp((u-a.u)/(b.u-a.u)));
const two=(n)=>a[n].map((v,j)=>mix(v,b[n][j],k));
const eye=two('eye');

if(a.u>=1&&b.u<=5)eye[1]+=Math.sin(k*Math.PI)*0.35;
return{
eye,
shift:two('shift'),
lens:mix(a.lens,b.lens,k),
focus:Math.exp(mix(Math.log(a.focus),Math.log(b.focus),k)),
aperture:mix(a.aperture,b.aperture,k),
};
}
}

const EDGE=0.3;


export class Stops{
constructor(parts){
this.parts=parts;
this.marks=parts.map(()=>[0,0]);
}
measure(){
const y=scrollY;
const h=innerHeight;
const last=this.parts.length-1;
this.end=document.documentElement.scrollHeight-h;

this.slides=this.parts.map((el)=>{
const copy=el.querySelector('.copy');
return[el.getBoundingClientRect().top+y,copy?Math.max(0,copy.offsetHeight-h):0];
});
this.marks=this.parts.map((el,i)=>{
const b=el.getBoundingClientRect();
if(i===last)return[this.end,this.end+1];
const from=b.top+y+(i?EDGE*h:0);
return[from,Math.max(from,b.bottom+y-h-EDGE*h)];
});
}
slide(u,y){
const i=clamp(Math.round(u),0,this.slides.length-1);
const[top,long]=this.slides[i];
return clamp(y-top,0,long)*smooth(0.42,0.165,Math.abs(u-i));
}

at(y){
const m=this.marks;
for(let i=0;i<m.length;i++){
if(y>m[i][1]&&i<m.length-1)continue;
if(y>=m[i][0])return{u:i,along:clamp((y-m[i][0])/Math.max(1,m[i][1]-m[i][0]))};
return{u:i-1+clamp((y-m[i-1][1])/Math.max(1,m[i][0]-m[i-1][1])),along:1};
}
return{u:0,along:0};
}
y(u){
const i=clamp(Math.floor(u),0,this.marks.length-1);
const k=u-i;
const m=this.marks;
return k>0&&m[i+1]?mix(m[i][1],m[i+1][0],k):mix(...m[i],i?0.3:0);
}

showing(el){
const i=this.parts.findIndex((p)=>p.contains(el));
if(i<0)return null;
const copy=this.parts[i].querySelector('.copy');
if(!copy)return this.marks[i][0];
const box=copy.getBoundingClientRect();
const own=el.getBoundingClientRect();
const over=Math.max(0,box.height-innerHeight);
const by=clamp(own.top+own.height/2-box.top-innerHeight/2,0,over);
return mix(...this.marks[i],over?by/over:i?0.3:0);
}
}
