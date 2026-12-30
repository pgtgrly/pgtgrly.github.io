/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */

import{bookmark}from'/remix/parts/reader.js';
import{pageTurns}from'/remix/parts/page-turns.js';
import{apps}from'/remix/parts/apps.js';
import{compileScene,early}from'/remix/parts/linking.js';
import{whileVisible}from'/remix/parts/visible.js';
import*as T from'/remix/parts/kit/three.min.js';
import{fetched}from'/remix/parts/kit/fetch.js';
import{mix,smooth}from'/remix/parts/kit/shape.js';
import{air}from'./paint.js';
import{Paintings}from'./paintings.js';
import{Desk}from'./desk.js';
import{flight}from'./flight.js';
import{Heads}from'./heads.js';
import{press}from'./press.js';
import{Scope}from'./scope.js';
import{Show}from'./show.js';
import{stops}from'./stops.js';
import{banners}from'./town/banners.js';
import{height,PADS}from'./town/land.js';
import{Walk}from'./walk.js';

const lowPower=document.documentElement.hasAttribute('data-low-power');

const FINE=9.2,
PIXELS=lowPower?8.6e5:2.4e6,

DOORS={front:-1,job:0,talks:6,studio:8,apps:8,writing:-1,end:9,again:-1},
asked=new URLSearchParams(location.search),
$=(q)=>document.querySelector(q),
$$=(q)=>[...document.querySelectorAll(q)];

