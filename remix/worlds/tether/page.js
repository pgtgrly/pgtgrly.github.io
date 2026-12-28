/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */

const FAR=0.62;
const ROOM=[40,14];
const FOOT=0.08;

export class Page{
constructor(){
this.stops=[...document.querySelectorAll('[data-stop]')];
this.words=this.stops.map((s)=>[...s.querySelectorAll('.words')]);
this.pins=[...document.querySelectorAll('[data-pin]')].map((el)=>({
el,
name:el.dataset.pin,
stop:this.stops.indexOf(el.closest('[data-stop]')),
}));
this.fuse=document.querySelector('.fuse');
this.said=this.fuse?.textContent;
this.measure();

document.addEventListener('focusin',(e)=>{
const i=this.stops.indexOf(e.target.closest?.('[data-stop]'));
if(i>=0&&e.target.matches(':focus-visible')&&Math.abs(this.u-i)>0.4)this.go(i);
});
}

measure(){

const rises=this.words.map(([w])=>{
const v=w.parentElement;
const prev=parseFloat(v.style.getPropertyValue('--rise'))||0;
const need=w.offsetHeight+parseFloat(getComputedStyle(w).bottom)+84;
return Math.max(0,Math.ceil(need+prev-v.clientHeight));
});
this.stops.forEach((s,i)=>{
const v=this.words[i][0].parentElement;
s.style.setProperty('--rise',rises[i]+'px');
v.style.setProperty('--rise',rises[i]+'px');
});
const boxes=this.stops.map((s)=>s.getBoundingClientRect());
this.tops=boxes.map((b)=>b.top+scrollY);
this.highs=boxes.map((b)=>b.height);
}


above(i){
const w=this.words[i]?.[0];
return w?w.offsetTop/innerHeight:1;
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


banks(scale){
const out=[];
const narrow=innerWidth<=700;
const u=this.u;
this.words.forEach((list,i)=>{
if(Math.abs(i-u)>1)return;
for(const w of list){
const b=w.getBoundingClientRect();
if(b.bottom<0||b.top>innerHeight||!b.width)continue;
const[x,y]=ROOM;
const box=narrow
?[0,b.top+y,innerWidth,Math.max(b.bottom+y*4,b.top+y*2)]
:[b.left+x,b.top+y,b.right-x,b.bottom+innerHeight*FOOT];
out.push(box.map((v)=>v*scale));
}
});
return out;
}




name(cam,u,places){
const narrow=innerWidth<=700;
const one=innerWidth/cam.wide;
const spot=([x,y])=>[innerWidth/2+(x-cam.x)*one,innerHeight/2-(y-cam.y)*one];
for(const p of this.pins){
const place=places[p.name];
const seen=place?Math.max(0,Math.min(1,(FAR-Math.abs(u-p.stop))*5)):0;
if(seen===0&&p.seen===0)continue;
p.seen=seen;
const{style,classList}=p.el;
style.setProperty('--seen',seen.toFixed(2));
p.el.style.pointerEvents=seen||narrow?'':'none';
if(!place)continue;
const[x,y]=spot(place.at);
style.setProperty('--x',`${x.toFixed(1)}px`);
style.setProperty('--y',`${y.toFixed(1)}px`);
style.setProperty('--u',`${one.toFixed(1)}px`);
style.setProperty('--swing',`${(place.swing??0).toFixed(1)}deg`);
classList.toggle('on',!!place.on);
}
if(!this.fuse||!places.bomb)return;
const says=places.bomb.wind?'Wind the drum':places.bomb.on?this.fuse.dataset.again:this.said;
if(this.fuse.textContent!==says)this.fuse.textContent=says;
const[x,y]=spot(places.bomb.at);
this.fuse.style.setProperty('--x',`${Math.max(90,Math.min(innerWidth-90,x)).toFixed(1)}px`);
this.fuse.style.setProperty('--y',`${y.toFixed(1)}px`);
}
}
