/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */







const KEY='torch-seen';
export const PEOPLE=['pack','staff','scarf','hat'];
const DRAUGHT=12;
const DIP=1.5;
const HOLD=1.1;

export class Story{
constructor({calm=false}={}){
this.calm=calm;
this.deepest=0;
this.room=0;
this.caught=false;
this.look=0;
this.time=0;
this.since=0;
try{
this.caught=sessionStorage.getItem(KEY)==='caught';
}catch{

}
}
enter(room){
if(room!==this.room)this.since=this.turn;
this.room=room;
this.deepest=Math.max(this.deepest,room);
}
step(dt){
this.time+=dt;
}

get risen(){
return this.deepest>=1;
}

here(name,room=this.room){
if(name==='him')return room===4&&!this.caught;
return room<5&&(name==='hat'?this.deepest<5:PEOPLE.indexOf(name)>=this.deepest);
}

painted(name){
return this.deepest>PEOPLE.indexOf(name)+1;
}

out(room){
return this.deepest>=room+2&&room!==5;
}

get draught(){
if(this.calm)return 0;
const t=(this.time+5)%DRAUGHT;
return t>DIP?0:Math.sin((t/DIP)*Math.PI)**2;
}
get turn(){
return Math.floor((this.time+5)/DRAUGHT);
}

get pulls(){
return this.turn-this.since;
}

watch(on,dt){
if(this.caught)return true;
this.look=on?this.look+dt:Math.max(0,this.look-dt*2);
if(this.look>HOLD){
this.caught=true;
try{
sessionStorage.setItem(KEY,'caught');
}catch{

}
document.documentElement.classList.add('caught');
}
return this.caught;
}
}
