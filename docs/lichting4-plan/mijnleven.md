# Mijn Leven: definitieve lijst (cyclus 3)

## Stand

Het spel is af en speelbaar; de lijst herstelt één echte fout (sterren kwijt in de keuken), maakt slepen en tikken op een tablet betrouwbaar en voegt geluid, een zichtbare dag en uitleg zonder woorden toe. Alle punten van de tweede controle zijn in de code nagekeken (worktree `review-l4`, commit e7a3142) en overgenomen; Moskee en Mekka zitten in geen enkele stap, alleen in vraag 2.

Voor elke controle hieronder geldt ook: pagina herladen, console leeg, `node tools/mijnleven-test.mjs` groen, geen bestand boven 150 regels (`wc -l public/mijnleven/*`), geen spaties aan regeleinden. Paden zijn `public/mijnleven/` tenzij anders vermeld. Blender: nergens (blender-c2.md: niet doen).

Verwerking van de tweede controle, nagekeken:
- Punt 1 (gratis sterren de volgende dag): klopt. `cook` blijft in het geheugen `klaar` (`kitchen.js:24, 136`), `cookedMeal()` is dan gevuld (`:131`) en `rooms.js:38` laat "Klaar!" toe. Dagcontrole overgenomen (punt 2).
- Punt 2 (pan ligt waar de kom lag): klopt. Kom rond (150, 178) ± 95 × 70 (`cook.js:6, 36`), pan y 188–232 of pot y 134–240 (`cook-stove.js:45-54`). 700 ms overgenomen (punt 3). `fireStart` wordt ook na elke beurt gezet (`kitchen.js:47, 65`): de 700 ms geldt dus na elke keer omdraaien; dat is goed, want tot 1856 ms was een tik toch "te vroeg".
- Punt 3 (föhn-tik): klopt, `salon.js:106` vergelijkt `from === p` en `onDown` geeft `drag(p, p)` (`:119`). Eén keer omrekenen overgenomen (punt 5).
- Punt 4 (klasse `gold` in plaats van nieuwe CSS): klopt, `base.css:124`. Overgenomen.
- Punt 7 (thumbnail): klopt, `public/thumbs/mijnleven.webp` bekeken: drie vlakke meisjes met "Kleed je eigen meisje aan". Eigen punt 11.
- Punt 8: `reward()` wordt alleen voor de reis naar Mekka gebruikt (`rooms.js:70`, enige aanroep) en krijgt dus helemaal geen geluid; `done()` krijgt een derde argument `quiet`. `pulse()` blijft stil (`bathroom.js:95` gebruikt hem als aanwijzing tijdens het slepen). Splitsing van `kitchen.js` pas vóór het recept wisselen (punt 23): nageteld komt `kitchen.js` na punt 16 op 149 regels.
- Punt 9: de voorzorg "rooms bestaat nog niet" is geschrapt; `refresh()` loopt niet tijdens `connectRooms` (`app.js:108`, `rooms.js:62` is een latere klik).
- Punt 11: klopt, hartjes staan 16 uit elkaar (`family-scene.js:28`) en de dochters 60 (`family.js:7-8`). Vervangen door een wolkje per persoon (punt 19); de timer kijkt naar `blocked()` en naar bewegen (punt 20).
- Vraag 5 is geschrapt, punt 10a staat bij "Nu doen".

## Nu doen

### 1. Testbestand in `tools/`
- Wat: `tools/mijnleven-test.mjs` met de controles die nu al in Node kunnen.
- Waarom: het kind merkt niets; de bouwer kan na elke stap in één keer zien of de regels nog kloppen.
- Hoe: zoals `tools/outmatch-test.mjs`. Importeert `../public/mijnleven/cook.js`, `bath.js`, `shop.js`, `family.js`, `ui.js` (laden zonder scherm; `document` staat alleen binnen functies). Begin met: `phase()` loopt kom → roeren → vuur → klaar voor elk recept; `judge(0.57)` is `early`, `judge(0.7)` `good`, `judge(0.85)` `late`; de winkel is 16 dingen voor samen 69 sterren; `wash()` met spons op elke plek geeft stand 1. Eindigt met `console.log('ok', aantal)` en `process.exit(1)` bij een fout. Latere punten zetten hun regel erbij.
- Moeite: S.
- Hangt af van: niets.
- Controle: `node tools/mijnleven-test.mjs` drukt `ok` af; een getal in `cook.js` tijdelijk veranderen geeft een fout.

### 2. Keuken: een gerecht dat af is blijft af tot "Klaar!"
- Wat: wie kookt, met de pijl teruggaat en later terugkomt, vindt zijn gerecht nog en krijgt zijn sterren; een gerecht van gisteren telt niet.
- Waarom: nu krijgt het kind na het koken en eten geven "Maak eerst je gerecht af" en is het werk weg.
- Hoe: `cook.js`: `export const keepMeal = (cookedDay, day, rewarded) => cookedDay === day && !rewarded;`. `kitchen.js`: `today` erbij in de import van `ui.js` (regel 10), `let cookedDay = '';`, in `flip()` bij `klaar` `cookedDay = today();`, en regel 136 wordt `if (phase(cook) === 'klaar' && !keepMeal(cookedDay, today(), api.rewarded()))`. `rooms.js:65`: `initKitchen({ setMeal: set('meal'), rewarded: () => game.keukenDay === today() })`. `kitchen.js` komt op 145 regels.
- Moeite: S.
- Hangt af van: 1.
- Controle: Node: `keepMeal('d', 'd', false)` waar; `keepMeal('d', 'd', true)` en `keepMeal('d', 'e', false)` onwaar. Browser: couscous koken, pijl terug, in Gezin iedereen eten geven, Keuken in: gerecht staat er, "Klaar!" geeft 2 sterren en `JSON.parse(localStorage.mijnleven).keukenDay` is gevuld. Keuken weer in: lege kom. Daarna: koken, "Klaar!", drie kamers, slapen, Keuken in: lege kom en "Klaar!" geeft de melding "Maak eerst je gerecht af".

