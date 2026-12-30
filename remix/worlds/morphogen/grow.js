/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */











import{FORMS}from'./forms/index.js';
import{skin}from'./grow/skin.js';
import{Reaction}from'./grow/react.js';
import{flat}from'./grow/sheet.js';



const jobs=new Map();
let paused=false;
onmessage=({data:m})=>{
if(m.t==='flat')return flat(m);
if(m.t==='pause'){
paused=m.yes;
if(!paused)for(const job of jobs.values())job.wake();
return;
}
if(m.t==='make')jobs.set(m.slot,animal(m.slot));
jobs.get(m.slot)?.message(m);
};

function animal(slot){
let R=null,
still=false,
need=0,
pace=0,
left=0,
on=false,
last=0,
shown=0;
const mode={C:0.1,grain:0,size:1},
ping=new MessageChannel(),
again=()=>ping.port2.postMessage(0);
ping.port1.onmessage=work;



let free=null,
busy=false,
waiting=false;
function show(){
if(busy){
waiting=true;
return;
}
const{a,h}=R.seen(free);
free=null;
busy=true;
waiting=false;
postMessage({t:'skin',slot,a,h,done:left<=0},h?[a.buffer,h.buffer]:[a.buffer]);
}
function work(){
if(paused||!on||left<=0){
on=false;
return;
}
const t0=performance.now(),
since=Math.min(0.05,Math.max(0,t0-last)/1000||0.016),
n=Math.max(1,Math.min(left,still?60:Math.ceil(pace*since)));
last=t0;
R.step(n);
left-=n;
const now=performance.now();
if(now-shown>33||left<=0){
if(!still||left<=0)show();
shown=now;
}
const rest=16-(now-t0);
if(!still&&rest>2)setTimeout(work,rest);
else again();
}
function run(n){
left=Math.max(left,n);
if(paused||on||left<=0)return;
on=true;
last=performance.now();
again();
}
function make(m){
const form=FORMS[m.name],
F=typeof form==='function'?form(m.letters):form,
s=skin(F,m.quality||1);
R=new Reaction(F,s,mode,m);
need=Math.round(66/R.dt);
pace=need/(F.grows||3.2);

const move=Object.entries(s.parts).filter(([k])=>k!=='P');
postMessage(
{t:'body',slot,seen:s.seen,...s.parts},
move.map(([,a])=>a.buffer),
);
}
function message(m){
if('still'in m)still=m.still;
if(m.mode)Object.assign(mode,m.mode);
if(m.t==='make'){
make(m);
if(still)run(need);
}
if(!R)return;
if(m.t==='reuse'){
busy=false;
free=m;
if(waiting)show();
return;
}
if(m.t==='grow')run(need);
if(m.t==='wash'){
R.seed();
run(need);
}
if(m.t==='wipe'){
R.seed(m.p,m.r,m.soft);
run(need*0.7);
}
if(m.t==='picture'){
R.picture=m.picture;
R.pins=R.words();
R.seed();
run(need);
}
if(m.t==='mode'){
if('small'in m.mode)R.pins=R.words();
R.weigh();
if(m.wash)R.seed();
run(need);
}
}
return{message,wake:()=>run(0)};
}
