/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */


import*as T from'/remix/parts/kit/three.min.js';
import{mix}from'/remix/parts/kit/shape.js';
import{V}from'/remix/parts/kit/geo.js';

const PATIENCE=9;
const TURN=1.3;

export class Heads{
constructor(people){
this.people=people.map((p,i)=>({
p,
head:p.userData.head,
late:0.5+((i*7)%5)*0.16,
home:V().setFromMatrixPosition(p.matrixWorld),
y:0,
x:0,
}));
this.moved=0;
this.ray=new T.Raycaster();
this.at=V();
}
tick(dt,stop,cam,pointer,quick){
if(!cam)return;
let to=null;
if(stop==='talks'){
if(quick)this.moved+=dt;
if(this.moved>PATIENCE)to=cam.position;
else if(pointer){

this.ray.setFromCamera(new T.Vector2(pointer[0],-pointer[1]),cam);
to=this.at.copy(this.ray.ray.direction).multiplyScalar(22).add(cam.position);
}
}else if(stop==='studio'||stop==='apps'||stop==='end')to=cam.position;
for(const q of this.people){
let y=0,
x=0;
const far=q.home.distanceTo(cam.position);
if(to&&far<70){
const v=q.p.worldToLocal(V().copy(to)).sub(q.head.position),
turn=Math.atan2(v.x,v.z);

if(Math.abs(turn)<2.6){
y=Math.max(-TURN,Math.min(TURN,turn));
x=-Math.max(-0.5,Math.min(0.5,Math.atan2(v.y-0.12,Math.hypot(v.x,v.z))));
}
}else if(!to)continue;
const k=1-Math.exp((-dt*(this.moved>PATIENCE?1.1:5))/q.late);
q.y=mix(q.y,y,k);
q.x=mix(q.x,x,k);
q.head.rotation.set(q.x,q.y,0,'YXZ');
}
}

meet(cam){
for(const q of this.people){
if(q.home.distanceTo(cam.position)>70)continue;
const v=q.p.worldToLocal(V().copy(cam.position)).sub(q.head.position),
turn=Math.atan2(v.x,v.z);
q.y=Math.max(-TURN,Math.min(TURN,turn));
q.x=-Math.max(-0.5,Math.min(0.5,Math.atan2(v.y-0.12,Math.hypot(v.x,v.z))));
q.head.rotation.set(q.x,q.y,0,'YXZ');
q.head.updateMatrixWorld(true);
}
}
}
