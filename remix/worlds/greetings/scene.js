/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */

import*as T from'/remix/parts/kit/three.min.js';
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

const FINE=9.2,
PIXELS=2.4e6,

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
this.held=0;
this.holding=false;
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
this.dpr=Math.min(devicePixelRatio||1,2,Math.sqrt(PIXELS/(w*h)))*this.fine;
this.W=Math.round(w*this.dpr);
this.H=Math.round(h*this.dpr);
this.renderer.setSize(this.W,this.H,false);
this.art.setSize(this.W,this.H);
this.live.setSize(this.W,this.H);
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
turn=Math.max(of(i)?1-smooth(0,0.42,t):of(i+1)?smooth(0.5,1,t):0,this.held);
desk.hold(this.tilt,Math.min(1,w/full),turn);
ink.uniforms.uTilt.value.set(this.tilt[0]*0.25,this.tilt[1]*0.25);
walk.stop(name);
paintings.busy=false;
paintings.move(walk.spot());
const ending=page.list[i].name==='end'||page.list[i].name==='again';
paintings.ending(ending);
desk.end=ending&&(t>0.02||page.list[i].name==='again')?1:0;
if(scope.want&&page.list[i].name!=='job')scope.shut();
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
if(!inside)
desk.draw(this.art,place,{letter,box,far,live:this.live.texture,aspect:this.W/this.H});
this.print(inside,letter,far,w,u);
this.root.dataset.at=page.list[Math.round(u)].name;

this.root.style.setProperty(
'--away',
Math.min(1,Math.max(this.held*5,Math.min(u,last-u)*5)).toFixed(3),
);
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
u=page.at(),
stop=page.list[Math.round(u)].name;
this.tilt=this.tilt.map((v,i)=>mix(v,this.want[i],1-Math.exp(-dt*5)));
this.held=mix(this.held,this.holding&&u<0.2?1:0,1-Math.exp(-dt*6));
if(this.held<0.002)this.held=0;
scope.tick(dt);
if(scope.want)walk.glass(scope.off(paintings.face),0.11,dt);
paintings.town.places.eyes.rotation.y=-scope.yaw*scope.open;
paintings.town.tick.forEach((f)=>f(time));
paintings.cast.tick(dt);
this.heads.tick(dt,stop,this.eye,this.pointer,this.quick>0);
this.quick-=dt;
this.show.tick(dt,time,stop==='studio'||stop==='apps');
this.frame(u,time);
}

hands(){
addEventListener('pointermove',(e)=>{
this.want=[(e.clientX/innerWidth)*2-1,(e.clientY/innerHeight)*2-1];
this.pointer=[...this.want];
this.quick=0.4;
});
let wait=0;
const off=()=>{
clearTimeout(wait);
this.holding=false;
};
addEventListener('pointerdown',(e)=>{
if(e.target.closest('a, button, .sheet'))return;
if(scrollY>innerHeight*0.3)
return this.paintings.cast.touched(
this.eye,
(e.clientX/innerWidth)*2-1,
1-(e.clientY/innerHeight)*2,
);
wait=setTimeout(()=>(this.holding=true),220);
});
for(const n of['pointerup','pointercancel','scroll','blur'])
addEventListener(n,off,{passive:true});
}
}

export async function begin(flat){
await Promise.all(
["100px 'Wish You'","20px 'Lakeside'","700 20px 'Lakeside'"].map((f)=>document.fonts.load(f)),
).catch(()=>0);
const world=(window.world=new World());
let later=0;
addEventListener('resize',()=>{
clearTimeout(later);
later=setTimeout(()=>world.size(),90);
});
if(asked.has('u'))return still(world,+asked.get('u'));
world.hands();

let lost=false;
$('#view').addEventListener('webglcontextlost',()=>{
lost=true;
flat();
});
let painted=false;
let last=performance.now(),
time=0;
const loop=(t)=>{
if(lost)return;
requestAnimationFrame(loop);
if(document.hidden)return;
world.pace(t-last);
const dt=Math.min(0.05,Math.max(0,t-last)/1000);
last=t;
if(!world.calm.matches)time+=dt;
world.tick(dt,time);
if(!painted){
painted=true;
document.documentElement.classList.add('ready');
}
};
requestAnimationFrame(loop);
}

async function still(world,u){
const{scope,show}=world;
await document.fonts?.ready;
if(asked.has('scope')){
[scope.yaw,scope.pitch]=asked.get('scope').split(',').map(Number);
scope.look();
scope.open=1;
}
if(asked.has('turned'))world.held=1;
if(asked.has('bang')){
show.stall.light(false,()=>{});
show.stall.fuse=0.001;
for(let t=0;t<+asked.get('bang');t+=0.02)show.stall.tick(0.02,t);
}
window.photograph=(n)=>sit(world,n);
sit(world,u);
document.documentElement.classList.add('ready');
document.title+=' ready';
}
function sit(world,u){
const{page,heads,paintings}=world;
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
