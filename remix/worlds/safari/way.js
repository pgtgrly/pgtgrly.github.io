/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */



import{flight}from'/remix/parts/stage/flight.js';
import{WATER}from'./land.js';
import{measures,LOW}from'./leaders.js';
import{mix}from'/remix/parts/paintbox.js';

export const LAND=0.42;
export const SUN={tall:0.262,wide:0.2};
export const BACK=3.6;


function above(W,H,{sky,across,at}){
const dip=Math.atan((1-2*sky)*across*(H/W)),
far=60;
return{
at,
look:[at[0],at[1]-Math.sin(dip)*far,at[2]-Math.cos(dip)*far],
wide:2*across*far,
};
}

export function way(land,W,H){
const tall=W<H*1.05,
k=tall?1:Math.min(1.25,Math.max(0.8,W/H/1.6));
const over=(x,z,up)=>[x,land.height(x,z)+up,z];
const front=above(W,H,tall?{sky:0.15,across:0.364,at:[0,26,50]}:{sky:0.28,across:0.6*k,at:[0,26,50]});

const seen=measures(W,H),
disc=tall?SUN.tall:SUN.wide,
lens=seen.sun/(disc/Math.sqrt(1-disc*disc));
const first=above(W,H,{
sky:seen.horizon/H,
across:W/2/lens,
at:[front.at[0],LOW,front.at[2]],
});
const last=above(W,H,tall?{sky:0.03,across:0.364,at:[0,26,50]}:{sky:0.17,across:0.6*k,at:[0,26,50]});
const down=[
{...front,u:0},

...(tall
?[
{u:0.16,at:[0.5,13,42],look:[0.5,0.5,6],wide:22},
{u:0.29,at:[1,2.6,27],look:[1,1.3,4],wide:13},
{u:LAND,at:[1.5,1.25,17],look:[2,1.7,-8],wide:12},
]
:[
{u:0.15,at:[0.5,13,8],look:[0.5,1.5,-40],wide:50},
{u:0.29,at:[1,2.6,-30],look:[1,1.8,-54],wide:28},
{u:LAND,at:[1.5,1.25,-46],look:[2,2.1,-71],wide:30},
]),
];
const day=[
{u:LAND,at:over(-0.6,-1.2,1.3),look:over(0.6,-14,tall?5.0:3.2),wide:tall?9:24},
{u:0.55,at:over(0.2,-6.4,1.35),look:over(1.4,-19,tall?4.6:2.9),wide:tall?7.4:22},
];
day.push(

...(tall
?[
{
u:0.665,
at:over(1.35,-12.2,1.5),
look:[2.2,land.height(2.1,-18.4)+2.9,-18.4],
wide:4.6,
},
{u:0.745,at:over(1.95,-16.5,1.25),look:[2.2,1.3,-28],wide:12.5},
{u:0.81,at:over(2.1,-19.4,1.15),look:[2.8,0.2,-36],wide:13.5},
]
:[
{u:0.72,at:over(1.6,-15.2,1.4),look:[3,1.8,-40],wide:30},
{u:0.8,at:over(2.0,-18.2,1.25),look:[3,0.2,-40],wide:28},
]),
tall
?{u:1,at:[3.2,WATER+1.4,-25.2],look:[3.3,WATER-1.8,-36.2],wide:7.4}
:{u:1,at:[5,WATER+1.5,-25.2],look:[7.9,WATER+1.75,-36],wide:17*k},

{u:1.17,at:[10.5,WATER+1.4,-31],look:[21,WATER+1.0,-30.5],wide:tall?8.4:20},
{u:1.3,at:[18.6,WATER+0.72,-36.4],look:[25,WATER+(tall?1.55:0.8),-33.6],wide:tall?6.2:13},
{u:1.42,at:[21.4,WATER+0.62,-42],look:[27.6,WATER+(tall?1.4:0.8),-38.4],wide:tall?5.6:12},
{u:1.54,at:[24.2,WATER+0.7,-44.8],look:[30.3,WATER+(tall?1.6:0.9),-41.9],wide:tall?5.8:12.5},
{u:1.65,at:[28.2,WATER+0.9,-48.2],look:[34.2,WATER+(tall?1.9:1.2),-45.6],wide:tall?6.4:13},
{u:1.76,at:over(34.4,-54,1.0),look:over(39.4,-50.4,tall?1.7:1.4),wide:tall?5.6:12},

{u:1.86,at:over(39.5,-57.7,1.72),look:over(41,-53.8,1.5),wide:tall?2.7:5.6},
tall
?{u:2,at:over(33.8,-56.5,1.55),look:over(43.5,-57.3,-1.6),wide:7.4}
:{u:2,at:over(33.4,-56.4,1.5),look:over(43.5,-59.6,1.5),wide:13.5*k},
{u:2.4,at:over(43,-62,1.7),look:over(45,-84,2.4),wide:tall?13:27},
{u:2.5,at:over(46,-64,1.6),look:over(50,-86,2.6),wide:tall?13:27},
{u:2.7,at:over(56.5,-72.7,1.3),look:over(65,-80,tall?-0.6:1.7),wide:tall?6.4:14},
{u:3,at:over(58,-74,1.2),look:over(66,-81,tall?-1.7:1.45),wide:tall?5.6:12*k},

{u:3.3,at:over(58.6,-74.6,1.5),look:over(66,-81,2.5),wide:tall?7.4:17},
{u:3.42,at:over(58.8,-74.8,1.7),look:over(66,-81,2.7),wide:tall?7:16},
{u:BACK,at:over(59,-75,1.7),look:over(66,-81.2,2.7),wide:tall?7:16},
);
const a=flight(down,{breath:0.004}),
b=flight(day),

c=flight(
[
{...above(W,H,{sky:tall?0.36:0.3,across:last.wide/120,at:last.at}),u:BACK},
{...above(W,H,{sky:tall?0.3:0.26,across:last.wide/120,at:last.at}),u:3.72},
{...last,u:4},
],
{breath:0.004},
);
const of=(u)=>(u<LAND?a:u<BACK?b:c);

const late=flight(
[0,4].map((u)=>({u,at:[u,0,0],look:[u,0,-1],wide:1})),
{breath:0},
);
let was=null;
return{
tall,
front,
last,

first:{...first,far:lens/seen.metre},
from:(pose,k)=>({
...pose,
at:pose.at.map((v,i)=>mix(first.at[i],v,k)),
look:pose.look.map((v,i)=>mix(first.look[i],v,k)),
wide:mix(first.wide,pose.wide,k),
}),
path:(u)=>of(u).path(u),
at(u,dt){
const f=of(u),
same=f===was;
was=f;
const pose=f.at(u,same?dt:0),
from=u<LAND?0:u<BACK?LAND:BACK,
to=u<LAND?LAND-1e-4:u<BACK?BACK-1e-4:4;

if(f===b){
const[x,y,z]=pose.at,
[lx,,lz]=pose.look,
n=Math.hypot(lx-x,lz-z);
const low=Math.max(...[0,0.6,1.4].map((d)=>land.height(x+((lx-x)/n)*d,z+((lz-z)/n)*d)));
pose.at[1]=Math.max(y,low+0.9);
}
pose.u=Math.min(to,Math.max(from,late.at(u,same?dt:0).at[0]));
return pose;
},
};
}
