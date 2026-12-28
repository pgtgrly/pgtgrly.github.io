/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */


import*as T from'/remix/parts/kit/three.min.js';
import{paper,lamp}from'./coat.js';

export const $=(s,e=document)=>e.querySelector(s),
$$=(s,e=document)=>[...e.querySelectorAll(s)],
root=document.documentElement,
cv=$('.set');
const q=new URLSearchParams(location.search),
calm=matchMedia('(prefers-reduced-motion: reduce)').matches;
export const pin=q.has('u')?+q.get('u'):null,
warm=+(q.get('warm')||20),
still=q.has('still')||calm,
held=still||pin!=null;
export const VIEW=7,
FAR=18,
OVER=0.14;
export const S={
W:0,
H:0,
U:100,
dpr:1,
small:false,
t:0,
shake:0,
moved:true,
dirty:true,
now:null,
};
export const px=(v)=>v/S.U;

let renderer=null;
try{
const options={antialias:true,alpha:true,powerPreference:'high-performance'};
const context=cv.getContext('webgl2',options);
if(!context)throw 0;
renderer=new T.WebGLRenderer({canvas:cv,context,...options});
renderer.toneMapping=T.ACESFilmicToneMapping;
renderer.toneMappingExposure=1.02;
renderer.shadowMap.enabled=true;
renderer.shadowMap.type=T.PCFShadowMap;
renderer.setClearColor(0,0);
renderer.localClippingEnabled=true;
renderer.info.autoReset=false;
renderer.autoClear=false;
}catch{
root.classList.remove('js');
console.info('No WebGL here, so the page stays flat.');
}
export const r=renderer,
scene=new T.Scene(),
cam=new T.PerspectiveCamera(22,1,1,60),
key=lamp(-5,7.5,10,2.5,7,1024,6),
wall=paper(1,1,-2.6,0.38);
cam.position.z=FAR;
scene.add(key,key.target,wall);
