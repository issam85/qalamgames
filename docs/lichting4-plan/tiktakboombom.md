# Tiktak Boom Bom: definitieve lijst (c3)

## Stand

Het spel werkt en de regels blijven zoals ze zijn; de lijst herstelt vooral wat een kind aan één tablet of Chromebook dwarszit: tikken die voor de verkeerde speler tellen, een rondje dat over iets anders valt, een knal die kraakt, een tekst die niet klopt en geen toetsenbord op start- en eindscherm. Alle punten van de tweede controle zijn in de code nagelopen en overgenomen (met twee eigen keuzes: een kortere zin bij de knal en één toetsluisteraar in plaats van twee); drie spelregels wachten op een ja of nee van de eigenaar.

Regelnummers hieronder zijn die van de live code in `public/tiktakboombom/` (worktree `review-l4`); na punt 1 schuiven ze. Elke controle eindigt met: pagina herladen, console leeg, `npx eslint public/tiktakboombom` groen, `wc -l public/tiktakboombom/*.js` alles < 150. Elk nieuw bestand komt in dezelfde commit in de bestandenlijst van `CLAUDE.md` (regel 385–388).

## Nu doen

### 1. Opsplitsen: `game.js` en `app.js` onder de 150 regels
- **Wat.** `game.js` is 152 regels, `app.js` 151; bijna elk volgend punt raakt ze.
- **Waarom.** Het kind merkt niets; zonder dit groeit elk punt over de richtlijn.
- **Hoe.** Nieuw `game-util.js`: `progress`, `alive`, `emit`, `nextAlive` (`game.js` 12–23). Nieuw `ending.js`: `explode`, `isFinished`, `finish` (69–92). `game.js` exporteert `progress` en `nextAlive` door (`scene.js` 2 haalt `progress` uit `game.js`). Nieuw `events.js`: `handle(e)` uit `app.js` 80–94 als `createHandler({ scene, fx, sound, showEnd })`. Geen gedrag veranderen.
- **Moeite.** S. **Hangt af van:** niets.
- **Controle.** Eén potje met 1 en één met 2 spelers spelen in de browser: tikken, knal en eindscherm zoals voorheen. De cijfers komen in punt 2.

### 2. Hulpscripts in `tools/`
- **Wat.** `tools/tiktakboombom-sim.mjs` en `tools/tiktakboombom-test.mjs`, naast de bestaande `tools/outmatch-test*.mjs` en in dezelfde vorm (`check(naam, ok)`, aan het eind het aantal fouten).
- **Waarom.** Het kind merkt niets; elk punt hierna heeft er een controle in, en de scripts in de scratchpad verdwijnen.
- **Hoe.** `sim`: de lus uit `c2-ttbb/sim.mjs` (vaste seeds `k * 7919 + humans`, 4000 potjes, speler drukt 0,4 s na de landing), maar op de echte `../public/tiktakboombom/game.js`, zonder de `globalThis.OPT`/`STAT`-regels: een knal in de lucht tel je door vóór elke `step` te onthouden of `g.flight` gezet was. `test`: begint met de vier gevallen uit `c2-ttbb/tap.mjs` (die nu nog fout gaan; markeer ze als "verwacht fout tot punt 6").
- **Moeite.** S. **Hangt af van:** 1.
- **Controle.** `node tools/tiktakboombom-sim.mjs` geeft: 1 speler duur 87,4 s en winst 19,0%; 5 spelers wachttijd 100,0 s; 38–41% van de knallen in de lucht. Dat zijn de cijfers van vóór punt 1, dus de splitsing heeft niets veranderd.

### 3. Pijl op "Spelers kiezen"
- **Wat.** `index.html` 61: `&#10229;` → `&#8592;`.
- **Waarom.** De lange pijl staat niet in elk lettertype (dan zie je een leeg vakje); regel 54 gebruikt `&#8592;` al.
- **Moeite.** S. **Hangt af van:** niets.
- **Controle.** Pauze openen: pijl zichtbaar op de blauwe knop.

### 4. Geschrokken gezicht als de bom valt
- **Wat.** Wie de bom laat vallen kijkt geschrokken in plaats van blij.
- **Waarom.** Nu lacht het kind terwijl er "Oeps!" staat (`scene.js` 80 sluit `g.drop > 0` uit, dus valt hij door naar regel 84 `happy`).
- **Hoe.** `scene.js` `poseOf()`, vóór de laatste `return`: `if (!flight && g.holder === i && g.drop > 0) return { mood: 'scared', arms: 'down', look };`.
- **Moeite.** S. **Hangt af van:** niets.
- **Controle.** Te vroeg drukken: gezicht bekijken tijdens de 0,8 s.

