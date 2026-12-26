/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */

import{small}from'../page.js';

export const trip={
t:0,
d:0,
q:0,
W:0,
H:0,
cam:null,
net:null,
tide:1500,
red:3300,
given:[],
salt:[],
dust:[],
ptr:null,
};
export const WIDTH=small?1240:2500;
export const toNet=(x)=>x+WIDTH/2;
export const fromNet=(x)=>x-WIDTH/2;

const any=(n)=>(Math.random()-0.5)*n;

export const throwUp=(x,d,z,{n,fast,up,big,life,ink,falls=true,most=900})=>{
for(let i=0;i<n&&trip.dust.length<most;i++)
trip.dust.push({
x,
y:-d,
z,
vx:any(fast[0]),
vy:any(fast[1]??fast[0]),
vz:up[0]+Math.random()*(up[1]-up[0]),
s:big[0]+Math.random()*big[1],
a:0,
life:life[0]+Math.random()*life[1],
c:ink??[1,0.6+Math.random()*0.2,0.18],
falls,
});
};

export const drift=(dt)=>{
const slow=Math.exp(-dt*1.6);
trip.dust=trip.dust.filter((p)=>{
p.life-=dt;
if(p.life<0||p.z<0)return false;
p.x+=p.vx*dt;
p.y+=p.vy*dt;
p.z+=p.vz*dt;
p.vx*=slow;
p.vy*=slow;
if(p.falls)p.vz-=160*dt;
else{
p.vz*=Math.exp(-dt*0.5);
p.vx+=Math.sin(trip.t*1.3+p.z*0.03)*14*dt;
p.vy+=Math.cos(trip.t+p.x*0.02)*9*dt;
}
p.a=Math.min(p.a+dt*3,Math.min(1,Math.max(0,p.life*0.8))*0.85);
return true;
});
};