### 3. Vuur: alleen een tik op de pan telt, en niet in de eerste 0,7 s
- Wat: een tik op de balk of vlak na het roeren telt niet meer als omdraaien.
- Waarom: wie na het roeren zijn vinger optilt en weer neerzet krijgt nu "te vroeg" zonder iets gedaan te hebben.
- Hoe: `cook.js`: `export const TAP_GRACE_MS = 700;`, `export const onPan = (p) => Math.abs(p.x - 150) < 100 && p.y > 120 && p.y < 262;`, `export const panTap = (p, sinceMs) => sinceMs >= TAP_GRACE_MS && onPan(p);`. `kitchen.js:121`: `if (phase(cook) === 'vuur' && panTap(p, performance.now() - fireStart)) flip();` (de `else draw()` blijft). De gouden knop in het paneel roept `flip()` direct aan en werkt altijd.
- Moeite: S.
- Hangt af van: 1.
- Controle: Node: `panTap({x:150,y:206}, 800)` waar; `panTap({x:150,y:206}, 300)`, `panTap({x:150,y:40}, 800)` (balk) en `panTap({x:150,y:300}, 800)` onwaar. Browser: roeren tot het vuur aangaat, loslaten en meteen op dezelfde plek tikken: geen "te vroeg"; tik op de balk doet niets; tik op de pan in het groen en de gouden knop werken.

### 4. `salon.js` splitsen
- Wat: het knippen naar een eigen bestand; geen gedrag anders.
- Waarom: het kind merkt niets; `salon.js` is 149 regels en punt 5 en 16 hebben ruimte nodig.
- Hoe: `falling`, `fall()` en `snip()` (`salon.js:19, 33-39, 74-90`) naar nieuw `salon-cut.js`: `createCutter({ hair, setHair, say, renderPanel, draw })` geeft `{ snip, pieces }`; `draw()` in `salon.js` gebruikt `cutter.pieces()` voor `clippingsSvg`. CLAUDE.md: bestand erbij in de lijst van de kapper.
- Moeite: S.
- Hangt af van: niets.
- Controle: bij de kapper met de schaar door een lok slepen: de lok wordt korter, het stukje valt 0,7 s en verdwijnt; met een staart eerst "Je haar gaat los". `wc -l salon.js` onder 135.

### 5. Gereedschap werkt waar je het plaatje ziet (vinger)
- Wat: bij een vinger staat het plaatje 40 hoger dan de vinger; het werkt nu op de plek van het plaatje.
- Waarom: het kind legt de borstel op de knoop en er gebeurt niets (borstelkop 47,6 van de vinger, bereik 34: `ui.js:58`, `salon-actions.js:8`, `bath.js:9`).
- Hoe: `ui.js`: `const LIFT = 40;`, `export const toolPoint = (p) => (p && p.touch ? { ...p, y: p.y - LIFT } : p);`, `cursorSvg` gebruikt `LIFT`. Alleen bij slepen, `tap()` houdt de echte plek:
  - `salon.js` `onDown`: `const t = toolPoint(p); tap(p); drag(t, t);` (één object, anders telt de föhn-tik 1 in plaats van `TAP_DRY`). `onMove`: `const from = pointer ? toolPoint(pointer) : null; pointer = p; const t = toolPoint(p); if (p && pressed) drag(t, from || t);`.
  - `bathroom.js:115, 120`: `drag(toolPoint(p))`.
  - `family-room.js:103, 109`: `read(toolPoint(p))`.
  - `kitchen.js:104-107`: `stir(cook, toolPoint(from), toolPoint(p))`.
- Moeite: S.
- Hangt af van: 1, 4.
- Controle: Node: `SPOTS.every(([x, y]) => wash(SPOTS.map(() => 0), toolPoint({ x, y: y + 40, touch: true }), 'spons'))` waar, zonder `toolPoint` onwaar; `toolPoint({ x: 1, y: 50, touch: false }).y === 50`. Browser met aanraken aan (DevTools, apparaatbalk): de eerste haal met de borstel op het plaatje is raak; één tik met de föhn laat het percentage evenveel springen als met de muis; met de muis is alles als voorheen.

### 6. "Opnieuw" vraagt een tweede tik
- Wat: de eerste tik maakt de knop 3 s goud met "? Zeker?"; pas de tweede tik wist.
- Waarom: de knop staat naast "Klaar!" en wist in één tik alles (geknipt haar weer lang, `salon.js:133`; de hele kamer leeg, `mosque-room.js:126`).
- Hoe: alleen `screen.js` (35 regels). Na `el.innerHTML`: `el.addEventListener('click', confirm, true)` (capture, dus vóór de luisteraar van de kamer). `confirm(e)`: `const btn = e.target.closest('[id$="-reset"]')`; geen knop → niets. Heeft hij `data-sure` → attribuut weg, oude inhoud en klasse `blue` terug, tik doorlaten. Anders `e.stopPropagation()`, `data-sure` zetten, `classList.replace('blue', 'gold')`, inhoud `<span aria-hidden="true">?</span> Zeker?`, en na 3000 ms alles terug. Geen nieuwe CSS.
- Moeite: S.
- Hangt af van: niets.
- Controle: in bad, kapper, keuken, gezin, moskee en slaapkamer: één tik wist niets, twee tikken binnen 3 s wel, na 3 s is de knop weer blauw met "Opnieuw". Met Tab en Enter werkt het hetzelfde.

