# Átnéző és ellenőrző eszközök

Helyi szerver a repó gyökerében (`python3 -m http.server 8851`), Playwright + Chromium szoftveres WebGL-lel.

| Eszköz | Mire való |
|---|---|
| `verify.py` | az N-táblázat és az MP1–MP18 mintapéldák független újraszámolása (nem az app kódja) |
| `chain.py [index.html] [s-mpNN …]` | kerekítési lánc: a levezetésekben kiírt számokból újraszámolja az „… = érték” lépéseket, és jelzi, ha a kiírt eredmény nem jön ki belőlük (alapból MP12–MP18) |
| `calcs.py` | a mini-kalkulátorok és a kalkulátor-presetek számainak kiolvasása (HU ↔ EN összevetéshez) |
| `audit.py url hu\|en [szélességek] --tabs '#chTabs button'` | fejezetenként: túlcsordulás, lyukas sorkizárt sor, tiltott sorvég, dobozcím, U+200B (SVG-n kívül), konzolhiba, tétlen DOM-módosítás; angolban magyar szó és tizedesvessző |
| `tabs_full.py url mappa szélesség '#chTabs button'` | fejezetenként teljes oldalas kép |
| `scan.py`, `els.py`, `sheet.py`, `cvshots.py`, `figs2.py` | végigfényképezés, elem-, vászon- és ábraképek, áttekintő lapok |
| `film.py url film\|all szélesség test\|scan\|shoot` | a mintapélda-filmek ellenőrzése: betöltés, lépések ↔ jelenetszakaszok, a képletek ideje, a számok összevetése a `film_ref.py` független újraszámolásával és a kiírt értékekkel, feliratütközés (scan: 0 találat kell), lejátszás, konzolhiba; `CHROME=/usr/bin/google-chrome` a rendszer böngészőjével |
| `film_ref.py` | a filmek számainak független újraszámolása (`REF`) és a kiírt, kerekített értékek (`SHOWN`); az elcsúszási példáknál a levezetés kerekítési láncával |
| `../film/filmek.py`, `../film/gen.py` | a filmek leírása (lépések, szövegek „magyar \|\| angol”, képletek, címkék) és a filmblokkok generátora; `gen.py en` a hiányzó fordításokat az `_i18n/en_film.tsv`-be írja |
| `../mpfig.py`, `../figpolish.py` | a mintapélda-ábrák paraméteres generátora és az elméleti ábrák egységesítője |
