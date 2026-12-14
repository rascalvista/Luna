# Písmenka s Lunou 2.4.1

Pro rychlou hru otevřete samostatné HTML v prohlížeči. Pro instalaci na plochu použijte webovou verzi. V rozbaleném projektu spusťte `python3 -m http.server 8000 --directory hra` a otevřete http://localhost:8000. Na Netlify zvolte nový web a ruční nasazení, přetáhněte pouze složku hra s index.html. Žádné sestavení ani serverová aplikace. Nepřepisujte původní web. Po prvním úplném načtení přes HTTPS a instalaci service workeru lze hrát offline. V Safari použijte Sdílet → Přidat na plochu. V Chromu použijte instalaci z nabídky.

Při vydání změňte číslo v game.js a klíč cache v sw.js. Aktualizaci lze přijmout v menu nebo zavřít všechny karty a vrátit se. Neměňte klíč uložených dat bez migrace. Až osm místních profilů, bez účtu a analytiky. Pokrok se nepřenáší mezi adresami, zařízeními ani mezi lokálním souborem a webem. Smazáním dat webu zmizí. V režimu souboru závisí ukládání na prohlížeči.

## Jak hrát

Klepněte na Lunu pro nápovědu, na zadání pro název písmene nebo obrázku. Auto spustí výběr obrázku, Ab výběr písmene. V knížce přehrajete příklady. Posuvníky nahoře otevřou rodičovskou část po jednoduchém příkladu. Zde lze například zapnout popisky, vypnout automatický přechod po 4,8 s nebo změnit deset výchozích skupin. Výběr alespoň dvou zachová smysluplnou volbu.

Pět kol v sadě. Každé dokončené kolo dá hvězdičku, i s pomocí. Zelená v knížce značí procvičení, zlatá hvězda vyžaduje tři samostatné úspěchy s alespoň dvěma různými obrázky. Skupiny s jediným obrázkem zatím získají jen zaškrtnutí. Výsledky pěti úlohových režimů se sčítají. Pexeso se eviduje zvlášť. Nedokončené kolo se nezapisuje. Běžně má přednost nejdéle neprocvičené písmeno. Po dokončení s pomocí dostane písmeno po dvou dalších kolech přednost při nejbližším výběru vyhrazeném pro opakování (každý třetí výběr). Běžné střídání ho může vrátit dříve. Automaticky dvě volby, po 4 z 5 samostatných úspěchů tři, po 9 z 10 čtyři. Počet omezuje výběr skupin.

## Obsah a omezení

Vlastní SVG Luna, původní ilustrace a Andika. Z 241 vizuálně zkontrolovaných položek bylo vybráno 81 pro 24 skupin. audit.tsv obsahuje rozhodnutí u každé položky. Vynechány mimo jiné ambulance, ementál, expres, gitara, elektřina, paraple, nákup, zeď, rak, unavený a řepka kvůli možnému jinému pojmenování či nesouladu. Ne všechny vynechané obrázky jsou chybné. Pojmenování dětmi zatím nebylo testováno. Procvičuje se psaný začátek slova včetně Ch, Č, Š a Ž. Délka samohlásek se samostatně nezkouší. Nejde o celou abecedu. Systémová syntéza používá názvy písmen, bez nahrávek izolovaných hlásek. Při volbě systémového hlasu může být vyžadováno připojení.

©Cambor 2026 AI podle zdroje. Twemoji © Twitter a přispěvatelé, https://github.com/twitter/twemoji, https://creativecommons.org/licenses/by/4.0/ (výběr beze změny ilustrací). Andika od SIL, viz hra/OFL.txt. Před veřejným vydáním ověřte oprávnění k původním vloženým ilustracím, zejména WebP bez dokladů původu. Atribuce vychází z předaného souboru.

## Ověření

Chromium přes místní HTTP, Python Playwright (test.py spouštějte v pracovní kopii, vytváří ikony a dočasně změní verzi sw.js). Kontrola rozměrů obou režimů pro 2–4 volby při 393×852, 852×393, 320×568, 568×320, 768×1024 a 1280×800. Vizuální kontrola vybraných mobilních snímků. Sto výběrů při omezení na A a K, správná a chybná volba, dvojklik, Další, změna obrazovky a zrušení časovače, simulované volání řeči, skóre s pomocí a bez ní, dokončení sady, obnovení stránky, oddělený původní klíč, neplatný JSON, obě odpovědi při resetu, offline obnovení a výměna cache bez ztráty skóre. Skutečný zvuk, Safari, fyzický iPhone, instalace na plochu a zámek obrazovky nebyly ověřeny.

## Změny 2.1.0

