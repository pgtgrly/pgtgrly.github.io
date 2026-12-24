/* Planisphere. A star wheel in the usual projection: the celestial pole at the pivot, declination as distance from it,
   a rim of dates that turns with the stars and a fixed rim of hours. The oval of visible sky is worked out for each latitude.
   Sun, Moon and planets are computed here. No libraries, no images. */

// A tab opened in the background can start with no size. Wait until there's something to measure.
if (!innerWidth || !innerHeight) await new Promise(go => { const look = () => { if (innerWidth && innerHeight) { removeEventListener('resize', look); go(); } }; addEventListener('resize', look); });
const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
const rad = Math.PI / 180, sin = d => Math.sin(d * rad), cos = d => Math.cos(d * rad), mod = (a, b) => ((a % b) + b) % b, lerp = (a, b, t) => a + (b - a) * t;
const still = new URLSearchParams(location.search).has('still') || matchMedia('(prefers-reduced-motion: reduce)').matches, front = document.body.classList.contains('front');

/* ---------- where things are. d is days since noon UT on 1 January 2000 ---------- */
const DAY = 864e5, J2000 = Date.UTC(2000, 0, 1, 12), days = ms => (ms - J2000) / DAY;
const gmst = d => mod(280.46061837 + 360.98564736629 * d - 0.01281 * d / 365.25, 360); // the last term carries the equinox of date back to 2000, where the stars are
const EPS = 23.4392911;
const equ = (l, b) => { const y = sin(l) * cos(b) * cos(EPS) - sin(b) * sin(EPS), x = cos(l) * cos(b), z = sin(b) * cos(EPS) + cos(b) * sin(EPS) * sin(l); return [mod(Math.atan2(y, x) / rad, 360), Math.asin(z) / rad]; };
// mean orbits and their drift per century, JPL's low-precision set for 1800 to 2050: a, e, i, L, perihelion, node
const ORBITS = {
  Mercury: [.38709927, .00000037, .20563593, .00001906, 7.00497902, -.00594749, 252.2503235, 149472.67411175, 77.45779628, .16047689, 48.33076593, -.12534081],
  Venus: [.72333566, .0000039, .00677672, -.00004107, 3.39467605, -.0007889, 181.9790995, 58517.81538729, 131.60246718, .00268329, 76.67984255, -.27769418],
  Earth: [1.00000261, .00000562, .01671123, -.00004392, -.00001531, -.01294668, 100.46457166, 35999.37244981, 102.93768193, .32327364, 0, 0],
  Mars: [1.52371034, .00001847, .0933941, .00007882, 1.84969142, -.00813131, -4.55343205, 19140.30268499, -23.94362959, .44441088, 49.55953891, -.29257343],
  Jupiter: [5.202887, -.00011607, .04838624, -.00013253, 1.30439695, -.00183714, 34.39644051, 3034.74612775, 14.72847983, .21252668, 100.47390909, .20469106],
  Saturn: [9.53667594, -.0012506, .05386179, -.00050991, 2.48599187, .00193609, 49.95424423, 1222.49362201, 92.59887831, -.41897216, 113.66242448, -.28867794],
};
function helio(name, d) {
  const T = d / 36525, o = ORBITS[name], v = i => o[i * 2] + o[i * 2 + 1] * T, a = v(0), e = v(1), I = v(2), w = v(4), N = v(5), M = mod(v(3) - w + 180, 360) - 180; let E = M + e / rad * sin(M);
  for (let i = 0; i < 6; i++) E += (M - (E - e / rad * sin(E))) / (1 - e * cos(E));
  const x = a * (cos(E) - e), y = a * Math.sqrt(1 - e * e) * sin(E), p = w - N;
  return [(cos(p) * cos(N) - sin(p) * sin(N) * cos(I)) * x + (-sin(p) * cos(N) - cos(p) * sin(N) * cos(I)) * y, (cos(p) * sin(N) + sin(p) * cos(N) * cos(I)) * x + (-sin(p) * sin(N) + cos(p) * cos(N) * cos(I)) * y, sin(p) * sin(I) * x + cos(p) * sin(I) * y];
}
function moon(d) { // the largest terms of Meeus's series
  const T = d / 36525, D = 297.8501921 + 445267.1114034 * T, M = 357.5291092 + 35999.0502909 * T, m = 134.9633964 + 477198.8675055 * T, F = 93.272095 + 483202.0175233 * T;
  const l = 218.3164477 + 481267.88123421 * T - 1.396971 * T + 6.288774 * sin(m) + 1.274027 * sin(2 * D - m) + .658314 * sin(2 * D) + .213618 * sin(2 * m) - .185116 * sin(M) - .114332 * sin(2 * F) + .058793 * sin(2 * D - 2 * m) + .057066 * sin(2 * D - M - m) + .053322 * sin(2 * D + m) + .045758 * sin(2 * D - M) - .040923 * sin(M - m) - .03472 * sin(D) - .030383 * sin(M + m) + .015327 * sin(2 * D - 2 * F);
  const b = 5.128122 * sin(F) + .280602 * sin(m + F) + .277693 * sin(m - F) + .173237 * sin(2 * D - F) + .055413 * sin(2 * D - m + F) + .046271 * sin(2 * D - m - F) + .032573 * sin(2 * D + F) + .017198 * sin(2 * m + F);
  return [mod(l, 360), b];
}
function bodies(d, lst, lat) { // with a place on Earth, the Moon is shifted by the 60 Earth radii it is really away
  const e = helio('Earth', d), out = [], at = (n, x, y, z) => { const l = mod(Math.atan2(y, x) / rad, 360), b = Math.atan2(z, Math.hypot(x, y)) / rad, [ra, de] = equ(l, b); out.push({ n, l, ra, de }); };
  at('Sun', -e[0], -e[1], -e[2]); const [l, b] = moon(d), [r0, d0] = equ(l, b); let ra = r0, de = d0; if (lst !== undefined) { const x = 60.3 * cos(d0) * cos(r0) - cos(lat) * cos(lst), y = 60.3 * cos(d0) * sin(r0) - cos(lat) * sin(lst), z = 60.3 * sin(d0) - sin(lat); ra = mod(Math.atan2(y, x) / rad, 360); de = Math.atan2(z, Math.hypot(x, y)) / rad; } out.push({ n: 'Moon', l, ra, de, lit: (1 - cos(l - out[0].l) * cos(b)) / 2, wax: mod(l - out[0].l, 360) < 180 });
  for (const n of ['Mercury', 'Venus', 'Mars', 'Jupiter', 'Saturn']) { const p = helio(n, d); at(n, p[0] - e[0], p[1] - e[1], p[2] - e[2]); }
  return out;
}
const altaz = (ra, de, lst, lat) => { const H = lst - ra, a = Math.asin(sin(lat) * sin(de) + cos(lat) * cos(de) * cos(H)) / rad; return [a, mod(Math.atan2(-cos(de) * sin(H), sin(de) * cos(lat) - cos(de) * cos(H) * sin(lat)) / rad, 360)]; };
const HOUSE = [[29, 'Pisces'], [53, 'Aries'], [90, 'Taurus'], [118, 'Gemini'], [138, 'Cancer'], [174, 'Leo'], [218, 'Virgo'], [241, 'Libra'], [248, 'Scorpius'], [266, 'Ophiuchus'], [300, 'Sagittarius'], [328, 'Capricornus'], [352, 'Aquarius'], [361, 'Pisces']], house = l => HOUSE.find(h => l < h[0])[1];

/* ---------- the stars: 911 of them, everything to magnitude 4.35 and north of -68, plus the fainter ones the figures need.
   Six characters each in base 90: right ascension and declination in twentieths of a degree, then magnitude, then colour. See data-credits.txt ---------- */
