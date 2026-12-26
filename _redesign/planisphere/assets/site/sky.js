/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt. Not the star figures: see data-credits.txt. */
// The real sky: 5,044 stars, 87 constellations, the shape of the Milky Way, and where the Sun, Moon and planets are at any moment.
// Facts from the Hipparcos and Tycho catalogues; orbits from JPL's low-precision elements; the Moon from Meeus. See data-credits.txt.
export const rad = Math.PI / 180,
  mod = (a, b) => ((a % b) + b) % b;
const sin = (d) => Math.sin(d * rad),
  cos = (d) => Math.cos(d * rad);
export const unit = (ra, de) => [cos(de) * cos(ra), cos(de) * sin(ra), sin(de)];

/* ---------- where things are. d is days since noon UT on 1 January 2000 ---------- */
export const DAY = 864e5,
  J2000 = Date.UTC(2000, 0, 1, 12),
  days = (ms) => (ms - J2000) / DAY;
export const gmst = (d) => mod(280.46061837 + 360.98564736629 * d - (0.01281 * d) / 365.25, 360); // the last term carries the equinox of date back to 2000, where the stars are
const EPS = 23.4392911;
export const equ = (l, b) => {
  const y = sin(l) * cos(b) * cos(EPS) - sin(b) * sin(EPS),
    x = cos(l) * cos(b),
    z = sin(b) * cos(EPS) + cos(b) * sin(EPS) * sin(l);
  return [mod(Math.atan2(y, x) / rad, 360), Math.asin(z) / rad];
};
// mean orbits and their drift per century, JPL's low-precision set for 1800 to 2050: a, e, i, L, perihelion, node
const ORBITS = {
  Mercury: [
    0.38709927, 0.00000037, 0.20563593, 0.00001906, 7.00497902, -0.00594749, 252.2503235, 149472.67411175,
    77.45779628, 0.16047689, 48.33076593, -0.12534081,
  ],
  Venus: [
    0.72333566, 0.0000039, 0.00677672, -0.00004107, 3.39467605, -0.0007889, 181.9790995, 58517.81538729,
    131.60246718, 0.00268329, 76.67984255, -0.27769418,
  ],
  Earth: [
    1.00000261, 0.00000562, 0.01671123, -0.00004392, -0.00001531, -0.01294668, 100.46457166, 35999.37244981,
    102.93768193, 0.32327364, 0, 0,
  ],
  Mars: [
    1.52371034, 0.00001847, 0.0933941, 0.00007882, 1.84969142, -0.00813131, -4.55343205, 19140.30268499,
    -23.94362959, 0.44441088, 49.55953891, -0.29257343,
  ],
  Jupiter: [
    5.202887, -0.00011607, 0.04838624, -0.00013253, 1.30439695, -0.00183714, 34.39644051, 3034.74612775,
    14.72847983, 0.21252668, 100.47390909, 0.20469106,
  ],
  Saturn: [
    9.53667594, -0.0012506, 0.05386179, -0.00050991, 2.48599187, 0.00193609, 49.95424423, 1222.49362201,
    92.59887831, -0.41897216, 113.66242448, -0.28867794,
  ],
};
function helio(name, d) {
  const T = d / 36525,
    o = ORBITS[name],
    v = (i) => o[i * 2] + o[i * 2 + 1] * T,
    a = v(0),
    e = v(1),
    I = v(2),
    w = v(4),
    N = v(5),
    M = mod(v(3) - w + 180, 360) - 180;
  let E = M + (e / rad) * sin(M);
  for (let i = 0; i < 6; i++) E += (M - (E - (e / rad) * sin(E))) / (1 - e * cos(E));
  const x = a * (cos(E) - e),
    y = a * Math.sqrt(1 - e * e) * sin(E),
    p = w - N;
  return [
    (cos(p) * cos(N) - sin(p) * sin(N) * cos(I)) * x + (-sin(p) * cos(N) - cos(p) * sin(N) * cos(I)) * y,
    (cos(p) * sin(N) + sin(p) * cos(N) * cos(I)) * x + (-sin(p) * sin(N) + cos(p) * cos(N) * cos(I)) * y,
    sin(p) * sin(I) * x + cos(p) * sin(I) * y,
  ];
}
function moon(d) {
  // the largest terms of Meeus's series
  const T = d / 36525,
    D = 297.8501921 + 445267.1114034 * T,
    M = 357.5291092 + 35999.0502909 * T,
    m = 134.9633964 + 477198.8675055 * T,
    F = 93.272095 + 483202.0175233 * T;
  const l =
    218.3164477 +
    481267.88123421 * T -
    1.396971 * T +
    6.288774 * sin(m) +
    1.274027 * sin(2 * D - m) +
    0.658314 * sin(2 * D) +
    0.213618 * sin(2 * m) -
    0.185116 * sin(M) -
    0.114332 * sin(2 * F) +
    0.058793 * sin(2 * D - 2 * m) +
    0.057066 * sin(2 * D - M - m) +
    0.053322 * sin(2 * D + m) +
    0.045758 * sin(2 * D - M) -
    0.040923 * sin(M - m) -
    0.03472 * sin(D) -
    0.030383 * sin(M + m) +
    0.015327 * sin(2 * D - 2 * F);
  const b =
    5.128122 * sin(F) +
    0.280602 * sin(m + F) +
    0.277693 * sin(m - F) +
    0.173237 * sin(2 * D - F) +
    0.055413 * sin(2 * D - m + F) +
    0.046271 * sin(2 * D - m - F) +
    0.032573 * sin(2 * D + F) +
    0.017198 * sin(2 * m + F);
  return [mod(l, 360), b];
}

// direction, magnitude and phase of everything that moves. With a place on Earth, the Moon is shifted by the 60 Earth radii it is really away
export function bodies(d, lst, lat) {
  const e = helio('Earth', d),
    out = [],
    R = Math.hypot(...e),
    at = (n, x, y, z, m) => {
      const l = mod(Math.atan2(y, x) / rad, 360),
        b = Math.atan2(z, Math.hypot(x, y)) / rad,
        [ra, de] = equ(l, b);
      out.push({ n, l, ra, de, m });
    };
  at('Sun', -e[0], -e[1], -e[2], -26.7);
  const [l, b] = moon(d),
    [r0, d0] = equ(l, b);
  let ra = r0,
    de = d0;
  if (lst !== undefined) {
    const x = 60.3 * cos(d0) * cos(r0) - cos(lat) * cos(lst),
      y = 60.3 * cos(d0) * sin(r0) - cos(lat) * sin(lst),
      z = 60.3 * sin(d0) - sin(lat);
    ra = mod(Math.atan2(y, x) / rad, 360);
    de = Math.atan2(z, Math.hypot(x, y)) / rad;
  }
  out.push({
    n: 'Moon',
    l,
    ra,
    de,
    lit: (1 - cos(l - out[0].l) * cos(b)) / 2,
    wax: mod(l - out[0].l, 360) < 180,
  });
  for (const [n, V, k1, k2, k3] of [
    ['Mercury', -0.42, 0.038, -0.000273, 0.000002],
    ['Venus', -4.4, 0.0009, 0.000239, -0.00000065],
    ['Mars', -1.52, 0.016, 0, 0],
    ['Jupiter', -9.4, 0.005, 0, 0],
    ['Saturn', -8.88, 0.044, 0, 0],
  ]) {
    const p = helio(n, d),
      g = [p[0] - e[0], p[1] - e[1], p[2] - e[2]],
      r = Math.hypot(...p),
      D = Math.hypot(...g),
      i = Math.acos(Math.max(-1, Math.min(1, (r * r + D * D - R * R) / (2 * r * D)))) / rad;
    at(n, ...g, V + 5 * Math.log10(r * D) + k1 * i + k2 * i * i + k3 * i * i * i);
  }
  return out;
}
export const altaz = (ra, de, lst, lat) => {
  const H = lst - ra,
    a = Math.asin(sin(lat) * sin(de) + cos(lat) * cos(de) * cos(H)) / rad;
  return [a, mod(Math.atan2(-cos(de) * sin(H), sin(de) * cos(lat) - cos(de) * cos(H) * sin(lat)) / rad, 360)];
};
export const HOUSE = [
    [29, 'Pisces'],
    [53, 'Aries'],
    [90, 'Taurus'],
    [118, 'Gemini'],
    [138, 'Cancer'],
    [174, 'Leo'],
    [218, 'Virgo'],
    [241, 'Libra'],
    [248, 'Scorpius'],
    [266, 'Ophiuchus'],
    [300, 'Sagittarius'],
    [328, 'Capricornus'],
    [352, 'Aquarius'],
    [361, 'Pisces'],
  ],
  house = (l) => HOUSE.find((h) => l < h[0])[1];

