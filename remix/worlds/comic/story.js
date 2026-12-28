/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */

import{apps}from'/remix/parts/apps.js';
import{game,after,before}from'/remix/parts/speller.js';

const root=document.documentElement;
export const printed=()=>!!apps.app&&apps.app!==game;

export class Story{
fuse='lit';
late=false;
needle=false;
boom=false;
burn=1;
woke=false;
still=false;


constructor({still,sound,changed,status,quake}){
this.still=still;
this.play=sound;
this.changed=changed;
this.status=status;
this.shake=quake;
this.#mark();
}
#mark(){
const out=this.fuse==='out';
const says={out,boom:this.boom,calm:out&&!this.boom,found:this.needle};
for(const[name,on]of Object.entries(says))root.classList.toggle(name,on);
}
sound(name){
this.play(name);
}
tell(){
this.#mark();
this.changed();
}

spell(late){
if(this.late===late)return;
this.late=late;
this.changed('letters');
}

choose(what){
if(what==='again')this.boom=false;
else if(what===this.fuse)return;
const lit=what!=='out';
this.fuse=lit?'lit':'out';
this.woke=true;
if(lit){
this.boom=false;
this.play('fuse');
}else{
this.spell(false);
this.play('pff');
}
const word=!printed()&&before?(lit?` ${before} becomes ${after}.`:` It stays ${before}.`):'';
this.status.textContent=printed()
?lit
?'Off they run.'
:'They slow to a walk.'
:(lit?'The fuse is lit.':'The fuse is out.')+word;
this.tell();
this.changed('choice');
}
quake(){
this.boom=true;
this.status.textContent='Boom.';
if(!this.still)this.shake();
this.tell();
}
}
