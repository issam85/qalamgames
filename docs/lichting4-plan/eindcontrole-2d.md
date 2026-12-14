# Eindcontrole 2d: Mijn Leven, Zoek Schelp Kristal, Tiktak Boom Bom, Fladder over Gouda

Nagekeken tegen de worktree `review-l4` (commit e7a3142). Gedraaid in Node: de regels van Mijn
Leven (`cook.js`, `bath.js`, `shop.js`), `c3-ttbb/hit.mjs`, `c2-ttbb/sim.mjs`, `c2-fladder/proef.mjs`
op `base` en `plafond`, en `scene.js` van Tiktak Boom Bom. Niet gedraaid: alles wat een browser
vraagt. Er staat nergens `node_modules` (niet in de worktree, niet in de hoofdmap): `npm install`
is voor alle vier de lijsten de eerste stap, niet alleen voor Fladder.

"Nu doen" is per punt nagelopen, de rest op hoofdlijnen.

---

## Mijn Leven: klaar voor uitvoering: ja, met drie verbeteringen

Klopt met de code: punt 1 (16 dingen, 69 sterren; `judge` 0,57 / 0,7 / 0,85; `wash`), 2, 3, 4, 5
(de Node-controle met `toolPoint` geeft waar, zonder onwaar), 6, 8, 9, 10 (regels 21, 22, 28, 37,
39; `games.js:13, 15`; sitemap regel 17). Opgeslagen spellen worden door geen enkel punt onder
"Nu doen" geraakt (`cookedDay` en `before` staan alleen in het geheugen). Moskee en Mekka: alleen
de knop "Opnieuw" krijgt via `screen.js` de tweede tik (punt 6); de inhoud blijft ongemoeid.

Nog fout:

- **Punt 11 (thumbnail), de import.** `tools/mijnleven-beeld.html` importeert `/mijnleven/doll.js`.
  Vite weigert in de dev-server een import van een JS-bestand uit `public/` vanuit een pagina die
  hij zelf verwerkt ("Cannot import non-asset file … inside /public"). Niet uitgeprobeerd (geen
  `node_modules`), wel bekend gedrag van Vite 5. Verbetering: importeer met een relatief pad,
  `../public/mijnleven/doll.js`, `glans.js` en `decor.js`; dat werkt onder Vite én met een kale
  `python3 -m http.server` in de hoofdmap. Zet in de controle erbij: console van de pagina leeg.
- **Punt 7 ("Terug" in de kast), de klasse.** `<div class="meter-row">` om `#kast-title` maakt de
  titel blauwgroen: `kapper.css:26` (`.meter-row h2 { color: #0e7490 }`) laadt na `kast.css:70` en
  wint. Verbetering: een eigen klasse `title-row` in `kast.css` (flex, ruimte ertussen, midden
  uitgelijnd) in plaats van `meter-row`.
- **Punt 6 ("Zeker?"), de klok.** De timer van 3 s wordt niet gewist bij de tweede tik; tik je
  daarna binnen die 3 s opnieuw, dan springt de knop te vroeg terug. Verbetering: de timer in een
  variabele, `clearTimeout` bij elke tik op de knop.

Hoofdlijnen "Daarna": geen blokkades. Punt 12: `muted()` leest `localStorage` in `try/catch`
(zoals `storage.js`), niet alleen achter `typeof`. Punt 10 en 11 hangen aan vraag 4 en punt 25 aan
vraag 1; dat staat erbij.

---

## Zoek Schelp Kristal: klaar voor uitvoering: ja, met twee kleine verbeteringen

Klopt met de code: punt 1 (regels 36, 48, 49, 55 van `beach-input.js`), 2 (`pointer.js` wordt
alleen door `shower-room.js` gebruikt; de cursor tekent op `pointer`, `shower-scene.js:44`; elke
plek ligt meer dan 34 van de andere, dus "precies die plek" klopt), 3, 4 (`walk.moving` bestaat),
5 (de drie losse `.swatch`-regels zijn dood: elke kleur zit in een `.strip`), 6 (de rijen hebben
al een `key`, `outfit-pick.js:51` en `hair-pick.js:56`), 7, 8 (`.screen` zonder `active` is
`display: none`, dus de knop op het beginscherm houdt tijdens het lopen geen focus), 9, 10, 11.
Een oud bewaard spel laadt goed: `muted` valt terug op `false`.