/* ---------- the stars to magnitude 6: six characters each in base 90: right ascension and declination in twentieths of a degree, magnitude, colour ---------- */
const A = '!"#%&()*+,-./0123456789:;<=>?@ABCDEFGHIJKLMNOPQRSTUVWXYZ[]^_abcdefghijklmnopqrstuvwxyz{|}~',
  S =
    '9Q3="-8A+=,0RS;;2FSs)N2;c(?[2-4XA73=4N534,<R8266(J*<7*6g8^7KQt)X8(g18|:1LN(}:(2A:a;LOg4R<(Y|1.=R<r=8>AqS0I>0M_)g?(i|A)?/Ss)N@?Dm9_@+::0VA)<:>+B.Lg*?BM^S.iB(5)8HB)5.=CC*Ag&QC.5b6gC)nl,VC,5y6VC)>5,ND*N!CJD-.CB*D7bB/CD,GtDfDB:m1/D:P}A{E+>x)kEE^h-KE56}@~E/[%&_EJ9,:^E-@1*qE.i+*FE++JJpF:8:3"F(BS5*FJ*)<6FDEK;HFD#I3!FAd)11G*R%.xGA!M=MG,%t>wGM6@4rG*TOGNGJpd,WGM^Z9lG0-L@,G-)t@HGHJF:8G/%1DOH,M?,.H-=s.-H(Az)oH1Vx<yH.AK-BHNOaC6H.hv?zH:#:CVHD_nBKHK5K6yI*!QD0I5PT+.I*XC1}I+[./EIDT!,MI*S^-]I*GjCSI.T2="J@mL95JK_#.@J*"L-YJCJ_ByJ.]93QJ.qt=9JN;a0OK+l%DwK2B8*kK*j8>TKAqy:EK--.7wKNZG4_K.QI,OL)HL;UL0X]2YL,5O3&L1KM+gL*Kt3,L+dN0CL.Uz4wL,WL8JLD)D;[L05s/JM+6~?;M+Lw1mM?&jDFM0QD;+M9Tx-HM)3P>DMKFy,#M?M)&]M)^E.eM);=.iMMb20DMIfv9CMKY/63MMYaDaM?Ff(cM)M?6bM45]5cN)ON.qN.TO3JN0_*8"ND4,5sN0Z";kN@]N:5NDKq)zN)^CB[N@V{-rN)582FN=Z[>#N:"J#pN9Z@0gN)bU1CNB!g:EN)>+1YN6X)(vN30">+N2^**_NK^J+wN*/]<CO+NL9JO@mZ3HO1)Y)@O3fpA%O-8<<!OMV(&gO-oD)ZOI,v.&O0dt2AO5;q8qO+N-?QO+X;15O)06?uO)YQ1?O3li5jO>-;BuO;C[(TO2pf=eO>9k+iOEL_3AO-n_6yP@074!PM5i;dP*CT<<P=a@09PAOF1rP?_?.*P7d]:*P-*5>kP0H5@uPDV1F|P.[6.TP)n!.dP+/FA[P+8/0@P*:P1dP+KV1}PH3k@gP8MV&sP)SK?QP1f&=6QChp3eQ=9K<XQIEW@7QMe%F%QAa}.pQM@h8@QAG+3GQFI_)!Q,ii,OQA6P/(QD@{AbQ1[X*UQL]P<RQ/T{-^Q)B2>^QLBg*@RL]P?3RJ9,-GR+BoBOR7]1EYR+cS1!R+4%@2R*T%(UR23,8TR73|2%RJ[S9+RD_J.jREkf=fRAsrH:RBV4-|R(YC5{R@b46CR@lXFbR)9b)8R2h>6oR,;{-ESKR#1)SCU71ESNd<>;S,/[%PSM#4=rSF]u1KS)qD3OS.4F3GS+E,&JS,VFD,SD27*jS+F-)=S+7o<!SM^**MS*%a,[S?-=?]SLKrCbS/]B-FS6_z4pSAdf0rSD1/).S?HL:JS-=)1NSE)CE0T*5#6MT(9Q9sT6?BDOT>eh7cT3V:-)T)@;8IT;P:6sT/5[96T*E<)DTLN+7iTLnyCyTL1x:RT1&w-ETL0D9kT+Q+-gT)Ub+IT?j3DhT?p]9HT+)<=WT7XB.MT)_9=1T<j2(=T0AZ)vT)E:<5T3db5wT+E<@SU.#gCqU9%n4gUD=O+7U)Us>GU@,*7fU/Q+-VU*Dh:fU,Ze?^U?(k3LU<:J0lUPHc>CUIU-?}U@bP,lU)q%+YU/9j/kU+;L;uU4q+EeUBgY;AULq-<MU@/G4pU?C=95U7D1*tU,ck>HU-d62?UDnv8EU/1x;;UA>X9&UKIP/xU@Wi68U,^i3WU21@/OV+6<3eV/Rh,jV)b2G2V7h1(=V<"*5&VE*X+UV+Hh3eVC[9.UV)<m<IV@A5ANV-SJ=hVGV6.zVL;A:bV/ha46V?(KAnVG4^5NV+6/2"V7JN7FV7L4)WVI&a53VB9y>TV/?v+9V*Be."V4W(0hVH^F)QV+,K=(V+.E9"V?Dx4:VANL&,VE_6([VD(*:HV@/g<BV,<q.VVO[D-XVIqk@HV+J5(2V0ii:9V61J:NWABiE"W4WV:IW.aD+sW+oy7!W5VT=MW3W00EW)QwE?W,je*"WF3389W*@+/[W)f|;.WGr42>WE#(B}W))K+SW>3m@/WDCQ)-WAJ7A[WEm73>W3.+22WM_t=PW@r[7gW?3B7TW)6m3rW4=8-}WAWo8!W0aH9.W0gH8IW>.p4vW?/O<CW+6}C)WAk<@jWM.Q92W+T87IW-_^C]WEm>#mWAq:5?WN)44dWDYU;:W3ko?LW5A8,SXD_@7YX.5S)-X:6R2CXA8Y5JX+dX22XAe~BPX0p)B3X.,NCIXO/Q@MX61Z:vXA5o6IX)?,(>XD?x,]X:[,)tXLis:SX,lN2#XAnf<]X6:o&AXA;j=3XACpD.X3G>)xX@S{:(X.j?4uX--R@|XAG>>YXBHb>"X9-a0UX8<O1&X*Vy9BX2e=BrX@hIAFXF2?06X@Et)zX3WE<qX-siA@XA)k7ZX-B&?3X.IHFHXMZ(7KX-^rA7X)Ek3:XJQV-^X)T@#JXJ/L(YXD/M>3X-1x:TX@@f)RX+F19)X*FH,<X3Lm%|X*aI=FX-aj2@X1g"FZX?1--YYC6=+_Y088/VY>E1-^Y.LrFQY+M,,6Y.X/:NY7b?;pYDb{52YG%1?UY02L3oYC5G/.YDY4(qYCZ4#MY?_l?<YHoS6cY,/T<HY,@7,jY-QX-&Y)T(5hY5X10QY)g977Y:!R,pYA)?;=Y,Cy<kYEUa,2Y,r9,zYA,m5#YC:"1[YPAm7QY,L-6rY.gM>mYAC66hYGHp*uY*P(.9YE0Q8AY.?+6/Y-LU+pY)U=,TY*V}3eYAYJA=Y*[b=tY-eS3%Y2kt82Y8"L-=Y1(),,Y@,bBfY<2C6:Y)<_%sYBH0)vYFXe2HY,a%7_Y.%m*fY+<[4tYA<j0VY0@0;%YCjq@0Y.)rG+Z-9%2fZB0nAYZ-6{-OZDA%@=Z6A[)1Z)eX-.Z+e_-}Z+hRAYZJrz2SZC1a/KZJ6R?dZD;;&vZ<?v/1Z@K^+DZ*Wp/RZ,gd%mZ,o{-AZApx<8ZB0<>{Z-luA/Z?)a2?ZL7o5ZZGEc%TZ4OgC7Z0r]*(Z5A/(9Z0I!9BZ5Y!2bZ/(iB;Z+2s6<Z*:V;VZ?;11(Z*T!.YZ*XJD"Z8YJ+rZCcF&.ZDi>=hZ5@N0qZFKM1PZ4d?:BZCdI5fZC*]>RZ-3rDJZ?@:=FZAN%*=Z)a>7UZ>iQ9QZ+t|8RZ50~5NZ4J68LZKS)BRZ7p>6}Z+-PB#[9>d#w[5@/-R[>Hq8B[,Q*:Q[KRn.W[,Sj,"[*q+3}[L3M:![D<A<}[LI&3)[1K}&v[ML#(k[*T+/4[H[^+4[JRU5a[7UO,y[*U})y[/o{C}[=#]<F[C*t&h[.+r7*[)-/1i[0:"4@[IBw)p[-G_2y[Cd*@j[IkA32[-l7;G[C5f9)[@We;%[M(E@5[8,.Az[7=),d[*bY,,[Adu.:[D+x.0[A:T3R[+?i-K[/Cr3d[?F>#S[MJ:)G[?W&(;[Ddr.W[.qe+<[@+s&p[,11Ai[@7/90[0K=8z[@gG-d[BjT1#[No~-<[L5!5;[@8Z;O[+W~3<[Aj71F[6pu"w[1su8:[7.e9t[C/W<@[,?i8;[-KE(^[4Vp=|[*X5<}[FmN<d[6o7?F[J:~6u]-]}?:]-sw@r],78<2]>;{>)]3XW4N]6^/1[]3"pD~]0/h.{]@o;5;]ARE4f]GRWA9]/ZC/2]Lo2Cb]3pX0~]+Q*/B]KcS;V]75E8@]*=O1w];Et?1]?Z8@J]-px9d]7qK/j]@.ZD@]51h;{]0ZuI8]?i?E!]1lM(N]7,N?Q]4/Y1p]6=>,?]*Xd.o])Yp2v]1b1Fr]+c[5z]Ccv)3]*d%?5]Mj5=o]Bk|?i]/rM5_]L"-(X]9<h=I]CN~=5]8Ps/_]5Qi7B]/Xo@~],Zf#k]Bdc.j]7mID)]ZmYA{]+%oJ2]E+2,G]*,.3x]+L##E]+Lt@4]9Z*/=]*^|4/]/rT4}]C&6&c^70dB4^-2?9:^12D@2^D435(^)>y@Y^LM|.)^1S5Go^JmRDW^6%sAP^-(r9%^@.--J^;.t24^+17+U^33AEh^-@w9]^0^d.H^Ca+;m^5nTED^5%P8i^@,299^3158}^,2L9k^/2b<,^+Nf+w^)V%,C^+e[-&^4j::W^Bs78I^B1m<)^2C(I*^KEq0,^J^40D^5hHCV^/l83:^?nu>E^6r&-A^5/&7+^94i4)^(FR*^^BJZ/M^+WKH=^.Z)3?^?nc3x^,p+/n^-sl@Z^+%:0N^*+88t^,/Q<J^+/d.^^,1h:~^.7!A6^O@)7i^)GI<P^-If6o^AJI(o^*Lk3G^5Rm*M^/h^47^@?x)f^+S2"H^GVC??^3Xh2D^>im6i^@/#Ae^,2W2]^M5L;/^V7r=U^A@93~^?Bj<,^LK2(y^3Nu:v^6Q6/a^*TS-?^*]o40^.;v8~^JM{,.^HS.,w^6]R1+^>aN(r^2b,?"^D#&>O^+#0=Q^>%{C:^061(F^18j1m^(>n#k^DAv*6^MC&,%^0Qj,s^9W--T^I^07x^KcO?C^1cZ;&^0mN:r^Do}AY^O-^;F_B308}_-8z+7_-:3C}_>>-&i_+@C8>_,LP=<_DU~0>_C^LJ9_-b=)A_Je9?N_FmP/__,"i)"_,#H*8_-*F8|_?.dAa_H0X;w_B3;5l_24G4._+6s/1_*:.36_,>06A_@R!-q_)fE6e_+!-5a_N7x/4_A;E1L_*Gb-Z_/aO;[_*g_/1_*Nu5j_-h1H;_,s-2H_JsP.Y_+)?,e_M/iEV_R5Y9-_*6c;Q_98@8#_1=l7R_FDk97_JU27M_B[A9:_+]p2?_5fU;!_=fZ:u_Bl,+._1%3<5_@=!18_,>22f_*d2((_8n7*k_39j++_?:{=f_FRz.7_)^E<m_J_x=e_5l!>i_+r,Gi_=ra4{_*re/j_C7I:<_*9,2z_D;+-*_H;.10_*>K.%_DGm;O_.TL0l_HWW8]_9a,7=_.o^BZ_As*<5_9/V4?_M135>_=3QBz_-e,?d_*gn0q_Nh~>1_Hj*:B_3j@5t_N!n2l_N#d8c_K19)o_C2X-d_48+D-_.<72&_7>>.5_M>d.r_1SN+l_)ey<N_K(]87aH,F/maA4B4Da+7a:1a)?o7haEA!-pa:F?*6aMFt#,a)HX64a1Z.28a0e5G>aFf78^aE+<E}a00"6Ba:4G7]aDAOBMa3H?1xa.KK+ha*Yq,Ja,q:/ca,,32ta7./=LaL3X7EaH8V/ia*8p8]a-=V,(a)A=%sa9BD<oaEByBVa.JQ,|aGSX=Za4Tq6%a3km97a8nb.6aH#OAga,0E)4aK1m:Ma29_7SaCDk6xa,V>)oa0Yb2TaAqt7qa+r%1fa?)kFia0250Fa@9K9zaD;%,Za3=:.Da)Dh>pa1Sy:^a-fCB1a5kG1KaMmL=Fa7t!7Ga1t&3ja,!!(Ia,5q7wa+6J*RaC@;*Fa*EP*Ta+JA;Oa8P{:ta7hT=3aFkS4Na@lY21a?nm/aa.o,?oaIpX@qaG"#?3a.%}=caC6G?ea@B[/"aIC4)Da,W?;Da.goF*aGj-+Ma3m(2ba)or(Va,tcCkaE,A=PaCOX)Ka*Oa(_a=Rg4%a0U9<~aFa[,laAeT3La/j4Cma8la<:aMp#@Wa+"i)"a0#j@/a*7!6@aE<H/8a+RHBQa2^05sa5_?0na9j>?-a+rDA}a34b>HaF8z1va,Bk6ga/Bv?+a?BwFRa=TR;9a;Ub2Ya,V=.na*gP0|aJr(9+aLs=9pa@!630b,.aD+b73w/-bE:AH-bH;~9abGCvC"b.V~-"b*YN1]b<aK0bb@mAFqbCoPABb+odB!b/,S>lbL0;)CbM6]=/b-AD?TbBHQ</bNS.,{b*^^,ab-jV=#b>kDAXbL/(.(bAYh:.b-Yi1lb2_!G%b6d&<%b=dm.!bBg><Cb,5]5xb)Cs,_bDFi)TbOO")cb,Q4EEbLY#0lb*^j55b0rn<<b1#>,ib@/E.ebE/mFrb.517cb)?vE>bEB[6Fb5EI*jbMHD)Yb8Wi<lb=W}1Db,cM?mb1fE1Mb,tF0hb-1BB3b.D[4,b+GO.hbAT3:jb@VH.Fb-Wx@Jb8eNEYb.!>5gbB!z?Yb.)?7eb@-[?mbC;oAyb-=_2wb/Vv4jbAiU>pbM%0D1b@0A1ab+3p;mb05K5Eb(AK1:bMGz8]b4H%)/bAIY*zb+MW*Kb*N%)rb*Yt50b1a#63b5bs-YbAd.7yb0,{;hb.<i0cbN=<+}b(@+5Fb>At.cb6M6.-b+PYC1bNTsE_bMWp1<b,XS*1b2bh)1b+cqD5bEtt<XbM/~1Sb*3E9:b/77;Nb2Px+Vb@W4?0b+W=-*b5[,4Yb7]^?=b.aH8zb@en7*b9i]::b/pHBLb2qvB.bB,*=1c+26:>c23x:Ic,6b(}cA;C.pc+<&0.c?<>0dc+Er*4c6K&8Mc/XQ,(c?%|;bcA)+4[c49<95c(:+2Rc4;:0mcM@);jc-A?&@c*GA@Yc,M357cFMD,1cCW6/Cc@a<0Ic<b!0~cNb?5"c@gg=2c1&,<McB.]B!c+11@!cA2Q:Sc07B3bc.>B:xc8AZE-c5a!:fcFb[3jc/cM?nc0f/FNc=k)/pc?(7D2cA)F&|c@)w0Oc*,y?nc.@m+=c+C/8%cGDB8lcMFO>-c=P-5ZcMP9Auc0YM#QcOfR=dc@m,5:c1pi2ncH1n:;cA4g?wc:<M1Dc+=#,ScB=g6ccKFO)qcLMS)KcBmABEc+nR*EcBsZ-Sc/4m2<c,Id4oc,Iv/<c,[A-Xc6cB4~c4gJ11c<kW9:c2qCIhcIsQ2Cc-,~8}c+.])"c53::2cP3}*8c85@6icM5O>1c3B418cNB=0Xc?J12xc@Nb,8c*QS(qcCgB8tcAl!/rc.r72"c:&kF0cB4t6wc*6P?=cM7V*lc(>=4.c@BR2%cDEk>Qc2F#&!c.F3?~c1K9(|c+L1:{cAO?@"c3XOA8c+]X6vcCmD2nc>++B3cL:%9yc3>>-Kc0Gj6KcMXc,|c2Xp?-cAjX5!c4"jC-c+&H=(c.+K3Zc6+t-Mc..-EXc+.d5sc+>2)Ec6?{,Oc0A0F%cLOC2yc;R7+.c@Wq;acL_~1ec,dQ-^c,f,>_c*j~AUc+nR6Rc+sj,uc/;0,<d+JB(1dKQ=/vd+RVBHd2WA2[dLWD/=d*i^)Sd3rdF/d>"h,1d-,M%@dH,P2Ad?6W7HdI8&FGd.=S0:d0C=1id+Fb(bd*Hg?Od/LABLd?N<:sdLOr3LdCQ6>_dMRx*"d=]u&zdE^w,#d5e8;id,m-Dmd2r)<_dG#L4^dA-?CYdA5o5Gd09]8ldIB,4Bd@IC6AdLN#4tdM^fF<d6a253d5bnCbd9gs.VdIh_?Ld5hn42d,i;3&d5p|INdF!+#tdF#z6hdL*/?Hd//UE*d<2%:Yd03a46d25Z5ad(>/BKd.>H/#d+CL0pd7EJ;@d6L:<hd7O?86dNRo,{d3Rz0pdG^H1bd-_L.+d2cR(Xd1oR=>d-ot8&dB!n;OdL)U<9d33:?1dI>x,7d*B2)/d@O3&wd+Wq>xdAZ"1Id+_G/{d,a"7|d+hQ<cd)ntG*d?o5-nd=#AB7d+#zDWd8-t5&d21SAAd-1a:td03h5Hd*94@KdFAWExd7AvC!d1B/4td?Fl(ld*Ly<%d-Ng=/dKR1H8dHRa>udBT*<vdNU.<UdKYB0^d-]]>Cd*hHAGd/j[@sd*l1-yd.og7?d*p_=Qd-45:Md34J()dF4]/9dA6u<jd+=c(td*Bz?mdAI%4XdLS86Pd;bH2JdGin;ed,jFA9d8)Q,Md>4H?Ud1933rdJ9}2Qd)<63kdHEW-hdCF%CKd8LN+Vd*PH?)d2R9<Wd8XL<)d.YU78d4[)A7d/[f6)dKbKEVdEd#FqdDk92Xd0oS9ed*p%4[d,r_AudNs~3&d=%(D,dE&sA+d5+s4Dd6,5&}d.:o.4d);:1odM>r/_dI@#+5d*NS+~d.U6AXd:Ue--d)Yx@?dG[y/Id2cU<xdEd25ddBd;.id5("8DdH*G@pdK*Z>Yd9.*7hd;1-9(d=5{:bd+<R.Od)?]*-dAGd7mdDJ38pd0Rj:[dFZ09UdKZZECdEZqC[d5gZ13d?ph-mdBps+-dEr%D5d,-aGSe..&>YeK;~1ue2Dp+Oe+O!.Ye;U}(seF_o-0eEb17ie?d9+8e,"U/aeN.#2!e?9VD6e/?t0Je?F<Goe@O=(1eKR|8te-S}8neAYU=se@Z7-6e.ZOAteL^LC:e3_*23e6cM/*e*d"1zeIe51Fe8ii)@e6n^8.eJ&WA.eC+_89e?-p;be-1/4feD;),{e-?~3LeB@i0qe0D"18eEFG0weNFy(ce*fw2ZeBly?VeC+-4;e,55;te*6F<LeA6[/Oe*;D1Te*J}#[e,M@9<e/NB=qeD[KENe7_t-geMcI51eCe?2leAf=,?eCt<D%eCtx66e@tzCFe,![3Ve73-?AeJ5&7He)6I9ne,<Q>ce5<v;-eJF*+)e7FI4#egJ:.!e:JT(Qe+M{;fe?Rb#!e2[|9pe0^LC;e2fl?>e@jK/OeApQ?be)sAD"e+#eB@e+&i3ieF6#7@eD:5A#e.Mn/Ke,O.)se7XR.Ie*X]2Ye-Yw&Ie8g2<#e*jH,feK,"?ye92,6~eG3h2Te,4*;0e:8-6BeM:v6(eA:}?geJFN39e?MA)ge,P;?;e5U(5-e-Un0!e4Z^3(eC[|C,e6gIB_e/i?6CeDie6JeMp2)7eMqG8{e-)N1~eJ7,4^e*7<3Ae18EA{eS:T+}e0<(I?eNAs.JeCG|0ye4LM=(e3P87ne.Q,;feJT2/3e-VB4ee6aE-Be2b.;teMbj,me+c{B;e?j1<ZeE0y-ae41=;We21M>be@3[?Ie.<?+@eH<fD&e/=_63eE@p)pe)CB1ce8IL0Pe8Iy)5eCKw<@e@Ms=.e;NECRe4R;3EeOTP6OeAUH<Re6Y!4je/fE5Je,h*+9eMh4?4e*hN?3e0j=>]eGrY5<eMt-=Re@*C=ge<,z>oeF:.,3eN;V2ke,=s=3eD@J,ye.D&2keLEbEVe,F(%geONp1seBO,?xeBYuF<e,dA>0eJhL:Ee.iAAte+nv/je7#HAKf0&KCzf;04E"f,5y6hf)7a:Xf*I77]fALyFUfGX83of+Y**rfAY?Gpf5gJ?Uf+gj)mfHq7@[fLs27<f.t97kfa(X@#f,(_@Mf9+T0ff,.4@]f.1w:]fD4g;wf@6eCEf.Q,2|fBX6C2f2XR1:fFaA;yfNa_1gfBaa=}fNs&DqfO&3,tf8)KF;f+/C>Tf,0H)IfI1M=*fD6h.ifC=><zf/EZ(/f*L/7gfDOw:)f;S80Kf,W81efGY<+tf=[q:/fMsU=|fIst3qf2t7A?fC(e63fI*4<jf4,y(jf04%BMf45[5mf-5]5mf+<W3ZfL?u47fIGe8Cf0JK&FfHLP<|f/Vj@+f/XH=]f,bAD)f/d.7yf1eN5mf@gKD*fM!:4afM)mC-f,.UAvf+/B/vf*03DWfJ2O4?f.4y7lf+9o@=fF9o/DfI:P6(f);i9)fA>H3OfBAA8/fEAZ-%f1Bk9QfBHy@afAKx>BfDP_*tf,RB7Sf+V8,Bf7V==gf9X?-ffAajE?f6eb=Wf+gw/tfEnm/JfKqMB(fQrf4sf-0WD0f75#:sf87I.ff+7t3{f+:.3tfE;DA~f/C)8RfBH{.|fJJ+)-f=VhH4fLXk:lf@_z0<fNaH@_f?d)1|fHdHAJf1e-CofDf:;Ff+fw>Pf7ts(ef.!WA8f5"U:}fM(R@sf?3l12fB4R>;f17[(IfM8!DafR;~=5fC=8/=f6?Y+vfGBv+Zf)FfFCfIIr(Mf=L(*hfMLJ?af@LbFEfM]m;"fNg(;:f/gU3Uf.1y9vf15%??fJBq2?fAF2,UfBGJ>KfCQN=-fJTY.Yf*UzF{fH_FB=f._HH,f7b5AwfMcO7Lf,d42Hf0eg1Uf2m_0/f.*%<%f/3.3GfA7311fH;;.sf*<u3jf4?>-)f*G]?~f9L{;+fDP^5)fMRP*?f,[6<NfF[j/rf+]d9HfLcDCBf,eY*wf-f%6EfPg0BkfGjd=8fK!/0Gf*%k@jf/(v+-f.-vB@fC2a.hf56z4tf17F)4fF7w9ff69F@ufK;]<Vf?<R:xfM<f,|f<>%,zfKK;%!fKO!3Gf6Og%CfCO|+]f.Uz)Lf+V*7Ff8Vf@*fMW|2Rf-l#@jf,m(?}f1n=G;f6pJ6(fD.)B/g,/g<Dg+3z+}gK4k>Tg390,=gA<XJAgM?q1|g;aF=lg8n}D5g1r58ygKrm85gEtAF)g-/BE&gN4R1"g,4t1Pg:7O&dg,7_5Tg)8U5zg*<91lg6>c(IgDDb,Ng?Ge?eg2Rw#5g+];-,g>fYA-g6fd3Ig3ghB/gCin<Cg*jK@lg1jS+SgDkh&HgMtW;9gM"o(~g.#f:jg7-e6gg92&-"g)2UBmgC5#6mg@:9/Ig*;*:XgN;|=9g/<|.Kg+Bk91gHBt#"g*C93ng*Cx55g.F;8Tg?IJ)lgBRE0zgDZBBig,]5@)gG^KF0gCbk,pg*df9Lg,iq99g;mj=dg-n[Dqg2#"C%g+/b9Ng+2Q:Qg034;4g14xHZg755>agI7V%Fg;9^5!gQ=R-5g*?5+5g2CdA7g9F"6rg*F71fgMFC)jgDFh<1g.H|2og6N%*>g+To)&g-d&3Sg0h&<9g*i42{g,m{3~g5p@GDg5#d%CgH)R:{g?.aC@g-3cI&gG8s6gg*;U;TgL;m+agB=Z1ogC>K.yg)@N,_g)BL+/g+CXCdgMCk,pg+H|(Vg,Ku:?g.Wq6?g0Xz0MgD_E<cgDb9.HgKg{;KgBm8@ZgMmz<jg*naA!gLoK#.gGqn@Pg/rz9ggGt*9>gO,q>,g-.;;ZgF0uHyg91_9,g.6J(/g*JE1(gMO;0!g@S"8=g/XG:{gAZx(+g+^"-4g,aO;Lg1eD79gDm57PgBmP4}gCqaC_gAtV"kg@&}24g./}/<g*416"g69~F?g+;D.pg*D5@.g7H0)8g1Ol.2gEX*&igCbB?kg.cJ.Og/dqH"g3iu)Tg8jC-7g4n0E0gLo9-hg@pNC[gLpk@=g@)C-Ug,-5)fg44&5|g,:y,.gF;U?2gC<i-vgC=67Fg+Aw-2gNBt,-g+FaEYgEG?C/gHIJ)kg6L~-ug1MX:cgH_.+Ng;b2=Hg1bh2wg-bz4Ug@f&=6g+f=4_gCg29?g8iU--gAoS25gBqr/<g3!,6@g*!m5;gM&@7mg.+7/Og/.DECgV5[5mg->k=&g7?-8bg@IP0+gMR-@hgKU>-tgAVx0jgGY3,Ng+]p<Kg-d}C]gAk;#ug7tz+<gC#&@ugM&/59g6.c9Rg,/i>Cg.5/)wgA74;Eg+9k,^g69pF"g*:E+WgN:S9JgI:W*Fg,<G6+g6<}>IgN=T,sgF=z9wg->I,Ug*Fz*Fg+I:-Rg,If)EgCKbH9g4L23~gBOBB&g,Ri6PgAV{?agNX1/Lg0]a1YgBd:)[gHe,7Qg,eh;GgAg=Ckg+hd>kg:j!(2g,%{=}h2)j-)hJ+L?%hJ7}3;hG<x?AhM@++yh)@U@fh@AMErhKCFG(hBE+(:h1H)-Rh.Il):h,K5-Vh5L8(!h1Nj4ZhDPz.zh-T71Bh3TN3Kh5UnE|h8Uu-kh8VX7Hh2Zt8whLga?8h*ir7-hBiu2|hNj::Wh7r@8yh0"3?Jh6*wCHh4,n63h/.%B1h,6O+Ih@8h49hF=63wh9>Q)#h/AR;vh@F=Cch4QE6ahCU;(jh@VJ:JhNVw4{h+bm.3h/l;8Qh.m?3th:q994h7"c1eh0#l4]h7%lC5h;+kG3h?,29jh21^62h.=+32hG@y,Ph2@|)sh5Jk34h-KJ%:hGLC<mh/M=4-h6N2+[h,_]?uhDdc+Dh8ef9_h<el?)h+fD@yh@k=*phEks2HhDtR2mh+"50UhA"V@sh.(fFch-0d=/h+3E9Th/4?:VhL5J%%hD5t<ih*67/oh(:@&whI;d3Gh,>r.uh)?++Ph*?u+6h*AmD^h9FiA;h3H[7KhKI,(lh7RAFJhMTi)^hDcx+Ih@fQ85h-g0?YhNhS<7hAiIG_h/mFG)hBt=+ph**x1eh9+#B-hA4+(whN785Qh,8Q7)hE=^)ShP?p&Ch-@J/eh?E|6Fh,IaFGh@O;9+h9UD3FhMWXDwh.Z&)>hF^-+hhBhL=Eh1ji:&hCl*EHh,pNE/h/rg4"h?rx3_h1"b=Zh2"{65h81;Bwh.2852hO6fD?h-7o;:h68]*DhC9C:xh.:M<Eh@:U-Xh1;7D:hC;t;jh6>5-5h*?w.(h,@!,wh0I~/khKL02)h+N_>{h,QX1Lh+YW>QhNbQ7&h7c_.#h=d2>?h9dh>7h4kC/nhCkE?ZhBrg4"h=%j-kh0&,8ch3+x*th50f=Kh46y7.h-8B4JhF8OC}hL9A4|hLI*.~hAO72VhAP24hh@Wl7OhA]{,Lh+p:2Gh6#O2-h4)}Gwh@,y6Eh-1097h+2I6Lh34"D,h+4t@=h*8j9Vh19^AqhD:K5ghO;u8Th1<},^h*=].;h5@q:Gh0HE(hh+I0)Ih+K.@Vh3MS8dh3Rj)Fh3T<+ChAZ~82h-ci2OhIcj>8h/eY<ph+ghEGhMl]ABh@sG?fhB&Q=FhI*E;eh6-D5^hM9M0,h*;b@%hF>6,Bh)@i=6hA@}>5h?A,+Gh+AJ9Dh+D;/#h3Fw(fh+G>2Rh7N*ETh3T@15h@WD.chAY0>Rh9[5-ph.[D5]hC^ZDhh9dp8Bh4gk<Th4!_/4h6#n+ah4(c;Ph>-&B]h,.")-h9/"3.h+/N6hh+/^1dh//m<ch21T(wh@285"hJ4|Clh-5^5xh29Y@ch9;D.=h.<-7Ih2?j12h,Am-Fh*Ax5XhDIm8nhKN|-DhBUBC.h@Y,4DhIYt5?hOZ%;UhFbC-5h*gQ)wh-iq3bh*jz7{h6mA1phAn~C]h8p}2^h@t.2yh+(b/niB*U>Hi-,F)&i/4}3vi)8m.[iA9,/niE<v9Fi-=v/hiSE?56i4F(IBi5W,?|i?^k*ui1a/;]i+b;:|iFcTGMi@dh?#i+kf.9i6p]?zi*qsEyiF,G:ti,-85?i11N:Ci21NENi=6A8Ji28{=7i-Am*_iAB!+_i,D89ji,Do(Ei@G:*<i0Ia,Hi2Iy;hiAJe1=i?Q7+;i+R.A~iNV],ZiPW#97i@YTFCiCd@<piFnTE#iL("AKiA){H3i4*F03i-+I7PiF+I#IiA.3;di,1h;yi28,5;i)9].Vi+<5:Ri.?[*)i*D,B)i/E*+Zi2Ey(hiRJ<CDiGME(~i1Oo43iKTc1RiHYM#RiI[i>Li.[q+2i7d<:#i8hZ?|iNmp"[i<nZD{iIo)J/i,t#3ViH(NG8i@00B;i60I6_i*2m)fi14,;Si/5j0[i76@:+i*7I2hiN8_+pi49Y3li-9s;pi->u%ci-@=6Wi.AtCZiLA|%Ci-C/?zi1J6,qi+K&2]i)L,AuiMUm=Ni.Yu(ji5ZKCKiB^1,ni,bu/ai+e@9Wi1fd9]i9gL9Si-hh2iiIod%zi:t72qi3!U"giB!b3"iK(s1Ji5)^ECi-*f=Di.*u7+iN+8=Xi31+8ei41l=~iA3!CZi24k4;i+6"/>i,6e+>i3:,1vi*;E1+i@Ct<Ii2LZ<ii,RO99iAaq2Fi-d&!SiGlOAri/lk-qiCmU<,iInY6mi2#=?ji?+h+@i3+x="i/.mA8i52e+kiA2f@]i.3o&1iA9U3ei/;".!i.<l<giL=W7Oi@>,;mi:@H68i+Aj@Yi*C;*-i1Du41i4I<?hi-]|0hiLb)<JiKfY3EiCg_/=i0hY<Ni@h{84iAjv;|iIjz7{i6kN2=i-lR?9i*mB8;iNr+A?iIsx/ti@tX9Ji1*IBBi@*gASi-69,^iB<kB6i-@_,Ki3Az.9iDHT9{iEIz>Yi;JA8pi.Kk,qiIO.2Vi>Z+-ei3^C6ji;dt&mi?kt3]iNof*1i:%xF=i--15=i@.=Ayi+0T86i+2G77i+5V7pi.=(1Mi<?(1_iKG)9Bi.J#EpiFL?//i,Og(ai5TH3ri.Tj/Ni.Uq8,iCYW+~i,]C9CiMg6.0i,gj(.iEh=.}i>k2.Hi5q/#5i*%^;ji-1G-2iB3>7UiN3E8giE4,8ui4>*2Ji/>j&-i,?<,Bi*?I;#iL?O;TiFFv(ai+O=:&iGb;.ri+d8:ri<g!*Ni1ga:uiMo/2@i=sR<!iK)g0Ai?,_?Ri5/S8Bi+1I;pi+4g7Wi55N6^i)5P(fiB7r:Xi+86Bti691?si,9YCdi@9zD6i;<==tiA>EF6iB@N(1i5BB#&i6E].Ui2K:&ni-KL,3i-N-*Di-S&1Oi@W@9ri.[<>&i3f:@Ii.j^.1iGml:qi5o&>ciDo;40iDqPAoi+#oE<j8%-4PjK&l;:j52u9Yj17D?Uj27UD,jC;e/yjB<!B%j6?zA4jABm-|j?Pf7ljCV271jEX%@XjNXl10jNY~,fj7[H;,jI^dAmjDd.-QjAe%58j/oL5;j,ru>)j+sqB6j,#7;jjD#X:KjL%h);j?+&)Yj5+L6jjA0V7]j72UBtj45S6hj*6R5Aj)7eEYjH8&4wjF;/7cjE;403j*<s/Hj9=P-Aj*>?5<j?Aq:@jGCJ:-jMFd)qj1Ft=oj,K!7nj-OZ3(jAT3)#j3VE.3j+W22ej?]l<bj.a{*Uj,d0.dj*j?HvjDoB+*j9s}2~jM(u5fjK3o,*j55]<Bj+7D6)j+7sDAjH8H&Qj@;]0njL;f9Xj/=bGIjIDF>+j;HD,+j1LaC}j1NAEmjGTt#|jJY=D<jLYa.=j:a11Yj7bf/aj1cW2#jMcWGjj.nu/Kj2o!DPjEoM8=j,qx+"jJ"08ojH"EDhj-"n;QjB#C(Lj7+_>ejN0N6zj71N2Hj,1X<dj,2Q8hj24f>Pj*;N+Ij,=I;Ij,A{&gj5BT5_j:L;*3j+LR)ujLMgISj.Pa)yj,SC,!j.Tl+;j0V6>@j,W~1Tj-]n>6j9b^6Uj@buB]jCc#9#j5c]5gjGe9,vjHg14Zj5h#>~j>i8I+jAk)A:j)lB2DjEn{B=j0%O,cj?,K0lj-0-A]j,0y<uj42m9Nj23_4fj=7{96j/9Y+ZjH9f3]j+=yHaj,Bi>mjLI!7?j@IS-}j/Sh,hj@So@sj.WU6Yj,XF>Gj9Xt68jJ[F;_j@]u&Ij,b.3NjJdBB8j)f;=Tj9g*%uj2iU9vj/lS=/j.r793j,%P5xjC,%+ej8/gFhj/1TDPjK2%:&j253:~j+5n=kj69%?Tjf;Z/wj*@b=mjBBW9"j9BXA/jAB}>{j<HJ6~j-OwD@j-S/;<j2Vi%cj*YW>OjKYd0Gj:cP.3j>dP63j-dZBsj-dZ6,jCg}DkjEl!3!j+!^0ojH#QC;j-(A3WjF9r&8j+:d4Oj.;^/qj*;z.Ej*<[.Jj*M,0|j4P|3%jMRg9uj5WK3Rj2X!1aj,Yx70jJ]->~j3^;7*j2b)8ZjCb8<3jNc%>Jj+fR@Qj,g1)qj/j"B4j+jH&ejCkg0sjJ!R0kj5"W./jL#_G]j,&:6Kj?&d-kjB)=@(jG)q7%j0*v6mj41pH{jE8t.zjI9O=JjJ<6.xj+?I2^j,AK=Xj?E::(jNJ>*3jNLs>FjAMQA,jkS:5MjKYd._j+c5-GjNij9Sj.lTEqj+r07Nj?)_2EjN)c5-jI*u4Yj4,-@qj?4494j25BE"jO8j54jH@:,mj2@n!|j3CW#yj?F.:0jOGz/&j-H10ij.M^EqjLV&)Uj+W1+Dj-X,?Jj4X:1Nj+Y"5,j/]64aj6_gG!j4c%8Nj5cv;jj,nE0bj+nx4Jj+q,CIjDq2.>jJq]76jAtEDoj:%6=KjC,r1dj2./H<j1/c<5j,0w5Mj@4CGJj+4h+ij75t/hj?7t9lj-9VHbj8:#6hj0:|6yj3=<.xjD@k9XjJ@p>?j1C)+*j0Fy31j/Jv*Oj,Nl(Oj,W"-/jKXcF)j-YG-Rj/_o6+jDbP,?j>hG6kjJiHAyjLq{5=j3rhAnjA#*>sk?#3A|kN%(&TkC+o;tk0-><Zk,/O<Gk,0U8ok40q3Ck*11)3kC2U9ek+5O.KkE:0#Ck.:51Rk5<,:mkD?,-]k*?h)%kA?r+.k*A1<Jk,Ba+Uk+G@6Rk@KZ1ik.LW.@k,N("+kAU2/hk*U[*dkCX%;QkMY;+&kOat-3k@eh1bkJfJ5|k6kO!8k3n/.fk/o/0pk+o~HQk/qR;Zk:%(<:kA0W<Ck=1GB.k22R3nkB4l@/k/5B,Sk95G7gk)67B*k.6L#Dk+7D1sk.:w0ukA;*BJkN;83Sk/?|#Lk+BQ&+kCBi%ikLFq#.k@IMDWk7Ii,FkFMK0ekHN*-MkNPSBik/P}+okHR&4yk4VL>]kIVR.pk*Y)8-kJZC-Nk4[A-ek1ce-=k0d&@9kBe@<.k-eN6mk,e~1!kCfI3ok7gQ?|k+m,;=k3#x1akG,~AOk>.lAak+2!IRk>2%:Ok237E-kL3G%BkK5=<Xk,6>:zk3:m:TkA=EAVkJ?XENk1@I.&k.AS5&kAFH)zk7GbA.kJL&Gdk.L]<Ck6Lf<Lk.ON+<k+Qm0vkHTM?<kBXC3@k7]f,]k<_h<lk4aW)7k9ag-nk*b?%@k.bo3dkUbo=lk+iw/VkCj_>JkKlY&UkLokFfkEox.>k@+&9Ck+,N/)kF/x5nk+4^4!k@844Fk-=!4=k7=B/#k*@",?k*A>Alk7In4)k7Lt4vk,TRD3kHTo4MkKWEB]k,XyGsk+YK?ok5Zy.9kA[/8Zk/[Q/ZkMj9.=k+j]A&kClB4/k3lG66kJ#V2!kA(2.nkA(u+ekM-BH^kL-~@lk,0/>mk,2}38k:6I3kk>7P2"k-<u5PkI@#+5k*Ax5(k+Ba1+kHE8=Qk-Fw:1k?Li)mk9M3;bkAY550k:aK?+kDal23kLbt1_kQdW0,k.fi3Vk6jp4qkJo@#kk3sk;+k-tA6Fk@"0&Sk,%M/~k/%O>)k,&n;<kC)p>Gk..41hk?.C<OkE1H;dk,3M5rk+4.<Fk.4O80kH5L:lk-7J-]k-:Q)qk+;M+Ek7D@C[kKF=.6kkFw;5kDIZ,*kBPGFpkEPu48k?Vn2]k1Vp6gkCXt/Tk,Z9&7kFZ@(Kk@aX7gkEfj<fk@hu<Jk+lP-Tk5n=.MkAs7!UkG"},Ak6#Z9_kA%m8:k4&o4,k3*Z5Wk@-.&#k+-u#mk60q;CkC1vI[k+3R:nkG8"2Vk*?3&Ik-C--GkAFV(Sk*Ff<rk0Gq4Ok@KP-pk+Pz?VkBSB,yk+Ts6|kDV.=WkA[47;k.]mA<kM_M=QkBcsBkk>cw,^kNd>40k,dECDk>e)4;kJfu/wk-gX=uk,gv8[kBh:<}k/h@<{kIjw9Hk@l)D#kCmG@0kMp!7~k5q^0Lk2(c+(k8,R:Ck+/a0>k@0n?Lk73FC<k-4U9Rk-56:Rk-6m0#k59%5qk+=o-ok*=z+5kH>I+qkN>~Bok0?046kDEB0Uk3Eb>OkEE}Ifk2H(7Jk@L/<wkCP13XkFU*6FkOU3>okAUw2#kH^1;Mk+aJ34kDb>.zkAe=(4k0jP.WkImo&RkImw=Gk6nxFXk5opENk3ps,_kG!*+nkM)7C:k*+a5:kM-~)+k:/:5qk*1q<-k+1x7?k+2f&8k+2l2rk.5G2Dk-5f:lk28MCQk2>:3yk7DE"gk.Ji:Nk/Nc<#kJQ?/*k6RG+*kJRK9tk8RR2{k-Vp3:k*Wf61k/XE5/k.YI0/k6Yh??k0ZBBik,[V+hk-]Z/hk7_&.lkLaU02kAdd=Dk3eI9hk2iz>3k>k75ek;lfDJk/m]DOkMo,A,k-o^1PkAqE3FkCqy&ek5s0+=k5!U9Nk,(F9dk44y@.k06M:3kA7)/MkM7V.%kN7z.ZkD9bCEk-;6APk9;i#IkGAf)mk>IC;+kBI|-Ik.K&4bk<L1CrkJV35ekBW_(Lk2X3:5kD]DD|k1^Y4Pk-_!:Tk5g7<Uk;gT:gk,ji9lk0j|D6kIn29ck.rb-yk6!?9}l?"s0JlF#j=1l5%^;jl,(LCulI+4>)lC-c8NlA.8=/lC/67bl@/=?Cl,1LB?l,4b@QlK6e..lK80/Hl)8Q6ylI8R7^lB:b>_l?;u0Rl,<a:1lN>iGpl?@S5Gl0FPBxlFI"%zl-Mj&!lDPm3Gl=Rl-Jl?Sc,flKS~9Xl@YjHTl2Z_2Wl6Z|*%l+]t?tl:f*B3lFjV5kl+jw@tl@kC-mlHnKCul-nQ5Ul@on3<l9qh0XlHrSFil2sX?zl/t<CjlN%1DHl,%k;Zl/%|E;l,,}6Ll,/!4Ql?/P6ylI2V1Ul@58.fl.7S3ilD8:&KlK:U-?l9?19nlM?v+7l+A*-dl*Ad-?l+B6-[lNBx5clDCJ+#l,Cp)(lGIm@dl4JV*Al.LO/dl-PZ!yl1S)&ql6V:?mlN]#;wlG_#<LlJas@Dl+d+3Cl6d37Vl-dl2el+gD<Gl-ox(!l1rS67l.rh5sl5rxDDlOs&>5l,s2JGl2!CE;l-!P;&lB"w+Dl6#*1Pl;#a23l,%t;Dl;%}EKl,(cF.l,)^-_lB*L&xlL*T<Vl7*pB0l+.^44l03)=~lD8s:0lC=)*MlC@nECl?C&=xlME}05l,F5>kl.G4D3lDMA8Ql-Nn5!lEPS9Fl4Rw/;l+WG"8l/WK>7lCWR86l.Xr*.l-Z],2l0[O1rl-^H7Yl>aU?,l?em21lFe|:9lBj@8Al-lr-%lBmX4Nl-mb,Ol9nP@xl,rGCdlAtqCEl7!+DYl5"BBUl+%a4nl-(O2;l4*b;Il-,m;!l6.YB*l,1K:.l32":Nl332+.l48h+Nl8;10~lE<N>ll?<[AdlA>r2Sl<?/=5lICX-(l)Eo*mlLE|0HlIH&&9l,I+:_l5Jf8tl@Ls40l>NT2Il8S:B*l>_]/9lCas(~l@bF02lDc~?6l*d*8MlBe4:ClBhc?7l.huA3lCl2<>lBnq>DlAo,1Gl7rYBol8ro=ilK!:&.l+"iBhlD#h3~lH%&IYl/%H.ClE)pE?l4,kDal6/I4al10^0rl32E)5lK8|.ol*::1Cl*;P3nl@<37gl3=T)Yl8>b/.lF@S*4l+AU0:l1Dg34lKE5-IlKF(3}l,Js).l*Jy(dl0K+?"lANd-ilBT[%gl=U>Adl-V(-yl+X2/Ll.e:8*l/eI//l+eN2#l3f4,zl-hlF?lJif<tl,j)Enl1jxB6l*lHAEl4tU7_lLt|0KlM&"Hdl-&^?El3*a7Fl9/N?,l.4>4DlH5(4dlL5U:3l+5[9<l06P=6lA6W:0l,8<*Nl28m5dl29]*_lL;q3%l3;|6WlK<g.~l*=.4{lJ=e:qlG?/6-l1AO5+l,BH5slKEj5JlLKb;Vl@OM?xlEP8C>l-Zr:PlN]R/Tl,ci-Bl+el;Ml-g7ALl+gE7(l/hw-_l-j@A]lJkN=el,nF7/lGo{9%lMqM@9l*r/0Yl?s**DlBs3F]l0"62TlM)s6+lM-r=ll-0?46lK1{4,l)3t1Wl/8A1?lL97#&l1=+/YlM?%62l7?C/rlKB6*al1CA?pl@Eg8{lNG-/Jl.N-?Ql4PT.,lGQ%=ylBRO-dl@T>1?l,WY/=l+X<?0lLY6*/l0Z,A/l0^R5fl1_=:yl.b2=]l2nF9wl4q4Del=%;4Ml@(:3Ql.-/7|l+.#6llB.mIsl?01<!l40W41lB6#EYlF6X.]lB6e4FlK7s6ul78A.qlB8x/gl+9S0.l*<n1Rl)=62>l@=E*;lG>G=Xl,@)9ol6C)/qlACr,glDJP5nlBTn,Cl,Ut7*l1X~?,lHZ^+|l,_j;~lFb}<9lAd/EPl@gx>1l<mk([lAn_)hlJo[,ll4r&.Cl-(X@[l1(a>pl,(~E4l=.+1^lN7<7xlB:U5olG<&F6lC>_D8l1>k&-l+?qEKl9@199l,Fe/gl-IZC3lBLb1glNNf/%l.PG)=l7PZ<!lATMIAl:TmB%l8X+12l0Xi95l1Z087l,[}6ml/^F=xl@bW.Al0bb2plBdM1NlFdZ>(lLg>6?l2i5?Tl.k:87lNl<1|lNm[7Yl-s3*!lAsX>KlB#SGal/%Z:@l5)s<jl8*>8vl8+d9jl7-C9ylC1C;ml31]:gl333AplA4mDxlP5#37l-:F1Gl*;8,ZlJ<42clC<e10lAA-6ulDCI=_l/Dz5/lGIO."lMI[,NlOIg%/l4N_A(lDO09RlKT}?fl4VV3=lLW9%bl,Zo-xl+[b*sl1bI8ll?d"=5lHfA1Ql1fY6sl/h~-Wl1k_DAl/lM.XlEp!>8l,rZ)7l7*E6Mm8+i69mA/k@~m=3Z3Cm65g#.m97&+[m179/rm)9|2jm3;p1sm*=g8+m-CW7Gm4GB3zm>MW9.mAMc0sm@Oj&>m-O{9GmBTx0rm2U,"Pm@U;"TmFV-BTm/V6,;m:V=)Rm7W+FGmH^+DBm-^R;<m7b_H8mEe3;fm/e9:8m-gc/Qm7hM+BmKnG8pmJrq1!m=!v0"mH#MA]m+(H"2m@*0C}m9/Q<Rm,/UA1m+/u8Lm.2]Agm-2g02mI4q=Vm.9X4im,<A3km,<DA;mL>3,3m+>43Fm*>5*Sm1?mBsm@B[2FmMEF([m.EL,GmNG3CWmDK_<hmIL>1NmDQG+Hm,Y~3jm=]B.7m.^J=?m-ep0Fm-fF2zmFiM4nm;jR=<m9m08<m2mB7=mJpO/^m.qa1HmFs<(}m*si4,mB!K/TmC"c,=m4%w@Cm9*R&zmG-I#Km3.n+mmC0J97m-1A#3m>2888m.4;AJm65S;.m-5Z5am(7<85mB8-::mM?###mA?(1rm.?x,{mN@X>6m1CW9[mKF<8xm.Gx,Gm2Sz.|m+UM<qmFY"0cm-Y_Dem@Yv)}m-aU7cm7br.Fm,d1CqmDfG:_mAgw6qmGjS).m1kR%hm9lD<nm3!:ExmB*:;AmN.a#Xm@/C;Em-3;@Mm/4s6wm+9m9}mH9u<9mJ:o&Am6<M,5m;?K+3m9@s:Mm1C(1EmCDO;tm)JM)*m2LSCEmML_;^m/M/7HmMPxC,m,T571m-TH1ZmGTIAom7V#;Vm@]e=GmA^S:[mA_M++m+cJ>,m4d!2:mEg0@#m,g[</m4i+;im?ip=hmCj!@;m+jjASm5l7A}mCp~3tm-qg+bmIr,A{m6r6D4m3r;:wmHsc7Mm6"m8Tm-%A@ym-(4C|mJ(B0Cm4)L?<mB,}1Fm61;Dhm+4~6|m)53=em18k)zm,:HFgmH:t1Fm*<D2[m*<E,0m,=93dm4H!0ym,Kv@%mMOS7Mm.Op-kmKP00[m.Q|#ymFXm8vmM[f<%mH]tBsmJ^!)%m*^Y/im._C;Vm@a!A-mLba,QmFcY4im9d.;#mCdG<qm+gk3|m/hqE7mLio9{mKk#;>mMkA0>mBmH?Qm-m};Dm-n^=Jm,!/8um3!C,+m7#_2~mG&16lm6(_)OmF(a.nm-)8B=m,)XAymA.37om@0#.%m90y5&mB6y9qm>7P7Um.7{8/m990?imH9608mD;H3Cm4;yAem+=9*xm*@76TmC@g*lm7DW1Ym3D~*,m+G[/Pm4H1<Nm/M(:mmJMp+;m0Ni+.m,P?5mm@Q@Bzm,T)1Km-Ua,2m0Xa%wmD^"<,m2et*xmIe|-Bm1gD52m+h?Dmm8hR>Pm@jo11m7lA<Fm3ly2Sm5muCGm+p.Gzm-tN3mmK!(,1m?!i@.m4%j4om6-d*;m^.S/)mG0|87m4275Pm*3G3<m@3H3Cm>3{14mD5d5_m)7(A^m-7T1zm69#2rm>;09cmA>u3+mB?I<Cm4@>,hm8D&+pm-DXB}m7FD4<m8H4?)mIId/TmAK}=Jm0LH/3m,Mf:/m-Mq)Xm4Q=:~m>U,6|mKVS(_mNW[:/m/aS7um4b=4Am-bU8Em,bk-AmGcd(Sm2el3_m-f9BFm7gK:dm?hiDpm,lG4pm1n"6&mE"GBlm,"a6.mL#@*Km0*F:GmL+^?=mI+{6qm7.%2tm5.W>Qm./Q,Nm@1=CrmC1U:/m31u;mm22p2;mK6=:7m/7B(@m-7X0|mB9).km+9i>9mG;1,Xm+?]57m-@]Djm3@oA0mDAa2ZmABW8omBCBFFmDCn,VmCD",ym+KU8=m4KqFYmEPF<MmMRX(5m+T,?~mITq:^m@Tr29mAV:E*mGV@4:mBXg.pm3Y4;3mD^7+EmD^Q@2mCa-1ym,a@>2mEeh3wmHo1@Tm-p5CWm@pY:8m;qG5um?qO,Bm2ts"hmB#})%mL,4(qm@1c>Xm,2]=Cm-4|.3mN6*2tm-8n/tm):B:WmN<T.Rm+>9<am>>gDum?AP2xm-C(:_mEEV@2m8GF>VmBI-CHmAI}>(m6JI>jm6L8&omBPE1-m1PX;Jm-Q6&WmOX+@Lm+XSH)m.[0=[mN[w*3m+_*<Hm;cO?Cm3dQ.Pm4erB[m-gs:Vm+gs=^m<hQ0~m?i2A}m4kt+2m1m"14m2mC@/m.p@?nm*qJ?*m,t.(cmI!zDbm?#c83m?+Y5:mI+b0@mA,#;Km--S=Mm/.U4OmC/ED@mP1t)-mA3o1ymE5dC,mN7F21mM8X/nm*9m/{m/:*<^m8:j8_mE;QA(m4=M)TmL?+7MmL@1.hm*A7C)m.B9,jm?Bm2cm0EAEMm0F_F6mGFj(fm-HI)im+I?:ImHLn3xm5OpHNm<PU+vmKQE&|mKSNC?mLSXA|mLSe.)m+Sl@dmKT9,Lm.Ux)Mm,VfE;mAWq*jm-X<(Tm,X}<7mKZ_7;m4Zw*!m+[b1Km5]iHnmK^l4VmF_z.nm?a"Hkm7aB5zm@ba*7mAbs3dm.c+Dvm,gX&]m1m2Ckm1n&CWm:nh;Am4t0#OmCt=4CmB(65Jn:(_4On6*aCsnE-)5>nB0z>MnI3LBhn/4M/!nA5Q/4nC7T</n18X=kn=99HAnK9c6en39g6Pn+9y8sn2:h1dn+:|<|n0;7=5nM;|4dnM?7/5n*@g2znHBe/wn.D?=XnBHI+2nGKO-0n2M|)Xn3N(AOnJOg<>n/UL-}n+UW10nBUm&InpXi42n-YcC;n-^%:[n._-B{n-g&9[n8gc(.nBi|/}nLj%IBn-kN(lnEkVBvn+l*B!n+lV>2n4n[<xnFo=5mn?oBD{nFs"+MnMs3@Sn-(T*Qn?)J<9nE,(C9n+,j;*nJ.a-Rn1.n9*n,/U<Ln,/}AnnB1N8Dn?206=n+3%3Dn85[/^nC7a;Gn,8+/Cn+8J,=n,8X3.nC9/=Kn-<T.Pn,=;5ln5?Y?+n.AQ4:n@F-,~n)IW7bn7Ly-*n;Mg=.n.O%9VnKOP,WnCOd5rn5QX;on-TA1*n-THA9n7UR(+n;W.AGn4X-)Un/YM*hn@Z);ynM[m<anA]e-4n,]{*JnA^#)Rn,^i<Gn/_n0jn1b42nn:bf:jn.c+6yn.cI(_n@em9un6f1+3n3g:*ln?gB5,nNhcC?n/iQ#"nCk#+Zn7lC-un,o#E)nNoc3~n@on7}n7p+!vnAq[9Zn3tY5!nD!p4tn+"H7Jn>%nCzn-1d>Tn53%5hn:57:pnN5A7Gn)9m35nJ;)4PnK;d=0n4<V?RnN=Y)On+>A,]n:>L/-nABH)8n0ByG&n8E&8#nEFh8(nDHG-0nNI?1Vn.Kh.Bn*O5@*n1Q6,Wn*Qa1Kn7UH,+n?W!C0n.ZC6On>ZX7yn-^!8|nF_[8Cn6bh4Yn5kD=yn8lpB-n,m2;Pn3rP-snDro?On6tH79n0tR9)nN!93@nC!h"-nO##DHn3(hDLn-)%>;n8);38n2+f/?n:,0:Gn--b=(n+.C>Ln-/t>]n,1P"sn42-B}n/2L:Vn32k5-n+4t8tn+5-2[n66;9-n?7^Aon/7c>;nN8B)Yn-8{75n-9o6tn5:L:HnD:^9&nK;58knL;z0"n)<:1!nB<O.un*=))Yn6=+(=n,=hD.n5@_)Xn+A^,^n)E*+Pn0K=H+nBLa*KnLM!.0n-N{-Zn7T7:DnHTc4CnAWl+3n+X+)[n4X4.{nCY**_n4[F-rn0^EJ@n2^{,Wn-_S)]nAc01kn-dd<Fn/iUAEn*je3#nClQ2=nJms;Hn+nx9WnMog&Bn5te7#nJ"1>?nM(,0;nB*T<gn6+a8Sn?+v4vn7-tCdn:.s?sn0/UEyn425)&nB3J:Bn+3T<@nC3V<Vn-5Y%ZnO6K94n?7A0Fn.8(2Bn*9<7-n+;g3zn6;h1Gn+;t4Jn9<_:!nN?_+bn*@7#AnM@Y.GnKB+3NnGB6CYnKCq)lnHF"?_n/FjCen,H6/nn.HK8lnDL@.Cn,N?61n1Nq97nBPV(^n5W,1rnBXR?0n9Yv.gnC[^&Zn+aJ<mn0b{;&n-e)19nIez7Jn/gE?7n<ix3InAl{6-nCnJBin+nj;on+ob5xn,o{<znFq?@zn3qu-knB!.=#n;!=D[n,#T,Jn:%%;;n-%{?En++iEZnL,@I,nG,u;Xn5/~Cun10}2Nn04/5*n,5>68nD7>/-n.:(2Mn.:g-wn*;.6/nM;YC=n+;fBSnM<l.~n3=P:QnG>m;ZnD?U6Rn-@y3Hn7A&)LnEC<*<nCCV8OnNDs&gn-ED*Sn7G/5#n0I(9TnII1+4n7Ib=3n2K|BonHT81rnATK=Cn.WA;,n1Y;=Nn.^X9/n.ch,on?ge,}n3gv:ln9np2un*o;4~nDpGGhnMq>4In+%w<_nJ*k*VnL*y@5n3+d8fnB-2,VnG.e(7n,/d2CnM1Z1MnK4bG<n-5o-{n+6x-6nB9T+CnL;:.On*E=</n7Ga-;n,OC>WnHOV+Gn.PO0Jn6Ps15n-WvCHn@_!G%n8a{30nLbK=]n.eW6znCh"Bnn6hHDNnKl28]nNr)+gn7rj@CnKsi@tn,t|>On8()FZn7,u1inH.dAcn,/&7/n?/iE)n134/9n/7F/En*8P*-nG8g/2n=8m>6n1=),Xn*?=-4n*H{*En-Kp2DnBLFC[nMO=-7n1OlG+nNQM,^nDUN<WnFVd3?nBVu.,nOW.2AnCXE7~nA^&28n@_m70n.c75;nLcO1Kn.cR87n.cp4pn9dS7Gn1ez<PnAhm:{nKpD/|nBq"??nAqB?}nDsR#mn;#AEdnB%WDcn8).;{n<,D;)nE5g<}n,7^<InC7k62n?7n5~n*;W5an4<87hn-=p/lnF>=,8n*A{3jnBB&+Tn6D0/WnEI<Dgn5JkCWnCMdDGn6QA,Rn,S3,hn3SlC!n-U.0jn0Yb8Tn-ZBACnBZM-Cn,^1Afn/^H#%nMaJ<mn0f|?Sn+hb@(n.jmB<n4k.CXn,kb.(n6l"6!n*nR9Sn,ooHQn0r7-Nn7!W5pn@!Y45nA&^0.nM)T=3nM*3-AnE+O>bnC+m0=n7--4lnC-|,FnF0uJ:n53*>9n23Y"bn@4-;on0:}2Cn,;0<SnL<31Qn0E:<]nEFQ?In9Ic)Jn+M>,hnKN.C#n1O.#VnBO1,.nBR]:FnOSG&{nAUj13nDW0B5n>X52An-Z_/]n:[C-Un:^Q-rn._W/CnDaB51n1c3,Cn2d&Arn6eT2ynBem;InLew7_n-hC45n7lZ;ynHn+EQn,pO;An?pv@vn4,(BvoD0;5loA1O5?o+2L;Yo-:0A<o+;#<Do5A18[oCAl-4o+Ap.^o>D/8~oDG*)oo-G,4noBJS00o8Kh9<o2P]EGo.Td/YoJUN-No+W+C-oCW^C?o2c12@o:e!B*o:ea@^o?pF-}o.qe7aoHrH9LoAtX3poF!{A_o+#bG0oA)":jo,*F2AoA,SAHo?//5CoA1R6}oG2hB,o-3o6)oE52-vo25I,loH7m:}o28eCxo@:N:doN;A-7o+;|5@o7=I8|o4>M,no)@K0Lo@A|%Fo-Bc3SoEBi/)oGD9G5oDD{??oGGb3soKL{;soFM209oERd2qo-SR+=oCSS*ko7TL<?o9WK7Uo;Wk,/o.Xo1go-X{-so2Z|@FoK[>2Mo;]z*-oC_}5yoLaZ-no3a[%/oFad%]o6du-co+fj@<oMha21oAi*0]oCjG1;o,q<:hoDsZFxoOtI?,o=!0EcoB&8FzoV&J6uo:)p3Yo@1r9Oo.5k8bo,6J1vo.6i5}oD8N6ao.9+C]o-9j:Yo*;A@+o1;P19oM<!+>oA<v.Vo+=e*|o*=f<^oABe>NoBG"/{o.I+.ZoKMY/YoHMl?Ao0Q@+0o-Rf1;o7S3(EoKX%1Fo,]G()oB^gG,oA_1-Po0b^<>o+g_4lo9hUA/o6h~?Ao*jN46oCl25~o?o+=CoD"%>!o-"h>MoD#4;fo>%,5DoK(K"Vo9+-3Xo/+D<Zo5-+0io=0aF;oL1?(zo,2:=Jo,4@78o:6"2%o/7>4fo47q2PoG7{.fo08G6lo88aAEoJ8m8*oA9:FzoE9I7to,:2AEoC>JCToA>y10o5?P?KoC@u,6oBBc*%oOEPF<o2G^3DoMHXB!oCLl%koCM&5do.M]D{o1O]5woJOlA8oAPv@/o1S^-ko+Ty4RoFU).ToFU["1o,V#6voK[a1IoM_V/;o+bo<9oKbp%VoAdmB_oCe4=loNg82joAgj<Qo*kCFto5mF3mo2o9Ceo@p/?qo0p76_oApW04oGr60ioG"/=to+#&:Fo*#9)lo8)K?=oM)^;boB)b7co9*u3*oF+02ToF+;=_o9,E<Yo,,}@.oJ-HE8o-0E;&o30k:roK4>6Ko66o9UoC6w7Ho1<D8>o9<n.Vo+=/+koC>mCpo5>z+Io-?@E{o@?T8(oB@<9co/A)&goNA*>2o/E[>So0FK*<o*H5@YoLIM(.oDJf(yo1K0&[o+K8;jo2M~)Wo1N(-4o:OV80o/Q3>doNRI6no7TD.roHVL&ooAWd=:o9X~@HoJYW-9oCZ]&oo+]X7;o-^h+toCa61Xo.cW6lo0ce;>o-d7?Po+dR&fo8f*<wo?f8.,o/fNC6o7fs8co1i>CLo,im"yoOjs3Jo1l*?Po7q2I|oHrNGPo-s{4GoAt!8Zo/!8Dqo2#;6%oC#L.MoD#g1]o@(8?<o,(;;,oL*z+^o10];uo91w:<o44E5_o@6f>&o06|B+oE7<@Uo4:/96o+;.4loL;H7ZoB;o/Ho*<-5#o8<{2!o)=i.eo0?z,/o)@n?yo5BX(3o-C?={oMC~8@oNF,>5o/GQ+fo0Hf7DoBJD:3o3L%6oo0O*+go-QM78o1Sl;)oCT<.OoHTl:6o,Ua;7oIVTDNoJXb1io,^3+ho.bT0Eo7fmFHo.gf8voLi>?,o5r8-}oL)#7oo@*N-ro@+Q/>oB+f?Zo7--<to0.-="o>.n>to+/V8QoA/W0No//d7(oE1TCUo/1W;[oN2CE<o-3j71oF7q:*o(:2>Oo?;"18o*;J8Xo8>7CzoH?_8Mo8?qBeoDBY)2oCBi/xo2Dv5/o.E,.%oEF0-+o?G?FRoAGJ72o6GK8EoFKc)"o2L7*NoLMI6^o>Mz*loGNt:hoJNu?Uo3O&(<o.O.){oCPH,bo+PdHBoAQ==Do1SN;zo5TE(5o+TX(oo:T|8"oMU*DEo/XX.Xo5Y//aoA[+9zo-[A*/oM[s:#o-[t.Ro5]f/7oC]z.goC_X7=oLcYBko+d-1ro-d;:+o2e0,{o?eLCnoNef0OoGg.,JoOg8A_o*hA<uo+h^Ero9in<;o@j/CUoNj827o.k>HDo,q/@@o.qF?9o5r9@bo6sV6fo3#b8[oC%SDVo7&c5Mo5&f(doL(#13oH)19Lo3,L/%o?-_I,o0-c-/o63m/zoD51>^o05U6boL6f;Fo*8b4ioH8e0po*9R/yo79X8wo*<V2]oD>n<Ao,>z5@oN?S.Do+?f90o/@X,:o*Ai,No,Br1xo-G%6VoMMgISo-N~&Lo5P:4)o-PcIFoAPw?Uo@P|+po3Q[+no@U"#roBZ/DQo.Z^<}o5g]A2o1jmAyoBktH-oLn))9o5o^5GoApa:7oCrX--oB!J2!o0"qC5oB%~6PoI,^.Lo6,^2#oB-&9HoM-hAeo@.!0Yo4.M0yo@.e8Eo@/},WoE0D07o.46=8o35C:Ho/5z7*o36:CMo06W*>o:7:,}o77S;yoN8{97oK:S=Ro9;?BXoF<ECFoC<JApo1<Z<-oL<xEToEAtG6o1DK)Wo2E]6,o,Ef)}o3GG)UoBI34:o7Ji0aoKN0%{oCNP&-o-Qr*QoERh.ko/Sy:"o2W#:Wo4WM-eo-XKBioKXp7joJXq8IoAYGAvoHZP.go,]109o3]g)goI^:*hoC_?3fo-_m3Oo-bk6ko0c-29o1cj>=o*dU+aoFd^3Ro-d~={o,fe>6o/k/.JoCk6BqoAlJ?0o.n~:Vo@p^@8oApk?joKtL4loDtZ6>oB!j17oL"cDAo-"}6uo6#P-Qo3(M.toB)%?JoA)2+qo0*?6Xo@,UF?o;.6Avo60p9}o.1f)FoL25G.o35%=xo.9+Dao?9t.zo1:h>UoK;#.to*;p;Po4=)/2o,>|;*o1?::1o1B#>ro1ID@Xo7IO5:oIIj&}oAL.2)o=S!8po.WXC@oI[M+Eo,]?,0oQ^1>eo-^i3To4_S-zoLaC/!o9i@2so.k>8@o8mODto3nP%+o5pWB|o@qi5{oA%P@4p0&&.Xp3(A:tp2,1F)p0.w<Jp//g@jp31>5VpC1L@=p@1x2bpE2%/*pA3c?ip56:7:p<6V4~p/6l1xpC9&4&pL:C5/p,;2-lp*;64^pD;y/xp*<%*wpM<^7mp,>c44p<?,(^p@?]1%p5@n3=pLAO<xp:AO>Sp9Bp4!pKCh.gpFC~+]p*E:<7p:FpE}p^G26?pKGC):pPGs7!pEIY:gp*Iy+"pNJ{>DpDK<)LpOKC(Gp9KS7IpCLG4Ip.MP?gp8Nt4dpKQI"]pIW7)cp7WA%+p,X(2cp-Y<&vp0[@-JpN[d/"pD]F/lp.]S.Ip9_p7"p/b]#2pDdf,;p-gb.[pAhy@.pNjx3kp2o~0}p4sY3ZpHsqGgp/t:Eqp,tI=Hp1tr)"p/"4#lpI)2BTp5)t6xp>*D<DpH.I&Xp53&Gtp34e2|p85n5Tp)6L7}pH6W;Hp8:<7mpB:M:zpK:Q9%p0:g+LpA;4+ApC=y+ipE>#<%pN>q*.p+?-3bp0?m>=pC@VA)pF@X=>p>A}AGp.C*.}pCC4EzpLFP)ypOIW/dp=Lk(up2PG-4p@Pf-mpAPi-_p,Qe(<p4R5+Up,S@74p0Ut,@p1Zn+4pFaq2Mp-aqF<pBdP2fpDhk:"p3i>I#p@jn@}p-m!A*pHmK3fp1mN:<p9n;DypNoF4&pCrh2}pL%:Ehp-%x7TpK&.:Xp+&];TpO(^=bpA)n:!pM,l8sp7-X9]p,-~?gp./25hp?/{:rp41f;8p52_?Qp93;=5p44*47p95f9LpM6&5Op66D6+p:6N7Kp@6m9-p,7v3?p*?(-Pp*D3Cip?EC-hp,F_#;p,NG:mp@Ol6gp1Py<ep7Q,Dap@UD0/p+V{B}pEYF3dpK]c?[pA^}8GpF_2*6p?aXC)p@fV1lpBh-6qpAiu@_pEkh.wp@l&9OpMlEHup@ll/Lp.nX1&p*o"<TpKp?1apAqo2Dp@r*;dp2!BC~p;#]8Pp@&m@_p7(S:^pC+}3jp6-x>1pA.d,Mp/.sC6p/2i5&p:3E7,p+4h0xp-5r=Op07,AtpJ;j5fp?;t1xp+=Z,{p*?@,dp*@V@ApFAq>dp>Dx-gpFF1)|p3G!)cp2J*.gpJNh)dp6Pe>kp>Qh8}p/UV.Ep>Ul>)pLWb:)pF[c,4p?]#.fp/].3+pA]R3ipC^50Gp-^<.opCa;/#pDa_>Jp.dA(4pAf)&lpNfE9Pp?fZ:)p+k!8ap3mA>upanx6(pApY*9pJrc@<p1srGKp?!L5&pB"Q1@pA#D)ZpG%8>TpA%UBapJ*aCkpB*y%]pC,".Mp?0)4?p32v;2pE2y?{p@4W>[p14|5/p,5E@6pC5s66p36e76pH7q2upB7r5wp/969up.;*1|pK;U7&p,<U.^p,=i:_p-BA)>pBC@*gp+G@&=p-G^?#pMHg(^p6MG*Qp,Mu.3p+ND6:pCR~+3pCSG.DpBV:Dlp,ZgH7p6Zp0ap/[=ASpH[H(zp.]S<<pH^H*Cp,_x0Zp+ay6Ap?b:9bp.ci5cpLd&>Tp?f_B8p:gq;-pIip:Rp*j!%)p6jR5hp6jeGtp@l<4ypKpd,Qp9q40Jp?s5<Xp,sm#xp?su91p1#6-&pD)oEIp.*>4jp5+E7(p0+P:Bp81B2GpM1^;ap.4#DXpI6;:Qp,7x.<p08:9lp3:]<%p,:s3Fp.;P1"p*>D,fp+>nG+pL@M-^p+EHAipAEr(Gp/Er@9p0KZI1pMLa-fpKM12zp3N#4Hp.N;GjpBNc;dp5OO*Yp2PO*5pDPf*Fp+Q/87p?QN*qp=SM<yp2T];:p>W<:Up?Ws,TpDXS/up6[{71p9]a:qp-^|BQpB_a/<p,c6BYp,de3Fp-f5AzpLf~<^pAg(4XpFk{CGpJmV4ypNnB8Op+ot>*pJ';
