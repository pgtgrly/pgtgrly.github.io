/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */


import{PI,bloom,wash}from'/remix/parts/paintbox.js';
import{hang,outline,piece,round}from'./knife.js';
import{pals}from'./pals.js';
import{TAU,TRAY,UNITS}from'./size.js';

const UNIT=0.001;
const[LONG]=UNITS,
SOLE=596,
SHADOW=0.42;

function candle(c){

const dish=round(0,2,104,26);
c.fillStyle=wash(c,-100,0,100,0,'#4a1a0c','#a45a1c','#e8a13e','#7a3410');
c.fill(round(0,8,104,28));
c.fillStyle=wash(c,0,-26,0,26,'#8a3c12','#f2b04e','#b0601e');
c.fill(dish);
c.fillStyle=bloom(c,0,-2,90,'#7a2a0c','#5a1c0c','#8f4414');
c.fill(round(0,0,88,19));
c.strokeStyle='#ffd88a';
c.lineWidth=2;
c.beginPath();
c.ellipse(0,2,103,25.5,0,0.15,PI-0.15);
c.stroke();
const wax=outline([[-56,-150],[-57,-60],[-60,-8],[-40,8],[0,13],[42,8],[61,-8],[57,-60],[56,-150]],true,0.1);
c.fillStyle=wash(c,0,-170,0,12,'#fff2b8','#ffd069','#f58a2c','#c23a18','#7a1a14');
c.fill(wax);
c.save();
c.clip(wax);
c.fillStyle=wash(c,-58,0,58,0,'#7a1a1499','#7a1a1400','#7a1a1400','#5a121288');
c.fillRect(-64,-170,128,190);
c.restore();
for(const[x,y,w,l]of[
[-48,-146,11,72],
[-20,-138,8,40],
[22,-137,10,58],
[47,-146,9,92],
]){
c.fillStyle=wash(c,0,y,0,y+l,'#fff0b4','#ffc860','#f08a34');
c.beginPath();
c.roundRect(x-w/2,y,w,l,w/2);
c.fill();
c.fillStyle='#fff8d8';
c.fill(round(x+1,y+l-6,w*0.2,3));
}

c.fillStyle=wash(c,0,-172,0,-128,'#ffe08a','#fff6cf','#ffd774');
c.fill(round(0,-150,57,22));
c.fillStyle=bloom(c,0,-150,46,'#fffef0','#fff3b8','#ffc95c');
c.fill(round(0,-149,46,15));
c.strokeStyle='#2a0c08';
c.lineWidth=6;
c.lineCap='round';
c.beginPath();
c.moveTo(0,-148);
c.quadraticCurveTo(-3,-170,3,-186);
c.stroke();
}

export function stand(S,wheel){
let P,who;
const spots=[];
let match=null;
return{
spots,
get match(){
return match;
},
*cut(){
P={candle:piece(S,[-108,-192,108,40],candle,{fine:1.4})};
yield;
who=pals(S);
},

draw(eye,W,H,crew,{dim=1,tall=0}){
const[a,b]=[Math.sin(eye.a),Math.cos(eye.a)];
const list=crew.map((q)=>({
...q,
at:[b*q.side+a*q.deep,TRAY[0]+(q.lift??0),a*q.side-b*q.deep],
}));

wheel.shade(()=>{
if(tall<=0)return;
for(const q of list){
const X=(Math.atan2(q.at[0],-q.at[2])/TAU+0.5)*LONG;
for(const wrap of[0,-LONG,LONG]){
if(Math.abs(X+wrap-LONG/2)>LONG*0.7)continue;
S.look(X+wrap,SOLE,SHADOW*(q.size??1));
mirrored(S,q.side>0,()=>who[q.name]({...q,o:{lit:0,alpha:tall}}));
}
}
S.look();
});
const all=[...list,{name:'candle',at:[0,TRAY[0],0]}].map((q)=>({...q,seen:eye.dot(q.at)})).sort((p,q)=>q.seen[2]-p.seen[2]);
spots.length=0;
for(const q of all){
const[x,y,far]=q.seen;
if(far<0.05)continue;
const k=(W/2/(eye.across*far))*UNIT*(q.size??1);
S.look(x,y,k);
if(q.name==='candle')hang(S,P.candle,0,0,0,{alpha:dim,tall:1});
else{
const flip=q.side>0;
spots.push([x,y,k,q.name]);
mirrored(S,flip,()=>{
const hands=who[q.name]({...q,o:{alpha:dim}});
if(q.hold?.what!=='match')return;
const[hx,hy]=hands[1],
a=q.hold.turn;
match=[x+(hx+Math.sin(a)*49)*k*(flip?-1:1),y+(hy-Math.cos(a)*49)*k];
});
}
}
S.look();
},
};
}

function mirrored(S,flip,draw){
if(!flip)return draw();
const put=S.put;
S.put=(q,x,y,o)=>put(q,-x,y,{...o,flip:!o.flip,turn:-(o.turn??0),bend:-(o.bend??0)});
draw();
S.put=put;
}
