# Zoek Schelp Kristal: definitieve lijst (c3)

## Stand

Het spel is af en speelbaar (kleedhokje, strand, douche, zee, vrijspelen); wat er schort zit in de bediening op een tablet (tweede vinger, spons onder de vinger, verstopte kleuren), in het ontbreken van geluid en een dempknop, en in het strand dat zichzelf uitspeelt. Alle zeven aanpassingen van de tweede controle zijn in de code nagekeken en overgenomen; nergens was de controle ernaast. Alles blijft getekend in code (blender-c2.md: "niet doen" voor dit spel).

Nagekeken in de worktree `review-l4`, `public/schelpkristal/`. Niets gedraaid in een browser of op een tablet. Vaste regels voor elk punt: één commit, CLAUDE.md in dezelfde commit bijwerken, geen bestand boven 150 regels, geen spaties aan regeleinden, en na elke commit: `npm run dev`, `/schelpkristal/index.html` herladen, console leeg. Tests komen in `tools/` (zoals `tools/outmatch-test.mjs`: `check(naam, ok)`, import uit `../public/schelpkristal/`).

Wat de tweede controle veranderde, met het bewijs:

| Punt c2 | Uitspraak controle | Nagekeken | Gevolg |
|---|---|---|---|
| 2 spons | wassen moet op de opgetilde plek | bereik 34 (`shower.js:7`), plaatje 40 hoger: de spons raakt nooit wat eronder ligt | punt 2: plaatje en wassen zijn hetzelfde punt |
| 4 strook | `scrollLeft` in `colorRow` doet niets | de rij wordt los gebouwd (`dressing.js:84-92`) en pas op `:108` in de pagina gezet | punt 6: terugzetten in `render()` na `replaceChildren` |
| 6 dempknop | rechtsonder ligt de groene knop | `.kleed-buttons` onderaan het paneel (`kleed.css:143-148`, `index.html:76-77, 115-116`) | punt 9: linksboven naast de terugknop |
| 8 vrienden | test moet het echte bestand laden | `sim.mjs` importeert `./friends-new.mjs` | punt 11: test in `tools/` importeert `beach-friends.js` |
| 9 CLAUDE.md | bewering klopt niet | CLAUDE.md r. 534-645 beschrijft zee, vrienden, burkini, geluid en terugknop al | geschrapt; de ontbrekende CSS-namen gaan mee in punt 3 |
| 10 hulp | ding kan buiten beeld liggen | strand 2600, scherm 960 (`beach-world.js:4`, `beach.js:68`) | punt 13: ster aan de rand |
| 12 wens | tweede argument komt niet aan; elk waar argument = zwemkleding | `app.js:74` `go: (id) => show(id)`; `dressing.js:140-141` `if (swim)` | punt 14 en 15 |
| 14 zand | één veld is te weinig | zonder zand zou elke prinses glinsteren | punt 17: één veld met drie standen |

Zelf toegevoegd (afspraak voor alle spellen): punt 8, toetsen op het beginscherm en de eindkaarten; nu krijgt geen enkele knop focus (`grep "focus()"` in de map: niets).

---

## Nu doen

### 1. Tweede vinger stopt het lopen niet meer (strand en zee)
- **Wat:** alleen de eerste vinger telt.
- **Waarom:** een kind leunt met de hand op de tablet en de prinses loopt dan naar de handpalm.
- **Hoe:** `beach-input.js` (87 regels; strand en zee delen het, `sea.js:18`). `let id = null;` naast `point`. `pointerdown` (r. 36): na `preventDefault` `if (id !== null && !e.isPrimary) return; id = e.pointerId;`. `pointermove` (r. 48): `if (point && e.pointerId === id)`. `stop` (r. 49) krijgt `e`, begint met `if (e.pointerId !== id) return;` en zet `id = null`; `pointercancel` (r. 55) hetzelfde. `clear()` zet `id = null`. Het proefscript `sk-c2/finger.mjs` wordt `tools/schelpkristal-test-invoer.mjs`.
- **Moeite:** S.
- **Hangt af van:** niets.
- **Controle:** `node tools/schelpkristal-test-invoer.mjs`: vinger 1 op (600, 400), vinger 2 op (100, 500) erbij en weer los, vinger 1 naar (610, 400): het doel is achtereenvolgens (600, 400), (600, 400), (600, 400), (610, 400); na los van vinger 1 is het doel `null`. Browser: lopen met de muis en met een tik werkt nog; herladen, console leeg.