const dg = (i) => A.indexOf(S[i]);
export const STARS = Array.from({ length: S.length / 6 }, (_, i) => {
  i *= 6;
  return [
    (dg(i) * 90 + dg(i + 1)) / 20,
    (dg(i + 2) * 90 + dg(i + 3)) / 20 - 90,
    dg(i + 4) / 10 - 1.5,
    dg(i + 5) / 20 - 0.5,
  ];
}); // brightest first
export const FIGS =
  'And 1p 1j 69 1i,mi fm kt 69 ks js 9c,js gz bi,1j ca q7 is 8s,gz 17e|Ant po je s5|Aps bq ux i7 ce|Aqr b6 wj 4e 4k cg 9j f2 af mu 9r,4e jq,4k h6,9j zr,dv mu 10o|Aql 39 b a6 63 cm 6w 4r b 6w 7h|Ara 6i 92 ax 5g fh 3y 3x|Ari 93 1d 2w co|Aur 15 5 5q 33 r 2y 15 a9 5 51 9u|Boo pe 31 2 8o 53 7u 7m 29 2 b5,53 h8 qa f1 h8|Cae 1cb ni 1ar qs|Cam n9 et ix rs m6 hk,ix xe qt|Cnc iy dk u1 eu,dk 89|CVn 2i7 if|CMa 1b 0 4z 11 7s m 4y,2g 11,0 lr g4 fq lr|CMi 7 49|Cap k5 55 y6 gm gh az 41 9x jh fu k5|Car 5m 1 s 6d 3c 6g 71 1u 13 7l w 18 1u,3c so 1ey rx de b4 6g|Cas 6s 30 1r 1z 22|Cen cy 2r d2 1s 23 2n 7o 77 1h 27 5i,77 3f,k 23 a,d2 e0 1cn|Cep hn 79 2h i9 ha 73 fl 7z 5x 61 2h,61 7z|Cha f4 g7 23d ie 12v g7|Cir fk 5r os|Col c3 5e 2x cc,5e dp|Com ki i3 ld|CrA 114 i8 ga g2 rg wx 2hf su|CrB gt 9k 1v bh ry gu 17r|Crv ep 50 2s 4j 2z 50|Crt vc zz 8k fs o5 1dc fd vs 1it,8k fd|Cru i 3l,c o|Cyg 5w 2j 1y 43 ap bd,j 1y cw 54|Del ex 9e ay 1i0 nd 9e|Dor iw 6f al kv tp al vn 6f|Dra ad 20 3m 127 ad 58 hu 5o 3b ek 6e 9m c5 bl,hu 8g,58 c0|Equ d8 ol vh|Eri 3i eg dc ez 4l n7 82 a7 cs id o9 fp 9y iv hq bf dw 8d h5 rb iu 47 g3 ic 8j 9t 8|For ba nq up|Gem 6h 44 56 mo n g fc 7y eh 17 6u,7y 8q|Gru gb 7w 1m gi u 1m,e3 z4 om 4w|Her ah 3j 3p 7q hh d5 i6 s8,3p d6,7q 5l,cf gy 5l d6 5h 7d 9z by,3k 3j|Hor c1 1yd 1rb 1lb 1fb 17h|Hya 6y lc jz nt gr 6y 5a cu cx 1c g6 95 bo 5b 8a jn 4p 65 n2|Hyi 3q 68 gc fn uo 42|Ind 5d ps 9n mm mh 5d|Lac n5 aq l6 r0 q5 pk l6 r1 n5,q5 pj gw|Leo l 7p 1e 2o 1q 6q l,1e 7g cp 4n|LMi p1 w4 b8 hg p1 qi|Lep uf a2 8e 2q 6c 5t 3o 8u am,lp 6c jl|Lib 66 3g 2u d4 91 9l,3g d4|Lup e1 u6 8p 5y 32 26 78 j8 6x 3n 7c hs,5y 3n|Lyn nj la se io dq bk 5j|Lyr l3 s0 4 l3 hx 67 85 l3|Men 1d3 1jc 244 1rg|Mic 13l 1f5 zq vw um 13l|Mon di ls gx an e8,gx oq m9 od ty|Mus 9d fe 35 52 96 bx 35|Nor wh o7 el tv wh|Oct k7 gn ae k7|Oph 6n ak 3h 1n 5u bm 3a 5z 2m 2e,5u 2m jp ht ot rd,3h 2e 6a jf|Ori mw m8 tb ns ge 9 q ta,ob a1 9o 5s l8 ta fb to zt,6 6t 21 q 70 9 v 1k,v t 21|Pav 19 7e 8h hw lg kq 97 em e2 7e ho|Peg ji 4h 2f 1i 3t 2k hi 7a 87 2a,2k 2f 81 e4 b0 gv|Per bs 3w e5 4c as 4x kb y 4f ar db f3 b7 1o sd 6k uq 3ej 1o,ik gd do 4x,f3 fz ef|Phe 2c 6j 75 da dh 6j cn 2c|Pic 62 pa c2|Psc ub pm wl ub tw 98 it bj sc np 115 1la j2 ng ey go jb 1bm a0 16i p6 16j go,a0 ou|PsA hb h hj o8 jr pi li 1a4 pi hb|Pup 5m 37 ts bb 6r hf 3u 1t w,6r mj dj ts|Pyx 1t dz 9p eo|Ret 6p nh r3 br 6p|Sge mf 9q 80,mg 9q|Sgr 59 z 38 3s bz,ds dt 2t 5p 3s,gg m0 vg s1 1a3 12b 1g 5p 38 4o z 2t 6o 1g ao 48 131 d7 q2,ao 86 12a 1g|Sco 4b 24 2p,24 4d f 3r 25 4v 9b 6m 14 4q 2b p|Scl jt s2 mv m4|Sct c9 hv vf uj c9|Ser 2e 8c 6n y1 60 sv|Sex or 1cl 1k5 1d8|Tau 4m d 74 9f at 88 r,9f 76 ab d0,ab 94 jk|Tel q1 7v g1|Tri 7b 4s es 7b|TrA 16 3v 45 16|Tuc 46 eb lj i1 p8 pu 46|UMa 6l 10 28 2d 6l x 1x 12,2d 9w 7t b9,9w 4t 57,4t 7i,10 9g 6v b3 28,28 qv 5n 5f,8n 5n|UMi jo 16e 4u 1l jo hm lf 1a|Vel 18 2i 84 34 c4 90 1w w|Vir f0 8v cv 3d m1 e fi ck,40 72 3d,m1 6z i5 ac|Vol ec av lb dy b1 lb ec|Vul xq no rh ua pf'
    .split('|')
    .map((f) => [
      f.slice(0, f.indexOf(' ')),
      f
        .slice(f.indexOf(' ') + 1)
        .split(',')
        .map((s) => s.split(' ').map((k) => parseInt(k, 36))),
    ]);
