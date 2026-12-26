/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */

const EDGE=0.2;
const REACH={robot:3.1,dog:5.6};
const UP={robot:1.4,dog:2.6};


const landing=(shapes,b,dir,from)=>{
const{name}=b.kind;
for(let far=0.05;far<REACH[name];far+=0.1){
const x=from+dir*far;
const y=shapes.floor(x,b.y+UP[name],UP[name]+2.2);
const next=shapes.floor(x+dir*0.35,b.y+UP[name],UP[name]+2.2);
if(y!==null&&next!==null&&Math.abs(next-y)<0.3)return[x+dir*0.32,y];
}
return null;
};


export const walk=(shapes,b,x,{careful=false,down=false}={})=>{
const d=x-b.x;
if(b.ground)b.goal=null;
if(Math.abs(d)<0.12&&b.ground)return{};
const dir=Math.sign(d);
if(!b.ground){

const to=b.goal?.[0]??x;
return{move:Math.max(-1,Math.min(1,(to-b.x)*2.2)),jump:b.vy>0&&b.high};
}
const at=b.x+dir*(b.kind.r+EDGE);
const gap=shapes.floor(at,b.y+0.45,1.3)===null&&Math.abs(d)>0.5;
const wall=b.wall===dir;
if(gap){
b.goal=landing(shapes,b,dir,at);
if(!b.goal&&careful)return down&&shapes.floor(at,b.y,6)!==null?{move:dir*0.5}:{};
b.high=!b.goal||Math.abs(b.goal[0]-b.x)>2.2||b.goal[1]>b.y+0.7;
}else if(wall){
const step=shapes.floor(b.x+dir*(b.kind.r+0.15),b.y+3.4,3.4);
b.high=step===null||step-b.y>0.45;
}
return{move:dir*(Math.abs(d)<0.9?0.45:1),jump:gap||wall};
};