const DIGITS = "!\"#%&()*+,-./0123456789:;<=>?@ABCDEFGHIJKLMNOPQRSTUVWXYZ[]^_abcdefghijklmnopqrstuvwxyz{|}~", PACKED = "9Q3=\"-8A+=,0RS;;2FSs)N2;c(?[2-4XA73=4N534,<R8266(J*<7*6g8^7KQt)X8(g18|:1LN(}:(2A:a;LOg4R<(Y|1.=R<r=8>AqS0I>0M_)g?(i|A)?/Ss)N@?Dm9_@+::0VA)<:>+B.Lg*?BM^S.iB(5)8HB)5.=CC*5b6gC)nl,VC,5y6VC)>5,ND*N!CJD-.CB*D7bB/CD,GtDfDB:m1/D:P}A{E+>x)kEE^h-KE56}@~E/9,:^E-@1*qE.i+*FE++JJpF:8:3\"F(BS5*FJ*)<6FDEK;HFD#I3!FAd)11G*R%.xGA!M=MG,%t>wGM6@4rG*TOGNGJpd,WGM^Z9lG0-L@,G-)t@HGHJF:8G/%1DOH,M?,.H-=s.-H(Az)oH1Vx<yH.AK-BHNOaC6H.hv?zH:#:CVHD_nBKHK5K6yI*!QD0I5PT+.I*XC1}I+[./EIDT!,MI*S^-]I*GjCSI.T2=\"J@mL95JK_#.@J*\"L-YJCJ_ByJ.]93QJ.qt=9JN;a0OK+l%DwK2B8*kK*j8>TKAqy:EK--.7wKNZG4_K.QI,OL)HL;UL0X]2YL,5O3&L1KM+gL*Kt3,L+dN0CL.Uz4wL,WL8JLD)D;[L05s/JM+6~?;M+Lw1mM?&jDFM0QD;+M9Tx-HM)3P>DMKFy,#M?^E.eM);=.iMMb20DMIfv9CMKY/63MMYaDaM?Ff(cM)M?6bM45]5cN)ON.qN.TO3JN0_*8\"ND4,5sN0Z\";kN@]N:5NDKq)zN)^CB[N@V{-rN)582FN=Z[>#N:Z@0gN)bU1CNB!g:EN)>+1YN6X)(vN30\">+N2^**_NK^J+wN*/]<CO+NL9JO@mZ3HO1)Y)@O3fpA%O-8<<!OMoD)ZOI,v.&O0dt2AO5;q8qO+N-?QO+X;15O)06?uO)YQ1?O3li5jO>-;BuO;C[(TO2pf=eO>9k+iOEL_3AO-n_6yP@074!PM5i;dP*CT<<P=a@09PAOF1rP?_?.*P7d]:*P-*5>kP0H5@uPDV1F|P.[6.TP)n!.dP+/FA[P+8/0@P*:P1dP+KV1}PH3k@gP8SK?QP1f&=6QChp3eQ=9K<XQIEW@7QMe%F%QAa}.pQM@h8@QAG+3GQFI_)!Q,ii,OQA6P/(QD@{AbQ1[X*UQL]P<RQ/T{-^Q)B2>^QLBg*@RL]P?3RJ9,-GR+BoBOR7]1EYR+cS1!R+4%@2R*T%(UR23,8TR73|2%RJ[S9+RD_J.jREkf=fRAsrH:RBV4-|R(YC5{R@b46CR@lXFbR)9b)8R2h>6oR,;{-ESKR#1)SCU71ESNd<>;S,#4=rSF]u1KS)qD3OS.4F3GS+VFD,SD27*jS+F-)=S+7o<!SM^**MS*%a,[S?-=?]SLKrCbS/]B-FS6_z4pSAdf0rSD1/).S?HL:JS-=)1NSE)CE0T*5#6MT(9Q9sT6?BDOT>eh7cT3V:-)T)@;8IT;P:6sT/5[96T*E<)DTLN+7iTLnyCyTL1x:RT1&w-ETL0D9kT+Q+-gT)Ub+IT?j3DhT?p]9HT+)<=WT7XB.MT)_9=1T<j2(=T0AZ)vT)E:<5T3db5wT+E<@SU.#gCqU9%n4gUD=O+7U)Us>GU@,*7fU/Q+-VU*Dh:fU,Ze?^U?(k3LU<:J0lUPHc>CUIU-?}U@bP,lU)q%+YU/9j/kU+;L;uU4q+EeUBgY;AULq-<MU@/G4pU?C=95U7D1*tU,ck>HU-d62?UDnv8EU/1x;;UA>X9&UKIP/xU@Wi68U,^i3WU21@/OV+6<3eV/Rh,jV)b2G2V7h1(=V<\"*5&VE*X+UV+Hh3eVC[9.UV)<m<IV@A5ANV-SJ=hVGV6.zVL;A:bV/ha46V?(KAnVG4^5NV+6/2\"V7JN7FV7L4)WVI&a53VB9y>TV/?v+9V*Be.\"V4W(0hVH^F)QV+,K=(V+.E9\"V?Dx4:VA_6([VD(*:HV@/g<BV,<q.VVO[D-XVIqk@HV+J5(2V0ii:9V61J:NWABiE\"W4WV:IW.aD+sW+oy7!W5VT=MW3W00EW)QwE?W,je*\"WF3389W*@+/[W)f|;.WGr42>WE#(B}W))K+SW>3m@/WDCQ)-WAJ7A[WEm73>W3.+22WM_t=PW@r[7gW?3B7TW)6m3rW4=8-}WAWo8!W0aH9.W0gH8IW>.p4vW?/O<CW+6}C)WAk<@jWM.Q92W+T87IW-_^C]WEq:5?WN)44dWDYU;:W3ko?LW5A8,SXD_@7YX.5S)-X:6R2CXA8Y5JX+dX22XAe~BPX0p)B3X.,NCIXO/Q@MX61Z:vXA5o6IX)?,(>XD?x,]X:[,)tXLis:SX,lN2#XAnf<]X6;j=3XACpD.X3G>)xX@S{:(X.j?4uX--R@|XAG>>YXBHb>\"X9-a0UX8<O1&X*Vy9BX2e=BrX@hIAFXF2?06X@Et)zX3WE<qX-siA@XA)k7ZX-B&?3X.IHFHXMZ(7KX-^rA7X)Ek3:XJQV-^X)/L(YXD/M>3X-1x:TX@@f)RX+F19)X*FH,<X3aI=FX-aj2@X1g\"FZX?1--YYC6=+_Y088/VY>E1-^Y.LrFQY+M,,6Y.X/:NY7b?;pYDb{52YG%1?UY02L3oYC5G/.YDY4(qYC_l?<YHoS6cY,/T<HY,@7,jY-QX-&Y)T(5hY5X10QY)g977Y:!R,pYA)?;=Y,Cy<kYEUa,2Y,r9,zYA,m5#YC:\"1[YPAm7QY,L-6rY.gM>mYAC66hYGHp*uY*P(.9YE0Q8AY.?+6/Y-LU+pY)U=,TY*V}3eYAYJA=Y*[b=tY-eS3%Y2kt82Y8\"L-=Y1(),,Y@,bBfY<2C6:Y)H0)vYFXe2HY,a%7_Y.%m*fY+<[4tYA<j0VY0@0;%YCjq@0Y.)rG+Z-9%2fZB0nAYZ-6{-OZDA%@=Z6A[)1Z)eX-.Z+e_-}Z+hRAYZJrz2SZC1a/KZJ6R?dZD;;&vZ<?v/1Z@K^+DZ*Wp/RZ,o{-AZApx<8ZB0<>{Z-luA/Z?)a2?ZL7o5ZZGOgC7Z0r]*(Z5A/(9Z0I!9BZ5Y!2bZ/(iB;Z+2s6<Z*:V;VZ?;11(Z*T!.YZ*XJD\"Z8YJ+rZCi>=hZ5@N0qZFKM1PZ4d?:BZCdI5fZC*]>RZ-3rDJZ?@:=FZAN%*=Z)a>7UZ>iQ9QZ+t|8RZ50~5NZ4J68LZKS)BRZ7p>6}Z+-PB#[9@/-R[>Hq8B[,Q*:Q[KRn.W[,Sj,\"[*q+3}[L3M:![D<A<}[LI&3)[1K}&v[ML#(k[*T+/4[H[^+4[JRU5a[7UO,y[*U})y[/o{C}[=#]<F[C+r7*[)-/1i[0:\"4@[IBw)p[-G_2y[Cd*@j[IkA32[-l7;G[C5f9)[@We;%[M(E@5[8,.Az[7=),d[*bY,,[Adu.:[D+x.0[A:T3R[+?i-K[/Cr3d[?J:)G[?W&(;[Ddr.W[.qe+<[@11Ai[@7/90[0K=8z[@gG-d[BjT1#[No~-<[L5!5;[@8Z;O[+W~3<[Aj71F[6su8:[7.e9t[C/W<@[,?i8;[-KE(^[4Vp=|[*X5<}[FmN<d[6o7?F[J:~6u]-]}?:]-sw@r],78<2]>;{>)]3XW4N]6^/1[]3\"pD~]0/h.{]@o;5;]ARE4f]GRWA9]/ZC/2]Lo2Cb]3pX0~]+Q*/B]KcS;V]75E8@]*=O1w];Et?1]?Z8@J]-px9d]7qK/j]@.ZD@]51h;{]0ZuI8]?i?E!]1lM(N]7,N?Q]4/Y1p]6=>,?]*Xd.o])Yp2v]1b1Fr]+c[5z]Ccv)3]*d%?5]Mj5=o]Bk|?i]/rM5_]L\"-(X]9<h=I]CN~=5]8Ps/_]5Qi7B]/Xo@~],dc.j]7mID)]ZmYA{]+%oJ2]E+2,G]*,.3x]+Lt@4]9Z*/=]*^|4/]/rT4}]C0dB4^-2?9:^12D@2^D435(^)>y@Y^LM|.)^1S5Go^JmRDW^6%sAP^-(r9%^@.--J^;.t24^+17+U^33AEh^-@w9]^0^d.H^Ca+;m^5nTED^5%P8i^@,299^3158}^,2L9k^/2b<,^+Nf+w^)V%,C^+e[-&^4j::W^Bs78I^B1m<)^2C(I*^KEq0,^J^40D^5hHCV^/l83:^?nu>E^6r&-A^5/&7+^94i4)^(FR*^^BJZ/M^+WKH=^.Z)3?^?nc3x^,p+/n^-sl@Z^+%:0N^*+88t^,/Q<J^+/d.^^,1h:~^.7!A6^O@)7i^)GI<P^-If6o^AJI(o^*Lk3G^5Rm*M^/h^47^@?x)f^+VC??^3Xh2D^>im6i^@/#Ae^,2W2]^M5L;/^V7r=U^A@93~^?Bj<,^LK2(y^3Nu:v^6Q6/a^*TS-?^*]o40^.;v8~^JM{,.^HS.,w^6]R1+^>aN(r^2b,?\"^D#&>O^+#0=Q^>%{C:^061(F^18j1m^(Av*6^MC&,%^0Qj,s^9W--T^I^07x^KcO?C^1cZ;&^0mN:r^Do}AY^O-^;F_B308}_-8z+7_-:3C}_>@C8>_,LP=<_DU~0>_C^LJ9_-b=)A_Je9?N_FmP/__,:.36_,4G4._+>06A_@\"i)\"_,g_/1_*sP.Y_+Nu5j_-/iEV_Rl,+._18@8#_16c;Q_9fU;!_=fZ:u_B%3<5_@n7*k_3=!18_,ra4{_*:{=f_Fre/j_CTL0l_Ho^BZ_A7I:<_*3QBz_-j*:B_3/V4?_M2X-d_48+D-_.#d8c_K19)o_Cey<N_K,F/maA?o7haE7a:1a)(]87aHH?1xa.Yq,Ja,q:/ca,km97a8,32ta7nb.6aH8p8]a-3X7EaHV>)oa09_7SaCYb2TaAqt7qa+Dk6xa,Dh>pa1t!7Ga1!!(Ia,P{:ta7pX@qaGo,?oaI6J*RaCnm/aa.hT=3aFB[/\"aIj-+Ma3%}=caCW?;Da.or(Va,p#@Wa+eT3La/a[,laA#j@/a*RHBQa2Bv?+a?3w/-bE:AH-bHoPABb+odB!b/CvC\"b.0;)CbMdm.!bB/(.(bAYi1lb2g><Cb,/mFrb.HD)Yb8Wi<lb=cM?mb1fE1Mb,tF0hb-GO.hbAWx@Jb8;oAyb--[?mbC)?7eb@H%)/bAbs-YbAd.7yb077;Nb23E9:b/6b(}cAXQ,(c?3x:Ic,<>0dc+@);jc-W6/Cc@9<95c(%|;bcAgg=2c17B3bc.k)/pc?&,<McBb[3jc/)w0Oc*,y?nc.Id4oc,kW9:c2gJ11c<cB4~c4J12xc@3}*8c8l!/rc.Ek>Qc2jX5!c4Xc,|c2dQ-^c,&H=(c.8&FGd.e8;id,i;3&d5a253d5o5-nd=og7?d*l1-yd.I%4XdL45:Md3s~3&d=d;.id5(\"8DdH^LC:e3e51Fe8d\"1zeIe?2leAjK/OeAs27<f.t97kfaY?Gpf5t7A?fCXH=]f,,y(jf0m_0/f.eg1Uf22a.hf5rm85gE2&-\"g)IJ)lgBCx55g.H|2og6F\"6rg*H0)8g1jC-7g4-5)fg4j::Wh7Jk34h-E|6Fh,+x*th5&,8ch3+h+@i3,%+ej8ci-Bl+N-?Ql4,}@.oJ";
const dg = i => DIGITS.indexOf(PACKED[i]), STARS = Array.from({ length: PACKED.length / 6 }, (_, i) => { i *= 6; return [(dg(i) * 90 + dg(i + 1)) / 20, (dg(i + 2) * 90 + dg(i + 3)) / 20 - 90, dg(i + 4) / 10 - 1.5, dg(i + 5) / 20 - .5]; });
const FIGS = "And 1n 1h 62 1g,l3 f3 k2 62 k1 j2 93,j2 gc b7,1h bx mi i2 8k,gc om|Ant ma io n1|Aqr av ny 49 4f c2 9a ek a5 l6 9i,49 j0,4f gj,9a o7,dg l6 ob|Aql 36 b 9x 5x c8 6o 4m b 6o 79|Ara 6a 8u an 5a ey 3u 3t|Ari 8v 1b 2u ca|Aur 14 5 5k 31 r 2w 14 a0 5 4w 9l|Boo m4 2z 2 8g 4x 7m 7e 27 2 au,4x gl mj ej gl|Cae ot lf or ml|Cam lc eb i7 mv kx gx,i7 o2 mm|Cnc i8 d5 nf ec,d5 81|CVn p9 hq|CMa 19 0 4u 10 7k m 4t,2e 10,0 kq fk f6 kq|CMi 7 44|Cap jf 4z o4 g0 fv ap 3x 9o ir fa jf|Car 39 n6 oy mw cz at 68|Cas 6k 2y 1p 1x 20|Cen ck 2p co 1q 21 2l 7g 6z 1f 25 5c,6z 3c,k 21 a,co dl ou|Cep h0 71 2f hl gn 6v f2 7r 5r 5v 2f,5v 7r|Cir f1 5l lw|Col bq 58 2v bz,58 da|Com jr hg kk|CrA oc hk fp fi mr o0 p8 n7|CrB g6 9b 1t b6 mx g7 on|Crv e7 4v 2q 4e 2x 4v|Crt nq o9 8c f8 lo ow eu nu p2,8c eu|Cru i 3i,c o|Cyg 5q 2h 1w 3z af b2,j 1w ci 4y|Del ef 95 ao p1 ld 95|Dor i6 67 ab k4 nb ab nv 67|Dra a4 1y 3j oe a4 52 h7 5i 38 e3 66 9d bs ba,h7 88,52 bn|Equ cu lr nr|Eri 3f dz cy eh 4g le 7u 9y ce hp ls f5 9p i5 h3 b4 dh 85 gi ms i4 42 fj ho 8b 9k 8|For az lk no|Gem 69 40 50 l7 n g et 7q e0 15 6m,7q 8i|Gru fq 7o 1k fw t 1k,dn o6 lt 4r|Her a7 3g 3m 7i gu cr hj n2,3m cs,7i 5f,c1 gb 5f cs 5b 75 9q bl,3h 3g|Hor bo p7 p6 p4 p0 oo|Hya 6q kj j9 ll g4 6q 54 cg cj 1a fm 8x bd 55 82 ix 4k 5z l9|Ind 57 mb 9e l4 ky 57|Lac la ag ke mn mf m5 ke mo la,mf m6 g9|Leo l 7h 1c 2m 1o 6i l,1c 78 cb 4i|LMi m1 nx ax gt m1 mk|Lep nk 9t 86 2o 65 5n 3l 8m ac,kr 65 iv|Lib 60 3d 2s cq 8t 9c,3d cq|Lup dm ng 8h 5s 30 24 70 ii 6p 3k 74 h5,5s 3k|Lyn lg ki n3 hy db b9 5d|Lyr kb my 4 kb ha 61 7x kb|Mic oi oz o8 nw nl oi|Mon d3 ks ga ad ds,ga lx kz lu nh|Nor nz lp e4 nc nz|Oph 6f aa 3e 1l 5o bb 37 5t 2k 2c,5o 2k iz h6 ly mt,3e 2c 63 ip|Ori lb l0 n9 lm fs 9 q na,lv 9s 9f 5m kg na es nd oa,6 6l 1z q 6s 9 u 1i,u s 1z|Peg is 4c 2d 1g 3p 2i gv 72 7z 28,2i 2d 7t do aq g8|Per bg 3s dp 47 ai 4s jk x 4a ah cx el aw 1m n4 6c np pa 1m,hu fr d9 4s,el ff dy|Phe 2a 6b 6x cw d2 6b c9 2a|Pic 5w m7 bp|Psc nm mc o1 nm ni 8z i3 b8 n5 ln od p5 ic lh eg g1 il os 9r oj m2 ok g1,9r lz|PsA go h gw lq j1 m8 kp op m8 go|Pup 5g 34 ne b0 6j gs 3q 1r v,6j l5 d4 ne|Pyx 1r dk 9g e6|Ret 6h li mq bf 6h|Sge l1 9h 7s,l2 9h|Sgr 53 y 35 3o bm,dd de 2r 5j 3o,fu ku ns mz oq of 1e 5j 35 4j y 2r 6g 1e ae 43 oh ct mg,ae 7y og 1e|Sco 46 22 2n,22 48 f 3n 23 4q 92 6e 13 4l 29 p|Scl j3 n0 l8 kv|Sct bw h8 nt nn bw|Ser 2c 84 6f o5 5u n8|Sex m0 ov p3 ox|Tau 4h d 6w 96 aj 80 r,96 6y a2 cm,a2 8w iu|Tel mh 7n fh|Tri 73 4n ea 73|Tuc 41 du kt he m3 me 41|UMa 6d z 26 2b 6d w 1v 11,2b 9n 7l ay,9n 4o 51,4o 7a,z 97 6n as 26,26 mp 5h 59,8f 5h|UMi iy ol 4p 1j iy gz km 18|Vel 16 2g 7w 32 br 8s 1u v|Vir ei 8n ch 3a kw e ez c6,3w 6u 3a,kw 6r hi a3|Vul o3 lj mu nj m9".split('|').map(f => { const i = f.indexOf(' '); return [f.slice(0, i), f.slice(i + 1).split(',').map(l => l.split(' ').map(n => parseInt(n, 36)))]; });
const NAMES = {"0": "Sirius", "1": "Canopus", "2": "Arcturus", "3": "Rigil Kentaurus", "4": "Vega", "5": "Capella", "6": "Rigel", "7": "Procyon", "8": "Achernar", "9": "Betelgeuse", "10": "Hadar", "11": "Altair", "12": "Acrux", "13": "Aldebaran", "14": "Spica", "15": "Antares", "16": "Pollux", "17": "Fomalhaut", "18": "Mimosa", "19": "Deneb", "20": "Toliman", "21": "Regulus", "22": "Adhara", "23": "Castor", "24": "Gacrux", "25": "Shaula", "26": "Bellatrix", "27": "Elnath", "28": "Alnilam", "29": "Alnair", "30": "Alnitak", "31": "Regor", "32": "Alioth", "33": "Mirfak", "34": "Kaus Australis", "35": "Dubhe", "36": "Wezen", "37": "Alkaid", "38": "Avior", "39": "Sargas", "40": "Menkalinan", "41": "Alhena", "42": "Alsephina", "43": "Peacock", "44": "Polaris", "45": "Mirzam", "46": "Alphard", "47": "Hamal", "48": "Algieba", "49": "Diphda", "50": "Nunki", "51": "Menkent", "52": "Alpheratz", "53": "Mirach", "54": "Saiph", "55": "Kochab", "56": "Tiaki", "57": "Rasalhague", "58": "Algol", "59": "Almach", "60": "Denebola"};
const CONS = [["And", "Andromeda", 0.8, 43], ["Aqr", "Aquarius", 337.5, -5], ["Aql", "Aquila", 291, 8], ["Ari", "Aries", 42, 22], ["Aur", "Auriga", 82.5, 37], ["Boo", "Boötes", 223.5, 35], ["Cam", "Camelopardalis", 84, 72], ["Cnc", "Cancer", 128.2, 27], ["CVn", "Canes Venatici", 192, 43], ["CMa", "Canis Major", 97.5, -26], ["CMi", "Canis Minor", 109.5, 5], ["Cap", "Capricornus", 315, -22], ["Car", "Carina", 144, -66], ["Cas", "Cassiopeia", 354, 55.5], ["Cen", "Centaurus", 199.5, -40], ["Cep", "Cepheus", 337.5, 71], ["CrB", "Corona Borealis", 238.5, 32], ["Cru", "Crux", 193.5, -62], ["Cyg", "Cygnus", 307.5, 50], ["Dra", "Draco", 268.5, 64], ["Eri", "Eridanus", 52.5, -18], ["Gem", "Gemini", 107.2, 23.5], ["Her", "Hercules", 253.5, 35], ["Hya", "Hydra", 150, -22], ["Leo", "Leo", 159, 15], ["Lib", "Libra", 231, -26], ["Lyr", "Lyra", 279, 30], ["Mon", "Monoceros", 114.8, -6], ["Oph", "Ophiuchus", 258, 3], ["Ori", "Orion", 84, 13], ["Peg", "Pegasus", 334.5, 16], ["Per", "Perseus", 66, 45], ["Phe", "Phoenix", 16.5, -43], ["Psc", "Pisces", 19.5, 15], ["PsA", "Piscis Austrinus", 333, -29], ["Pup", "Puppis", 111, -46], ["Sgr", "Sagittarius", 292.5, -34], ["Sco", "Scorpius", 249, -38], ["Tau", "Taurus", 54, 15], ["UMa", "Ursa Major", 165, 48], ["UMi", "Ursa Minor", 226.5, 68], ["Vel", "Vela", 143.2, -46], ["Vir", "Virgo", 199.5, -4]];

