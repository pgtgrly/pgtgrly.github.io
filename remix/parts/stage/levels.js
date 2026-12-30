/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */













const WINDOW=500,
FEWEST=4,
TOO_LONG={full:24,light:45},
SKIPPED=1/3,
FAIL=3,
OF=4,
PAUSE=260,
CAPPED=34;
const STEP={full:'light',light:'still'};


export function judge(now,step){
let last=null,
long=0,
from=null,
gaps=[],
skipped=0,
fastest=CAPPED,
windows=[];
const clear=()=>{
from=null;
gaps=[];
skipped=0;
};
function close(){
const middle=[...gaps].sort((a,b)=>a-b)[gaps.length>>1];
const most=Math.max(TOO_LONG[now],fastest*1.45);
if(gaps.length+skipped>=FEWEST||middle>WINDOW/FEWEST){
windows.push(middle>most||skipped>(gaps.length+skipped)*SKIPPED);
if(windows.length>OF)windows.shift();
}
clear();
if(windows.filter(Boolean).length<FAIL||!STEP[now])return;
windows=[];
now=STEP[now];
step(now);
}

function drawn(t,skip=false){
if(skip){
skipped++;
return;
}
if(last===null||t<=last){
last=t;
from??=t;
return;
}
const gap=t-last;
last=t;
from??=t-gap;
if(gap>PAUSE&&++long<2)return clear();
if(gap<=PAUSE)long=0;
gaps.push(gap);
if(gap>4&&gap<fastest)fastest=gap;
if(t-from>=WINDOW)close();
}
drawn.rest=()=>{
last=null;
long=0;
clear();
};
return drawn;
}

const root=globalThis.document?.documentElement;
const asked=globalThis.location?/[?&](quality|u)=/.test(location.search):true;
const told=new Set();
let mine=false;

function remember(is,slow){
try{
localStorage.setItem('level',JSON.stringify({is,at:Date.now(),slow}));
}catch{

}
}
function kept(){
try{
return JSON.parse(localStorage.getItem('level'))??{};
}catch{
return{};
}
}

export const level={
now:root?.getAttribute('data-level')??'full',
on(f){
mine=true;
told.add(f);
return()=>told.delete(f);
},

down(to=STEP[level.now]){
if(!to||to===level.now)return;
const was=level.now;
level.now=to;
root?.setAttribute('data-level',to);
root?.setAttribute('data-low-power','');
if(!asked)remember(to,[]);
for(const f of told)f(to,was);
},
};

export function watch(){
mine=true;
if(asked||level.now==='still')return Object.assign(()=>{},{rest(){}});
return judge(level.now,(to)=>level.down(to));
}



if(root&&!asked&&level.now==='full'){
let going=false,
until=0;
const look=judge('full',()=>{
removeEventListener('scroll',moved);
until=0;
if(mine)return;
const{is,at,slow=[]}=kept();
const old=Date.now()-at>2592e6;
const names=[...new Set([...(old?[]:slow),root.dataset.look??location.pathname])];
remember(names.length>1?'light':is==='light'&&!old?is:'full',names);
});
const tick=(t)=>{
if(document.hidden||mine||t>until){
going=false;
look.rest();
return;
}
look(t);
requestAnimationFrame(tick);
};
function moved(){
until=performance.now()+150;
if(going||mine)return;
going=true;
requestAnimationFrame(tick);
}
addEventListener('scroll',moved,{passive:true});
}
