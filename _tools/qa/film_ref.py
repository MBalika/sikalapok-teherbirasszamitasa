"""A mintapélda-filmek számainak független újraszámolása (a verify.py képleteivel, nem a film kódjával): REF[név]() → {kulcs: érték}.
A film.py a film vals értékeivel veti össze; SHOWN: a levezetésben és a filmben kiírt (kerekített) értékek, amelyekre a film értékének kerekednie kell
(egész szám = 0 tizedes, a tizedesek száma a kiírásé)."""
from math import *
def N(phi):
    if phi <= 0: return 1.0, 2 + pi, 0.0
    t = tan(radians(phi)); Nq = exp(pi * t) * tan(radians(45 + phi / 2)) ** 2
    return Nq, (Nq - 1) / t, 2 * (Nq - 1) * t
def drained(Bp, Lp, gp, q, phi, c, Hk=0, Vk=1, alpha=0, strip=True):
    Nq, Nc, Ng = N(phi); t = tan(radians(phi)); sg = sq = sc = 1.0
    if not strip: r = Bp / Lp; sg = 1 - 0.3 * r; sq = 1 + r * sin(radians(phi)); sc = (sq * Nq - 1) / (Nq - 1)
    A = Bp * Lp; f = Hk / (Vk + A * c / t) if Hk else 0; m = 2 if strip else (2 + Bp / Lp) / (1 + Bp / Lp)
    ig = (1 - f) ** (m + 1); iq = (1 - f) ** m; ic = (iq * Nq - 1) / (Nq - 1); a = radians(alpha); bq = (1 - a * t) ** 2; bc = bq - (1 - bq) / (Nc * t)
    tw = 0.5 * gp * Bp * Ng * sg * ig * bq; td = q * Nq * sq * iq * bq; tc = c * Nc * sc * ic * bc
    return dict(Nq=Nq, Nc=Nc, Ng=Ng, sg=sg, sq=sq, sc=sc, f=f, m=m, ig=ig, iq=iq, ic=ic, bq=bq, bc=bc, tw=tw, td=td, tc=tc, RkA=tw + td + tc, Rk=(tw + td + tc) * A, Rd=(tw + td + tc) * A / 1.4, Bp=Bp, A=A)
def mp1():
    r = {}
    for B, sfx in ((1.1, ''), (1.3, '2')):
        Gf = (B - 0.3) * 0.5 * 17; Gb = B * 0.6 * 25; Gk = 220 + Gf + Gb; Vd = 1.35 * Gk + 1.5 * 70; d = drained(B, 1, 18, 17 * 0.8 + 18 * 0.3, 24, 12)
        if not sfx: r.update(d); r.update(Gf=Gf, Gb=Gb, Gk=Gk, Vd=Vd, q=19.0)
        else: r.update(Vd2=Vd, RkA2=d['RkA'], Rd2=d['Rd'], Gk2=Gk, tw2=d['tw'])
    return r
def mp2():
    Gk = 220 + 0.8 * 0.5 * 17 + 1.1 * 0.6 * 25; Vd = 1.35 * Gk + 1.5 * 70; q = 17 * 0.8 + 18 * 0.3; tc = (2 + pi) * 150
    return dict(Gk=Gk, Vd=Vd, q=q, Nc=2 + pi, tc=tc, td=q, tw=0, RkA=tc + q, Rk=(tc + q) * 1.1, Rd=(tc + q) * 1.1 / 1.4)
def mp37(eq=0.3, hsign=+1, deep=False, alpha=0):
    """MP3–MP7: hsign = +1, ha a vízszintes erő nyomatéka a külpontos teherével ellentétes (MP3), −1, ha azonos irányú (MP5)"""
    Gf = (1.3 - 0.3) * 0.4 * 18; Gb = 1.3 * 1.0 * 25; Gk = 250 + Gf + Gb; Vd = 1.35 * Gk + 1.5 * 170; Vk = Gk + 170; Hk = 30
    e = abs(hsign * Hk * 1.0 - 170 * eq) / Vk; Bp = 1.3 - 2 * e
    if deep: q = 18 * 1.1 + 18 * 0.3; gp = 10 + (18 - 10) * (1.4 / Bp - 0.5)
    else: q = 18 * 0.8 + 9 * 0.3 + 10 * 0.3; gp = 10.0
    d = drained(Bp, 1, gp, q, 26, 30, Hk, Vk, alpha=alpha); d.update(Gf=Gf, Gb=Gb, Gk=Gk, Vd=Vd, Vk=Vk, eabs=e, q=q, gp=gp); return d
