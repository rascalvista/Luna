# Písmenka s Lunou 2.1.1

Pro rychlou hru otevřete samostatné HTML v prohlížeči. Pro instalaci na plochu použijte webovou verzi. V rozbaleném projektu spusťte `python3 -m http.server 8000 --directory hra` a otevřete http://localhost:8000. Na Netlify zvolte nový web a ruční nasazení, přetáhněte pouze složku hra s index.html. Žádné sestavení ani serverová aplikace. Nepřepisujte původní web. Po prvním úplném načtení přes HTTPS a instalaci service workeru lze hrát offline. V Safari použijte Sdílet → Přidat na plochu. V Chromu použijte instalaci z nabídky.

Při vydání změňte číslo v game.js a klíč cache v sw.js. Aktualizaci lze přijmout v menu nebo zavřít všechny karty a vrátit se. Neměňte klíč uložených dat bez migrace. Jediný místní profil, bez účtu a analytiky. Pokrok se nepřenáší mezi adresami, zařízeními ani mezi lokálním souborem a webem. Smazáním dat webu zmizí. V režimu souboru závisí ukládání na prohlížeči.

## Jak hrát

Klepněte na Lunu pro nápovědu, na zadání pro název písmene nebo obrázku. Auto spustí výběr obrázku, Ab výběr písmene. V knížce přehrajete příklady. Posuvníky nahoře otevřou rodičovskou část po jednoduchém příkladu. Zde lze například zapnout popisky, vypnout automatický přechod po 4,8 s nebo změnit deset výchozích skupin. Výběr alespoň dvou zachová smysluplnou volbu.

Pět kol v sadě. Každé dokončené kolo dá hvězdičku, i s pomocí. Zelená v knížce značí procvičení, zlatá hvězda vyžaduje tři samostatné úspěchy s alespoň dvěma různými obrázky. Skupiny s jediným obrázkem zatím získají jen zaškrtnutí. Výsledky obou režimů se sčítají. Nedokončené kolo se nezapisuje. Běžně má přednost nejdéle neprocvičené písmeno. Po dokončení s pomocí dostane písmeno po dvou dalších kolech přednost při nejbližším výběru vyhrazeném pro opakování (každý třetí výběr). Běžné střídání ho může vrátit dříve. Automaticky dvě volby, po 4 z 5 samostatných úspěchů tři, po 9 z 10 čtyři. Počet omezuje výběr skupin.

## Obsah a omezení

Vlastní SVG Luna, původní ilustrace a Andika. Z 241 vizuálně zkontrolovaných položek bylo vybráno 81 pro 24 skupin. audit.tsv obsahuje rozhodnutí u každé položky. Vynechány mimo jiné ambulance, ementál, expres, gitara, elektřina, paraple, nákup, zeď, rak, unavený a řepka kvůli možnému jinému pojmenování či nesouladu. Ne všechny vynechané obrázky jsou chybné. Pojmenování dětmi zatím nebylo testováno. Procvičuje se psaný začátek slova včetně Ch, Č, Š a Ž. Délka samohlásek se samostatně nezkouší. Nejde o celou abecedu. Systémová syntéza používá názvy písmen, bez nahrávek izolovaných hlásek. Při volbě systémového hlasu může být vyžadováno připojení.

©Cambor 2026 AI podle zdroje. Twemoji © Twitter a přispěvatelé, https://github.com/twitter/twemoji, https://creativecommons.org/licenses/by/4.0/ (výběr beze změny ilustrací). Andika od SIL, viz hra/OFL.txt. Před veřejným vydáním ověřte oprávnění k původním vloženým ilustracím, zejména WebP bez dokladů původu. Atribuce vychází z předaného souboru.

## Ověření

Chromium přes místní HTTP, Python Playwright (test.py spouštějte v pracovní kopii, vytváří ikony a dočasně změní verzi sw.js). Kontrola rozměrů obou režimů pro 2–4 volby při 393×852, 852×393, 320×568, 568×320, 768×1024 a 1280×800. Vizuální kontrola vybraných mobilních snímků. Sto výběrů při omezení na A a K, správná a chybná volba, dvojklik, Další, změna obrazovky a zrušení časovače, simulované volání řeči, skóre s pomocí a bez ní, dokončení sady, obnovení stránky, oddělený původní klíč, neplatný JSON, obě odpovědi při resetu, offline obnovení a výměna cache bez ztráty skóre. Skutečný zvuk, Safari, fyzický iPhone, instalace na plochu a zámek obrazovky nebyly ověřeny.

## Změny 2.1.0

Výchozí český hlas Kasandra funguje offline. V rodičovském nastavení lze přehrát ukázku a zvolit systémový hlas. Klepnutí na Lunu v menu spustí pozdrav. Výrazy reagují na mluvení, chybu, úspěch a dokončení. Pohyb úst trvá po dobu řeči, jednotlivé hlásky neodezírá.

300 zvukových klipů v hra/voice.js vzniklo syntézou vlastních českých vět pomocí Piper a modelu [Kasandra od Ondřeje Šimka](https://huggingface.co/ondrazarici/Cassandra-Kasandra-piper-cz), [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/). [Karta použitého modelu](https://huggingface.co/rhasspy/piper-voices/blob/main/cs/cs_CZ/kasandra/medium/MODEL_CARD). Výstup převeden do MP3. Chromium dekódovalo všechny klipy a test ověřil přítomnost zvukového signálu a spuštění přehrávání offline. Výslovnost nebyla poslechově zkontrolována.

## Změny 2.1.1

Po nesprávné volbě Luna dvakrát zavrtí hlavou. Knížka a kopýtka zůstávají na místě. Při omezení pohybu v systému zůstane pouze výraz obličeje.
