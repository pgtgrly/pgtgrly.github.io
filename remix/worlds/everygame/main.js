/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */

import{whenVisible,whileVisible}from'/remix/parts/visible.js';
import{AGES}from'./ages.js';
import{apps}from'/remix/parts/apps.js';
import{speller}from'/remix/parts/words.js';
import{draw as mark}from'/remix/parts/marks.js';
import{clamp,fit,mix}from'./place.js';
import{Plain}from'./plain.js';
import{hear,shake,tally}from'./players.js';
import{Rally}from'./rally.js';
import{bookmark}from'/remix/parts/reader.js';
import{Sheets}from'./sheets.js';
import{Shelf}from'./shelf.js';
import{Show}from'./show.js';
import{Sound}from'/remix/parts/sound/sound.js';
import{Stage}from'./stage.js';
import{plan}from'./tune.js';

const lowPower=document.documentElement.hasAttribute('data-low-power');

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
stage.size(
W,
H,
Math.min(
devicePixelRatio||1,
lowPower?1:2,
Math.sqrt((lowPower?8e5:Math.min(W,H)<700?2e6:3e6)/(W*H)),
),
);
const[menu,exits,bio]=[$('.home > .top'),$('.exits'),$('.bio')];


const below=matchMedia('(max-width: 1000px)').matches;
const exitTop=below?Math.max(exits.offsetTop,menu.offsetHeight):exits.offsetTop;
const head=Math.max(menu.offsetHeight,exitTop+exits.offsetHeight)+6;
return fit(W,H,{head,say:bio.offsetHeight+14});
};
const restore=bookmark();
const reading=scrollY>1;
D.documentElement.classList.add('js');
let view=measure();
const rally=new Rally(view,7);
const show=new Show(stage,rally,view);
show.patient=pin!==null;
const sheets=new Sheets(D);
const sound=new Sound(plan);
const shelf=$('.shelf canvas')&&new Shelf($('.shelf canvas'));


const row=$('.shelf .apps-nav');
let atShelf=false;
if(row&&pin===null)
new IntersectionObserver(([entry])=>{
atShelf=entry.isIntersecting;
}).observe(row);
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
sheets.show(i);
D.body.dataset.stop=s.name;


D.body.dataset.age=s.age;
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
}else show.ask(s.age);
if(pin===null&&s.age>=LAST-1)show.prepareFan().then(()=>note('all'));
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
show.turned=(ring)=>{
sound.play('turn',{gap:0.4});
rally.plain();
lift[ring.to]=sheets.stops[stop].words?1:0;
};

hear(rally,sound);
if(!calm)shake(rally,$('.glass'));


const sign=()=>{
if(!apps.app)return;
show.made[APPS]?.sign(apps.app,mark,rally.t,still||held);
show.halves?.made[APPS]?.sign(apps.app,mark,rally.t,true);
};
show.done=(i)=>{
if(i===APPS)sign();
if(held)refresh();
};
apps.on(()=>{
sound.play('app');
if(apps.app!==speller&&rally.lit)rally.plain();
shelf?.show(apps.at,still||held);
});
apps.onFrame(()=>{
sign();
if(held)refresh();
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
}
function draw(more={}){
const scene={view,rally,t:rally.t,bare,...more};
show.draw(scene,lift);

const age=+D.body.dataset.age;
const instead=show.who(age)!==age;
if(instead!==draw.instead)D.body.classList.toggle('instead',(draw.instead=instead));
}


let awake=false,
running=false;
function wake(){
if(!awake||running)return;
running=true;
whileVisible(frame,{
resume(time){
last=time;
},
});
}
function refresh(){
frame.y=null;
wake();
}
function frame(now){
const dt=clamp((now-last)/1000,0,0.1);
last=now;
if(still)return;

if(held&&scrollY===frame.y&&show.made.length===frame.made){
if(show.rough)return draw({quiet:true,passes:2});
running=false;
return false;
}
[frame.y,frame.made]=[scrollY,show.made.length];
show.watch(dt);
step(Math.min(dt,0.05));
draw(held?{quiet:true,passes:8,jump:true}:{});
note('first');
}


const hold=$('[data-hold]');
const keep=(on)=>{
held=on;
if(held){
shelf?.show(apps.at,true);
sign();
}
refresh();
hold.setAttribute('aria-pressed',on);
};
hold.addEventListener('click',()=>keep(!held));
function read(i,target){
const s=sheets.stops[i];


let y=Math.max(0,s.at-s.lead+4);
scrollTo({top:y,behavior:'instant'});
if(!target)return;
const floor=innerHeight-(s.aside?.offsetHeight??0)-24;
const b=target.getBoundingClientRect();
if(b.bottom>floor){
y+=Math.min(b.bottom-floor,b.top-s.lead);
scrollTo({top:y,behavior:'instant'});
}
}
D.addEventListener('focusin',(e)=>{
const i=sheets.stops.findIndex((s)=>s.el.contains(e.target));
if(i>=0&&i!==stop&&e.target.matches(':focus-visible'))read(i,e.target);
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
refresh();
rally.resize(view);
show.resize(view);
lay();
if(at?.i===APPS&&atShelf)read(at.i,row);
else if(at)go(at);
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
get view(){
return view;
},
};


async function begin(){
resize();
if(pin===null&&!reading)back();
let usingShelf=false;
restore((i,_,target)=>{
read(i,target);
usingShelf=!!target&&i===APPS;
});
sheets.show(placed().i);
await show.prepare(0);
await D.fonts?.ready;
size='';
const at=placed();
const keepRow=
row&&at.i===APPS&&(atShelf||(usingShelf&&row.getBoundingClientRect().top<innerHeight));
resize();
if(keepRow)read(at.i,row);
else go(at);
if(calm)keep(true);
if(pin!==null){
await window.photograph(pin,+(asked.get('warm')||60));
D.title+=' ready';
}else{

const{i}=placed();
await show.prepare(sheets.stops[i].age);
}
if(!still){
awake=true;
addEventListener('scroll',wake,{passive:true});
wake();
}

if(!lowPower&&pin===null)window.loading?.wait(all());
D.documentElement.classList.add('ready');




if(lowPower)return;
for(let i=1;i<=APPS+1&&pin===null;i++){
await new Promise((r)=>setTimeout(r,i<3?60:500));
if(document.hidden)await whenVisible();
await show.prepare(i);
}
}

async function all(){
while(window.loading.on&&!show.whole){
await show.prepareFan();
await new Promise((go)=>setTimeout(go,30));
}
note('all');
}
addEventListener('resize',resize);
begin();
