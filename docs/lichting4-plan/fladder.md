# Fladder over Gouda: definitieve lijst (cyclus 3)

## Stand

Het spel is altijd haalbaar (zoeker 40 van 40 tot 150 punten op 960 × 540, 1100 × 540, 400 × 820 en
400 × 540; in deze ronde opnieuw gedraaid op de live regels, met zacht plafond, met landen op de
kaas en met het makkelijkere begin), maar het kan vastlopen na een botsing, verliest een record
bij pauze → Menu en legt alles uit met tekst. Alle punten van de tweede controle zijn nagekeken in
de code en overgenomen; nergens was ik het oneens, op één plek ga ik verder dan de controle
(`#mute` en `#to-menu` uit de tabvolgorde, punt 5).

**Voor elke stap geldt**
- Eerst, één keer, geen commit: `npm install` in de map waar je bouwt (de worktree heeft geen
  `node_modules`, `npx eslint` werkt er nu niet).
- Eén commit per punt. Na elk punt: `npx eslint public/fladder tools/fladder-proef.mjs` groen,
  `grep -rn ' $' public/fladder` geeft niets, geen bestand boven 150 regels (`wc -l public/fladder/*.js`),
  en in de browser: **pagina herladen, console leeg, het menu toont "Beste score: …" en Start werkt.**
- Wie een getal in `config.js` of een regel in `world.js` verandert, draait `node tools/fladder-proef.mjs`
  (punt 8): 40 van 40 op alle vier de maten, anders gaat de wijziging niet door.
- De browser van de app tekent in een verborgen paneel alleen bij een schermafdruk en geeft
  `requestAnimationFrame` geen tijd mee: kijk in een gewoon Chrome-venster (`npm run dev`,
  `/fladder/index.html`). Nieuwe bestanden in `public/` ziet Vite pas na een herstart.
- Alles blijft een eigen spel: eigen musje, eigen tekeningen in code, eigen tonen. Geen Blender
  (`blender-c2.md`: Fladder blijft in code getekend). Geen WebGL in dit spel, dus geen WebGL-kaart.
  Geen trillen (staat er niet in: `grep -rn vibrate public/fladder` is leeg).

---

## Nu doen

### 1. `app.js` splitsen: schermen naar `screens.js` (gedrag blijft gelijk)

- **Waarom:** het kind merkt niets; `app.js` is 146 regels en de punten 2 t/m 6 en 11 komen erbij.
- **Hoe:** nieuw `screens.js` (± 45 regels) met het object `ui` (`app.js:13`), `show(name)` (`:40-43`),
  `showEnd(score, best, record)` (`:61-64`), `showMenu(best)` (`:81-82`) en
  `bindButtons({ start, again, menu, resume, pause })` (`:133-138`). `app.js` houdt `mode`, de
  wereld, `handle`, `press`, `frame`. `CLAUDE.md`: `screens.js` in de bestandenlijst.
- **Moeite:** S. **Hangt af van:** niets.
- **Controle:** `wc -l public/fladder/app.js` ≤ 115. Browser: herladen, console leeg; Start, drie
  torens, pauze, Verder, botsen, Opnieuw, Menu werken als voorheen.

### 2. Het eindscherm komt altijd, en onder de pauze schudt niets meer

- **Waarom:** pauzeer je (knop, Escape of tabbladwissel) in de 0,6 s na het landen, dan komt het
  eindscherm nooit en doet na "Verder" niets het meer; het kind zit vast.
- **Bewijs:** `app.js:95` zet een timer die alleen in `mode === 'play'` `endGame()` aanroept; de
  controleur zag het vastlopen in de browser. `drawScene` tekent door (`app.js:124`) terwijl
  `updateFx` alleen in `play` en `menu` loopt (`:113-119`): flits en schudden bevriezen onder de
  pauzekaart, veertjes blijven hangen op het eindscherm.
- **Hoe (`app.js`):**
  - timer op `:95` weg. `let overFor = 0;` op nul in `newWorld()`. In `frame()`:
    `if (mode === 'play' && world.state === 'over') { overFor += total; if (overFor > 0.6) endGame(); }`.
  - `pause()` begint met `if (mode !== 'play' || world.state === 'fall' || world.state === 'over') return;`.
  - in `frame()`: `else if (mode === 'end') updateFx(fx, total);`.
- **Juiste getal (controle had gelijk, zelf nagerekend):** een val duurt tot 1,02 s op 960 × 540 en
  1,47 s op 400 × 820; pauze is dus hooguit ± 2,1 s niet te gebruiken, daarna staat het eindscherm
  er. Een tabbladwissel in die tijd pauzeert niet; de lus staat dan stil en het eindscherm komt
  bij terugkomst.
