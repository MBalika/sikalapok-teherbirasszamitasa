#!/usr/bin/env python3
"""A mintapélda-filmek HTML-blokkjai a _tools/film/filmek.py leírásaiból.
   python3 _tools/film/gen.py        → beírja vagy frissíti a blokkokat az index.html-ben, és kiírja a lépések hosszát, olvasási tempóját
   python3 _tools/film/gen.py en     → a hiányzó fordításokat (_i18n/missing.tsv) a leírások angol párjaiból pótolja (_i18n/en_film.tsv végére)
A leírásban minden szöveg „magyar || angol”; a csak képletből álló sor angol párja a magyar sor tizedesponttal (a rövid, indexes képletcímkéket a build maga alakítja át).
Írásmód: X_{talp} → alsó index, e^{x} → felső index, **…** → félkövér. A lépés hossza: max(a jelenet hossza, betűszám / TEMPO); a képletek ideje (s) a lépés jelenetidejében áll."""
import os, re, sys, math, html
HERE = os.path.dirname(os.path.abspath(__file__)); ROOT = os.path.dirname(os.path.dirname(HERE)); sys.path.insert(0, HERE)
from filmek import FILMS
TEMPO = 11.6   # betű/másodperc: a lépés címe, szövege és képletei együtt (a formázás skill szerint legfeljebb 12 az átlag, 13 a csúcs)

def mk(s):
    s = re.sub(r'_\{([^}]*)\}', r'<sub>\1</sub>', s); s = re.sub(r'\^\{([^}]*)\}', r'<sup>\1</sup>', s); return re.sub(r'\*\*(.+?)\*\*', r'<b>\1</b>', s)
def pair(s):
    if ' || ' in s: a, b = s.split(' || ', 1); return mk(a.strip()), mk(b.strip())
    return mk(s.strip()), '='
plain = lambda s: html.unescape(re.sub(r'<[^>]+>', '', s))
ICON = {'play': 'M8 5v14l11-7z', 'pause': 'M6.5 5h4v14h-4zM13.5 5h4v14h-4z', 'prev': 'M6 5h2.4v14H6zM19 5v14L9.5 12z', 'next': 'M15.6 5H18v14h-2.4zM5 5v14l9.5-7z',
        're': 'M12 5V1.6L7 6.3l5 4.7V7.3a5.3 5.3 0 1 1-5.3 5.3H4.4A7.6 7.6 0 1 0 12 5z'}
svg = lambda k: f'<svg viewBox="0 0 24 24" aria-hidden="true"><path d="{ICON[k]}"/></svg>'
hu_num = lambda x: ('%g' % x).replace('.', ',')