Nog fout:

- **Punt 6, de controle.** "Vier keer op de pijl, de vijfde keer weer vooraan" hangt af van de
  breedte van het paneel (18 rondjes van 46 = 828 px, per klik 184). Verbetering: "klik tot bruin
  in beeld is; de klik daarna staat de strook weer vooraan (`scrollLeft === 0`)".
- **Punt 8, welke knop.** `.btn.green` op de eindkaart is "Terug" (`index.html:96, 135`), niet
  "Nog een keer". Dat is wat de controle beschrijft en het mag zo, maar zet het er in één zin bij,
  en vervang in `beach.js:50` en `sea.js:75` de regel `endEl.hidden = false` door `showEnd(endEl)`
  binnen dezelfde `if (walk === w)` / `if (swim === s)`, anders krijgt een oude tocht focus.

Hangt aan een vraag en dat staat erbij: punt 11 (vraag 1), 17, 18, 19.

---

## Tiktak Boom Bom: klaar voor uitvoering: ja, met drie verbeteringen

Klopt met de code en nagerekend: punt 2 (sim: 87,4 s, 19,0%, wachttijd 100,0 s bij 5 spelers,
38 tot 41% in de lucht), 5 (speler 2 schuift nu van (755, 256) naar (546, 183); `scene.js` laadt
in Node), 6 en 7 (`hit.mjs`: alle tikken goed, rondjes op (839, 346) en (564, 422)), 8 (ruis is
alleen positief, `sound.js:59`; het bestand laadt in Node met een nagemaakte `document`), 9, 10
(één luisteraar; Enter met ingedrukte toets start één keer omdat `begin()` de knop loslaat), 12,
13, 14. Geen opgeslagen spel in het geding; de dempstand blijft `tiktakboombom-geluid`.

Nog fout:

- **Punt 11 (`GameView.jsx`) staat ook in de lijst van OutMatch (punt 24), met dezelfde regel.**
  Verbetering: één commit, uit deze lijst, vóór alles wat op de site met toetsen wordt nagekeken;
  bij OutMatch vervalt het punt. Neem in de controle ook `/#fladder`, `/#schelpkristal` en
  `/#mijnleven` mee (die krijgen in hun eigen lijst focus op een knop).
- **Punt 13, de tekst op de site.** `src/data/games.js:19` zegt nog "Wie de bom vasthoudt als hij
  ontploft, ligt eruit". Verbetering: dezelfde zin als op het startscherm in de `blurb`, in de
  commit van punt 13.
- **Punt 14, nog één overlap staand.** Bij 4 of 5 spelers staat de speler op stoel 1 staand op
  (270, 232) met het rondje op (270, 90); het vierde uitgevallen kind staat op (268, 72)
  (`scene-hud.js:68`). Punt 14 lost dit alleen op voor 1 speler. Verbetering: in `drawTopBar` de
  rij staand links laten beginnen op x = 40 met stap 44 (vier kinderen eindigen dan op 172), of
  dit als bekend restpunt in de lijst zetten.

De drie spelregels (punt 17, 18, 21) hangen aan vraag 2, 1 en 3; dat staat erbij.

---

## Fladder over Gouda: klaar voor uitvoering: ja, met drie verbeteringen

Klopt met de code en nagerekend: punt 2 (timer op `app.js:95`), 3 (`world &&` is nodig, `toMenu()`
is de eerste aanroep), 4, 5, 6, 7, 8 en 9 (`proef.mjs` op `base`, gelijk aan de live regels:
vier keer 40/40 in 21 s; op `plafond`: vier keer 40/40; kleuter 85% nul punten). Het record
blijft onder dezelfde sleutel `fladder`, een oud spel laadt gewoon.

Nog fout:

- **De eslint-controle op het proefscript bewijst niets.** `eslint.config.js` geldt alleen voor
  `**/*.{js,jsx}`; een `.mjs` in `tools/` krijgt geen enkele regel en is dus altijd groen.
  Verbetering: schrap `tools/fladder-proef.mjs` uit de eslint-regel (de proef zelf is de controle),
  of zet in een eigen commit `mjs` bij `files` in `eslint.config.js` met `globals.node` voor
  `tools/`; dat is een gedeeld bestand, dus dan één keer en voor alle spellen.
