/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */

import{drawMark}from'/remix/parts/kit/studio.js';
import{speller}from'/remix/parts/words.js';
import{apps}from'/remix/parts/apps.js';
import{draw}from'/remix/parts/marks.js';
import{still,beside}from'./page.js';
import{write,ink}from'/remix/parts/kit/strokes.js';
import{state}from'./state.js';
import{TS,pool,sheets,wipe}from'./leaves.js';
import{PW,PH,tight}from'./lamp.js';
import{pops}from'./place.js';
import{unit}from'./view.js';
import{share,unfold}from'./more.js';


const away=(el)=>
el.closest('.one-by-one .app:not([data-on])')||
(apps.app!==speller&&el.closest('[data-speller]'))||
(apps.app===speller&&el.closest('.crest-action'));


function arrows(x,el,base){
for(const b of el.querySelectorAll('.one-by-one .apps-nav button')){
const r=b.getBoundingClientRect(),
X=r.left-base.left+r.width/2,
Y=r.top-base.top+r.height/2,
s=r.height*0.17,
d=+b.dataset.step;
x.strokeStyle=x.fillStyle=getComputedStyle(b).color;
x.lineWidth=r.height*0.075;
x.lineCap=x.lineJoin='round';
x.beginPath();
if(d){
x.moveTo(X-d*s*0.5,Y-s);
x.lineTo(X+d*s*0.5,Y);
x.lineTo(X-d*s*0.5,Y+s);
}else x.arc(X,Y,s*0.72,0,7);
x.stroke();
if(b.hasAttribute('aria-current'))x.fill();
}
}


function slip(x,a,base){
const r=a.getBoundingClientRect(),
[X,Y]=[r.left-base.left,r.top-base.top],
q=r.height*0.05;
const cut=(d)=>{
x.beginPath();
x.moveTo(X-q+d,Y+q*0.4+d);
x.lineTo(X+r.width+q*0.3+d,Y-q+d);
x.lineTo(X+r.width+q+d,Y+r.height-q*0.4+d);
x.lineTo(X+q*0.2+d,Y+r.height+q+d);
x.fill();
};
x.fillStyle='rgba(0,0,0,.3)';
cut(r.height*0.06);
x.fillStyle='#f7e7b4';
cut(0);
}


function words(pens,el){
if(!el)return;
const base=el.getBoundingClientRect(),
walk=document.createTreeWalker(el,NodeFilter.SHOW_TEXT),
R=document.createRange();
for(const x of pens){
x.textBaseline='alphabetic';
arrows(x,el,base);
}
for(const h of el.querySelectorAll('[data-ink]')){
if(away(h))continue;
const b=h.getBoundingClientRect();
for(const x of pens){
if(h.dataset.ink==='mark'){
const H=b.height,
X=b.left-base.left,
Y=b.top-base.top,
T1=h.textContent.trim(),
cut=T1.lastIndexOf(' '),
L=cut>0?[T1.slice(0,cut),T1.slice(cut+1)]:[T1],
x0=X+H*1.14,
wide=b.width-H*1.14;
if(apps.app&&apps.app!==speller){
x.fillStyle='#ffd465';
draw(x,apps.app,X+H/2,Y+H/2,H);
}else drawMark(x,X+H/2,Y+H/2,H);
let y=Y+H*(cut>0?0.33:0.5),
cap=H*0.46;
L.forEach((s,i)=>{
const t=write(s,{height:1,gap:0.3}),
hh=Math.min(cap,wide/(t.box.w+0.2));
x.strokeStyle=i?'#ff7a45':getComputedStyle(h).color;
ink(x,t,x0+(t.box.w/2+0.1)*hh,y,hh,hh*0.86,hh*0.17);
y+=hh*0.5+H*0.22;
cap=Math.min(H*0.27,hh);
});
continue;
}
const t=write(h.textContent.trim().replace(/’/g,"'"),{height:1,gap:0.3}),
cs=getComputedStyle(h),
hh=Math.min(b.height*0.8,b.width/(t.box.w+0.2));
x.strokeStyle=cs.color;
ink(
x,
t,
b.left-base.left+(t.box.w/2+0.1)*hh,
b.top-base.top+b.height/2,
hh,
hh*0.86,
hh*0.17,
);
}
}
for(const a of el.querySelectorAll('.aside'))if(!away(a))for(const x of pens)slip(x,a,base);
while(walk.nextNode()){
const n=walk.currentNode,
P=n.parentElement;
if(!n.data.trim()||P.closest('[data-ink],.vh')||away(P))continue;
const cs=getComputedStyle(P);
const dark=+cs.color.match(/\d+/)<128;
for(const x of pens){
x.font=`${cs.fontStyle} ${cs.fontWeight} ${cs.fontSize} ${cs.fontFamily}`;
x.fillStyle=x.strokeStyle=cs.color;
x.lineWidth=parseFloat(cs.fontSize)*0.026;
if('letterSpacing'in x)x.letterSpacing=cs.letterSpacing==='normal'?'0px':cs.letterSpacing;
}
const as=pens[0].measureText('Hg').fontBoundingBoxAscent;
let line='',
L=0,
top=-1e9,
right=0;
const out=()=>{
if(!line.trim())return;
for(const x of pens){
x.fillText(line,L-base.left,top-base.top+as);
if(dark)x.strokeText(line,L-base.left,top-base.top+as);
if(P.closest('a,button')&&!P.closest('.s-type .list span')){
x.fillRect(
L-base.left,
top-base.top+as+parseFloat(cs.fontSize)*0.13,
right-L,
Math.max(1.5,parseFloat(cs.fontSize)*0.06),
);
}
}
};
for(const m of n.data.matchAll(/\S+\s*/g)){
R.setStart(n,m.index);
R.setEnd(n,m.index+m[0].trimEnd().length);
const b=R.getClientRects()[0];
if(!b)continue;
if(Math.abs(b.top-top)>3){
out();
line='';
L=b.left;
top=b.top;
}
line+=m[0].replace(/\s+/g,' ');
right=b.right;
}
out();
}
}


