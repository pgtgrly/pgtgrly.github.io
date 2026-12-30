/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */






import{start}from'/remix/parts/kit/world.js';
import{Sound}from'/remix/parts/sound/sound.js';
import{loaded}from'/remix/parts/faces.js';
import{plan as sounds}from'./tune.js';
import{S}from'./shared.js';
import{clamp,mix}from'/remix/parts/kit/shape.js';
import{GAP,STEP}from'./run/track.js';
import{plan as lay}from'./run/lay.js';
import{mini}from'./run/mini.js';
import{rails}from'./run/rails.js';
import{marbles,roll}from'./run/marbles.js';
import{ROOM}from'./run/glass.js';
import{stuffs}from'./room/stuff.js';
import{tools}from'./room/tools.js';
import{wall}from'./room/wall.js';
import{workshop}from'./room/workshop.js';
import{gate}from'./stops/gate.js';
import{post}from'./stops/post.js';
import{shelf}from'./stops/shelf.js';
import{word}from'./stops/word.js';
import{bells}from'./stops/bells.js';
import{bomb}from'./stops/bomb.js';
import{board}from'./stops/board.js';
import{showing}from'./stops/showing.js';
import{wheel}from'./stops/wheel.js';
import{beams}from'./stops/beams.js';
import{funnel}from'./stops/funnel.js';
import{lift}from'./stops/lift.js';
import{crew}from'./crew/crew.js';
import{shoot,PAGE}from'./view/camera.js';
import{bookmark}from'/remix/parts/reader.js';
import{signs}from'./view/signs.js';
import{controls,floorAt,tap,platePosition}from'./play.js';
await loaded;

const HOURS=[

[
0,
{
sun:[322,36],
sunC:[1,0.86,0.66],
sunI:5.2,
moon:[1,0.25,0],
env:0.95,
ao:[0.9,1.2,80],
bloom:1,
vignette:1.15,
sat:1.1,
fog:[0,0,0,0],
},
],
[1,{sun:[318,40],sunC:[1,0.88,0.7]}],
[2,{sun:[318,38],sunC:[1,0.84,0.62],moon:[0.95,0.3,0]}],
[3,{sun:[308,24],sunC:[1,0.66,0.36],sunI:5,moon:[0.75,0.6,0]}],
[4,{sun:[302,16],sunC:[1,0.5,0.22],sunI:4,moon:[0.4,1,0]}],
[5,{sun:[300,12],sunC:[0.45,0.55,1],sunI:1.1,moon:[0.06,1.5,0],env:1.05}],
];


function*stations(w,k){
gate(w,k);
post(w,k);
yield;
const ledge=shelf(w,k);
w.word=word(w,k);
bells(w,k);
yield;
w.bomb=bomb(w,k,ledge);
w.board=board(w,k,ledge);
yield;
w.crew=crew(w,ledge);
showing(w);
yield;
wheel(w,k);
beams(w,k);
yield;
funnel(w,k);
lift(w,k);
workshop(w,k);
}


function passing(w){
const tr=w.M.track;
let last=w.clock;
return()=>{
const[a,b]=[last,w.clock];
last=b;
if(b<=a||b-a>1)return;
for(const h of w.hear){
const p=Math.floor((a-h.t)/GAP),
q=Math.floor((b-h.t)/GAP);
if(p===q)continue;
const[,y]=tr.P[Math.min(tr.n-1,Math.max(0,(h.t/STEP)|0))];
if(Math.abs(y-w.A.y)>14)continue;
const k=((-q%w.count)+w.count)%w.count;
if(!w.gone[k]&&w.lag[k]<0.05)h.f(k);
}
};
}

const STAY=0.28;

const plan={
seed:4,
near:0.5,
far:260,
shift:0,
sway:0.5,
settle:20,
shadow:2048,
sunFar:150,
light:HOURS,
lens:{warm:0.08},
sky:{
head:ROOM.replace('uniform float uDay,uLamp;','\n#define uDay uMoon.x\n#define uLamp uMoon.y\n'),
extra:'c=room(d);',
},
routes:[
{
keys:[
[0,[0,0,40],[0,0,0],30,0.5,1.14,30],
[5,[0,0,40],[0,0,0],30,0.5,1,30],
],
},
],
*build(w){
w.M=w.band?mini(w.word):lay(w.narrow);
w.boxes=[];
w.acts=[];
w.hear=[];
w.floorAt=floorAt;
w.noise=()=>{};
const k=tools(w,stuffs(w));
yield;
wall(w,k);
yield;
const wires=rails(w,k);
yield;
marbles(w,wires);
yield;
if(w.band){
bandOf(w);
yield'open';
return;
}
const sound=new Sound(sounds);
w.noise=(name,how)=>sound.play(name,how);
let mood=-1;
w.acts.push((dt,u)=>{
if(Math.round(u)!==mood)sound.mood((mood=Math.round(u)));
});

const later=stations(w,k);
later.next();

const way=(u,raw)=>{


if(raw!==u)return u+(w.over?.[u]?Math.min(PAGE,Math.max(0,raw-u)):0);
const i=Math.floor(Math.min(u,5)),
f=u-i,
long=w.over?.[i]?PAGE:0,
off=long?0.28:i?STAY:0.1;
if(i===5||f<=off)return i+Math.min(long,f);
return i+mix(long,1,clamp((f-off)/(1-STAY-off)));
};
let was;
plan.at=(u,raw)=>{

w.leap=Math.abs(raw-(was??raw))>0.4;
was=raw;
return(w.aim=way(u,raw));
};
w.acts.push(passing(w));
yield 1;
yield'open';
yield*later;
yield 99;
},
unfold(w){
if(w.band)return;
const restore=bookmark();
document.documentElement.classList.add('js');
return()=>{


signs(w);
controls(w);
restore((index,stop,control)=>{
const sign=control?.closest('.sign');
scrollTo({top:platePosition(w,index,sign?.dataset.spot==='hung'),behavior:'instant'});
});
};
},
camera:shoot,
focus:(w,u,d)=>w.focus??d,
tick(w,dt,u){
const{light,lamp,A}=w,
[r,g,b]=light.sunC,
k=light.sunI*0.62;
S.uDay.value=light.moon[0];
S.uLamp.value=light.moon[1];
S.uL.value.copy(w.dir);
S.uLC.value.set(r*k,g*k,b*k);
roll(w,dt);
lamp.intensity=light.moon[1]*420;
lamp.position.set(A.x+9,A.y+7,9);
for(const f of w.acts)f(dt,u);
},
tap,
band:{u:0,all:true},
};

function bandOf(w){

const M=w.M,
a=w.W/w.H,
h=Math.max(w.word?13.5:13,(M.W+3)/a),
d=h/2/Math.tan(Math.PI/12),
y=w.word?M.H/2+0.4:3.4;
plan.band.pos=[-2.4,y-1.6,d];
plan.band.look=[0,y,0];
plan.band.fov=30;
w.focus=Math.hypot(2.4,1.6,d);
}
start(plan);
