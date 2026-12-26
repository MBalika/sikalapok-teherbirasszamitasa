"""film.py <oldal-URL> <film|all> <szélesség> <mód> […]   – a mintapélda-filmek (film/film.js + film/<név>.js) ellenőrzése
 módok:
  shoot <mappa> "t1 t2 …" [root]   a megadott (film)időpontok fényképe: a 3D kép és a grafikon, „root” esetén az egész filmblokk
  scan [lépés]                     feliratok a teljes hosszon: a képből félig kilógó és az egymást fedő feliratok (0 találat kell)
  test                             betöltés, a lépések és a jelenet szakaszainak egyezése, a képletek ideje, a számok összevetése a független
                                   újraszámolással (film_ref.py), rövid lejátszás; az első filmnél a kezelők teljes próbája és a tétlen DOM-módosítás (0 kell)
 Példa: python3 tools/qa/film.py http://localhost:8870/index.html all 1280 test
 A böngésző: Playwright Chromium szoftveres WebGL-lel (CHROME=/usr/bin/google-chrome környezeti változóval a rendszer Chrome-ja)."""
import asyncio, sys, os, json
from playwright.async_api import async_playwright
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from film_ref import REF, SHOWN
url, film, W, mode = sys.argv[1], sys.argv[2], int(sys.argv[3]), sys.argv[4]; rest = sys.argv[5:]
ARGS = ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist', '--no-sandbox']
IGN = ('Failed to load resource', 'ERR_', 'GPU stall', 'no elements found', 'swiftshader', 'GL Driver Message')
def inter(a, b):
    x = max(0, min(a[1] + a[3], b[1] + b[3]) - max(a[1], b[1])); y = max(0, min(a[2] + a[4], b[2] + b[4]) - max(a[2], b[2])); return x * y
