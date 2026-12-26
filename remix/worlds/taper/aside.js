/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */

const ROOM=5;
const EVERY=120;
const WORDS='h2, h3, p, a, span, button';

const range=document.createRange();

function*letters(el){
for(const e of[el,...el.querySelectorAll(WORDS)]){
if(!e.checkVisibility())continue;
for(const n of e.childNodes){
if(n.nodeType!==Node.TEXT_NODE||!n.data.trim())continue;
range.selectNode(n);
yield*range.getClientRects();
}
}
}
const meet=(a,b)=>a.left<b.right&&a.right>b.left&&a.top<b.bottom&&a.bottom>b.top;

export class Aside{
constructor(el,world){
Object.assign(this,{el,world,last:-EVERY});
}
look(now=this.last+EVERY){
const{el,world}=this;
if(!el||now-this.last<EVERY)return;
this.last=now;
const r=el.getBoundingClientRect();
const box={left:r.left-ROOM,right:r.right+ROOM,top:r.top-ROOM,bottom:r.bottom+ROOM};
const under=world.places
.flatMap((p)=>p.pins)
.some((p)=>{
if(!(p.shown>0.05)||!meet(p.el.getBoundingClientRect(),box))return false;
for(const line of letters(p.el))if(meet(line,box))return true;
return false;
});
el.classList.toggle('back',under&&document.activeElement!==el);
}
}
