# Luna
Edukativní hra pro nejmenší

[Spustit hru](https://rascalvista.github.io/Luna/hra/)

## Písmenka s Lunou 2.4.1

Šest her pro předškoláky s českým hlasem, duhovou knížkou a ozdobami pro Lunu. Kostka v menu otevře poslech, velká a malá písmena, doplňování a pexeso. Až osm hráčů má vlastní pokrok uložený v prohlížeči.

- [Návod, testy a omezení](NAVOD.md)
- [Zdrojové soubory hry](hra/)
- [Přehled výběru obrázků](audit.tsv)

Pro místní spuštění použijte `python3 -m http.server 8000 --directory hra` a otevřete http://localhost:8000. Pro statický hosting je publikační složka `hra`. Příkaz `python3 build.py` vytvoří samostatný soubor HTML.