- **Moeite:** S. **Hangt af van:** 1.
- **Controle (browser):** (a) vlieg tegen de zijkant van een toren en druk Escape tijdens de val:
  geen pauzekaart. (b) Laat je op straat vallen en druk Escape direct na het landen: geen
  pauzekaart, eindscherm na ± 0,6 s. (c) Wissel van tabblad vlak na een botsing en kom terug: het
  eindscherm staat er. (d) Kijken: 1,5 s na het eindscherm zijn er geen veertjes meer in beeld.

### 3. Een record gaat niet meer verloren

- **Waarom:** een kind dat op 25 punten via pauze → Menu stopt of het spel sluit, is zijn record kwijt.
- **Bewijs:** `best` wordt alleen in `endGame()` bewaard (`app.js:52-60`); `toMenu()` (`:78-83`)
  maakt een nieuwe wereld zonder naar de score te kijken.
- **Hoe (`app.js`):**
  - `function keepBest() { if (world && world.score > best) { best = world.score; saveBest(best); } }`.
    **`world &&` is verplicht:** `toMenu()` is ook de eerste aanroep bij het laden (`:145`) en dan
    is `world` nog `undefined` (`:15`); zonder die wacht start het spel niet meer (door de
    controleur gezien: `TypeError … reading 'score'`).
  - `let bestBefore = 0;` gezet in `startGame()` (`bestBefore = best`). `endGame()`:
    `const record = world.score > bestBefore; keepBest(); if (record) sound.record();`. Zo staat
    "Nieuw record!" er ook als een tabbladwissel het record al tussendoor bewaarde.
  - `keepBest()` ook in `toMenu()` vóór `newWorld()`, in de `visibilitychange`-luisteraar (`:140-142`)
    en in een nieuwe `addEventListener('pagehide', keepBest)` (het deurtje van de site haalt het
    iframe weg; `pagehide` gaat dan af en mag nog schrijven, door de controleur geprobeerd).
- **Moeite:** S. **Hangt af van:** 1.
- **Controle (browser):** `localStorage.removeItem('fladder')`, **herladen: console leeg, menu toont
  "Beste score: 0"**. Haal 2 punten, pauze → Menu: "Beste score: 2" en
  `JSON.parse(localStorage.fladder).best === 2`. Haal 3 punten, wissel van tabblad en terug,
  Verder, bots: "Nieuw record!" staat er.

### 4. Eindscherm: eerst je score zien, dan pas opnieuw

- **Waarom:** een kind dat nog aan het tikken is, raakt "Opnieuw" of "Menu" voordat het zijn score
  ziet; en een tik naast de knoppen doet nu niets.
- **Bewijs:** de wachttijd van 700 ms geldt alleen voor toetsen (`app.js:103`); de knoppen zijn
  meteen actief (`:134-135`); `.overlay` ligt met `z-index: 5` over `#stage` (`style.css:34-43`)
  en `pointerdown` hangt aan `#stage` (`controls.js:17`).
- **Hoe:** de klok woont op één plek, in `app.js`:
  - `const END_WAIT = 1000; const endReady = () => performance.now() - endAt >= END_WAIT;`
  - `press()`: `700` wordt `endReady()`. `bindButtons`: `again: () => endReady() && startGame()`,
    `menu` van het eindscherm: `() => endReady() && toMenu()` (het Menu van de pauze blijft direct).
  - `screens.js`: `pointerdown` op `#end` buiten een `button` roept `press()` aan;
    `setWaiting(on)` doet `ui.end.classList.toggle('wacht', on)`. In `frame()`:
    `setWaiting(mode === 'end' && !endReady())`.
  - `style.css`: `#end.wacht .row { opacity: 0.35; }`. Geen CSS-animatie: die liep bij de
    controleur op een andere klok dan de knoppen.
- **Keuze, bewust:** wie blijft tikken zit na precies 1 s op het klaarscherm van een nieuw potje.
- **Moeite:** S. **Hangt af van:** 1, 2.
- **Controle (browser):** bots en klik binnen 1 s op Menu en op Opnieuw: je blijft op het
  eindscherm, de knoppen zijn flets. Na 1 s zijn ze helder; tik naast de kaart: nieuw potje. Menu
  na 1 s: menu. `document.getElementById('end').classList.contains('wacht')` is 1,1 s na het
  eindscherm onwaar.

### 5. Toetsenbord: spatie en Enter doen de hoofdknop, de hoofdknop heeft focus

- **Waarom:** het menu belooft "Spatie" maar alleen Enter start; Enter op Start start twee keer; en
  een kind met alleen een toetsenbord komt met Tab eerst op de geluidsknop.