/* ---------- lettering: single-line skeletons. Baseline 0, capitals 14 up. A cx cy rx ry from to is an arc in degrees. ---------- */
const SK = {
  A: [12, 'M0 0L6 -14L12 0M2.2 -4.8L9.8 -4.8'], B: [8.9, 'M0 0L0 -14L4.8 -14A4.8 -10.6 3.4 3.4 -90 90L0 -7.2M4.8 -7.2A4.8 -3.6 4.1 3.6 -90 90L0 0'], C: [12, 'A7 -7 7 7 -44 -316'],
  D: [11, 'M0 0L0 -14L4 -14A4 -7 7 7 -90 90L0 0'], E: [7.8, 'M7.8 -14L0 -14L0 0L7.8 0M0 -7.3L6.8 -7.3'], F: [7.4, 'M7.4 -14L0 -14L0 0M0 -7L6.4 -7'], G: [13.8, 'A7 -7 7 7 -44 -360L8.4 -7'],
  H: [10, 'M0 -14L0 0M10 -14L10 0M0 -7.2L10 -7.2'], I: [0, 'M0 -14L0 0'], J: [6, 'M6 -14L6 -3.8A2.5 -3.8 3.5 3.8 0 160'], K: [9.2, 'M0 -14L0 0M8.8 -14L0 -5.2M3.2 -8.2L9.2 0'], L: [7.2, 'M0 -14L0 0L7.2 0'],
  M: [14, 'M0 0L1.8 -14L7 -2.4L12.2 -14L14 0'], N: [10.4, 'M0 0L0 -14L10.4 0L10.4 -14'], O: [14, 'A7 -7 7 7 -90 -450'], P: [8.6, 'M0 0L0 -14L4.5 -14A4.5 -10 4.1 4 -90 90L0 -6'], Q: [14, 'A7 -7 7 7 -90 -450M8.8 -4.4L14 .6'],
  R: [9, 'M0 0L0 -14L4.5 -14A4.5 -10 4.1 4 -90 90L0 -6M4 -6L9 0'], S: [8.5, 'A4.4 -10.5 3.7 3.5 -30 -270A4.4 -3.5 4.1 3.5 -90 148'], T: [10, 'M0 -14L10 -14M5 -14L5 0'], U: [10, 'M0 -14L0 -5A5 -5 5 5 180 0L10 -14'],
  V: [11, 'M0 -14L5.5 0L11 -14'], W: [17, 'M0 -14L4.3 0L8.5 -13L12.7 0L17 -14'], X: [10, 'M0 -14L10 0M10 -14L0 0'], Y: [10, 'M0 -14L5 -6.6L10 -14M5 -6.6L5 0'], Z: [9.4, 'M.4 -14L9.2 -14L0 0L9.4 0'],
  a: [9.6, 'A4.8 -4.8 4.8 4.8 0 -360M9.6 -9.6L9.6 0'], b: [9.6, 'M0 -15L0 0M0 -4.8A4.8 -4.8 4.8 4.8 180 540'], c: [8.2, 'A4.8 -4.8 4.8 4.8 -44 -316'], d: [9.6, 'A4.8 -4.8 4.8 4.8 0 -360M9.6 -15L9.6 0'], e: [9.6, 'M0 -4.8L9.6 -4.8A4.8 -4.8 4.8 4.8 0 -312'],
  f: [5.4, 'M6 -14.7Q2.6 -15.4 2.6 -11.4L2.6 0M0 -9.4L5.4 -9.4'], g: [9.6, 'A4.8 -4.8 4.8 4.8 0 -360M9.6 -9.6L9.6 .4A4.9 .4 4.7 4.6 0 150'], h: [8.2, 'M0 -15L0 0M0 -5.4A4.1 -5.4 4.1 4.2 180 360L8.2 0'], i: [0, 'M0 -9.6L0 0M0 -13.6L0 -13.5'], j: [2, 'M2 -9.6L2 1.6Q2 5 -1.4 4.8M2 -13.6L2 -13.5'],
  k: [7.6, 'M0 -15L0 0M7 -9.6L0 -3.6M2.6 -5.9L7.6 0'], l: [0, 'M0 -15L0 0'], m: [14, 'M0 -9.6L0 0M0 -6A3.5 -6 3.5 3.6 180 360L7 0M7 -6A10.5 -6 3.5 3.6 180 360L14 0'], n: [8.2, 'M0 -9.6L0 0M0 -5.4A4.1 -5.4 4.1 4.2 180 360L8.2 0'], o: [9.6, 'A4.8 -4.8 4.8 4.8 -90 -450'],
  p: [9.6, 'M0 -9.6L0 5M0 -4.8A4.8 -4.8 4.8 4.8 180 540'], q: [9.6, 'A4.8 -4.8 4.8 4.8 0 -360M9.6 -9.6L9.6 5'], r: [4.8, 'M0 -9.6L0 0M0 -5.2A4.1 -5.2 4.1 4.4 180 292'], s: [6.8, 'A3.5 -7.2 2.9 2.4 -28 -270A3.5 -2.4 3.2 2.4 -90 150'], t: [5.4, 'M2.7 -13.4L2.7 -2.4Q2.7 0 5.4 -.2M0 -9.4L5.4 -9.4'],
  u: [8.2, 'M0 -9.6L0 -4.2A4.1 -4.2 4.1 4.2 180 0L8.2 -9.6M8.2 -4.2L8.2 0'], v: [8.4, 'M0 -9.6L4.2 0L8.4 -9.6'], w: [13, 'M0 -9.6L3.3 0L6.5 -9L9.7 0L13 -9.6'], x: [7.8, 'M0 -9.6L7.8 0M7.8 -9.6L0 0'], y: [8.6, 'M0 -9.6L4.4 -.4M8.6 -9.6L2 5'], z: [7.2, 'M.2 -9.6L7 -9.6L0 0L7.2 0'],
  0: [9, 'A4.5 -7 4.5 7 -90 -450'], 1: [3.4, 'M0 -11.4L3.4 -14L3.4 0'], 2: [8.8, 'A4.3 -9.9 4 4.1 190 395L0 0L8.8 0'], 3: [8.4, 'A4 -10.5 3.6 3.5 205 450A4 -3.7 4.4 3.7 -90 152'], 4: [9.4, 'M7 0L7 -14L0 -4L9.4 -4'], 5: [8.6, 'M7.6 -14L1.6 -14L.9 -8A4 -4.7 4.6 4.7 228 512'],
  6: [9, 'M7 -14L.8 -7A4.5 -4.5 4.5 4.5 212 572'], 7: [8.6, 'M0 -14L8.6 -14L2.6 0'], 8: [8.6, 'A4.3 -10.6 3.5 3.4 -90 -450M4.3 -7.2A4.3 -3.6 4.3 3.6 -90 270'], 9: [9, 'M2 0L8.2 -7A4.5 -9.5 4.5 4.5 32 392'],
  '.': [0, 'M0 -.1L0 0'], ',': [1, 'M1 -.4L0 2.4'], ':': [0, 'M0 -8L0 -7.9M0 -.1L0 0'], ';': [1, 'M1 -8L1 -7.9M1 -.4L0 2.4'], '!': [0, 'M0 -14L0 -4.4M0 -.1L0 0'], '?': [7, 'A3.5 -10.5 3.5 3.5 190 420L3.5 -4.4M3.5 -.1L3.5 0'], "'": [0, 'M0 -14.6L0 -11'], '’': [1, 'M1 -14.6L0 -11.4'], '‘': [1, 'M0 -14.6L1 -11.4'],
  '“': [4, 'M0 -14.6L1 -11.4M3 -14.6L4 -11.4'], '”': [4, 'M1 -14.6L0 -11.4M4 -14.6L3 -11.4'], '"': [3, 'M0 -14.6L0 -11.4M3 -14.6L3 -11.4'], '-': [5, 'M0 -5L5 -5'], '–': [8, 'M0 -5L8 -5'], '—': [11, 'M0 -5L11 -5'], '(': [3.4, 'A9 -6 9 9.6 238 122'], ')': [3.4, 'A-5.6 -6 9 9.6 -58 58'],
  '/': [7, 'M0 2L7 -15'], '+': [8, 'M0 -5L8 -5M4 -9L4 -1'], '#': [9, 'M2.4 0L4.4 -14M6.4 0L8.4 -14M.4 -4.6L8.6 -4.6M1 -9.4L9.2 -9.4'], '&': [11, 'M11 0L2.8 -9.6A4.8 -11 2.7 3 150 385L1.4 -6.4A4.2 -3.7 4.2 3.7 220 60L10.6 -6'], '*': [6, 'M3 -14L3 -8M.4 -12.5L5.6 -9.5M.4 -9.5L5.6 -12.5'],
};
const cut = {};
function glyph(ch, step = 12) { // -> [advance, [[x, y], ...] per stroke]
  const key = ch + step; if (cut[key]) return cut[key]; const g = SK[ch]; if (!g) return null;
  const out = []; let cur = null;
  for (const [, c, n] of g[1].matchAll(/([MLQA])([^MLQA]*)/g)) {
    const v = n.trim().split(/[ ,]+/).map(Number);
    if (c === 'M') out.push(cur = [[v[0], v[1]]]);
    else if (c === 'L') cur.push([v[0], v[1]]);
    else if (c === 'Q') { const [x0, y0] = cur.at(-1), k = Math.max(2, Math.round(72 / step)); for (let i = 1; i <= k; i++) { const t = i / k, s = 1 - t; cur.push([s * s * x0 + 2 * s * t * v[0] + t * t * v[2], s * s * y0 + 2 * s * t * v[1] + t * t * v[3]]); } }
    else { const k = Math.max(2, Math.round(Math.abs(v[5] - v[4]) / step)); for (let i = 0; i <= k; i++) { const a = (v[4] + (v[5] - v[4]) * i / k) * Math.PI / 180, p = [v[0] + Math.cos(a) * v[2], v[1] + Math.sin(a) * v[3]]; if (!i) { if (!cur || Math.hypot(p[0] - cur.at(-1)[0], p[1] - cur.at(-1)[1]) > .6) out.push(cur = [p]); } else cur.push(p); } }
  }
  return cut[key] = [g[0], out];
}
const canSet = t => [...t].every(c => c === ' ' || SK[c]);
/* set text in lines no wider than `max` units; gap is the space between letters */
function setType(text, max, gap, step) {
  const words = [], lines = [];
  for (const w of text.trim().split(/\s+/)) { let x = 0; const g = []; for (const c of w) { const k = glyph(c, step); if (!k) continue; g.push([x, k[1], c]); x += k[0] + gap; } words.push([x - gap, g]); }
  let line = null; for (const [w, g] of words) { if (!line || line.w + 6 + gap + w > max) lines.push(line = { w: 0, g: [] }); const x0 = line.g.length ? line.w + 5 + gap : 0; for (const [x, s, c] of g) line.g.push([x0 + x, s, c]); line.w = x0 + w; }
  return lines;
}


