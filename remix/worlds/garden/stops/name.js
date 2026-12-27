/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */

import{until,wait}from'../crew/walker.js';


const WIDE=[
{
way:[
[0.66,0.6],
[0.3,0.66],
[0.05,0.76],
[-0.2,0.7],
[-0.37,0.5],
[-0.24,0.22],
[0.0,0.3],
[0.2,0.24],
[0.4,0.42],
],
sit:[0.465,0.74],
},
{
way:[
[0.3,0.3],
[0.1,0.2],
[-0.1,0.36],
[-0.3,0.24],
[-0.42,0.5],
[-0.26,0.78],
[0.0,0.68],
[0.26,0.6],
],
sit:[0.47,0.7],
},
{
way:[
[0.16,0.8],
[-0.06,0.62],
[0.0,0.3],
[0.2,0.16],
[0.36,0.34],
[0.18,0.5],
[-0.2,0.42],
[-0.34,0.7],
[-0.1,0.82],
[0.24,0.72],
],
sit:[0.46,0.78],
},
],

TALL=[
{
way:[
[0.66,0.5],
[0.3,0.47],
[0.0,0.5],
[-0.3,0.47],
[-0.44,0.6],
[-0.3,0.84],
[-0.2,1.2],
],
sit:[-0.04,1.66],
},
{
way:[
[-0.36,1.16],
[-0.52,0.8],
[-0.4,0.49],
[0.0,0.48],
[0.3,0.5],
[0.4,0.8],
[0.3,1.2],
],
sit:[-0.02,1.62],
},
{
way:[
[0.3,1.16],
[0.42,0.8],
[0.36,0.5],
[0.2,0.3],
[0.04,0.46],
[-0.3,0.49],
[-0.52,0.8],
[-0.34,1.2],
],
sit:[-0.04,1.68],
},
];

const place=(at,[x,y])=>[at.x+x*at.w,at.top+y*at.d];


const starting=({plan,w},bot)=>{
const a=plan.spots.name;
const x=a.x+a.w*(w.tall?(bot?-0.32:-0.047):bot?0.165:0.37);
const z=w.tall?(plan.spots.note0?.top??a.top+a.d*1.52)-0.52:a.top+a.d*1.4;
return w.clear(x,z,0.34);
};

export const name={
*botch(){
const{botch,fetch,tool,mess,w}=this,
home=starting(this,true);
let idle=0;
tool.up();
botch.place(...home,0.21).pose('stand',true);
yield*wait(0.9);
for(;;){
if(mess.next()){

botch.look(fetch).feel('shut');
yield*wait(0.55);
botch.feel(null);
yield*this.repair();
idle=0;
if(mess.next())continue;
if(w.tall)yield*botch.go(...home,{pace:2.6});
botch.look(null).feel('happy');
yield*botch.turnTo(0,0.5);
yield*until(()=>mess.next(),1.5);
botch.feel(null);
continue;
}
if(Math.hypot(home[0]-botch.x,home[1]-botch.z)>0.8&&idle>1.2){
tool.up();
yield*botch.go(...home,{pace:1.7});
tool.plant();
}
const dt=yield;
idle+=dt;
botch.turn(0.1,dt,4);
botch.look(fetch.puppet.now==='run'?fetch:null);
}
},
*fetch(){
const{fetch,mess,w}=this,
at=this.plan.spots.name,
ways=w.tall?TALL:WIDE;
const home=starting(this,false);
fetch
.place(...home,-0.37)
.pose('sit',true)
.feel('happy');
if(!w.still)yield*until(()=>this.called,3.6);
for(let i=0;;i++){
const{way,sit}=ways[i%ways.length];

if(!w.still)yield*this.dash(way.map((p)=>place(at,p)));
const seat=w.still?home:w.clear(...place(at,sit),0.6);
yield*fetch.go(...seat,{pace:3,pose:'trot'});
yield*fetch.turnTo(-Math.sign(fetch.x)*0.35,0.6);
fetch.pose('sit').look(null).feel('happy');
yield*until(()=>this.called,3);
fetch.feel(null);
yield*until(()=>this.called||!mess.next(),40);
yield*until(()=>this.called,9+i*3);
fetch.pose('stand');
}
},
};
