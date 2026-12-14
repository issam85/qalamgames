# Sterrensprong: definitieve lijst (cyclus 3)

## Stand

Het spel is af en aantoonbaar uit te spelen (vier werelden, 161 oefen-checkpoints, zoeker opnieuw
gedraaid), maar het is stil, laat zonder WebGL een donker scherm zien, zegt na wereld 4 ten
onrechte "Alles gehaald!" en vraagt in wereld 2, 3 en 4 tot 42 s foutloos spelen tussen twee
checkpoints. De lijst hieronder is 23 commits in volgorde van uitvoering; alles wat parcours of
regels raakt (punt 8 en 11) heeft de zoeker als controle.

Voor elk punt geldt: paden zijn `public/sterrensprong/` tenzij anders vermeld, regelnummers zijn
die van de live versie (worktree `review-l4`). Na elk punt: pagina herladen, console leeg,
`npx eslint public/sterrensprong` groen, geen spaties aan regeleinden, `CLAUDE.md` (sectie
Sterrensprong) bijgewerkt in dezelfde commit. Nieuwe bestanden in `public/` ziet Vite pas na een
herstart van de dev-server.

Vooraf, geen commit: `npm install` in de map waar gebouwd wordt. Hoofdmap en worktree hebben nu
geen `eslint` (`node_modules/.bin` ontbreekt), dus zonder dit is geen enkele ESLint-controle uit
te voeren.

De zoeker draaien: `node tools/sterrensprong-zoeker.mjs` (na punt 1). Goed = per wereld
`vanaf 0: haalbaar` en `niet haalbaar: geen`, exitcode 0. Duurt ± 2 minuten.

"Zoeker hoeft niet" betekent: `git diff --stat` van de commit raakt geen van `physics.js`,
`motion.js`, `hazards.js`, `lamps.js`, `levels.js`, `patterns*.js`, `config.js`.

---

## Nu doen

### 1. De zoeker in de repo

- **Wat:** `tools/sterrensprong-zoeker.mjs` (± 55 regels), naast `tools/outmatch-test*.mjs`.
- **Waarom:** het kind merkt niets, maar zonder dit is "elke wereld en elk checkpoint is te
  halen" na een wijziging niet te herhalen (`CLAUDE.md:469`: "het hulpscript staat niet in de
  repo").
- **Hoe:** basis is `scratchpad/l4/rev/zoeker2.mjs`.
  - Aanroep: `node tools/sterrensprong-zoeker.mjs [wereldnaam] [--k=4] [--map=pad]`. `--map` is de
    map met `levels.js` en `physics.js`, standaard `../public/sterrensprong/` ten opzichte van het
    script (`new URL(..., import.meta.url)`; met `--map` via `pathToFileURL(resolve(map))`).
  - De sleutel (regel 21 van `zoeker2.mjs`) in een functie `keyOf(run, t, held)`; de grove
    afronding bij vliegen houden (`run.fly ? [6, 1] : [25, 4]`), anders loopt wereld 4 tegen de
    limiet.
  - `process.exitCode = 1` als iets niet haalbaar is of de limiet (6e7 knopen) geraakt wordt.
  - Extra per wereld: `gouden checkpoints: N, alle in de oefenlijst: true`.
  - Geen `/* global process */`: `eslint.config.js` geldt alleen voor `**/*.{js,jsx}`, een `.mjs`
    wordt niet gecontroleerd. Er is dus ook geen ESLint-controle voor dit bestand.
  - `CLAUDE.md:467-469`: commando, duur en wat je moet zien, in plaats van "staat niet in de repo".
- **Moeite:** S.
- **Hangt af van:** niets.
- **Controle:** `node tools/sterrensprong-zoeker.mjs` geeft vier keer `haalbaar`, `niet haalbaar:
  geen`, 44/40/41/36 checkpoints (zelfde als `rev/c2-zoeker-uit.txt`), exitcode 0. Tegenproef
  (door mij gedraaid op een kopie): `cp -R public/sterrensprong /tmp-map/kopie`, in
  `kopie/levels.js` de eerste `row(1)` van wereld 1 (regel 50) vervangen door `row(9)`,
  `node tools/sterrensprong-zoeker.mjs Lantaarnstad --map=/tmp-map/kopie`: `NIET (geen route, tot
  2.0%)` en `echo $?` geeft 1.

### 2. Geen WebGL: een kaart in plaats van een donker scherm

- **Wat:** kan het apparaat geen 3D tekenen, dan staat er een kaart met een plaatje (lantaarn die
  uit is) en één zin: "Dit spel werkt niet op dit apparaat."
- **Waarom:** nu gooit `new THREE.WebGLRenderer` een fout (`world.js:52`, aangeroepen op
  `game.js:18`), het menu blijft `hidden` en het kind ziet een donker scherm met een balk en ⏸.
- **Hoe:** nieuw `boot.js` (± 20 regels), en `index.html:73` laadt `boot.js` in plaats van
  `game.js`. `game.js` zelf blijft ongewijzigd (een `try/catch` rond regel 18 kan niet, de rest
  van de module gebruikt `view` op het hoogste niveau).
  - `const gl = document.createElement('canvas').getContext('webgl2');` (three 0.186 werkt alleen
    met WebGL 2). Geen `gl`: kaart tonen. Wel: `gl.getExtension('WEBGL_lose_context')?.loseContext()`
    en `import('./game.js').catch((error) => { console.error(error); toon(); })`.
  - `toon()`: `document.body.classList.add('in-menu')` (verbergt balk en ⏸, `menu.css:116`) en
    `#nogl` zichtbaar.
  - `index.html`: `<div id="nogl" class="overlay" hidden>` met een SVG en een `<p>`; in
    `overlay.css` alleen `#nogl svg { width: clamp(90px, 20vmin, 150px); }`. Het deurtje van de
    site staat buiten het iframe, het kind kan dus weg.
