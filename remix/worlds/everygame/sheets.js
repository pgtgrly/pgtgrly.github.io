/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */


import{clamp}from'./place.js';

export class Sheets{
constructor(root){
this.stops=[...root.querySelectorAll('.stop')].map((el)=>({
el,
name:el.dataset.stop,
age:+el.dataset.age,
sheet:el.querySelector('.sheet'),
aside:el.querySelector('.aside'),
words:!!el.querySelector('.sheet h2'),
}));
this.now=0;
this.ring=null;
}


measure(H,top,floor){
let y=0;
for(const s of this.stops){
const low=(s.aside?.offsetHeight??0)+12;
s.el.style.setProperty('--low',`${low}px`);
s.el.style.setProperty('--top',`${top}px`);

const last=s.sheet?.lastElementChild?.offsetHeight??0;
s.el.style.setProperty('--last',`${last}px`);
s.el.style.setProperty('--after',`${Math.max(0,floor-low-12-last-top)}px`);

const tall=s.sheet?.offsetHeight??0;
const hang=Math.min(top,floor-low-12-tall);
s.el.style.setProperty('--hang',`${Math.round(hang)}px`);
s.long=H*SPAN[s.name]+(top-hang);
s.at=y;

s.el.style.height=`${Math.round(s.long+H)}px`;
s.el.style.marginBottom=s===this.stops.at(-1)?'0':`${-Math.round(H)}px`;
y+=Math.round(s.long);
s.lead=top;
}
this.long=y;
}


find(y){
let i=0;
while(i<this.stops.length-1&&y>=this.stops[i+1].at-this.stops[i+1].lead+2)i++;
const s=this.stops[i];
return{i,k:clamp((y-s.at+s.lead)/s.long)};
}


show(i,ring=null){
if(ring===null&&i===this.now&&!this.ring&&this.set)return;
this.set=true;
this.stops.forEach((s,k)=>{
const on=k===i||(ring&&k===ring.from);
s.el.classList.toggle('on',on);
s.el.classList.toggle('reads',k===i);
for(const el of[s.sheet,s.aside])if(el)this.cut(el,on?ring:null,k===i);
});
this.now=i;
this.ring=ring;
}
cut(el,ring,inside){
if(!ring){
if(el.style.clipPath)el.style.clipPath='';
if(el.style.maskImage)el.style.maskImage='';
return;
}
const box=el.getBoundingClientRect();
const[x,y]=[ring.x-box.left,ring.y-box.top];
const r=Math.max(0,ring.r);
if(inside)el.style.clipPath=`circle(${r.toFixed(1)}px at ${x.toFixed(1)}px ${y.toFixed(1)}px)`;
else
el.style.maskImage=`radial-gradient(circle at ${x.toFixed(1)}px ${y.toFixed(1)}px, transparent ${r.toFixed(1)}px, #000 ${(r+1).toFixed(1)}px)`;
}
}


const SPAN={
name:1,
job:1.3,
cells:0.95,
talks:1.4,
studio:1.6,
writing:1.4,
gloss:0.95,
bump:0.95,
field:0.95,
end:1.4,
fan:1.8,
dark:0,
};
