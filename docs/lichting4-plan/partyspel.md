# Partyspel (`public/marioparty/`): definitieve lijst C3

## Stand

Het spel werkt, maar heeft vier echte fouten (tweede leven in Springtouw, terugknop, kansloze Sprint, vastlopende start), is stil, en vraagt veel lezen. Het gebruikt namen en uiterlijk van bekende figuren uit bestaande videospellen: daarvan wordt niets nieuws gemaakt, omgezet of opnieuw ingepakt, en het plan "eigen figuren, eigen naam, eigen beeld" (punt 9 t/m 15 en 21 t/m 27) is vraag 1 aan de eigenaar.

Gecontroleerd in de worktree `review-l4` (commit `e7a3142`), niets gewijzigd. Elke aanpassing van de tweede controle is nagelezen in de code; ik ben het op alle punten met haar eens, met één verfijning (punt 16, laden). `sim.mjs` en `sprint.mjs` opnieuw gedraaid op een kopie van de live code: Springtouw geen drukvenster vanaf T = 0,90; Sprint 2,5 tikken/s = 100% laatste, 3,5/s = 94% laatste. Niet in een browser of op een apparaat getest.

Bij elk punt geldt als slot van de controle: pagina herladen, console leeg, `npx eslint public/marioparty` groen, geen spaties aan regeleinden, elk bestand < 150 regels.

---

## Nu doen (klein, los van vraag 1)

### 1. Springtouw: het tweede leven werkt ook als het touw snel draait
- **Waarom:** vanaf 10 rondes staat er "Nog 1 leven" maar lig je bij de volgende omloop altijd uit; het kind kan niets doen.
- **Hoe:** `springtouw-world.js:94`: `j.stumble = 0.8;` → `j.stumble = Math.min(0.8, rope.T - JUMP_T + AIR_END);`. Bestand blijft 149 regels. In dezelfde commit `tools/partyspel/sim.mjs` (uit `scratchpad/l4/c2r/sim.mjs`; laat het pad standaard naar `../../public/marioparty` wijzen via `new URL(..., import.meta.url)`).
- **Moeite:** S. **Hangt af van:** niets.
- **Controle:** `node tools/partyspel/sim.mjs`: bij elke T van 1,50 tot 0,62 een drukvenster dat op 0,00 begint (nu "GEEN" vanaf T = 0,90). Browser: na ronde 12 één keer bewust missen en doorspelen.

### 2. Eén slot voor alle knoppen (`guard.js`)
- **Waarom:** voorbereiding op punt 3; het kind merkt niets. `game.js` (152 regels) komt onder de grens.
- **Hoe:** `guarded()` (`game.js:124–136`) naar nieuw `guard.js` met één gedeelde `busy` en `export const isBusy = () => busy`. `back.js:6, 12–18` gebruikt `guarded()` in plaats van zijn eigen `busy`.
- **Moeite:** S. **Hangt af van:** niets.
- **Controle:** `wc -l public/marioparty/game.js` ≈ 140; een potje spelen; dubbelklik op elke grote knop start geen stap twee keer.

### 3. Terugknop: geen spel kwijt, geen ronde overdoen, geen minigame op de achtergrond
- **Waarom:** de pijl op de trap wist in ronde 4 het hele spel (`game.js:149`); na een verloren minigame mag je hem via de pijl overdoen (`game.js:151`); "Start!" en meteen de pijl of een ander kaartje laat een minigame onzichtbaar doorlopen die later de uitslag overschrijft (`game.js:82, 93, 100`; kaartjes buiten het slot: `minigames.js:100`; de sterwipe laat tikken door: `overlay.css:57`); kaart → pijl → "Speel minigame" trekt steeds een nieuwe kaart (`game.js:77`).
- **Hoe:** `backFor(id, allowed = true)` in `back.js` (`btn.hidden = !steps[id] || !allowed`); `showScreen(id, onSwitch, back = true)` geeft het door. `showBoard()`: `back = state.round === 1`, en als vangnet `state.minigame?.stop()`. `showResult()`: `backFor('screen-minigame', false)`. `startMinigame()`: `chooseMinigame(state.minigame ?? pickMinigame())`; `state.minigame = null` in `endRound()` en `startGame()`. Kaartjes: in `game.js` `fillCard(minigame, state.players, (mg) => { if (!isBusy()) chooseMinigame(mg); })`.
- **Moeite:** S. **Hangt af van:** punt 2.
- **Controle (browser):** Start + meteen pijl: je blijft in de minigame. Start + binnen 0,4 s een ander kaartje: de eerst gekozen minigame loopt, na de uitslag draait er niets op de achtergrond (`document.getElementById('stage-status').textContent` verandert op de trap niet meer). Na de uitslag: geen pijl. Trap in ronde 2: geen pijl. Kaart → pijl → "Speel minigame", vijf keer: steeds dezelfde kaart.

### 4. Sprint: wie langzaam tikt is niet meer kansloos
- **Waarom:** de computerspelers tikken minstens 3,5 keer per seconde (`sprint-input.js:45`) en starten traag doordat het tempo door het volle venster van 2 s wordt gedeeld (`:42`); een jong kind wordt altijd laatste.
- **Hoe:** `sprint-input.js`: `let t0 = 0;` zetten in `start(now)` (`:58`); regel 42 delen door `Math.min(WINDOW_MS, now - t0) / 1000`; regel 45 ondergrens `2` in plaats van `3.5`. `start(now)` en `tick(now)` krijgen dezelfde klok (`minigame-sprint.js:81, 85`). In dezelfde commit `tools/partyspel/sprint.mjs` (uit `c2r/`).
- **Moeite:** S. **Hangt af van:** niets.
- **Controle:** `node tools/partyspel/sprint.mjs`: 2,5/s ≈ 41% laatste (nu 100%), 3,5/s ≈ 13% eerste en 12% laatste, 5,5/s ≈ 63% eerste, 7/s ≈ 84% eerste (± 3 punten).

