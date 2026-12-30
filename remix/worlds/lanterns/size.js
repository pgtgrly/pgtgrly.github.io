/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */


export const TAU=Math.PI*2,
FOOT=-1.18,
HEAD=2.02,
RIB=0.158,
TRAY=[-0.52,0.66],
WICK=[0,-0.33,0],
RING=[0.24,-0.328,0.6283],
VANES=[1.6,0.62],
UNITS=[1536,640],
DOOR=[Math.PI,0.16],
REACH=0.06;
export const wall=(a,y,r=1)=>[Math.sin(a)*r,y,-Math.cos(a)*r];
export const turned=(a)=>Math.atan2(Math.sin(a),Math.cos(a));
