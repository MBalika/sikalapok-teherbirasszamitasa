#!/usr/bin/env python3
"""chain.py [index.html] [s-mp12 s-mp13 …]  – a levezetések kerekítési láncának ellenőrzése.
A megadott szakaszok (alapértelmezés: MP12–MP18) lépéseiben és a filmek képleteiben minden „… = számkifejezés = érték” sorban
kiszámolja a számkifejezést a KIÍRT (kerekített) számokkal, és összeveti a kiírt eredménnyel: a kettőnek a kiírt tizedesekre
egyeznie kell (a hallgató a kiírt számokkal ugyanazt kapja). A jelölést tartalmazó (nem tisztán számokból álló) tagokat kihagyja.
Kimenet: az eltérések listája; 0 eltérés kell. A független újraszámolás (a kiírt érték = a pontos érték kerekítve) a verify.py dolga."""
import re, sys, html, pathlib
from math import sqrt, pi
ROOT = pathlib.Path(__file__).resolve().parent.parent.parent
UNIT = r'(?:kN/m³|kNm/m|kN/m|kPa|kNm|kN|m²|m|%|°)'
NUM = r'[−-]?\d+(?:[.,]\d+)?'
def plain(s):
    s = re.sub(r'<sup>(.*?)</sup>', r'^(\1)', s); s = re.sub(r'<[^>]+>', '', s); s = html.unescape(s)
    return re.sub(r'[\u00a0\u202f\u2009\u2060\u00ad\u200b]', lambda m: ' ' if m.group(0) in '\u00a0\u202f\u2009' else '', s)
def val(part):
    """a tag értéke, ha tisztán számkifejezés: (érték, tizedesek, van-e művelet); különben None"""
    t = part.strip().rstrip('.').strip(); t = re.sub(r'^[≈=]\s*', '', t)
    t = re.sub(r'(?<=[\d)\]])\s*' + UNIT + r'(?![\w/])', '', t).strip()
    t = re.sub(r'\s*[✓✗]$', '', t).strip()
    if not t or not re.fullmatch(r'[\d.,+\-−·*/()\[\]\s√²πe^]+', t) or not re.search(r'\d', t): return None
    m = re.fullmatch(NUM, t); dec = len(t.split(',')[1]) if (m and ',' in t) else 0
    x = t.replace('−', '-').replace('·', '*').replace(',', '.').replace('[', '(').replace(']', ')').replace('²', '**2').replace('√', 'sqrt').replace('^', '**').replace('π', 'pi')
    x = re.sub(r'\be\b', '2.718281828459045', x)
    try: v = eval(x, {'__builtins__': {}}, {'sqrt': sqrt, 'pi': pi})
    except Exception: return None
    return float(v), dec, not m
def check(text, where=''):
    bad = []
    for stmt in re.split(r';|→|\s—\s|\s–\s|\s\|\s|(?<=[a-zé]):\s|[<>≤≥]|(?<=\))\s+(?=[A-Za-zÁ-űσγφ])', text):
        parts = [p for p in re.split(r'\s=\s|\s≈\s', stmt)]
        if len(parts) < 2: continue
        vs = [val(p) for p in parts]
        last = vs[-1]
        if not last: continue
        v, dec, op = last
        for p, x in zip(parts[:-1], vs[:-1]):
            if not x or not x[2]: continue
            d = abs(x[0] - v); lim = 0.5 * 10 ** -dec
            if d > lim + 1e-9: bad.append(f'{where}: {p.strip()} = {x[0]:.5f}, kiírva {parts[-1].strip()}')
            elif d > 0.9 * lim: bad.append(f'{where}: (határeset) {p.strip()} = {x[0]:.5f}, kiírva {parts[-1].strip()}')
    return bad
def sections(t, ids):
    for i in ids:
        a = t.find(f'<section class="subsection" id="{i}">')
        if a < 0: print('nincs ilyen szakasz:', i); continue
        b = t.find('</section>', a); s = t[a:b]
        for k, m in enumerate(re.finditer(r'<div class="step">(.*?)</div>|<p class="mpf-f"[^>]*>(.*?)</p>|<div class="callout (?:success|fail|warn)">(.*?)</div>', s, re.S)):
            blk = m.group(1) or m.group(2) or m.group(3)
            for q in re.findall(r'<p[^>]*>(.*?)</p>', blk, re.S) or [blk]:
                q = re.sub(r'<span style="color:var\(--ink-mute\)">.*?</span>', lambda mm: '; ' + mm.group(0), q)
                yield i, plain(q)
if __name__ == '__main__':
    args = sys.argv[1:]; p = pathlib.Path(args[0]) if args and args[0].endswith('.html') else ROOT / 'index.html'
    ids = [a for a in args if not a.endswith('.html')] or [f's-mp{k}' for k in range(12, 19)]
    t = p.read_text(encoding='utf-8'); bad = []; n = 0
    for i, q in sections(t, ids): n += 1; bad += check(q, i)
    print('\n'.join(bad)); print(f'ellenőrzött sor: {n} · eltérés: {len(bad)}')