### 5. Bij 2 of meer spelers houdt iedereen zijn plek
- **Wat.** Wie eruit ligt laat een gat in de kring; niemand schuift op.
- **Waarom.** Nu verschuift speler 2 van (755, 256) naar (546, 183) zodra speler 1 uitvalt (`scene.js` 25 verdeelt de overgebleven kinderen opnieuw): aan één tablet moet je je poppetje steeds zoeken.
- **Hoe.** `scene.js` `targets()` (21–27): bij `g.humans >= 2` `map[i] = base + i * Math.PI / 3` voor elke `i` in `seated(g)`; bij 1 speler blijft het zoals nu. `drawArrows()` kan al met ongelijke gaten (`scene-bg.js` 40–41). `CLAUDE.md` regel 375–381 aanvullen (vaste plekken).
- **Moeite.** S. **Hangt af van:** 2.
- **Controle.** `tools/tiktakboombom-test.mjs`: 2 spelers, `players[0].out = true`, 60 keer `scene.update(g, 0.05)` → positie van speler 2 gelijk aan ervoor. Browser: potje met 2 spelers, de pijlen overbruggen het gat.

### 6. Het gouden rondje onderaan naast het poppetje (liggend)
- **Wat.** Voor de kinderen in de onderste helft van de kring staat het rondje (en het "Wacht…"-bordje) schuin naast het poppetje, aan de buitenkant, in plaats van erboven.
- **Waarom.** Liggend valt het rondje van de speler rechtsonder (755, 266) nu op het naambordje van de speler erboven (755, 274), en dat van de speler onderaan (480, 342) op "TIK… TAK…" (480, 324). Dat is nu al zo bij 3, 4 en 5 spelers (`scene.js` 104 en 106: `p.y - 142` en `p.y - 134`).
- **Hoe.** `scene.js`: nieuwe functie `promptAt(p)`: liggend (`view.w > view.h`) en `p.y > view.cy` → `{ x: p.x + (p.x >= view.cx ? 84 : -84), y: p.y - 62 }`, anders `{ x: p.x, y: Math.max(36, p.y - 142) }`. `drawPerson()` gebruikt hem voor `drawKeyPrompt` en (met `y + 8`) voor `drawWait`. Staand verandert niets.
- **Moeite.** S. **Hangt af van:** 5 (vaste plekken, anders schuift het rondje mee).
- **Controle.** Nagerekend (`/private/tmp/claude-501/s/123451856334/scratchpad/l4/c3-ttbb/hit.mjs`): de rondjes komen liggend op (839, 346) en (564, 422), minstens 50 px van elk naambordje, buiten "TIK… TAK…" en binnen beeld. Neem die drie controles over in `tools/tiktakboombom-test.mjs`. Browser, 5 spelers liggend: schermafdruk als de bom bij speler 3 en bij speler 4 ligt, niets overlapt.

### 7. Eerlijk tikken: elk kind een vast vak
- **Wat.** Een tik telt alleen in het vak (of op het rondje) van een speler die nog meedoet. Tik je in het midden, bij een computerkind of op de plek van iemand die eruit ligt, dan zie je een grijze kring en gebeurt er niets.
- **Waarom.** Nu telt een tik bij een computerkind én in het midden voor speler 2, en tikt een uitgevallen speler op zijn oude plek dan laat speler 2 de bom vallen (`nearestHuman()`, `scene.js` 42–53, kiest altijd de dichtstbijzijnde speler). Aan één tablet geeft dat ruzie.
- **Hoe.** `scene.js`: `nearestHuman()` wordt `humanAt(g, x, y)`, in deze volgorde:
  1. Voor elke speler die nog meedoet: ligt de tik binnen 45 px van `promptAt(pos(i))` → die speler.
  2. Dode zone, kleiner dan de getekende ovaal: `((x - cx) / (0.2 * rx)) ** 2 + ((y - (cy - 8)) / (0.2 * ry)) ** 2 < 1` → `-1`.
  3. Het vak: `a = atan2((y + CHEST - cy) / ry, (x - cx) / rx)`, `stoel = ((Math.round((a - base) / (Math.PI / 3)) % 6) + 6) % 6`; `players[stoel].human` als die `>= 0` is en niet `out`, anders `-1`.
  `presses.js` `onTap()` (29–30): bij `-1` `o.fx.ripple(x, y, '#9e9e9e')`. Met 1 speler telt nog steeds elke tik. `CLAUDE.md` regel 375–376: `humanAt()` en vaste vakken.