### 7. Kast: "Verras me!" kan terug
- Wat: na "Verras me!" staat er een knop "↶ Terug" die de vorige outfit terugzet.
- Waarom: één tik op de gouden knop vervangt alle zes de keuzes en kleuren (`wardrobe.js:49-52`).
- Hoe: `index.html:76`: `<div class="meter-row"><h2 id="kast-title"></h2><button id="kast-undo" class="undo" hidden>↶ Terug</button></div>`. `wardrobe.js` (58 regels): `let before = null;`; bij "Verras me!" eerst `before = api.getOutfit()`; tik op de knop: `api.setOutfit(before); before = null; render();`; `change()` en `showWardrobe()` zetten `before = null`; `render()` zet `undo.hidden = !before`. Stijl `.undo` in `kast.css` (klein, wit met paarse rand, minstens 44 px hoog).
- Moeite: S.
- Hangt af van: niets.
- Controle: outfit maken, `localStorage.mijnleven` kopiëren, "Verras me!", "Terug": `outfit` is gelijk aan de kopie en de knop is weg; na een eigen keuze is de knop ook weg. Schermafdruk 360 × 740 en 1366 × 650: de drie knoppen onderin nog in beeld.

### 8. Kleurknopjes groter, met een vinkje
- Wat: van 34 naar 44 px; het gekozen knopje krijgt een vinkje.
- Waarom: 34 px (telefoon 32) is klein voor een kindervinger en de gouden rand valt weg op goud en wit (`kast.css:99-110`, `kast-phone.css:49-51`).
- Hoe: `kast.css`: `.swatch` 44 × 44, `position: relative`; `.swatch[aria-pressed="true"]::after { content: "✓"; position: absolute; inset: 0; display: grid; place-items: center; font-weight: 800; color: #fff; text-shadow: 0 0 3px #000, 0 0 3px #000; }`. `kast-phone.css:44-51`: 44 px, `justify-content: flex-start`, `gap: 8px`. `liggend.css:68-70` staat al op 44.
- Moeite: S.
- Hangt af van: 7 (zelfde paneel, daarna samen meten).
- Controle: schermafdruk van kast, badkamer (make-up) en slaapkamer op 1280 × 800, 1366 × 650 en 360 × 740: alle knoppen onderin in beeld zonder scrollen; het vinkje is te zien op wit, goud en zwart. Past het op 360 × 740 niet: daar `flex-wrap: nowrap; overflow-x: auto` op `.swatches`.

### 9. Minder beweging als het apparaat daarom vraagt
- Wat: met "minder beweging" aan pulseert de knop niet; hij krijgt alleen de groene rand.
- Waarom: nergens in het spel staat `prefers-reduced-motion`; de enige animatie is `next` (`knoppen.css:75-85`).
- Hoe: nieuw `beweging.css` (`knoppen.css` is 149 regels): `@media (prefers-reduced-motion: reduce) { .is-next { animation: none; } .meter div { transition: none; } }`; link in `index.html` na `knoppen.css`. Punt 17 en 18 zetten hun regels hier ook. CLAUDE.md: bestand erbij.
- Moeite: S.
- Hangt af van: niets.
- Controle: DevTools → Rendering → "prefers-reduced-motion: reduce"; in de keuken een fout ingrediënt tikken: de goede knop krijgt een rand en beweegt niet. Dev-server eerst herstarten (nieuw bestand in `public/`).

### 10. De tekst op de site klopt weer
- Wat: de omschrijving zegt dat het een huis met acht kamers is.
- Waarom: ouders lezen nu "kleed je eigen meisje aan" en op de homepage "Er komen nog meer kamers bij!" (`src/data/games.js:13`).
- Hoe: de zin uit vraag 4 op `index.html:21, 28, 37, 39`; trefwoorden `:22` wordt "Mijn Leven, meidenspel, aankleden, kapper, koken, gezin, spel, game, Al Qalam, basisschool Gouda, Qalam Games"; `games.js:13` (`blurb`, zonder "Er komen nog meer kamers bij!") en `:15` (`howto`: "Kies een kamer in het huis. Maak af wat de kamer vraagt en druk op Klaar: dan krijg je sterren voor de winkel. Na drie kamers kun je gaan slapen en begint een nieuwe dag."); `<noscript>` in de hoofd-`index.html` als Mijn Leven daar met de oude zin staat; `public/sitemap.xml:17` `lastmod` op de dag van de commit.
- Moeite: S.
- Hangt af van: vraag 4.
- Controle: `grep -rc "eigen meisje aan" public/mijnleven/index.html src/data/games.js index.html` geeft overal 0; `node -e` met `JSON.parse` op de inhoud van het JSON-LD-blok slaagt; homepage op `localhost:3099`: de kaart en de spelpagina tonen de nieuwe tekst.