def mp8():
    Gf = (2 * 1.5 - 0.16) * 0.4 * 18; Gb = 2 * 1.5 * 1.2 * 25; Gk = 1000 + Gf + Gb; Vd = 1.35 * Gk; e = 100 * 1.2 / Gk; Bp = 2 - 2 * e; q = 18 * 1.0 + 9 * 0.5 + 10 * 0.1
    d = drained(Bp, 1.5, 10, q, 32, 0, 100, Gk, strip=False); d.update(Gf=Gf, Gb=Gb, Gk=Gk, Vd=Vd, eabs=e, q=q); return d
def mp9():
    Nq, Nc, Ng = N(30); a = 0.5 * 10 * Ng; b = 19 * 1.65 * Nq; Rk = 255 * 1.4; D = sqrt(b * b + 4 * a * Rk); Bp = (-b + D) / (2 * a)
    return dict(Vd=255, Rk=Rk, q=19 * 1.65, Nq=Nq, Ng=Ng, a2=a, b2=b, Bp=Bp, Bneg=(-b - D) / (2 * a), B=Bp + 0.04)
def mp10():
    """elcsúszás: a levezetés kerekítési láncával (a földnyomási szorzók három tizedesre, a tervezési teher a kiírt E_a,k-val)"""
    s = lambda z: 18 * min(z, 1.0) + 9 * max(0, min(z, 1.5) - 1.0) + 10 * max(0, z - 1.5)
    E = lambda K1, K2: (K1 * (s(0.4) + s(1.0)) / 2 * 0.6 + K1 * (s(1.0) + s(1.5)) / 2 * 0.5 + K2 * (s(1.5) + s(1.6)) / 2 * 0.1) * 1.5
    Ka1 = round(tan(radians(30)) ** 2, 3); Ka2 = round(tan(radians(31)) ** 2, 3); K01 = round(1 - sin(radians(30)), 3); K02 = round(1 - sin(radians(28)), 3)
    EaX = E(Ka1, Ka2); Ea = round(EaX, 2); Er = E(K01, K02); Hd = 1.35 * Ea + 1.5 * 100; tgd = tan(radians(28)); Rd = 320 * tgd / 1.1; Rpd = Er / 1.1
    return dict(Ka1=Ka1, Ka3=Ka2, Kr1=K01, Kr3=K02, EaX=EaX, Ea=Ea, Er=Er, Hd=Hd, tgd=tgd, Rd=Rd, Rpd=Rpd, sum=Rd + Rpd)
def mp11():
    Ka = round(tan(radians(29)) ** 2, 3); Kp = round(tan(radians(61)) ** 2, 3); s1 = 19.5 * 2.05; s2 = s1 + 10.5 * 0.95
    EaX = Ka * (s1 + s2) / 2 * 0.95 * 1.45; Ea = float(round(EaX)); Er = Kp * (s1 + s2) / 2 * 0.95 * 1.45; Hd = 1.35 * Ea + 1.5 * 250; tgd = tan(radians(2 / 3 * 16)); Rd = 490 * tgd / 1.1; Rpd = Er / 1.1
    return dict(Ka1=Ka, Kr1=Kp, EaX=EaX, Ea=Ea, Er=Er, Hd=Hd, tgd=tgd, Rd=Rd, Rpd=Rpd, sum=Rd + Rpd, sa1=Ka * s1, sa2=Ka * s2, sr1=Kp * s1, sr2=Kp * s2)
def mp12():
    Gf = (1.5 - 0.3) * 0.5 * 17; Gb = 1.5 * 0.6 * 25; Gk = 200 + Gf + Gb; q = 17 * 0.8 + 18.5 * 0.3; d = drained(1.5, 1, 18.5, q, 26, 8); VG = 1.35 * Gk; Qmax = (d['Rd'] - VG) / 1.5
    d.update(Gf=Gf, Gb=Gb, Gk=Gk, q=q, VG=VG, Vd=VG, Qmax=Qmax, Qa=180.0, Vd2=VG + 1.5 * 180); return d