- **Moeite.** S. **Hangt af van:** 5 en 6.
- **Controle.** `tools/tiktakboombom-test.mjs`, liggend en staand (`scene.setPortrait(true)`), voor elke spelerstoel bij 2, 3, 4 en 5 spelers: tik op voeten, naambordje, bom (y − 44), hoofd (y − 100), het rondje en 30 px links, rechts, boven en onder het rondje → de eigen speler. Verder: computerkind → -1, midden (480, 324) → -1, speler eruit en tik op zijn plek → -1. De stoelen en het rondje zijn zo al nagerekend in `hit.mjs`: alle 90 tikken goed, ook stoel 3 en 4 liggend, waar het voorstel van c2 misging. Browser (Chrome-apparaatmodus, 2 spelers): tik bij een computerkind = grijze kring, bom blijft liggen.

### 8. De knal kraakt niet meer
- **Wat.** Een ronde, vrolijke tekenfilmknal die niet vervormt (geen echt explosiegeluid).
- **Waarom.** De ruis is `Math.random() * (1 - i / size)` (`sound.js` 59): alleen positief, dus een gelijkspanning van ± 0,45, plus een sinus van 0,6 (regel 78–79): samen boven 1, en dat kapt de luidspreker van een tablet af.
- **Hoe.** `sound.js`: `export function noiseData(size, rand)` met `(rand() * 2 - 1) * (1 - i / size)`. Eén uitgang, gemaakt in `unlockSound()`: `GainNode` 0,7 → `DynamicsCompressorNode` → `ctx.destination`; `tone` en `noise` sluiten daarop aan. `boom()`: ruis 0,5, sinus 0,4 van 140 → 40 Hz. De dempknop blijft zoals hij is (onthouden in `tiktakboombom-geluid`, ligt over geen andere knop).
- **Moeite.** S. **Hangt af van:** 2.
- **Controle.** `tools/tiktakboombom-test.mjs`: `sound.js` roept bij het laden `document.addEventListener` aan (regel 35), dus eerst `globalThis.document = { addEventListener() {} }` en dan `await import(...)`; `noiseData(48000, Math.random)` heeft een gemiddelde tussen -0,02 en 0,02 en een minimum onder 0. Browser op vol volume: knal kraakt niet, de andere geluiden zijn niet merkbaar zachter.

### 9. Het tikken vertelt hoe ver de bom is, en een plopje bij het vangen
- **Wat.** Het tikken wordt hoger en iets harder naarmate de lont opraakt; vang jij de bom, dan hoor je een zacht plopje.
- **Waarom.** Het tikken is altijd 1250/930 Hz (`sound.js` 73); wie niet naar de bom kijkt (of niet kan lezen) hoort het einde niet aankomen.
- **Hoe.** `game.js` 103: `emit(g, 'tick', { n, p })` (`p` staat op regel 100 al klaar). `sound.tick(n, p)`: `tone((n % 2 ? 1000 : 800) + 500 * p, 0.05, 'square', 0.05 + 0.04 * p)`. Nieuw event `land` in `land()` als de ontvanger een speler is en niet `early`; `sound.catch = () => tone(300, 0.06, 'sine', 0.12, 200)`; `events.js` geeft beide door.
- **Moeite.** S. **Hangt af van:** 8.
- **Controle.** Test: 20 s `step()` → elk `tick`-event heeft `0 <= p <= 1` en `p` loopt op; een worp naar een speler zonder druk geeft één `land`. Browser, ogen dicht: je hoort het einde aankomen.