### 11. Thumbnail en deelbeeld opnieuw, uit de eigen tekeningen
- Wat: `public/thumbs/mijnleven.webp` (960 × 540) en `public/og/mijnleven.jpg` (1200 × 630) met het meisje in Glans-stijl in haar huis.
- Waarom: het plaatje op de homepage toont nog de oude vlakke meisjes en de tekst "Kleed je eigen meisje aan".
- Hoe: `tools/mijnleven-beeld.html` (module, importeert `/mijnleven/doll.js` `dollSvg`, `/mijnleven/glans.js` en `/mijnleven/decor.js`): muur, plankenvloer en raam uit `decor.js`, drie keer het meisje met een andere outfit (vaste keuzes, geen toeval), links de titel "Mijn Leven" in Fredoka, de regel "Jouw huis met acht kamers" en de groene knop "Speel nu"; `?og=1` zet het vak op 1200 × 630. `tools/mijnleven-beeld.sh`: headless Chrome (`--headless --screenshot --window-size=960,540 --virtual-time-budget=3000`) op `http://localhost:3099/tools/mijnleven-beeld.html`, daarna `cwebp -q 82` en voor het deelbeeld `sips -s format jpeg -s formatOptions 85`. Alleen eigen figuren. CLAUDE.md regel 208-210: "het hulpscript staat in `tools/`".
- Moeite: M.
- Hangt af van: vraag 4 (de regel onder de titel).
- Controle: `sh tools/mijnleven-beeld.sh` met de dev-server aan; `sips -g pixelWidth -g pixelHeight` geeft 960 × 540 en 1200 × 630; de webp is kleiner dan 60 kB; beide plaatjes bekijken: Glans-meisjes, geen afgesneden tekst, lettertype is Fredoka (niet het reservelettertype); de kaart op de homepage toont het nieuwe beeld.

## Daarna

### 12. Eén geluidsbestand, en het muziekdoosje gebruikt het
- Wat: nieuw `sound.js` met één `AudioContext` en de demp-stand; het muziekdoosje luistert ernaar.
- Waarom: het kind merkt nog niets; dit is de basis voor de dempknop en de geluidjes.
- Hoe: `sound.js`: `ctx()` (maakt één `AudioContext`, `resume()` als hij niet loopt, in `try/catch`, geeft `null` als het niet kan of als `muted()`), `muted()`, `setMuted(aan)` met sleutel `mijnleven-geluid` (`'uit'`), alles achter `typeof AudioContext`/`typeof localStorage` zodat het in Node laadt. `tunes.js:14-46`: `unlockAudio()` wordt `ctx()`, `playKey()` gebruikt `const audio = ctx(); if (!audio) return;`. `app.js:51` `open()` roept `ctx()` aan (dat is een `click`, dus daar mag geluid beginnen). CLAUDE.md: bestand erbij.
- Moeite: S.
- Hangt af van: 1.
- Controle: Node: `import('../public/mijnleven/sound.js')` laadt, `ctx()` geeft `null`. Browser: muziekdoosje speelt als voorheen; `localStorage['mijnleven-geluid'] = 'uit'`, herladen: het doosje is stil en de toetsen lichten nog op.

### 13. Dempknop in de balk
- Wat: een luidspreker-knop in elke balk, onthouden.
- Waarom: in de klas moet het geluid in één tik uit kunnen.
- Hoe: `<button class="sound-btn" aria-label="Geluid" aria-pressed="true">` vóór `.stars` in `screen.js:18` en `index.html:46, 70` (binnen de balk, dus niet onder het deurtje van de website rechtsboven: `base.css:67` houdt daar 66 px vrij). Nieuw `sound-button.js` (ongeveer 20 regels): één `click`-luisteraar op `document` voor `.sound-btn` die `setMuted` omzet en alle knoppen bijwerkt (luidspreker als SVG, met een streep als het uit is, `aria-pressed`); bij uitzetten ook `stopTune()`. Stijl in `knoppen.css` kan niet (149): in `beweging.css` hoort het niet, dus nieuw `geluid.css` (rond, 44 px). Import in `app.js`.
- Moeite: S.
- Hangt af van: 12.
- Controle: knop staat in het huis, de kast en alle zeven kamers; uit → herladen → nog uit; schermafdruk 360 × 740: titel, knop en sterren passen in de balk en niets ligt over elkaar, ook niet met het deurtje op de homepage (`/#mijnleven`).

### 14. De geluidjes, en de plekken die alle kamers delen
- Wat: zes korte eigen geluidjes; sterren, slapen en "dat mag nog niet" klinken.
- Waarom: een kind dat niet leest hoort nu niet of iets goed of fout ging.
- Hoe: in `sound.js` (blijft onder 110 regels), gain hooguit 0,15, elk via `ctx()`: `good()` driehoek 660 → 880 Hz 0,12 s; `wrong()` sinus 220 → 196 Hz 0,18 s; `star()` 784, 988, 1175 Hz om de 80 ms; `snip()` ruis 40 ms door een hoogdoorlaat van 3 kHz; `scrub()` ruis 60 ms, hooguit één per 150 ms; `sleep()` 523 → 392 → 262 Hz, elk 0,4 s. Aansluiten: `app.js` `done(key, what, quiet)`: `star()` alleen als er sterren zijn gegeven en niet `quiet`; `rooms.js:98` geeft `room === 'moskee'` mee; `rooms.js:82-83, 103`: `wrong()` (regel 103 niet bij de moskee); `bedroom.js` `fallAsleep()`: `sleep()`. `reward()` en `pulse()` blijven stil.
- Moeite: S.
- Hangt af van: 12, 13.
- Controle: Node: alle zes aanroepen zonder fout en zonder geluid. Browser: "Klaar!" in de kast geeft drie tonen, een tweede keer geen; "Slapen" te vroeg geeft de lage toon; in de moskee blijven "Klaar!", een foute stap en het eind van de reis stil; met de dempknop uit is alles stil.

