/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */

import{press}from'./cut.js';
import{Sound}from'/remix/parts/sound/sound.js';
import{effects,plan}from'./tune.js';

const{min}=Math;
export class Tape{
constructor(){
this.pressed=new Map();
this.node=null;
this.sound=new Sound({
...plan,
music:null,
effects,
places:{room:{what:'room',gain:0.05}},
level:0.9,
musicLevel:0.8,
});
}
get on(){
return this.sound.on;
}
play(name,more){
this.sound.play(name,more);
}
add(track,sides){
if(this.node){
this.node.port.postMessage(
{load:track,sides},
sides.map((v)=>v.buffer),
);
this.pressed.set(track,null);
this.#tell();
}else this.pressed.set(track,sides);
}
#tell(){
if(!this.node||!this.current)return;
const{list,dust,near}=this.current;
this.node.port.postMessage({turn:list.filter((t)=>this.pressed.has(t.track)),dust});
this.air.frequency.setTargetAtTime(5200+9000*min(1,near),this.sound.desk.ctx.currentTime,0.1);
}

async#open(){
const{ctx,music}=this.sound.desk;
this.opening=true;
await ctx.audioWorklet.addModule('/remix/worlds/groove/player.js');
const node=new AudioWorkletNode(ctx,'record',{outputChannelCount:[2]});
this.air=new BiquadFilterNode(ctx,{type:'lowpass',frequency:9000});
node.connect(this.air).connect(music);
this.node=node;
for(const[track,sides]of this.pressed)this.add(track,sides);


this.add(0,await press(0));
}

turn(list,{dust=1,near=0}={}){
if(!this.on||!this.sound.desk)return;
this.current={list,dust,near};
if(!this.node){
if(!this.opening)this.#open().catch((e)=>console.info('No sound here.',e));
return;
}
this.#tell();
}
}