export const NAMES = {
  '0': 'Sirius',
  '1': 'Canopus',
  '2': 'Arcturus',
  '3': 'Rigil Kentaurus',
  '4': 'Vega',
  '5': 'Capella',
  '6': 'Rigel',
  '7': 'Procyon',
  '8': 'Achernar',
  '9': 'Betelgeuse',
  '10': 'Hadar',
  '11': 'Altair',
  '12': 'Acrux',
  '13': 'Aldebaran',
  '14': 'Spica',
  '15': 'Antares',
  '16': 'Pollux',
  '17': 'Fomalhaut',
  '18': 'Mimosa',
  '19': 'Deneb',
  '20': 'Toliman',
  '21': 'Regulus',
  '22': 'Adhara',
  '23': 'Castor',
  '24': 'Gacrux',
  '25': 'Shaula',
  '26': 'Bellatrix',
  '27': 'Elnath',
  '28': 'Miaplacidus',
  '29': 'Alnilam',
  '30': 'Alnair',
  '31': 'Alnitak',
  '32': 'Regor',
  '33': 'Alioth',
  '34': 'Mirfak',
  '35': 'Kaus Australis',
  '36': 'Dubhe',
  '37': 'Wezen',
  '38': 'Alkaid',
  '39': 'Avior',
  '40': 'Sargas',
  '41': 'Menkalinan',
  '42': 'Atria',
  '43': 'Alhena',
  '44': 'Alsephina',
  '45': 'Peacock',
  '46': 'Polaris',
  '47': 'Mirzam',
  '48': 'Alphard',
  '49': 'Hamal',
  '50': 'Algieba',
  '51': 'Diphda',
  '52': 'Nunki',
  '53': 'Menkent',
  '54': 'Alpheratz',
  '55': 'Mirach',
  '56': 'Saiph',
  '57': 'Kochab',
  '58': 'Tiaki',
  '59': 'Rasalhague',
  '60': 'Algol',
  '61': 'Almach',
  '62': 'Denebola',
  '63': 'Navi',
  '64': 'Muhlifain',
  '65': 'Naos',
  '66': 'Aspidiske',
  '67': 'Alphecca',
  '68': 'Suhail',
  '69': 'Mizar',
  '70': 'Sadr',
  '71': 'Shedar',
  '72': 'Eltanin',
  '73': 'Mintaka',
  '74': 'Caph',
  '76': 'Dschubba',
  '77': 'Larawag',
  '78': 'Men',
  '80': 'Merak',
  '81': 'Izar',
  '82': 'Enif',
  '83': 'Mula',
  '84': 'Ankaa',
  '85': 'Phecda',
  '86': 'Sabik',
  '87': 'Scheat',
  '88': 'Aludra',
  '89': 'Alderamin',
  '90': 'Markeb',
  '91': 'Aljanah',
  '92': 'Markab',
  '93': 'Menkar',
  '94': 'Saik',
  '95': 'Alnair',
  '96': 'Zosma',
  '97': 'Acrab',
  '98': 'Arneb',
  '100': 'Gienah',
};
export const CONS = [
  ['And', 'Andromeda', 0.8, 43, 1],
  ['Ant', 'Antlia', 156, -36, 3],
  ['Aps', 'Apus', 240, -74, 3],
  ['Aqr', 'Aquarius', 337.5, -5, 2],
  ['Aql', 'Aquila', 291, 8, 1],
  ['Ara', 'Ara', 258, -56, 3],
  ['Ari', 'Aries', 42, 22, 1],
  ['Aur', 'Auriga', 82.5, 37, 1],
  ['Boo', 'Boötes', 223.5, 35, 1],
  ['Cae', 'Caelum', 73.5, -42, 3],
  ['Cam', 'Camelopardalis', 84, 72, 2],
  ['Cnc', 'Cancer', 128.3, 27, 2],
  ['CVn', 'Canes Venatici', 192, 43, 2],
  ['CMa', 'Canis Major', 97.5, -26, 1],
  ['CMi', 'Canis Minor', 109.5, 5, 2],
  ['Cap', 'Capricornus', 315, -22, 2],
  ['Car', 'Carina', 144, -66, 1],
  ['Cas', 'Cassiopeia', 354, 55.5, 1],
  ['Cen', 'Centaurus', 199.5, -40, 1],
  ['Cep', 'Cepheus', 337.5, 71, 2],
  ['Cha', 'Chamaeleon', 189, -81, 3],
  ['Cir', 'Circinus', 217.5, -67, 3],
  ['Col', 'Columba', 85.5, -39, 3],
  ['Com', 'Coma Berenices', 193.5, 24, 3],
  ['CrA', 'Corona Austrina', 282, -40, 3],
  ['CrB', 'Corona Borealis', 238.5, 32, 2],
  ['Crv', 'Corvus', 186, -19.5, 3],
  ['Crt', 'Crater', 174.8, -15, 3],
  ['Cru', 'Crux', 193.5, -62, 2],
  ['Cyg', 'Cygnus', 307.5, 50, 1],
  ['Del', 'Delphinus', 309, 6, 3],
  ['Dor', 'Dorado', 76.5, -64, 3],
  ['Dra', 'Draco', 268.5, 64, 2],
  ['Equ', 'Equuleus', 320.3, 11.5, 3],
  ['Eri', 'Eridanus', 52.5, -18, 1],
  ['For', 'Fornax', 40.5, -28, 3],
  ['Gem', 'Gemini', 107.3, 23.5, 1],
  ['Gru', 'Grus', 342, -41.5, 3],
  ['Her', 'Hercules', 253.5, 35, 2],
  ['Hor', 'Horologium', 51, -52, 3],
  ['Hya', 'Hydra', 150, -22, 2],
  ['Hyi', 'Hydrus', 34.5, -72, 3],
  ['Ind', 'Indus', 318, -55.5, 3],
  ['Lac', 'Lacerta', 342, 47, 3],
  ['Leo', 'Leo', 159, 15, 1],
  ['LMi', 'Leo Minor', 157.5, 30, 3],
  ['Lep', 'Lepus', 88.5, -25, 3],
  ['Lib', 'Libra', 231, -26, 2],
  ['Lup', 'Lupus', 228.8, -35, 3],
  ['Lyn', 'Lynx', 121.5, 49, 3],
  ['Lyr', 'Lyra', 279, 30, 2],
  ['Men', 'Mensa', 82.5, -80, 3],
  ['Mic', 'Microscopium', 316.5, -37, 3],
  ['Mon', 'Monoceros', 114.8, -6, 2],
  ['Mus', 'Musca', 195, -73, 3],
  ['Nor', 'Norma', 243, -52, 3],
  ['Oct', 'Octans', 300, -80, 3],
  ['Oph', 'Ophiuchus', 258, 3, 2],
  ['Ori', 'Orion', 84, 13, 1],
  ['Pav', 'Pavo', 297, -62, 2],
  ['Peg', 'Pegasus', 334.5, 16, 1],
  ['Per', 'Perseus', 66, 45, 1],
  ['Phe', 'Phoenix', 16.5, -43, 2],
  ['Pic', 'Pictor', 82.5, -50, 3],
  ['Psc', 'Pisces', 19.5, 15, 2],
  ['PsA', 'Piscis Austrinus', 333, -29, 2],
  ['Pup', 'Puppis', 111, -46, 2],
  ['Pyx', 'Pyxis', 132, -24, 3],
  ['Ret', 'Reticulum', 55.5, -61, 3],
  ['Sge', 'Sagitta', 291, 18, 3],
  ['Sgr', 'Sagittarius', 292.5, -34, 1],
  ['Sco', 'Scorpius', 249, -38, 1],
  ['Scl', 'Sculptor', 1.5, -33, 3],
  ['Sct', 'Scutum', 282, -12.5, 3],
  ['Ser', 'Serpens Caput', 232.5, 5, 3],
  ['Ser', 'Serpens Cauda', 280.5, 3, 3],
  ['Sex', 'Sextans', 157.5, -7, 3],
  ['Tau', 'Taurus', 54, 15, 1],
  ['Tel', 'Telescopium', 277.5, -54, 3],
  ['Tri', 'Triangulum', 27, 34, 3],
  ['TrA', 'Triangulum Australe', 240, -67.5, 2],
  ['Tuc', 'Tucana', 348, -64, 3],
  ['UMa', 'Ursa Major', 165, 48, 1],
  ['UMi', 'Ursa Minor', 226.5, 68, 2],
  ['Vel', 'Vela', 143.3, -46, 2],
  ['Vir', 'Virgo', 199.5, -4, 1],
  ['Vol', 'Volans', 111, -73, 3],
  ['Vul', 'Vulpecula', 295.5, 21, 3],
];
// how bright the Milky Way is, 0 to 5, for every degree of galactic longitude and of latitude from -45 to 45
export function milkyWay() {
  const M =
      '~~!~~!~~!~~!~~!~~!~~!~~!~~!~~!~~!~~!~~!~~!~~!~~!~~!~~!~~!~~!~~!~~!~~!~~!~~!~~!~~!~~!~~!~~!~~!~~!~~!~~!~~!~~!~~!~~!~~!~~!~~!~~!~~!~~!~~!~~!~~!~~!~~!~~!~~!~~!~W!*)~~!~~!***~~!~{!"~+*)~~!~u!~0*~~!~q!"~1*)~N!"*)~~!~?!"~4*~2!"*!!*~9!***)~~!~=!~,*+~-*~/!~/*)")!!!")~+!~(*~|!"*)~.!~&*)~*!~,*1110~-*~,!"~9*~(!"~**)~(!"***!~(*~5!"*~G!)~/!~(*)"*)~(!"~)*~(!~-*~&10+0~+*~+!~;*!!"~-*~&!~/*~4!***)~+!")~,!"*~.!***~-!"~-*~(!~+*)!!"~**+1178871011*0~)*!"*!"~>*!~.*)!!~1*"*~1!~(*~*!**)~+!**)~,!"***)~)!"~0*)!!~.*!!~)*+111~&87~(1~/*+*+~<*0~-*)"~,*)!~)*)~0!~)*)~&!"***)~)!**+*)"*0!!"~)*)!!!~B*)**0***+1~&8?9>7281270+~)*+0*0+*+*0~1*00~(*+1+10~5*!!!~)*)~/!"~+*!!!"~&*)~&!~(*+~&*)"**+0~?*+~)*+0**10+**189???@EE?8>82100*+1***10~(1+111~,*+0+00***+~*1+00~0*~&!***!***~/!"~-*)~**)~**+**0~)*1~A*+*10*+1**+~&128??E?FFFE??88701+880*+2127280287100~**+111**+111212~&100~0*~&!*)!!***)~*!")~?*+1*10~,*0~+*+10~2*11*~)1+*117189?@F@~&F?>8880*89>7*~(1282~&871~+*11***+1102888111+~/*0*)~)!~)*~(!~E*110~+*1***+***+2870~&*++~(*1~&*+2711881**181889FE@~&FE>8820*8@?711881*209>8>887~+*0***+1181~&8711+~/*0*)~)!~**"~D*1**0110~+*10**+20*+2880***+1+1+*1110***18789811***+1102F??FFE9>18986+8@?8187810,02718870~/*+20~*811~**+~**)~)!~L*1**110~&*0~&*20**+1***+8?>~&*2*287~&1*121889?>0~(*+10+?9?FD8+81219>*1@D1*7*200~(*00***)!~,*+27+9728?8871***0~-*~*!*)!***1***+~A*+*117110*+0~&*+0~**+8??6*772)+881*110011219F=~&*!!*1*+1*9>~&128021)+9D0+7*+~&*)"~(*)"~-*,971187888701+0+1+0~+*)~)!*)!"+11~F*1287117+11~-*+**+8@?=1871)!#7*0+10~(*196+26**!"~(*20+11*277*0)**7**0)")!"*!!!**"~&*7010~(*,77*0271100~&*+100"~,*~(!*!!!"*+0~E*+127117271~1*2898?971)!"**+*10~&!**,1++00*)"**"*)+*+0***+701***1+**!!!"***+)!"***+7717870***27+)0+10+0)!"***10*"~,*)~+!"~/*0~7*+~&*+~(1271~1*17388811/!"+*+010!!"*)!"*++10+***!!~&*+810*+0*0~)*)!!"***0*)!**0+2>821870**+87*)!*+***)~(!"*!"~,*)~,!~I*+~+10~.*+11728110110*1*10~+*!*+***20+*"**1**2>1721~+*!!~&*+*1**)**129?871881**110*)!"*1***)~/!~(*~-!~J*+~*1~0*0**110***10*++0~(*++1*)!~&*200*+1*80!287887~**!!"***+1+11~&*119?888>88**01***!"~&*0**~=!"~J*1*0+0~2*+~,*0***10~(*+20*")***1+0+8>180)19~&80~(*)!!**0*180*10***01~*81**11***)!~&*0**~>!"~C*"~**0*0~@*+1~(*+1~&*"~(*+9?8707+8298700***)!!"**~&1***0***01182818711+0*+1**!***0***~@!~=*!")~&!~/*"~I*)!!**!+9>9=,1*19>810***")"~&*+711+~**+01+~)1***+1+*)!~(*)~B!"~2*!~&*)~-!"~+*)!!!*~&!"~7*"~**+**!!!"**+8>?01+*09?>80**)!!"~&*+10~1*+1**+***+11*)!!"*"*~D!"~0*)!!!")~/!"~)*)~.!"~0*!***)!~+*1)~&!***,9>810+798870+~&!~(*++*)"~7*11**)~(!)~E!"~.*)~7!~(*~1!~,*)!)!!**!!"~+*~(!"*+188810,18821*)~&!*++1~&*)!~;*~M!~-*)~L!"~)*)~-!~(*)~*!***+2887*12810*)~(!~**)!!!~&*!!"~.*)!!**~N!~,*~P!***)~2!*~+!~&*~&1+1811*)~)!~**)~-!**)**!!"*~U!"~**)~n!~(*10*+110**~*!~&*)~n!"~)*~o!~0*~+!"**)~s!**)~o!~.*)~-!*)~u!*~p!~-*)~~!~u!"~+*)~~!~w!~+*~~!~x!~**~~!~y!"~(*"~~!~z!~&*)~~!~|!"**~~!~~!~~!~~!~~!~~!~~!~~!~~!~~!~~!~~!~~!~~!~~!~~!~~!~~!~~!~~!~~!~~!~~!~~!~~!~~!~~!~~!~~!~~!~~!~~!~~!~~!~~!~~!~~!~~!~~!~~!~~!~~!~~!~~!~~!~~!~S!',
    out = new Uint8Array(360 * 90);
  let j = 0;
  for (let i = 0; i < M.length; i++) {
    let n = 1,
      c = M[i];
    if (c === '~') {
      n = A.indexOf(M[i + 1]);
      c = M[i + 2];
      i += 2;
    }
    const v = A.indexOf(c);
    while (n--) {
      out[j++] = Math.floor(v / 6) * 51;
      out[j++] = (v % 6) * 51;
    }
  }
  return out;
}