- **Moeite:** S.
- **Hangt af van:** niets.
- **Controle:** in de browser van de app (heeft geen WebGL) of Chrome gestart met
  `--disable-gpu --disable-software-rasterizer`: de kaart met de zin, geen balk, geen ⏸, console
  leeg. In gewone Chrome: het menu komt zoals altijd, console leeg. Zoeker hoeft niet.

### 3. "Alles gehaald!" alleen als alles gehaald is

- **Wat:** na een wereld staat er "Alles gehaald!" alleen als alle vier op 100% staan; anders
  "<wereld> gehaald!" en gaat ▶ naar de eerstvolgende wereld die nog niet gehaald is.
- **Waarom:** alle werelden staan open; wie met wereld 4 begint, hoort nu dat alles klaar is
  (`hud.js:63` kijkt alleen of er een volgende wereld bestaat, `pause.js:35` gaat dan naar het
  menu).
- **Hoe:**
  - `progress.js`: `export function nextOpen(progress, worlds, index)`: de eerste wereld ná `index`
    (rondlopend, de wereld zelf niet) met `bestOf(...) < 100`, anders `null`.
  - `round.js:19`: `showWorldDone(g.level, nextOpen(progress, WORLDS, g.worldIndex), ...)`. Dat
    staat ná `completeWorld` (regel 18), de wereld van nu telt dus al als 100.
  - `pause.js:35-36`: `const next = nextOpen(progress, WORLDS, g.worldIndex); if (!next) return
    backToMenu(); loadLevel(WORLDS.indexOf(next));`. `createPause` krijgt `progress` erbij
    (`game.js:78`).
  - `hud.js:76`: is ▶ verborgen, dan krijgt ⌂ de focus
    (`($('overlay-go').hidden ? $('overlay-menu') : $('overlay-go')).focus(...)`).
  - Gevolg dat zo hoort: wie alles op 100% heeft en een wereld opnieuw uitspeelt, krijgt "Alles
    gehaald!" met alleen ⌂ (nu: ▶ naar de volgende wereld).
  - Nieuw `tools/sterrensprong-test.mjs` (vorm van `tools/outmatch-test.mjs`: `check(naam, ok)`,
    exitcode 1 bij een fout). `progress.js` is in Node te laden (`storage.js` vangt het ontbreken
    van `localStorage` op).
- **Moeite:** S.
- **Hangt af van:** niets.
- **Controle:** `node tools/sterrensprong-test.mjs`: `nextOpen` met `best = {}` en index 3 geeft
  wereld 1; met alle vier op 100 `null`; met alleen Sterrenbazaar onder 100 en index 0, 2 of 3
  geeft Sterrenbazaar. Browser (wereld 1 is 92 s, de kortste): console
  `localStorage.setItem('sterrensprong', JSON.stringify({ best: { Sterrenbazaar: 100, Hemelpaleis: 100, Woestijnoase: 100 } }))`,
  herladen, wereld 1 met Start uitspelen: "Alles gehaald!", alleen ⌂, spatie gaat naar het menu.
  Met lege opslag: "Lantaarnstad gehaald!" en "volgende: Sterrenbazaar". Zoeker hoeft niet.

### 4. Record bewaren als je via de pauze stopt

- **Wat:** wie op 70% pauzeert en naar het menu gaat, of het spel sluit met het deurtje, houdt 70%
  op het kaartje.
- **Waarom:** het record wordt alleen bij een botsing en bij 100% bewaard (`round.js:28`,
  `progress.js:30`); `backToMenu` (`game.js:69-75`) bewaart niets.
- **Hoe:** `game.js`: `function keepRecord() { if (!tries.practice && g.run.state === 'run')
  recordPercent(progress, g.level, percentOf(g.run)); }` (`recordPercent` uit `progress.js`,
  `percentOf` uit `hud.js`). Eerste regel van `backToMenu()`, dus vóór `tries.begin(g.level,
  false)`; en `window.addEventListener('pagehide', keepRecord)`. Geen melding. In het menu en
  tijdens klaarstaan is het percentage nooit hoger dan het record, dus het kan daar geen kwaad.
  `game.js` komt op ± 120 regels.
- **Moeite:** S.
- **Hangt af van:** niets.
- **Controle:** browser: Start, tot ± 20%, ⏸, ⌂: het kaartje toont een ring met 20. Hetzelfde met
  Oefenen: het kaartje verandert niet. Op de site: halverwege het deurtje, spel opnieuw openen:
  het percentage staat er (de controleur zag `pagehide` afgaan in een iframe dat wordt weggehaald,
  Chromium). Zoeker hoeft niet.

### 5. Onthouden welke wereld je het laatst koos

- **Wat:** het menu opent op de wereld die je het laatst koos.
- **Waarom:** bij het laden kiest het spel `progress.unlocked - 1` (`game.js:37`) en `unlocked`
  groeit alleen bij 100% (`progress.js:33`); wie wereld 3 speelt zonder 1 en 2 te halen, staat na
  herladen weer op wereld 1.
- **Hoe:** `progress.js` → `loadProgress`: `last: Number.isInteger(last) ? Math.min(worldCount - 1,
  Math.max(0, last)) : unlocked - 1` (met de begrensde `unlocked`). Nieuw: `rememberWorld(progress,
  index)`: als `index !== progress.last` dan `progress.last = index; patchSave({ last: index })`.
  `game.js:28` (`loadLevel`) roept die aan; `game.js:37` wordt `loadLevel(progress.last)`.
  `progress.js` komt op ± 45 regels.
- **Moeite:** S.
- **Hangt af van:** niets (zelfde testbestand als punt 3).
- **Controle:** `tools/sterrensprong-test.mjs` met een nagemaakte `globalThis.localStorage`:
  zonder opslag `last` 0; `last: 9` → 3; `last: -2` → 0; `last: 'x'` met `unlocked: 2` → 1.
  Browser: wereld 3 kiezen, herladen: wereld 3 is gekozen en staat achter het menu. Zoeker hoeft
  niet.