function ornament(c,i,side){
c.save();
c.translate(side*5,4.42);
c.fillStyle=c.strokeStyle=i===2||i===3?'#6d341c':'#f6cc79';
c.lineWidth=0.038;
for(const turn of[-1,1]){
c.save();
c.scale(turn,1);
c.beginPath();
c.moveTo(0.98,0);
c.lineTo(3.74,0);
c.moveTo(1.8,0.17);
c.lineTo(3.23,0.17);
c.moveTo(1.8,-0.17);
c.lineTo(3.23,-0.17);
c.stroke();
c.restore();
}
if(i===1&&apps.app)draw(c,apps.app,0,0,1.43);
else{
for(let j=0;j<8;j++){
c.rotate(Math.PI/4);
c.beginPath();
c.ellipse(0,0.39,0.131,0.378,0,0,Math.PI*2);
c.stroke();
}
}
c.restore();
}


export function print(i,left,right){
const key=i+':'+state.version;
if(left.key===key&&right.key===key)return;
const el=sheets[i],
edge=beside(),
k=TS;
for(const P of[left,right]){
P.ensure();
const x=P.x,
side=P===left?-1:1;
x.setTransform(1,0,0,1,0,0);
x.clearRect(0,0,P.c.width,P.c.height);
x.setTransform(k,0,0,k,side<0?PW*k:0,(PH/2)*k);
pops[i].print(x,PW,PH/2);
if(el&&edge)ornament(x,i,side);
x.setTransform(k/100,0,0,k/100,side<0?0:-PW*k,0);
P.key=key;
P.t.needsUpdate=true;
}
if(el&&!edge){
const t=el.style.transform;
el.style.transform='none';
words([left.x,right.x],el);
el.style.transform=t;
}
}

export const reprint=()=>{
if(!still&&state.pin==null&&state.open===1&&Math.abs(state.pos-state.current)<0.01){


if(wipe.value>0.5){
for(let i=0;i<2;i++)pool[i].keep();
wipe.value=0;
}
}
state.version++;
};


export const snug=(turned)=>{
unfold();


for(const el of sheets)el.toggleAttribute('data-painted',!beside());
if(beside())return;
for(const el of document.querySelectorAll('.sheet-in')){
const parts=[...el.children],
dot=unit();


if(!tight)el.style.setProperty('--hit',Math.ceil(43/dot)+'px');

if(tight)
shrink(el,parts,el.closest('.s-studio')?1560:el.closest('.s-type')?1810:1816,dot,turned);
else
for(const part of parts)
shrink(part,[part],el.closest('.s-type')?470:part.matches('.list')?501:432,dot,turned);
}
};
function shrink(box,parts,room,dot,turned){
box.style.setProperty('--fit',1);
const list=parts.find((part)=>part.matches('.list')),
small=list?list.querySelector('span'):parts[0].querySelector('p:not(.aside)'),
size=parseFloat(getComputedStyle(small||box).fontSize),
least=Math.min(15/dot/size,2),
high=()=>parts.reduce((sum,part)=>sum+part.offsetHeight,0);


const start=Math.max(least,1),
end=list?least-0.01:0.6;
const set=(i)=>box.style.setProperty('--fit',start-i*0.03);
set(0);
if(high()<=room)return;
let lo=0,
hi=Math.max(0,Math.ceil((start-end)/0.03)-1);
while(lo+1<hi){
const mid=(lo+hi)>>1;
set(mid);
if(high()>room)lo=mid;
else hi=mid;
}
set(hi);
if(high()<=room)return;
if(list?.hasAttribute('data-more'))share(list,room-high()+list.offsetHeight,turned);
}