### 10. Start- en eindscherm met het toetsenbord
- **Wat.** Spatie of Enter = Start, cijfers 1–5 kiezen het aantal spelers, in de pauze spatie of Enter = Verder, op het eindscherm (na 1 s) = Opnieuw.
- **Waarom.** `input.js` 43 negeert elke toets zodra er een scherm ligt en geen knop krijgt focus; op een Chromebook moet je na elk potje naar het touchpad.
- **Hoe.**
  - Eén luisteraar, geen tweede: `input.js` 43 wordt `if (!h.playing()) { h.onScreenKey(e); return; }`. Zo kan de starttoets nooit ook als speltoets tellen (spatie is bij 3 en 5 spelers een spelertoets; een tweede luisteraar zou na `begin()` een grijze kring geven).
  - Nieuw `screen-keys.js` (± 30 regels), `createScreenKeys({ screen, choose, start, resume, again })` → `onScreenKey(e)`: `e.repeat` negeren; `Digit1`–`Digit5` en `Numpad1`–`Numpad5` op het startscherm → `choose(n)` (ook als een knop focus heeft); daarna `if (e.target.closest?.('button')) return;` (de knop handelt zijn eigen toets af); `Space`/`Enter` → `e.preventDefault()` en `start()`, `resume()` of `again()`; `again()` pas 1 s na `showEnd()`.
  - Focus (`app.js` `show()`): startscherm → `$('start').focus({ preventScroll: true })`, pauze → `$('resume')`, eindscherm → `$('again')` na 1 s als het scherm er nog ligt (daarvoor wordt er nog op spatie en → geramd). Een cijferknop geeft na de klik de focus aan `#start` (anders kiest Enter opnieuw in plaats van te starten).
  - `controls.css`: `.btn:focus-visible { outline: 4px solid #ffd43b; outline-offset: 3px; }` als er nog geen zichtbare rand is.
- **Moeite.** S. **Hangt af van:** 1.
- **Controle.** Op `/tiktakboombom/index.html`, zonder muis na het laden: `3`, Enter → spel start met 3 spelers, geen grijze kring bij de start. Zelfde met spatie. Na afloop meteen spatie rammen → niets; na 1 s Enter → nieuw potje. Klik op `4`, dan Enter → start met 4 (niet opnieuw kiezen). Escape → pauze, Enter → verder. Spatie ingedrukt houden op het startscherm start één keer.

### 11. Op de site werkt het toetsenbord zonder eerst te klikken (raakt alle spellen)
- **Wat.** Het spel krijgt de focus zodra het geladen is.
- **Waarom.** Nagegaan in de code: `src/components/GameView.jsx` 77–82 zet het `iframe` neer zonder `ref`, `onLoad` of `focus()`, en in heel `src/` staat maar één `focus()` (de tabs in `Lichtingen.jsx` 39). Na een klik op een spelkaart ligt de focus dus op de site en niet in het spel: toetsen doen niets tot je in het spel klikt. Punt 10 werkt op qalamgames.nl pas hierna.
- **Hoe.** `GameView.jsx`, op het `iframe`: `onLoad={(e) => e.currentTarget.focus({ preventScroll: true })}`. Eén regel, maar geldt voor elk spel in een iframe (ook de Hajj-game op een ander domein). `CLAUDE.md`: één zin bij "Knoppen bij een spel".
- **Moeite.** S. **Hangt af van:** niets; niet in een browser bewezen, de controle hieronder is het bewijs.
- **Controle.** `npm run dev`, `/#tiktakboombom` openen en niets aanklikken: `3`, Enter start het spel. Zelfde proef bij `/#sterrensprong` (spatie springt) en `/#marioparty`; `/#hajj` laadt zonder fout in de console. Het deurtje en volledig scherm werken nog; de pagina springt niet bij het laden. `npx eslint src/components/GameView.jsx` geeft geen nieuwe melding.

### 12. Toets of handje volgt wat je gebruikt
- **Wat.** Het rondje toont een handje zodra je het scherm aanraakt en de toets zodra je een spelertoets gebruikt.
- **Waarom.** `isTouch()` is alleen `matchMedia('(hover: none)')` (`input.js` 3): een Chromebook met aanraakscherm toont altijd toetsen, ook als de kinderen tikken.
- **Hoe.** `input.js`: variabele `touch`, begint op `matchMedia('(hover: none)').matches`, wordt `true` bij `pointerdown` met `pointerType === 'touch'` en `false` bij een spelertoets; `isTouch = () => touch`. Wisselt hij, dan roept `app.js` `choosePlayers(humans)` opnieuw aan (die tekent `#how-keys`, `menu.js` 38).
- **Moeite.** S. **Hangt af van:** 10 (zelfde plek in `input.js`).
- **Controle.** Chrome-apparaatmodus aan: tik → handje boven het hoofd en "Tik bij je eigen poppetje"; apparaatmodus uit en een toets → de toets en de toetsenlijst.