/* ---------- names drawn as constellations: every corner of a letter is a star ---------- */
const NS = 'http://www.w3.org/2000/svg', WASH = ['#e2776a', '#ecb23e', '#7fb37a', '#4fa9ae', '#a883bd', '#e0955a'];
const starPath = (n, R, r, x = 0, y = 0, t = 0) => { let s = ''; for (let i = 0; i < n * 2; i++) { const a = (i * 180 / n - 90 + t) * rad, q = i % 2 ? r : R; s += (i ? 'L' : 'M') + (x + Math.cos(a) * q).toFixed(2) + ' ' + (y + Math.sin(a) * q).toFixed(2); } return s + 'Z'; };
function figure(el) {
  const text = el.textContent.trim(); if (!canSet(text)) return; let q = 7; for (const c of text) q = (q * 31 + c.charCodeAt(0)) % 2147483647; const rnd = () => (q = (q * 16807) % 2147483647) / 2147483647;
  const long = text.length > 12, gap = 4.2, src = el.dataset.lines ? el.dataset.lines.split('|') : null; const size = parseFloat(getComputedStyle(el).fontSize), max = el.clientWidth / (size * .72 / 14);
  const lines = src ? src.flatMap(t => setType(t, 1e9, gap, 45)) : setType(text, max, gap, long ? 40 : 45), W = Math.max(...lines.map(l => l.w)), wide = src ? W : Math.max(W, max), lead = 22.5;
  let wash = '', rule = '', chip = '', star = '', facet = '', greek = ''; let ci = Math.floor(rnd() * 6), n = 0;
  lines.forEach((l, li) => { for (const [x, strokes, ch] of l.g) {
    const y0 = 16 + li * lead, col = WASH[(ci++) % 6], P = p => [x + p[0], y0 + p[1]], seen = [];
    const path = strokes.map(s => s.map((p, i) => (i ? 'L' : 'M') + P(p).map(v => v.toFixed(2)).join(' ')).join('')).join('');
    wash += `<path d="${path}" stroke="${col}" stroke-opacity=".3" stroke-width="5.4"/><path d="${path}" stroke="${col}" stroke-opacity=".34" stroke-width="4.4"/>`; rule += path;
    const cnt = {}; for (const s of strokes) for (const p of s) { const k = Math.round(p[0] * 2) + ',' + Math.round(p[1] * 2); cnt[k] = (cnt[k] || 0) + 1; }
    for (const s of strokes) s.forEach((p, i) => { const near = seen.some(v => Math.hypot(v[0] - p[0], v[1] - p[1]) < 1.2); if (near) return; seen.push(p); const end = i === 0 || i === s.length - 1, straight = !end && s.length < 6, big = end || straight; const [px, py] = P(p), m = big ? 1.15 + rnd() * .75 : .42 + rnd() * .34;
      if (big && m > 1.3) { chip += starPath(8, m * 1.45, m * .7, px, py); star += starPath(8, m * 1.2, m * .42, px, py); } else if (big) { chip += starPath(6, m * 1.5, m * .9, px, py); star += starPath(6, m * 1.1, m * .45, px, py); } else { chip += `M${px - m * 1.7} ${py}a${m * 1.7} ${m * 1.7} 0 1 0 ${m * 3.4} 0a${m * 1.7} ${m * 1.7} 0 1 0 ${-m * 3.4} 0Z`; star += `M${px - m} ${py}a${m} ${m} 0 1 0 ${m * 2} 0a${m} ${m} 0 1 0 ${-m * 2} 0Z`; }
      if (!long && big && m > 1.55 && n < 24) greek += `<text x="${(px + 1.6).toFixed(1)}" y="${(py - 1.5).toFixed(1)}">${'αβγδεζηθικλμνξοπρστυφχψω'[n++]}</text>`; });
  } });
  for (let i = 0; i < W * lines.length / 5; i++) { const r = .12 + rnd() * .22, x = rnd() * W, y = rnd() * (lines.length * lead - 2); star += `M${x - r} ${y}a${r} ${r} 0 1 0 ${2 * r} 0a${r} ${r} 0 1 0 ${-2 * r} 0Z`; }
  const h = lines.length * lead + (/[gjpqy,;]/.test(lines.at(-1).g.map(g => g[2]).join('')) ? 0 : -4), box = document.createElement('span'); box.className = 'fig'; box.setAttribute('aria-hidden', 'true');
  box.innerHTML = `<svg xmlns="${NS}" viewBox="-3 -1 ${wide + 6} ${h}"><g class="wash">${wash}</g><path class="rule" d="${rule}" stroke-width=".34"/><path class="chip" d="${chip}"/><path class="star" d="${star}"/>${greek}</svg>`;
  const said = document.createElement('span'); said.className = 'vh'; said.textContent = text; el.replaceChildren(said, box);
}

