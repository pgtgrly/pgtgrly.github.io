/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */

import{$,$$,RAD,calm,clamp,pinned,query}from'./page.js';
import{about,both,degrees}from'./turn.js';


const LYING={up:1,turn:-45},
MODELS={
crane:{up:1,turn:0},
fox:{up:-1,turn:0},
boat:{up:1,turn:0},
botch:{up:-1,turn:45},
bomb:{up:-1,turn:0},
penguin:{up:1,turn:0},
frame:{up:-1,turn:0},
};
export const sideUp=(model)=>(MODELS[model]??LYING).up;

export const start=(model)=>{
const{up,turn}=MODELS[model]??LYING,
q=about(0,0,1,turn*RAD);
return up<0?both(q,about(0,1,0,Math.PI)):q;
};




const PLACES={
name:{
wide:{side:1,x:0.95,s:1.12,y:-0.03,r:[-7,6,-4]},
tall:{x:0,y:0.335,s:1.24,r:[-5,5,-3]},
},
job:{
model:'crane',
wide:{side:-1,x:1.06,s:1.12,y:0.04,r:[48,22,6]},
tall:{x:0.02,y:0.4,s:1.32,r:[48,22,6]},
},
talks:{
model:'fox',
wide:{side:1,x:0.86,s:1.26,y:0.02,r:[-12,10,0]},
tall:{x:0,y:0.49,s:1.04,r:[-12,8,0]},
full:{x:0,y:0.57,s:0.76,r:[-12,8,0]},
},
writing:{
model:'boat',
wide:{side:-1,x:0.96,s:0.79,y:0.02,r:[-14,16,3]},
tall:{x:0,y:0.59,s:0.92,r:[-14,14,3]},
},
studio:{
model:'botch',
wide:{side:-1,x:0.67,s:0.67,y:0.22,r:[-7,9,3],z:0.9},
tall:{x:-0.22,y:0.5,s:0.77,r:[-7,8,3],z:0.7},
},
apps:{
wide:{side:1,x:0.92,s:1.24,y:0,r:[-6,-12,-4]},
tall:{x:0,y:0.36,s:1.12,r:[-6,10,4],z:0.6},
},
end:{
wide:{side:-1,x:0.98,s:1.1,y:0,r:[-7,6,5]},
tall:{x:0,y:0.37,s:1.2,r:[-6,5,4]},
},
};

const NARROW=1.55,
TALL=0.82,
LONG=4,
HOLD=0.21;

export class Stops{
constructor(){
this.acts=$$('.act');
this.names=this.acts.map((a)=>a.dataset.stop);
this.last=this.names.length-1;
this.pages=this.acts.map((a)=>getComputedStyle(a).backgroundColor);
this.places=[];
this.spots=[];
document.addEventListener('focusin',({target})=>{
const i=this.acts.indexOf(target.closest?.('.act'));
if(i<0||pinned||!target.matches(':focus-visible'))return;
if(document.documentElement.classList.contains('lit'))this.read(i,target);
});
for(const a of $$('a[href^="#"]'))a.addEventListener('click',(e)=>this.#follow(e,a));
}
index(name){
return this.names.indexOf(name);
}
model(i){
return PLACES[this.names[i]]?.model??null;
}
measure(w,h){
const a=w/h,
k=Math.min(1,a/NARROW),
bar=$('.top'),
under=1-(2*(bar.offsetTop+bar.offsetHeight))/h;
this.tall=a<TALL;
this.places=this.names.map((name,i)=>{
const{wide,tall,full}=PLACES[name],
long=full&&this.acts[i].querySelectorAll('li').length>LONG,
phone=long?full:tall,
o=this.tall
?{...phone,x:phone.x*a,s:phone.s*a}
:{...wide,x:wide.side*(a-wide.x*k),s:wide.s*k};
this.acts[i].classList.toggle('full',!!long);
if(this.tall&&name==='name')o.y=Math.min(o.y,under-a*0.97);
return{...o,q:degrees(...o.r)};
});
this.spots=this.acts.map((e,i)=>{
const spare=Math.max(0,e.offsetHeight-h)/2,
top=e.getBoundingClientRect().top+scrollY;
return i?top+(i===this.last?0:spare):0;
});
}
spot(i){
return this.spots[i]??0;
}

where(){
const{spots,last}=this;
if(pinned)return clamp(+query.get('u')||0,0,last);
let i=0;
while(i<last-1&&scrollY>=spots[i+1])i++;
const k=(scrollY-spots[i])/Math.max(1,spots[i+1]-spots[i]),
at=i+clamp((k-HOLD)/(1-2*HOLD));
return calm?Math.round(at):at;
}

display(u){
const i=Math.round(u);
const opacity=clamp((0.47-Math.abs(i-u))/0.135);
if(this.here===i&&this.on===opacity)return;
if(this.here!==i){
this.acts[this.here]?.classList.remove('reading');
this.acts[i].classList.add('reading');
this.here=i;
}
this.acts[i].style.setProperty('--strength',opacity.toFixed(3));
this.acts[i].classList.toggle('changing',opacity<0.92);
this.on=opacity;
}
read(i,target){
this.go(i);


const panel=target?.closest('.say');
if(!panel)return;
const b=panel.getBoundingClientRect(),
r=target.getBoundingClientRect();
if(r.bottom>b.bottom-6)panel.scrollTop+=r.bottom-b.bottom+6;
else if(r.top<b.top+6)panel.scrollTop+=r.top-b.top-6;
}
go(i){
const k=Math.floor(i),
f=i-k;
const start=this.spot(k);
const y=f?start+(HOLD+(1-2*HOLD)*f)*(this.spot(k+1)-start):start;
scrollTo({top:y,behavior:'instant'});
}
#follow(e,a){
const i=this.acts.findIndex((x)=>x.id===a.hash.slice(1));
if(i<0||!document.documentElement.classList.contains('lit'))return;
e.preventDefault();
this.go(i);
this.acts[i].tabIndex=-1;
this.acts[i].focus({preventScroll:true});
}
}