### 13. De tekst bij een knal in de lucht klopt
- **Wat.** Knalt de bom tijdens een worp, dan staat er "… kreeg hem te laat!" in plaats van "… hield de bom vast!"; het startscherm legt de regel uit. De regel zelf blijft (bewuste keuze van de eigenaar).
- **Waarom.** 38–41% van de knallen is in de lucht; het kind leest dan dat het de bom vasthield terwijl dat niet zo was (`scene-hud.js` 84, `index.html` 41).
- **Hoe.** `ending.js` `explode()`: `g.air = Boolean(g.flight)` vóór `g.flight = null`; `air: false` in `createGame()` (`game-setup.js` 31). `scene-hud.js` `drawBanners()`: `g.air ? `${p.name} kreeg hem te laat!` : `${p.name} hield de bom vast!``. De zin van c2 ("De bom knalde onderweg naar …") is fout met "Jij" (`game-setup.js` 27) en te lang voor het staande beeld; deze is met "Speler 2" even lang als de bestaande zin (27 tekens) en klopt ook met "Jij". `index.html` 41, laatste zin: "Ontploft hij bij jou, of terwijl hij naar je toe vliegt? Dan lig je eruit." `CLAUDE.md` hoeft niet (regel staat er al).
- **Moeite.** S. **Hangt af van:** 1, 2.
- **Controle.** Test: `g.flight` zetten, `g.elapsed = g.fuse`, `step(g, 0.016)` → `g.air === true` en `g.loser === flight.to`; zonder vlucht `g.air === false`. Browser, venster 540 × 860 en 1 speler: een paar potjes (4 op de 10 knallen is in de lucht), de zin past naast het poppetje met roet en valt niet buiten beeld.

### 14. Alleen spelen, staand: je poppetje onderaan
- **Wat.** Met 1 speler op een staand scherm staat je poppetje onderaan in de kring.
- **Waarom.** Staand valt het rondje (270, 90) over de rij uitgevallen kinderen (y = 72; de vierde staat op x = 268, `scene-hud.js` 68). Liggend blijft het poppetje boven: onderaan zou het rondje daar weer bij "TIK… TAK…" komen en dat is de gewone stand op een Chromebook.
- **Hoe.** `scene.js` 23: `const base = g.humans === 1 && view.h > view.w ? Math.PI / 2 : -Math.PI / 2 - (g.humans >= 2 ? Math.PI / 3 : 0);`. Staand komt het poppetje op (270, 768) en het rondje op (270, 626), ruim onder "TIK… TAK…" (270, 492).
- **Moeite.** S. **Hangt af van:** 6.
- **Controle.** Venster 540 × 860, 1 speler, uitspelen tot er vier uit liggen: rondje en rij overlappen niet, naambordje staat in beeld. Venster 960 × 540: poppetje staat boven, zoals nu.

## Daarna

### 15. De rode rand rustiger, en "minder beweging" volgen
- **Wat.** De rand wordt nog steeds sterker, maar pulseert 2,5 keer per seconde in plaats van mee te knipperen met de bom (tot 11 keer per seconde). De lampjes op de bom blijven snel.
- **Waarom.** Vanaf 41% van de lont wisselt de rand meer dan 3 keer per seconde (`game.js` 102, `scene.js` 113 en 122); dat is onrustig voor het hele beeld. Comfort, geen aangetoonde fout (verschil in helderheid 0,072 op het gras).
- **Hoe.** `scene-bg.js` `drawDanger(c, v, p, t)`: `strength = p * p * (0.48 + 0.14 * Math.sin(t * 2 * Math.PI * 2.5))` (zelfde bereik 0,34–0,62 als nu); `scene.js` 122 geeft `t` mee in plaats van `lit`. `fx.js`: `const calm = matchMedia('(prefers-reduced-motion: reduce)').matches`; in `boom()` dan `shake = 0` en `flash = 0.5` (nu 0,7 en 1, regel 14–15).
- **Moeite.** S. **Hangt af van:** niets.
- **Controle.** Schermopname van de laatste 5 s, beeld voor beeld: hooguit 3 pulsen per seconde. DevTools → Rendering → "prefers-reduced-motion: reduce": het beeld trilt niet bij de knal.

### 16. Startscherm met drie plaatjes
- **Wat.** Boven de tekst drie plaatjes: bom vliegt naar je toe en handen omhoog (wachten), bom in je handen met handje of toets (nu!), knal met roet (eruit). De tekst blijft klein eronder.
- **Waarom.** De uitleg is één alinea van vier zinnen; wie niet leest, leert "pas drukken als hij bij je is" nu door te verliezen.
- **Hoe.** Nieuw `howto.js` (± 50 regels): drie canvassen van 150 × 130, getekend met `drawKid` (`arms: 'up'`, `'hold'`, `mood: 'soot'`) en `drawBomb`; plaatje 2 gebruikt `keyGlyph()` en wordt opnieuw getekend als toets/handje wisselt. `index.html`: `<div id="how-pics" aria-hidden="true">` vóór `.how`. De regels komen in `controls.css` (`style.css` is 146 regels). Onder 420 px hoogte de alinea verbergen en alleen plaatjes en `#how-keys` tonen.
- **Moeite.** M. **Hangt af van:** 12 (anders toont plaatje 2 het verkeerde) en 13 (de tekst).
- **Controle.** Vensters 960 × 540, 640 × 360 en 400 × 800: de Start-knop staat in beeld zonder scrollen. Apparaatmodus aan/uit: plaatje 2 wisselt tussen handje en toets.