### 6. Toetsen: een zichtbare knop met focus doet zijn eigen ding, Enter start ook

- **Wat:** spatie met de focus op Oefenen start Oefenen, spatie op ⌂ gaat naar het menu, Enter
  start net als spatie; Start heeft de focus als het menu verschijnt.
- **Waarom:** `input.js:20-25` vangt spatie altijd af; in het menu start dat de gewone Start
  (`game.js:83`), in de pauze en op het eindscherm ▶ (`game.js:84`). Een kind dat met Tab naar
  Oefenen of ⌂ gaat, krijgt iets anders dan het koos (gezien door de controleur). Enter staat niet
  in `KEYS`.
- **Hoe:** `input.js`, in `keydown`, in deze volgorde:
  1. Enter, vóór `if (!KEYS.has(e.code)) return;` (regel 21, anders komt Enter nooit aan):
     `if (e.code === 'Enter' || e.code === 'NumpadEnter') { if (!e.repeat && !shown(e.target.closest?.('button'))) onPress('key'); return; }`
     Geen `pressed`, dus Enter is tijdens het spelen geen sprong (`onPress` doet in `run` niets,
     `game.js:81-85`).
  2. Na de `KEYS`-regel, vóór `preventDefault`:
     `if (e.code === 'Space' && shown(e.target.closest?.('#start, #practice, .overlay button'))) return;`
  3. `const shown = (el) => !!el && el.getClientRects().length > 0;` De controle op zichtbaar is
     nodig: direct na ⌂ heeft de verborgen `#overlay-menu` nog focus (gemeten: 200 ms in Chromium,
     in andere browsers langer) en na Start de verborgen `#start`; zonder de controle slikt de
     regel dan de eerste sprong in.
  - Bewust niet voor wereldkaartjes en kleuren: na een klik daarop houdt die knop de focus en moet
    spatie het spel nog starten. Enter op zo'n knop blijft de knop zelf (zo kies je met het
    toetsenbord een wereld).
  - `menu.js:109-112` → `show(on)`: bij `on` `$('start').focus({ preventScroll: true })`.
  - `CLAUDE.md`, onder "Knoppen bij een spel" (regel 41-44): de afspraak voor alle spellen één
    keer, met de regel code hierboven. Staat ze er al door een ander spel, dan alleen Sterrensprong
    erbij noemen. `CLAUDE.md:407-408` aanpassen.
  - `input.js` komt op ± 75 regels.
- **Moeite:** S.
- **Hangt af van:** punt 3 (focus op ⌂ als ▶ ontbreekt).
- **Controle:** browser met WebGL, alleen toetsenbord. Herladen, Enter: Start. Herladen, Tab naar
  Oefenen, spatie: melding "Oefenen", groene ruitjes, één keer gestart. Daarna springt spatie
  meteen bij de eerste druk en doet Enter niets. Escape, Shift+Tab naar ⌂, spatie: menu, en Start
  heeft de focus (`document.activeElement.id === 'start'`). Klik op een kleur, spatie: Start.
  Tab naar een andere wereld, Enter: die wereld is gekozen en het spel start niet. Ook in Firefox:
  nergens een dubbele start (komt die er, dan in het verslag melden). Zoeker hoeft niet.

### 7. `CLAUDE.md` rechtzetten en de hartjes weg

- **Wat:** drie regels die nu al fout zijn, en twee plaatjes die niemand gebruikt.
- **Waarom:** de volgende sessie zoekt anders naar een knop die niet bestaat; levens zijn door de
  eigenaar afgewezen, een hartje hoort er dus niet te liggen.
- **Hoe:**
  - `CLAUDE.md:43`: Sterrensprong heeft geen `#to-menu`; het is ⏸ linksboven (`#pause`,
    `index.html:43`) en via de pauze ⌂.
  - `CLAUDE.md:424`: "▶ verder (eerst 0,7 s klaarstaan)" wordt "▶ verder (eerst 3-2-1)"
    (`pause.js:25-27`).
  - `CLAUDE.md:419-420`: "hartje, gebroken hartje" weg.
  - `icons.js:4-5` (`HEART_PATH`, `CRACK`) en `:11-16` (`heart`, `broken`) weg; nergens gebruikt
    (`grep -rn "ICONS.heart\|ICONS.broken\|HEART_PATH" public src` geeft alleen `icons.js`).
- **Moeite:** S.
- **Hangt af van:** niets.
- **Controle:** `grep -n "to-menu" public/sterrensprong/*` geeft niets; `grep -n "to-menu"
  CLAUDE.md` noemt Sterrensprong niet meer; `grep -rn "heart\|HEART" public/sterrensprong` geeft
  niets; menu, melding "Checkpoint" en "Nieuw record" tonen hun plaatje nog. Zoeker hoeft niet.

### 8. Meer gouden checkpoints in wereld 2, 3 en 4 (na "ja" op vraag 1)

- **Wat:** in Start duurt een stuk tussen twee gouden checkpoints hooguit ± 20 s, zoals in
  wereld 1.
- **Waarom:** nu moet een kind tot 28 s (wereld 2), 42 s (wereld 3) en 35 s (wereld 4) foutloos
  spelen; in wereld 1 is dat 14-16 s. Van alle punten merkt het kind dit het meest. Dat jonge
  kinderen hierop afhaken is een verwachting, niet gemeten.
