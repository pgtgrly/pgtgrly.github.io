/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// What a strip of paper looks like: walls that throw their colour at each other, light that comes through, and the cut edge on top.
export const PAPER = {
  out: `out vec3 vP,vN,vHigh; out vec2 vAlong; out float vAcross,vFace,vGap; flat out float vSeed; flat out vec3 vC;
vec3 ink(float v){ return pow(vec3(mod(floor(v/65536.),256.),mod(floor(v/256.),256.),mod(v,256.))/255.,vec3(2.2)); }
`,
  seen: `
in vec3 vP,vN,vHigh; in vec2 vAlong; in float vAcross,vFace,vGap; flat in float vSeed; flat in vec3 vC; out vec4 o; uniform float uThick,uFocus,uDull;
void main(){ vec3 lampC=uLampC*fall(vP.xy); vec3 c=vC; float w=fwidth(vAlong.x),near=smoothstep(1.2,.25,w);
  if(vFace>.5){ // the cut: a little paler, rough, and rounded towards the lamp
    float cut=soft(vec2(vAlong.x*.55,vAcross*1.7+vSeed*90.)),hair=soft(vec2(vAlong.x*2.3,vAcross*3.+vSeed*50.)); vec3 n=normalize(vec3(cos(vSeed*40.),sin(vSeed*40.),5.5)+vec3(hair-.5,cut-.5,0.)*near*.8);
    c=mix(c,vec3(dot(c,vec3(.3,.5,.2)))+vec3(.36,.34,.31),.09+.1*near*(cut-.5)); c*=1.+near*.3*(hair-.5);
    float sun=lit(vP,vec3(0.,0.,1.))*max(dot(n,uLamp),0.)*1.16; o=vec4(c*(lampC*sun+uRoom*1.05),vP.z); return; }
  vec3 n=normalize(vec3(vN.xy,0.)); float deep=max(vHigh.y-vHigh.x,0.),gap=max(vGap,.8),open=gap/sqrt(gap*gap+deep*deep),low=smoothstep(0.,gap*1.2,vHigh.x);
  float face=dot(n,uLamp),here=lit(vP,face>0.?n*(1.+uThick*.3):-n*(1.+uThick)),sun=max(face,0.)*here;
  float grain=soft(vec2(vAlong.x*.35,vHigh.x*.5)+vSeed*70.)*.6+soft(vec2(vAlong.x*1.7,vHigh.x*1.3)+vSeed*31.)*.4; c*=1.+near*.12*(grain-.5);
  // light from above that gets this deep; what the wall across throws back, in its own colour, again and again; and what shines through from the other side
  vec3 sky=uRoom*(.07+.93*open*(.6+.4*low)); float across=exp(-deep/(gap*1.5)); vec3 back=c*(lampC*.27*across+uRoom*.3*open)*(1.-.75*open*open); back+=c*c*lampC*.16*exp(-deep/(gap*3.));
  vec3 through=c*c*lampC*max(-face,0.)*here*.7;
  vec3 v=c*(lampC*sun+sky+back)+through; v*=mix(.6,1.,smoothstep(0.,3.,vHigh.x)); // where it stands on the card
  o=vec4(v,vP.z); }`,
};
