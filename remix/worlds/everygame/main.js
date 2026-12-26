/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */

import{AGES}from'./ages.js';
import{apps}from'/remix/parts/apps.js';
import{Hands}from'./hands.js';
import{draw as mark}from'/remix/parts/marks.js';
import{clamp,fit,mix}from'./place.js';
import{Plain}from'./plain.js';
import{hear,shake,tally}from'./players.js';
import{Rally}from'./rally.js';
import{Sheets}from'./sheets.js';
import{Shelf}from'./shelf.js';
import{Show}from'./show.js';
import{Sound}from'/remix/parts/sound/sound.js';
import{Stage}from'./stage.js';
import{plan}from'./tune.js';

const D=document;
const $=(s)=>D.querySelector(s);
const asked=new URLSearchParams(location.search);
const pin=asked.has('u')?+asked.get('u'):null;
const calm=matchMedia('(prefers-reduced-motion: reduce)').matches;
const LAST=AGES.length-1;
const APPS=4;
const ALL=10;
const started=performance.now();
const log={};
const note=(what)=>(log[what]??=Math.round(performance.now()-started));


let W=0;
let H=0;
let stage;
const canvas=$('#view');
try{
if(asked.has('nogl'))throw 0;
stage=new Stage(canvas);
}catch{
stage=new Plain(canvas);
}
const measure=()=>{
W=D.documentElement.clientWidth;
H=$('.glass').clientHeight;
stage.size(W,H,Math.min(devicePixelRatio||1,2));
const[menu,exits,bio]=[$('.home > .top'),$('.exits'),$('.bio')];
const head=Math.max(menu.offsetHeight,exits.offsetTop+exits.offsetHeight)+6;
return fit(W,H,{head,say:bio.offsetHeight+14});
};
let view=measure();
const rally=new Rally(view,7);
const show=new Show(stage,rally,view);
show.patient=pin!==null;
const sheets=new Sheets(D);
const hands=new Hands($('.hand'),rally);
hands.view=view;
const sound=new Sound(plan);
const shelf=$('.shelf canvas')&&new Shelf($('.shelf canvas'));
const lift=AGES.map(()=>0);
let bare=0;
let stop=-1;
let held=calm&&pin===null;
let still=pin!==null;
let posed=still;

const lay=()=>{
const top=$('.home > .top').offsetHeight+8;

const clear=view.see(-(view.X-0.06),0.3,0.4-view.Z)[0]+14;
D.body.style.setProperty('--between',`${Math.round(W-clear*2)}px`);
sheets.measure(H,top,D.documentElement.clientHeight);

const{name}=view;
const bio=$('.bio');
const under=name.y+name.bh*name.rows;
bio.style.top=`${Math.round(Math.max(under+4,under+(view.top-under-bio.offsetHeight)*0.45)-top)}px`;
};


const placed=()=>sheets.find(scrollY);
function follow(dt){
const{i,k}=placed();
const s=sheets.stops[i];
const was=sheets.stops[stop];
if(i!==stop){
stop=i;
D.body.dataset.stop=s.name;
rally.waits(s.name==='studio',posed||held);

const strip=
was&&
((was.name==='fan'&&s.name==='dark')||
(was.name==='dark'&&s.name==='fan')||
(was.age===LAST&&s.age===LAST));
if(strip||!was||held||posed){
show.ask(s.age,true);
lift[s.age]=s.words&&!(strip&&was.age===s.age)?1:lift[s.age];
if(!strip)lift[s.age]=s.words?1:0;
sheets.show(i);
paint(s.age);
}else show.ask(s.age);
}
if(s.name==='fan'&&show.age===LAST&&!show.ring)
show.fanOut(clamp(k/0.34),clamp((k-0.7)/0.28));
else if(show.fan)show.fanOut(0,0);
const age=sheets.stops[stop];
if(!show.ring&&show.age===age.age)
lift[show.age]=mix(
lift[show.age],
age.words&&!rally.lit?1:0,
held||posed?1:Math.min(1,dt*5),
);

if(rally.lit!==follow.lit)D.body.classList.toggle('lit',(follow.lit=rally.lit));
const end=s.name==='dark'&&show.age===0;
bare=clamp(bare+(end?dt/2.4:-dt*1.6));
if(posed||held)bare=end?1:0;
if(end&&!follow.told)$('[data-tally]').textContent=tally(rally);
follow.told=end;
const{fan,ring}=show;
const band=
s.name==='dark'
?0
:fan&&fan.open>0.5&&fan.close<0.6
?ALL
:ring&&ring.t>0.12
?ring.to
:show.age;
if(band!==sound.at)sound.mood(band);
}
const paint=(age)=>{
D.body.dataset.age=age;
};
show.turned=(ring)=>{
sound.play('turn',{gap:0.4});
rally.plain();
ring.stop=stop;
ring.was=sheets.now;
lift[ring.to]=sheets.stops[stop].words?1:0;
};
show.landed=(age)=>{
sheets.show(sheets.stops[stop].age===age?stop:sheets.now);
paint(age);
};