- **Hoe:** alleen data in `levels.js` (136 regels). `LIFE` (regel 12) vervangen door drie lijsten,
  meegegeven op regel 68, 89 en 112:
  - `LIFE_W2 = [0.13, 0.25, 0.38, 0.5, 0.63, 0.75, 0.88]` → 19/16/17/19/12/19/16/16 s.
  - `LIFE_W3 = [0.1, 0.2, 0.3, 0.4, 0.5, 0.6, 0.7, 0.8, 0.9]` → 18/22/18/20/23/17/17/10/23/19 s.
  - `LIFE_W4 = [0.1, 0.2, 0.3, 0.4, 0.5, 0.6, 0.7, 0.8, 0.9]` → 16/16/17/18/14/12/17/17/14/13 s.
  - Antwoord "ja, wereld 3 met twaalf": `[0.08, 0.15, 0.23, 0.31, 0.38, 0.46, 0.54, 0.62, 0.69,
    0.77, 0.85, 0.92]` → hooguit 18,9 s.
  - Kopregel van `tries.js:1-3` en `CLAUDE.md:409-411` aanpassen.
  - De telling van de stukken (nu `scratchpad/l4/c2/life.mjs`) als check in
    `tools/sterrensprong-test.mjs`: geen stuk langer dan 24 s in welke wereld ook.
  - Regels blijven: onbeperkt opnieuw vanaf het laatste checkpoint, pogingen tellen, geen levens.
    Bestaande "in N pogingen" worden makkelijker te verbeteren.
- **Moeite:** S.
- **Hangt af van:** vraag 1 en punt 1.
- **Controle:** de zoeker: vier keer `haalbaar`, `niet haalbaar: geen`, en `gouden checkpoints:
  5 / 7 / 9 / 9, alle in de oefenlijst: true`. Er kan niets onhaalbaars uit komen: `closest()`
  (`levels.js:43`) kiest alleen uit de 161 bewezen punten. `node tools/sterrensprong-test.mjs`:
  de stukken hierboven (door mij nagerekend met `c2/life.mjs`). Browser: wereld 3 met Start: 9
  ruitjes op de balk, bij elk ruitje "Checkpoint".

### 9. Geluid, deel 1: knop, sprong, landen, botsing, checkpoint

- **Wat:** korte eigen tonen via WebAudio en een luidsprekerknop die wordt onthouden. Geen muziek,
  geen trillen.
- **Waarom:** het spel is helemaal stil (geen `AudioContext` of `Audio` in de map); het kind
  hoort niet dat de tik aankwam of dat het checkpoint telt, en voor wie niet leest is dat de
  duidelijkste terugkoppeling.
- **Hoe:**
  - Nieuw `sound.js` (< 100 regels), naar het voorbeeld van `public/tiktakboombom/sound.js` (83
    regels): `unlockSound()`, `setMuted()`, `isMuted()`, `suspendSound()`, `resumeSound()` en één
    `tone(freq, duur, vorm, volume, glijNaar, wacht)`; hoofdvolume één `GainNode` op 0,25.
    Dempstand: `patchSave({ muted })` / `readSave().muted`.
  - Beginwaarden (op het oor bijstellen): sprong driehoek 420 → 620 Hz, 0,09 s, volume 0,25;
    landen sinus 160 → 110 Hz, 0,05 s, 0,12; checkpoint sinus 660 en na 0,1 s 880 Hz, elk 0,12 s,
    0,3; botsing zaagtand 220 → 60 Hz, 0,3 s, 0,35. Sprong en landen zacht: vasthouden geeft elke
    0,55 s een sprong.
  - Aansluiten aan de beeldkant: `events.js` → `playEvents`: `jump` (nieuwe regel) en `land`
    (regel 16); die events komen uit `motion.js:21` en `:33`. `round.js` → `crash()` en
    `passCheckpoint()`. `pause.js` → `pauseGame()` `suspendSound()`, `resume()` en `backToMenu`
    `resumeSound()`.
  - Ontgrendelen: `unlockSound()` als allereerste regel van `keydown` en `pointerdown` in
    `input.js`, dus vóór de nieuwe `return`s van punt 6 en vóór de `return` op regel 32.
  - Knop: twee knoppen met klasse `.sound`, bijgehouden door één functie (plaatje,
    `aria-pressed`, `aria-label` "Geluid aan/uit"); twee plaatjes in `icons.js` (luidspreker,
    luidspreker met streep). Niet "naast ⏸": ⏸ loopt van 12 tot 64 px en de balk begint bij 600 px
    breed op 75 px (`style.css:21`); en niet rechtsboven: daar staan bij volledig scherm en op
    mobiel de knoppen van de site (`src/styles/game.css:69-79`).
    - Tijdens het spelen: `<button id="sound" class="pill sound">` ónder ⏸
      (`top: calc(max(10px, env(safe-area-inset-top)) + 60px)`); `.in-menu .pill` verbergt hem in
      het menu vanzelf. `input.js:32` slaat tikken op een `button` al over.
    - In het menu: `<button class="sound menu-sound">` in `.menu`, `position: absolute`, in de
      hoek rechtsboven van de kaart, 44 × 44 px; bij `max-height: 460px` (de titel is dan weg)
      krijgt de eerste kop `min-height: 44px` zodat de knop niet over het eerste wereldkaartje
      ligt.
- **Moeite:** M.
- **Hangt af van:** punt 6 (plek van `unlockSound()` in `input.js`).
- **Controle:** op een apparaat met WebGL en geluid (niet de browser van de app): sprong, landen,
  botsing en checkpoint elk horen. Knop uit, herladen: nog uit, plaatje met streep, in menu en
  spel gelijk. ⏸ tijdens een botsing: geen toon die blijft hangen. Geen waarschuwing "AudioContext
  was not allowed to start". Op 1366 × 768, 1024 × 600, 640 × 360 en 600 × 1024, in het menu en
  tijdens het spelen, in de console:
  `[...document.querySelectorAll('button')].filter((b) => b.getClientRects().length).some((a, i, l) => l.some((b) => a !== b && !(a.getBoundingClientRect().right <= b.getBoundingClientRect().left || b.getBoundingClientRect().right <= a.getBoundingClientRect().left || a.getBoundingClientRect().bottom <= b.getBoundingClientRect().top || b.getBoundingClientRect().bottom <= a.getBoundingClientRect().top)))`
  moet `false` geven (geen knop over een andere). Zoeker hoeft niet.