### 15. `bathroom.js` splitsen
- Wat: het paneel naar `bath-panel.js`; geen gedrag anders.
- Waarom: het kind merkt niets; `bathroom.js` is 142 regels en punt 16 komt erbij.
- Hoe: `check()` en `renderPanel()` (`bathroom.js:49-74`) naar `bath-panel.js` als `renderBathPanel(bath, tool, pick, { choose, color, owned })`, zoals `salon-panel.js`. CLAUDE.md: bestand erbij.
- Moeite: S.
- Hangt af van: 5 (zelfde bestand).
- Controle: badkamer van begin tot eind: knoppen links wisselen, de meter loopt, het lijstje vinkt af, make-upkleuren kiezen werkt. `wc -l bathroom.js` onder 125.

### 16. Geluid in de kamers
- Wat: elke kamer (behalve Moskee en Mekka) laat horen wat er gebeurt.
- Waarom: zie 14.
- Hoe, per kamer één of twee regels: `kitchen.js` `pick()` goed → `good()`, fout → `wrong()`; `flip()` → `(verdict === 'good' ? good : wrong)()` (komt op 149 regels); `salon-cut.js` knip → `snip()`; `salon.js` `brush()` → `good()`, föhnen → `scrub()`; `bathroom.js` `drag()` bij een gewassen plek → `scrub()`, tanden klaar → `good()`; `family-room.js` `change()` → `good()`; `shop-room.js` gekocht → `star()`, te weinig sterren → `wrong()`. `mosque-room.js` en `mecca-scene.js`: niets.
- Moeite: S.
- Hangt af van: 4, 14, 15.
- Controle: elke kamer één keer doorlopen met geluid aan en uit; 10 s aan één stuk borstelen en wassen: geen toon die blijft hangen of stapelt; `grep -c "sound.js" mosque-room.js mosque.js mecca-scene.js` geeft 0.

### 17. De dag zichtbaar in het huis
- Wat: drie maantjes onder het meisje die vol lopen per kamer die vandaag af is; bij drie krijgt de slaapkamerknop een gouden rand met een maantje.
- Waarom: dat je drie dingen moet doen voor je kunt slapen staat nu alleen als tekst in de slaapkamer.
- Hoe: `rooms.js:106` geeft `{ screens, tired }` terug; `app.js:108`: `const rooms = connectRooms(...)`, `SHOW` uit `rooms.screens`; `refresh()` roept `renderDay(el, rooms.tired())` aan uit nieuw `day.js` (ongeveer 20 regels: drie maantjes als SVG, vol = goud, `aria-label="2 van 3 dingen gedaan"`) en zet klasse `is-sleepy` op `[data-room="slaap"]` als `done >= need`. `<div id="huis-dag">` in `index.html` na regel 51. Stijl in nieuw `dag.css` (`huis.css` is 146); geen animatie. CLAUDE.md: bestanden erbij.
- Moeite: S.
- Hangt af van: niets.
- Controle: drie kamers afmaken: na elke kamer een maantje erbij, na de derde de rand om de slaapkamer; slapen: alle maantjes leeg. Schermafdruk van het huis op 360 × 740 en 1366 × 650: alle acht kamers in beeld zonder scrollen.

### 18. Sterren die naar de teller vliegen
- Wat: na "Klaar!" vliegen de sterren in het huis naar de teller, die meetelt.
- Waarom: de beloning is nu een tekstmelding van 3,5 s.
- Hoe: nieuw `stars-fx.js` (ongeveer 40 regels): `done()` zet `pending = aantal`; `show('screen-huis')` start de vlucht (niet direct na `home()`: dat gaat via `history.back()`, `app.js:57`): per ster een `<span>` van het midden naar `.stars` met een CSS-overgang van 600 ms; de teller telt op. Met `prefers-reduced-motion`: geen vlucht, de teller verspringt (regel in `beweging.css`). Tijd met `setTimeout`, niet met de tijd van `requestAnimationFrame`.
- Moeite: S.
- Hangt af van: 9, 14.
- Controle: "Klaar!" in een kamer: twee sterren vliegen, de teller is daarna gelijk aan `JSON.parse(localStorage.mijnleven).stars`; tweede "Klaar!" op dezelfde dag: geen vlucht; na de vlucht staan er geen `<span>`-resten in de DOM.

### 19. Gezin: een wolkje met wat iemand wil
- Wat: boven papa en elke dochter een klein wolkje met het plaatje van wat als eerste ontbreekt (bordje, thee, bal, boek, bed).
- Waarom: je ziet lege hartjes maar niet welke knop erbij hoort.
- Hoe: `family.js`: `export const wantOf = (family, i)`: papa eten → thee; dochter eten → bal → boek → bed; `''` als alles gedaan is of ze slaapt. De glyphs uit `family-room.js:16-27` naar nieuw `family-icons.js` (`family-room.js` zakt naar ongeveer 122). `family-scene.js` (109): `wishBubble(i, glyph)`, 44 breed en 40 hoog op dezelfde hoogte als `bubble()` (`:95-101`), glyph op schaal 0,6; de dochters staan 60 uit elkaar, dus 44 past. Het grote wolkje met de keuken (`hungry`) gaat voor. CLAUDE.md: bestand en het wolkje erbij.
- Moeite: S.
- Hangt af van: 1.
- Controle: Node: nieuw gezin: `wantOf` geeft drie keer `eten`; na `act()` voor eten en thee bij papa `''`; een dochter met drie volle hartjes geeft `bed`. Browser: de uitlegregel afplakken en het gezin helemaal blij maken door alleen naar de wolkjes te kijken; wolkjes overlappen niet op 360 × 740.

