/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */



















import{whileVisible}from'/remix/parts/visible.js';
import{afterTurn,bookmark,holdApp}from'/remix/parts/reader.js';
import{level,watch}from'/remix/parts/stage/levels.js';
import{full}from'./full.js';
import{ruler,width}from'./ruler.js';

const calm=matchMedia('(prefers-reduced-motion: reduce)').matches;
const upright=matchMedia(
'(max-width: 30rem), (max-width: 46rem) and (max-aspect-ratio: 6/5), (max-aspect-ratio: 5/6)',
);
const ask=new URLSearchParams(location.search);
const SETTLED=66;
const SAID=0.76;
const SOON=70;
const SOFT=9;
const TAPS=24;
const POINTED=3.5;
const OFF=0.11;
const breath=()=>new Promise((go)=>setTimeout(go));

export async function stage({places,ways,wide}){
const stops=[...document.querySelectorAll('.stop')],
all=Object.values(places),
plates=stops.map((e)=>e.querySelector('.plate')),
size=ruler(document.querySelector('.size')),
says=[...document.querySelectorAll('.say')].map((e)=>({e,words:e.firstElementChild,shown:-1})),
held=ask.has('u');
let canvas=document.querySelector('.world'),
screen=null,
last=0,
from=[],
until=[],
drawn=-1,
point=null;

let rolled=scrollY;
const s={
stops,
time:0,
speed:0,
u:+(ask.get('u')??0),
pointer:null,
taps:[],
still:calm||held,

act(f){
f();
if(calm||held)s.run(SETTLED);
},

run(n){
for(let i=0;i<n;i++)move(1/30);
show();
},
};


async function begin(){
if(level.now!=='full'){
const{show:light}=await import('./light/show.js');
const it=await light(canvas,s,{places}).catch((error)=>console.error(error));
if(it)return it;
fresh();
}
return(await full(canvas,s,{places,ways}))??(fresh(),full(canvas,s,{places,ways}));
}

function fresh(){
const other=canvas.cloneNode();
canvas.replaceWith(other);
canvas=other;
canvas.addEventListener('click',tapped);
}

const gone=()=>(level.now==='full'?level.down():simpler());

async function simpler(){
const[old,was]=[canvas,screen];
if(!was||was.leaving)return;
was.leaving=true;
canvas=old.cloneNode();
canvas.addEventListener('click',tapped);
const next=await begin();

stop=void stop?.();
canvas.style.visibility='hidden';
old.after(canvas);
screen=next;
screen.gone=gone;
screen.size();
all.forEach((p)=>p.size(s));
screen.sized?.();
await screen.ready?.(s.u);
show();
canvas.style.visibility='';
old.remove();
was.putAway();
if(!calm&&!held)run();
}


function measure(){
const top=(e)=>e.getBoundingClientRect().top+scrollY;
for(const q of says)
Object.assign(q,{top:top(q.e),tall:q.e.offsetHeight-q.words.offsetHeight,line:s.H*SAID});
stops.forEach((e,i)=>{
from[i]=i?top(e):0;
until[i]=Math.max(from[i],from[i]+e.offsetHeight-s.H);
const place=all[i];
place.marks=[...e.querySelectorAll('.spot')].map((m)=>{
const r=m.getBoundingClientRect();
return{
x:r.left+r.width/2,
y:r.top+scrollY+r.height/2,
r:Math.min(r.width,r.height)/2,
};
});
place.spots=place.marks.map(({x,y,r})=>({x,y,r}));
place.scroll=undefined;

place.cards=[...e.querySelectorAll('.talks p')].map((card)=>{
const r=card.getBoundingClientRect();
return{card,x:r.left,y:r.top+scrollY,w:r.width,h:r.height,at:null};
});
place.tall=s.H+(s.phone?until[i]-from[i]:0);
place.free=room(e);
const w=e.querySelector('.words').getBoundingClientRect();
place.words={x:w.left,y:w.top+scrollY-from[i],w:w.width,h:w.height};
});

stops.forEach((_,i)=>settle(i));
}

function room(stop){
const words=stop.querySelector('.words').getBoundingClientRect(),
gap=26*s.e;
if(s.phone)
return{x:0,y:0,w:s.W,h:Math.max(200,words.top-stop.getBoundingClientRect().top)};
const x=words.left>s.W/2?0:words.right+gap;
return{x,y:0,w:(x?s.W:words.left-gap)-x,h:s.H};
}



let reading;
function remember(force=false){
if(held)return;
const center=scrollY+innerHeight*0.5;
if(!force&&reading?.center===center)return;
let i=0;
while(i+1<from.length&&center>=from[i+1])i++;
const foot=until[i]+s.H;
const gap=i+1<from.length&&center>foot;
const start=gap?foot:from[i];
const end=gap?from[i+1]:foot;
reading={i,gap,center,fraction:(center-start)/Math.max(1,end-start)};
}
function look(){
s.W=innerWidth||390;
s.H=canvas.clientHeight||innerHeight||700;
s.phone=upright.matches;
s.e=s.phone?Math.min(s.W/390,s.H/700,1.9):Math.max(0.5,Math.min(s.W/1440,s.H/900));
}
let ready=false;
function fit(){
const[W,H]=[innerWidth,canvas.clientHeight||innerHeight];
if(!W||!H||(ready&&s.W===W&&s.H===H))return;
const turn=reading&&W!==s.W;
look();
screen.size();
measure();
if(turn){
const{i,gap,fraction}=reading;
const foot=until[i]+s.H;
const start=gap?foot:from[i];
const end=gap?from[i+1]:foot;
const y=start+fraction*(end-start)-innerHeight*0.5;
const top=gap?y:afterTurn(y,stops[i]);
scrollTo({top,behavior:'instant'});
stops.forEach((_,j)=>settle(j));
}
all.forEach((p)=>p.size(s));
if(!held)s.u=where();
remember(true);
screen.sized?.();
if(ready){
if(calm||held)s.run(1);
else show();
}
ready=true;
}


async function settleIn(){
look();
screen.size();
measure();
for(const p of all){
p.size(s);
if(!held)await breath();
}
if(!held)s.u=where();
remember(true);
screen.sized?.();
ready=true;
fit();
}


function where(){
let i=0;
while(i<stops.length-1&&scrollY>=from[i+1]-1)i++;
if(i===stops.length-1||scrollY<=until[i])return i;
const k=(scrollY-until[i])/Math.max(1,from[i+1]-until[i]);
return calm?i+Math.round(k):i+Math.min(0.9999,k);
}
function settle(i){
const place=all[i];
if(place.scroll===scrollY)return place;
place.scroll=scrollY;
place.lift=s.phone?Math.max(0,Math.min(until[i]-from[i],scrollY-from[i])):0;
place.below=Math.max(0,from[i]-scrollY);
place.over=scrollY-from[i];

place.progress=(scrollY-from[i]+s.H*0.15)/(until[i]-from[i]+s.H*0.3);
for(let n=0;n<place.spots.length;n++)place.spots[n].y=place.marks[n].y-scrollY;
return place;
}


function move(dt){
s.time+=dt;
for(const q of s.taps)q.age+=dt;
const i=Math.min(all.length-1,Math.floor(s.u+1e-4)),
k=s.u-i;
if(point&&(point.left-=dt)<0)point=null;
for(const j of k>0.001?[k<0.55&&i,k>0.4&&i+1]:[i]){
if(j===false||!all[j])continue;
const place=settle(j);
s.pointer=point&&k<=0.001?[point.x,point.y+(place===places.space?0:place.lift)]:null;
place.tick(s,dt);
}
}

function speak(){
for(const q of says){
const gone=scrollY+q.line-q.top,
shown=Math.min(1,Math.max(0,Math.min(gone+SOON,q.tall-gone+SOON)/SOON));

const read=+(shown>0.36);
if(read!==q.shown)q.words.style.opacity=q.shown=read;
}
}


function readScale(){
const target=held?s.u:where(),
i=Math.floor(target),
k=target-i;
const bottom=scrollY+s.H;
if(k<=0.02||k>=0.98||bottom<until[i]+s.H+90||bottom>=from[i+1]-8)
return size(0,0);
size(width(wide[i],k),1);
}

function shine(i){
if(!s.lamp)return;
if(!s.light)
for(const q of all[i].cards){
const x=Math.round(s.lamp[0]-q.x),
y=Math.round(s.lamp[1]-q.y+scrollY);
if(y<-s.H||y>s.H||(q.at&&Math.abs(q.at[0]-x)+Math.abs(q.at[1]-y)<3))continue;
q.at=[x,y];
const dx=q.w/2-x,
dy=q.h/2-y,
far=Math.hypot(dx,dy)||1,
long=9+15*Math.min(1,260/far);
q.card.style.cssText=`--lx:${x}px;--ly:${y}px;--sx:${((dx/far)*long).toFixed(1)}px;--sy:${((dy/far)*long).toFixed(1)}px`;
}
if(!plates[i])return;
const{words,below,lift}=all[i];
plates[i].style.setProperty('--lx',`${Math.round(s.lamp[0]-words.x)}px`);
plates[i].style.setProperty('--ly',`${Math.round(s.lamp[1]-words.y-below+lift)}px`);
}
let left=false;
function show(){
drawn=s.u;
if(left!==s.u>OFF)stops[0].classList.toggle('left',(left=!left));
const i=Math.min(all.length-1,Math.floor(s.u+1e-4)),
k=s.u-i;
settle(i);
if(k>0.001)settle(i+1);
speak();
readScale();
screen.show(i,k>0.001?k:0);
if(k<=0.001)shine(i);
}
function frame(t){
const real=(t-last)/1000||0.016,
dt=Math.min(0.05,real);
last=t;
remember();
const to=where();

const quiet=level.now==='still'&&!point;
if(quiet&&Math.abs(to-drawn)<1e-4&&scrollY===rolled)return clocked.rest?.();
s.speed+=((scrollY-rolled)/s.H/Math.max(0.004,real)-s.speed)*Math.min(1,dt*12);
rolled=scrollY;
s.u=
Math.abs(to-s.u)<0.0015||Math.abs(to-s.u)>1.6
?to
:s.u+(to-s.u)*(1-Math.exp(-dt*SOFT));
move(quiet?0:dt);
show();
clocked(t);
}

let clocked=()=>{},
stop=null;

function run(){
s.still=calm||held||level.now==='still';
stop?.();
clocked=watch();
const spin=screen.pace?.(frame);
stop=whileVisible(spin??frame,{
resume(time){
last=time;
},
pause(){
spin?.cancel();
clocked.rest?.();
},
});
}

await breath();
look();
screen=await begin();
screen.gone=gone;
const restore=bookmark('.stop',undefined,holdApp());

let shown;
window.loading?.wait(new Promise((go)=>(shown=go)));
document.documentElement.classList.add('lit');
restore();
await breath();
await settleIn();
addEventListener('resize',fit);
let long=document.body.offsetHeight;
new ResizeObserver(()=>{
const height=document.body.offsetHeight;
if(long===height||!s.W)return;
long=height;
measure();
remember(true);
if(calm)stillFrame();
}).observe(document.body);

let queued=false;
function stillFrame(){
if(queued)return;
queued=true;
requestAnimationFrame(()=>{
queued=false;
remember();
s.u=where();
if(s.u===drawn)show();
else s.run(SETTLED);
});
}


function tapped(e){
point={x:e.clientX,y:e.clientY,left:POINTED};
const i=Math.round(s.u),
there=Math.abs(s.u-i)<0.02;

if(s.taps.length===TAPS)s.taps.shift();
const up=there&&all[i]!==places.space?settle(i).lift:0;
s.taps.push({at:there?i:-1,x:e.clientX,y:e.clientY+up,age:0});
if(there){
const place=settle(i);
s.act(()=>place.tap?.(e.clientX,e.clientY+(place===places.space?0:place.lift)));
}
}
canvas.addEventListener('click',tapped);

level.on(simpler);
if(held){
window.photograph=async(u,warm=20)=>{
if(u>=stops.length)return;
const i=Math.floor(u);
s.u=u;
scrollTo({
top:u===i?from[i]:until[i]+(u-i)*(from[i+1]-until[i]),
behavior:'instant',
});
await screen.ready?.(u,true);
s.run(warm);
};
await window.photograph(s.u,+(ask.get('warm')??20));
document.title+=' ready';
}else if(calm){
await screen.ready?.(s.u,true);
s.run(SETTLED);
addEventListener('scroll',stillFrame,{passive:true});
}else{
await screen.ready?.(s.u);
await screen.warm?.();
show();
run();
}
requestAnimationFrame(()=>shown?.());
window.world=s;
return s;
}