### 10. Geluid, deel 2: ring, veer, poorten, lampen, aftellen, finish

- **Wat:** de rest van de tonen.
- **Waarom:** het kind hoort dat de ring pakte, welke poort het was en dat het spel na de pauze
  weer begint.
- **Hoe:** beginwaarden: ring sinus 660 → 990 Hz, 0,12 s, 0,3; veer blok 300 → 900 Hz, 0,16 s,
  0,2; poort vliegen / ondersteboven / lopen sinus 520 / 390 / 660 Hz met een tweede toon een
  kwint hoger na 0,08 s, 0,2 s, 0,3; lamp goud / blauw driehoek 880 / 440 Hz, 0,15 s, 0,3; 3-2-1
  sinus 440 Hz, 0,1 s, 0,25; finish sinus 523, 659, 784, 1047 Hz om de 0,12 s, 0,18 s elk, 0,3.
  `events.js`: `boost` met `e.kind` (regel 27), `portal` met `e.mode` (regel 18), `lamp` met
  `e.tone` (regel 23); events uit `physics.js:34`, `:95` en `lamps.js:34`. `countdown.js:15` (bij
  een nieuw cijfer), `round.js` → `finishWorld()`.
- **Moeite:** S.
- **Hangt af van:** punt 9.
- **Controle:** apparaat met WebGL en geluid: wereld 1 met Oefenen heeft veer, ring en de drie
  poorten; wereld 4 de lampen; ⏸ en ▶ geeft drie tikken; 100% geeft de vier tonen. Met de knop
  uit: niets. Zoeker hoeft niet.

---

## Daarna

### 11. Zien waar je tegenaan botste

- **Wat:** op de plek van de botsing gloeit 0,3 s een witte vlek, terwijl de lantaarn uit elkaar
  spat.
- **Waarom:** wie botst, weet vaak niet waartegen (punt, doorn, zijkant van een blok); zien wat
  het was, is hoe je dit spel leert zonder te lezen.
- **Hoe:**
  - `physics.js` (114 regels): `createRun` krijgt `hit: null`. Regel 58:
    `else { run.state = 'dead'; run.hit ??= ob; }`. Regel 77:
    `else if (HAZARDS[ob.type]) { if (HAZARDS[ob.type](run, ob)) { run.state = 'dead'; run.hit ??= ob; } }`.
    Weggevallen (`motion.js:45`) heeft geen ding: `hit` blijft `null`.
  - De plek, niet het midden van het ding (doornen zijn `{ w: tot 45, h: 0.5 }`, de knots heeft als
    vak zijn hele zwaai, een plafond is tientallen blokken lang). `hazards.js` (40 regels) krijgt
    `export function hitPoint(run)`: knots → `maceBall(ob, run.x)`; zaag → `{ x: ob.cx, y: ob.cy }`;
    anders `x = clamp(run.x, ob.x, ob.x + ob.w)`, `y = clamp(run.y + PHYS.half, ob.y, ob.y + ob.h)`.
  - Beeld: nieuw `hitmark.js` (± 30 regels): één witte `Sprite` met een zachte ronde
    `CanvasTexture`, vaste maat 1,6, dekking 0,9 → 0 in 0,3 s. `view.js`: `crash(run)` zet hem op
    `hitPoint(run)` (niet bij `hit === null`), `draw()` werkt hem bij, `reset()` verbergt hem.
    `view.js` komt op ± 94 regels.
- **Moeite:** S.
- **Hangt af van:** punt 1 en punt 3 (testbestand).
- **Controle:** de zoeker (raakt `physics.js` en `hazards.js`): zelfde vier regels en zelfde
  aantallen knopen als vóór de wijziging. `tools/sterrensprong-test.mjs`: wereld 1 zonder invoer
  tot `state === 'dead'`: `run.hit.type === 'spike'` bij x ≈ 13,87 en `hitPoint(run)` ligt binnen
  1 blok van `run.x`; een nagemaakte botsing met een doornstrook van 45 breed geeft een punt
  binnen 0,5 blok van `run.x`. Browser: punt, zaag, knots en zijkant van een blok: telkens gloeit
  het waar je het raakte.

### 12. Meetstand voor de prestaties

- **Wat:** met `?meet=1` achter de URL staat linksonder elke 2 s: gemiddelde tijd per beeld (ms),
  de traagste 5% (ms), tekenopdrachten, driehoeken, pixelratio en de maat van het canvas. Verder
  verandert er niets.
- **Waarom:** of wereld 3 en 4 haperen op een schooltablet is niet gemeten; een hapering is hier
  een gemiste sprong. Nageteld zijn het ± 28.000 / 56.000 / 105.000 / 73.000 driehoeken aan
  hindernissen: weinig, het aantal pixels is een waarschijnlijker rem.
- **Hoe:** nieuw `meter.js` (± 40 regels), alleen actief als
  `new URLSearchParams(location.search).has('meet')`; telt alleen als het spel loopt (`g.mode ===
  'run'`, doorgegeven uit `game.js` → `frame()`). `world.js` (144 → 145 regels): één regel in het
  teruggegeven object, `info: () => renderer.info.render`; `view.js` geeft hem door. Geen
  wijziging in `quality.js`.
  Meten: direct op `/sterrensprong/index.html?meet=1` (niet via de site), met Oefenen, elk 30 s
  op twee plekken: wereld 3 "De top" (laatste 20%) en wereld 4 "Over de duinen vliegen".
  Grens: gemiddeld > 20 ms (`quality.js:4`) of traagste 5% > 33 ms op één van de twee apparaten =
  punt 18 en verder doen; daaronder niets ombouwen.