/* ---------- engraver's lettering, single line. Baseline 0, capitals 14 up. A cx cy rx ry from to is an arc in degrees ---------- */
const SK = {
  A: [12, 'M0 0L6 -14L12 0M2.2 -4.8L9.8 -4.8'],
  B: [8.9, 'M0 0L0 -14L4.8 -14A4.8 -10.6 3.4 3.4 -90 90L0 -7.2M4.8 -7.2A4.8 -3.6 4.1 3.6 -90 90L0 0'],
  C: [12, 'A7 -7 7 7 -44 -316'],
  D: [11, 'M0 0L0 -14L4 -14A4 -7 7 7 -90 90L0 0'],
  E: [7.8, 'M7.8 -14L0 -14L0 0L7.8 0M0 -7.3L6.8 -7.3'],
  F: [7.4, 'M7.4 -14L0 -14L0 0M0 -7L6.4 -7'],
  G: [13.8, 'A7 -7 7 7 -44 -360L8.4 -7'],
  H: [10, 'M0 -14L0 0M10 -14L10 0M0 -7.2L10 -7.2'],
  I: [0, 'M0 -14L0 0'],
  J: [6, 'M6 -14L6 -3.8A2.5 -3.8 3.5 3.8 0 160'],
  K: [9.2, 'M0 -14L0 0M8.8 -14L0 -5.2M3.2 -8.2L9.2 0'],
  L: [7.2, 'M0 -14L0 0L7.2 0'],
  M: [14, 'M0 0L1.8 -14L7 -2.4L12.2 -14L14 0'],
  N: [10.4, 'M0 0L0 -14L10.4 0L10.4 -14'],
  O: [14, 'A7 -7 7 7 -90 -450'],
  P: [8.6, 'M0 0L0 -14L4.5 -14A4.5 -10 4.1 4 -90 90L0 -6'],
  Q: [14, 'A7 -7 7 7 -90 -450M8.8 -4.4L14 .6'],
  R: [9, 'M0 0L0 -14L4.5 -14A4.5 -10 4.1 4 -90 90L0 -6M4 -6L9 0'],
  S: [8.5, 'A4.4 -10.5 3.7 3.5 -30 -270A4.4 -3.5 4.1 3.5 -90 148'],
  T: [10, 'M0 -14L10 -14M5 -14L5 0'],
  U: [10, 'M0 -14L0 -5A5 -5 5 5 180 0L10 -14'],
  V: [11, 'M0 -14L5.5 0L11 -14'],
  W: [17, 'M0 -14L4.3 0L8.5 -13L12.7 0L17 -14'],
  X: [10, 'M0 -14L10 0M10 -14L0 0'],
  Y: [10, 'M0 -14L5 -6.6L10 -14M5 -6.6L5 0'],
  Z: [9.4, 'M.4 -14L9.2 -14L0 0L9.4 0'],
  a: [9.6, 'A4.8 -4.8 4.8 4.8 0 -360M9.6 -9.6L9.6 0'],
  b: [9.6, 'M0 -15L0 0M0 -4.8A4.8 -4.8 4.8 4.8 180 540'],
  c: [8.2, 'A4.8 -4.8 4.8 4.8 -44 -316'],
  d: [9.6, 'A4.8 -4.8 4.8 4.8 0 -360M9.6 -15L9.6 0'],
  e: [9.6, 'M0 -4.8L9.6 -4.8A4.8 -4.8 4.8 4.8 0 -312'],
  f: [5.4, 'M6 -14.7Q2.6 -15.4 2.6 -11.4L2.6 0M0 -9.4L5.4 -9.4'],
  g: [9.6, 'A4.8 -4.8 4.8 4.8 0 -360M9.6 -9.6L9.6 .4A4.9 .4 4.7 4.6 0 150'],
  h: [8.2, 'M0 -15L0 0M0 -5.4A4.1 -5.4 4.1 4.2 180 360L8.2 0'],
  i: [0, 'M0 -9.6L0 0M0 -13.6L0 -13.5'],
  j: [2, 'M2 -9.6L2 1.6Q2 5 -1.4 4.8M2 -13.6L2 -13.5'],
  k: [7.6, 'M0 -15L0 0M7 -9.6L0 -3.6M2.6 -5.9L7.6 0'],
  l: [0, 'M0 -15L0 0'],
  m: [14, 'M0 -9.6L0 0M0 -6A3.5 -6 3.5 3.6 180 360L7 0M7 -6A10.5 -6 3.5 3.6 180 360L14 0'],
  n: [8.2, 'M0 -9.6L0 0M0 -5.4A4.1 -5.4 4.1 4.2 180 360L8.2 0'],
  o: [9.6, 'A4.8 -4.8 4.8 4.8 -90 -450'],
  p: [9.6, 'M0 -9.6L0 5M0 -4.8A4.8 -4.8 4.8 4.8 180 540'],
  q: [9.6, 'A4.8 -4.8 4.8 4.8 0 -360M9.6 -9.6L9.6 5'],
  r: [4.8, 'M0 -9.6L0 0M0 -5.2A4.1 -5.2 4.1 4.4 180 292'],
  s: [6.8, 'A3.5 -7.2 2.9 2.4 -28 -270A3.5 -2.4 3.2 2.4 -90 150'],
  t: [5.4, 'M2.7 -13.4L2.7 -2.4Q2.7 0 5.4 -.2M0 -9.4L5.4 -9.4'],
  u: [8.2, 'M0 -9.6L0 -4.2A4.1 -4.2 4.1 4.2 180 0L8.2 -9.6M8.2 -4.2L8.2 0'],
  v: [8.4, 'M0 -9.6L4.2 0L8.4 -9.6'],
  w: [13, 'M0 -9.6L3.3 0L6.5 -9L9.7 0L13 -9.6'],
  x: [7.8, 'M0 -9.6L7.8 0M7.8 -9.6L0 0'],
  y: [8.6, 'M0 -9.6L4.4 -.4M8.6 -9.6L2 5'],
  z: [7.2, 'M.2 -9.6L7 -9.6L0 0L7.2 0'],
  0: [9, 'A4.5 -7 4.5 7 -90 -450'],
  1: [3.4, 'M0 -11.4L3.4 -14L3.4 0'],
  2: [8.8, 'A4.3 -9.9 4 4.1 190 395L0 0L8.8 0'],
  3: [8.4, 'A4 -10.5 3.6 3.5 205 450A4 -3.7 4.4 3.7 -90 152'],
  4: [9.4, 'M7 0L7 -14L0 -4L9.4 -4'],
  5: [8.6, 'M7.6 -14L1.6 -14L.9 -8A4 -4.7 4.6 4.7 228 512'],
  6: [9, 'M7 -14L.8 -7A4.5 -4.5 4.5 4.5 212 572'],
  7: [8.6, 'M0 -14L8.6 -14L2.6 0'],
  8: [8.6, 'A4.3 -10.6 3.5 3.4 -90 -450M4.3 -7.2A4.3 -3.6 4.3 3.6 -90 270'],
  9: [9, 'M2 0L8.2 -7A4.5 -9.5 4.5 4.5 32 392'],
  '.': [0, 'M0 -.1L0 0'],
  ',': [1, 'M1 -.4L0 2.4'],
  ':': [0, 'M0 -8L0 -7.9M0 -.1L0 0'],
  ';': [1, 'M1 -8L1 -7.9M1 -.4L0 2.4'],
  '!': [0, 'M0 -14L0 -4.4M0 -.1L0 0'],
  '?': [7, 'A3.5 -10.5 3.5 3.5 190 420L3.5 -4.4M3.5 -.1L3.5 0'],
  "'": [0, 'M0 -14.6L0 -11'],
  '’': [1, 'M1 -14.6L0 -11.4'],
  '‘': [1, 'M0 -14.6L1 -11.4'],
  '“': [4, 'M0 -14.6L1 -11.4M3 -14.6L4 -11.4'],
  '”': [4, 'M1 -14.6L0 -11.4M4 -14.6L3 -11.4'],
  '"': [3, 'M0 -14.6L0 -11.4M3 -14.6L3 -11.4'],
  '-': [5, 'M0 -5L5 -5'],
  '–': [8, 'M0 -5L8 -5'],
  '—': [11, 'M0 -5L11 -5'],
  '(': [3.4, 'A9 -6 9 9.6 238 122'],
  ')': [3.4, 'A-5.6 -6 9 9.6 -58 58'],
  '/': [7, 'M0 2L7 -15'],
  '+': [8, 'M0 -5L8 -5M4 -9L4 -1'],
  '#': [9, 'M2.4 0L4.4 -14M6.4 0L8.4 -14M.4 -4.6L8.6 -4.6M1 -9.4L9.2 -9.4'],
  '&': [11, 'M11 0L2.8 -9.6A4.8 -11 2.7 3 150 385L1.4 -6.4A4.2 -3.7 4.2 3.7 220 60L10.6 -6'],
  '*': [6, 'M3 -14L3 -8M.4 -12.5L5.6 -9.5M.4 -9.5L5.6 -12.5'],
};
const cut = {};
export function glyph(ch, step = 12) {
  // -> [advance, [[x, y], ...] per stroke]
  const key = ch + step;
  if (cut[key]) return cut[key];
  const g = SK[ch];
  if (!g) return null;
  const out = [];
  let cur = null;
  for (const [, c, n] of g[1].matchAll(/([MLQA])([^MLQA]*)/g)) {
    const v = n.trim().split(/[ ,]+/).map(Number);
    if (c === 'M') out.push((cur = [[v[0], v[1]]]));
    else if (c === 'L') cur.push([v[0], v[1]]);
    else if (c === 'Q') {
      const [x0, y0] = cur.at(-1),
        k = Math.max(2, Math.round(72 / step));
      for (let i = 1; i <= k; i++) {
        const t = i / k,
          s = 1 - t;
        cur.push([
          s * s * x0 + 2 * s * t * v[0] + t * t * v[2],
          s * s * y0 + 2 * s * t * v[1] + t * t * v[3],
        ]);
      }
    } else {
      const k = Math.max(2, Math.round(Math.abs(v[5] - v[4]) / step));
      for (let i = 0; i <= k; i++) {
        const a = ((v[4] + ((v[5] - v[4]) * i) / k) * Math.PI) / 180,
          p = [v[0] + Math.cos(a) * v[2], v[1] + Math.sin(a) * v[3]];
        if (!i) {
          if (!cur || Math.hypot(p[0] - cur.at(-1)[0], p[1] - cur.at(-1)[1]) > 0.6) out.push((cur = [p]));
        } else cur.push(p);
      }
    }
  }
  return (cut[key] = [g[0], out]);
}
