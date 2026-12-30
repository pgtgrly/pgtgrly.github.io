/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */


import{sin,cos,PI,clip,ease,mix,max}from'/remix/parts/paintbox.js';
import{sheet,SKIN}from'./lathe.js';
import{turn,at,wide}from'./place.js';
import{LAYERS}from'./skins.js';
import{WHITE}from'./atlas.js';
import{halves}from'./dolls.js';
import{GRAIN}from'./ledge.js';
import{DONE,OPENS}from'./name.js';

const CRACK=0.3,
GROWN=0.66,
AHEAD=0.24;
export const IN=1.15,
BACK=2.5;

export function finale(b,full){
const face=b.shape(sheet(SKIN));
const n=26;
const grain=halves(
{
points:Array.from({length:n+1},(_,i)=>[
max(0,sin((i/n)*PI))*50,
-36*(1-cos((i/n)*PI)),
i/n,
]),
seam:-36,
belly:50,
},
full?32:20,
0.05,
);
const upper=b.shape(grain.upper),
lower=b.shape(grain.lower);
return{
GROWN,

birth(p,d,left,H){
if(p>=GROWN)return{g:1,crown:d.crown+AHEAD*left};
const a=ease((p-CRACK)/(GROWN-CRACK)),
there=d.crown+(AHEAD*left*(1-GROWN))/max(1e-3,1-p);
return{g:mix(0.05,1,a*a),crown:mix(0.62*H,there,a)};
},
grain(p,d,H,W,t,look,day){
if(p<0.1||p>GROWN)return;
const a=ease((p-CRACK)/(GROWN-CRACK)),
fall=clip((p-0.1)/(CRACK-0.1)),
size=d.R*mix(0.3,1.7,a),
one=size/100,
crack=ease((p-CRACK)/0.1);

const hop=Math.abs(cos(fall*PI*2.5))*(1-fall)*0.34*H,
x=mix(-0.4*W,0,fall),
y=0.66*H-hop+a*0.32*H,
roll=(1-fall)*9;
const gold={
layer:LAYERS.crew,
cell:WHITE,
dye:GRAIN,
wood:[1,0.86,0.5],
marks:8,
shine:1.6,
...look,
far:a>0.55?1+(a-0.55)/0.45:0,
};
const shiver=p<CRACK&&fall>0.9?0.12*sin(t*40)*(fall-0.9)*10:0;
b.put(lower,turn(x,-y-0.12*size*crack,-d.R,one,0,roll+shiver),gold);
b.put(upper,turn(x+0.5*size*crack,-y+size*(0.02+0.95*crack),-d.R-0.3*size*crack,one,0,roll+shiver-1.0*crack),gold);
const shine=sin(PI*clip((p-CRACK+0.04)/0.3));
b.thin(face,wide(at(x,-y+0.1*size,-d.R*1.6),H*0.5*(0.3+shine)),{dye:day.map((q)=>q*0.55),much:0.6*shine,kind:1,add:1});
},

hatch:(p)=>mix(OPENS-0.1,DONE+0.3,clip((p-GROWN)/(0.96-GROWN))),

clock:(c)=>(c<0.12?DONE+2:max(0,DONE*(1-(c-0.12)/(IN-0.12)))),

pose(c,first,last,foot){
const t=ease((c-IN+0.1)/(BACK-IN));
return{
t,
g:mix(last.R/first.R,1,t),
foot:mix(foot,first.S+first.deep,t),
fade:clip((c-0.1)/0.18),
};
},
away:(o,t,H)=>{
const k=1+5*t*t;
return{
cup:{...o.cup,r:o.cup.r*k,tall:o.cup.tall*k,y:o.cup.y+3.2*H*t*t},
lid:{...o.lid,r:o.lid.r*k,y:o.lid.y-3.2*H*t*t},
hall:o.hall*k,
};
},
};
}