- **Moeite:** S.
- **Hangt af van:** niets om te bouwen; het meten zelf hangt af van vraag 4.
- **Controle:** op de Mac met `?meet=1`: het kastje toont zes getallen en ververst; zonder `?meet`
  is het weg en is er geen extra element in de pagina. Zoeker hoeft niet. De gemeten getallen per
  apparaat en plek komen in `CLAUDE.md` (zie "Kijken met kinderen").

### 13. Een vinger die blijft liggen houdt het spel niet meer tegen

- **Wat:** ligt er na een botsing of pauze nog een duim op het scherm, dan werkt vasthouden met
  een andere vinger gewoon.
- **Waarom:** na `requireRelease()` wordt `armed` pas weer waar als álles los is (`input.js:11-13`,
  `:54-59`); met een rustende duim werkt vasthouden met geen enkele vinger meer en is een
  vliegstuk niet te doen.
- **Hoe:** `input.js`: `armed` vervangen door een `Set` `stale`. `requireRelease()`:
  `stale = new Set([...keys, ...pointers])`. `keyup`/`pointerup`/`pointercancel` halen hun id ook
  uit `stale`; `blur` leegt alles. `held()`: er is een toets of vinger neer die niet in `stale`
  zit. Niet "alleen de laatst neergezette vinger telt" uit cyclus 2: dan zakt het tapijt als
  vinger B even tikt terwijl vinger A vasthoudt. De regels uit `CLAUDE.md:405-407` blijven:
  `game.js:96` roept tijdens klaarstaan elke frame `requireRelease()` aan, dus wat dan wordt
  neergezet telt pas na loslaten.
- **Moeite:** S.
- **Hangt af van:** punt 6 (zelfde bestand) en punt 3 (testbestand).
- **Controle:** `tools/sterrensprong-test.mjs` met een nagemaakt `window` en `document` (alleen
  `addEventListener` dat de luisteraars bewaart, gezet vóór `await import('.../input.js')`):
  duim neer, `requireRelease()`, vinger 2 neer → `held()` waar; vinger 2 los → onwaar terwijl de
  duim ligt; duim los en weer neer → waar; A neer, B neer, B los → nog waar; toets neer tijdens
  `requireRelease()` → onwaar tot loslaten en opnieuw indrukken; na `blur` → onwaar. Zoeker hoeft
  niet.

### 14. De plek van je record bewaren

- **Wat:** naast het percentage wordt ook de plek (x) van je verste punt bewaard.
- **Waarom:** voorbereiding op de vlag van punt 15; het kind merkt hier zelf nog niets van.
- **Hoe:** `progress.js`: `loadProgress` leest `bestX` (object, anders `{}`), `store` bewaart het.
  `recordPercent(progress, level, percent, x)`: eerst, los van het percentage,
  `if (x > (progress.bestX[level.name] || 0)) { progress.bestX[level.name] = x; opslaan }` (in
  wereld 3 is 1% ruim 23 blokken, de vlag zou anders tot 2 s achter je verste punt staan);
  daarna het percentage zoals nu. Nieuw: `bestXOf(progress, level)`: `bestX`, of zonder (oude
  opslag) `best / 100 × level.length`. `round.js:28` en `keepRecord` (punt 4) geven `g.run.x` mee.
- **Moeite:** S.
- **Hangt af van:** punt 4.
- **Controle:** `tools/sterrensprong-test.mjs`: x = 123,4 bij 13% bewaart `bestX.Lantaarnstad ===
  123.4`; daarna x = 125 bij weer 13% geeft `false` (geen nieuw record) maar `bestX` is 125; een
  lagere x overschrijft niets; oude opslag met alleen `best: 30` geeft `bestXOf` = 0,3 × lengte.
  Zoeker hoeft niet.

### 15. Recordvlag in de wereld

- **Wat:** op de plek van je record staat een gouden vlaggetje; loop je erlangs, dan vonkt het en
  klinkt de checkpoint-toon.
- **Waarom:** "Nieuw record" komt nu pas ná de botsing (`round.js:28`), onderweg is er alleen een
  wit streepje op de balk (`hud.js:36-40`).
- **Hoe:** nieuw `flag3d.js` (± 40 regels): paal (`CylinderGeometry` 0,04 × 1,6) en driehoek
  (`ShapeGeometry`), goud, op `x = bestXOf(...)`, `y = 0`, `z = -0,7` (achter de baan, nooit vóór
  een hindernis). `view.js` → `reset()` zet hem neer (verborgen bij Oefenen, bij record 0 en bij
  100%). `round.js` → `simulate`, naast `passCheckpoint()`: is `run.x` voorbij de vlag en nog
  niet gevierd in deze poging, dan `fx.burst(...)` en één keer de toon.
- **Moeite:** S.
- **Hangt af van:** punt 14; de toon van punt 9 (zonder punt 9 alleen vonken).
- **Controle:** browser: botsen op ± 30%, opnieuw: de vlag staat waar je botste; erlangs lopen
  geeft één keer vonken en na de volgende botsing staat hij verder. Met Oefenen: geen vlag. Zoeker
  hoeft niet.

### 16. Een plaatje van elke wereld op het kaartje

- **Wat:** elk wereldkaartje in het menu krijgt links een klein plaatje van die wereld.
- **Waarom:** de werelden zijn nu tekst met een ringetje (`menu.js:62-63`); een kind dat niet
  leest, kiest op het plaatje.