### 20. Na 6 s niets doen licht de knop op die je nodig hebt
- Wat: in kapper, badkamer, keuken en gezin pulseert na 6 s stilstand de knop van de volgende stap.
- Waarom: de knop licht nu alleen op na een fout of een geweigerde "Klaar!".
- Hoe: nieuw `nudge.js` (ongeveer 25 regels): `let last = performance.now()`, bijgewerkt bij `pointerdown`, `pointermove` en `keydown` op `document`; `setInterval` van 1000 ms: is het actieve scherm een van de vier, is `blocked()` niet leeg en is er 6000 ms niets gebeurd → `pulse(knop van next())` en `last = nu`. `rooms.js` geeft `rules` door (`startNudge(rules, ['kapper', 'bad', 'keuken', 'gezin'])`). Geen geluid. De moskee doet niet mee (dat zou voorzeggen zijn).
- Moeite: S.
- Hangt af van: 9.
- Controle: keuken openen, 6 s niets doen: het eerste ingrediënt licht op; 10 s aan één stuk roeren: niets licht op; kapper zonder knopen, 10 s wachten: niets; moskee, 10 s wachten: niets.

### 21. Uitlegregel groter
- Wat: `.hint` van 14 naar 16 px (telefoon 12 → 14, lage liggende stand 11 → 13).
- Waarom: 11 tot 14 px is klein voor een beginnende lezer.
- Hoe: drie getallen in `kapper.css:47, 64, 80`.
- Moeite: S.
- Hangt af van: 8 (zelfde paneel, samen meten).
- Controle: schermafdrukken van kapper, keuken en moskee op 1280 × 800, 1366 × 650 en 360 × 740: "Opnieuw" en "Klaar!" in beeld, de langste uitleg ("Er is nog geen eten. Kook iets in de keuken, of speel eerst met de meisjes.") past.

### 22. Winkel: "nog 3 ★" en een knop die zegt dat hij uit staat
- Wat: bij wat je nog niet kunt betalen staat hoeveel sterren je mist; "Kopen" is ook voor een schermlezer uit.
- Waarom: de prijs staat als "· 4 ★" en `is-off` is alleen een klasse (`shop-room.js:63, 66`).
- Hoe: `shop-room.js:63`: label `${i.label} · nog ${i.price - stars} ★` als `stars < i.price`, anders zoals nu; `:66`: dezelfde voorwaarde ook met `setAttribute('aria-disabled', String(uit))`.
- Moeite: S.
- Hangt af van: niets.
- Controle: `localStorage` op 0 sterren zetten: overal "nog N ★", "Kopen" heeft `aria-disabled="true"`; met 10 sterren: gewone prijzen en kopen werkt.

### 23. `kitchen.js` splitsen
- Wat: het vuur naar `kitchen-fire.js`; geen gedrag anders.
- Waarom: het kind merkt niets; `kitchen.js` staat op 149 regels en punt 24 komt erbij.
- Hoe: `createFire({ getCook, say, draw, onScreen })` houdt `fireStart`, `burning` en `misses` en geeft `{ heat, wider, light, miss, restart, sinceMs }`; `burn()` verhuist mee. `flip()`, `choose()` en `showKitchen()` blijven in `kitchen.js` en gebruiken `fire.restart()` en `fire.miss()`. CLAUDE.md: bestand erbij.
- Moeite: M.
- Hangt af van: 2, 3, 16.
- Controle: de drie recepten van begin tot eind; drie keer te laat: het groen wordt breder; pijl terug tijdens het vuur en weer in: de balk begint opnieuw; de controles van punt 2 en 3 opnieuw. `wc -l kitchen.js` onder 125.

### 24. Een ander recept halverwege vraagt een tweede tik
- Wat: wie al bezig is en op een ander recept tikt, moet nog een keer tikken.
- Waarom: `choose()` gooit zonder vragen weg wat je deed (`kitchen.js:91-96`).
- Hoe: in `choose(recipe)`: is `progress(cook) > 0`, fase niet `klaar`, een ander recept en is dit niet de tweede tik op hetzelfde recept binnen 3000 ms → `pulse(knop)`, `say('Tik nog een keer voor een ander recept.')` en stoppen. "Opnieuw" heeft zijn eigen vraag (punt 6) en slaat deze over.
- Moeite: S.
- Hangt af van: 23.
- Controle: twee ingrediënten in de kom, tik op soep: niets weg, de knop licht op; tweede tik binnen 3 s: lege kom met soep; lege kom en een ander recept: wisselt meteen.

### 25. Kast: sterren pas na een verandering
- Wat: "Klaar!" in de kast geeft pas sterren als je vandaag iets hebt gekozen.
- Waarom: nu is kast open, "Klaar!" elke dag 2 sterren zonder iets te doen, en het telt mee voor het slapen (`app.js:114`, `rooms.js:74`).
- Hoe: `app.js:107`: `setOutfit: (o) => { set('outfit')(o); dressed = today(); }` met `let dressed = '';`. `app.js:114`: is `game.starDay !== today()` en `dressed !== today()` → `toast('Kies eerst iets moois uit je kast')`, `pulse` op de eerste `.item` en `wrong()`; anders `done(...)`. Na herladen moet het kind opnieuw iets kiezen. CLAUDE.md: regel bij de kledingkast.
- Moeite: S.
- Hangt af van: vraag 1, 14.
- Controle: `localStorage.removeItem('mijnleven')`, kast open, "Klaar!": geen sterren en een melding; één kleur kiezen, "Klaar!": 2 sterren; "Verras me!" telt ook als kiezen.