class World{
constructor(){
this.root=document.documentElement;
this.calm=matchMedia('(prefers-reduced-motion: reduce)');
this.renderer=new T.WebGLRenderer({
canvas:$('#view'),
antialias:false,
alpha:false,
powerPreference:'high-performance',
});
this.renderer.outputColorSpace=T.LinearSRGBColorSpace;
this.paintings=new Paintings(this.renderer);
this.page=stops();
this.ink=press();
this.art=new T.WebGLRenderTarget(8,8,{samples:4});
this.live=new T.WebGLRenderTarget(8,8,{samples:4});
this.walk=new Walk();
this.heads=new Heads(this.paintings.town.people);
this.scope=new Scope({
button:$('[data-scope]'),
panel:$('.ticket'),
ticket:$('.ticket [data-find]'),
});
this.show=new Show(this.paintings,{
calm:this.calm,
button:$('[data-fuse]'),
said:$('[data-says]'),
gone:()=>this.walk.slip(),
});
this.desk=new Desk(
this.renderer,
this.paintings,
$$('#writing time').map((t)=>t.dataset.mark.split('|')),
);

const[x,z]=PADS.bandstand,
cloth=banners([...new Set($$('#talks [data-place]').map((li)=>li.dataset.place.split(',')[0]))]);
cloth.position.set(x,height(x,z),z);
cloth.rotation.y=0.35;
this.paintings.extra.add(cloth);
this.tilt=[0,0];
this.want=[0,0];
this.pointer=null;
this.quick=0;
this.meet=(cam)=>this.heads.meet(cam);
this.eye=new T.PerspectiveCamera();
this.fine=1;
this.took=[];
this.size();
}
size(){
const w=innerWidth,
h=innerHeight;
this.walk.aspect=w/h;
this.dpr=Math.min(devicePixelRatio||1,lowPower?1:2,Math.sqrt(PIXELS/(w*h)))*this.fine;
this.W=Math.round(w*this.dpr);
this.H=Math.round(h*this.dpr);
const canvas=this.renderer.domElement;
if(canvas.width!==this.W||canvas.height!==this.H)this.renderer.setSize(this.W,this.H,false);
for(const t of[this.art,this.live]){
if(t.width===this.W&&t.height===this.H)continue;
t.samples=lowPower?0:this.W*this.H>1.72e6?2:4;
t.setSize(this.W,this.H);
}
this.ink.uniforms.uRes.value.set(this.W,this.H);
this.desk.size(w,h,this.dpr);
}

pace(ms){
if(ms>1500||this.enough||this.took.push(ms)<45)return;
const mean=this.took.reduce((a,b)=>a+b)/this.took.length;
this.took=[];
if(this.was&&mean>this.was*0.93){
this.fine/=0.8;
this.enough=true;
}else if(mean>25&&this.fine>0.45){
this.was=mean;
this.fine*=0.8;
}else return(this.was=0);
this.size();
}
door(i){
return this.desk.door(DOORS[this.page.list[i].name]??-1);
}

push(i,k){
const el=this.page.list[i]?.sheet;
if(!el)return[0,0];
const a=el.offsetWidth/innerWidth,
b=el.offsetHeight/innerHeight;
return a>0.8?[0,b*0.42*k]:[a*0.44*k*smooth(0.12,0.3,b),0];
}

frame(u,time,all=false){
air.uTime.value=time;
const{page,desk,ink,paintings,scope,walk}=this,
last=page.list.length-1,
i=Math.min(last,Math.floor(u)),
t=u-i,
a=this.door(i),
b=i<last?this.door(i+1):a,
name=page.list[t<0.5?i:i+1].name,
full=desk.full[2],
place=t?flight(a.place,b.place)(smooth(0,1,t)*0.7+t*0.3):a.place,
w=place[2],
{letter,box,place:here}=t<0.5?a:b,
far=Math.log(w/here[2])/Math.log(((box?box[2]-box[0]:1)*1.5)/here[2]),
inside=letter>=0&&far<0.02;

const of=(n)=>(page.list[n]?.name==='writing'?1:0),
turn=of(i)?1-smooth(0,0.42,t):of(i+1)?smooth(0.5,1,t):0;
desk.hold(this.tilt,Math.min(1,w/full),turn);
ink.uniforms.uTilt.value.set(this.tilt[0]*0.25,this.tilt[1]*0.25);
walk.stop(name);
paintings.busy=false;
paintings.move(walk.spot());
const ending=page.list[i].name==='end'||page.list[i].name==='again';
paintings.ending(ending);
desk.end=ending&&(t>0.02||page.list[i].name==='again')?1:0;

const eye=scope.open>0&&letter===DOORS.job;
ink.uniforms.uScope.value=eye?smooth(0,1,scope.open):0;
if(letter>=0&&far<1){
const k=1-smooth(0,0.8,far),
p=this.push(i,k),
q=this.push(i+1,k),
m=a.letter===b.letter?smooth(0,1,t):t<0.5?0:1;
paintings.draw(letter%10,this.live,this.W,this.H,{
look:eye?(cam)=>scope.aim(cam,this.W<this.H):null,
push:[mix(p[0],q[0],m),mix(p[1],q[1],m)],
});
this.eye.copy(paintings.cam);
}
this.small(inside,letter,ending,name,all);


this.missing=
this.calm.matches&&
(inside
?ending&&desk.letters.some(({i})=>!desk.done[1][i])
:desk.letters.some(({i})=>!desk.done[desk.end][i])||
((name==='writing'||desk.turn>0||name==='apps')&&desk.stamped<desk.back.n));
if(!inside)
desk.draw(this.art,place,{letter,box,far,live:this.live.texture,aspect:this.W/this.H});
this.print(inside,letter,far,w,u);
this.root.dataset.at=page.list[Math.round(u)].name;

this.root.style.setProperty('--away',Math.min(1,Math.min(u,last-u)*5).toFixed(3));
this.root.style.setProperty('--turned',Math.max(0,1-(1-turn)*6).toFixed(3));
}

small(inside,letter,ending,name,all){
const{desk}=this,
meet=ending?this.meet:null;
if(inside&&!all){

if(ending&&this.odd&&!this.paintings.busy)desk.fill(false,1,this.meet);
this.odd=!this.odd;
return;
}
if(this.paintings.busy&&!all)return;
if(
!inside&&
!desk.fill(all,desk.end,meet)&&
!this.calm.matches&&
letter<0&&
!all&&
desk.turn<0.5
)
desk.freshen(meet);
if(name==='writing'||desk.turn>0||name==='apps')desk.stamps(all);
}
print(inside,letter,far,w,u){
const{ink,dpr,W,H}=this,
px=W/w,
m=ink.uniforms.uMm.value;
if(inside)m.set(W/2/(FINE*dpr),0,0,0,H/2/(FINE*dpr),0,0,0,1);
else this.desk.onto(m);
ink.uniforms.uPx.value=inside?FINE*dpr:px;
ink.uniforms.uDots.value=inside
?0.26
:mix(0.26,0.75,smooth(0,0.12,far))*(1-smooth(36*dpr,90*dpr,px));
ink.uniforms.uRim.value=
letter>=0
?(1-smooth(0,0.1,far))*
Math.max(8,Math.min(16,innerWidth*0.012))*
dpr*
(1-ink.uniforms.uScope.value)
:0;

ink.uniforms.uSlip.value=0.12+0.05*u;
ink.uniforms.tArt.value=inside?this.live.texture:this.art.texture;
this.renderer.render(ink.scene,ink.eye);
}
tick(dt,time){
const{paintings,scope,walk,page}=this,


u=scope.want?page.list.findIndex((s)=>s.name==='job'):page.at(),
stop=page.list[Math.round(u)].name;
this.tilt=this.tilt.map((v,i)=>mix(v,this.want[i],1-Math.exp(-dt*5)));
if(this.quick<=0){
this.want=[0,0];
this.pointer=null;
}
scope.tick(dt);
if(scope.want)walk.glass(scope.off(paintings.face),0.11,this.calm.matches?1:dt);
paintings.town.places.eyes.rotation.y=-scope.yaw*scope.open;
paintings.town.tick.forEach((f)=>f(time));
paintings.cast.tick(dt);
this.heads.tick(dt,stop,this.eye,this.pointer,this.quick>0);
this.quick-=dt;
this.show.tick(dt,time,stop==='studio'||stop==='apps');
this.frame(u,time);
}
hands(){
addEventListener('click',(e)=>{
if(e.target.closest('a,button,.sheet,.ticket')||this.scope.want||this.calm.matches)return;
const x=(e.clientX/innerWidth)*2-1,
y=(e.clientY/innerHeight)*2-1;
this.want=[x,y];
this.pointer=[x,y];
this.quick=0.65;
if(scrollY>innerHeight*0.3)this.paintings.cast.touched(this.eye,x,-y);
});
}
}