### 17. Kortere lont met minder kinderen (alleen na ja op vraag 2)
- **Wat.** De lont is 12–30 s met zes kinderen (zoals nu) en loopt terug tot 6–10 s met twee.
- **Waarom.** Wie als eerste uitvalt wacht nu 53 s (2 spelers) tot 100 s (5 spelers); met alleen dit punt wordt dat 34 tot 66 s.
- **Hoe.** `game-util.js`: `fuseRange(n) = [Math.max(6, 2 * n), Math.max(10, 5 * n)]` (5 kinderen 10–25, 4: 8–20, 3: 6–15, 2: 6–10). `startRound()`: `const [a, b] = fuseRange(alive(g).length); g.fuse = a + g.rng() * (b - a);`. `FUSE_MIN`/`FUSE_MAX` weg (nergens anders gebruikt). `CLAUDE.md` regel 382.
- **Moeite.** S. **Hangt af van:** vraag 2; 2.
- **Controle.** `node tools/tiktakboombom-sim.mjs`: wachttijd na de eerste uitvaller 34 / 50 / 61 / 66 s bij 2 / 3 / 4 / 5 spelers; alleen spelen duurt 69 s en de winkans blijft 35 / 20 / 10% bij reactie 0,15 / 0,4 / 0,8 s (± 2).

### 18. De laatste echte speler wint (alleen na ja op vraag 1)
- **Wat.** Met 2 of meer spelers stopt het potje zodra er nog één echte speler in zit: die wint.
- **Waarom.** Nu speelt de laatste speler door tegen de computerkinderen en verliest meestal: met 2 spelers heeft maar 36% van de potjes een kind als winnaar, de rest eindigt met "BOEM!" terwijl de ander al die tijd toekijkt.
- **Hoe.** `ending.js` `isFinished()`: bij `g.humans >= 2` ook klaar als er nog precies één speler met `human >= 0` in zit; `finish()` geeft die speler `place = 1`. `result.js` 10: bij 2+ spelers de chips nummeren op volgorde van de spelers (`${i + 1}e ${p.name}`), anders staat er "1e Speler 2, 4e Speler 1" (de plaatsen tellen nu over zes kinderen, `game.js` 75). `CLAUDE.md` regel 383–384.
- **Moeite.** S. **Hangt af van:** vraag 1; 2. Los van 17 te bouwen.
- **Controle.** Sim: wachttijd 3 / 48 / 75 / 93 s zonder punt 17, 3 / 34 / 52 / 63 s met. Test: 2 spelers, één eruit → fase `over`, de ander `place === 1`, `resultOf()` geeft "Speler … wint!" en de chips "1e", "2e". Met 1 speler verandert niets (87,4 s, 19,0% zonder punt 17).

### 19. Kroontjes: de stand over meerdere potjes
- **Wat.** De winnaar krijgt een kroontje bij zijn kleur op het eindscherm; "Opnieuw" houdt de stand, "Spelers kiezen" wist hem. Alleen spelen: "x keer gewonnen".
- **Waarom.** Na "Opnieuw" is alles vergeten; een stand maakt er een toernooitje van ("wie het eerst drie kroontjes heeft").
- **Hoe.** Nieuw `score.js` (± 35 regels): `crowns = [0, 0, 0, 0, 0]`, `addWin(human)`, `reset()`; voor 1 speler lezen/bewaren in `localStorage` (`tiktakboombom-reeks`, met try/catch zoals `sound.js`). Een kroontje krijgt alleen een speler met `place === 1`; wint een computerkind, dan niemand. `app.js`: `showEnd()` roept `addWin`, `toMenu()` roept `reset()`. `menu.js` `showResult()`: per chip het aantal kroontjes als kleine eigen SVG (hooguit 5, daarna "×n").
- **Moeite.** S. **Hangt af van:** bij voorkeur na het antwoord op vraag 1 (met 18 heeft elk potje met 2+ spelers een winnaar; zonder 18 zijn kroontjes zeldzaam).
- **Controle.** Twee spelers, twee potjes: het kroontje staat er na "Opnieuw" en is weg na "Spelers kiezen". Alleen: winnen, pagina verversen, teller staat er nog.

