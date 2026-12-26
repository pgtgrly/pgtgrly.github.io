/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */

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
this.pressed.set(track,sides);
this.node?.port.postMessage({load:track,sides});
}

async#open(){
const{ctx,music}=this.sound.desk;
this.opening=true;
await ctx.audioWorklet.addModule('/remix/worlds/groove/player.js');
const node=new AudioWorkletNode(ctx,'record',{outputChannelCount:[2]});
this.air=new BiquadFilterNode(ctx,{type:'lowpass',frequency:9000});
node.connect(this.air).connect(music);
for(const[track,sides]of this.pressed)node.port.postMessage({load:track,sides});
this.node=node;
}

turn(list,{dust=1,near=0}={}){
if(!this.on||!this.sound.desk)return;
if(!this.node){
if(!this.opening)this.#open().catch((e)=>console.info('No sound here.',e));
return;
}
this.node.port.postMessage({turn:list.filter((t)=>this.pressed.has(t.track)),dust});
this.air.frequency.setTargetAtTime(5200+9000*min(1,near),this.sound.desk.ctx.currentTime,0.1);
}
}