### 2. Douche: eerste vinger, één tekening per beeld, spons boven de vinger en hij wast daar
- **Wat:** de spons (douche, handdoek) staat bij een vinger 40 hoger en wast op de plek waar je hem ziet; een tweede vinger stoort niet.
- **Waarom:** nu zit het plaatje onder de vinger en laat elke losgelaten vinger het slepen los (`pointer.js:13-16, 29-30`).
- **Hoe:** `mijnleven/pointer.js` (55 regels, met `touch`, `active` en `onFrame`) over `schelpkristal/pointer.js` (31 regels) kopiëren. `shower.js` (34): `export const LIFT = 40;` en `export const lift = (p) => (p && p.touch ? { ...p, y: p.y - LIFT } : p);`. `shower-room.js`: `import { trackPointer, onFrame }`, `const redraw = onFrame(draw);`; in `down` en `move` (r. 86-95) `pointer = lift(p)`, `drag(pointer)` en `redraw()` in plaats van `draw()`. `shower-scene.js` verandert niet: de cursor tekent op `pointer`, dus plaatje en wassen zijn hetzelfde punt.
- **Moeite:** S.
- **Hangt af van:** niets. Verandert de lijst van Mijn Leven `pointer.js` eerder, kopieer dan die versie.
- **Controle:** nieuw `tools/schelpkristal-test-douche.mjs`: voor elke plek in `SPOTS` geeft `wash(sandy(), lift({ x, y: y + 40, touch: true }), 'spons')` een verandering op precies die plek; `lift({ x: 1, y: 2 })` (muis) is ongewijzigd; `lift(null)` is `null`. Browser, DevTools op een tablet (aanraken aan): de spons staat boven de aanwijzer en het zand eronder wordt schuim; met de muis staat hij op de muis. Herladen, console leeg.

### 3. Lang drukken selecteert niets meer
- **Wat:** geen blauwe selectie en geen menu bij lang drukken.
- **Waarom:** een kind houdt een knop vast en krijgt een kopieermenu over het spel.
- **Hoe:** `extra.css` (119; `base.css` zit op 146): `body { -webkit-user-select: none; user-select: none; -webkit-touch-callout: none; -webkit-tap-highlight-color: transparent; touch-action: manipulation; }`. In CLAUDE.md bij dit spel de vijf CSS-bestanden noemen die er nu niet staan: `start.css`, `kleed.css`, `kleed-phone.css`, `strand.css`, `douche.css`.
- **Moeite:** S.
- **Hangt af van:** niets.
- **Controle:** browser: tekst van een knop of de titel is niet te selecteren door te slepen; `getComputedStyle(document.body).userSelect` is `none`; de lijst met soorten en de kleurstrook schuiven nog. Herladen, console leeg.

### 4. Het handje verdwijnt ook als je met de pijltjes loopt
- **Wat/waarom:** het wijzende handje gaat alleen weg bij een tik (`beach.js:36`); op een Chromebook blijft het over het strand hangen.
- **Hoe:** in `tick()` na de stap (`beach.js:75`): `if (walk.moving) hand.hidden = true;`.
- **Moeite:** S.
- **Hangt af van:** niets.
- **Controle:** browser: strand openen, pijltje rechts: het handje is weg. Herladen, console leeg.

### 5. Kleedhokje opsplitsen en dode CSS weg
- **Wat:** voor het kind niets; het maakt ruimte voor punt 6 en 7.
- **Waarom:** `dressing.js` zit op 147 regels.
- **Hoe:** `SCREEN_CATS` met `label` (`dressing.js:25-36`) en `colorRow` (r. 84-93) naar nieuw `dressing-rows.js`. Weg: `kleed-phone.css:62-66` en `:90-94` en `kleed-fit.css:41` (de losse `.swatch`-maten; `.strip .swatch` op `kleed-fit.css:52` wint altijd en elke kleur zit in een `.strip`).
- **Moeite:** S.
- **Hangt af van:** niets.
- **Controle:** browser op 1024 × 768, 360 × 640 en 640 × 360: het kleedhokje ziet er gelijk uit (schermafdruk voor en na), bolletjes 36 px, Klaar! in beeld. Herladen, console leeg.

### 6. Kleuren: strook blijft staan, pijl naar de rest, 40 px
- **Wat:** na een tik op een kleur blijft de strook waar hij was; aan het eind van de strook staat een pijlknop; bolletjes 36 → 40 px.
- **Waarom:** van de 18 kleuren zijn er 11 verstopt zonder dat je het ziet, en na elke tik springt de strook terug naar kleur 1 omdat `render()` hem opnieuw bouwt.
- **Hoe:** `colorRow({ key, icon, swatches })` zet `strip.dataset.key = key` en voegt na de strook `<button class="strip-more" aria-label="Meer kleuren">` toe (40 × 40, `BUTTON_ICONS.pijl`): `strip.scrollBy({ left: 184, behavior: 'smooth' })` (4 bolletjes van 46), en aan het eind terug naar 0. In `render()`: vóór `swatchesEl.replaceChildren(...)` per `data-key` de `scrollLeft` in een `Map` lezen; erna (de rijen staan dan in de pagina) per strook `scrollLeft` terugzetten en `more.hidden = strip.scrollWidth <= strip.clientWidth`. Niet in `colorRow` zelf: een los element neemt `scrollLeft` niet aan. `kleed-fit.css:52`: 36 → 40 px; `.strip-more` in `kleed-fit.css`. CLAUDE.md: "rondjes 36 px" → 40.
- **Moeite:** S.
- **Hangt af van:** punt 5.
- **Controle:** browser 1024 × 768, soort Jurk: schuif naar "bruin", tik: de strook blijft staan en bruin heeft de gouden rand. Vier keer op de pijl: alle 18 gezien, de vijfde keer weer vooraan. Console: `getComputedStyle(document.querySelector('.strip .swatch')).width` is `40px`. 360 × 640 en 640 × 360: Klaar! blijft in beeld. Herladen, console leeg.