/* ---------- the wheel ---------- */
const LIM = -68, INK = '#171d24', PAPER = '#d9e3e7', BRASS = '#c79a3b', dist = de => (90 - de) / (90 - LIM); // 0 at the pole, 1 at the edge of the star field
const wp = (ra, de) => { const r = dist(de); return [-r * sin(ra), r * cos(ra)]; };
let wheel; // paths in units of the star field's radius, right ascension 0 pointing down
function build() {
  const p = () => new Path2D(), w = { dots: [p(), p(), p()], stars: p(), facets: p(), red: p(), blue: p(), figs: p(), hours: p(), circles: p(), ecl: p(), eclT: p(), days: p(), days5: p(), months: p(), names: [], cons: [] };
  STARS.forEach(([ra, de, m, bv], i) => { const [x, y] = wp(ra, de), P2 = s => new Path2D(s);
    if (m < 2.6) { const R = (m < .6 ? 15.5 : m < 1.6 ? 11.5 : 7.8 - (m - 1.6) * 1.5) / 400, n = m < .6 ? 8 : m < 1.6 ? 6 : 5; w.stars.addPath(P2(sp(n, R, R * (n === 5 ? .4 : .36), x, y))); if (m < 1.6) { for (let k = 0; k < n; k++) { const a = (k * 360 / n - 90) * rad, b = ((k + .5) * 360 / n - 90) * rad; w.facets.moveTo(x, y); w.facets.lineTo(x + Math.cos(a) * R * .86, y + Math.sin(a) * R * .86); w.facets.lineTo(x + Math.cos(b) * R * .3, y + Math.sin(b) * R * .3); w.facets.closePath(); } } if (m < 1.7) { const t = bv > 1.1 ? w.red : bv < .05 ? w.blue : null; if (t) { t.moveTo(x + R * .92, y); t.arc(x, y, R * .92, 0, 7); } } }
    else { const k = m < 3.3 ? 0 : m < 4 ? 1 : 2, r = [3.1, 2.15, 1.35][k] / 400; w.dots[k].moveTo(x + r, y); w.dots[k].arc(x, y, r, 0, 7); }
    if (NAMES[i]) w.names.push([NAMES[i], x, y, m, ra, de]); });
  for (const [id, segs] of FIGS) for (const s of segs) s.forEach((k, i) => { const [x, y] = wp(...STARS[k]); if (!i) return w.figs.moveTo(x, y); w.figs.lineTo(x, y); });
  for (const c of CONS) w.cons.push([c[1], ...wp(c[2], c[3]), c[2], c[3]]);
  for (let h = 0; h < 24; h++) { const a = wp(h * 15, h % 6 ? 66 : 84), b = wp(h * 15, LIM); w.hours.moveTo(...a); w.hours.lineTo(...b); }
  for (const de of [66.56, 23.44, 0, -23.44]) { const r = dist(de); w.circles.moveTo(r, 0); w.circles.arc(0, 0, r, 0, 7); }
  for (let l = 0; l <= 360; l += 2) { const [ra, de] = equ(l, 0), [x, y] = wp(ra, de); l ? w.ecl.lineTo(x, y) : w.ecl.moveTo(x, y); if (l % 10 === 0) { const a = wp(...equ(l, 1.4)), b = wp(...equ(l, -1.4)); w.eclT.moveTo(...a); w.eclT.lineTo(...b); } }
  // the rim of dates: a day sits where the mean Sun is on that day
  const jan1 = days(Date.UTC(2025, 0, 1, 12)); w.jan1 = jan1; const sunRA = d => mod(280.46 + .98564736 * d, 360); w.sunRA = sunRA; let dd = 0;
  const M = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'], len = [31, 28, 31, 30, 31, 30, 31, 31, 30, 31, 30, 31]; w.monthsAt = [];
  M.forEach((name, mi) => { for (let i = 0; i < len[mi]; i++) { const a = sunRA(jan1 + dd + i), t = i === 0 ? w.months : (i + 1) % 5 === 0 ? w.days5 : w.days, r0 = 1.012, r1 = i === 0 ? 1.085 : (i + 1) % 5 === 0 ? 1.034 : 1.024; t.moveTo(-r0 * sin(a), r0 * cos(a)); t.lineTo(-r1 * sin(a), r1 * cos(a)); } w.monthsAt.push([name, sunRA(jan1 + dd + len[mi] / 2)]); dd += len[mi]; });
  // baked, because it is soft: washes over each figure and the Milky Way in stipple
  const B = 1500, c = document.createElement('canvas'); c.width = c.height = B; const g = c.getContext('2d'), t = document.createElement('canvas'); t.width = t.height = B; const h = t.getContext('2d');
  for (const x of [g, h]) { x.translate(B / 2, B / 2); x.scale(B / 2, B / 2); x.lineCap = x.lineJoin = 'round'; }
  g.beginPath(); g.arc(0, 0, .9985, 0, 7); g.clip();
  WASH.forEach((col, ci) => { h.save(); h.setTransform(1, 0, 0, 1, 0, 0); h.clearRect(0, 0, B, B); h.restore(); const path = new Path2D(); FIGS.forEach(([id, segs], fi) => { if ((fi * 7 + id.charCodeAt(1)) % 6 !== ci) return; for (const s of segs) s.forEach((k, i) => { const q = wp(...STARS[k]); i ? path.lineTo(...q) : path.moveTo(...q); }); });
    h.globalCompositeOperation = 'source-over'; h.strokeStyle = col; h.globalAlpha = 1; h.lineWidth = .082; h.stroke(path); h.globalCompositeOperation = 'destination-out'; for (const [lw, a] of [[.074, .2], [.066, .2], [.05, .16]]) { h.globalAlpha = a; h.lineWidth = lw; h.stroke(path); } g.save(); g.setTransform(1, 0, 0, 1, 0, 0); g.globalAlpha = .62; g.drawImage(t, 0, 0); g.restore(); });
  let q = 99; const rnd = () => (q = (q * 16807) % 2147483647) / 2147483647, gs = () => { let s = 0; for (let i = 0; i < 5; i++) s += rnd(); return (s - 2.5) / 1.1; };
  g.fillStyle = INK; g.globalAlpha = .62; g.beginPath(); // galactic pole at 192.86, +27.13; node at 122.93
  for (let i = 0; i < 9500; i++) { const l = rnd() * 360, core = Math.exp(-Math.pow((mod(l + 180, 360) - 180) / 55, 2)); if (rnd() > .42 + .58 * core) continue; const rift = Math.exp(-Math.pow((l - 28) / 26, 2)); let b = gs() * (4.6 + 4.4 * core); if (Math.abs(b - 1.5) < 2.1 * rift && rnd() < .9) continue;
    const de = Math.asin(sin(b) * sin(27.13) + cos(b) * cos(27.13) * cos(122.93 - l)) / rad, ra = mod(192.86 + Math.atan2(cos(b) * sin(122.93 - l), sin(b) * cos(27.13) - cos(b) * sin(27.13) * cos(122.93 - l)) / rad, 360); if (de < LIM) continue; const [x, y] = wp(ra, de), r = (.55 + rnd() * .5) / 750; g.moveTo(x + r, y); g.arc(x, y, r, 0, 7); }
  g.fill(); w.soft = c; return w;
}
const sp = starPath && ((n, R, r, x, y) => { let s = ''; for (let i = 0; i < n * 2; i++) { const a = (i * 180 / n - 90) * rad, q = i % 2 ? r : R; s += (i ? 'L' : 'M') + (x + Math.cos(a) * q) + ' ' + (y + Math.sin(a) * q); } return s + 'Z'; });

