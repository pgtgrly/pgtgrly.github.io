/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */


import*as T from'/remix/parts/kit/three.min.js';
import{rng}from'/remix/parts/kit/shape.js';
import{GILT,LACQUER}from'./finish.js';
import{LIGHT}from'./light.js';
import{crowd}from'./many.js';

export const SCALE={
pitch:6.2,
row:25,
long:37,
lean:5.6,
holes:[5.4,9.8,13.8],
};
const f=(n)=>n.toFixed(3);

const VERTEX=`
attribute vec3 aAt, aSide, aOut;
attribute float aSeed;
varying vec3 vP, vN, vL;
varying vec2 vS; // across 0 to 1, down in mm
varying float vSeed;
// a rib that rises fast on one side and falls slowly to the next, thick with lacquer
float rise(float u, float s) { return 1.25 * smoothstep(-.02, .2, u) * pow(max(1.02 - u, 0.), .7) + ${f(SCALE.lean)} * (1. - s / ${f(SCALE.row)}); }
vec3 place(float u, float s) {
  float head = 2.6 * u - 3.4 * pow(abs(u - .55) * 1.9, 4.), z = rise(u, max(s, 0.)); // slanted, with rounded corners
  z -= s < 0. ? 2.6 : 1.1 * pow(1. - smoothstep(0., 1.6, s), 2.);
  return vec3((u - .5) * ${f(SCALE.pitch*1.04)}, s < 0. ? head : head * (1. - smoothstep(0., 9., s)) - s, z);
}
void main() {
  float u = uv.x, s = min(position.z, aSeed > 1. ? ${f(SCALE.row+1)} : 99.); // the lowest row ends in a clean edge
  vec3 q = place(u, s), n = vec3(0., 1., .25);
  if (s >= 0.) n = normalize(cross(place(u + .02, s) - q, q - place(u, s + .25)));
  vec3 up = normalize(cross(aOut, aSide));
  vP = (modelMatrix * vec4(aAt + aSide * q.x + up * q.y + aOut * q.z, 1.)).xyz;
  vL = aAt + aSide * q.x + up * q.y;
  vN = mat3(modelMatrix) * (aSide * n.x + up * n.y + aOut * n.z);
  vS = vec2(u, s);
  vSeed = aSeed;
  gl_Position = projectionMatrix * viewMatrix * vec4(vP, 1.);
}`;

const FRAGMENT=`
${LIGHT}${LACQUER}${GILT}
varying vec3 vP, vN, vL;
varying vec2 vS;
varying float vSeed;
uniform vec3 uCoat;
uniform float uGilt;
void main() {
  if (uShadowPass > .5) { gl_FragColor = vec4(1.); return; }
  vec3 n = normalize(vN), v = normalize(cameraPosition - vP), w = vL * .55 + vSeed * 9.;
  n = normalize(n + (vec3(noise(w), noise(w + 31.), noise(w + 57.)) - .5) * .16); // lacquer never dries quite flat
  float worn = smoothstep(.52, .8, fbm(vL * .5) + .35 * smoothstep(1.6, .2, vS.y) * step(0., vS.y));
  float shade = mix(.3, 1., smoothstep(0., .22, vS.x)) * mix(1., .35, smoothstep(5., 12., vS.y) * step(vSeed, 1.)), hole = 1.;
  ${SCALE.holes.map((h)=>`hole = min(hole, smoothstep(.95, 1.25, length(vec2((vS.x - .52) * ${f(SCALE.pitch)}, vS.y - ${f(h)}))));`).join('\n  ')}
  float lit = seen(vP, normalize(vN));
  vec3 base = mix(uCoat, vec3(.085, .032, .016), worn * .8);
  vec3 c = lacquer(vP, n, v, base, mix(.17, .42, worn) + .05 * noise(vL * 3.), shade, lit);
  // the heads are gilded, and four centuries have rubbed them
  float leaf = uGilt * smoothstep(13., 9., vS.y) * smoothstep(.66, .52, fbm(vL * .55 + 11.) * .8 + .2 * noise(vL * .07) + .22 * smoothstep(1.2, .2, vS.y) * noise(vL * 1.7));
  if (leaf > 0.) c = mix(c, gilt(vP, vL, n, v, vec3(1., .66, .26), lit) * shade, leaf);
  gl_FragColor = vec4(c * mix(.04, 1., hole), 1.);
}`;

const even=(n)=>Array.from({length:n+1},(_,i)=>i/n);

const SHAPES={
fine:scale([-1,0,0.5,1.1,2,4,7,12,20,SCALE.long],even(7)),
usual:scale([-1,0,1.2,4,10,SCALE.long],even(4)),
plain:scale([-1,0,1.6,9,SCALE.long],[0,0.22,0.8,1]),
dark:scale([0,1.6,SCALE.long],[0,0.22,0.8,1]),
};
function scale(down,across){
const g=new T.BufferGeometry(),
pos=[],
uv=[],
idx=[];
down.forEach((s,j)=>{
across.forEach((u,i)=>{
pos.push(0,0,s);
uv.push(u,j);
const a=j*across.length+i,
b=a+across.length;
if(i<across.length-1&&j<down.length-1)idx.push(a,b,a+1,a+1,b,b+1);
});
});
g.setIndex(idx);
g.setAttribute('position',new T.Float32BufferAttribute(pos,3));
g.setAttribute('uv',new T.Float32BufferAttribute(uv,2));
return g;
}

export class Scales{
constructor(flame,{coat=[0.011,0.0085,0.0075],gilt=1,fine=false,seed=5}={}){
this.list=[];
this.fine=fine;
this.any=rng(seed);
this.uniforms={...flame.uniforms,uCoat:{value:new T.Vector3(...coat)},uGilt:{value:gilt}};
}
add(at,side,out,lowest=false){
this.list.push([...at,...side,...out,this.any()*0.99+(lowest?2:0)]);
}
mesh(){
return crowd(
{...SHAPES,fine:this.fine?SHAPES.fine:SHAPES.usual},
[
['aAt',3],
['aSide',3],
['aOut',3],
['aSeed',1],
],
this.list,
new T.ShaderMaterial({
vertexShader:VERTEX,
fragmentShader:FRAGMENT,
uniforms:this.uniforms,
side:T.DoubleSide,
}),
);
}
}
