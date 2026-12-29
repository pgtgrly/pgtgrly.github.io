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
words:!!el.querySelector('.sheet :is(h2, h3)'),
}));
this.now=0;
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


show(i){
this.stops.forEach((s,k)=>s.el.classList.toggle('on',k===i));
this.now=i;
}
}


const SPAN={
name:1,
job:1.3,
cells:0.5,
talks:1.4,
studio:1.6,


writing:1,
gloss:0.77,
bump:0.77,
field:0.77,
end:1.4,
fan:0.5,
dark:0,
};
