/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */






import words from'/remix/parts/words.js';
import{FIELD}from'./colours.js';
import{apps}from'/remix/parts/apps.js';
import{border,medal,pot,speaker,talk}from'./engraving.js';

const FACE='"Alfa Slab One", Georgia, serif';
const PARTS=['#f00','#0f0','#00f'];

const same=(a,b)=>a===b;

function*spoken(stop,top,bare){
const walk=document.createTreeWalker(stop,NodeFilter.SHOW_TEXT),
range=document.createRange();
for(let node;(node=walk.nextNode());){
const e=node.parentElement;
if(!node.data.trim()||!e||e.closest('h1, h2[data-painted], nav, .foot, .vh, .exits'))continue;
if(e.closest('.app')&&(bare||!e.closest('.app[data-on], .apps:not(.one-by-one) .app')))continue;
const style=getComputedStyle(e),
which=+style.getPropertyValue('--which')||0;
const about={
font:`${style.fontWeight} ${style.fontSize} ${style.fontFamily}`,
px:parseFloat(style.fontSize),
which,
};
const set=(from,to)=>{
range.setStart(node,from);
range.setEnd(node,to);
const boxes=range.getClientRects();
if(boxes.length!==1||boxes[0].width<1)return null;
const{left,top:y,width,height}=boxes[0];
return{
say:node.data.slice(from,to),
x:left,
y:y+scrollY-top,
wide:width,
high:height,
...about,
};
};
for(const{0:word,index}of node.data.matchAll(/\S+/g)){
const whole=set(index,index+word.length);
if(whole)yield whole;

else
for(let i=0;i<word.length;i++){
const one=set(index+i,index+i+1);
if(one)yield one;
}
}
}
}


export function row(c,text,x,y,w,h){
c.save();
c.font=`400 200px ${FACE}`;
c.textAlign='left';
c.textBaseline='alphabetic';
const m=c.measureText(text),
wide=m.actualBoundingBoxLeft+m.actualBoundingBoxRight||1,
high=m.actualBoundingBoxAscent+m.actualBoundingBoxDescent||1;
c.translate(x,y);
c.scale(w/wide,h/high);
c.fillText(text,m.actualBoundingBoxLeft,m.actualBoundingBoxAscent);
c.restore();
}

export function rowsOf(title,{w,h}){
const parts=title.trim().split(/\s+/),
rows=parts.length>2?[parts[0],parts.slice(1).join(' ')]:parts,
gap=Math.min(h*0.07,26),
share=rows.map((r)=>1/Math.sqrt(Math.max(3,r.length))),
sum=share.reduce((a,b)=>a+b,0);
let y=0;
return rows.map((text,i)=>{
const high=((h-gap*(rows.length-1))*share[i])/sum,
out={text,x:0,y,w,h:high};
y+=high+gap;
return out;
});
}

