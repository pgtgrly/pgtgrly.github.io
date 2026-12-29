/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */


let context,
requested=false;


const lifetime=new AbortController();
export const outputLife=lifetime.signal;
export function releaseOutput(){
requested=false;
lifetime.abort();
if(context&&context.state!=='closed')context.close().catch(()=>{});
context=null;
}
export function output(){
if(!context||context.state==='closed'){
const Audio=window.AudioContext||window.webkitAudioContext;
context=new Audio({latencyHint:'interactive'});


const live=context;
live.addEventListener('statechange',()=>{
if(document.hidden&&live.state==='running')live.suspend();
});
}
return context;
}


export function resumeOutput(){
if(outputLife.aborted)return Promise.resolve();
if(document.hidden)return Promise.resolve(pauseOutput());
const live=output();
requested=true;
return live.resume().then(()=>{
if((!requested||document.hidden||live!==context)&&live.state==='running')
return live.suspend();
});
}


export function armOutput(){
if(!document.hidden)resumeOutput().catch(()=>{});
}
export function pauseOutput(){
requested=false;
if(context&&context.state!=='closed')context.suspend().catch(()=>{});
}



export function reachable(button){
if(!button?.isConnected||button.disabled||button.closest('[hidden], [inert]'))return false;
return(
button.checkVisibility?.({visibilityProperty:true,opacityProperty:true})??
(button.getClientRects().length>0&&getComputedStyle(button).visibility==='visible')
);
}



export function rhythm(ms,play){
let timer=0;
let wanted=false;
const refresh=()=>{
clearInterval(timer);
timer=wanted&&!document.hidden?setInterval(play,ms):0;
};
document.addEventListener('visibilitychange',refresh);
return(on)=>{
wanted=on;
refresh();
};
}
