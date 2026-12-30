/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */


import{apps}from'/remix/parts/apps.js';
import{level,watch}from'/remix/parts/stage/levels.js';
import{afterTurn,bookmark}from'/remix/parts/reader.js';
import{whileVisible}from'/remix/parts/visible.js';
import{sceneRatio}from'/remix/parts/surface.js';
import{clip,ease}from'/remix/parts/paintbox.js';

const DT=1/30,
EDGE=0.05,
DOTS={full:2600000,light:450000,still:450000},
APART=30,
SLOW=48,
FEWER=0.66,
LATE=1000,
HELD=[0,0.5,1,1.6,2,2.56,3,3.56,4];
const motion=matchMedia('(prefers-reduced-motion: reduce)');
const query=new URLSearchParams(location.search);


const breath=()=>new Promise((go)=>setTimeout(go));

export async function drive(gl,canvas,plan){
const root=document.documentElement,
stops=[...document.querySelectorAll('[data-stop]')],
held=query.has('u'),
restore=bookmark('[data-stop]');
const s={
gl,
held,
t:0,
u:0,
i:0,

inside:0,
speed:0,
frames:[],
W:0,
H:0,
get calm(){
return level.now==='still'||motion.matches;
},
get app(){
return apps.app;
},
};
let lost=false,
dirty=true,
fence=null,
sent=0,
last=0,
was=0,
reading=0,
share=1,
tired=0,
stop=null;
let drawn=watch(gl);

function layout(){
const bottom=Math.max(0,root.scrollHeight-innerHeight);
const at=stops.map((e)=>e.getBoundingClientRect());
const tops=at.map((r)=>Math.min(bottom,Math.max(0,r.top+scrollY)));
s.frames=stops.map((e,i)=>{
const view=(e.querySelector('[data-view]')??e).getBoundingClientRect();
const say=[...e.querySelectorAll('.caption')].map((c)=>c.getBoundingClientRect());
const toy=e.querySelector('[data-toy]')?.getBoundingClientRect();
const next=tops[i+1]??bottom;
const top=tops[i],
end=Math.min(next,Math.max(top,top+at[i].height-innerHeight));
return{
e,
top,
end,
x:view.left,
y:view.top+scrollY-top,
w:view.width,
h:view.height,
words:say.map((r)=>({x:r.left,y:r.top+scrollY,w:r.width,h:r.height})),
toy:toy&&{x:toy.left,y:toy.top+scrollY,w:toy.width,h:toy.height},
};
});
}

function where(y=scrollY){
const f=s.frames;
for(let i=0;i<f.length-1;i++){
if(y<=f[i].end)return i;
if(y<f[i+1].top)
return i+ease((y-f[i].end)/(f[i+1].top-f[i].end)/(1-2*EDGE)-EDGE);
}
return f.length-1;
}
function placeOf(u){
const i=Math.min(s.frames.length-1,Math.floor(u)),
f=s.frames[i],
next=s.frames[i+1];
if(u===i||!next)return f.top;
let a=f.end,
b=next.top;
for(let k=0;k<24;k++){
const m=(a+b)/2;
if(where(m)<u)a=m;
else b=m;
}
return b;
}
function position(u){
reading=scrollY;
s.u=u;
s.i=Math.round(u);
let light=1;
if(s.calm){
s.u=HELD.reduce((a,b)=>(Math.abs(b-u)<Math.abs(a-u)?b:a));
for(let k=1;k<HELD.length;k++)
light=Math.min(light,Math.abs(u-(HELD[k-1]+HELD[k])/2)/0.09);
}
const f=s.frames[Math.floor(u)],
long=f.end-f.top;
s.inside=Math.min(long,Math.max(0,scrollY-f.top));

if(s.calm&&u===s.i&&long>s.H*0.5){
const part=s.inside/long;
light=Math.min(light,Math.abs(part-0.42)/0.07);
s.inside=part>0.42?long:0;
}
canvas.style.opacity=light<1?ease(light).toFixed(3):'';
}
function size(){
const sharp=sceneRatio(s.W,s.H,devicePixelRatio||1,1,DOTS[level.now]*share,4096);
const w=Math.max(1,Math.round(s.W*sharp)),
h=Math.max(1,Math.round(s.H*sharp));
if(canvas.width!==w||canvas.height!==h)Object.assign(canvas,{width:w,height:h});
s.sharp=sharp;
}
function measure(first){
if(lost||document.hidden)return(dirty=true);
const W=canvas.clientWidth,
H=canvas.clientHeight;
if(!W||!H)return;
dirty=false;
const before=s.frames,
turned=!first&&s.W!==W;
const same=s.W===W&&s.H===H;
Object.assign(s,{W,H});
layout();

if(
same&&
before.every((f,i)=>
['top','end','x','y','w','h'].every((k)=>Math.abs(f[k]-s.frames[i][k])<0.5),
)
)
return;
if(first)restore();
else if(turned&&!held){

const i=Math.max(
0,
before.findLastIndex((f)=>f.top<=reading),
),
old=before[i],
now=s.frames[i],
next=before[i+1];
const part=
reading>old.end&&next
?1+(reading-old.end)/Math.max(1,next.top-old.end)
:(reading-old.top)/Math.max(1,old.end-old.top);
const top=
part>1&&next
?now.end+(part-1)*(s.frames[i+1].top-now.end)
:now.top+clip(part)*(now.end-now.top);
scrollTo({top:afterTurn(top,stops[s.i],now),behavior:'instant'});
}
size();
if(!held)position(where());
plan.size(s);
if(!first)paint();
}
function paint(){
if(!lost)plan.draw(s);
}
function run(n){
for(let k=0;k<n;k++){
s.t+=DT;
plan.step(s,DT);
}
}

function photo(u,warm=4,far=0){
if(!(u>=0&&u<=s.frames.length-1))return;
if(dirty)measure();
const f=s.frames[Math.floor(u)];
scrollTo({top:placeOf(u)+far*(f.end-f.top),behavior:'instant'});
position(u);
plan.jump(s);
run(warm);
paint();
}

function rest(){
if(dirty)measure();
position(where());
plan.jump(s);
run(1);
paint();
}
let asked=0;
const ask=()=>{
if(!asked&&!lost&&!held)
asked=requestAnimationFrame(()=>((asked=0),!document.hidden&&rest()));
};

function lighten(gap){
if(level.now!=='light'||share<1||gap>400)return;
tired=gap>SLOW?tired+1:Math.max(0,tired-1);
if(tired<6)return;
share=FEWER;
size();
}
function frame(now){
if(lost)return false;
if(dirty)measure();
if(level.now!=='full'&&now-last<APART)return;
if(fence){
if(now-sent<LATE&&gl.clientWaitSync(fence,0,0)===gl.TIMEOUT_EXPIRED)return drawn(now,true);
gl.deleteSync(fence);
fence=null;
}
lighten(last?now-last:0);
const dt=Math.min(0.1,last?(now-last)/1000:1/60);
last=now;
position(where());
s.speed+=((scrollY-was)/s.H/Math.max(dt,1e-3)-s.speed)*Math.min(1,dt*12);
was=scrollY;
s.t+=dt;
plan.step(s,dt);
paint();
fence=gl.fenceSync(gl.SYNC_GPU_COMMANDS_COMPLETE,0);
sent=now;
drawn(now);
}
function go(){
stop?.();
stop=null;
if(held||lost)return;
if(s.calm)return rest();
was=scrollY;
stop=whileVisible(frame,{
resume:()=>(last=0),
pause:()=>drawn.rest(),
});
}


root.classList.add('developing');
await breath();
measure(true);
await breath();
if(!lost)await plan.warm(s,breath);
if(held)photo(Math.min(stops.length-1,Math.max(0,+query.get('u')||0)),+(query.get('warm')??4));
else if(s.calm)rest();
else paint();
root.classList.add('lit');
root.classList.remove('developing');
if(held){
window.photograph=photo;
document.title+=' ready';
}else go();

const look=new ResizeObserver(()=>{
dirty=true;
if(held)measure();
else if(s.calm)ask();
});
for(const e of[canvas,...stops])look.observe(e);
addEventListener('scroll',()=>s.calm&&ask(),{passive:true});
document.addEventListener('visibilitychange',()=>!document.hidden&&s.calm&&ask());
motion.addEventListener('change',go);
level.on((now)=>{
drawn=watch(gl);
if(lost)return;
size();
plan.level(now,s);
go();
});

canvas.addEventListener('webglcontextlost',()=>{
lost=true;
stop?.();
look.disconnect();
root.classList.remove('lit');
});

const act=(how)=>{
if(lost)return;
how();
if(held||s.calm){
run(held?12:40);
paint();
}
};
addEventListener('click',(e)=>{
if(e.defaultPrevented)return;
const k=stops.indexOf(e.target.closest('[data-stop]')),
at=k<0?s.i:k;
const button=e.target.closest('button[data-tap]');
if(button)return act(()=>plan.press(s,at));
if(e.target.closest('a, button, summary, input, select, textarea, label')||getSelection()?.toString())
return;
act(()=>plan.tap(s,e.clientX,e.clientY,at));
});

addEventListener('focusin',(e)=>{
if(held||lost||!e.target.matches('button[data-tap]:focus-visible'))return;
const f=s.frames[stops.indexOf(e.target.closest('[data-stop]'))];
if(!f)return;
const r=e.target.getBoundingClientRect(),
low=r.bottom+6-innerHeight,
high=r.top-6;
const by=Math.max(low,Math.min(high,f.top-scrollY));
if(Math.abs(by)>1)scrollBy({top:by,behavior:'instant'});
});
apps.on(({was:before,d})=>{
if(before)act(()=>plan.change(s,d));
});
return s;
}