### 7. "Verras me!" terugdraaien
- **Wat:** na "Verras me!" staat in het notitievak een knop met een pijl terug die zet wat je aanhad terug.
- **Waarom:** één verkeerde tik gooit nu alles weg wat een kind had gekozen (`dressing.js:130-136`).
- **Hoe:** nieuw `surprise.js` (± 30 regels): `surprise(api, noteEl, render)` bewaart `const before = api.game.outfit`, zet `randomOutfit(api.game.owned, before.hood)`, bewaart, tekent, en toont via `pictureNote` een knop (`BUTTON_ICONS.terug`, aria-label "Terug naar wat je aanhad") die `api.game.outfit = before; api.save(); render();` doet en het vak leegt. `change()`, `pickLook()`, een andere soort en een tik op de prinses legen het vak al (`dressing.js:48, 60, 102, 127`), dus de knop verdwijnt bij een eigen keuze.
- **Moeite:** S.
- **Hangt af van:** punt 5.
- **Controle:** browser: `localStorage.schelpkristal` kopiëren, Verras me, pijl terug: de tekst in `localStorage` is gelijk aan de kopie, ook na herladen. Verras me en dan een kleur kiezen: de pijl is weg. Console leeg.

### 8. Toetsen: spatie en Enter op het beginscherm en de eindkaarten
- **Wat:** op het beginscherm heeft "Naar het strand" de focus; verschijnt "Alles gevonden!" of "Alle parels!", dan heeft de groene knop de focus. Spatie of Enter drukt hem in.
- **Waarom:** op een Chromebook moet een kind nu naar de muis grijpen om verder te komen.
- **Hoe:** nieuw `end-card.js`: `showEnd(el)` zet `el.hidden = false` en `el.querySelector('.btn.green').focus()`; `beach.js:50` en `sea.js:75` roepen het aan (dit bestand krijgt later ook het geluid en de wens, zodat `beach.js` op 128 en `sea.js` op 126 niet over de 150 gaan). `app.js` in `renderStart` niet, wel na `show('screen-start')`: `document.getElementById('to-strand').focus()`. Het zijn echte `<button>`s en `beach-input.js:28` houdt alleen pijltjes en WASD tegen, dus spatie en Enter doen de knop met focus; tijdens het lopen is er geen focus en doen ze niets. Geen eigen `keydown` erbij.
- **Moeite:** S.
- **Hangt af van:** niets.
- **Controle:** browser, alleen toetsenbord: herladen, spatie: het strand. Niets doen tot "Alles gevonden!" (± 40 s, na punt 11 ± 80 s): de groene knop heeft de rand van `:focus-visible` (`base.css:46`), Enter gaat terug naar het begin; daar weer spatie, wachten, Tab terug naar "Nog een keer", spatie: nieuwe tocht. Tijdens het lopen doen spatie en Enter niets. Console leeg.

### 9. Dempknop linksboven, onthouden
- **Wat:** een ronde knop met een luidspreker naast de terugknop; uit = alles stil, ook na herladen.
- **Waarom:** twintig tablets in één lokaal; de juf moet het geluid per tablet uit kunnen zetten.
- **Hoe:** `sound.js` (32): in `wake()` één `GainNode` `out` naar `audio.destination`, `ting` sluit aan op `out` (r. 26); `export function setMuted(on)` onthoudt de stand en zet `out.gain.value = on ? 0 : 1` (ook als het geluid later pas wakker wordt). `storage.js`: `muted: saved.muted === true`. `index.html` (143 → 144): `<button id="mute-btn" class="mute-btn" aria-label="Geluid" aria-pressed="false"></button>` direct na `#back-btn`. `extra.css`: `.mute-btn` deelt de regels van `.back-btn` (r. 4-19), met `left: calc(max(16px, env(safe-area-inset-left)) + 56px)`; `.back-btn[hidden] + .mute-btn { left: max(16px, env(safe-area-inset-left)); }`; `.mute-btn ~ .screen .bar { padding-left: 66px; }` en regel 21 wordt 122 px. `icons.js`: luidspreker met en zonder streep. `app.js`: klik wisselt `game.muted`, `save()`, `setMuted()`, `aria-pressed` en het icoon; bij het laden `setMuted(game.muted)`. Niet rechtsonder: daar ligt de groene knop.
- **Moeite:** S.
- **Hangt af van:** niets.
- **Controle:** schermafdruk van alle vijf de schermen op 1024 × 768, 360 × 640 en 640 × 360: de knop ligt nergens over een andere knop, de titel of de tellers. Dempen, herladen: `aria-pressed="true"`, kopen of oprapen geeft geen geluid; weer aan: wel. Console leeg.