/* thin engraved lettering that follows a circle. a is the angle clockwise from straight down */
function arcText(g, text, r, a, s, dir = 1) {
  const gap = 3.6, w = [...text].reduce((t, c) => t + (c === ' ' ? 5 : glyph(c)[0]) + gap, -gap), low = Math.cos(a) > 0 ? 1 : -1; let x = -w / 2;
  for (const c of text) { const k = c === ' ' ? [5, []] : glyph(c), mid = (x + k[0] / 2) * s, th = a + low * -mid / r; g.save(); g.translate(-r * Math.sin(th), r * Math.cos(th)); g.rotate(th + (low > 0 ? 0 : Math.PI)); g.beginPath(); for (const st of k[1]) st.forEach((p, i) => { const X = (p[0] - k[0] / 2) * s, Y = (p[1] + 7) * s; i ? g.lineTo(X, Y) : g.moveTo(X, Y); }); g.stroke(); g.restore(); x += k[0] + gap; }
}

/* ---------- drawing one moment. S = { d, lmt, lat, x, y, R } ---------- */
function draw(g, S, vw, vh, dpr) {
  const { R, x, y, lat } = S, lst = mod(wheel.sunRA(S.d) + (S.lmt - 12) * 15, 360), px = 1 / R, k = Math.max(.62, Math.min(1.25, R / 400)), rot = -lst * rad, bod = bodies(S.d, lst, lat), rim = 1.2;
  g.setTransform(dpr, 0, 0, dpr, 0, 0); g.clearRect(0, 0, vw, vh); g.translate(x, y); g.lineCap = g.lineJoin = 'round';
  const disc = r => { g.beginPath(); g.arc(0, 0, r, 0, 7); };
  // the fixed brass rim of hours, then the paper wheel
  g.save(); disc(R * rim + 7 * k); g.fillStyle = 'rgba(23,29,36,.16)'; g.translate(5, 7); g.fill(); g.restore();
  const br = g.createLinearGradient(-R, -R, R, R); br.addColorStop(0, '#ecd08a'); br.addColorStop(.32, '#c79a3b'); br.addColorStop(.5, '#e9cd86'); br.addColorStop(.74, '#b98a2f'); br.addColorStop(1, '#e2c273');
  disc(R * rim + 5 * k); g.fillStyle = br; g.fill(); g.strokeStyle = INK; g.lineWidth = 1.3 * k; g.stroke(); disc(R * rim); g.lineWidth = .6 * k; g.stroke();
  g.beginPath(); for (let q = 0; q < 96; q++) { const a = q * 3.75, r0 = R * 1.112, r1 = R * (q % 4 === 0 ? 1.15 : q % 2 ? 1.122 : 1.132); g.moveTo(r0 * sin(a), r0 * cos(a)); g.lineTo(r1 * sin(a), r1 * cos(a)); } g.lineWidth = .8 * k; g.stroke();
  g.lineWidth = 1.05 * k; for (let h = 0; h < 24; h++) arcText(g, String(h), R * 1.174, -(h - 12) * 15 * rad, .72 * k);
  disc(R * 1.105); g.fillStyle = '#eef3f4'; g.fill(); g.lineWidth = 1.2 * k; g.stroke(); disc(R * 1.09); g.lineWidth = .5 * k; g.stroke();

  // the hole in the mask: everything above the horizon here
  const hole = new Path2D(), ring = alt => { const q = new Path2D(); for (let A = 0; A <= 360; A += 3) { const de = Math.asin(sin(lat) * sin(alt) + cos(lat) * cos(alt) * cos(A)) / rad, H = Math.atan2(-sin(A) * cos(alt), (sin(alt) - sin(lat) * sin(de)) / cos(lat)), r = Math.min(1, dist(de)) * R; A ? q.lineTo(r * Math.sin(H), r * Math.cos(H)) : q.moveTo(r * Math.sin(H), r * Math.cos(H)); } return q; };
  hole.addPath(ring(0)); hole.closePath(); const sun = bod[0], sa = altaz(sun.ra, sun.de, lst, lat)[0], day = Math.min(1, Math.max(0, (sa + 1) / 6)), dusk = Math.min(1, Math.max(0, (sa + 18) / 17)) * (1 - day);
  disc(R); g.fillStyle = '#e6edef'; g.fill(); g.save(); g.clip(hole); g.fillStyle = '#a4cbe2'; g.globalAlpha = .96; g.fill(); g.globalAlpha = dusk * .7; g.fillStyle = '#e3a8a0'; g.fill(); g.globalAlpha = day; g.fillStyle = '#f7e3a0'; g.fill(); g.globalAlpha = 1;
  g.strokeStyle = '#5d8198'; g.lineWidth = 9 * k; g.globalAlpha = .3; g.stroke(hole); g.lineWidth = 3.4 * k; g.stroke(hole); g.restore();

  // everything that turns
  g.save(); g.rotate(rot); g.scale(R, R); g.drawImage(wheel.soft, -1, -1, 2, 2);
  g.strokeStyle = INK; g.lineWidth = .45 * px * k; g.globalAlpha = .5; g.stroke(wheel.hours); g.stroke(wheel.circles); g.globalAlpha = 1;
  g.strokeStyle = '#8a5a00'; g.lineWidth = 1.5 * px * k; g.stroke(wheel.ecl); g.lineWidth = .9 * px * k; g.stroke(wheel.eclT);
  g.strokeStyle = INK; g.lineWidth = .95 * px * k; g.stroke(wheel.figs);
  g.globalAlpha = .55; g.fillStyle = '#c8402f'; g.fill(wheel.red); g.fillStyle = '#3f7fb5'; g.fill(wheel.blue); g.globalAlpha = 1; g.fillStyle = INK; for (const d of wheel.dots) g.fill(d); g.fill(wheel.stars); g.fillStyle = '#f4f7f8'; g.fill(wheel.facets);
  g.lineWidth = .5 * px * k; g.stroke(wheel.days); g.lineWidth = .9 * px * k; g.stroke(wheel.days5); g.lineWidth = 1.1 * px * k; g.stroke(wheel.months); g.restore();
  g.lineWidth = 1 * k; for (const [n, ra] of wheel.monthsAt) arcText(g, n, R * 1.062, (ra - lst) * rad, .62 * k);

  // under the horizon: still there, veiled
  const veil = new Path2D(); veil.arc(0, 0, R * .9995, 0, 7); veil.addPath(hole); g.fillStyle = PAPER; g.globalAlpha = .66; g.fill(veil, 'evenodd'); g.globalAlpha = 1;
  g.save(); disc(R); g.clip(); g.strokeStyle = INK; g.globalAlpha = .55; g.lineWidth = .7 * k; g.setLineDash([1 * k, 4 * k]); g.stroke(ring(30)); g.stroke(ring(60)); g.setLineDash([]); g.globalAlpha = 1;
  g.lineWidth = 3.6 * k; g.stroke(hole); g.strokeStyle = '#e6edef'; g.lineWidth = 1.6 * k; g.stroke(hole); g.restore(); disc(R); g.strokeStyle = INK; g.lineWidth = 1.4 * k; g.stroke();
  const at = (ra, de) => { const H = lst - ra, r = dist(de) * R; return [r * sin(H), r * cos(H)]; }, up = (ra, de) => altaz(ra, de, lst, lat)[0] > 0;

  // compass on the horizon
  g.textAlign = 'center'; g.textBaseline = 'middle'; const font = (s, st = 'italic') => { g.font = `${st} ${s}px "Hoefler Text", "Iowan Old Style", "Palatino Linotype", Palatino, "Book Antiqua", Georgia, FreeSerif, serif`; };
  const used = [], free = (cx, cy, w, h) => { for (const u of used) if (Math.abs(u[0] - cx) < (u[2] + w) / 2 && Math.abs(u[1] - cy) < (u[3] + h) / 2) return false; used.push([cx, cy, w, h]); return true; };
  const spots = S.spots = [];
  for (const [n, A] of [['N', 0], ['NE', 45], ['E', 90], ['SE', 135], ['S', 180], ['SW', 225], ['W', 270], ['NW', 315]]) { const de = Math.asin(cos(lat) * cos(A)) / rad, H = Math.atan2(-sin(A), -sin(lat) * sin(de) / cos(lat)); if (de < LIM + 3) continue; const r = dist(de) * R, X = r * Math.sin(H), Y = r * Math.cos(H), s = (n.length > 1 ? 9 : 13) * k; disc(0); g.beginPath(); g.arc(X, Y, s * .95, 0, 7); g.fillStyle = INK; g.fill(); g.fillStyle = '#f1f5f6'; font((n.length > 1 ? 10.5 : 15) * k, '600'); g.fillText(n, X, Y + .5 * k); used.push([X, Y, s * 2.3, s * 2.3]); }

  // the wandering ones
  for (const b of bod) if (b.de > LIM) { const [X, Y] = at(b.ra, b.de); b.x = X; b.y = Y; used.push([X, Y, 30 * k, 30 * k]); }
  const lab = (t, X, Y, s, col, st) => { font(s, st); const w = g.measureText(t).width + 4; for (const [ox, oy] of [[0, s * 1.25], [0, -s * 1.2], [w / 2 + s, 0], [-w / 2 - s, 0]]) if (Math.hypot(X + ox, Y + oy) < R - s && free(X + ox, Y + oy, w, s)) { g.fillStyle = col; g.strokeStyle = 'rgba(226,236,240,.85)'; g.lineWidth = 3 * k; g.strokeText(t, X + ox, Y + oy); g.fillText(t, X + ox, Y + oy); return true; } return false; };
  for (const b of bod) if (b.x !== undefined) { orb(g, b, sun, k); }
  for (const b of bod) if (b.x !== undefined) { const u = up(b.ra, b.de); g.globalAlpha = u ? 1 : .6; lab(b.n, b.x, b.y + (b.y > 0 ? 6 : -4) * k, (b.n === 'Sun' || b.n === 'Moon' ? 16 : 14.5) * k, '#5c1420', 'italic 600'); g.globalAlpha = 1; spots.push([b.x, b.y, b.n, b.ra, b.de]); }
  for (const [n, X0, Y0, m, ra, de] of wheel.names) { const [X, Y] = at(ra, de); spots.push([X, Y, n, ra, de]); if (!up(ra, de) || m > 1.75) continue; lab(n, X, Y, 12.5 * k, INK, 'italic'); }
  if (R > 240) for (const [n, X0, Y0, ra, de] of wheel.cons) { if (!up(ra, de)) continue; const [X, Y] = at(ra, de); font(13.5 * k, 'normal'); const t = n, w = g.measureText(t).width; if (Math.hypot(X, Y) < R - w / 2 && free(X, Y, w, 13 * k)) { g.fillStyle = '#26485c'; g.strokeStyle = 'rgba(190,214,226,.7)'; g.lineWidth = 3 * k; g.strokeText(t, X, Y); g.fillText(t, X, Y); } }

  // the brass rule points at the day on the paper rim and the hour on the metal one
  g.save(); g.rotate(-(S.lmt - 12) * 15 * rad); g.beginPath(); g.moveTo(-2.4 * k, 0); g.lineTo(-1.6 * k, R * 1.0); g.lineTo(-5 * k, R * 1.02); g.lineTo(0, R * 1.155); g.lineTo(5 * k, R * 1.02); g.lineTo(1.6 * k, R * 1.0); g.lineTo(2.4 * k, 0); g.closePath(); g.fillStyle = '#e4c677'; g.fill(); g.strokeStyle = INK; g.lineWidth = .8 * k; g.stroke(); g.restore();
  for (const [r, c] of [[11, BRASS], [7, '#f0d999'], [2.2, INK]]) { g.beginPath(); g.arc(0, 0, r * k, 0, 7); g.fillStyle = c; g.fill(); g.lineWidth = .8 * k; g.stroke(); }
  return { lst, bod, sa };
}
function orb(g, b, sun, k) {
  const { x, y, n } = b, ball = (r, c) => { g.beginPath(); g.arc(x, y, r * k, 0, 7); g.fillStyle = c; g.fill(); g.strokeStyle = INK; g.lineWidth = 1.1 * k; g.stroke(); };
  if (n === 'Sun') { g.beginPath(); for (let i = 0; i < 16; i++) { const a = i * 22.5 * rad, w = 6 * rad * (i % 2 ? .8 : 1.5), r0 = 11 * k, r1 = (i % 2 ? 17 : 21) * k; g.moveTo(x + Math.cos(a - w) * r0, y + Math.sin(a - w) * r0); g.lineTo(x + Math.cos(a) * r1, y + Math.sin(a) * r1); g.lineTo(x + Math.cos(a + w) * r0, y + Math.sin(a + w) * r0); } g.fillStyle = '#e9a92c'; g.fill(); g.strokeStyle = INK; g.lineWidth = .7 * k; g.stroke(); ball(10, '#f6c851'); g.beginPath(); g.arc(x - 3.4 * k, y - 1.6 * k, .9 * k, 0, 7); g.moveTo(x + 4.3 * k, y - 1.6 * k); g.arc(x + 3.4 * k, y - 1.6 * k, .9 * k, 0, 7); g.fillStyle = INK; g.fill(); g.beginPath(); g.arc(x, y + .6 * k, 4 * k, .25 * Math.PI, .75 * Math.PI); g.moveTo(x, y - 2 * k); g.lineTo(x - .9 * k, y + 1.4 * k); g.lineTo(x + .6 * k, y + 1.4 * k); g.stroke(); }
  else if (n === 'Moon') { ball(11.5, '#54606b'); const a = Math.atan2((sun.y ?? 0) - y, (sun.x ?? 0) - x); g.save(); g.translate(x, y); g.rotate(a); const r = 11 * k, c = 1 - 2 * b.lit; g.beginPath(); g.arc(0, 0, r, -Math.PI / 2, Math.PI / 2); g.ellipse(0, 0, Math.abs(c) * r, r, 0, Math.PI / 2, -Math.PI / 2, c > 0); g.fillStyle = '#fbf6e2'; g.fill(); g.restore(); }
  else { const c = { Mercury: '#b9bfc4', Venus: '#fffbe8', Mars: '#d8492f', Jupiter: '#e8b98a', Saturn: '#e6cf7d' }[n], r = { Mercury: 4.4, Venus: 6.4, Mars: 5.6, Jupiter: 7.6, Saturn: 6 }[n]; if (n === 'Venus') { g.beginPath(); for (let i = 0; i < 8; i++) { const a = i * 45 * rad; g.moveTo(x + Math.cos(a) * 8.5 * k, y + Math.sin(a) * 8.5 * k); g.lineTo(x + Math.cos(a) * 12 * k, y + Math.sin(a) * 12 * k); } g.strokeStyle = INK; g.lineWidth = 1 * k; g.stroke(); } ball(r, c); g.lineWidth = .9 * k; if (n === 'Jupiter') { g.beginPath(); for (const q of [-2.4, 1.8]) { const h = Math.sqrt(r * r - q * q); g.moveTo(x - h * k, y + q * k); g.lineTo(x + h * k, y + q * k); } g.stroke(); } if (n === 'Saturn') { g.beginPath(); g.ellipse(x, y, 11.5 * k, 3.4 * k, -.35, 0, 7); g.stroke(); } }
}

