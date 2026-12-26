/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */


export const TAU=Math.PI*2;
export const clamp=(v,a=0,b=1)=>Math.min(b,Math.max(a,v));
export const mix=(a,b,k)=>a+(b-a)*k;
export const smooth=(a,b,v)=>{
const k=clamp((v-a)/(b-a));
return k*k*(3-2*k);
};

export const dice=(seed)=>()=>{
seed=(seed+0x6d2b79f5)|0;
let t=Math.imul(seed^(seed>>>15),1|seed);
t=(t+Math.imul(t^(t>>>7),61|t))^t;
return((t^(t>>>14))>>>0)/4294967296;
};
export const chance=(x,y=0)=>{
let h=Math.imul(x|0,374761393)+Math.imul(y|0,668265263);
h=Math.imul(h^(h>>>13),1274126177);
return((h^(h>>>16))>>>0)/4294967296;
};


export const BALL=0.17;
export const BAT={half:0.56,thick:0.11,tall:0.3};
export const KERB={wide:0.16,tall:0.16};
export const DASHES=11;
export const TELLY={x:0,back:0.62,w:0.74,h:0.6,d:0.44};
export const SEAT={x:-1.35,back:0.5};


const LETTERS={
P:'##### #...# #...# ##### #.... #....',
R:'####. #...# #...# ####. #..#. #...#',
A:'##### #...# #...# ##### #...# #...#',
N:'#...# ##..# #.#.# #..## #...# #...#',
V:'#...# #...# #...# ##.## .###. ..#..',
G:'##### #.... #.### #...# #...# #####',
};
export const ROWS=6;
const GAP=3;


function spell(inOne,word){
const words='PRANAV GARG'.split(' ').filter((_,i)=>word===undefined||i===word);
const letters=[];
let col=0;
words.forEach((word,line)=>{
if(!inOne)col=0;
for(const[i,letter]of[...word].entries()){
letters.push({
letter,
gap:line>0&&i===0,
col,
line:inOne?0:line,
rows:LETTERS[letter].split(' '),
});
col+=6;
}
col+=GAP-1;
});
const cols=Math.max(...letters.map((l)=>l.col))+5;

if(!inOne)letters.filter((l)=>l.line).forEach((l)=>(l.col+=cols-(words[1].length*6-1)));
const blocks=[];
letters.forEach((l,i)=>
l.rows.forEach((row,r)=>
[...row].forEach(
(c,k)=>c==='#'&&blocks.push({i,col:l.col+k,row:r+l.line*(ROWS+1)}),
),
),
);
return{letters,blocks,cols,rows:ROWS*(inOne?1:2)+(inOne?0:1)};
}



export function fit(W,H,{strips=false,word,head=0,say=0}={}){
const tall=1-clamp((W/H-0.62)/0.6);
const X=mix(4,strips?2.3:1.9,tall);
const half=word!==undefined;
const from=Math.max(H*(half?0.13:mix(0.07,strips?0.13:0.085,tall)),head);
const least=from+H*0.16;
const top=Math.max(mix(0.385,0.455,tall)*H,say&&least+say);
const bottom=mix(0.925,0.885,tall)*H;
const p=mix(34,45,tall)*(Math.PI/180);
const d=22;
const s0=Math.min((mix(0.385,strips?0.37:0.28,tall)*W)/X,H*0.21);
const f=s0*d;
const[sin,cos]=[Math.sin(p),Math.cos(p)];

const deep=(Z)=>(f*Z*sin)/(d-Z*cos)+(f*Z*sin)/(d+Z*cos);
let Z=1;
for(let i=0;i<24;i++)Z*=Math.sqrt((bottom-top)/deep(Z));
const cx=W/2;
const cy=bottom-(f*Z*sin)/(d-Z*cos);
const mid=(top+bottom)/2;
const sy=(bottom-top)/2/Z;

const v={W,H,X,Z,p,d,f,sin,cos,cx,cy,s0,sy,mid,top,bottom,tall,strips};

v.see=(x,y,z)=>{
const s=f/(d-y*sin-z*cos);
return[cx+x*s,cy-(y*cos-z*sin)*s,s];
};

v.flat=(x,z)=>[cx+x*s0,mid+z*sy,s0];

v.up=(py,z)=>{
const q=(cy-py)/f;
return(q*(d-z*cos)+z*sin)/(cos+q*sin);
};

v.eye=[0,d*sin,d*cos];
v.wall={back:-Z-1.5,side:X+mix(1.42,strips?0.86:1.55,tall)};
v.high=Math.max(4.4,v.up(0,v.wall.back)+0.5);


const name=spell(strips||tall<0.5||word!==undefined,word);
const wide=Math.min(W*mix(0.925,0.86,tall),H*1.55);
name.bw=wide/name.cols;
const to=Math.min(Math.max(H*(half?0.37:mix(0.285,strips?0.33:0.39,tall)),least),top-say);
name.bh=Math.min((to-from)/name.rows,name.bw*1.62);
name.x=cx-(name.cols*name.bw)/2;
name.y=from+(to-from-name.bh*name.rows)/2;
name.z=-Z-0.95;

const[y1,y0]=[v.up(name.y,name.z),v.up(name.y+name.bh*name.rows,name.z)];
const s=f/(d-((y0+y1)/2)*sin-name.z*cos);
Object.assign(name,{y0,y1,w:name.bw/s,h:(y1-y0)/name.rows,s});
name.left=-(name.cols*name.w)/2;
v.name=name;

const round=Math.min(v.top*0.34,W*0.155,130);
v.radar={x:W-round*1.25-W*0.05,y:v.top-round*(tall>0.5?1.75:1.3),r:round};

const n=tall>0.5?2:3;
const pier=0.62;
const full=v.wall.side*2;
const w=(full-pier*(n+1))/n;
v.gaps=Array.from({length:n},(_,i)=>({
x:-v.wall.side+pier+w/2+i*(w+pier),
w,
h:Math.max(3.1,v.high-1.5),
}));

v.cuts=name.letters.map((l,i)=>
tall<0.5||strips?name.x+(l.col-(l.gap?1.5:0.5))*name.bw:(W*i)/name.letters.length,
);
v.cuts[0]=0;
v.cuts.push(W);
return v;
}