### 10. Geluid: riedel, plons en tikje
- **Wat:** een oplopend riedeltje bij "Alles gevonden!", "Alle parels!", kopen en een afgeronde douchestap; een plons bij een parel; een zacht tikje bij een keuze in het kleedhokje en bij elke gewassen plek.
- **Waarom:** voor wie niet leest is geluid de duidelijkste "goed zo"; de douche is nu helemaal stil.
- **Hoe:** `sound.js` exporteert `tone(freq, at, len, vol)` en `noise(len, from, to, vol)` (beide via `out`). Nieuw `sound-fx.js`: `riedel()` = 523, 659, 784, 1047 Hz, elk 0,12 s, sinus, volume 0,12; `plons()` = 0,25 s witte ruis door een laagdoorlaatfilter van 1200 naar 200 Hz, volume 0,1; `tik()` = 0,05 s op 660 Hz, volume 0,06. Eigen klanken, geen bestaande melodie. Aanroepen: `showEnd()` in `end-card.js` (riedel), `sea.js:69` (plons in plaats van `ting(true)`), kopen in `dressing.js:76` (riedel na de `ting`), `change()` en `pickLook()` (tik), `shower-room.js:67` (tik; bij `stepDone` riedel).
- **Moeite:** S.
- **Hangt af van:** punt 8 (`end-card.js`) en 9 (`out`).
- **Controle:** browser met geluid aan, alleen toetsenbord: lopen en oprapen geeft een ting (het geluid wekt zichzelf, `sound.js:18`); kleur kiezen = tikje; douche: tikje per plek, riedel per stap; parel = plons; eindkaart = riedel. Dempknop uit: alles stil. Herladen, console leeg.

### 11. Vrienden wijzen aan, de prinses raapt op (na "ja" op vraag 1)
- **Wat:** een vriendje dat bij een schelp of kristal aankomt, blijft staan met het wolkje boven zijn hoofd. Loopt de prinses erheen, dan raapt zij op; komt ze 8 s niet, dan raapt het vriendje het alsnog op.
- **Waarom:** nu is "Alles gevonden!" er na 38 tot 42 s zonder dat het kind iets deed.
- **Hoe:** `beach-friends.js` (73). `const WAIT = 8;`, veld `since: -1` in `newFriends`. Bij aankomst (r. 57): `if (f.since < 0) f.since = now; if (now - f.since < WAIT) return;`, daarna de bestaande regels met `f.since = -1`. `f.goal` blijft staan tijdens het roepen, dus een ander vriendje kiest het niet (`taken`, r. 42). Bovenaan (r. 41): is het doel opgeraapt terwijl het vriendje riep (`f.goal.got && f.since >= 0`), dan `since = -1`, `goal = null`, `rest = REST`. `saying()`: `if (f.since >= 0) return f.goal;`. `drawSay` (`beach-draw.js:115`) krijgt `walk.time` mee en laat het wolkje wippen (`Math.sin(t * 6) * 4`) zolang `f.since >= 0`. Commentaar in `beach.js:3-4` en `beach-friends.js:1-4`, en de zin "Alleen vrienden: alles in ±42 s" in CLAUDE.md bijwerken.
- **Moeite:** S.
- **Hangt af van:** vraag 1.
- **Controle:** nieuw `tools/schelpkristal-test-vrienden.mjs`, dat `../public/schelpkristal/beach-friends.js` zelf laadt (niet de proefversie): 200 tochten zonder iets te doen duren 70 tot 90 s (proef: 77 tot 81); nooit twee vriendjes met hetzelfde doel; zet je de prinses binnen 42 px van een aangewezen ding, dan is het na één `step` opgeraapt, `it.by` leeg en het vriendje heeft `since -1`. Browser: één tocht spelen, het wolkje wipt. Herladen, console leeg.

---

## Daarna

### 12. Glinsteren in een eigen bestand
- **Wat/waarom:** voor het kind niets; `beach-draw.js` zit op 143 en punt 13 moet erbij.
- **Hoe:** het glinsteren (`beach-draw.js:52-58`) naar nieuw `beach-glint.js` als `drawGlints(ctx, walk, cam)`; `drawDark` roept het niet meer aan, `beach.js` wel, direct na `drawDark` (r. 94).
- **Moeite:** S.
- **Hangt af van:** niets.
- **Controle:** browser: het strand ziet er gelijk uit, dingen glinsteren nog boven het donker. Herladen, console leeg.

