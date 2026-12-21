# Tisdag Tycoon

Ett litet tycoon-spel i 3D (Three.js) där man driver Tisdag Tryckeri – ta order vid disken, tryck, skär och leverera, och bygg upp maskinparken.

**Köp & uppgradera**: en knapp med flikar för uppgraderingar, personal, maskiner och alla produkter (med exempelbilder). Spelet pausas medan menyn är öppen.

**Minispel**: vid varje maskin gör du ett litet moment själv – fyll på papper, passa registret, ställ in skärmåttet, rensa folie, följ konturen m.m. Spelen slumpas per maskin (`minispel.js`). Exempelbilderna på jobben finns i `produkter.js`.

**Mobil**: joystick nere till vänster för att gå (man kan fortfarande trycka där man vill gå).

**Personal**: Fredrik (design), Niklas och Nar (papper), Nisse och Erik (storformat), Anders och Johan (sälj) och Linda (ekonomi). De kostar en engångssumma och lön varje minut – räcker inte pengarna strejkar de.
- Vissa ordrar behöver **design** på designdatorn. Utan Fredrik får man stå där själv.
- Säljarna ger **säljordrar** i orderhyllan. De skickas från packbordet och måste sedan **faktureras** vid ekonomidatorn – det sköter Linda, annars får man göra det själv.

Testa snabbare med `index.html?fart=4`.

- `index.html` – spelet
- `lokal.html` – lokalen att titta runt i
- `maskiner.html` – maskinparken i 3D
- `models.js` – alla 3D-modeller (byggda i kod)
- `lokal.js` – planlösningen
- `assets/` – Tisdags logga

Allt är statiska filer, så sidan kan publiceras direkt (t.ex. GitHub Pages) utan byggsteg. Three.js laddas från jsDelivr.