- **Punt 5, de controle met spatie.** "Spatie blijven indrukken" start niets: de knop "Opnieuw"
  heeft focus en een knop klikt pas bij het loslaten. Verbetering: "spatie rammen: minstens 1 s
  eindscherm, dan één nieuw potje; houd je hem vast, dan start het bij loslaten".
- **Punt 11 (Daarna) botst met punt 5.** `main: () => mode !== 'play' && press()` laat Enter in
  `hold` wél fladderen, terwijl punt 11 zegt dat Enter daar niets doet. Verbetering in punt 11:
  `main: () => mode !== 'play' && mode !== 'hold' && press()`.

Punt 9 hangt aan vraag 1, punt 14 aan vraag 2, punt 19 aan vraag 3; dat staat erbij.

---

## Afspraken

- Toetsen: alle vier houden zich eraan (knop met focus regelt zijn eigen toets, hoofdknop krijgt
  focus, Enter is nergens een speltoets). Mijn Leven heeft alleen de fotokaart (punt 26, Daarna).
- Geluid: eigen WebAudio, geen bestanden, dempknop onthouden en nergens over een andere knop
  (Schelpkristal linksboven, Fladder weg tijdens het vliegen, Mijn Leven in de balk). Geen trillen.
- Hulpscripts: alles in `tools/`, met unieke namen per spel.
- Eigen figuren en beelden: ja; nergens Blender, nergens een bestaand figuur of liedje.
- Mijn Leven, religieuze inhoud: ongemoeid; geluid en de oplichtende knop slaan de moskee over.

---

## Onderlinge botsingen en volgorde

1. **`src/components/GameView.jsx`**: alleen Tiktak Boom Bom punt 11 (en dubbel bij OutMatch 24).
   Eerst doen, één keer. De toetsproeven "op de site" van Fladder 5, Schelpkristal 8 en Tiktak
   Boom Bom 10 slagen pas hierna; los op `/<spel>/index.html` slagen ze ook zonder.
2. **`src/data/games.js`**: Mijn Leven 10 (regel 13 en 15), Fladder 14 (regel 37, Daarna) en, met
   de verbetering hierboven, Tiktak Boom Bom 13 (regel 19). Verschillende regels: geen botsing
   als het na elkaar op één branch gebeurt. Volgorde maakt niet uit.
3. **`CLAUDE.md`**: elk punt werkt zijn eigen sectie bij, maar de lijsten wijzen met regelnummers
   (Mijn Leven 208 en 359, Tiktak Boom Bom 375 tot 388, Schelpkristal 588, 605 en 643, Fladder
   655). Na de eerste commit van een ander spel kloppen die niet meer. Zoek op de tekst, niet op
   het nummer, en werk de vier spellen na elkaar op één branch af (of rebase per spel).
4. **`index.html` in de hoofdmap, `public/sitemap.xml`, `public/thumbs/`, `public/og/`**: alleen
   Mijn Leven 10 en 11. Geen botsing.
5. **`tools/`**: geen dubbele namen. `eslint.config.js` wordt door geen lijst geraakt; zie de
   opmerking bij Fladder als iemand `.mjs` wil laten controleren.
6. **`pointer.js`**: Schelpkristal 2 kopieert het bestand van Mijn Leven zoals het nu is; Mijn
   Leven verandert het niet (de optilling zit daar in `ui.js`). Geen volgorde nodig. Beide spellen
   tillen 40 op: wordt dat na het kijken met kinderen 30, pas het dan in allebei aan
   (`LIFT` in `mijnleven/ui.js` en in `schelpkristal/shower.js`).
7. **Dev-server**: nieuwe bestanden in `public/` vragen een herstart van Vite; wie twee spellen
   tegelijk bouwt, deelt poort 3099.

Voorgestelde volgorde: `npm install`; Tiktak Boom Bom 11 (GameView); daarna per spel de eigen
lijst van boven naar beneden, de vier spellen na elkaar.