- **Bewijs:** `press()` kent `menu` niet (`app.js:100-104`), `controls.js:13` start alleen op Enter,
  `:17` kijkt niet naar `e.button`, `:11` niet naar `e.repeat`; `#mute` staat in `index.html:35`
  vóór het menu. Door de controleur gezien met echte toetsen.
- **Hoe:**
  - `controls.js`, bovenaan de toetsluisteraar:
    `const knop = e.target.closest?.('.overlay button'); if (knop && knop.getClientRects().length && (e.code === 'Space' || e.code === 'Enter')) return;`
    (alleen een zichtbare knop in een kaart regelt zijn eigen toets; dezelfde regel als
    Sterrensprong).
  - `Enter` roept `main()` aan in plaats van `start()`; in `app.js`
    `main: () => mode !== 'play' && press()`. Enter is dus geen fladdertoets (zo is het nu ook, en
    zo doet Sterrensprong het).
  - `press()` in `app.js`: `if (mode === 'menu') return startGame(); if (mode === 'pause') return resume();`
    daarna het bestaande (`play` fladdert, `end` na `endReady()` opnieuw).
  - Escape en P alleen als `!e.repeat`. `pointerdown`: `if (e.button > 0) return;`.
  - Focus (`screens.js`, in `show(name)`): `({ menu: 'start', pause: 'resume', end: 'again' })[name]`
    krijgt `focus({ preventScroll: true })`. Op het eindscherm mag dat meteen: de klik is in de
    eerste seconde al dicht (punt 4).
  - Verder dan de controle: `#mute` en `#to-menu` krijgen `tabindex="-1"` in `index.html` en een
    `blur()` na hun klik. Anders zet spatie met focus op de geluidsknop het geluid om én start het
    spel, en is spatie na een klik op ⏸ voortaan pauze. Geluid met het toetsenbord: toets M
    (`controls.js`, zelfde functie als de knop).
- **Moeite:** S. **Hangt af van:** 1, 4.
- **Controle (browser, echte toetsen, tijdelijk `console.count` in `startGame`):** herladen en
  meteen Enter: één keer starten, klaarscherm. Herladen, spatie: idem, het musje wacht nog. Spatie
  nog eens: het fladdert. Escape, spatie: verder. Bots, spatie blijven indrukken: minstens 1 s
  eindscherm, dan één nieuw potje. Tab tijdens het vliegen en dan spatie: fladder, geen pauze.
  Rechtsklik tijdens het vliegen: geen fladder. M: geluid om, het icoon wisselt.

### 6. De geluidsknop is weg tijdens het vliegen

- **Waarom:** een tik op de luidspreker rechtsonder is geen fladder: het kind valt en heeft daarna
  geen geluid meer.
- **Bewijs:** `#mute` staat vast rechtsonder, 48 px, `z-index: 6` (`style.css:171-187`); `show()`
  verbergt alleen de pauzeknop (`app.js:40-43`).
- **Hoe:** in `show()` (`screens.js`): `document.getElementById('mute').hidden = name === null;`.
  `.round-btn[hidden]` bestaat al (`style.css:45`). Onthouden blijft (`storage.js:22-23`).
- **Moeite:** S. **Hangt af van:** 1.
- **Controle (browser):** tijdens het vliegen is `mute.hidden` waar en is een tik rechtsonder een
  fladder; in menu, pauze en eindscherm is de knop er. Op 400 × 540 en 640 × 360, voor elke kaart:
  de rechthoek van `#mute` (`getBoundingClientRect`) overlapt geen enkele zichtbare
  `.overlay button`.

### 7. Rustiger bij "minder beweging"

- **Waarom:** wie op het apparaat "minder beweging" aan heeft, krijgt nu bij elke botsing toch een
  witte flits en een schuddend scherm.
- **Bewijs:** `fx.js:16-17`, `scene.js:41` en `:57-60`; `grep -rn reduced-motion public/fladder` is leeg.
- **Hoe (`fx.js`):** `const calm = typeof matchMedia === 'function' && matchMedia('(prefers-reduced-motion: reduce)').matches;`
  en in `addCrash`: `fx.flash = calm ? 0 : 1; fx.shake = calm ? 0 : 0.35;`. Veertjes blijven.
- **Moeite:** S. **Hangt af van:** niets.
- **Controle:** Chrome-ontwikkelhulp → Rendering → "prefers-reduced-motion: reduce", herladen,
  botsen: geen flits, geen schudden, wel veertjes. Zonder: als nu. `node -e "import('./public/fladder/fx.js')"`
  geeft geen fout (de `typeof`-wacht).

