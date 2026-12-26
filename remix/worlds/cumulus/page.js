/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */

const UNDER=17;

export class Page{
constructor(){
this.stops=[...document.querySelectorAll('[data-stop]')];
this.names=this.stops.map((s)=>s.dataset.stop);
this.titles=[...document.querySelectorAll('.writing li')];
this.measure();

document.addEventListener('focusin',(e)=>{
const i=this.stops.indexOf(e.target.closest?.('[data-stop]'));
if(i>=0&&e.target.matches(':focus-visible')&&Math.abs(this.u-i)>0.4)this.go(i);
});
}

measure(){
const boxes=this.stops.map((s)=>s.getBoundingClientRect());
this.tops=boxes.map((b)=>b.top+scrollY);
this.highs=boxes.map((b)=>b.height);
}


get u(){
const i=Math.max(
0,
this.tops.findLastIndex((t)=>scrollY>=t-1),
);
return i+Math.min(0.999,Math.max(0,(scrollY-this.tops[i])/this.highs[i]));
}

go(u){
const i=Math.min(this.stops.length-1,Math.floor(u));
scrollTo({top:this.tops[i]+(u-i)*this.highs[i],behavior:'instant'});
}


lines(){
return this.titles.map((li)=>{
const b=li.getBoundingClientRect();
return[b.left/innerWidth,(b.bottom+UNDER)/innerHeight,b.width/innerWidth];
});
}
}