def build(name, F, EN):
    n = int(re.sub(r'\D', '', name)); steps = F['steps']; t0 = []; t = 0; rep = []
    for dot, title, dur, text, forms in steps:
        ch = len(plain(pair(title)[0])) + len(plain(pair(text)[0])) + sum(len(plain(pair(f)[0])) for _, f in forms)
        d = max(math.ceil(dur), math.ceil(ch / TEMPO)); t0.append(t); t += d; rep.append((pair(title)[0], dur, d, ch, ch / d))
    LEN = t; mins = round(LEN / 30) / 2
    head_hu = f'<span class="mpf-badge">Film</span><span class="mpf-title">Az MP{n} megoldása lépésről lépésre</span><span class="mpf-meta">{len(steps)} lépés · kb. {hu_num(mins)} perc</span>'
    EN[head_hu] = f'<span class="mpf-badge">Film</span><span class="mpf-title">The solution of WE{n}, step by step</span><span class="mpf-meta">{len(steps)} steps · about {"%g" % mins} min</span>'
    o = [f'  <!-- mpfilm:{name} -->', '  <h3>A megoldás filmen</h3>', f'  <div class="mpfilm" data-film="{name}" data-len="{LEN}" tabindex="-1">', f'    <div class="mpf-head">{head_hu}</div>',
         '    <div class="mpf-stage">', f'      <div class="mpf-view"><canvas class="mpf-gl"></canvas><canvas class="mpf-ov"></canvas><button type="button" class="mpf-big" aria-label="Lejátszás">{svg("play")}</button></div>',
         '      <div class="mpf-graph"><canvas></canvas></div>', '    </div>', '    <p class="mpf-msg">A film most nem tölthető be. A megoldás levezetése lejjebb olvasható.</p>', '    <div class="mpf-ctrl">',
         f'      <button type="button" class="mpf-b mpf-play" aria-label="Lejátszás">{svg("play")}</button>', f'      <button type="button" class="mpf-b mpf-pause" aria-label="Szünet" hidden>{svg("pause")}</button>',
         f'      <button type="button" class="mpf-b mpf-prev" aria-label="Előző lépés">{svg("prev")}</button>', f'      <button type="button" class="mpf-b mpf-next" aria-label="Következő lépés">{svg("next")}</button>',
         f'      <button type="button" class="mpf-b mpf-re" aria-label="Elölről">{svg("re")}</button>', f'      <input type="range" class="mpf-range" min="0" max="{LEN}" step="0.05" value="0" aria-label="Idővonal">',
         '      <span class="mpf-sp" role="group" aria-label="Sebesség"><button type="button" data-sp="0.5">0,5×</button><button type="button" data-sp="1" class="on">1×</button><button type="button" data-sp="2">2×</button></span>', '    </div>']
    dots = ''
    for i, (dot, title, dur, text, forms) in enumerate(steps):
        th, te = pair(title); EN[th] = te; dots += f'<button type="button" class="mpf-dot{" on" if i == 0 else ""}" aria-label="{plain(th)}">{dot}</button>'
        if plain(th) != th: EN[plain(th)] = plain(te)
    o.append(f'    <div class="mpf-dots">{dots}</div>'); o.append('    <div class="mpf-caps">')
    for i, (dot, title, dur, text, forms) in enumerate(steps):
        th, _ = pair(title); xh, xe = pair(text); EN[xh] = xe; fs = ''
        for s, f in forms: fh, fe = pair(f); EN[fh] = fe; fs += f'<p class="mpf-f" data-s="{s:g}">{fh}</p>'
        o.append(f'      <div class="mpf-cap{" on" if i == 0 else ""}" data-t0="{t0[i]}"><h4>{th}</h4><div class="mpf-cb">'); o.append(f'        <p>{xh}</p>')
        o.append(f'        <div class="mpf-fs">{fs}</div></div></div>' if fs else '        </div></div>')
    o.append('    </div>'); nh, ne = pair(F['note']); EN[nh] = ne; o.append(f'    <p class="mpf-note">{nh}</p>'); labs = ''
    for k, v in F['labels'].items(): lh, le = pair(v); EN[lh] = le; labs += f'<p data-k="{k}">{lh}</p>'
    o += [f'    <div class="mpf-lab" hidden>{labs}</div>', '  </div>', f'  <!-- /mpfilm:{name} -->']
    return '\n'.join(o) + '\n', LEN, rep

def main():
    p = os.path.join(ROOT, 'index.html'); t = open(p, encoding='utf-8').read(); EN = {}
    for name, F in FILMS.items():
        blk, LEN, rep = build(name, F, EN); a, b = f'  <!-- mpfilm:{name} -->', f'  <!-- /mpfilm:{name} -->\n'
        if a in t: i = t.index(a); j = t.index(b) + len(b); t = t[:i] + blk + t[j:]
        else:
            s = t.index(f'<section class="subsection" id="s-{name}">'); m = re.compile(r'[ \t]*<h3>Megoldás').search(t, s); e = t.index('</section>', s); assert m and m.start() < e, name
            t = t[:m.start()] + blk + '\n' + t[m.start():]
        if len(sys.argv) < 2: print(f'{name}: {LEN} s  ' + ' | '.join(f'{d}s {c}b {v:.1f}' for _, _, d, c, v in rep) + f'  átlag {sum(r[3] for r in rep) / LEN:.1f} b/s')
    if len(sys.argv) > 1 and sys.argv[1] == 'en':
        miss = os.path.join(ROOT, '_i18n', 'missing.tsv'); out = os.path.join(ROOT, '_i18n', 'en_film.tsv'); add = []; no = []
        for ln in open(miss, encoding='utf-8'):
            if not ln.strip() or ln.startswith('#'): continue
            k, hu = ln.rstrip('\n').split('\t')[:2]
            if hu in EN: en = EN[hu]; en = re.sub(r'(\d),(\d)', r'\1.\2', hu) if en == '=' and re.search(r'\d,\d', hu) else en; add.append(f'{k}\t{en}')
            else: no.append(ln.rstrip('\n')[:160])
        if add: open(out, 'a', encoding='utf-8').write('\n'.join(add) + '\n')
        print('pótolva:', len(add), '· nincs párja:', len(no)); [print('  ', x) for x in no]
    else: open(p, 'w', encoding='utf-8').write(t)
main()