### 8. Het proefscript in de repo: `tools/fladder-proef.mjs`

- **Waarom:** het kind merkt niets; zonder dit script is geen enkel getal veilig te veranderen, en
  eerdere hulpscripts zijn telkens met de sessie verdwenen.
- **Hoe:** `/private/tmp/claude-501/s/123451856334/scratchpad/l4/c2-fladder/proef.mjs` (43 regels)
  en de plafond- en landingsproef uit `kaasland.mjs` en `kaasland2.mjs` samenvoegen tot één
  bestand in `tools/` (daar staan de OutMatch-tests al), met
  `import … from '../public/fladder/world.js'` en `config.js`. Aanroep:
  `node tools/fladder-proef.mjs [firstGap] [easyTowers]`. Uitvoer in de vorm van de andere tests
  (`ok` / `FOUT`, exitcode 1 bij een fout): zoeker 40 van 40 tot 150 punten op de vier maten; de
  tabel van de slordige tikker (ter informatie, geen eis). `CLAUDE.md`: één regel bij Fladder
  ("na een wijziging aan `config.js` of `world.js`: `node tools/fladder-proef.mjs`").
- **Moeite:** S. **Hangt af van:** niets (mag ook eerder).
- **Controle:** `node tools/fladder-proef.mjs` op de live regels: vier keer `40/40`, ± 20 s,
  exitcode 0; de tabel is gelijk aan die in het voorstel van cyclus 2 (kleuter 85% nul punten,
  groep 7-8 mediaan 15). `npx eslint tools/fladder-proef.mjs` groen.

### 9. Zacht plafond: bovenaan stoot je je hoofd

- **Waarom:** een kind dat snel tikt gaat nu af tegen een bovenkant waar niets te zien is, nog vóór
  de eerste toren.
- **Bewijs:** `world.js:115` (`b.y - r < 0`). Nagerekend: vijf tikken per seconde → af na 0,82 s,
  score 0. In het rekenmodel eindigt 57% van de potjes van de "kleuter" en 20% van "groep 3-4" zo.