- **Hoe:** vier beelden uit het spel zelf, elk op ± 30% van de wereld: `img/wereld-1.webp` …
  `-4.webp`, 160 × 90 px, WebP kwaliteit 80, elk < 8 KB. `menu.js` → `buildWorlds` (regel 62):
  `<img alt="" width="80" height="45">` vooraan in de knop; `aria-label` blijft; let op
  `button.firstChild` (regel 87) en `children[1]` (regel 63): de badge is dan niet meer het
  eerste kind, dus op klasse zoeken. `menu.css`: `.world img { width: 80px; height: 45px;
  border-radius: 8px; flex: none; }`, bij `max-height: 460px` 64 × 36.
  Niet 2 × 2 of 4 naast elkaar: de kaart van het menu is `min(420px, 50vw)` breed (`menu.css:7`)
  en twee rijen grote plaatjes duwen de kleuren op 1024 × 600 onder de vouw. Zo wordt elke rij
  ± 9 px hoger.
  De beelden maken kan alleen in een browser met WebGL (gewone Chrome op de Mac; headless en de
  browser van de app hebben geen WebGL, `CLAUDE.md:741-742`); het hulpscript komt in
  `tools/sterrensprong-plaatjes.mjs`.
- **Moeite:** S-M.
- **Hangt af van:** niets.
- **Controle:** browser op 1366 × 768, 1024 × 600 en 600 × 1024: vier plaatjes, Start en Oefenen
  in beeld zonder scrollen, op 1024 × 600 is de kop "Kleurencombinaties" en de eerste rij kleuren
  te zien zonder scrollen. Netwerk-tab: vier bestanden, samen < 32 KB. Zoeker hoeft niet.

---

## Later

### 17. Proef: getekende achtergrond voor wereld 4 (na "ja" op vraag 3)

- **Wat:** de kamelen en palmen uit dozen (`scenery-desert.js:50-57`) worden twee doorlopende, in
  code getekende platen (ver: duinen en sterren; dichtbij: palmen, karavaan, water). Alleen
  wereld 4, achter een schakelaar; de dozen blijven staan tot er gekozen is.
- **Waarom:** de voorgrond is rijker dan de achtergrond en een kameel uit vijf dozen is moeilijk
  te herkennen. Het is een keuze voor het beeld, geen winst in snelheid.
- **Hoe:** nieuw `backdrop-desert.js` (< 120 regels): twee 2D-canvassen van 2048 × 512 px
  (`arc`, `bezierCurveTo`, `shadowBlur`), naadloos links en rechts, elk een `CanvasTexture` op een
  `PlaneGeometry` van 50 × 12,5, `MeshBasicMaterial` (`transparent`, `fog: false`),
  `RepeatWrapping`, schuiven met `map.offset.x` zoals de muur in `world.js`. Wereld 4 is 1668
  blokken: een plaat van 50 komt vaak voorbij, daarom de twee lagen elk met een eigen snelheid en
  een eigen breedte (50 en 37), zodat dezelfde combinatie niet terugkomt.
- **Moeite:** M.
- **Hangt af van:** vraag 3 en punt 12 (meten).
- **Controle:** schermafdruk vóór en na op dezelfde plek: punten, doornen en doorschijnende
  blokken staan er duidelijk voor; 20 s meekijken: geen herhaling die opvalt. `?meet=1`: de tijd
  per beeld blijft onder de grens van punt 12. 0 KB download. Zoeker hoeft niet.
- **Blender:** nee (`blender-c2.md`, onderdeel c: niet doen).

### 18. Alleen na een meting boven de grens: pas meten als het spel loopt, en een tweede trap

- **Wat:** `quality.js` (24 regels) meet niet meer in het menu (`world.js:141` roept `measure()`
  nu altijd aan) en zet bij > 20 ms op pixelratio 1 de pixelratio op 0,75.
- **Waarom:** alleen zinvol als punt 12 een probleem laat zien.
- **Moeite:** S. **Hangt af van:** punt 12 en de meting op school.
- **Controle:** `?meet=1` vóór en na op hetzelfde apparaat en dezelfde plek. Zoeker hoeft niet.

### 19. Alleen als punt 18 niet genoeg is: zonder gladde randen starten op een traag apparaat

- **Wat:** de uitkomst van de meting bewaren (`patchSave({ slow: true })`) en de volgende keer
  zonder gladde randen starten; die keuze kan na het maken van de renderer niet meer om
  (`world.js:52`). Eerst het maken van de renderer naar een eigen `renderer.js` (`world.js` zit
  op 144 regels).
- **Moeite:** S-M. **Hangt af van:** punt 18.
- **Controle:** `?meet=1` vóór en na. Zoeker hoeft niet.

### 20. Alleen als punt 19 niet genoeg is: hindernissen en stad in stukken

- **Wat:** stukken van 60 blokken met `frustumCulled` aan (`obstacles3d.js:19`, `neon.js:33`,
  `lamps3d.js:29`, `scenery*.js:19`).
- **Moeite:** M. **Hangt af van:** punt 19.
- **Controle:** `?meet=1` vóór en na; aan de rand van het beeld valt niets weg (lange plafonds in
  de vliegstukken). Zoeker hoeft niet.

### 21. Sterren per wereld: tellen en bewaren (na "ja" op vraag 2)

- **Wat:** drie sterren per wereld voor wat het spel al telt: 100% met Start, weinig pogingen, een
  heel stuk zonder botsing. Geen nieuw ding in het parcours.
- **Hoe:** `tries.js` telt botsingen per stuk, `progress.js` bewaart `stars[level.name]`. De grens
  voor "weinig pogingen" pas kiezen nadat kinderen gespeeld hebben.
- **Moeite:** S. **Hangt af van:** vraag 2 en "Kijken met kinderen".
- **Controle:** `tools/sterrensprong-test.mjs`. Zoeker hoeft niet.

### 22. Sterren tonen op het kaartje

- **Hoe:** `menu.js` toont ☆☆★ naast de naam. **Moeite:** S. **Hangt af van:** punt 21 en 16.
- **Controle:** browser met gezette opslag: 0, 1, 2 en 3 sterren. Zoeker hoeft niet.

