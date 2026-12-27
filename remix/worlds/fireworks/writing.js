/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */

import{GLYPH}from'/remix/parts/kit/strokes.js';
import{clamp}from'/remix/parts/kit/shape.js';
import{SALT}from'./stars.js';
import{letter,wide}from'./letters.js';

export const writing={

aim(row,x,y,size,o={}){
const p=this.row[row]||row;
if(!p)return;
const T=o.rise??1.0;
const at=this.P(x,y,o.z??0),
life=o.life??3.2;
const go=()=>{
this.flash(at,7,1.6,0.07);
this.noise(at,'burst',0.5);
return this.add({
kind:5,
at,
lamp:{
p:at,
c0:o.c0||SALT.gold,
c1:o.c1||o.c0||SALT.gold,
I:2.6,
life,
rise:0.3,
R:34,
fall:2,
},
c0:o.c0||SALT.gold,
c1:o.c1||o.c0||SALT.gold,
n:p.n,
segs:3,
life,
drag:o.drag??5.5,
g:(o.g??3.0)*clamp(size/45,0.2,1),
shut:o.shut??0.42,
X:[p.row,size,0,o.implode??0],
dark:o.dark??0.46,
gain:o.gain??0.95,
wide:o.wide??2.3*clamp(size/55,1,1.8),
stuff:o.stuff??0,
tag:o.tag,
});
};
if(T>0){
this.climb(at,T,{tail:0.5,from:o.from&&[...o.from]});
this.later(T,go,true);
}else return go();
},

write(
s,
{
y=0.62,
max=0.27,
w=0.81,
step=0.05,
delay=0,
c0=SALT.gold,
c1,
life=3.4,
rise=0.95,
...o
}={},
){
s=s.toUpperCase();
const W=wide(s),
h=Math.min(this.top*max,(this.half*2*w)/Math.max(W,0.5));
let x=(-W*h)/2;
[...s].forEach((c,i)=>{
const g=letter(c)||GLYPH[' '];
if(this.row[c]){
const X=x+(g[0]*h)/2;
this.later(
delay+i*step,
()=>this.aim(c,X,y*this.top,h,{c0,c1,life,rise,...o}),
true,
);
}
x+=((c===' '?0.06:g[0])+0.28)*h;
});
return{h,W:W*h};
},
};