def mp13():
    r = {}
    for B, sfx in ((1.3, ''), (1.4, '2')):
        Gf = (B - 0.3) * 0.5 * 17; Gb = B * 0.6 * 25; Gk = 200 + Gf + Gb; Vd = 1.35 * Gk + 1.5 * 70; q = 17 * 0.8 + 18.5 * 0.3; tc = (2 + pi) * 80; d = drained(B, 1, 18.5, q, 24, 15)
        if not sfx: r.update(Gf=Gf, Gb=Gb, Gk=Gk, Vd=Vd, q=q, Nc=2 + pi, tc=tc, td=q, tw=0, RkA=tc + q, Rd=(tc + q) * B / 1.4, RdD=d['Rd'], RkAD=d['RkA'], twD=d['tw'], tdD=d['td'], tcD=d['tc'], NqD=d['Nq'], NcD=d['Nc'], NgD=d['Ng'])
        else: r.update(Vd2=Vd, Rd2=(tc + q) * B / 1.4, Gk2=Gk, RdD2=d['Rd'], RkAD2=d['RkA'])
    return r
def mp14():
    """az első ellenőrzés a talp alatti kavicsra, a második a 2 : 1 hajlással szétterülő teherre a puha réteg tetején (fiktív alap)"""
    Gf = (1.6 - 0.3) * 0.4 * 19; Gb = 1.6 * 0.6 * 25; Gk = 240 + Gf + Gb; Vd = 1.35 * Gk + 1.5 * 80; d = drained(1.6, 1, 19, 19 * 1.0, 35, 0); s0 = Vd / 1.6; Bs = 1.6 + 1.0; d2 = drained(Bs, 1, 18, 19 * 2.0, 16, 4)
    d.update(Gf=Gf, Gb=Gb, Gk=Gk, Vd=Vd, q=19.0, s0=s0, sz=s0 * 1.6 / Bs, Bs=Bs, q2=38.0, Nq2=d2['Nq'], Nc2=d2['Nc'], Ng2=d2['Ng'], tw2=d2['tw'], td2=d2['td'], tc2=d2['tc'], RkA2=d2['RkA'], Rd2=d2['Rd']); return d
def mp16():
    Gf = (1.6 * 1.8 - 0.16) * 0.3 * 18; Gb = 1.6 * 1.8 * 1.2 * 25; Gk = 800 + Gf + Gb; Vd = 1.35 * Gk; e = 80 * 1.2 / Gk; Bp = 1.6 - 2 * e; q = 18 * 0.3 + 19 * 1.2
    d = drained(Bp, 1.8, 19, q, 32, 0, 80, Gk, strip=False); tgd = tan(radians(32)); RdS = Gk * tgd / 1.1
    d.update(Gf=Gf, Gb=Gb, Gk=Gk, Vd=Vd, eabs=e, q=q, Hd=120.0, tgd=tgd, RdS=RdS, uB=Vd / d['Rd'], uS=120 / RdS); return d
def mp15():
    Nq, Nc, Ng = N(28); Rk = 300 * 1.4; w = 0.5 * 18.5 * 1.0 * Ng; k = 18.5 * Nq; D = (Rk / 1.0 - w) / k; Da = 1.1
    return dict(Vd=300, Rk=Rk, Nq=Nq, Ng=Ng, w=w, k=k, D=D, Da=Da, Rd=(w + k * Da) * 1.0 / 1.4)
def mp17():
    B = 1.5; Vk = 220 + 60; e = 95 / Vk; lc = 3 * (B / 2 - e)
    return dict(Vk=Vk, e=e, b6=B / 6, b3=B / 3, smin=Vk / B * (1 - 6 * e / B), strap=Vk / B * (1 + 6 * e / B), lc=lc, smax=2 * Vk / lc, Bp=B - 2 * e)
def mp18():
    """kétirányú külpontosság: a kisebbik hatékony oldal a szélesség, az alaki tényezők a hatékony oldalak arányával, a ferdeség a két erő eredőjével"""
    Gf = (2.2 * 1.8 - 0.16) * 0.3 * 18; Gb = 2.2 * 1.8 * 1.2 * 25; Gk = 1000 + Gf + Gb; Vd = 1.35 * Gk; eB = 90 * 1.2 / Gk; eL = 50 * 1.2 / Gk; Bp = 2.2 - 2 * eB; Lp = 1.8 - 2 * eL; r = min(Bp, Lp) / max(Bp, Lp)
    Nq, Nc, Ng = N(32); H = hypot(90, 50); f = H / Gk; m = (2 + r) / (1 + r); sg = 1 - 0.3 * r; sq = 1 + r * sin(radians(32)); ig = (1 - f) ** (m + 1); iq = (1 - f) ** m; q = 18 * 0.3 + 19 * 1.2
    tw = 0.5 * 19 * min(Bp, Lp) * Ng * sg * ig; td = q * Nq * sq * iq; A = Bp * Lp
    return dict(Gf=Gf, Gb=Gb, Gk=Gk, Vd=Vd, eB=eB, eL=eL, Bp=Bp, Lp=Lp, A=A, r=r, Nq=Nq, Ng=Ng, sg=sg, sq=sq, H=H, f=f, m=m, ig=ig, iq=iq, q=q, tw=tw, td=td, RkA=tw + td, Rk=(tw + td) * A, Rd=(tw + td) * A / 1.4)