Výchozí český hlas Kasandra funguje offline. V rodičovském nastavení lze přehrát ukázku a zvolit systémový hlas. Klepnutí na Lunu v menu spustí pozdrav. Výrazy reagují na mluvení, chybu, úspěch a dokončení. Pohyb úst trvá po dobu řeči, jednotlivé hlásky neodezírá.

317 zvukových klipů v hra/voice.js vzniklo syntézou vlastních českých vět pomocí Piper a modelu [Kasandra od Ondřeje Šimka](https://huggingface.co/ondrazarici/Cassandra-Kasandra-piper-cz), [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/). [Karta použitého modelu](https://huggingface.co/rhasspy/piper-voices/blob/main/cs/cs_CZ/kasandra/medium/MODEL_CARD). Výstup převeden do MP3. Chromium dekódovalo všechny klipy a test ověřil přítomnost zvukového signálu a spuštění přehrávání offline. Výslovnost nebyla poslechově zkontrolována.

## Změny 2.1.1

Po nesprávné volbě Luna dvakrát zavrtí hlavou. Knížka a kopýtka zůstávají na místě. Při omezení pohybu v systému zůstane pouze výraz obličeje.

## Verze 2.4.0

- V hlavní nabídce zůstaly obě původní hry. Pod kostkou **Další hry** jsou čtyři nové. Klepnutím na Lunu v úloze se zopakuje zadání.
- **Poslouchej** přehraje název písmene. Klepnutím na reproduktor ho můžeš zopakovat. Při vypnutém zvuku hra nabídne jeho zapnutí.
- **Velké a malé** spojuje velký tvar s malým, včetně Ch a ch.
- **Doplň písmenko** ukáže obrázek a slovo bez začátku. Název si přehraješ klepnutím na obrázek. Skupina Ch chybí celá. Úloha končí výběrem počátečního písmene.
- **Pexeso** má dvě až čtyři dvojice podle nastavení. Na jedné straně jsou obrázky, na druhé písmena. Vyber kartu z každé strany. Na stejné straně lze volbu změnit nebo opakovat zvuk. Neshoda otočí karty zpět. Každá dvojice přidá hvězdu, výsledky pexesa neovlivní hodnocení znalosti písmene.
- Luna mrká, pohybuje oušky, naklání hlavu, při úspěchu přikývne a střídá pochvaly. Systémové omezení pohybu vypne animace.
- V knížce se objeví naposledy získaná písmenka a postupně se barví duha. Klepnutím na skóre v menu nebo na Lunu v knížce otevřeš ozdoby. Při 5 a 15 hvězdách získáš mašle, při 30 a 50 korunky. Při 10, 20 a 40 hvězdách přibudou nové barvy hřívy. Volby hvězdičky nespotřebují. Při 50 je celá duha barevná, skóre roste dál.
- **Hráči** se přepínají zvířátkem v hlavním menu. V části pro rodiče lze přidat nebo přejmenovat hráče, vynulovat jeho pokrok včetně ozdob nebo smazat celý profil po potvrzení. Poslední profil zůstává. Zvolte přezdívku. Každý profil má vlastní nastavení a výsledky. Údaje z klíče luna-pismenka-2.0 se při chybějícím novém uložení načtou do prvního profilu, původní klíč zůstává nezměněný. Nové záznamy se ukládají do luna-profily-1 v tomto prohlížeči. Hrajte v jedné kartě, souběžné změny z více karet se neslučují.
- **Pokrok** uvádí počet samostatných výsledků, posledních deset voleb, písmena k zopakování, počet různých zvládnutých obrázků a výsledky podle her. Rozdělení podle her je dostupné až pro nová kola. Poslech a spojování velikostí nepřidávají obrázky do statistiky.

### Ověření nové verze

Chromium přes HTTP. Šest her se dvěma až čtyřmi možnostmi, včetně Ch, opakování po chybě, pexeso s neshodou a dokončením, přepnutí z tichého režimu do poslechu, uložení ozdob, převod staršího pokroku, přidání, přepínání a potvrzené smazání hráče včetně kontroly dalšího profilu po obnovení. Kontrola hranic ovládacích prvků a obrázků při hře na výšku i na šířku, dekódování zvuků, přechod do offline režimu a výměna cache. Skutečná zařízení ani poslechová kontrola českého hlasu nebyly součástí ověření.

## Verze 2.4.1

V pexesu mají zakryté karty otazník. Růžové skrývají obrázky, modré písmena. Tlačítko s okem **Ukázat** odkryje všechny karty a dovolí hrát s odkrytými dvojicemi. **Zakrýt** vrátí původní režim. Fialový okraj označuje výběr, zelený spojenou dvojici. Nápověda nemění skóre.