async def main():
    async with async_playwright() as p:
        kw = {'executable_path': os.environ['CHROME']} if os.environ.get('CHROME') else {}
        b = await p.chromium.launch(args=ARGS, **kw); pg = await (await b.new_context(viewport={'width': W, 'height': 950 if W > 600 else 844}, device_scale_factor=float(os.environ.get('DPR', '1')))).new_page()
        errs = []; pg.on('pageerror', lambda e: errs.append('PAGEERR ' + str(e)[:300])); pg.on('console', lambda m: errs.append('CONSOLE ' + m.text[:200]) if m.type in ('error', 'warning') and not any(s in m.text for s in IGN) else None)
        await pg.goto(url, wait_until='domcontentloaded'); await pg.wait_for_timeout(2500)
        await pg.evaluate("typeof setChapter==='function' && setChapter('mintapeldak')"); await pg.wait_for_timeout(800)
        names = await pg.evaluate("[...document.querySelectorAll('.mpfilm[data-film]')].map(e=>e.dataset.film)") if film == 'all' else [film]; bad = 0
        for k, name in enumerate(names):
            Q = f"document.querySelector('.mpfilm[data-film={name}]')"; SEL = f'.mpfilm[data-film={name}]'; F = Q + '.__film'
            top = f"(()=>{{const r={Q}.getBoundingClientRect();window.scrollTo({{top:r.top+scrollY-110,behavior:'instant'}});}})()"
            await pg.evaluate(top)
            for _ in range(80):
                if await pg.evaluate(f"!!{F}"): break
                await pg.wait_for_timeout(400)
            else: print(name, 'NEM INDULT EL'); bad += 1; continue
            await pg.wait_for_timeout(900)
            if mode == 'shoot':
                out = rest[0]; os.makedirs(out, exist_ok=True)
                for t in [float(x) for x in rest[1].split()]:
                    await pg.evaluate(f"{F}.seek({t})"); await pg.wait_for_timeout(420)
                    await pg.locator(SEL if 'root' in rest[2:] else SEL + ' .mpf-stage').first.screenshot(path=f"{out}/{name}_t{int(t * 10):05d}.jpg", type='jpeg', quality=90)
            if mode in ('scan', 'test'):
                step = float(rest[0]) if mode == 'scan' and rest else 2.0; LEN = await pg.evaluate(f"{F}.LEN"); seen = {}; t = 0.0
                while t <= LEN + 1e-6:
                    r = await pg.evaluate(f"{F}.scan({t})"); bx = r['boxes']
                    for c in bx:
                        lim = (r['W'], r['H']) if c[0] != 'gr' else (r['GW'], r['GH'])
                        vis = c[1] + c[3] > 2 and c[1] < lim[0] - 2 and c[2] + c[4] > 2 and c[2] < lim[1] - 2
                        if vis and (c[1] < -1 or c[1] + c[3] > lim[0] + 1 or c[2] < -1 or c[2] + c[4] > lim[1] + 1): seen.setdefault(('KILÓG', c[0], c[5]), [t, t, c[1:5], lim])[1] = t
                    for i in range(len(bx)):
                        for j in range(i + 1, len(bx)):
                            a, c = bx[i], bx[j]
                            if (a[0] == 'gr') != (c[0] == 'gr'): continue
                            ov = inter(a, c)
                            if ov > 0.18 * min(a[3] * a[4], c[3] * c[4]) and ov > 30: seen.setdefault(('FEDI', a[5], c[5]), [t, t, a[1:5], c[1:5]])[1] = t
                    t += step
                for kk, v in seen.items(): print(f"  {name} {kk[0]:6s} {v[0]:6.1f}–{v[1]:6.1f}  {kk[1]!r} | {kk[2]!r}  {v[2]} {v[3]}")
                print(f'{name} @{W}: feliratok – találat: {len(seen)}'); bad += len(seen)
            if mode == 'test':
                inf = json.loads(await pg.evaluate(f"JSON.stringify({{LEN:{F}.LEN,ts:{F}.ts,tf:{F}.tf,forms:{F}.forms,vals:{F}.vals,gl:{F}.gl,caps:[...{Q}.querySelectorAll('.mpf-cap')].length,dots:[...{Q}.querySelectorAll('.mpf-dot')].length,max:+{Q}.querySelector('.mpf-range').max}})"))
                msg = []
                if not (len(inf['ts']) == len(inf['tf']) == inf['caps'] + 1 == inf['dots'] + 1): msg.append(f"lépések: {inf['caps']} szöveg, {inf['dots']} pötty, {len(inf['ts']) - 1} jelenetszakasz")
                if inf['max'] != inf['LEN'] or inf['tf'][-1] != inf['LEN']: msg.append('hossz ≠ idősáv')
                if not inf['gl']: msg.append('nincs 3D kép')
                for c, at in inf['forms']:
                    if not (inf['tf'][c] <= at <= inf['tf'][c + 1] - 1.5): msg.append(f'képlet rossz időben: {c}. lépés, {at} s')
                if name in REF:
                    ref = REF[name](); v = inf['vals'] or {}; d = [kk for kk in ref if kk not in v or abs(v[kk] - ref[kk]) > 2e-5 * max(1, abs(ref[kk]))]
                    if d: msg.append('ELTÉR a független újraszámolástól: ' + ', '.join(f'{kk}: film {v.get(kk)} ↔ {ref[kk]}' for kk in d))
                    for kk, sh in SHOWN.get(name, {}).items():
                        dec = len(str(sh).split('.')[1]) if '.' in str(sh) else 0
                        if abs(round(v[kk], dec) - sh) > 1e-9: msg.append(f'a kiírt {kk} = {sh}, a film értéke {v[kk]}')
                else: msg.append('nincs független újraszámolás (film_ref.py)')
                st = lambda: pg.evaluate(f"(()=>{{const e={Q};return {{t:+e.__film.t.toFixed(1),playing:e.classList.contains('mpf-playing'),step:[...e.querySelectorAll('.mpf-dot')].findIndex(d=>d.classList.contains('on'))}}}})()")
                await pg.evaluate(f"{F}.seek(0)")
                if k == 0:
                    await pg.evaluate("window.__m=0;new MutationObserver(r=>{window.__m+=r.length}).observe(document.body,{subtree:true,childList:true,characterData:true,attributes:true})")
                    await pg.wait_for_timeout(3000); m0 = await pg.evaluate("window.__m"); msg += [f'tétlen DOM-módosítás: {m0}'] if m0 else []
                await pg.click(SEL + ' .mpf-play'); await pg.wait_for_timeout(3000); s = await st()
                if not (s['playing'] and 2 < s['t'] < 4.2): msg.append(f'lejátszás: {s}')
                if k == 0:
                    await pg.click(SEL + ' .mpf-sp button[data-sp="2"]'); await pg.wait_for_timeout(2000); s2 = await st(); msg += [f'2×: {s2}'] if s2['t'] - s['t'] < 3 else []
                    await pg.click(SEL + ' .mpf-sp button[data-sp="1"]'); await pg.click(SEL + ' .mpf-pause'); await pg.wait_for_timeout(300); s = await st(); msg += ['szünet'] if s['playing'] else []
                    await pg.click(SEL + ' .mpf-next'); await pg.wait_for_timeout(300); s = await st(); msg += [f'következő lépés: {s}'] if s['step'] != 1 else []
                    await pg.click(SEL + ' .mpf-dot:nth-child(4)'); await pg.wait_for_timeout(1000); s = await st(); msg += [f'4. pötty: {s}'] if not (s['step'] == 3 and s['playing']) else []
                    await pg.evaluate("window.scrollTo({top:0,behavior:'instant'})"); await pg.wait_for_timeout(700); s = await st(); msg += ['kigörgetve nem állt meg'] if s['playing'] else []
                    await pg.evaluate(top); await pg.wait_for_timeout(500)
                await pg.evaluate(f"{F}.seek({inf['LEN']}-0.6);{F}.play()"); await pg.wait_for_timeout(1600); s = await st()
                if s['playing'] or abs(s['t'] - inf['LEN']) > 0.01: msg.append(f'a végén: {s}')
                if k == 0: await pg.evaluate("window.__m=0"); await pg.wait_for_timeout(3000); m1 = await pg.evaluate("window.__m"); msg += [f'tétlen DOM-módosítás használat után: {m1}'] if m1 else []
                await pg.evaluate(f"{F}.seek(0)")
                print(f"{name} @{W}: {inf['LEN']} s, {inf['caps']} lépés –", 'rendben' if not msg else 'HIBA: ' + ' · '.join(msg)); bad += len(msg)
        if mode == 'test': print('élő 3D rajzolók a végén:', await pg.evaluate("[...document.querySelectorAll('.mpfilm')].filter(e=>e.__film&&e.__film.gl).length"), '/', len(names))
        print('konzolhibák:', errs[:6]); print('ÖSSZESEN hiba:', bad + len(errs)); await b.close()
asyncio.run(main())