export async function begin(flat){
await Promise.all(
["100px 'Wish You'","20px 'Lakeside'","700 20px 'Lakeside'"].map((f)=>document.fonts.load(f)),
).catch(()=>0);
const world=(window.world=new World());
const{renderer,desk,ink,paintings}=world;
if(early(renderer.getContext()))
await Promise.all([
compileScene(renderer,paintings.scene,paintings.cam),
compileScene(renderer,desk.scene,desk.lens),
compileScene(renderer,ink.scene,ink.eye),
]);
if(window.loading?.on&&!lowPower){
const main=new T.WebGLRenderTarget(4,4);
await fetched(renderer,paintings.scene,paintings.cam,{main});
await fetched(renderer,desk.scene,desk.lens,{main});
main.dispose();
}
const restore=bookmark('[data-stop]');
world.root.classList.add('js');
world.size();
world.page.measure();
const reveal=(i,_,control)=>world.page.read(i,control);
restore(reveal);
const turns=pageTurns('[data-stop]',{reveal});
let later=0;
addEventListener('resize',()=>{
clearTimeout(later);
later=setTimeout(()=>{
if(!innerWidth||!innerHeight)return;
world.size();
world.page.measure();
turns.fit();
if(!asked.has('u'))wake();
},90);
});
if(asked.has('u'))return still(world,+asked.get('u'));
world.hands();
document.addEventListener('focusin',({target})=>{
if(!target.matches(':focus-visible')||!world.root.classList.contains('js'))return;
const stop=target.closest('[data-stop]'),
i=world.page.list.findIndex((s)=>s.el===stop);
if(i<0||world.scope.want)return;
const r=target.getBoundingClientRect();
if(Math.abs(world.page.at()-i)>0.01||r.top<4||r.bottom>innerHeight-4)
world.page.read(i,target);
});

let lost=false;
$('#view').addEventListener('webglcontextlost',()=>{
lost=true;
turns.dispose();
clearTimeout(later);
flat();
});
let painted=false,
running=false;
let last=performance.now(),
time=0;
const loop=(t)=>{
if(lost)return false;

const calm=world.calm.matches;
if(!calm)world.pace(t-last);
const dt=calm?0.05:Math.min(0.05,Math.max(0,t-last)/1000);
last=t;
if(!world.calm.matches)time+=dt;
world.tick(dt,time);
if(!painted){
painted=true;
document.documentElement.classList.add('lit','ready');
}
if(calm&&!world.missing&&!world.show.stall.busy){
running=false;
return false;
}
};
function wake(){
if(running||lost)return;
running=true;
whileVisible(loop,{
resume(t){
last=t;
},
});
}
addEventListener('scroll',wake,{passive:true});
addEventListener('click',({target})=>{
if(target.closest('[data-scope],[data-shut],[data-next-view],[data-fuse]'))wake();
});
world.calm.addEventListener('change',wake);
apps.onFrame(wake);
wake();
}

async function still(world,u){
const{scope,show}=world;
await document.fonts?.ready;
if(asked.has('scope')){
[scope.yaw,scope.pitch]=asked.get('scope').split(',').map(Number);
scope.look();
scope.open=1;
}
if(asked.has('bang')){
show.stall.light(false,()=>{});
show.stall.fuse=0.001;
for(let t=0;t<+asked.get('bang');t+=0.02)show.stall.tick(0.02,t);
}
window.photograph=(n)=>sit(world,n);
sit(world,u);
document.documentElement.classList.add('lit','ready');
document.title+=' ready';
}
function sit(world,u){
const{page,heads,paintings}=world;
world.show.film.tick(1,3);
if(u>page.list.length-1)return'none';
scrollTo({top:u?page.y(u):0,behavior:'instant'});
world.frame(u,3,true);
const stop=page.list[Math.round(u)]?.name;
if(asked.has('looks'))
for(let i=0;i<400;i++)
heads.tick(0.05,stop,world.eye,asked.get('looks').split(',').map(Number),true);
else heads.tick(9,stop,world.eye,null,false);
for(let i=0;i<11;i++)paintings.cast.tick(0.05);
paintings.stale(paintings.cast.at);
world.frame(u,3,true);
return'ok';
}
