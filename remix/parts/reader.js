/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */


export function readingApp(onscreen=true,section=document){
const focused=document.activeElement?.closest('.apps-nav button, .app[data-on] a');
const next=
(focused&&section.contains(focused)&&focused)||
(document.documentElement.hasAttribute('data-other-app')&&
section.querySelector('.apps-nav [data-step="1"]'));
if(!next)return;
if(!onscreen)return next;
const r=next.getBoundingClientRect();
if(r.width&&r.height&&r.top+r.height/2>0&&r.top+r.height/2<innerHeight)return next;
}

function inReach(target,control,link,bounds){


const r=control.getBoundingClientRect();
if(r.width&&r.height){

const{top:first=8,bottom:last=innerHeight-8,group}=bounds?.(control)??{};
let{top,bottom}=r;
if(link?.isConnected){
const l=link.getBoundingClientRect();
const start=Math.min(top,l.top);
const end=Math.max(bottom,l.bottom);
if(l.height&&end-start<=last-first){
top=start;
bottom=end;
}
}
if(group?.contains(control)){
const g=group.getBoundingClientRect();
if(g.height&&g.height<=last-first&&g.top<=top&&g.bottom>=bottom){
top=g.top;
bottom=g.bottom;
}
}
const above=scrollY+top-first;
const below=scrollY+bottom-last;
target=Math.min(above,Math.max(below,target));
}
return target;
}




export function afterTurn(target,section,frame){
const control=section&&readingApp(false,section);
if(!control)return target;

if(frame)target=Math.max(frame.top,Math.min(frame.end,target));
const group=control.closest('.apps');
for(let node=group;node&&node!==document.body;node=node.parentElement){
const{position}=getComputedStyle(node);
if(position==='fixed'||position==='sticky')return target;
}
return inReach(target,control,group.querySelector('.app[data-on] a'),()=>({group}));
}



export function bookmark(selector='.stop',bounds){
if(scrollY<2||new URLSearchParams(location.search).has('u'))return()=>{};
const stops=[...document.querySelectorAll(selector)];
const line=innerHeight/3;
const parts=stops.map((element,index)=>{
const{top,bottom,height}=element.getBoundingClientRect();
return{element,top,height,index,distance:Math.max(top-line,line-bottom,0)};
});
const control=readingApp();
const link=control?.closest('.apps')?.querySelector('.app[data-on] a');
const was=link?.getBoundingClientRect();
const includeLink=was?.height&&was.top>=0&&was.bottom<=innerHeight;
const studio=control&&parts.find((p)=>p.height>0&&p.element.contains(control));
const here=studio??parts.filter((p)=>p.height>0).sort((a,b)=>a.distance-b.distance)[0];
if(!here)return()=>{};
const{element,top,index}=here;
let moved=false;
const cancel=()=>(moved=true);
const inputs=['touchstart','wheel','keydown','pointerdown'];
for(const type of inputs)addEventListener(type,cancel,{passive:true,once:true});
return(map)=>{
for(const type of inputs)removeEventListener(type,cancel);
if(moved||!element.isConnected)return;
moved=true;

if(map)return map(index,element,studio&&control.isConnected?control:null);
const box=element.getBoundingClientRect();
const y=box.top+scrollY;

const lead=Math.max(0,box.height-innerHeight)*0.5;
let target=y+(lead||-top);
if(studio&&control.isConnected)target=inReach(target,control,includeLink&&link,bounds);
scrollTo({top:target,behavior:'instant'});
};
}



const key='remix-restarting-place';
export function onRestart(read){
const here=document.documentElement.dataset.look;
if(!here)return()=>{};
document.addEventListener('world-restarting',()=>{
try{
const at=read();
if(Number.isFinite(at))sessionStorage.setItem(key,JSON.stringify({here,at,time:Date.now()}));
}catch{

}
});
let was;
try{
was=JSON.parse(sessionStorage.getItem(key));
sessionStorage.removeItem(key);
}catch{

}
if(
!Number.isFinite(was?.at)||
was.here!==here||
Date.now()-was.time>120000||
performance.getEntriesByType?.('navigation')[0]?.type!=='reload'
)
return()=>{};


const listening=new AbortController();
const stop=()=>listening.abort();
for(const name of['pointerdown','touchstart','wheel','keydown'])
addEventListener(name,stop,{passive:true,capture:true,signal:listening.signal});
return(go)=>{
if(listening.signal.aborted)return;
stop();
go(was.at);
};
}
