/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */



















import{degree,hz,midi,near}from'./theory.js';

const LOUD={X:1,x:0.7,o:0.4};
const KINDS=['tune','hand','hold','bass','hits'];


export function read(text){
const out=[];
let on=null;
for(const mark of text.replaceAll('|',' ').trim().split(/\s+/)){
if(mark==='-'){
if(on)on.len++;
out.push(null);
}else if(mark==='.'){
on=null;
out.push(null);
}else{
const[,n,bend]=/^(-?\d+|[Xxo])([#b]?)$/.exec(mark)??[];
if(n===undefined)throw new Error(`cannot read "${mark}" in "${text.slice(0,40)}…"`);
out.push((on={mark:n,bend:bend==='#'?1:bend==='b'?-1:0,len:1}));
}
}
return out;
}

export function song({
root='C4',
mode='major',
chords='0',
bar=16,
steps=16,
bpm=90,
swing=0,
parts,
}){
const changes=chords
.replaceAll('|',' ')
.trim()
.split(/\s+/)
.map((c)=>({on:parseInt(c,10),third:c.endsWith('+')?1:c.endsWith('-')?-1:0}));
const stack=(c,from,size)=>
Array.from({length:size},(_,i)=>degree(from,mode,c.on+i*2)+(i===1?c.third:0));
const written=parts.map((p)=>{
const kind=KINDS.find((k)=>k in p);
return{...p,kind,steps:read(p[kind])};
});

const at=(p,step)=>{
const s=p.steps[step%p.steps.length];
if(!s)return null;
const c=changes[Math.floor(step/bar)%changes.length];
const n={len:s.len,loud:LOUD[s.mark]??1};
const count=s.mark in LOUD?0:Number(s.mark);
if(p.kind==='tune')n.midi=degree(p.root??root,p.mode??mode,count)+s.bend;
if(p.kind==='bass')
n.midi=degree(p.root??midi(root)-24,mode,c.on+count)+s.bend+(count===2?c.third:0);
if(p.kind==='hand'||p.kind==='hold'){
const notes=near(stack(c,root,p.size??3),p.near??root);
if(p.kind==='hold')n.midis=notes;
else
n.midi=
notes[((count%notes.length)+notes.length)%notes.length]+
12*Math.floor(count/notes.length);
}
if(n.midi!==undefined)n.hz=hz(n.midi);
if(n.midis)n.notes=n.midis.map((m)=>hz(m));
return n;
};
const long=bar*changes.length;
return{
bpm,
steps,
swing,
parts:written,
at,
long,
chordAt:(step)=>stack(changes[Math.floor(step/bar)%changes.length],root,4),
play(step,when,band){
const round=Math.floor(step/long);
written.forEach((p,i)=>{
if(p.in&&!p.in.includes(band.mood))return;
if(p.round&&!p.round(round))return;
const n=at(p,step);
if(!n)return;
const level=typeof p.loud==='function'?p.loud(band.mood):(p.loud??1);
if(!level)return;
n.loud*=level*(0.92+band.dice()*0.16);
n.len*=band.step;
n.mood=band.mood;
n.round=round;
n.step=step;
const to=p.pan?((band.memory.sides??={})[i]??=band.pan(p.pan)):band;
p.play(to,when+(p.loose??0)*band.dice(),n);
});
},
};
}
