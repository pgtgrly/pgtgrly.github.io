/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */


import{Drop}from'./drop.js';
import{Studio}from'./studio.js';
import{Talks}from'./talks.js';
import{Race}from'./race.js';
import{Hello}from'./hello.js';

export const stops=(w)=>[
{open:()=>[]},
new Drop(w),
new Studio(w),
new Talks(w),
new Race(w),
new Hello(w),
];
