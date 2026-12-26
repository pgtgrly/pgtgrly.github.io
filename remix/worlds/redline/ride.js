/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */

const SPEED=0.8;
const FOLLOWS=7;
const FAR=1.15;
const DIMS=0.6;
const FALLS=0.45;
const RISES=1.5;
const STEADY=0.12;

export class Ride{
constructor(u=0){
this.set(u);
}


set(u){
this.u=this.was=u;
this.glow=1;
this.jumps=false;
}


step(dt,goal){
const rests=Math.abs(goal-this.was)<STEADY*dt;
this.was=goal;
const left=goal-this.u;
if(Math.abs(left)>FAR)this.jumps=true;
if(this.jumps){
this.glow=Math.max(0,this.glow-dt/FALLS);
if(this.glow>0||!rests)return;
this.jumps=false;
this.u=goal;
return;
}
const most=SPEED*dt;
const on=Math.max(-most,Math.min(most,left*(1-Math.exp(-FOLLOWS*dt))));
this.u+=on;
const to=1-DIMS*(Math.abs(on)/most);
if(to<this.glow)this.glow+=(to-this.glow)*(1-Math.exp(-dt*6));
else this.glow=Math.min(to,this.glow+dt/RISES);
}
}