/* ---------- saying it in words ---------- */
const DIR = ['north', 'north-east', 'east', 'south-east', 'south', 'south-west', 'west', 'north-west'], dir = a => DIR[Math.round(a / 45) % 8], and = a => a.length > 1 ? a.slice(0, -1).join(', ') + ' and ' + a.at(-1) : a[0];
function say(S, now) {
  const lst = mod(wheel.sunRA(S.d) + (S.lmt - 12) * 15, 360), b = bodies(S.d, lst, S.lat), is = now ? 'is' : 'was', were = now ? 'are' : 'were', q = b.map(o => ({ ...o, aa: altaz(o.ra, o.de, lst, S.lat) })), [sun, mo, ...pl] = q;
  const where = o => (o.aa[0] > 65 ? 'almost overhead' : (o.aa[0] < 18 ? 'low' : o.aa[0] > 45 ? 'high' : 'halfway up') + ' in the ' + dir(o.aa[1])), up = pl.filter(o => o.aa[0] > 0).sort((a, b) => b.aa[0] - a.aa[0]), out = [];
  if (sun.aa[0] > 0) out.push(`The Sun ${is} ${Math.round(sun.aa[0])}° up in the ${dir(sun.aa[1])}, in ${house(sun.l)}.`);
  if (up.length) out.push(sun.aa[0] > 0 ? `Behind the daylight: ${and(up.map(o => o.n))}.` : `${and(up.map(o => o.n + ' ' + where(o))).replace(/^(\w+) /, `$1 ${is} `)}.`); else out.push(`None of the planets you can see by eye ${were} up.`);
  const lit = Math.round(mo.lit * 100); out.push(mo.aa[0] > 0 ? `The Moon, ${lit}% lit, ${is} ${where(mo)}, in ${house(mo.l)}.` : `The Moon ${is} down.`); return out.join(' ');
}