hear(rally,sound);
if(!calm)shake(rally,$('.glass'));


const sign=()=>{
if(apps.app)show.made[APPS]?.sign(apps.app,mark,rally.t);
};
show.done=(i)=>i===APPS&&sign();
apps.on(()=>{
sound.play('app');
sign();
shelf?.show(apps.at);
});
$('[data-fuse]').addEventListener('click',()=>{
if(held)keep(false);
rally.light();
});


let last=0;
function step(dt){
follow(dt);
if(!held)rally.step(dt);
show.step(dt);
shelf?.step(dt);
const age=show.ring&&show.ring.t>0.25?show.ring.to:show.age;
hands.step(dt,AGES[show.who(age)].flat);
}
function draw(more={}){
const scene={view,rally,t:rally.t,bare,...more};
show.draw(scene,lift);

const age=+D.body.dataset.age;
const instead=show.who(age)!==age;
if(instead!==draw.instead)D.body.classList.toggle('instead',(draw.instead=instead));
const{ring}=show;
if(ring){
if(ring.t>0.45)paint(ring.to);
sheets.show(ring.stop,{from:ring.was,x:ring.x,y:ring.y,r:ring.r});
}else if(sheets.ring)sheets.show(sheets.now);
}
function frame(now){
requestAnimationFrame(frame);
const dt=clamp((now-last)/1000,0,0.1);
last=now;
if(still)return;

if(held&&scrollY===frame.y&&show.made.length===frame.made)
return show.rough&&draw({quiet:true,passes:2});
[frame.y,frame.made]=[scrollY,show.made.length];
show.watch(dt);
step(Math.min(dt,0.05));
draw(held?{quiet:true,passes:8,jump:true}:{});
note('first');
}


const hold=$('[data-hold]');
const keep=(on)=>{
held=on;
hold.setAttribute('aria-pressed',on);
};
hold.addEventListener('click',()=>keep(!held));
hands.taken=()=>{
if(held&&!calm)keep(false);
};
D.addEventListener('focusin',(e)=>{
const i=sheets.stops.findIndex((s)=>s.el.contains(e.target));
if(i>=0&&i!==stop&&e.target.matches(':focus-visible'))
scrollTo({top:sheets.stops[i].at,behavior:'instant'});
});


const go=({i,k})=>{
const s=sheets.stops[i];
scrollTo({top:s.at+k*s.long-s.lead,behavior:'instant'});
};
let size='';
function resize(){

const now=`${D.documentElement.clientWidth} ${$('.glass').clientHeight}`;
if(now===size)return;
const at=size&&placed();
size=now;
view=measure();
rally.resize(view);
show.resize(view);
hands.view=view;
lay();
if(at)go(at);
}


const KEPT='everygame-place';
history.scrollRestoration='manual';
const kept=(value)=>{
try{
if(value)sessionStorage.setItem(KEPT,JSON.stringify(value));
return JSON.parse(sessionStorage.getItem(KEPT));
}catch{
return null;
}
};
addEventListener('pagehide',()=>kept(placed()));
function back(){
const[visit]=performance.getEntriesByType('navigation');
const before=kept();
if(before&&visit?.type!=='navigate')go(before);
else D.getElementById(location.hash.slice(1))?.scrollIntoView();
}


const yOf=(u)=>{
const i=Math.min(Math.floor(u),sheets.stops.length-1);
const s=sheets.stops[i];
const k=u-i||(s.name==='fan'?0.52:0.02);
return u?s.at+s.long*k:0;
};
window.photograph=async(u,warm=60)=>{
$('.exits').style.visibility=u>0.3?'hidden':'';
scrollTo({top:yOf(u),behavior:'instant'});
const s=sheets.stops[Math.floor(u)];
await show.prepare(s.age);
if(s.name==='fan')await show.prepareFan();
window.world.run(warm);
};
window.world={

live(){
posed=false;
},
run(n,more={quiet:true,passes:4,jump:true}){
for(let i=0;i<n;i++)step(1/60);
draw(more);
},
log,
show,
rally,
sound,
sheets,
hands,
get view(){
return view;
},
};


async function begin(){
await show.prepare(0);
await D.fonts?.ready;
resize();
$('.hand').hidden=false;
if(calm)keep(true);
if(pin!==null){
await window.photograph(pin,+(asked.get('warm')||60));
D.title+=' ready';
}else{

back();
const{i}=placed();
await show.prepare(sheets.stops[i].age);
}
requestAnimationFrame(frame);
D.documentElement.classList.add('ready');

for(let i=1;i<=LAST&&pin===null;i++){
await new Promise((r)=>setTimeout(r,i<3?60:500));
await show.prepare(i);
}
note('all');

const near=()=>{
if(sheets.stops[stop].age<LAST-1)return setTimeout(near,700);
show.prepareFan();
};
if(pin===null)near();
}
addEventListener('resize',resize);
begin();