### 13. Hulp als je 10 seconden niets vindt
- **Wat:** is er 10 s niets opgeraapt, dan blijft het ding dat het dichtst bij de prinses ligt groot kloppen tot er iets is opgeraapt. Ligt het buiten beeld, dan klopt de ster aan die rand van het scherm, met een pijltje.
- **Waarom:** een ding is maar 23% van de tijd te zien, onder 80 tot 89% donker, en de laatste liggen tot 2000 px uit elkaar op een scherm van 960.
- **Hoe:** `beach.js` `collect()`: bij een vondst (van wie ook) `walk.lastFound = walk.time`. `beach-world.js` (75): `hintItem(walk)` geeft het dichtstbijzijnde ding dat er nog ligt als `walk.time - (walk.lastFound || 0) > 10`, anders `null`; `hintAt(it, cam)` geeft `{ x, edge }` met `x = Math.max(30, Math.min(930, it.x - cam))` en `edge` -1, 0 of 1. `drawGlints`: voor dat ding `shine = 0.6 + 0.4 * Math.sin(walk.time * 6)`, maat `10 + shine * 10` (gewoon: `6 + shine * 8`), getekend op `hintAt`; bij `edge` een driehoekje van 12 px naar buiten ernaast.
- **Moeite:** S.
- **Hangt af van:** punt 12.
- **Controle:** nieuw `tools/schelpkristal-test-strand.mjs`: `hintItem` is `null` op 9,9 s en het dichtstbijzijnde ding op 10,1 s, na `lastFound = time` weer `null`; `hintAt({ x: 2400 }, 0)` is `{ x: 930, edge: 1 }`, `hintAt({ x: 500 }, 0)` is `{ x: 500, edge: 0 }`. Browser: 10 s stilstaan bij het huisje: een ster klopt, zo nodig aan de rechterrand; ernaartoe lopen en oprapen: weg. Herladen, console leeg.

### 14. De deurtjes van het strandhuisje werken
- **Wat:** tik op de blauwe deur: de prinses loopt erheen en je bent bij de douche; de roze deur gaat naar het kleedhokje.
- **Waarom:** de deuren met bordjes zijn alleen getekend; het verhaal zoeken, douchen, aankleden loopt nu via het menu.
- **Hoe:** nieuw `beach-doors.js` (zonder tekenen): `DOORS = [{ go: 'screen-douche', x: 120, w: 100 }, { go: 'screen-kleed', x: 260, w: 100 }]`, y 240 tot 350 (gelijk aan `HUT.x + 30` en `+ 170`, `beach-scene.js:11, 70-75`); `doorAt(goal, walk)` geeft de deur als het doel in het vak valt, `walk.y === WORLD.top` (wordt exact geklemd, `beach-world.js:68`) en `Math.abs(walk.x - (x + 50)) < 50`. `beach.js:76`: vóór `input.clearGoal()` `const door = doorAt(input.goal(), walk); if (door) api.go(door.go);`. `app.js:74-77`: één `const go = (id, arg) => show(id, arg);` en die meegeven aan kleedhokje, strand en zee (nu `(id) => show(id)`, dat het tweede argument weggooit). `beach-scene.js` (145) haalt de deurmaten uit `DOORS`. Alleen een tik geeft een `goal` (`beach-input.js:68-72`): vasthouden of pijltjes brengen je nooit per ongeluk naar binnen; het menu blijft voor het toetsenbord.
- **Moeite:** S.
- **Hangt af van:** niets.
- **Controle:** `tools/schelpkristal-test-strand.mjs` erbij: doel op de deur en prinses ervoor = die deur; prinses 400 px verder = `null`; doel op het zand = `null`. Browser: tik op elke deur vanaf x = 300 en van rechts; met de pijltjes langs het huisje gebeurt niets. Herladen, console leeg.