### 20. Kroontjes naast je naam in het spel
- **Wat.** Tijdens het potje staan de kroontjes naast het naambordje.
- **Waarom.** Zo zie je onder het spelen wie voorstaat, zonder te lezen.
- **Hoe.** `scene-hud.js` `drawName()`: getekend kroontje (driehoek met drie punten, goud `#ffd43b`, lijn `#c9a400`) rechts van het bordje, hooguit 5, daarna "×n". `scene-hud.js` is 90 regels.
- **Moeite.** S. **Hangt af van:** 19, 6 (het kroontje mag niet onder een rondje vallen).
- **Controle.** 5 spelers liggend, één speler met 3 kroontjes: schermafdruk, kroontjes vallen niet over een ander naambordje of rondje.

### 21. De eerste worp zonder haast (alleen na ja op vraag 3)
- **Wat.** In ronde 1 begint de bom bij een speler, en de lont loopt pas als die heeft doorgegeven, of na 6 s.
- **Waarom.** Er is geen oefenmoment: `startRound()` kiest een willekeurig kind en de lont loopt meteen (`game.js` 26–32).
- **Hoe.** `startRound()`: bij `g.round === 1` een willekeurige speler als `first` en `g.hold = 6` (anders 0). Eerst loopt het rondescherm van 1,8 s gewoon af. `play()`, bovenaan: `if (g.hold > 0) { g.hold -= dt; g.blink += dt * 1.4; return; }` (rustig knipperen zoals in het menu, geen tik-geluid, lont staat stil); `throwBomb()` zet `g.hold = 0`. `scene.js`: `drawKeyPrompt` krijgt een schaal, 1,4 zolang `g.hold > 0`. `CLAUDE.md` regel 382.
- **Moeite.** S. **Hangt af van:** vraag 3; 6.
- **Controle.** Test: ronde 1, 5 s `step()` zonder druk → `g.elapsed === 0` en geen `tick`; na 6 s loopt hij; een druk binnen de 6 s start de lont meteen. Sim: winkans alleen blijft 35 / 20 / 10% (± 2).

## Later

### 22. Kies je eigen poppetje
- **Wat.** Elke speler tikt een van de acht kinderen aan; de naam van dat kind staat onder het poppetje. "Start!" werkt ook zonder kiezen.
- **Waarom.** Nu krijg je elk potje een willekeurig kind en heet je "Speler 2" (`game-setup.js` 23–27); "ik ben het meisje met de staart" hoef je niet te kunnen lezen.
- **Hoe.** `createGame(humans, rng, picks)`; nieuw `pick.js` met acht canvassen (`drawKid`, schaal 0,6); keuze in `localStorage`.
- **Moeite.** M. **Hangt af van:** 16 (eerst kijken of de kaart dan nog op één scherm past) en 19.
- **Controle.** Kiezen, spelen, "Opnieuw": keuze blijft; venster 640 × 360: Start in beeld.

### 23. Mooier plein en mooiere bom, in code
- **Wat.** Tegels, hinkelbaan, bankje en schoolmuur; de bom met een verloop en een dunne donkere lijn.
- **Waarom.** Het plein is een groen vlak met een beige ovaal (`scene-bg.js` 6–29), de bom een zwarte cirkel.
- **Hoe.** `scene-bg.js` (77 regels): het plein één keer per schermmaat op een onzichtbaar canvas tekenen en per beeld met `drawImage` neerzetten, opnieuw bij `fit()`. `bomb.js`: `createRadialGradient` voor de bol, lijn van `r * 0.08`. Dit is voor het oog; geen snelheidsclaim zonder meting.
- **Moeite.** M. **Hangt af van:** 6 en 7 (rondjes en vakken liggen dan vast).
- **Controle.** Schermafdruk liggend en staand: voeten op de tegels, het midden leeg voor "TIK… TAK…", niets onder een naambordje.

## Vragen aan de eigenaar