### 26. Fotokaart: toetsen
- Wat: als de foto opengaat krijgt "Opslaan" de focus; Escape sluit de kaart.
- Waarom: op een Chromebook staat de focus nu nog op de knop achter de kaart (afspraak voor alle spellen).
- Hoe: `app.js` `photo()`: na `photoEl.hidden = false` `document.getElementById('photo-save').focus()`; één `keydown`-luisteraar: `Escape` en de kaart is open → `history.back()`. Enter en spatie doen op de knop met focus hun eigen werk; in de kamers verandert niets aan de toetsen.
- Moeite: S.
- Hangt af van: niets.
- Controle: kast, "Foto": Enter slaat op, Tab + Enter op "Terug" sluit, Escape sluit; daarna werkt de terugknop van de browser nog één stap terug naar het huis.

## Later

### 27. Het huis als doorsnede, getekend in Glans
- Wat: elke kamerknop krijgt een kleine getekende kamer (muur, vloer, één herkenbaar ding) met de naam op een bordje; de omschrijving alleen nog in `aria-label`.
- Waarom: het eerste scherm is een raster van knoppen met tekst; een huis waar je in kijkt zegt zonder lezen wat het spel is.
- Hoe: nieuw `house-rooms.js` (één functie per kamer, vak 160 × 100, met `decor.js` en `house-icons.js`); `decorateHouse()` zet de tekening als eerste kind in de knop; stijl in `dag.css`. De knoppen blijven `<button>`. Eerste commit is alleen de badkamer, als proef voor de eigenaar; daarna één commit per kamer.
- Moeite: M.
- Hangt af van: 17 (zelfde scherm) en akkoord op de proef.
- Controle: Tab langs de acht kamers; 360 × 740 en 1280 × 800: elke knop minstens 44 px hoog en het huis één schermhoogte.

### 28. Meer om voor te sparen
- Wat: twee pyjama's en vier foto-achtergronden in de winkel; daarna een dagwens (plaatje in een wolkje in het huis, 2 extra sterren).
- Waarom: 16 dingen voor 69 sterren bij hooguit 15 per speldag: na vijf speldagen is alles gekocht.
- Hoe: groep `foto` in `shop.js:8`, sleutel `bg:<nummer>`, achtergrond als verloop met vormen in `photo.js`; dagwens in `daywish.js` (`family.js:78` heeft al `wish()`), `wishOf(dag)` kiest vast op de dagtekst en alleen uit wat gratis is; beloning via `reward('wishDay', 2, ...)` met `star()`; veld in `storage.js` (121 regels; boven 150 de nakijkfuncties naar `storage-check.js`). Elk onderdeel een eigen commit.
- Moeite: M.
- Hangt af van: 14, en wat de leerling kiest (zie "Kijken met kinderen").
- Controle: Node: voor 30 dagen op rij is de wens haalbaar met een nieuw spel zonder aankopen; zeven dagen geven minstens vier verschillende wensen; de winkel telt het nieuwe totaal.

### 29. Voordoend handje bij borstel, spons en lepel
- Wat: een doorzichtig handje dat het sleepgebaar één keer voordoet.
- Waarom: alleen als kinderen die niet lezen na punt 5, 19 en 20 nog vastlopen.
- Hoe: `demo.js` (onder 80 regels) via het bestaande `extra`-argument van `bustSvg`, `showerSvg` en `kitchenSvg`; tijd met `performance.now()`; niet in de moskee.
- Moeite: M.
- Hangt af van: de uitkomst van "Kijken met kinderen".
- Controle: eerste keer in kapper, bad en keuken: het handje beweegt 2 s en verdwijnt bij de eerste aanraking; met "minder beweging" staat het stil.

### 30. Vuur zonder alles opnieuw te tekenen
- Wat: in `burn()` alleen de pijl en de kleur bijwerken met `setAttribute` in plaats van `draw()`.
- Waarom: alleen als de meting op de tablet laat zien dat het hapert; op een Mac kost een tekening 0,38 ms.
- Hoe: `kitchen-fire.js` en `cook-stove.js`: de pijl krijgt een `id`, `burn()` zet `transform`.
- Moeite: S.
- Hangt af van: 23 en de meting (meer dan 5% van de beeldjes boven 33 ms).
- Controle: dezelfde meting opnieuw: onder 5%.

## Vragen aan de eigenaar

1. **Mag "Klaar!" in de kast pas sterren geven als het kind vandaag iets heeft gekozen?** Advies: ja. Ja → punt 25 wordt gebouwd; nee → punt 25 vervalt en de kast blijft elke dag 2 sterren geven.
2. **Welke leerkracht kijkt Moskee en Mekka na?** Advies: de groepsleerkracht, met het lijstje hieronder (tien minuten). Een naam → het lijstje gaat mee en elke wijziging wordt een eigen punt; niemand → alles blijft zoals het is, de kamer blijft stil en het staat open in CLAUDE.md.
3. **Hoe heet het spel, wie is de maker en hoe heten de dochters (nu "Mijn Leven", "Al Qalam kids", Amira en Noor)?** Advies: laten staan tot de leerling het zegt. Namen → één commit (`games.js`, `lichtingen.js`, `family.js:7-8`, SEO-blok); geen antwoord → niets verandert.
4. **Akkoord met deze tekst voor de site en "Jouw huis met acht kamers" op het plaatje?** "Speel Mijn Leven: een huis met acht kamers. Kleed je aan, ga naar de kapper, kook voor je gezin en verdien sterren voor de winkel. Een zelfbedacht spel van leerlingen van basisschool Al Qalam in Gouda. Gratis online te spelen." Advies: ja. Ja → punt 10 en 11; een andere zin → die zin op dezelfde plekken.
5. **Mag de regel "met Higgsfield-credits worden de plaatjes 3D-renders" uit CLAUDE.md (regel 359)?** Advies: ja, de Glans-stijl is overal doorgevoerd en een render breekt die. Ja → de regel wordt "Plaatjes blijven getekend in code (Glans)"; nee → de regel blijft en er verandert verder niets.