### 15. Na de tocht zien wat je kunt kopen
- **Wat:** op de eindkaart van strand en zee staat het plaatje van iets op slot dat je nu kunt betalen, met een pijlknop naar het kleedhokje, waar de prinses het al past. Kun je nog niets betalen: het goedkoopste, met wat je nog mist.
- **Waarom:** wie niet leest, ontdekt nu pas in het kleedhokje dat schelpen iets opleveren.
- **Hoe:** nieuw `wish.js`: `wishFor(game)` loopt `CATS`/`prices` af, slaat over wat `hasItem` al geeft en geeft `{ key, i, need }`: eerst wat nergens iets mist (goedkoopste eerst), anders de kleinste som van `need` (`missing()` uit `unlock.js`, zo nodig exporteren). `index.html` (144 → 146): `<div class="end-wish"></div>` in `#strand-end` en `#zee-end`. `showEnd(el, game, go)` in `end-card.js` vult het met `itemPicture`, `countPart` voor wat mist en een pijlknop die `go('screen-kleed', { key, i })` doet; de focus blijft op de groene knop. `dressing.js:139-146`: `showDressing(arg)` met `const swim = arg === true;` (nu telt elk waar argument als zwemkleding); bij een object `cat` = de schermsoort waar `key` in `rows` staat, en na `render()` `tryItem(arg.key, arg.i)`. Alles gekocht: het vakje blijft leeg.
- **Moeite:** M.
- **Hangt af van:** punt 8 (`end-card.js`) en 14 (`go` met twee argumenten).
- **Controle:** nieuw `tools/schelpkristal-test-wens.mjs`: 10 schelpen en 5 kristallen geeft iets met `need` overal 0; een leeg spel geeft haarversiering nummer 5 met `need [0, 0, 3]` (`data.js:48`); alles in `owned` geeft `null`. Browser met `localStorage` op 10 schelpen: tocht uitspelen, pijlknop: het kleedhokje staat op de goede soort, de prinses past het en de gouden koopknop staat er. Knop Zwemmen opent nog bij Zwemkleding. Herladen, console leeg.

### 16. Kleedhokje sneller: eerst meten
- **Wat:** een tik op een kleur moet direct reageren.
- **Waarom:** de eerste controle mat 26 ms per tik op een Mac (2325 SVG-elementen), CLAUDE.md zegt "< 10 ms"; de tekst bouwen is 0,9 tot 1,15 ms, de rest is inlezen en tekenen door de browser. Onbekend is wat het op een trage tablet doet.
- **Hoe:** stap 1, alleen meten: Chrome DevTools, Performance, CPU 6× vertraagd, tien tikken op een kleur bij Jurk; grens van tik tot beeld 100 ms. Het getal komt in CLAUDE.md in plaats van "< 10 ms". Eronder: klaar, geen code. Erboven, stap 2 (eigen commit): `render()` splitsen in soortknoppen (alleen bij een andere soort), tegels en kleuren (bij kleur, soort of kopen) en de grote prinses (altijd); een tik op een tegel zet dan alleen `aria-pressed` om en de toetsenbordfocus blijft staan. Stap 3 alleen als het dan nog boven de 100 ms zit: tegels tekenen alleen de lagen binnen hun uitsnede.
- **Moeite:** S (meten), M per stap daarna.
- **Hangt af van:** punt 6 (zelfde `render()`); de meting op de echte tablet staat onder "Kijken met kinderen".
- **Controle:** de meting voor en na, met het getal in de commit. Na stap 2: Tab naar een tegel, Enter: de focus staat nog op die tegel. Herladen, console leeg.

### 17. Zand na de tocht, glinstering na de douche (na "ja" op vraag 2)
- **Wat:** na een tocht zitten er zandkorrels op de prinses (beginscherm en strand) en wordt de groene knop van de eindkaart "Naar de douche"; na het douchen glinstert ze tot de volgende tocht. Een nieuw of oud spel heeft geen van beide.
- **Waarom:** de douche onthoudt niets en levert niets op; zo wijst het spel zelf de volgende stap aan. Geen straf: met zand mag je alles.
- **Hoe:** één veld met drie standen. `storage.js`: `body: ['zand', 'fris'].includes(saved.body) ? saved.body : ''`. `beach.js`: bij "Alles gevonden!" `game.body = 'zand'`; in `start()` wordt `'fris'` weer `''`. `shower-room.js:67`: bij `washed(spots)` `api.game.body = 'fris'; api.save()` (`initShower` krijgt `save`, `app.js:76`). Nieuw `sand.js` (`princess.js` zit op 111): `bodyLayer(body)` = bij zand 10 korrels zoals `SAND` in `shower-scene.js` op vaste plekken op jurk en armen, bij fris 4 sterretjes met `sparkle` uit `glans.js`. `princessSvg` (`princess.js:77`, nu vijf argumenten) krijgt een zesde `extra` die achteraan komt; meegeven in `app.js:26` en `beach.js:117`, niet in het kleedhokje. Eindkaart strand: bij zand krijgt de groene knop het douche-icoon en gaat naar `screen-douche` (terug kan met de pijl linksboven).
- **Moeite:** M.
- **Hangt af van:** vraag 2, punt 8 en 14.
- **Controle:** browser: nieuw spel = geen zand, geen sterretjes. Tocht: zand op het beginscherm, ook na herladen. Douche af: sterretjes. Nieuwe tocht: sterretjes weg, na afloop weer zand. Een oud bewaard spel (zonder `body`) laadt zonder beide. Console leeg.

