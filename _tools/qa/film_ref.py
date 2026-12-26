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
REF = {'mp1': mp1, 'mp2': mp2, 'mp3': mp37, 'mp4': lambda: mp37(deep=True), 'mp5': lambda: mp37(hsign=-1), 'mp6': lambda: mp37(eq=0.5), 'mp7': lambda: mp37(alpha=5), 'mp8': mp8}
S3 = {'Gf': 7.2, 'Gb': 32.5, 'Gk': 289.7, 'Vd': 646.1, 'Vk': 459.7, 'Nq': 11.85, 'Nc': 22.25, 'Ng': 10.59}
SHOWN = {
  'mp1': {'Gf': 6.8, 'Gb': 16.5, 'Gk': 243.3, 'Vd': 433, 'q': 19, 'RkA': 490, 'Rk': 539, 'Rd': 385, 'tw': 76, 'td': 182, 'tc': 232, 'Vd2': 440, 'RkA2': 504, 'Rd2': 468, 'tw2': 90, 'Gk2': 248, 'Nq': 9.60, 'Nc': 19.32, 'Ng': 7.66},
  'mp2': {'Gk': 243.3, 'Vd': 433, 'q': 19, 'Nc': 5.14, 'tc': 771, 'RkA': 790, 'Rk': 869, 'Rd': 621},
  'mp3': {**S3, 'eabs': 0.0457, 'Bp': 1.209, 'q': 20.1, 'gp': 10, 'f': 0.0562, 'iq': 0.891, 'ig': 0.841, 'ic': 0.881, 'tw': 54, 'td': 212, 'tc': 588, 'RkA': 854, 'Rk': 1032, 'Rd': 737},
  'mp4': {**S3, 'eabs': 0.0457, 'Bp': 1.209, 'q': 25.2, 'gp': 15.3, 'iq': 0.891, 'ig': 0.841, 'ic': 0.881, 'tw': 82, 'td': 266, 'tc': 588, 'RkA': 936, 'Rd': 808},
  'mp5': {**S3, 'eabs': 0.176, 'Bp': 0.948, 'q': 20.1, 'iq': 0.888, 'ig': 0.836, 'ic': 0.877, 'tw': 42, 'td': 211, 'tc': 586, 'RkA': 839, 'Rk': 795, 'Rd': 568},
  'mp6': {**S3, 'eabs': 0.120, 'Bp': 1.06, 'q': 20.1, 'iq': 0.889, 'ig': 0.838, 'ic': 0.879, 'tw': 47, 'td': 212, 'tc': 587, 'RkA': 846, 'Rk': 897, 'Rd': 641},
  'mp7': {**S3, 'eabs': 0.0457, 'Bp': 1.209, 'iq': 0.891, 'ig': 0.841, 'ic': 0.881, 'bq': 0.917, 'bc': 0.909, 'tw': 49.3, 'td': 194.6, 'tc': 534.5, 'RkA': 778, 'Rk': 941, 'Rd': 672},
  'mp8': {'Gf': 20.4, 'Gb': 90, 'Gk': 1110.4, 'Vd': 1499, 'eabs': 0.108, 'Bp': 1.784, 'A': 2.676, 'q': 23.5, 'Nq': 23.18, 'Nc': 35.49, 'Ng': 27.72, 'sq': 1.63, 'sg': 0.64, 'sc': 1.66, 'm': 1.46, 'f': 0.09, 'iq': 0.872, 'ig': 0.793, 'ic': 0.866, 'tw': 126, 'td': 774, 'RkA': 900, 'Rk': 2408, 'Rd': 1720},
}