### 5. Sprint: turbo is haalbaar
- **Waarom:** turbo vraagt 7 tikken per seconde; bij 6 gebeurt er niets, terwijl het commentaar "≈ 6 per seconde" belooft. Bijna geen kind ziet ooit "TURBO!".
- **Hoe:** `sprint-momentum.js:6`: `TURBO_AT = 0.6` (was 0,75). Het streepje in de balk volgt vanzelf (`sprint-hud.js:26, 39`). In dezelfde commit `tools/partyspel/turbo.mjs`.
- **Moeite:** S. **Hangt af van:** punt 4 (de getallen zijn daarna gemeten).
- **Controle:** `node tools/partyspel/turbo.mjs`: aandeel van de race in turbo ≈ 16% / 54% / 67% bij 5,5 / 6 / 7 per seconde; winstkans 5,5/s ≈ 59%, 7/s ≈ 99%.

### 6. Sterrenjacht op een tablet: lopen volgt je vinger
- **Waarom:** de richting wordt alleen bij het neerzetten gelezen (`sterren-input.js:40–47`); schuift een kind zijn duim naar de andere kant, dan loopt de figuur door. `touch-action: manipulation` (`sprint.css:19`) laat de browser een schuivende vinger als pannen opvatten, waarna `pointercancel` de vinger wist (`sterren-input.js:55`) [VERMOEDEN, niet op een tablet gezien].
- **Hoe:** `sprint.css:19` → `touch-action: none` (geldt voor heel `#stage`, dus alle minigames; gewenst). In `sterren-input.js` een `onPointerMove` op `window`: voor een bekende `pointerId` alleen `dir` opnieuw bepalen met `sideOf(e)`, `idx` blijft die van het neerzetten. Aan- en afmelden in `attach()`/`detach()`. Bestand 71 → ± 80 regels.
- **Moeite:** S. **Hangt af van:** niets.
- **Controle (browser, DevTools apparaatmodus met aanraken):** vinger neerzetten links, naar rechts slepen: `input.dir(0)` gaat van −1 naar 1 en de figuur draait om. Op een echte tablet: zie "Kijken met kinderen".

### 7. DUW-knop ook op een Chromebook met aanraakscherm
- **Waarom:** `TOUCH` is `(pointer: coarse)` (`sprint-input.js:6`); een Chromebook met aanraakscherm heeft het touchpad als hoofdaanwijzer en krijgt geen DUW-knop, terwijl tikken wel werkt.
- **Hoe:** in `sprint-input.js` erbij: `export const HAS_TOUCH = navigator.maxTouchPoints > 0 || window.matchMedia('(any-pointer: coarse)').matches;`. Gebruiken in `touch-buttons.js:3, 8` en `minigames.js:8, 80`. `TOUCH` blijft voor `sprint-hud.js:35`, anders leest een toetsenbordspeler "TIK OP HET SCHERM".
- **Moeite:** S. **Hangt af van:** niets.
- **Controle (browser):** DevTools → Sensors → aanraken aan, muis als aanwijzer: DUW-knop zichtbaar in Sterrenjacht, de power bar in Sprint toont de toets. Gewone laptop: geen DUW-knop.

### 8. Sprint zonder WebGL: een kaart met een zin
- **Waarom:** afspraak voor alle three.js-spellen. `sprint-world.js:58` maakt de renderer zonder vangnet; zonder WebGL gooit dat een fout en blijft het veld leeg, zonder uitslag.
- **Hoe:** nieuw `webgl.js` (± 10 regels, zonder three.js): `export const HAS_WEBGL` = lukt `document.createElement('canvas').getContext('webgl2')` (three.js 0.186 vraagt WebGL 2). `pickMinigame()` slaat minigames met `three: true` over als `!HAS_WEBGL`. `fillCard()`: bij zo'n minigame is de tekst "Sprint werkt niet op dit apparaat. Kies een andere minigame." en `#card-btn` is `disabled`.
- **Moeite:** S. **Hangt af van:** niets.
- **Controle:** Chrome starten met `--disable-gpu --disable-software-rasterizer` (of in de console vóór het laden `HTMLCanvasElement.prototype.getContext = () => null`): vijf rondes spelen, Sprint wordt nooit voorgesteld; op het kaartje Sprint tikken toont de zin en een grijze knop.

---

## Daarna (na het ja op vraag 1, in deze volgorde; elke commit laat de site werken)