### 18. Foto van je prinses (na "ja" op vraag 3)
- **Wat:** een knop met een fototoestel in het kleedhokje: je prinses op een getekend avondstrand, PNG van 720 × 960.
- **Waarom:** een aankleedspel eindigt bij laten zien wat je gemaakt hebt.
- **Hoe:** nieuw `photo.js` naar `mijnleven/photo.js` (72 regels: delen met `navigator.share`, in de app van de school de tip in plaats van opslaan). Achtergrond in canvas: verloop `#16195a` → `#22417f`, maan, vijf sterren, strook zand; alleen de eigen prinses, geen naam en geen tekst erop. `index.html` zit dan op 146: eerst de vijf gelijke `.found`-tellers door `app.js` laten invullen (scheelt 4 lange regels), dan het venster.
- **Moeite:** M.
- **Hangt af van:** vraag 3; punt 5 (ruimte in `dressing.js`).
- **Controle:** browser: knop, PNG openen: 720 × 960, verlopen en haar kloppen, make-up en sieraden staan erop. `navigator.share` weghalen in de console: de knop bewaart het bestand. Herladen, console leeg.

---

## Later

### 19. Schatkist: elke tocht één nieuw ding (na "ja" op vraag 5)
- **Wat:** per tocht ligt er precies één bijzonder ding (gouden schelp, zeester, fles met briefje, regenboogkristal, …) tot de kist van twaalf vol is; een scherm met vakjes, nog niet gevonden = dezelfde vorm in één kleur.
- **Waarom:** alles kopen kost 132 schelpen, 34 kristallen en 22 parels: na ± 14 tochten doen schelpen niets meer.
- **Hoe (vier commits):** (1) `album-data.js` met twaalf tekenfuncties in de stijl van `beach-items.js`, eigen ontwerpen; (2) `newWalk(rand, album)` legt één `kind: 'rare'` neer dat nog niet in `album` zit, `storage.js` krijgt `album: []` met nakijken, de eindkaart telt uit `SHELLS`/`CRYSTALS` in plaats van de vaste "10" en "5" (`index.html:93`); (3) scherm `album.js` + `album.css`, kistknop op het beginscherm; (4) de gouden kroon als beloning, als de eigenaar die wil.
- **Moeite:** M (L met beloning).
- **Hangt af van:** vraag 5, punt 13 (de hulp wijst ook het bijzondere ding aan).
- **Controle:** `tools/schelpkristal-test-kist.mjs`: twaalf tochten met een vaste `rand` geven twaalf verschillende dingen, de dertiende geen. Browser: kist met 0, 3 en 12. Herladen, console leeg.

### 20. Het donker goedkoper: alleen na meting
- **Wat/waarom:** `drawDark` kostte 1,4 ms per beeld op een Mac; onbekend op de tablet.
- **Hoe:** tijdelijk `performance.now()` om `drawDark` (`beach.js:94`), gemiddelde over 300 beelden in de console, met CPU 6× vertraagd. Grens 4 ms. Erboven: het `dark`-canvas op 480 × 270 (`beach.js:64-65`) en in `drawDark` `d.setTransform(0.5, 0, 0, 0.5, 0, 0)`; het wordt al opgerekt getekend (`beach-draw.js:51`).
- **Moeite:** S.
- **Hangt af van:** punt 12.
- **Controle:** dezelfde meting erna, schermafdruk voor en na naast elkaar. Herladen, console leeg.

### 21. Strandhuisje en palmen in de Glans-stijl
- **Wat/waarom:** huisje en palmen zijn vlakke vormen naast verzorgde prinsessen; een verloop, een dunne donkere lijn en een glansje maken het één stijl, zonder extra bestanden.
- **Hoe:** `beach-scene.js` zit op 145: eerst `hut()` en `palm()` naar `beach-hut.js`, dan per vlak een `createLinearGradient` (licht boven, 16% donkerder onder) en een lijn van 2 px.
- **Moeite:** M.
- **Hangt af van:** punt 14 (deurmaten uit `DOORS`).
- **Controle:** schermafdruk voor en na bij het huisje, met de prinses ernaast. Herladen, console leeg.

---

## Vragen aan de eigenaar

1. **Mogen de vrienden een schelp eerst aanwijzen in plaats van hem meteen zelf op te rapen?** Advies: ja. Ja = punt 11 (een kind dat niets doet is na ± 80 s klaar in plaats van ± 40 s, en het spel loopt nooit vast). Nee = punt 11 vervalt, de rest blijft.
2. **Mag de douche bij de tocht gaan horen (zand na het strand, glinsteren na het douchen, zonder straf)?** Advies: ja. Ja = punt 17. Nee = de douche blijft een los spelletje.
3. **Mag een kind een plaatje van haar prinses opslaan of delen vanaf een schooltablet?** Advies: ja; er staat geen naam of tekst op en in de app van de school komt alleen een tip. Ja = punt 18. Nee = geen foto.
4. **Blijven de namen zoals ze zijn (prinsessen Lina, Sara, Yasmina, Roos; prinsen Adam en Yusuf; maker "Al Qalam kids") of geef je nieuwe door?** Advies: zo laten tot de leerling het zegt; het blijven eigen figuren. Zo laten = niets. Nieuwe namen = één kleine commit (`data.js`, homepage, CLAUDE.md).
5. **Wil je de schatkist (elke tocht één bijzonder ding, twaalf in totaal), en bij een volle kist een gouden kroon?** Advies: ja, met kroon. Ja = punt 19. Nee = na ± 14 tochten valt er niets nieuws meer te vinden.