REF = {'mp10': mp10, 'mp11': mp11, 'mp9': mp9, 'mp1': mp1, 'mp2': mp2, 'mp3': mp37, 'mp4': lambda: mp37(deep=True), 'mp5': lambda: mp37(hsign=-1), 'mp6': lambda: mp37(eq=0.5), 'mp7': lambda: mp37(alpha=5), 'mp8': mp8,
       'mp12': mp12, 'mp13': mp13, 'mp14': mp14, 'mp15': mp15, 'mp16': mp16, 'mp17': mp17, 'mp18': mp18}
S3 = {'Gf': 7.2, 'Gb': 32.5, 'Gk': 289.7, 'Vd': 646.1, 'Vk': 459.7, 'Nq': 11.85, 'Nc': 22.25, 'Ng': 10.59}
SHOWN = {
  'mp10': {'Ka1': 0.333, 'Ka3': 0.361, 'Kr1': 0.5, 'Kr3': 0.531, 'Ea': 10.08, 'Er': 15.1, 'Hd': 163.6, 'tgd': 0.532, 'Rd': 154.7, 'Rpd': 13.7, 'sum': 168.4},
  'mp11': {'Ka1': 0.307, 'Kr1': 3.255, 'Ea': 19, 'Er': 201.6, 'Hd': 400.65, 'tgd': 0.1883, 'Rd': 83.9, 'Rpd': 183.3, 'sum': 267.2, 'sa1': 12.27, 'sa2': 15.33, 'sr1': 130.12, 'sr2': 162.59},
  'mp9': {'Rk': 357, 'q': 31.35, 'Nq': 18.40, 'Ng': 20.09, 'Bp': 0.56, 'B': 0.60, 'Bneg': -6.31},
  'mp1': {'Gf': 6.8, 'Gb': 16.5, 'Gk': 243.3, 'Vd': 433, 'q': 19, 'RkA': 490, 'Rk': 539, 'Rd': 385, 'tw': 76, 'td': 182, 'tc': 232, 'Vd2': 440, 'RkA2': 504, 'Rd2': 468, 'tw2': 90, 'Gk2': 248, 'Nq': 9.60, 'Nc': 19.32, 'Ng': 7.66},
  'mp2': {'Gk': 243.3, 'Vd': 433, 'q': 19, 'Nc': 5.14, 'tc': 771, 'RkA': 790, 'Rk': 869, 'Rd': 621},
  'mp3': {**S3, 'eabs': 0.0457, 'Bp': 1.209, 'q': 20.1, 'gp': 10, 'f': 0.0562, 'iq': 0.891, 'ig': 0.841, 'ic': 0.881, 'tw': 54, 'td': 212, 'tc': 588, 'RkA': 854, 'Rk': 1032, 'Rd': 737},
  'mp4': {**S3, 'eabs': 0.0457, 'Bp': 1.209, 'q': 25.2, 'gp': 15.3, 'iq': 0.891, 'ig': 0.841, 'ic': 0.881, 'tw': 82, 'td': 266, 'tc': 588, 'RkA': 936, 'Rd': 808},
  'mp5': {**S3, 'eabs': 0.176, 'Bp': 0.948, 'q': 20.1, 'iq': 0.888, 'ig': 0.836, 'ic': 0.877, 'tw': 42, 'td': 211, 'tc': 586, 'RkA': 839, 'Rk': 795, 'Rd': 568},
  'mp6': {**S3, 'eabs': 0.120, 'Bp': 1.06, 'q': 20.1, 'iq': 0.889, 'ig': 0.838, 'ic': 0.879, 'tw': 47, 'td': 212, 'tc': 587, 'RkA': 846, 'Rk': 897, 'Rd': 641},
  'mp7': {**S3, 'eabs': 0.0457, 'Bp': 1.209, 'iq': 0.891, 'ig': 0.841, 'ic': 0.881, 'bq': 0.917, 'bc': 0.909, 'tw': 49.3, 'td': 194.6, 'tc': 534.5, 'RkA': 778, 'Rk': 941, 'Rd': 672},
  'mp8': {'Gf': 20.4, 'Gb': 90, 'Gk': 1110.4, 'Vd': 1499, 'eabs': 0.108, 'Bp': 1.784, 'A': 2.676, 'q': 23.5, 'Nq': 23.18, 'Nc': 35.49, 'Ng': 27.72, 'sq': 1.63, 'sg': 0.64, 'sc': 1.66, 'm': 1.46, 'f': 0.09, 'iq': 0.872, 'ig': 0.793, 'ic': 0.866, 'tw': 126, 'td': 774, 'RkA': 900, 'Rk': 2408, 'Rd': 1720},
  'mp12': {'Gf': 10.2, 'Gb': 22.5, 'Gk': 232.7, 'VG': 314.1, 'q': 19.15, 'Nq': 11.85, 'Nc': 22.25, 'Ng': 10.59, 'tw': 147, 'td': 227, 'tc': 178, 'RkA': 552, 'Rk': 828, 'Rd': 591.4, 'Qmax': 184.8, 'Qa': 180, 'Vd2': 584.1},
  'mp13': {'Gf': 8.5, 'Gb': 19.5, 'Gk': 228, 'Vd': 412.8, 'q': 19.15, 'Nc': 5.14, 'tc': 411.33, 'RkA': 430.48, 'Rd': 399.7, 'NqD': 9.60, 'NcD': 19.32, 'NgD': 7.66, 'twD': 92.1, 'tdD': 183.9, 'tcD': 289.9, 'RkAD': 565.9, 'RdD': 525.5,
           'Gk2': 230.35, 'Vd2': 416.0, 'Rd2': 430.5, 'RdD2': 573.0},
  'mp14': {'Gf': 9.88, 'Gb': 24, 'Gk': 273.88, 'Vd': 489.7, 'q': 19, 'Nq': 33.30, 'Ng': 45.23, 'tw': 687, 'td': 633, 'RkA': 1320, 'Rd': 1509, 's0': 306.1, 'Bs': 2.6, 'sz': 188.4, 'q2': 38, 'Nq2': 4.34, 'Nc2': 11.63, 'Ng2': 1.91,
           'tw2': 44.8, 'td2': 164.7, 'tc2': 46.5, 'RkA2': 256.0, 'Rd2': 475},
  'mp16': {'Gf': 14.69, 'Gb': 86.4, 'Gk': 901.1, 'Vd': 1216.5, 'eabs': 0.1065, 'Bp': 1.387, 'q': 28.2, 'Nq': 23.18, 'Nc': 35.49, 'Ng': 27.72, 'sq': 1.408, 'sg': 0.769, 'f': 0.0888, 'm': 1.565, 'iq': 0.865, 'ig': 0.788,
           'tw': 221, 'td': 796, 'RkA': 1017, 'Rd': 1814, 'Hd': 120, 'tgd': 0.6249, 'RdS': 511.9},
  'mp15': {'Rk': 420, 'Nq': 14.72, 'Ng': 14.59, 'w': 135.0, 'D': 1.05, 'Da': 1.1, 'Rd': 310.4},
  'mp17': {'Vk': 280, 'e': 0.3393, 'b6': 0.25, 'b3': 0.5, 'smin': -66.7, 'strap': 440, 'lc': 1.232, 'smax': 454.5, 'Bp': 0.821},
  'mp18': {'Gf': 20.52, 'Gb': 118.8, 'Gk': 1139.3, 'Vd': 1538.1, 'eB': 0.0948, 'eL': 0.0527, 'Bp': 2.010, 'Lp': 1.695, 'A': 3.407, 'r': 0.843, 'Nq': 23.18, 'Ng': 27.72, 'sg': 0.747, 'sq': 1.447, 'H': 103.0, 'f': 0.0904, 'm': 1.543,
           'ig': 0.786, 'iq': 0.864, 'q': 28.2, 'tw': 262, 'td': 817, 'RkA': 1079, 'Rd': 2626},
}