Lijstje voor de leerkracht (bij vraag 2; per regel "goed" of wat het moet zijn):
- de zeven stappen van wudu en hun volgorde (`mosque.js:5`);
- de vijf gebeden, het moment van de dag en de zin over de lucht (`mosque.js:7-13`), en de volgorde waarin ernaar gevraagd wordt (`:14`);
- de teksten bij tawaf, Zamzam en sa'i (`mosque-text.js:6-9`) en de tekening van de Kaaba en de figuurtjes (`mecca-scene.js`);
- dat "Klaar!" kan na wudu en de vijf gebeden achter elkaar (`rooms.js:40-43`) en dat de reis 3 sterren geeft (`rooms.js:20, 70`);
- de melding bij een fout gebed (`mosque-room.js:55`);
- geluid in deze kamer: stil (zoals nu gebouwd), of alleen het goed- en fout-toontje bij wudu en het kiezen van een gebed;
- bij een fout gekozen gebed: mag de lucht even oplichten zodat het kind naar het plaatje kijkt, zonder het antwoord te geven?

## Kijken met kinderen

- **Slepen met de vinger** (na punt 5), één kind van 5 tot 7 dat niet leest, Samsung-tablet: is de eerste haal met borstel, spons, lepel en boek raak? Lukt de onderste wasplek? Zo niet: `LIFT` naar 30.
- **Het vuur** (na punt 3), twee kinderen, tablet: krijgt iemand nog "te vroeg" zonder te tikken? Vinden ze de pan of de gouden knop?
- **"Zeker?"** (na punt 6 en 24), kind dat niet leest: begrijpt het de gouden knop met het vraagteken, of blijft het tikken tot alles weg is?
- **Geluid** (na punt 16), een groepje in de klas, tablet en de school-app op de tablet: is het niet te hard met vijf tablets tegelijk, vindt de leerkracht de dempknop, komt er geluid in de app na de eerste tik?
- **De dag** (na punt 17 en 18), kind dat niet leest: gaat het na drie maantjes uit zichzelf naar de slaapkamer?
- **Het gezin** (na punt 19 en 20): maakt een kind dat niet leest het gezin blij met alleen de wolkjes? Zo niet: punt 29.
- **Kleurknopjes en uitleg** (na punt 8 en 21), telefoon van een ouder en een Chromebook: staat alles in beeld, tikt een kind de goede kleur in één keer?
- **De leerling die het spel bedacht**: wat moet er in de winkel bij (pyjama's, foto-achtergronden, haarkleuren, iets anders) en klopt de proefkamer van punt 27 met haar idee? Dit bepaalt punt 27 en 28.
- **Meten op de tablet** (geen kind nodig): Samsung-tablet aan de Mac, `chrome://inspect`, Performance-opname van 10 s slepen bij de kapper en 10 s vuur in de keuken. Minder dan 5% van de beeldjes boven 33 ms = niets doen; anders punt 30.

## Geschrapt

- Vraag over vanzelf oplichten in de moskee (c2 vraag 5): de lijst sluit de moskee al uit.
- `pulse()` met geluid en `pulse(btn, quiet)` (c2 punt 8): `pulse()` is ook een aanwijzing tijdens het slepen; `wrong()` staat op de plekken waar iets fout is.
- Geluid in `reward()` (c2 punt 8): de enige aanroep is het eind van de reis naar Mekka.
- Glyphs in de hartjes (c2 punt 11): past niet in hartjes van 18 breed; vervangen door wolkjes (punt 19).
- Een eigen stijl `[data-sure]` (c2 punt 4): `.btn.gold` bestaat al.
- `LIFT` verlagen voor de onderste wasplek (c2 punt 3): die is te raken tussen y 308 en 340, binnen het vak.
- Voorzorg "rooms bestaat nog niet" in `refresh()` (c2 punt 9): wordt tijdens het aansluiten niet aangeroepen.
- Splitsing van `kitchen.js` vóór het geluid (c2 punt 8): niet nodig (149 regels), staat nu vóór punt 24.
- Geluid in Moskee en Mekka als eigen vraag (c2 vraag 2 en 3): staat op het lijstje voor de leerkracht, tot dan stil.
- Kaart "geen WebGL": niet van toepassing, het spel tekent met SVG en één 2D-canvas voor de foto.
- Kamerachtergronden en het huis als Blender-render, 3D-renders: Glans-stijl is doorgevoerd, blender-c2.md zegt niet doen.
- Tekenen in twee lagen in zeven kamers: 0,38 ms per tekening; eerst meten.
- Afstand tellen in plaats van bewegingen: het verschil merkt een kind niet.
- Het koken bewaren na herladen: een minuut werk tegenover extra nakijkcode in `storage.js`.
- "Terugzetten" in de melding: vervangen door de tweede tik (punt 6).
- Lettertypen lokaal: hoort bij de hele site, niet bij dit spel.
- Het fotoboek: duurste deel met de minste winst; eerst winkel en dagwens.
- Een handje voor alle gebaren, ook tawaf: teruggebracht tot drie gebaren na een test (punt 29).
- Trillen bij fout: afspraak voor alle spellen.
