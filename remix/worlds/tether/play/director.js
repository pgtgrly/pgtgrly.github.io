/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */


export const REST=0.4;
const HURRY=2.2;
const FASTEST=14;
const CUT=24;
const LOOK=0.6;
const CLOSER=0.07;

const hold=(x,a=0,b=1)=>Math.max(a,Math.min(b,x));
const smooth=(x)=>x*x*(3-2*x);

export class Director{
constructor(tape,shows){
this.tape=tape;
this.shows=shows;
this.t=0;
this.last=null;
this.cut=false;
this.wait=null;
this.x=null;
}


span(i){
const m=this.tape.bot.marks;
return[i?(m[`in${i}`]??Infinity):0,m[`out${i}`]??(this.tape.done?this.tape.long:Infinity)];
}


static along(u,n){
const i=hold(Math.floor(u),0,n-1);
return[i,i===n-1?0:hold((u-i-REST)/(1-REST))];
}

step(dt,u){
const[i,f]=Director.along(u,this.shows.length);
const[from,to]=this.span(i);
let goal=this.t;
if(f>0)goal=to+(this.span(i+1)[0]-to)*f;
else if(this.t<from)goal=from;
else if(this.t>to+0.05)goal=to;
else goal=Math.min(to,this.t+dt);
if(this.wait!==null&&this.wait>=this.t-0.1)goal=Math.min(goal,this.wait);
const end=this.tape.long;
this.last=this.t;
this.cut=false;
const d=Math.min(goal,end)-this.t;
if(!Number.isFinite(goal)||Math.abs(d)<1e-6)return;
if(Math.abs(d)>CUT){
this.t+=d-Math.sign(d);
this.cut=true;
return;
}
const fast=hold(Math.abs(d)*HURRY,1,FASTEST);
this.t+=Math.sign(d)*Math.min(Math.abs(d),fast*dt);
}


moment(u){
const[i,f]=Director.along(u,this.shows.length);
const[from,to]=this.span(i);
if(f>0)return to+(this.span(i+1)[0]-to)*f;
if(i===0)return this.tape.bot.marks.tableau;
return i===this.shows.length-1?to:from+(to-from)*LOOK;
}


view(u,x,dt){
this.x=this.x===null||dt>0.5?x:this.x+(x-this.x)*(1-Math.exp(-dt*3.4));
const[i,f]=Director.along(u,this.shows.length);
const[a,b]=[i,Math.min(i+1,this.shows.length-1)].map((k)=>this.#stand(this.shows[k].home));
const k=smooth(f);
const near=1-CLOSER*Math.sin(f*Math.PI);
const mix=(p,q)=>p+(q-p)*k;
return{
x:mix(a.x,b.x),
y:mix(a.y,b.y),
tall:mix(a.tall,b.tall)*near,
wide:mix(a.wide,b.wide)*near,
};
}


#stand(home){
if(home.from===undefined)return home;
const room=Math.max(0,(home.to-home.from-home.wide)/2);
return{...home,x:hold(this.x,home.x-room,home.x+room)};
}
}
