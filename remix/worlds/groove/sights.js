/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */

import{Bakery}from'./bake.js';
import{Film}from'./film.js';
import{FAR,NEAR}from'./look/scene.js';
import{LEVELS,STRETCHES,WIDE}from'./sizes.js';
import{camera,ease,mix,over,unit,weather}from'./ride.js';
import words from'/remix/parts/words.js';

const{round}=Math;
const ROWS=5;
const list=(a,n)=>Object.assign(a,{n});

const LAMP={wide:[-0.76,0.5,0.42],tall:[-0.5,-0.62,0.55],fallen:[-0.7,0.33,0.45]},
COOL={wide:[0.8,0.42,0.43],tall:[0.42,-0.78,0.42],fallen:[0.72,0.16,0.5]};

export class Sights{
constructor(m,canvas,ride){
Object.assign(this,{m,ride});
this.film=new Film(m,canvas);
this.bakery=new Bakery(m);
this.far=m.make(FAR,undefined,'far');
this.near=null;
this.deep=false;
this.rows=ROWS;
this.run=new Float32Array(STRETCHES);
}

first(){
const{bakery:b}=this,
name=b.words(words.name);
this.T={uName:name.picture,uNoise:b.noise(),uLabel:b.print(words.studio.name)};
this.wide=name.wide;
}

descend(){
this.near=this.m.make(NEAR,undefined,'near');
const g=this.bakery.groove(this.ride.table(),ROWS);
Object.assign(this.T,{uStretch:g.stretch,uWave:g.wave,uEtch:this.bakery.etchings()});
this.fixed=this.ride.uniforms();
}
get tall(){
return innerHeight>innerWidth*1.1;
}

aim({fall,s,at}){
const tall=this.tall,
up=over(this.ride,s),
phone=mix(-0.25,0.33,ease(4,10,s))*(1-ease(20,30,s)),
turn=tall?phone:mix(-0.07,-0.2,ease(14,34,s)),
lift=tall?mix(0.02,0.17,ease(24,40,s)):0;
return{
tall,
up,
s,
fall,
air:weather(this.ride,s),
...camera({fall,s,tall,turn,up,at,lift}),
};
}

#hair(){
const{edges,hair,hairIn:j}=this.ride,
a=edges[j],
b=edges[j+1],
mid=(a+b)/2,
off=hair-this.run[j]-mid,
at=mid+off-round(off/(b-a))*(b-a);
return[at,0.62*ease(4,14,at-a)*ease(4,14,b-at)];
}
ride_(view,{turn=0,rush=0}={}){
const{m,film,T}=this,
{tall,fall,s,air,D}=view,
swing=ease(0.02,0.17,fall),
light=(of)=>unit(tall?of.tall.map((v,i)=>mix(v,of.fallen[i],swing)):of.wide),
dots=(2*WIDE)/((view.eye[2]*2*view.lens)/innerHeight/film.dots),
close=this.deep&&(view.eye[2]<1||dots>3.2);
const set={
...T,
uEye:view.eye,
uLens:view.lens,
uTurn:turn,
uDeep:view.deep,
uRush:rush,
uFocus:D,
uDead:58.6,
uIris:mix(0.55,0.12,ease(0.5,0.9,fall))*(1-ease(0.85,1,fall)),
uNY:air.needle*WIDE,
uLamp:light(LAMP),
uCool:light(COOL),
uWords:[...this.wide,0.5,0.42],
};
if(close)
Object.assign(set,this.fixed,{
uRows:ROWS*LEVELS,
uAlong:s,
uRun:list(Array.from(this.run),1),
uHair:this.#hair(),
uLeft:[0,0.38,tall?2.5:2.15,0.15],
uRight:[tall?12:0,0.42,tall?2.6:2.5,0.13],
uWarm:air.warm,
uChill:air.chill,
uTint:air.tint,
uSky:air.sky,
uFog:air.fog,
uNearby:ease(4,14,s)*ease(0.85,1,fall),
});
const p=close?this.near:this.far;
m.use(p,film.raw,set);
m.gl.uniformMatrix3fv(p.u.uLook,false,view.look);
m.tri();
}

show({time=0,veils=[],soft=true,edge=0.75}={}){
this.film.develop({
soft,
seed:round(time*24)%64,
edge,
veils,
});
}
}
