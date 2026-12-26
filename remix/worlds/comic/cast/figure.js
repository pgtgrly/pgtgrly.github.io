/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */


import*as T from'/remix/parts/kit/three.min.js';
import{bend,V}from'/remix/parts/kit/geo.js';
import{solid}from'./gear.js';
import{boot,Hand}from'./gloves.js';
import{Limb}from'./limb.js';

const ARM=0.29;
const LEG=0.2;
const REACH=0.56;
const UP=V(0,1,0);
const[a,b,dir]=[V(),V(),V()];
const turned=new T.Quaternion();
const angles=new T.Euler();

const past=(joint,from,to,k)=>
joint
.multiplyScalar(k)
.addScaledVector(from,(1-k)/2)
.addScaledVector(to,(1-k)/2);

export class Figure extends T.Group{

constructor({
body,
sleeve,
trouser=sleeve,
glove,
shoe,
sole,
arm=[0.085,0.07,0.068,0.13],
leg=[0.115,0.09,0.085,0.14],
shoulder=0.2,
hip=0.1,
neck=0.33,
}){
super();
this.thick={arm,leg};
this.wide={shoulder,hip};
this.hips=new T.Group();
this.body=solid(body);
this.neck=new T.Group();
this.neck.position.set(0,neck,0);
this.head=new T.Group();
this.head.position.set(0,0.3,0.02);
this.neck.add(this.head);
this.body.add(this.neck);
this.hips.add(this.body);
this.arms=[0,1].map((i)=>new Limb(sleeve,{id:57+i,len:0.55}));
this.legs=[0,1].map((i)=>new Limb(trouser,{id:59+i,len:0.5}));
this.hands=[0,1].map((i)=>new Hand(i===1,glove));
this.boots=[0,1].map(()=>boot(shoe,sole));
this.add(
this.hips,
...this.arms.map((l)=>l.mesh),
...this.legs.map((l)=>l.mesh),
...this.hands,
...this.boots,
);
}


pose({
hip=[0,0.5,0],
lean=[0,0,0],
head=[0,0,0],
hands=[
[-0.36,0.5,0.12],
[0.36,0.5,0.12],
],
feet=[
[-0.12,0.1,0],
[0.12,0.1,0],
],
turn=[
[0,0,0],
[0,0,0],
],
hold=['grip','grip'],
toe=[
[0,0,0],
[0,0,0],
],
elbow=[
[-1,-0.5,-0.6],
[1,-0.5,-0.6],
],
knee=[
[-0.25,0,1],
[0.25,0,1],
],
face={},
squash=1,
wind=[0.5,0.1,-0.25],
wave=0,
}={}){
this.hips.position.set(...hip);
this.body.rotation.set(...lean);
this.body.scale.set(1/Math.sqrt(squash),squash,1/Math.sqrt(squash));
this.head.rotation.set(head[0],head[1],head[2],'YXZ');
this.feel(face);
this.updateMatrixWorld(true);
this.home=(this.home??new T.Matrix4()).copy(this.matrixWorld).invert();
for(const i of[0,1]){
this.#arm(i,V(...hands[i]),V(...elbow[i]),turn[i],hold[i]);
this.#leg(i,V(...feet[i]),V(...knee[i]),toe[i]);
}
this.trail(V(...wind),wave);
}

feel(){}
trail(){}


on(part,x,y,z){
return V(x,y,z).applyMatrix4(part.matrixWorld).applyMatrix4(this.home);
}
#arm(i,hand,pole,turn,shape){
const from=this.on(this.body,(i?1:-1)*this.wide.shoulder,0.23,0);
const reach=a.copy(hand).sub(from);
if(reach.length()>REACH)hand.copy(from).addScaledVector(reach.normalize(),REACH);
const elbow=bend(from,hand,ARM,ARM,pole,V());
const g=this.hands[i];
g.position.copy(hand);
dir.copy(hand).sub(elbow).normalize();
g.quaternion.setFromUnitVectors(UP,dir).multiply(turned.setFromEuler(angles.set(...turn,'YXZ')));
g.hold(shape);
const wrist=b.set(0,-0.12,0).applyQuaternion(g.quaternion).add(hand);
this.arms[i].set(from,past(elbow,from,hand,1.35),wrist,...this.thick.arm);
}
#leg(i,foot,pole,toe){
const s=i?1:-1;
const from=this.on(this.body,s*this.wide.hip,-0.15,0);
const shoe=this.boots[i];
shoe.position.copy(foot);
shoe.rotation.set(toe[0],toe[1]+s*0.18,toe[2],'YXZ');
const ankle=b.set(0,0.12,-0.03).applyEuler(shoe.rotation).add(foot);
const knee=bend(from,ankle,LEG,LEG,pole,V());
this.legs[i].set(from,past(knee,from,ankle,1.4),ankle,...this.thick.leg);
}
mouth(o=V()){
return o.set(0,-0.17,0.36).applyMatrix4(this.head.matrixWorld);
}
}