1. **Wint bij 2 of meer spelers de laatste echte speler, ook als er nog computerkinderen in de kring staan?** Advies: ja. Ja → punt 18: het potje stopt bij één speler over en er is altijd een kind dat wint. Nee → de laatste speler speelt door tegen de computer (nu wint in 64% van de potjes met 2 spelers niemand) en kroontjes blijven zeldzaam.
2. **Mag de lont korter worden naarmate er minder kinderen in de kring staan (12–30 s met zes, 6–10 s met twee)?** Advies: ja, en daarna met twee kinderen kijken of 6–10 s spannend is of te kort. Ja → punt 17, uitvallers wachten een derde korter. Nee → de lont blijft 12–30 s.
3. **Mag de eerste ronde bij een speler beginnen, met een lont die pas loopt na de eerste worp (of na 6 s)?** Advies: ja. Ja → punt 21, een oefenmoment zonder haast. Nee → de eerste ronde begint zoals nu bij een willekeurig kind en meteen met lopende lont.

## Kijken met kinderen

- **Twee kinderen aan één tablet (liggend en staand), na punt 7.** Tikt elk bij zijn eigen poppetje, begrijpen ze de grijze kring, is er nog ruzie over "dat was mijn tik"?
- **Vier of vijf kinderen aan één Chromebook-toetsenbord, na punt 10 en 11.** Vinden ze hun toets, zitten de handen elkaar in de weg, start iemand per ongeluk het volgende potje te vroeg (dan de 1 s langer maken)?
- **Een kind dat niet leest, na punt 16.** Laat het de drie plaatjes uitleggen vóór het speelt; drukt het daarna nog te vroeg?
- **De zin "… kreeg hem te laat!", na punt 13.** Begrijpt het kind waarom het eruit ligt terwijl het de bom nog niet had, of voelt het oneerlijk?
- **Geluid in een klas op vol volume, na punt 8 en 9.** Kraakt de knal op een echte Samsung-tablet, schrikt iemand ervan, horen ze het einde aankomen?
- **Duel van twee met de korte lont, na punt 17.** Is 6–10 s spannend of te kort om door te geven?
- **Echte tablet en Chromebook.** Framerate tijdens de knal, handje/toets-wissel op een Chromebook met aanraakscherm (punt 12), en of het rondje naast het poppetje (punt 6) onder een vinger nog te zien is.

## Geschrapt

- **Vraag "knal pas bij de landing" (c2 vraag 1):** raakt de bewuste keuze van de eigenaar, de knal wordt nu al bij de ontvanger getekend (`app.js` 81 en 92) en er hoorde geen punt bij; de tekst van punt 13 lost het misverstand op.
- **Ronde "Andersom" (c2 punt 14 en vraag 6):** advies was al nee; komt terug als kinderen erom vragen.
- **Vraag over de namen (c2 vraag 7):** eigen kinderen met eigen namen, maker blijft "Al Qalam kids" tot de leerling bekend is; staat al als open punt in `CLAUDE.md`.
- **Vraag wie een kroontje krijgt als een computerkind wint (c2 vraag 5):** dan niemand; geen besluit nodig.
- **Poppetje onderaan ook liggend (c2 punt 6):** het rondje komt dan op "TIK… TAK…"; alleen staand (punt 14).
- **Dode zone zo groot als de getekende ovaal (0,42):** het hoofd van de speler onderaan valt erin; 0,2 (punt 7).
- **De zin "De bom knalde onderweg naar …":** fout met "Jij" en te lang voor het staande beeld.
- **Tweede toetsluisteraar met `stopImmediatePropagation()`:** één luisteraar in `input.js` is eenvoudiger en kan niet in de verkeerde volgorde staan.
- **Bom en schoolplein uit Blender:** `blender-c2.md` zegt "niet doen" (bom 50–100 px, plein moet liggend en staand kloppen met de kring, er laadt nu geen enkel plaatje); het getal "± 460 KB" uit c2 had geen bron en is weg.
- **Tikcirkel van 110 px en opschuivende computerkinderen (c1):** vervangen door vaste plekken en vakken.
- **De rode rand als toegankelijkheidsfout (c1):** nagerekend onder de drempel; blijft als comfort (punt 15).
- **Lont `6 + n` tot `6 + 4n` en het doel "onder de minuut met 5 spelers":** geeft 75 s; ook de beste combinatie komt op 63 s.
- **Trillen bij de knal:** afspraak voor alle spellen, geen trillen.
- **Ronde "Snelle bom":** met de kortere lont niet te spelen (vlucht 0,22 s tegen een speling van 0,16 s).
- **Pauzeteken in plaats van ←:** `CLAUDE.md` schrijft het ←-knopje linksboven voor.
- **Google Fonts zelf hosten:** het spel werkt ook met de systeemletter.
- **"Starten met spatie/Enter is nu fout":** het stond niet in `CLAUDE.md`; het is een afspraak voor deze ronde en wordt gewoon gebouwd (punt 10).