export function set(stop,top,bare=false){
const lines=[...spoken(stop,top,bare)];
const at=(e)=>{
const r=e.getBoundingClientRect();
return{x:r.left,y:r.top+scrollY-top,w:r.width,h:r.height};
};
const h1=stop.querySelector('h1'),
name=h1&&at(h1),
titles=[...stop.querySelectorAll('h1, h2[data-painted]')].map((e)=>{
const box=at(e);
return{...box,rows:rowsOf(e===h1?words.name.toUpperCase():e.textContent,box)};
}),

night=stop.dataset.stop==='writing',
rules=[...stop.querySelectorAll('[data-rule], .ledger li, .apps')].map((e)=>({
...at(e),
thick:e.matches('li')?1:3,
})),
box=stop.querySelector('.words'),
words_=at(box),
text=at([...box.children].find((e)=>!e.matches('h1, h2'))),
wide=innerWidth,
high=stop.offsetHeight;
const play=at(stop.querySelector('.play')),

end=Math.min(words_.y+words_.h+4,Math.max(...lines.map((l)=>l.y+l.high)));
const inks=night?['#000','#000',PARTS[2]]:PARTS;
const pictures={studio:medal,talks:talk,writing:pot}[stop.dataset.stop]?.(play,apps.app)??[];
return{
app:apps.app,
name,
night,
wide,
high,

big:titles.map((t)=>({...t,rows:t.rows.length})),
play,
source:speaker(play),
words:words_,

foot:at(stop.querySelector('.foot')).y,
text:[words_.x-30,text.y-6,words_.x+words_.w+30,end+10],
lines,

said:[
...lines,
...[...stop.querySelectorAll('h1, h2, .foot')].map((e)=>{

const text=document.createRange();
text.selectNodeContents(e);
const{x,y,w,h}=at(text);
return{x,y,wide:w,high:h};
}),
],
paint(c,y0,y1){
c.fillStyle='#000';
c.fillRect(0,y0-2,wide,y1-y0+4);
if(night){
c.fillStyle=PARTS[1];
c.fillRect(FIELD,FIELD,wide-FIELD*2,high-FIELD*2);
}
c.textBaseline='alphabetic';
let font='';
for(const l of lines){
if(l.y+l.high<y0||l.y>y1)continue;
if(!same(font,l.font))c.font=font=l.font;
const m=c.measureText(l.say),
up=m.fontBoundingBoxAscent??l.px*0.9,
down=m.fontBoundingBoxDescent??l.px*0.28;
c.fillStyle=inks[l.which]??inks[1];
c.fillText(l.say,l.x,l.y+(up*l.high)/(up+down));
}
c.fillStyle=inks[0];
for(const t of titles)for(const r of t.rows)row(c,r.text,t.x+r.x,t.y+r.y,r.w,r.h);
for(const{x,y,w,thick}of rules){
c.fillStyle=inks[thick>1?0:1];
c.fillRect(x,y-thick/2,w,thick);
if(thick>1)c.fillRect(x,y+thick*0.5+2.4,w,1);
}
ground(c,play,inks);

if(y1>play.y-60&&y0<play.y+play.h+60)print(c,pictures,inks,night);
if(name)furnish(c,name,wide);
targets(c,wide,high,inks);
},
};
}

function print(c,pictures,inks,night){
c.save();
if(!night)c.globalCompositeOperation='lighter';
for(const[ink,path,within,how,wide]of pictures){
c.fillStyle=c.strokeStyle=inks[ink];
c.save();
if(within)c.clip(within,'evenodd');
if(how==='line'){
c.lineWidth=wide;
c.stroke(path);
}else c.fill(path,how??'nonzero');
c.restore();
}
c.restore();
}

function furnish(c,{x,y,w,h}){
const e=Math.min(1.5,Math.max(1,w/330));
for(const[Y,way]of[
[y-11*e,-1],
[y+h+11*e,1],
]){
c.fillStyle=PARTS[1];
c.fillRect(x,Y-1.6*e,w,3.2*e);
c.fillRect(x,Y+way*18*e-0.6*e,w,1.2*e);
for(const path of border(x,Y+way*9.6*e-4.6*e,w,9.2*e)){
c.fillStyle=PARTS[0];
c.fill(path);
}
}
}

function ground(c,{x,y,w,h},inks){
c.fillStyle=inks[1];
c.fillRect(x,y+h-14,w,4);
c.fillRect(x,y+h-8,w,1);
}

function targets(c,w,h,inks){
const r=5.5,
d=FIELD+13;
c.strokeStyle=inks[1];
c.lineWidth=1;
for(const[x,y]of[
[d,h-d],
[w-d,h-d],
]){
c.beginPath();
c.arc(x,y,r,0,Math.PI*2);
c.moveTo(x-r*1.8,y);
c.lineTo(x+r*1.8,y);
c.moveTo(x,y-r*1.8);
c.lineTo(x,y+r*1.8);
c.stroke();
}
}