/* ---------- moments, scrolling and hands ---------- */
const zone = z => { const [, s, h, m] = z.match(/([+-])(\d+):(\d+)/); return (s === '-' ? -1 : 1) * (+h * 60 + +m); };
function moment(str, lat, lon) { let [date, hm, z] = str.trim().split(/\s+/); const off = zone(z); if (date === 'now') { const n = new Date((still ? Date.UTC(2026, 10, 20, 15, 30) : Date.now()) + off * 6e4); date = n.toISOString().slice(0, 10); } const [Y, M, D] = date.split('-').map(Number), [h, m] = hm.split(':').map(Number), ms = Date.UTC(Y, M - 1, D, h, m) - off * 6e4, d = days(ms); return { d, lat, lon, off, lmt: mod(mod(d + .5, 1) * 24 + lon / 15, 24), clock: h * 60 + m }; }
wheel = build(); for (const el of $$('[data-figure], [data-title]')) figure(el);
document.documentElement.classList.add('live');
const cv = $('canvas.sky'), g = cv.getContext('2d'); let vw, vh, dpr, secs = [], cur = null, turned = 0, vel = 0, pinned = null, raf = 0, dirty = true;
if (front) {
  secs = $$('[data-at]').map(el => ({ el, m: moment(el.dataset.at, +el.dataset.lat, +el.dataset.lon), say: $('[data-say]', el), now: el.dataset.at.startsWith('now') }));
  for (const s of secs) if (s.say) s.say.textContent = (s.now ? 'At nine tonight in Bangalore: ' : '') + say(s.m, s.now);
}
function size() {
  vw = front ? document.documentElement.clientWidth : cv.clientWidth; vh = front ? innerHeight : cv.clientHeight; dpr = Math.min(2, devicePixelRatio || 1); cv.width = Math.round(vw * dpr); cv.height = Math.round(vh * dpr);
  secs.forEach((s, i) => { const r = s.el.getBoundingClientRect(); s.y = r.top + scrollY; s.h = r.height; }); dirty = true; wake();
}
const slim = () => innerWidth <= 960;
function seat(i) { // where the wheel sits for section i; the outer rim is 1.22 star-field radii
  if (slim()) { const Ro = Math.min(vw * .485, i ? vh * .275 : (vh * .5 - 64) / 2); return { x: vw / 2, y: i ? vh * .285 : 58 + Ro, R: Ro / 1.22 }; }
  const gut = Math.min(56, Math.max(18, vw * .04)); if (!i) { const Ro = Math.min(vh * .66, vw * .42); return { x: Math.max(gut + Math.min(560, vw * .38) + 40 + Ro, vw - Ro * .72), y: vh * .52, R: Ro / 1.22 }; }
  const left = gut + 400 + 44, room = vw - left - 24, Ro = Math.min(vh * .485, room * .58); return { x: Math.min(left + Ro + Math.max(0, (room - 2 * Ro) * .5), vw), y: vh * .5, R: Ro / 1.22 };
}
const ease = t => t * t * (3 - 2 * t);
function target() {
  const mid = scrollY + vh * (slim() ? .62 : .5); let i = 0; while (i < secs.length - 1 && mid > secs[i + 1].y) i++;
  const a = secs[i], b = secs[Math.min(i + 1, secs.length - 1)], u = (mid - a.y) / a.h, t = a === b ? 0 : ease(Math.min(1, Math.max(0, (u - .68) / .32))), sa = seat(i), sb = seat(Math.min(i + 1, secs.length - 1)), m = {};
  for (const k of ['d', 'lat', 'lon', 'lmt', 'clock']) m[k] = lerp(a.m[k], b.m[k], t); for (const k of ['x', 'y', 'R']) m[k] = lerp(sa[k], sb[k], t); m.i = t > .5 ? Math.min(i + 1, secs.length - 1) : i; m.t = t; return m;
}
const box = $('.turn'), hour = $('[data-hour]'), clock = $('[data-clock]'), tip = document.createElement('div'); tip.className = 'tip'; tip.setAttribute('aria-hidden', 'true'); document.body.append(tip); if (box) box.hidden = false;
let info = null, lastSay = '';
function frame(t) {
  raf = 0; const goal = front ? target() : fixed(); if (pinned && front) for (const k of ['d', 'lmt', 'lat', 'lon', 'clock']) goal[k] = pinned[k];
  if (held === null) { if (Math.abs(vel) > .002) turned += vel; vel *= .93; if (Math.abs(vel) <= .002) vel = 0; }
  if (!cur) cur = { ...goal, off: turned }; const e = still ? 1 : .16; let far = 0;
  for (const k of ['d', 'lmt', 'lat', 'x', 'y', 'R', 'clock']) { const dv = goal[k] - cur[k]; far += Math.abs(dv) / (k === 'd' ? 4 : 1); cur[k] = Math.abs(dv) < 1e-4 ? goal[k] : cur[k] + dv * e; }
  const S = { ...cur, d: cur.d + turned / 24, lmt: cur.lmt + turned }; info = { S, ...draw(g, S, vw, vh, dpr) }; cv._s = S;
  const mins = mod(Math.round(cur.clock + turned * 60), 1440), hm = String(Math.floor(mins / 60)).padStart(2, '0') + ':' + String(mins % 60).padStart(2, '0'); if (box) { if (clock.textContent !== hm) clock.textContent = hm; if (document.activeElement !== hour || !hour._on) hour.value = mins; }
  const s = secs[goal.i]; if (s && s.say && (turned || pinned) && held === null && !vel) { const w = say(S, s.now); if (w !== lastSay) { lastSay = w; s.say.textContent = (turned ? `At ${hm}: ` : '') + w; s.moved = true; } }
  if (far > .01 || Math.abs(vel) > .002) wake(); dirty = false;
}
const wake = () => { if (!raf && !document.hidden) raf = requestAnimationFrame(frame); };
function fixed() { const el = $('time[datetime]'), one = document.body.classList.contains('post') && el; const m = one ? moment(el.getAttribute('datetime').replace(/T(\d+:\d+).*?([+-]\d+:\d+)$/, ' $1 $2'), 12.97, 77.59) : moment('now 21:00 +05:30', 12.97, 77.59), s = slim(); const R = s ? Math.min(vw * .385, 150) : Math.min(vw * .42, 330); return { ...m, x: s ? vw * .5 : vw - R * 1.02, y: s ? R * 1.24 + 66 : R * 1.02, R, i: 0 }; }

let held = null; const reset = () => { if (turned || pinned) { turned = 0; vel = 0; pinned = null; lastSay = ''; for (const s of secs) if (s.moved) { s.moved = false; s.say.textContent = (s.now ? 'At nine tonight in Bangalore: ' : '') + say(s.m, s.now); } } };
if (front) {
  let sy = scrollY; addEventListener('scroll', () => { if (Math.abs(scrollY - sy) > 60 && !held) { sy = scrollY; reset(); } wake(); }, { passive: true });
  const ang = e => Math.atan2(e.clientX - cur.x, e.clientY - cur.y) / rad;
  cv.addEventListener('pointerdown', e => { if (Math.hypot(e.clientX - cur.x, e.clientY - cur.y) > cur.R * 1.26) return; held = ang(e); vel = 0; sy = scrollY; cv.setPointerCapture(e.pointerId); cv.classList.add('held'); });
  cv.addEventListener('pointermove', e => { if (held !== null) { const a = ang(e), dv = (mod(a - held + 180, 360) - 180) / 15; held = a; turned += dv; vel = still ? 0 : dv; tip.classList.remove('on'); return wake(); }
    if (e.pointerType === 'touch' || !cv._s || !cv._s.spots) return; let best = null, bd = 15; for (const s of cv._s.spots) { const d = Math.hypot(e.clientX - cv._s.x - s[0], e.clientY - cv._s.y - s[1]); if (d < bd) { bd = d; best = s; } }
    if (best) { const [alt, az] = altaz(best[3], best[4], info.lst, cv._s.lat); tip.textContent = `${best[2]}, ${alt > 0 ? Math.round(alt) + '° up in the ' + dir(az) : 'below the horizon'}`; tip.style.transform = `translate(${Math.min(e.clientX + 14, vw - 250)}px, ${e.clientY - 38}px)`; } tip.classList.toggle('on', !!best); });
  const drop = () => { held = null; cv.classList.remove('held'); lastSay = ''; wake(); }; cv.addEventListener('pointerup', drop); cv.addEventListener('pointercancel', drop); cv.addEventListener('pointerleave', () => tip.classList.remove('on'));
  hour.addEventListener('input', () => { hour._on = true; const now = mod(cur.clock + turned * 60, 1440); turned += (+hour.value - now) / 60; lastSay = ''; sy = scrollY; wake(); }); hour.addEventListener('blur', () => { hour._on = false; });
  for (const li of $$('[data-turn]')) { const go = () => { pinned = moment(li.dataset.turn, 12.97, 77.59); pinned.lmt = cur.lmt + mod(pinned.lmt - cur.lmt + 12, 24) - 12; turned = 0; lastSay = ''; sy = scrollY; wake(); }; li.addEventListener('pointerenter', go); li.addEventListener('focusin', go); }
}
document.addEventListener('visibilitychange', wake); let rz; new ResizeObserver(() => { clearTimeout(rz); rz = setTimeout(size, 80); }).observe(document.body); addEventListener('resize', size); size();
window.__sky = { bodies, days, altaz, gmst, moment, say, wheel, state: () => ({ ...cv._s, spots: undefined, turned, lst: info && info.lst, sa: info && info.sa }), spots: () => cv._s.spots.map(s => [s[2], cv._s.x + s[0], cv._s.y + s[1]]), STARS };