- **Hoe (`world.js`, `step()`, na `const r = birdRadius(world);`):**
  `if (b.y < r) { b.y = r; b.vy = Math.max(0, b.vy); }` en `b.y - r < 0 ||` uit `crash`. Geen
  sluiproute: de boventoren botst vanaf −1000 (`:79`), de hoogste opening begint op 70
  (`TOWER.margin`). Teksten: `index.html:41` ("of de lucht bovenaan" weg) en `CLAUDE.md` ("kaas of
  straat raken = einde; tegen de bovenkant stoot je je hoofd"). `tools/fladder-proef.mjs` krijgt
  de eis erbij: acht tikken per seconde, tien seconden: nooit boven de rand, af tegen de eerste toren.
- **Moeite:** S. **Hangt af van:** 8 en **vraag 1** (bij "nee" vervalt dit punt, de rest loopt door).
- **Controle:** `node tools/fladder-proef.mjs`: 40 van 40 op alle vier de maten (in deze ronde al
  gedraaid op de kopie `plafond/`: 40/40, "keer boven de rand: 0"). Browser: spatie rammen vanaf
  de start: je gaat pas af tegen de eerste toren.

---

## Daarna

### 10. Het musje landt op de kaas in plaats van erdoorheen te zakken

- **Waarom:** na een botsing boven een ondertoren zakt het musje nu dwars door de stapel kaas naar
  de straat; dat oogt als een fout en het eindscherm komt later.
- **Bewijs:** in `fall` is er geen botsing met torens (`world.js:124-131`); torens worden vóór de
  straat en het musje erna getekend (`scene.js:44-46`).
- **Hoe (`world.js`):** `floorUnder(world)`: de toren met
  `Math.abs(t.x - b.x) < TOWER.width / 2 + birdRadius(world) * 0.5` en `b.y < t.bottom` geeft
  `t.bottom`, anders `world.ground`; in `fall` landen op die hoogte. `world.js` komt met punt 9 op
  146 regels: het volgende punt dat `world.js` raakt, splitst eerst. De landingsproef komt als eis
  in `tools/fladder-proef.mjs` (0 potjes eindigen ín een toren).
- **Moeite:** S. **Hangt af van:** 8, 9 (zonder 9: zelfde code, 4 regels minder).
- **Controle:** `node tools/fladder-proef.mjs`: 40 van 40, en 0 van 400 in een toren (op de kopie
  `kaasland/` nu: 313 op de kaas, 87 op straat, 0 erin, val gemiddeld 0,09 s). Browser: laat je in
  een opening op de ondertoren vallen: het musje ligt op de kaas, eindscherm na ± 0,6 s.

### 11. Na "Verder" wacht het musje op je eerste tik

- **Waarom:** nu valt het musje al terwijl de vinger nog op "Verder" ligt.
- **Bewijs:** `resume()` zet meteen `mode = 'play'` (`app.js:73-76`).
- **Hoe (`app.js`):** modus `hold`: `resume()` zet `mode = 'hold'`; `frame()` stapt dan niet;
  `press()`: `if (mode === 'hold') mode = 'play';` en fladdert daarna gewoon. Eén `if` voor de
  pauze, samen met punt 2: `pause()` mag vanuit `play` en `hold` (niet in `fall` of `over`), en
  `togglePause` behandelt `hold` als `play` (`:131` kent nu alleen `play` en `pause`); dan werken
  Escape, P en `visibilitychange` ook in `hold`. In `hold` tekent `drawScene` de score én de regel
  van `scene.js:53` ("Tik of druk op spatie om te fladderen"); punt 12 vervangt die regel door de
  hand. Enter doet niets in `hold` (geen speltoets).
- **Moeite:** S. **Hangt af van:** 2, 5.
- **Controle (browser):** pauze op 3 punten, Verder, vijf seconden niets doen: het musje hangt stil,
  score 3, de regel staat er; Escape: pauzekaart; Verder, één tik: het vliegt door.

### 12. Uitleg zonder lezen: een tikkende hand

- **Waarom:** alle uitleg is tekst en een deel van de spelers leest niet.
- **Bewijs:** `index.html:41-42`, `scene.js:52-53`.
- **Hoe:**
  - nieuw `hint.js` (± 50 regels): `drawHint(ctx, w, h, t, keys)` tekent rond (w / 2, h × 0,62) een
    eigen, eenvoudige hand met een kring die uitdijt, en als `keys` waar is
    (`matchMedia('(any-pointer: fine)').matches`) een spatiebalk ernaast. De hand drukt als
    `Math.sin(t * 4) > 0.9`.
  - klaarscherm: `t = world.time`; dat is het deinen van `world.js:95`, de hand drukt dus op het
    laagste punt, vlak voor het musje omhoog gaat. `world.js` verandert niet.
  - in `hold` (punt 11) staat `world.time` stil: geef daar `performance.now() / 1000` mee.
  - `scene.js`: "Klaar?" blijft op het klaarscherm, de lange zin vervalt op beide plekken.
  - `index.html`: alinea wordt "Help het musje tussen de kaastorens door!", Start-knop groter
    (28 px), de drie toetslabels blijven.
- **Moeite:** S tot M. **Hangt af van:** 11.
- **Controle (browser, 960 × 540 en 400 × 820):** de hand staat niet over het musje en niet in het
  menu (daar is `hint` `false`, `app.js:124`); hij beweegt ook in `hold`. De echte toets staat
  onder "Kijken met kinderen".

### 13. Een meter om op de echte apparaten te meten

- **Waarom:** het kind merkt niets; niemand weet of het spel op een school-Chromebook of de
  Samsung-tablet 60 beeldjes haalt, en zonder meting wordt er niets omgebouwd.
- **Bewijs van wat het kan kosten:** per beeldje een verloop, `clip()` en twee paden per kaas
  (`cheese.js:25-49`), `repeat()` tekent een hele periode stad buiten beeld (`skyline.js:8-11`),
  `dpr` tot 2 (`app.js:24`), doortekenen onder pauze en eindscherm (`:124`).
- **Hoe:** nieuw `meter.js` (± 35 regels), alleen geladen met een dynamische `import()` als
  `location.search` `meet` bevat. `app.js` meet de tijd rond `drawScene` en tussen twee beeldjes;
  de meter toont elke 2 s linksonder: gemiddelde tekentijd, en van de tijd tussen beeldjes het
  gemiddelde en de 95e percentiel. `?meet=nacht` zet de lucht vast op nacht (het zwaarste).
- **Grens:** na de derde toren, 30 s, liggend: tekentijd gemiddeld ≤ 6 ms en 95e percentiel tussen
  beeldjes ≤ 20 ms. Gehaald = er gebeurt verder niets. Niet gehaald: punt 21.
- **Moeite:** S. **Hangt af van:** 1; moet klaar zijn vóór het kijkmoment (vraag 4).
- **Controle:** `/fladder/index.html?meet=nacht` in een gewoon Chrome-venster toont drie getallen;
  zonder `?meet` niets te zien en in het netwerkpaneel geen `meter.js`.

### 14. De lucht wisselt elke 5 punten, met een feestje

- **Waarom:** de luchtwissel is de enige beloning onderweg en bijna geen kind onder groep 7 haalt
  de 10 punten (rekenmodel: "groep 5-6" 5% tegen 26% voor 5 punten).
- **Bewijs:** `PHASE_EVERY = 10` (`config.js:30`, gebruikt in `scene.js:17`).
- **Hoe:** `PHASE_EVERY` naar 5; volgorde blijft avond → nacht → ochtend (thumbnail en deelbeeld
  kloppen dan nog). In `handle()` bij `e.score % PHASE_EVERY === 0`: nieuw `addParty(fx, x, y)` in
  `fx.js` (12 sterren in een kring, 0,8 s; bij "minder beweging" 6) en `sound.phase()` (523, 659,
  784 Hz, elk 0,12 s, driehoek, volume 0,1; eigen tonen). Teksten: `src/data/games.js:37` ("Na
  elke 5 punten") en `CLAUDE.md`. Het krimpen op 10 en 20 punten (`SIZE.steps`) blijft.
- **Moeite:** S. **Hangt af van:** **vraag 2** (bij "nee": alleen het feestje, op elke 10).
- **Controle:** het getal raakt alleen `updateSky`, niet de regels; draai toch
  `node tools/fladder-proef.mjs` (40 van 40) omdat `config.js` verandert. Browser: op 5 punten
  verkleurt de lucht in 1,5 s, één deuntje, sterren; gedempt geen geluid.

### 15. Kaasmedailles

- **Waarom:** de enige reden om terug te komen is nu een getal; een plaatje begrijpt een kind dat
  niet leest ook.
- **Hoe:** `config.js`: `export const MEDALS = [5, 15, 30];` (één regel, zo aan te passen). Nieuw
  `medals.js` (± 50 regels): `medalFor(score)` geeft 0 tot 3; `medalRow(level)` geeft een SVG met
  drie eigen kaasrondjes aan een lint (brons `#cd7f32`, zilver `#c0c7d1`, goud `#ffd43b`, niet
  behaald `#d5dbe6`, elk met `<title>`). `index.html`: `<div id="end-medals">` en
  `<div id="menu-medals">`; `screens.js` vult ze met `medalRow(medalFor(best))`. Geen nieuwe
  opslag: de medaille volgt uit `best`. Een nieuw behaalde medaille krijgt een korte
  schaal-animatie (niet bij "minder beweging"). `CLAUDE.md` bijwerken.
- **Moeite:** S tot M. **Hangt af van:** 1, 3.
- **Controle:** `node -e "import('./public/fladder/medals.js').then(m => console.log([4,5,14,15,29,30].map(m.medalFor)))"`
  → `[0,1,1,2,2,3]`. Browser: `localStorage.fladder = '{"best":16}'`, herladen: twee gekleurde en
  één grijze medaille in het menu; op 400 × 540 en 640 × 360 past elke kaart in één schermhoogte
  en overlapt `#mute` geen knop (controle van punt 6 opnieuw).

### 16. Het musje krijgt een gezicht (in code)

- **Waarom:** het musje is het enige dat het kind de hele tijd ziet en is nu een ellips met één
  ellips als vleugel.
- **Bewijs:** `bird.js:36` (lijf 19 × 16) en `:96` (vleugel).
- **Hoe (`bird.js`, 108 regels):** zwart befje `ellipse(13, 5, 5, 4)` in `#2b1d14`, lichte wang
  `ellipse(4, 1, 5, 4)` in `#e8d2b0`, knipperen als `world.time % 3.4 < 0.12`, vleugel als pad met
  drie slagpennen. Boven 150 regels: oog en vleugel naar `bird-parts.js`. Een eigen huismus.
- **Moeite:** S. **Hangt af van:** niets.
- **Controle (browser):** schermafdruk op maat 1,3 (start) en in een opening na 20 punten (0,64):
  befje en oog blijven te zien. Botsen rekent niet met de tekening (`PHYS.radius`), de regels
  veranderen niet.

### 17. Gouda herkenbaar: Sint-Jan en De Waag in de gaten van de stad

- **Waarom:** in elke periode van 960 px schuiven twee lege stukken stad voorbij.
- **Bewijs:** dichte laag leeg van 0 tot 360 (stadhuis op 360, huizen vanaf 520, `skyline.js:92-95`);
  verre laag gat van ± 348 tot 542 (`HOUSES` springt van 298 naar 520, `:4-6` en `:89`).
- **Hoe:** nieuw `landmarks.js` (± 60 regels): `sintJan(ctx, x, base, night, color)` (lang schip
  230 × 64 met spitsboogramen, toren 34 × 150 met korte spits) en `waag(ctx, x, base, night, color)`
  (blok 96 × 70 met schilddak en luifel). In `drawSkyline`: `sintJan(ctx, ox + 50, ground, …)` in
  de dichte laag, `waag(ctx, ox + 396, ground - 40, …)` in de verre laag. `skyline.js` (128) blijft
  onder de 135. Eigen, gestileerde silhouetten.
- **Moeite:** S tot M. **Hangt af van:** niets; meet daarna opnieuw met punt 13.
- **Controle (browser):** in het menu een halve minuut laten schuiven: geen leeg stuk breder dan
  ± 60 px, niets overlapt stadhuis of molen; in de nacht branden de ramen.

### 18. Geluid met karakter: tjilpen in plaats van piepen

- **Waarom:** bij elke tik klinkt dezelfde piep en de botsing is een zaagtand; met tien tablets in
  een lokaal is dat veel (vermoeden).
- **Bewijs:** `sound.js:37-41`.
- **Hoe (`sound.js`, 42 → ± 80 regels, WebAudio zonder bestanden, dempknop blijft):**
  `unlockSound()` maakt één ruisbuffer van 0,3 s; `flap`: ruis 50 ms door een laagdoorlaatfilter op
  900 Hz, volume 0,05; `point(score)`: twee sinusglijders van 60 ms (3200 → 4200 en 3600 → 4600 Hz),
  volume 0,05, toonhoogte × `2 ** ((score % 5) / 12)` (`handle()` geeft `e.score` mee); `hit`: ruis
  120 ms door 400 Hz plus sinus 180 → 90 Hz, volume 0,12; `land` van 0,3 naar 0,15. Eigen tonen.
- **Moeite:** S tot M. **Hangt af van:** 14 (zelfde bestand); afstellen op het gehoor bij het
  kijkmoment.
- **Controle (browser):** een minuut spelen met geluid; 200 tikken achter elkaar: console leeg.
  Gedempt (knop of M): geen enkel geluid, ook na herladen.

---

## Later

### 19. Een makkelijker begin voor iedereen

- **Wat:** `firstGap` 210 → 230 en `easyTowers` 3 → 5 in `config.js`; voor iedereen gelijk.
- **Waarom nog niet:** in het rekenmodel helpt het de middengroep (mediaan 2 → 4) en de oudsten
  (15 → 24), de jongsten nauwelijks: die struikelen over het ritme, niet over de opening.
- **Moeite:** S. **Hangt af van:** 9, 12, het kijkmoment en **vraag 3**.
- **Controle:** `node tools/fladder-proef.mjs 230 5` → 40 van 40 op alle vier de maten (in deze
  ronde gedraaid op de kopie met plafond en landen: 40/40). Na de wijziging zonder argumenten
  opnieuw, en `CLAUDE.md` bijwerken ("De eerste 5 torens hebben een opening van 230").

### 20. Stroopwafels tussen de torens

- Alleen bouwen als een zoeker ≥ 90% van de wafels vangt én 150 punten haalt (de proef van cyclus 2
  ving 276 van 1153; het bewijs is er dus niet). Dan: regels in een nieuw `treats.js`, de wafel
  precies op het gemiddelde van twee middens, tekening in code, de eis in `tools/fladder-proef.mjs`.
  **Moeite:** M. **Hangt af van:** dat bewijs en het splitsen van `world.js`.

### 21. Sneller tekenen, alleen op meting

- Alleen als punt 13 op een echt apparaat de grens niet haalt; in deze volgorde, elk een commit met
  de meting ervoor en erna: (a) `repeat()` tot `x < w + 40`; (b) in `pause` niet opnieuw tekenen
  (in `end` wel, tot de veertjes weg zijn); (c) `dpr` hooguit 1,5; (d) kazen één keer op een los
  canvas en `drawImage` in `drawTower` (opnieuw bouwen in `fit()`, `jitter` blijft).
  **Moeite:** S, S, S, M. **Hangt af van:** 13 en het kijkmoment.

---

## Vragen aan de eigenaar

1. **Mag de bovenkant zacht worden (je stoot je hoofd in plaats van af te gaan)?** Advies: ja. Bij
   ja: punt 9. Bij nee: punt 9 vervalt en "bovenkant raken = einde" blijft; de rest gaat door.
2. **Mag de lucht elke 5 punten wisselen in plaats van elke 10?** Advies: ja. Bij ja: punt 14 zoals
   het er staat. Bij nee: alleen het feestje (sterren en deuntje) bij elke 10.
3. **Als kinderen uit groep 1 t/m 4 na punt 9 en 12 nog geen 3 punten halen: mag het begin dan voor
   iedereen makkelijker (opening 230, vijf makkelijke torens)?** Advies: ja, pas na dat kijken. Bij
   ja: punt 19 na het kijkmoment. Bij nee: de regels blijven zoals nu.
4. **Wie kijkt met twee of drie kinderen uit de onderbouw mee, op een Samsung-tablet en een
   Chromebook van school?** Advies: één moment van een kwartier, na punt 13. Zonder dat moment
   blijven punt 12, 18 en 19 ongetoetst en gebeurt punt 21 niet.
5. **Staat het spel op naam van een leerling of groep in plaats van "Al Qalam kids"?** Advies: laten
   staan tot de naam bekend is. Bij een naam: één regel in `src/data/lichtingen.js` en `CLAUDE.md`.

---

## Kijken met kinderen

- **Starten zonder hulp (punt 12):** twee of drie kinderen uit groep 1 t/m 4 die niet lezen, op de
  Samsung-tablet. Niets zeggen. Let op: tikken ze binnen 10 s op Start en daarna op het veld;
  begrijpen ze de hand; blijven ze tikken of houden ze de vinger erop?
- **Plafond en begin (punt 9, vraag 3):** dezelfde kinderen, vijf potjes elk. Schrijf per potje de
  score op. Let op: hoe gaan ze af (kaas, straat), halen ze 3 punten, raken ze gefrustreerd of
  proberen ze het opnieuw?
- **Eindscherm (punt 4):** zien ze hun score voordat het nieuwe potje begint, of tikken ze er
  doorheen? Is 1 s wachten te lang of te kort?
- **Pauze (punt 11):** laat een kind pauzeren en verder gaan: wacht het musje, en snapt het kind
  dat het moet tikken?
- **Geluid (punt 18):** met een leerkracht erbij, drie tablets tegelijk met geluid aan. Let op: is
  het uit te houden in een lokaal, hoor je het punt nog boven het fladderen?
- **Snelheid (punt 13, 21):** `?meet=nacht` op de Chromebook van school en de Samsung-tablet,
  liggend, 30 s na de derde toren; schrijf de drie getallen op. Ook kijken: hapert het beeld?
- **Toetsenbord (punt 5):** een kind op de Chromebook: vindt het spatie, en gebeurt er nooit iets
  dubbel?

---

## Geschrapt

- Medaillegrenzen als vraag: begin met 5 / 15 / 30, het is één regel in `config.js`.
- Volgorde van de luchten als vraag: avond → nacht → ochtend blijft, thumbnail en deelbeeld kloppen dan.
- "Mag het proefscript in de repo" als vraag: `tools/` bestaat al, gewoon doen (punt 8); niet in `scripts/`.
- Enter als fladdertoets (cyclus 2, punt 5): Enter is geen speltoets, zoals nu en zoals Sterrensprong.
- "Elke zichtbare knop regelt zijn eigen toets": te ruim, alleen `.overlay button`.
- CSS-animatie `wacht` van 1 s op de knoppen van het eindscherm: liep los van de klok van de knoppen; vervangen door een klasse.
- `keepBest()` zonder `world &&`: de pagina start dan niet.
- "Een val duurt hooguit een halve seconde": het is tot 1,02 s liggend en 1,47 s staand.
- Letters lokaal in plaats van via Google Fonts: besluit voor de hele site, niet voor dit spel.
- Verborgen hulp na twee slechte potjes: scores en medailles zijn dan niet meer te vergelijken.
- Blender-renders van musje, kaas en stad: `blender-c2.md` zegt niet doen; punt 16 en 17 doen het in code.
- "Ochtend eerst vanwege het contrast": nagerekend is de kaas tegen de ochtendlucht niet beter te zien.
- `resume()` die bij toestand `over` alsnog `endGame()` aanroept: lapmiddel, punt 2 haalt de timer weg.
- `pointer-events`-animatie als wachttijd: een tik valt dan door naar het speelveld.
- Pauzeknop kleiner met een onzichtbare rand: verandert niets.
- `medal` en `wafels` in `localStorage`: de medaille volgt uit `best`, de wafels zijn uitgesteld.
- Het musje laten opspringen in `world.js`: de hand volgt het deinen dat er al is.
- Water met spiegeling onder de huizen: onderaan ligt een straat.
- `dpr` naar 1,5 en kazen als plaatje zonder meting: eerst meten (punt 13, dan 21).
- Wafel ± 40 px naast de vlieglijn: lokt een botsing uit en is niet bewezen haalbaar.
- Aanpassing voor staand formaat: de zoeker haalt op 400 × 820 en 400 × 540 in 40 van 40 de 150 punten.