---

## Kijken met kinderen

Alles hieronder vraagt een echte Samsung-tablet of Chromebook, of een kind; het houdt geen commit tegen.

- **Handpalm (punt 1 en 2), kind van 5 tot 7, tablet:** laat lopen en douchen met de hand op het scherm. Let op: loopt de prinses door, blijft de spons meedoen, en lukt het ook als de palm er eerder ligt dan de vinger (dan telt de palm; komt dat vaak voor, dan is er werk).
- **Spons boven de vinger (punt 2), zelfde kind:** raakt ze het zand in één keer, ook de onderste plekken bij de voeten?
- **Lang drukken (punt 3), tablet:** twee seconden op een knop, de prinses en een tegel: geen selectie, geen menu.
- **Kleuren (punt 6), kind dat niet leest:** vraag "kies bruin". Vindt ze de pijl zonder hulp?
- **Dempknop (punt 9), leerkracht en kind:** vindt de leerkracht hem zonder uitleg; drukt het kind er per ongeluk op in plaats van op terug? Komt het geluid terug na wisselen van app?
- **Vrienden (punt 11), twee kinderen:** loopt het kind naar het vriendje met het wolkje, of wacht ze tot hij het zelf pakt?
- **Hulp en donker (punt 13), tablet bij het raam:** vindt het kind de laatste twee dingen binnen een minuut? Zo niet, dan is het donker te donker voor een lokaal; de leerling wilde donker, dus eerst met haar bekijken voor er iets lichter wordt.
- **Deurtjes (punt 14):** tikt een kind uit zichzelf op een deur?
- **Snelheid (punt 16 en 20), echte tablet via `chrome://inspect`:** tik tot beeld in het kleedhokje onder 100 ms, `drawDark` onder 4 ms; op de Chromebook loopt het strand vloeiend.
- **Foto (punt 18), tablet in de browser en in de Samsung Kids-app:** delen werkt in de browser; in de app staat de tip en geen dode knop.

---

## Geschrapt

- **CLAUDE.md bijwerken als eigen punt (c2 punt 9):** de sectie beschrijft zee, vrienden, burkini, geluid en terugknop al; alleen vijf CSS-namen ontbreken en die gaan mee in punt 3.
- **Wassen op de plek van de vinger (c2 punt 2):** de spons raakt dan niet wat je ziet; plaatje en wassen zijn nu één punt.
- **`scrollLeft` zetten in `colorRow` (c2 punt 4):** een los element neemt het niet aan; het gebeurt in `render()`.
- **Dempknop rechtsonder (c2 punt 6):** ligt over de groene knop; hij staat linksboven.
- **Eén veld `sandy` (c2 punt 14):** dan glinstert elke prinses zonder zand; één veld met drie standen.
- **Vraag over een Blender-proef van het strandhuisje:** blender-c2.md zegt "niet doen"; punt 21 doet het in code.
- **Vraag of het donker lichter mag:** advies was nee; eerst de hulp van punt 13 en dan kijken met de leerling.
- **Naam van de prinses op de foto:** zonder naam hangt de foto niet aan de namenvraag.
- **Lettertypes lokaal:** besluit voor de hele site, niet voor dit spel.
- **Strand, zee en vondsten als Blender-render:** 80 tot 89% donker eroverheen, tot 600 kB op een spel van 50 kB, stijlbreuk.
- **Kans van 1 op 3 op een bijzondere vondst:** jonge kinderen begrijpen een lege tocht niet; één per tocht.
- **Golven en douchewater als doorlopende ruis:** twintig tablets in één lokaal; korte geluidjes volstaan.
- **`keydown` om het geluid te wekken:** `ting()` wekt het zelf (`sound.js:18`).
- **Douche in lagen splitsen:** 2,2 ms per tekening; `onFrame` is genoeg.
- **Tegel-HTML bewaren in een `Map`:** tekst bouwen is ± 1 ms van de 26.
- **Donker-laag bakken over 2600 px:** eerst meten; halve maat is drie regels (punt 20).
- **Wens op het beginscherm en als veld `game.wish`:** het beginscherm is vol; alleen de eindkaart (punt 15).
- **Grotere tellers met vondstplaatjes:** hing aan de renders.