### 23. Met sterren een ander spoor kiezen

- **Hoe:** `fx.js` → `trail` krijgt een vorm (sterretjes, maantjes, ruitjes), `skins.js` de keuze;
  alle kleuren van nu blijven gratis. **Moeite:** S-M. **Hangt af van:** punt 22.
- **Controle:** browser: spoor kiezen, herladen, nog gekozen. Zoeker hoeft niet.

---

## Vragen aan de eigenaar

1. **Mogen er in wereld 2, 3 en 4 meer gouden checkpoints komen (7, 9 en 9 in plaats van 4)?**
   Advies: ja. Bij ja duurt een stuk hooguit 19, 23 en 18 s in plaats van 28, 42 en 35 s (punt 8;
   er komen geen levens, pogingen blijven tellen). Bij nee blijft het zoals nu en vervalt punt 8.
   (De plekken 20/40/60/80% waren geen eigen keuze van jou; alleen "geen levens" was dat.)
2. **Wil je later sterren per wereld waarmee je een ander spoor vrijspeelt (punt 21-23)?** Advies:
   ja, maar pas na de rest. Bij ja worden het drie sterren voor wat het spel al telt; bij nee
   vervallen punt 21-23.
3. **Wil je een proef met een getekende achtergrond voor wereld 4 (punt 17)?** Advies: ja, één
   wereld, zonder haast. Bij ja kies je daarna aan de hand van twee schermafdrukken; bij nee
   blijven de kamelen en palmen zoals ze zijn.
4. **Kan er 15 minuten getest worden op school met een Samsung-tablet, een Chromebook en twee of
   drie kinderen (liefst ook groep 3 of 4), en wanneer?** Advies: ja, vóór punt 13 en 16. Bij ja
   weten we of het hapert en of de checkpoints kloppen; bij nee worden punt 18-20 niet gedaan en
   blijft de keuze bij vraag 1 een verwachting.

---

## Kijken met kinderen

Eén moment op school, 15 minuten, Samsung-tablet en Chromebook, twee of drie kinderen waarvan één
uit groep 3 of 4. Na punt 12.

- **Meten (zonder kind, 5 minuten per apparaat):** `/sterrensprong/index.html?meet=1`, Oefenen,
  30 s in wereld 3 "De top" en 30 s in wereld 4 "Over de duinen vliegen". Opschrijven: gemiddelde
  en traagste 5% per apparaat en plek; ze komen in `CLAUDE.md`.
- **Geluid (punt 9 en 10):** is elk geluid te horen op de tablet en de Chromebook, is de sprong
  niet vervelend bij vasthouden, vindt een kind de luidsprekerknop zonder hulp?
- **Checkpoints (punt 8):** een kind uit groep 3-5 speelt wereld 2 met Start. Hoe vaak botst het
  op hetzelfde stuk voordat het stopt of zucht? Haalt het het tweede ruitje?
- **Vingers (punt 13):** hoe houdt een kind de tablet vast: rust er een duim op het scherm, speelt
  het met twee vingers om en om? Lukt het vliegstuk van wereld 1?
- **Kiezen zonder lezen (punt 16):** aan een kind dat niet leest vragen "kies de woestijn" en
  "ga oefenen". Wijst het zonder hulp het goede kaartje en de blauwe knop aan?
- **Botsplek en vlag (punt 11 en 15):** zegt het kind na een botsing waar het tegenaan kwam?
  Merkt het de vlag op?

---

## Geschrapt

- **Trillen bij een botsing (6c):** afspraak "geen trillen"; tablet en Chromebook hebben er ook
  geen motor voor.
- **Hulp-checkpoint na drie botsingen (vraag 2 uit cyclus 2):** maakt van Start in feite Oefenen;
  eerst punt 8 en kijken met kinderen, daarna pas opnieuw bekijken.
- **"Alleen de laatst neergezette vinger telt":** laat het tapijt zakken als een tweede vinger
  even tikt; vervangen door punt 13.
- **De ESLint-controle op de zoeker en `/* global process */`:** `.mjs` wordt niet gecontroleerd.
- **Wereldplaatjes 2 × 2 of vier naast elkaar:** past niet in de kaart van 420 px en duwt de
  kleuren onder de vouw; vervangen door een klein plaatje in de rij (punt 16).
- **De gloed op het midden van het geraakte ding:** fout voor doornen, knots en lange blokken;
  vervangen door de plek van de botsing (punt 11).
- **Eén commit "CLAUDE.md bijwerken voor punt 2 t/m 6":** elke commit werkt zijn eigen stuk bij.
- **De lantaarn als GLB uit Blender, vier Blender-achtergronden, hindernissen uit Blender:**
  `blender-c2.md` zegt voor Sterrensprong "niet doen"; silhouet en effen vlakken tekent code even
  goed, en een plaat herhaalt in wereld 3 ± 20 keer.
- **Zwevende sterren in het parcours:** een onbekend type werkt in `physics.js:78` als springring,
  en de zoeker moet per ster een route bewijzen; punt 21 geeft hetzelfde zonder nieuwe regel.
- **Kleuren achter een kwastknop, plaatjes in plaats van de koppen, tekst op de balk vervangen:**
  Start, Oefenen en de werelden staan al altijd in beeld; niemand hoeft die tekst te lezen om te
  spelen.
- **Aanrakingen binnen 16 px van de rand negeren, gladde randen bij `hardwareConcurrency > 4`:**
  gokken; punt 13 en de meting van punt 12 komen ervoor in de plaats.
- **Record bewaren bij `visibilitychange`:** de pauze houdt de poging vast, `pagehide` volstaat.
- **Pijltjes in het menu om de kleuren te scrollen:** pijl omhoog start het spel.
- **Levels inkorten, muziek, levens of hartjes, werelden op slot:** keuzes van de eigenaar.