### 9. Documentatie opruimen: niets stuurt meer aan op de huidige figuren
- **Waarom:** zolang het er staat, maakt een volgende sessie alsnog nieuw beeld van de huidige figuren. Het kind merkt niets.
- **Hoe (schrappen, niet hernoemen):** in `CLAUDE.md` van de worktree: regels 160–171 (hoe de figuren te omschrijven en hoe de sprites zijn gemaakt), 173–183 (tabel met beeld-ID's van de figuren, trap, ster en intro), 187–192 (rust-animatie, driewieler-sprites, strips opnieuw inpakken; "testen op een echte Chromebook" en "finishlint" blijven als losse regel) en de verwijzing naar §9.1 in 193–195. In `docs/mario-party-plan.md`: §3 (figuren en skills), §8 (status beelden) en §9.3 t/m 9.6 (prompts voor filmpjes en sprites) weg; in §9.1 en §9.2 elke verwijzing naar bestaande renders als referentie weg. Ervoor in de plaats één alinea in `CLAUDE.md`: "Van de huidige figuren wordt niets nieuws gemaakt, omgezet of opnieuw ingepakt; ze worden vervangen door eigen figuren van de leerlingen (zie plan)." De regel over Higgsfield in het stuk over de website-thumbnails (`CLAUDE.md:519`) hoort bij een ander spel en blijft.
- **Moeite:** S. **Hangt af van:** vraag 1.
- **Controle:** `grep -nE "image_references|Trike|Intro-keyframe|rust-animatie" CLAUDE.md` geeft alleen regel ± 519; `grep -n "^### 9\.[3-6]" docs/mario-party-plan.md` is leeg; de site is niet geraakt.

### 10. three.js naar een neutrale map
- **Waarom:** Sterrensprong en OutMatch laden three.js uit de map van dit spel; die map wordt later hernoemd. Het kind merkt niets.
- **Hoe:** `git mv public/marioparty/vendor public/vendor/three` (`three.module.min.js` + `THREE-LICENSE`). Imports: 7 bestanden in het partyspel (`./vendor/…` → `../vendor/three/…`), 17 in `public/sterrensprong/`, 7 in `public/outmatch/` (`../marioparty/vendor/…` → `../vendor/three/…`). `eslint.config.js:8`: `'public/marioparty/vendor'` → `'public/vendor'`. Tekst bijwerken: `CLAUDE.md:120, 395, 675`, `docs/outmatch-prompt.md:73`. `public/sw.js` bewaart geen spelbestanden, dus geen oude modules uit een cache.
- **Moeite:** S. **Hangt af van:** niets technisch (kan ook bij nee op vraag 1).
- **Controle:** `git grep -n "marioparty/vendor\|'./vendor/"` is leeg; `npx eslint public/marioparty public/sterrensprong public/outmatch` groen; dev-server herstarten (nieuwe map in `public/`) en Sprint, Sterrensprong en OutMatch elk één keer starten. Let op: op de branches `android-app`, `app-installeren` en `lichting4-verbeteren` staat het oude pad nog; draai de grep opnieuw na elke merge (ESLint ziet een fout pad niet).

### 11. Filmpjes eruit
- **Waarom:** alle 12 clips tonen de huidige figuren. Het kind merkt: het spel begint meteen, 16 MB minder, en het keuzescherm heeft een rij minder.
- **Hoe:** weg: `public/marioparty/video/` (12 bestanden), `cutscene.js`, `#cutscene` in `index.html:122–128`, de rij "Filmpjes" (`index.html:51–55`), `CLIPS_KEY`, `loadClips`, `saveClips`, `clips` en de `.clip-btn`-code in `setup.js` (`onStart(createPlayers())`), `roundClip`, `playCutscene(s)`, `resetCutscenes` en de import in `game.js`, het veld `clip` in `minigames.js`, `overlay.css:3–47` (regel 49–50 is het begin van `#wipe` en blijft), en op de site `public/video/marioparty.mp4` plus `video:` in `src/data/games.js:6` (`LoopVideo` toont niets zonder `src`). Er komen geen nieuwe filmpjes, ook niet met eigen figuren. `showEnd()` gaat zolang direct naar het eindscherm. `CLAUDE.md` (stuk "Filmpjes", bestandenlijst, `video/`) in dezelfde commit.
- **Moeite:** S–M. **Hangt af van:** vraag 1.
- **Controle:** `ls public/marioparty/video` bestaat niet; `grep -rnE "cutscene|clip-btn|CLIPS|\.clip\b|clips" public/marioparty --include=*.js --include=*.css --include=*.html` is leeg (`clip-path` en `clipPath` mogen blijven); een heel potje spelen, de sterwipe werkt nog; homepage: de brede kaart toont het stilstaande beeld.

### 12. Feestscherm in code
- **Waarom:** zonder winnaarsclip is het einde een kale lijst; het kind wil zien dat het gewonnen heeft.
- **Hoe:** `#screen-end` krijgt `<canvas id="end-canvas" width="240" height="280">`. Nieuw `end-scene.js` (`startEnd(player)`, `stopEnd()`, opzet als `toad.js:22–30`): tekent de winnaar met `drawSprite(…, 150)` in `cheer` en `confetti()` uit `effects.js`. Alleen bestaande strips zoals het spel ze nu al tekent; werkt vanzelf voor elke latere figuur. `stopEnd()` in de klik op "Opnieuw spelen". Regels voor `#screen-end` in `layout-low.css` en `layout-phone.css` (canvas kleiner, alles op één schermhoogte).
- **Moeite:** S. **Hangt af van:** punt 11.
- **Controle:** potje uitspelen: winnaar juicht, confetti valt; op 360 × 640 en 1024 × 600 liggend staan kop, canvas, lijst en knop in beeld zonder schuiven; na "Opnieuw spelen" loopt er geen `requestAnimationFrame` meer (Performance-tab stil op het keuzescherm).

### 13. Code neutraal: presentator als één constante, neutrale namen
- **Waarom:** de presentator staat op drie plekken hard in de code en zijn naam zit in bestandsnamen en `id`'s; zo kan hij later niet vervangen worden. Het kind merkt niets.
- **Hoe:** `characters.js`: `export const HOST = '<huidige sleutel>'`; gebruiken in `toad.js:79`, `sprint-crowd.js:18`, `minigame-springtouw.js:79`. `git mv toad.js host.js`, `toad.css host.css`; `index.html:12` (`<link>`!) en `:101–112`; `id`'s `screen-toad`, `toad-box`, `toad-canvas`, `toad-bubble`, `toad-cards`, `toad-btn`, `to-toad-btn` → `screen-host`, `host-…`, `to-host-btn` (in `game.js`, `host.css`, `layout.css:115–120`, `layout-low.css:59–93`, `layout-phone.css:32`); functies `startHost`, `stopHost`, `showHost`; `game.toads` en `turners(ctx, toads)` in het springtouw → `turners`. Teksten op het scherm blijven tot punt 22.
- **Moeite:** M. **Hangt af van:** punt 11 (minder regels om te raken).
- **Controle:** `grep -rn "toad" public/marioparty --include=*.js --include=*.css --include=*.html` geeft alleen `characters.js` (sleutel, naam, `HOST`) en zichtbare tekst; alle schermen bekijken op 1366 × 768, 360 × 640 en liggend: het uitdeelscherm ziet er hetzelfde uit.

### 14. Springanimatie los van het aantal beelden
- **Waarom:** drie getallen horen bij strips van 31 beelden (`springtouw-world.js:47` en `sterren-world.js:44`: `sprite.t = 14 / 12`; `sprint-crowd.js:49`: `t > 2.6`); met een nieuwe strip springt de figuur dan niet of half.
- **Hoe:** nieuw in `sprites.js`: `playJump(sprite, seconds)`: leest `anims.jump.from` (standaard 0), zet `sprite.t = from / fps` en `speed` zo dat de rest van de strip `seconds` duurt. De zeven JSON-bestanden krijgen `"from": 14` bij `jump` (alleen een getal, geen beeld). Aanroepen: springtouw `playJump(j.sprite, JUMP_T)`, sterren idem met de eigen sprongduur. `sprint-crowd.js:49` wordt `isDone(fan.sprite)`.
- **Moeite:** S. **Hangt af van:** punt 13 (zelfde bestanden).
- **Controle:** Node: `tools/partyspel/jump.mjs` roept `playJump` aan met een nep-meta (31 beelden, `from` 14; en 12 beelden, `from` 0) en controleert dat `isDone()` precies na `seconds` waar wordt. Browser: de sprong ziet er bijna hetzelfde uit (17 beelden nu in 0,47 s, straks in 0,55 s); het publiek in de Sprint springt op en juicht daarna weer.

### 15. Punten weg, eigen ster en eigen achtergrond in code
- **Waarom:** punten zijn altijd 5 × sterren (`board.js:19–22`) en beslissen nooit (`game.js:116`): één getal minder om te lezen. `img/star.png` en `img/bg-stairs.jpg` horen bij het oude beeld.
- **Hoe, twee commits:**
  1. Punten: `points` uit `AWARDS`, `makePlayer()` (`setup.js:68`), `hud.js:15`, `game.js:116, 119` en de tekstballon en `bump(pointsEl…)` in `host.js`; CSS `.points` weg. `CLAUDE.md`: "winnaar 2 sterren, tweede 1 ster".
  2. Ster: `starPath(ctx, cx, cy, r)` in `board.js` (effen vijfpuntige ster met geel verloop en rand, zonder gezicht), gebruikt in `drawStar()` (`board.js:93`); `flyStar()` (`host.js`) maakt een inline SVG met dezelfde vorm in plaats van `<img>`. Achtergrond: lucht met heuvels in code in `board.js` (verloop `#8ee0ff` → `#35a7f0`, twee heuvelbogen), zoals de 2D-speelvelden. `img/star.png` en `img/bg-stairs.jpg` weg; `img/stone.jpg` blijft. Wordt `board.js` (141) te lang: `board-bg.js`.
- **Moeite:** S + S. **Hangt af van:** punt 13.
- **Controle:** `grep -rn "points\|star.png\|bg-stairs" public/marioparty` is leeg; trap in ronde 1 en na een ronde: ster dobbert en gloeit, sterren vliegen naar de kaarten, kaarten tonen alleen sterren.

### 16. Start loopt nooit vast
- **Waarom:** mislukt bij het openen één bestand, dan doet "Start!" nooit meer iets (`game.js:138–141`, `.catch(console.error)`), zonder melding.
- **Hoe:** eerst meten (DevTools → Network → "Slow 4G", cache uit: seconden tot "Start!" reageert; opschrijven in de commit). Nieuw `loader.js`: `preload()` bij het openen (trap, daarna `HOST`, daarna de figuren op de achtergrond) en `prepare(players)` bij "Start!" dat alleen wacht op trap, `HOST` en de vier deelnemers. In `sprites.js`: per sleutel één lopende belofte in een `Map`; bij een fout de sleutel eruit, zodat opnieuw proberen echt opnieuw laadt, en `meta.set()` pas ná de `await` van de strips (nu ervoor, `sprites.js:18–19`). `loadCharacters()` vervalt (portretten staan alleen in `<img>`: `characters.js:26`, `sprint-hud.js:18`). Tijdens het wachten toont de startknop "Laden…"; bij een fout "Opnieuw proberen" en het slot gaat los.
- Verfijning tegenover de controle: zij laat de vier deelnemers pas bij "Start!" laden. Op de achtergrond doorladen en alleen op de vier wachten geeft dezelfde zekerheid zonder zichtbare wachttijd; blijkt uit de meting dat het dataverbruik knelt, dan alsnog haar variant.
- **Moeite:** S–M. **Hangt af van:** punt 13 (`HOST`); punt 25 heeft dit nodig (presentator laadt apart).
- **Controle:** dezelfde meting opnieuw; DevTools → één `sprites/*.webp` blokkeren, herladen, Start: de knop zegt "Opnieuw proberen"; blokkade opheffen, tikken: het spel start en geen figuur ontbreekt in de minigames.

### 17. Toetsenbord: spatie en Enter starten de grote knop
- **Waarom:** na elke schermwissel heeft geen knop focus; op een Chromebook moet het kind na elke minigame naar het touchpad.
- **Hoe:** nieuw `keys.js` (± 30 regels): `focusMain()` geeft `.screen.active .btn.big` focus als die zichtbaar en niet `disabled` is; aangeroepen in `showScreen()` na de wissel, behalve op `screen-minigame`. Eén `keydown` op `window`: spatie of Enter klikt de zichtbare grote knop, tenzij een `button` focus heeft (die handelt zijn eigen toets af) of de minigame loopt (uitslag verborgen). `showResult()`: de knop "Verder" krijgt pas na 1,5 s focus en de toets telt tot dan niet; de timer wissen in `showHost()`. `base.css`: `.btn:focus-visible { outline: 3px solid var(--gold); outline-offset: 3px; }` (de enige focusstijl stond in `overlay.css:44` en is weg met punt 11). `minigame-sprint.js:55` (`finish()`): `race.input.detach()`, want `sprint-input.js:26` houdt spatie tegen vóór de controle op `canPress()` en blijft hangen tot `stop()` [VERMOEDEN dat de knop daardoor niet klikt; in Chrome nagaan, de regel kan geen kwaad]. Enter blijft speltoets in Sterrenjacht (speler 2, bestaat al).
- **Moeite:** S. **Hangt af van:** punt 11 (regels in `game.js`, focusstijl) en 13 (namen).
- **Controle:** een heel potje met alleen spatie, Enter en Tab (figuur kiezen); de gouden rand is op elk scherm te zien; na de Sprint en na Sterrenjacht blijven rammen: de uitslag blijft 1,5 s staan en gaat daarna met één druk door.

### 18. Geluid 1: `sound.js`, dempknop en aftellen
- **Waarom:** het spel is stil; voor wie niet leest is geluid de snelste terugkoppeling.
- **Hoe:** `sound.js` (< 100 regels, opzet als `public/tiktakboombom/sound.js`): `play(naam)` met oscillator en korte gain-curve, `AudioContext` pas bij de eerste klik of toets, `setMuted()`/`isMuted()` in `localStorage` (`partyspel-geluid`, neutrale sleutel). Luidsprekerknop rechtsboven (de terugknop staat linksboven, `index.html:67`; stijl in `base.css`, zelfde maat). Aftellen: de vier kopieën (`minigame-sprint.js:76–78`, `-mijnkar.js:75–77`, `-sterren.js:63–65`, `-springtouw.js:53–55`) naar één `countdown(elapsed, setStatus)` in `stage2d.js` die bij elke wissel piept (440 Hz 0,12 s; GO 880 Hz 0,3 s). Geen geluidsbestanden, geen trillen.
- **Moeite:** M. **Hangt af van:** punt 11 (anders moet de knop ook de video dempen).
- **Controle:** `node -e "import('./public/marioparty/sound.js')"` geeft geen fout (geen `AudioContext` bij het laden); browser: piepjes bij 3, 2, 1, GO in alle vier de minigames; knop uit = stil, ook na herladen en na "Opnieuw spelen"; de knop ligt op geen enkel scherm over een andere knop (360 × 640 en liggend).

### 19. Geluid 2: de minigames
- **Waarom:** de tik van het touw helpt bij het timen; een botsing en een vangst hoor je.
- **Hoe:** sprong (300 → 600 Hz, 0,12 s), salto (500 → 1000 Hz, 0,2 s), ster gevangen (880 Hz, 0,08 s; grote ster twee tonen), botsing (zaagtand 120 Hz, 0,2 s), touw raakt de grond (180 Hz, 0,05 s, bij elke omloop in `minigame-springtouw.js:38`), turbo aan (oplopend 400 → 900 Hz), finish. Aanroepen naast de bestaande `pushPopup(...)` en in `crossLine()` (`minigame-sprint.js:38`).
- **Moeite:** S–M. **Hangt af van:** punt 18.
- **Controle:** elke minigame één keer spelen en elk geluid horen; dempknop uit = stil; in de Sprint met vier lopers kraakt het niet (hooguit 8 tonen tegelijk).

### 20. Geluid 3: trap en uitdelen
- **Hoe:** ster landt op de kaart (`flyStar()`), trede omhoog en omlaag (`board-anim.js:63–74`), eigen deuntje van vier tonen voor de winnaar op het feestscherm (`end-scene.js`).
- **Waarom:** het kind hoort dat het een ster krijgt of een trede zakt, ook zonder te lezen.
- **Moeite:** S. **Hangt af van:** punt 12 en 18.
- **Controle:** een ronde uitspelen: per ster één tik, omlaag klinkt lager dan omhoog; einde: deuntje één keer.

### 21. Proef van een uur: één eigen, neutrale proeffiguur
- **Waarom:** vóór de klas gaat tekenen moet vaststaan of figuren uit Blender op speelgrootte mooi genoeg zijn; daar hangen de eisen aan de tekeningen van af.
- **Hoe:** de proeffiguur is een rond robotje met een antenne (eigen ontwerp, twee kleuren, niets van de klas en niets dat op een bestaande figuur lijkt). Lokaal renderen met de Blender op de Mac (`/opt/homebrew/bin/blender`, 5.1.2): `blender -b -P tools/partyspel/figuur.py` (starre bolle onderdelen aan één skelet, zon plus invullicht, `film_transparent`, orthografische camera) en `render.py` (8 beelden `run` als sinuscurves, PNG 256 × 448). `tools/partyspel/pak.sh` met `ffmpeg` en `cwebp` (Pillow is niet geïnstalleerd): halveren, naast elkaar zetten, `proef-run.webp` (1024 × 224), `proef-idle.webp` (beeld 1, 128 × 224), `img/proef.png` (hetzelfde beeld, voor de spelerskaart) en `proef.json` (`frameW` 128, `frameH` 224, `fps` 12, `footX` 64, `footY` 216, `anims`: `run` 8 `loop`, `idle` 1). Zonder `idle` loopt het spel vast (`sprites.js:26, 43, 79`). In een losse worktree één regel in `characters.js`; bekijken in Sterrenjacht (`sterren-world.js:77` gebruikt `run`) en in de Sprint (`sprint-runners.js:40`); niet in Mijnkar, daar zit de figuur in een karretje. De commit bevat alleen `tools/partyspel/` (drie scripts); de proefbestanden komen niet in `public/` op `main`.
- **Moeite:** S (een uur). **Hangt af van:** vraag 1; los van punt 9–20.
- **Controle (wat je moet zien om door te gaan):** de figuur is op speelgrootte herkenbaar en leuk (eigenaar, liefst ook een kind); `proef-run.webp` ≤ 20 KB; de strip heeft echte doorzichtigheid (`webpinfo proef-run.webp` meldt alfa; schone rand op de lichte lucht van de Sprint én de donkere hemel van Sterrenjacht); de voeten glijden niet bij het lopen; acht beelden renderen duurt minder dan een minuut.
- **Uitkomst:** valt "leuk" of de grootte tegen, dan worden de figuren in code getekend: punt 24 wordt dan een tekenlaag in code en de eis "één skelet" in punt 22 vervalt.

### 22. Wat de leerlingen aanleveren (geen commit; les van één à twee uur)
- Per groepje één eigen figuur op één A4: zelfbedachte naam, wat het is (dier, robot, fantasiewezen), drie kleuren, één kenmerk, twee tekeningen (van voren en van opzij).
- Eisen uit de techniek (alleen als de proef slaagt): rechtop op twee benen, twee armen en een hoofd, geen lange losse delen die door het lijf zwaaien.
- De klas kiest zeven speelfiguren, één presentator en een naam voor het spel.
- Een leerkracht en de eigenaar kijken na dat geen figuur en geen naam lijkt op iets uit een bestaand spel, tekenfilm of film; zo ja, terug naar het groepje.
- De tekeningen blijven bij de school; tekeningen met namen van kinderen komen niet in de openbare repo. In de repo komen alleen de bedachte namen van de figuren en hun kleuren.
- **Hangt af van:** punt 21 (uitkomst) en vraag 1.

### 23. Uitleg zonder lezen
- **Waarom:** de kaart van Sterrenjacht heeft vier zinnen en acht toetsen (`minigames.js:35`); de uitslag is een tekstlijst (`game.js:94`). Een deel van de spelers kan niet lezen.
- **Hoe, drie commits:**
  1. `minigames.js` (103 regels) splitsen: de kaart naar `card.js`, stapel en trekken naar `deck.js` zonder imports (nodig voor punt 24). Per minigame `icons: [{ key: 'Space', does: 'jump' }, …]`; `fillCard()` bouwt er getekende toetsen van in de kleur van de speler (CSS in `card.css`, geen plaatjes); bij `HAS_TOUCH` een tikkende vinger op de linker- of rechterhelft. De `blurb` wordt één korte zin.
  2. Uitslag als rij portretten met 1, 2, 3, 4: `showResult()` en `fillList()` naar nieuw `result.js` (houdt `game.js` onder 150); de portretten zijn de `<img>` die het spel nu al toont (`characterImage()`), opmaak in `play.css`.
  3. Rondeteller als vijf bolletjes in `showBoard()` (in `result.js` of `hud.js`).
- **Moeite:** M. **Hangt af van:** punt 7 (`HAS_TOUCH`), 17 (zelfde functie `showResult()`).
- **Controle:** `node tools/partyspel/icons.mjs`: elke toets uit `DEFAULT_KEYS` en `STAR_KEYS` (`jump-input.js:7–15`) heeft bij de juiste minigame een pictogram (de lijst met pictogrammen staat daarvoor in een bestand zonder imports). Browser: kaart en uitslag op 360 × 640 en 1366 × 768 passen op één scherm.

### 24. Geen herhaling, minder tussenstappen
- **Waarom:** ronde 5 kan dezelfde minigame voorstellen als ronde 4 (`minigames.js:70–73`, kans 1 op 4), en kiest een kind zelf een andere, dan blijft die in de stapel en komt meteen terug (`game.js:70–73`). Per ronde vier grote knoppen.
- **Hoe, twee commits:**
  1. `deck.js`: `pick(last)` wisselt na het schudden als de bovenste gelijk is aan `last`; `take(key)` haalt een zelf gekozen minigame uit de stapel en legt de voorgestelde terug. `game.js` onthoudt `state.last`.
  2. De uitslag gaat na 2,5 s vanzelf door naar het uitdelen (`setTimeout` in `result.js`, gewist in `showHost()`, samen met de timer van punt 17); de knop "Verder" blijft.
- **Moeite:** S. **Hangt af van:** punt 23.1 (`deck.js`), punt 17.
- **Controle:** `node tools/partyspel/deck.mjs`: 10.000 spellen van vijf rondes, de helft met in elke ronde een eigen keuze: nooit twee keer dezelfde minigame achter elkaar. Browser: de uitslag gaat vanzelf door; een tik op "Verder" vlak voor de 2,5 s start het uitdelen niet twee keer.

---

## Later

### 25. Hernoemen van map, sleutel en teksten, met doorverwijzing (zodra de naam er is)
- **Waarom:** de naam van het spel is die van een bestaand spel. Oude links (bladwijzers, tablet-app, zoekmachines) moeten blijven werken.
- **Hoe:** `git mv public/marioparty public/<sleutel>`. Op de oude plek alleen `public/marioparty/index.html`: lege pagina met `<link rel="canonical">` naar het nieuwe adres, `<meta http-equiv="refresh" content="0; url=/<sleutel>/index.html">` en `location.replace(…)`, zonder `noindex` en zonder de oude naam in de tekst. `src/data/games.js`: sleutel, titel, `src`, `blurb` en `howto` (naam van de presentator), `accent` nakijken, en `export const ALIASES = { marioparty: '<sleutel>' }`, toegepast in `pageFromHash()` (`src/hooks/useHashPage.js:4–7`). Verder: `src/data/lichtingen.js:8, 59`, `src/components/NavBar.jsx:36`, `index.html:92` (`<noscript>`), `public/sitemap.xml:13` (adres en `lastmod`), het SEO-blok en de titels in het spel (`index.html:6, 22–40, 45`), zichtbare teksten ("… deelt uit", de blurb van Springtouw), commentaar in het spel (`game.js:1`, `back.js:1`, `transition.js:1`, `board.js:1`, `hud.js:2`, `setup.js`, `layout.css:2`), commentaar elders (`src/styles/tokens.css:1`, `buttons.css:1`, `public/schelpkristal/back.js:1`, `public/mijnleven/kast.css:33`, `glans.js:3`), `CLAUDE.md` (alle koppen en regels over dit spel), `docs/mario-party-plan.md` (hernoemen), `docs/outmatch-prompt.md`, `PROJECT.md`, `.gitignore`, `tools/partyspel/*` (standaardpad). Thumbnail en deelbeeld krijgen de nieuwe bestandsnaam met een beeld zonder figuren: schermafdruk van de trap met de eigen ster uit punt 15 en de nieuwe titel (headless Chrome, 960 × 540 WebP en 1200 × 630 JPG, script in `tools/partyspel/`); de oude twee bestanden weg.
- **Moeite:** M. **Hangt af van:** punt 22 (naam), punt 10, 13, 15; vraag 2 beslist of de twee losse spellen in dezelfde commit meegaan.
- **Controle:** `/marioparty/index.html` en `/#marioparty` openen het nieuwe spel; homepage, `<noscript>` en sitemap tonen de nieuwe naam; `npx eslint public/<sleutel>` groen; de Android-app (branch `android-app`) en `src/components/Hero.jsx` op `android-app` en `app-installeren` nakijken op het oude adres vóór die branches gemerged worden.

### 26. Eigen figuren door de pijplijn (branch `partyspel-figuren`, losse commits)
- **Waarom:** het kind speelt met een figuur die de klas zelf bedacht heeft.
- **Wat waar vandaan komt (tegenspraken tussen de twee Blender-stukken opgelost):**

  | Wat | Bron | Maat |
  |---|---|---|
  | Strips van 8 figuren | Blender, lokaal (`blender -b -P`), niet de gehoste; geen truc met kopieën naast elkaar | beeld 128 × 224 (render 256 × 448), `footX` 64, `footY` 216, `fps` 12, staande hoogte 128, kijkt naar rechts |
  | Beelden per beweging | | `idle` 12 pingpong, `run` 8 loop, `jump` 12 once (`from` 0), `cheer` 16 pingpong, `sad` 16 once; presentator ook `clap` 12 en `point` 12 pingpong |
  | Aantallen | | 7 × 64 + 88 = 536 beelden, 42 strips + 8 JSON; breedste strip 16 × 128 = 2048 px |
  | Grootte | | ≤ 200 KB per figuur, ≤ 1,5 MB samen [bijstellen met de meting uit punt 21] |
  | Portret | één beeld uit dezelfde render | 256 px hoog, doorzichtig, WebP ≤ 25 KB |
  | Ster, trapachtergrond | code (punt 15) | 0 KB |
  | Minigamekaarten, thumbnail, deelbeeld | schermafdruk van het spel zelf (punt 27) | 960 × 540 en 1200 × 630 |
  | 3D-model (GLB) in de Sprint, filmpjes | niet | |

- **Hoe:** commit a: `tools/partyspel/bewegingen.py` (zeven acties als sinuscurves, één keer voor alle figuren), `render.py` voor alle bewegingen, `pak.sh --check` (elke strip is `frames × 128` breed en 224 hoog, JSON klopt met de bestanden). Commit b: `characters.js` met de nieuwe sleutels, namen en kleuren (zeven speelfiguren; `HOST` staat er los van en laadt via `loader.js`), `imageUrl()` naar `.webp` en `sprint-hud.js:18` gebruikt die functie; `sprites/` en `img/` van de oude figuren weg (44 + 7 bestanden).
- **Moeite:** L. **Hangt af van:** punt 21 (ja), 22, 14, 16, 25.
- **Controle:** `sh tools/partyspel/pak.sh --check`; elke figuur één keer in elke minigame zien springen, juichen en sip kijken, voeten op de grond, geen verspringen tussen bewegingen; `du -sh public/<sleutel>/sprites public/<sleutel>/img`.

### 27. Kaarten, thumbnail en deelbeeld met de nieuwe figuren, en de slotcontrole
- **Hoe:** `tools/partyspel/schermafdruk.mjs` (headless Chrome): vier minigamekaarten (`img/cards/*.webp`, ≤ 80 KB), `public/thumbs/<sleutel>.webp` en `public/og/<sleutel>.jpg` uit het lopende spel. Daarna de branch mergen.
- **Waarom:** de kaart laat zien wat je gaat spelen, met de figuren die je kiest.
- **Moeite:** S–M. **Hangt af van:** punt 26.
- **Controle:** `git grep -niE "mario|luigi|peach|daisy|toad|yoshi|bowser" -- . ':!public/vendor'` geeft alleen het pad van de doorstuurpagina, de regel `ALIASES` en, tot vraag 2 beslist is, de twee losse spellen (`.gitignore` zit in deze grep); `game-assets/manifest.tsv` volgt vraag 3.

### 28. Niveau kiezen (1, 2 of 3 sterren)
Pas na kijken met kinderen van verschillende leeftijd (punt 4 en 5 kunnen genoeg zijn). Derde rij op het keuzescherm (`layout.css` 145 en `layout-low.css` 133 regels: eerst splitsen). Niveau uit een eigen `level.js`, niet als derde parameter (`players.map(createJumper)` geeft `(speler, index, lijst)` door). Knoppen: `miss` in `springtouw-world.js:24` en `mijnkar-course.js:35`, salto-aandeel `0.35` in `mijnkar-course.js:83`, `factor` in `sprint-input.js:16`, `skill` in `sterren-world.js`. Moeite M–L. Controle: de drie sims per niveau.

### 29. Sprint op een Chromebook: eerst meten
Op een echte schoolchromebook een Performance-opname van één sprint en `renderer.info.render.calls` per camerashot. Gemiddeld onder 25 ms per beeld: niets doen. Erboven: eerst de schaduwvlakken van het publiek weglaten (`sprint-runner3d.js:69–74`), opnieuw meten, dan pas het publiek halveren. Moeite S na de meting.

### 30. SALTO-knop op een tablet
Na punt 23, als kinderen op een tablet de salto niet vinden: `addTouchButtons(stage, players, 'SALTO', …)` in `minigame-mijnkar.js` en `minigame-springtouw.js`. Moeite S.

---

## Vragen aan de eigenaar

1. **Vervangen we namen, figuren, filmpjes en beeld van dit spel door eigen werk van de leerlingen, in de volgorde van punt 9 t/m 15 en 21, 22, 25, 26, 27?** Advies: ja. Op een schoolsite met eigen werk van leerlingen horen figuren uit bestaande spellen niet te staan. Bij ja: punt 9–15 kunnen meteen (zonder de klas), de proef van een uur volgt, daarna plant de school de les. Bij nee: punt 9, 11–15, 21, 22 en 25–27 vervallen; het spel blijft zoals het is, er komt ook dan geen nieuw beeld van de huidige figuren, punt 10 kan los, en punt 18 moet dan ook de filmpjes dempen (`cutscene.js:51`).
2. **De twee losse spellen `mariospel.html` en `mariospel2.html` (Lichting 1, staan in `<noscript>`, sitemap en `games.js:74–75`): neutrale titel en adres met doorverwijzing, of van de site halen?** Advies: neutrale titel en adres, samen met punt 25, en de getekende figuur door een leerkracht laten nakijken (het zijn kleine in code getekende spellen van 21 en 29 KB; werk van leerlingen haal je liever niet weg). Bij "weghalen": drie regels minder in `games.js`, `index.html:118–119` en `sitemap.xml:14–15`, bestanden weg.
3. **Mogen de oude bestanden in de git-geschiedenis blijven staan?** Advies: ja, laten staan. Ze verdwijnen van de site maar blijven terug te halen in beide repo's; weghalen vraagt de geschiedenis herschrijven en een geforceerde push naar `issam85/qalamgames` en `qalamgames2`. Bij ja: alleen `game-assets/manifest.tsv` (156 regels met adressen van de bronbeelden) uit de werkmap halen. Bij nee: apart plannen, alle open branches moeten daarna opnieuw op `main`.

---

## Kijken met kinderen

- **Sprint (punt 4, 5):** een kind uit groep 3 en een uit groep 7, elk alleen tegen de computer, op een Chromebook. Let op: wordt de jongste niet altijd laatste, ziet de oudste "TURBO!", en wint de oudste niet elke keer met gemak (dan punt 28).
- **Springtouw (punt 1):** twee kinderen tot ronde 12 of verder. Let op: komt een kind na "Nog 1 leven" weer in het ritme, of ligt het er meteen uit.
- **Sterrenjacht op de Samsung-tablet (punt 6):** één kind alleen en twee samen. Let op: draait de figuur om als de duim schuift; zoomt of schuift de pagina met twee vingers.
- **Chromebook met aanraakscherm (punt 7):** vinden kinderen de DUW-knop en toont de Sprint de toets.
- **Toetsenbord (punt 17):** een kind speelt een heel potje zonder touchpad. Let op: slaat het de uitslag per ongeluk over.
- **Geluid (punt 18–20):** in een klas met vier apparaten. Let op: te hard of irritant, vinden kinderen de dempknop, springen ze op de tik van het touw.
- **Kaart zonder lezen (punt 23):** een kind uit groep 3 krijgt de kaart van Sterrenjacht en Mijnkar. Let op: start het zonder te vragen welke knop wat doet; vindt het de salto (zo nee: punt 30).
- **Proeffiguur (punt 21):** twee of drie kinderen zien het robotje lopen in Sterrenjacht. Let op: "leuk" of "raar", en herkennen ze het tussen de andere figuren.
- **Sprint-framerate (punt 29):** op de traagste schoolchromebook; hapert het beeld bij de finish met confetti.

---

## Geschrapt

- **Figuren als 3D-model (GLB) in de Sprint:** beide Blender-stukken zeggen "niet doen"; three.js hier heeft geen `GLTFLoader`.
- **Gehoste Blender met één render per strip (kopieën naast elkaar):** lokaal renderen heeft geen grens van 5 minuten of 8 bestanden.
- **Maten 120 × 230 en 16 beelden voor `clap`/`point` (544 beelden):** gekozen is 128 × 224 en 12 beelden (536).
- **Ster, trapachtergrond, kaarten, thumbnail en deelbeeld uit de Blender-scène:** ster en achtergrond in code, de rest als schermafdruk van het spel.
- **Portret van 512 px en Mijnkar als proefveld in de proef:** bewijzen niets; één beeld uit de strip en Sterrenjacht plus Sprint.
- **`pak.py` met Pillow:** niet geïnstalleerd; `ffmpeg` en `cwebp`.
- **Scans van de tekeningen in `docs/`:** tekeningen met namen van kinderen komen niet in de openbare repo.
- **`noindex` op de doorstuurpagina:** spreekt `canonical` tegen.
- **"Overslaan wat al in `meta` zit" bij het laden:** crasht na een mislukte strip (`sprites.js:18–19`).
- **Vraag "pijl verbergen of Stoppen?-scherm":** geen vraag; de pijl verbergen zit in punt 3.
- **Vraag "punten weghalen":** geen besluit nodig, zit in punt 15.
- **Laatste ronde dubbele sterren:** de winnaar ligt vóór ronde 5 in 23% van de spellen vast, vóór ronde 4 nooit; een extra regel vraagt uitleg in tekst.
- **Nieuwe filmpjes, portretten als kleinere WebP, brede strips opnieuw inpakken, rust-animatie of driewieler-sprites van de huidige figuren:** nieuw of omgezet beeld van de bestaande figuren; gebeurt niet.
- **`preload="metadata"` en een noodrem van 3 s op filmpjes:** de filmpjes gaan weg (alleen de noodrem alsnog bij nee op vraag 1).
- **`stumble = rope.T * 0.45` en de vlag `j.safe`:** de eerste maakt bij T = 1,0 een nieuwe val, de tweede is niet nodig.
- **Bonusster voor de meeste salto's:** een regel die niemand ziet aankomen.
- **De salto in Mijnkar een prijs geven:** gemeten, verandert de winstkans niet; het verschil zit in de computerspelers (punt 28).
- **Willekeurige buur bij de duw van de computer:** `push()` raakt toch de dichtstbijzijnde (`sterren-push.js:23–28`).
- **Publiek alleen tonen dicht bij de camera, racebaan en tribune als model of gerenderde strook:** geen meting die het vraagt (punt 29).
