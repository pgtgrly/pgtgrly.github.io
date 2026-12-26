#!/bin/bash
# © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt
# all.sh [wide pictures] [tall pictures] : solve the 14 pictures in two halves at once, about a minute, then pack them
cd "$(dirname "$0")"
node hang.mjs ${1:-w0,w1,w2,w3,w4,w5,w6} wide & node hang.mjs ${2:-t0,t1,t2,t3,t4,t5,t6} tall & wait
node pack.mjs
