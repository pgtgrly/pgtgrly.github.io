/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */



import{END,LONG,RUN}from'./rail.js';
import{run,START}from'./path.js';
import{FUNNEL,SPOUT,inside,stand}from'./cars.js';
import{clip,ease,max,min,sin}from'/remix/parts/paintbox.js';


const OPEN=0.15,
FULL=1.35,
TIGHT=1.45,
BANG=1.95,
ROLL=1.9,

WATER=[3.36,3.5],
LEVEL=3.93;
const say=(what)=>document.dispatchEvent(new CustomEvent('noise',{detail:what}));

export function ride(cars,crew){
let clock=99,
fresh=false,
was=0,
kick=0,
push=0,
since=0,
v=0;
const tank=[1,0];
const own={
places:[0,0],
pull:1,
wave:{at:0,high:0},
flow:0,
wake:1,
bang:99,
r:0,
dusk:0,
};
function set(){
const roll=clip((clock-BANG)/ROLL);
const r=run(v)-START*(1-roll*roll*(3-2*roll))*(v<0.2?1:0);
own.r=min(RUN,max(0,r+kick*(v>LEVEL?3.2:1)));
own.places[0]=LONG-END-own.r;
own.places[1]=END+own.r;
}
function fill(){
const start=clock<BANG;
if(start)tank[0]=ease(clip((clock-OPEN-0.1)/(FULL-OPEN)));
else tank[0]=1-clip((v-2.4)/0.4);
tank[1]=clip((v-WATER[0])/(WATER[1]-WATER[0]));
own.flow=start
?clip((clock-OPEN)/0.15)*clip((FULL+0.15-clock)/0.2)
:clip((v-WATER[0])/0.015)*clip((WATER[1]-v)/0.015);
}
function bang(){
say('bang');
own.bang=0;
}
return{
own,
tank,

begin(){
fresh=true;
},
get opening(){
return clock<BANG+ROLL;
},

jump(at){
v=was=at;
clock=fresh&&v<0.02?0:99;
kick=push=since=0;
Object.assign(own,{pull:clock?1:0,wake:clock?1:0,bang:99,dusk:0});
own.wave.high=0;
set();
fill();
},

load(side,weight){
push+=(side?-3.4:3.4)*weight;
},
step(at,dt){
fresh=false;
was=v;
v=at;
const before=clock,
passes=(x)=>was<x&&v>=x;
clock+=dt*(v>0.02?2.5:1);
const now=(x)=>before<x&&clock>=x;
if(now(OPEN)||passes(WATER[0]))say('water');
if(now(TIGHT)){
say('rope');
crew.hop(crew.fetch);
}
if(now(BANG)){
bang();
crew.cabin[1].v-=7;
crew.cabin[0].v+=3;
crew.cabin[1].w+=0.5;
}
if(passes(WATER[1])){
bang();
crew.cabin[1].v+=6;
own.wave.at=0;
own.wave.high=0.5;
}
own.bang+=dt;
since=v>LEVEL?since+dt:0;
own.dusk=clip(own.dusk+(since>14?dt/14:-dt));

own.pull=clock>6?1:ease(clip((clock-TIGHT)/0.22));
if(clock<6){
own.wave.at=clip((clock-TIGHT)/(BANG-TIGHT));
own.wave.high=0.9*clip((clock-TIGHT)/0.1)*Math.exp(-max(0,clock-BANG)*4);
}else{
own.wave.at+=dt/0.9;
own.wave.high*=Math.exp(-dt*1.4);
}
own.wake=ease(clip((clock-1.7)/1.7));
push+=(-7*kick-1.9*push)*dt;
kick+=push*dt;
set();
fill();
},

lamp:(side)=>clip((clock-(side?0.62:0.34))/0.07)-1,

get heavy(){
return[0,1].map((i)=>0.42*tank[i]*(own.flow>0||clock<BANG?1:0.5));
},

draw(solid,parts,stands,big,how,t){
const top=v>2?1:0,
car=cars[top],
out=top?1:-1,
k=big[top],
[place]=stand(car,LONG-END,k);
const x=out*(car.W/2+FUNNEL);
const o=inside(place,[x,0,0]);
solid.draw(parts.crane,standing(o,place,out,1,1,k),how[top]);
cars.forEach((c,i)=>{
const s=stands[i];
solid.draw(
parts.water,
standing(inside(s,[c.glass,1.16,1.24]),s,1,0.17,0.02+3.5*tank[i],s.k),
how[i],
);
});
if(own.flow<=0.01)return null;
const foot=inside(stands[top],[x,2.35,0.6]),
from=inside(place,[x,SPOUT,0.6]),
r=own.flow*(0.17+0.02*sin(t*31));
solid.draw(parts.water,standing(foot,place,1,r,(from[1]-foot[1])/k,k),how[top]);
return{at:foot,big:k};
},
};
}

const standing=(o,{x,y,z},flip,thick,high,k)=>{
const[a,b,c]=[flip*thick*k,high*k,thick*k];
return[
x[0]*a,
y[0]*b,
z[0]*c,
o[0],
x[1]*a,
y[1]*b,
z[1]*c,
o[1],
x[2]*a,
y[2]*b,
z[2]*c,
o[2],
];
};
