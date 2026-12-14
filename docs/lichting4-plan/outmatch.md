# OutMatch: definitieve lijst (cyclus 3)

## Stand

De vijf tests in `tools/` zijn groen op de live code, en ook op een kopie buiten de repo
(`/private/tmp/claude-501/s/123451856334/scratchpad/l4/om-c3/`) waarin punt 2, 3, 7 en 11 zijn
toegepast; de metingen hieronder komen uit `om-c3/c3.mjs`. Niets is in een browser of op een
apparaat gespeeld: alles met beeld, toetsen of geluid is pas bewezen na de browserstap bij het punt.

Paden zijn `public/outmatch/`, tenzij er iets anders staat. Elke commit: de vijf tests draaien
(`for t in tools/outmatch-test*.mjs; do node $t; done`, vijf keer "Alles groen"),
`npx eslint public/outmatch` groen, pagina herladen en de console leeg, en `CLAUDE.md` (blok
OutMatch) bijwerken met wat bij het punt staat.

## Nu doen

### 1. Elke gebeurtenis één keer
- **Wat** Staat het spel stil (tablet rechtop), dan worden oude gebeurtenissen niet meer elk beeld
  opnieuw afgehandeld; "Krulschot!" alleen voor een echte speler.
- **Waarom** Het kind ziet anders een eindscherm dat over de nieuwe wedstrijd heen klapt, en met
  geluid (punt 8) en pauze (punt 10) zou elk geluid ratelen.
- **Hoe** `game.js` `frame()` regel 48–49: `stepMatch` wordt rechtop overgeslagen, de `forEach`
  niet (alleen `stepMatch` leegt `events`, `rules.js` 132). Na de `forEach`:
  `match.events.length = 0`. Regel 39: `e.type === 'kick' && e.curl && !e.player.cpu`.
- **Moeite** S. **Hangt af van** niets.
- **Controle** Preview op `/outmatch/index.html`, devtools op telefoonformaat met aanraking: in de
  console `document.body.classList.add('touch')`, wedstrijd laten lopen tot het eindsignaal, op
  dat moment naar staand draaien, 2 s wachten, terugdraaien: één eindscherm, "Opnieuw" start en
  er komt geen tweede eindscherm. Herladen, console leeg.

### 2. Toetsen van het menu tellen niet mee in het spel
- **Wat** Starten met spatie of Enter trapt de bal niet meer weg; het eindscherm blijft 0,7 s
  staan en reageert niet op een toets die je nog vasthoudt. De grote knop heeft de focus zodra een
  kaart verschijnt; een andere knop met focus ("2 spelers") doet zijn eigen ding.
- **Waarom** Nu passt het kind de bal bij de aftrap meteen weg (`pass` op 0,00 s, met Enter `kick`
  op 0,15 s) en wie een toets vasthoudt bij het eindsignaal ziet de uitslag niet.
- **Hoe**
  - `actions.js` `doActions`, bovenaan: `if (player.wait) { if (intent.shoot || intent.pass ||
    intent.lob || intent.tackle) return; player.wait = false; }` (44 → 48 regels).
  - `game.js` `start()`: na `setHumans` voor elke echte speler `p.wait = true`. Niet in
    `teams.js`: de tests houden de toets vanaf stap 0 vast.
  - `screens.js`: `open({ html, button, action, wait = 0, extra = null })` (één keer de vorm
    vastleggen; `extra = { label, action }` is de tweede knop van punt 10 en 20). `open()` zet
    `readyAt = performance.now() + wait` en geeft `.big` de focus; `press()` doet niets vóór
    `readyAt`. `showEnd` geeft 700 mee, `showStart` 0.
  - `screens.js` `keydown` (regel 26–32): `preventDefault` blijft, daarna `if (e.repeat) return;`
    en `const b = e.target.closest?.('#screen button'); if (b && !b.classList.contains('big')) {
    b.click(); return; }`, anders `press()`. (`input.js` 19–21 houdt Enter en spatie al tegen,
    dus een knop met focus krijgt nu nooit zijn eigen toets.)
- **Moeite** S. **Hangt af van** niets.
- **Controle** Nieuwe test in `tools/outmatch-test-spel.mjs`: echte speler met `wait = true`,
  spatie 9 beelden vast vanaf stap 0, daarna los en opnieuw op 0,52 s: precies één `pass`, op
  0,52 s; hetzelfde met `shoot` vast: geen `kick`. (In de kopie: "pass@0.52" voor beide.)
  Preview: starten met spatie en met Enter, de bal blijft liggen; Tab naar "2 spelers" + Enter
  kiest 2 spelers en start niet; spatie vasthouden tot na het eindsignaal, het eindscherm blijft
  staan. Daarna op `/#outmatch` (in de site) zonder in het spel te klikken op spatie drukken:
  start het? Zo niet, dan punt 24.

### 3. Penalty: richten niet overslaan
- **Wat** Wie de knop al vasthoudt als de penalty klaarstaat, begint bij richten; in de eerste
  0,3 s telt een druk nog niet.
- **Waarom** Nu staat de penalty na één beeld op kracht met de pijl in het midden: het kind
  schiet recht op de keeper zonder te weten waarom.
- **Hoe** `penalty.js` `setupKick` (regel 30): `held: true` in het object. `rules.js` 112–113:
  `const pressed = press && !kick.held; kick.held = press;` (`match.penaltyHeld` vervalt).
  `penalty.js` 68: `human ? pressed && kick.t > 0.3 : kick.t > 1.1`. Niet 0,5 s zoals in cyclus 2:
  de pijl staat op 0,4 s voor het eerst in de hoek en juist dan moet een druk tellen.
- **Moeite** S. **Hangt af van** niets.
- **Controle** Nieuwe test in `tools/outmatch-test-wedstrijd.mjs`: knop 0,33 s vast vanaf het
  begin = `aim`, ook na loslaten; losse druk op 0,2 s = `aim`; losse druk op 0,35 s = `power`
  (zo gemeten in de kopie). Preview: gelijkspel uitspelen, F vasthouden tijdens de wissel naar de
  volgende penalty: de pijl blijft bewegen.

### 4. De penaltystip tekenen waar de bal ligt
- **Wat** De stip ligt onder de bal.
- **Waarom** De stip staat op 3,31 m (`textures.js` 47: 10 px + 3 m bij 32 px per meter), de bal
  ligt op 5 m (`MATCH.spot`, `penalty.js` 21): bij elke penalty ligt de bal 1,7 m naast de stip.
- **Hoe** `textures.js`: `MATCH` erbij importeren; regel 47 wordt
  `[[MATCH.spot * s], [w - MATCH.spot * s]]` (de lus pakt `([x])` uit). Het getekende vak blijft
  zoals het is (tot 4,31 m); zie vraag 3.
- **Moeite** S. **Hangt af van** niets (vraag 3 verandert alleen het vak).
- **Controle** Preview: in de console is `match` niet bereikbaar, dus een gelijkspel afwachten of
  tijdelijk `MATCH.length` op 5 zetten (niet committen); schermafdruk van een penalty aan beide
  kanten, de bal ligt op de stip.

### 5. Geen 3D: een zin in plaats van een leeg scherm
- **Wat** Lukt WebGL niet, dan staat er een witte kaart: "Dit spel heeft 3D nodig. Probeer een
  andere browser of een ander apparaat."
- **Waarom** Nu stopt het script op `game.js` 13 (`world.js` 9 maakt de renderer zonder vangnet)
  en kijkt het kind naar een donkerblauw vlak.
- **Hoe** `game.js`: `let view = null; try { view = createView(...); } catch { showNoWebgl(); }`
  en regel 55–56 achter `if (view)`. `screens.js` `showNoWebgl()`: de kaart zonder knop (h1
  "OutMatch", de zin).
- **Moeite** S. **Hangt af van** niets.
- **Controle** Met de dev-server aan:
  `"/Applications/Google Chrome.app/Contents/MacOS/Google Chrome" --headless --disable-3d-apis
  --virtual-time-budget=3000 --dump-dom http://localhost:3099/outmatch/index.html | grep "3D nodig"`
  geeft de zin. Gewone preview: het spel start zoals altijd.

### 6. `config.js` splitsen (voorwerk, geen gedrag)
- **Wat** `KEEPER` en `CPU` (regel 92–126) naar `config-cpu.js`; in `config.js`
  `export { KEEPER, CPU } from './config-cpu.js';`.
- **Waarom** `config.js` is precies 150 regels; punt 7 voegt een regel toe. Het kind merkt niets.
- **Moeite** S. **Hangt af van** niets.
- **Controle** Vijf tests groen met dezelfde cijfers (`outmatch-test-cpu.mjs`: 5,5 doelpunten per
  wedstrijd); `wc -l public/outmatch/config*.js` beide onder 150.

### 7. Schothulp die doelpunten oplevert in plaats van palen
- **Wat** Een schot van een echte speler dat de achterwand naast het doel zou raken, komt 70 cm
  binnen de paal. Schoten die al raak zijn en schoten naar de zijrand (kaatsbal, flip reset)
  blijven precies zoals ze zijn. De CPU krijgt niets.
- **Waarom** Op het toetsenbord loop je in 8 richtingen, dus een kind schiet bijna altijd schuin;
  de huidige hulp stuurt naar 35 cm binnen de paal en de bal eindigt op de paal.

  | 408 schoten vanaf een raster | zonder keeper | keeper Makkelijk |
  |---|---|---|
  | nu | 58% raak, 17% paal, 25% mis | 20% raak, 8% paal, 18% mis |
  | met hulp | 97% raak, 3% paal, 0% mis | 40% raak, 2% paal, 0% mis |

  Schuine schoten naar de zijrand: 408, waarvan omgebogen 0 (zonder de grens: 212).
- **Hoe**
  - `config.js` `SHOT`: `help: { cone: 0.9, assist: 1, inside: 0.7 }`.
  - `kick.js` `aimAt()` (regel 13–18): `const h = player.help || { cone: SHOT.assistCone, assist:
    SHOT.assist, inside: SHOT.inside };` de drempel blijft `GOAL.halfW - SHOT.inside` (anders gaan
    goede hoekschoten naar de keeper); nieuw `if (player.help && Math.abs(zHit) > FIELD.halfW)
    return angle;`; doelwit `GOAL.halfW - h.inside`, kegel `h.cone`, sterkte `h.assist`.
    (62 → 64 regels.)
  - `teams.js` `setHumans()` regel 26: `help: id ? SHOT.help : null`, `SHOT` importeren.
- **Moeite** S. **Hangt af van** punt 6 en vraag 1 (bij nee vervalt dit punt).
- **Controle** Nieuw `tools/outmatch-meet-schothulp.mjs` (het raster uit `om-c3/c3.mjs`): de
  tabel hierboven en "zijrand omgebogen: 0". Twee tests erbij in `outmatch-test-spel.mjs`: een
  schuin schot van een echte speler vanaf (8, 5) in richting 0 gaat erin en hetzelfde schot
  zonder `help` niet; een schot van 45° vanaf (0, 6) verandert niet van hoek.
  `outmatch-test-cpu.mjs` blijft 5,5 doelpunten, "harde hoekschoten" blijft rond 49 raak / 11
  gered, `outmatch-test-trucs.mjs` krulschot 28/40.

### 8. Geluid (het geluidsdeel van stap 8)
- **Wat** Eigen geluiden uit WebAudio, geen bestanden, geen muziek, geen trillen: trap (harder =
  luider), pass, lob, muur, stuit, paal, net, redding, tackle, struikelen, fluit bij aftrap en
  eindsignaal, publiek bij een doelpunt (zachter en lager bij een tegengoal).
- **Waarom** Een kind dat niet leest hoort meteen: raak, paal, doelpunt. Er staat nog geen
  `AudioContext` in de map; dit is stap 8 uit `CLAUDE.md`, alleen eerder.
- **Hoe** Nieuw `sound.js` (± 90 regels): één uitgang via een `DynamicsCompressor` (publiek plus
  trap mag niet kraken); `unlock()` maakt of hervat de `AudioContext` en wordt aangeroepen bij de
  eerste `pointerdown` en `keydown`; `play(e)` kiest op `e.type`: `kick` (volume uit `e.power`),
  `pass`, `lob`, `wall` en `bounce` (volume uit `e.speed`, onder 3 m/s niets, hooguit één per
  60 ms), `post`, `net`, `save`, `tackle`, `stumble`, `goal` (`e.team`), `fulltime`, `penalty`
  (`e.result`). Alle gebeurtenissen bestaan al (`collide.js` 48, 73, 97, 105; `kick.js` 42;
  `save.js` 59, 68; `tackle.js` 38, 42; `rules.js` 59, 74, 118; `penalty.js` 91). `game.js`
  `onEvent`: `play(e)`; `start()`: de fluit. `setMuted(bool)` voor punt 9.
- **Moeite** M. **Hangt af van** punt 1.
- **Controle** Preview met geluid aan: een wedstrijd spelen, elk geluid één keer per
  gebeurtenis, de muur ratelt niet als de bal in een hoek stuitert; tablet-proef van punt 1
  (rechtop draaien): stil. Vóór de eerste klik of toets geen waarschuwing over `AudioContext` in
  de console.

### 9. Geluidsknop die wordt onthouden
- **Wat** Een rond knopje van 48 px met een luidspreker, linksboven naast de plek van de ←-knop
  (punt 10), ook op het start- en eindscherm aan te tikken.
- **Waarom** In de klas moet het geluid uit kunnen, en dat moet zo blijven na herladen.
- **Hoe** Nieuw `storage.js` (`localStorage` `outmatch`, `{ sound: true }`, met `try/catch`;
  stap 6 en 7 gebruiken hetzelfde bestand). `index.html`: na `#screen` een
  `<div class="corner"><button id="mute" type="button" aria-label="Geluid uit">` met een inline
  SVG; `hud.css`: `.corner { position: fixed; top/left: max(10px, env(safe-area-inset-…));
  display: flex; gap: 8px; z-index: 5; }`, de knop op de tweede plek (de eerste is voor ←).
  Niet rechtsboven: daar liggen het deurtje en volledig scherm van de site (`game.css` 70–78).
  `meters.css` regel 26: `.touch .meters` krijgt `top: 66px` (de balken staan op een tablet nu
  op dezelfde plek). Klik: `setMuted`, bewaren, `aria-label` en plaatje wisselen, `blur()`.
- **Moeite** S. **Hangt af van** punt 8.
- **Controle** Preview: dempen op het startscherm, starten, stil; herladen, nog steeds gedempt;
  na een klik op de knop start spatie nog steeds het spel en schakelt het geluid niet. Op
  telefoonformaat liggend met `body.touch`: knop, balken en stand overlappen niet.

## Daarna

### 10. Pauze met de ←-knop, stoppen, en na afloop terug naar het begin
- **Wat** Linksboven een rond ←-knopje (ook Escape en P): de wedstrijd staat stil met een kaart
  "Pauze" en de knoppen "Verder" (groot) en "Stoppen" (klein). Het eindscherm krijgt naast
  "Opnieuw" een kleine knop "Menu".
- **Waarom** Een kind moet kunnen stoppen als de juf roept, en van 1 naar 2 spelers kan nu
  alleen door te herladen. De projectregel vraagt op elk scherm een ←-knop (`CLAUDE.md` 41–44);
  OutMatch heeft er geen (`index.html` 37–52).
- **Hoe**
  - `index.html`: `<button id="back" type="button" aria-label="Pauze">` als eerste in `.corner`;
    alleen zichtbaar met `body.ingame`.
  - `screens.js`: de tweede knop van `open()` (`extra`, `class="small"`), `showPause(onResume,
    onStop)`; `showEnd(match, onAgain, onMenu)`.
  - `game.js`: `let paused = false`; in `frame()` `if (!upright.matches && !paused) stepMatch(…)`.
    Pauzeren kan alleen als `match.phase` `play`, `injury` of `penalties` is en `#screen`
    verborgen is (niet in de 1,2 s vóór het eindscherm, `game.js` 40). "Verder": `paused = false`
    en voor echte spelers `wait = true` (punt 2), anders is spatie meteen een pass. "Stoppen" en
    "Menu": `paused = false; match.phase = 'ready'; showStart(start)`: zonder `'ready'` speelt
    de wedstrijd door achter het startscherm (`rules.js` 126).
- **Moeite** M. **Hangt af van** punt 1, 2 en 9.
- **Controle** Preview: Escape midden in een aanval, klok en bal staan stil en het is stil;
  "Verder" met spatie, geen pass; "Stoppen", 20 s wachten op het startscherm: geen meldingen,
  geen geluid, geen eindscherm; "Menu" na afloop, 2 spelers kiezen, starten. Escape in de
  seconde na het eindsignaal doet niets.

### 11. Tablet: Lob en Tackle worden één knop
- **Wat** Vier knoppen in plaats van vijf: met de bal is de knop Lob, zonder bal Tackle.
- **Waarom** Vijf knoppen plus een joystick is te veel voor 5 tot 8 jaar, en de twee sluiten
  elkaar uit (`tackle.js` 7: met de bal tackel je niet; `pass.js` 54: zonder bal geen lob).
- **Hoe** `touch.js` `BUTTONS`: `['alt', 'Lob']` in plaats van `lob` en `tackle`; `input.js`
  44–45: `lob: key('lob') || Boolean(t.alt)`, `tackle: key('tackle') || Boolean(t.alt)`;
  `actions.js` 42–43: `else if (l && (tryJesus(…) || lob(…))) return; else if (t || l)
  startTackle(player, ball);`. `touch.css`: `grid-template-areas: ". . alt" "sprint pass
  shoot"`. Op het toetsenbord blijven R en E; R zonder bal is nu ook een tackle.
- **Moeite** S. **Hangt af van** niets.
- **Controle** Test erbij in `outmatch-test-spel.mjs`: `lob` en `tackle` tegelijk met de bal =
  gebeurtenis `lob`, zonder bal = `player.tackle > 0`. Preview met `body.touch`: vier knoppen,
  een PointerEvent op de knop geeft `touchState('p1').alt === true`. (In de kopie: vijf tests
  groen.)

### 12. Pas zonder bal = om de bal roepen
- **Wat** Druk je Pas terwijl een teamgenoot de bal heeft, dan speelt hij naar jou. Q blijft.
- **Waarom** Op een tablet is er geen knop om te roepen; het kind staat vrij en krijgt de bal
  niet.
- **Hoe** Eerst een eigen commit: `penaltyTick` en `endOrShootout` van `rules.js` (145 regels)
  naar `penalty.js` (wordt ± 131; `penalty.js` importeert `shootout.js`, niet `rules.js`). Dan
  `rules.js` `intentOf` regel 65: `if (intent.call || (intent.pass && match.ball.owner &&
  match.ball.owner !== player && match.ball.owner.team === player.team)) player.callTime =
  CPU.call;`.
- **Moeite** S. **Hangt af van** niets.
- **Controle** Test erbij in `outmatch-test-spel.mjs`: teamgenoot heeft de bal, speler houdt
  `pass` in: `callTime > 0`; met de bal zelf: gewoon een `pass`. `outmatch-test-wedstrijd.mjs`
  groen na de verhuizing.

### 13. Zien waar je moet scoren
- **Wat** Het doel waar jij scoort (altijd rechts) heeft een gouden strook op de doellijn; bij
  elke aftrap wijzen 2 s lang drie gouden pijlen op het veld naar rechts.
- **Waarom** Niets in beeld zegt welk doel van jou is; een kind van 6 schiet nu ook in het eigen
  doel.
- **Hoe** `arena.js` `addGoal(group, side)`: bij `side > 0` een platte strook van 5 × 0,25 m op
  de doellijn, `MeshBasicMaterial` `#ffd43b`. Nieuw `guide3d.js` (± 40 regels): drie chevrons op
  (2, 0), (4, 0), (6, 0) met een eigen teller: springt `match.kickWait` omhoog ten opzichte van
  het vorige beeld, dan `t = 2`; zichtbaar zolang `t > 0` en de fase `play` of `injury` is.
  (`kickWait` zelf is hooguit 1,2 s en valt op nul zodra iemand de bal raakt, `rules.js` 86.)
  Aangeroepen uit `view.js` `draw()`.
- **Moeite** S. **Hangt af van** niets.
- **Controle** Schermafdruk bij de eerste aftrap en bij de aftrap na een doelpunt, op 1366 × 768
  en op telefoonformaat liggend: pijlen in beeld, na 2 s weg; de strook zit niet door de lijn
  van het veld heen te flikkeren.

### 14. Nieuwe naam voor de luchtloop (alleen bij ja op vraag 2)
- **Wat** De truc heet "Luchtloop": in de melding, de uitleg en de code.
- **Waarom** De huidige naam verwijst naar een profeet en kan op deze school verkeerd vallen.
- **Hoe** `game.js` 37–38 en `help.js` 31–36 (zichtbare tekst); `tricks.js` `tryJesus` →
  `tryAirWalk`, `jesusUsed` → `airUsed`, gebeurtenis `'jesus'` → `'airwalk'` (`actions.js`,
  `player.js` 30–33, `rules.js` 31, `config.js` 133, `figure3d.js` 126,
  `tools/outmatch-test-trucs.mjs`), en het blok in `CLAUDE.md`.
- **Moeite** S. **Hangt af van** vraag 2; moet vóór punt 15 (daar wordt de uitleg herschreven).
- **Controle** `grep -ri jezus public/outmatch tools CLAUDE.md` geeft niets;
  `outmatch-test-trucs.mjs` groen; preview: kaatsbal, Lob, de melding zegt "Luchtloop!".

### 15. Tablet: plaatjes op de knoppen, bij penalty's alleen Schiet
- **Wat** Elke knop heeft een eigen plaatje: Schiet (bal met snelheidsstrepen), Pas (bal met
  pijl), Sprint (dubbele pijl), en de vierde knop wisselt: met de bal een bal met een boog (Lob),
  zonder bal een schoen (Tackle). Bij penalty's staat er alleen Schiet, zonder joystick.
- **Waarom** Een deel van de kinderen kan de woorden niet lezen; bij penalty's staan er nu vier
  knoppen en een joystick die niets doen.
- **Hoe** `touch.js`: per knop een inline SVG en het woord als `aria-label`; `setTouchBall(id,
  has)` zet `.has` op de pad en `touch.css` toont een van de twee plaatjes op `.alt`. `hud.js`
  `meters()` roept dat aan (`match.ball.owner === p`) en zet `body.pens` tijdens penalty's;
  `touch.css`: `.pens .stick, .pens .tb:not(.shoot) { visibility: hidden; }`. Maten (nu → nieuw):
  gewoon 64/82 → 72/92 px; lage schermen (≤ 500 px hoog) 52/66 → 56/70; twee spelers 54/68 →
  60/76; twee spelers op een laag scherm blijft 54/68 (eigen regel in de media query, want
  `.two .tb` wint nu altijd). `help.js` `touch()`: vier regels met dezelfde plaatjes, één regel
  voor de wisselknop.
- **Moeite** M. **Hangt af van** punt 11 en 12, en vraag 2 (de uitleg noemt de truc).
- **Controle** Preview met `body.touch` op 1280 × 800, 800 × 360 en met twee spelers:
  schermafdrukken, knoppen overlappen de joystick niet; bal aannemen wisselt het plaatje;
  tijdens penalty's alleen Schiet.

### 16. Niveau per team (voorwerk voor stap 6 en 7)
- **Wat** De tegenstander kan een beetje sterker worden zonder dat je eigen teamgenoten en je
  eigen keeper meegroeien.
- **Waarom** Beide teams delen `match.cpu` (`cpu.js` 76) en beide keepers `match.level`
  (`rules.js` 93, `penalty.js` 56, 82, 95): zonder dit kan het toernooi van stap 7 niet.
- **Hoe** `config-cpu.js`: `mix(a, b, f)` (alle velden lineair, ook `guess` en `calm`).
  `rules.js` `createMatch({ level, rival = 0 })`: `match.cpuOf = [CPU.levels[level],
  mix(CPU.levels[level], CPU.levels.normal, rival)]`, `match.levelOf` hetzelfde met `KEEPER`;
  `setRival(match, f)` (getal 0–1) voor tussen de wedstrijden. `cpu.js` 76:
  `match.cpuOf[player.team]`; `rules.js` 93: `match.levelOf[k.team]`; `penalty.js` 56, 82, 95:
  `match.levelOf[kick.keeper.team]`. `match.cpu` en `match.level` vervallen (verder nergens
  gebruikt, ook niet in `tools/`).
- **Meting** (CPU tegen CPU, thuis Makkelijk, 60 wedstrijden, `om-c2/e5.mjs` en `e5b.mjs`):
  0% = 4,5–4,2; 10% = 4,5–4,5; 20% = 4,5–4,8 (thuis verliest al de helft); 33% = 3,6–5,1 (thuis
  verliest 72%); 66% = 1,4–8,2.
- **Moeite** S. **Hangt af van** punt 6.
- **Controle** `outmatch-test-cpu.mjs` ongewijzigd groen (5,5 doelpunten). Nieuw in dat bestand:
  40 wedstrijden met `rival: 0.33`, uit scoort meer dan thuis.

### 17. Vier eigen tegenstanders (eerste deel van stap 7)
- **Wat** De tegenstander heeft een eigen naam en eigen kleuren in plaats van "Gasten" in wit.
- **Waarom** Dan ziet het kind tegen wie het speelt, en heeft het toernooi vier gezichten.
- **Hoe** Eerst een eigen commit: de bouw van de figuur uit `figure3d.js` (129 regels) naar
  `figure-parts.js`. Dan `rivals.js`: vier teams `{ naam, shirt, broek, schoenen, keeper,
  sterkte }` met sterkte 0, 0,1, 0,2 en 0,33 (punt 16). `figure3d.js` `setKit(fig, kit)`
  (materialen bewaren, `color.set`); `view.js` `setRivalKit(kit)`; `hud.css` `.team.away` en het
  eindscherm in de teamkleur, de naam in het scorebord (`index.html` 40, `screens.js` 65).
  Voorlopig speel je tegen team 1; kiezen komt in punt 20.
- **Grenzen** Alleen verzonnen teams en eigen kleurcombinaties: geen bestaande clubs, spelers,
  shirts, sponsors of logo's, ook niet "bijna". Geen rood, oranje of groen voor de tegenstander
  (thuis is rood, de keepers groen en oranje).
- **Moeite** M. **Hangt af van** punt 16 en vraag 4.
- **Controle** Nieuw `tools/outmatch-test-toernooi.mjs`: per team 50 CPU-wedstrijden, niemand
  buiten het veld, er wordt gescoord, team 4 scoort meer dan team 1. Preview: schermafdruk per
  team bij de aftrap, shirts duidelijk anders dan rood en dan de keepers.

### 18. Spelers uit elkaar houden: huidtint en haar
- **Wat** Per speler een van vier huidtinten en een van vier haarkleuren; sokken in de
  teamkleur.
- **Waarom** Alle acht figuren hebben dezelfde huid en hetzelfde haar (`figure3d.js` 5 en 67:
  `kit.hair` wordt nergens gezet); een kind kan zijn teamgenoten niet uit elkaar houden.
- **Hoe** `teams.js`: per speler `look: { skin, hair }` uit vaste lijstjes (vast per plek, niet
  willekeurig); `createFigure(scene, kit, tag, look)` in `figure-parts.js`.
- **Moeite** S. **Hangt af van** punt 17 (de splitsing).
- **Controle** Schermafdruk van beide teams bij de aftrap: de zes veldspelers zijn zonder ring
  uit elkaar te houden. Tests ongewijzigd (alleen beeld).

### 19. Toernooi: winnen bewaren en "Volgende"
- **Wat** Win je, dan gaat het volgende team open en krijg je een bekertje; het eindscherm
  heeft dan "Volgende" als grote knop.
- **Waarom** Dit is stap 7 (4 wedstrijden tegen steeds sterkere eigen teams, voortgang bewaard);
  het kind heeft een reden om nog een keer te spelen.
- **Hoe** `storage.js`: `{ won: [] }` (teamnummers). `game.js`: na `fulltime` met winnaar 0
  bewaren; `showEnd`: bij winst en een volgend team "Volgende" (groot) + "Menu" (klein), anders
  "Opnieuw" + "Menu". "Volgende" doet `setRival`, `setRivalKit`, `start()`.
- **Moeite** M. **Hangt af van** punt 9 (`storage.js`), 10 en 17.
- **Controle** Preview: winnen (tijdelijk `MATCH.length` kort en zelf scoren), "Volgende" toont
  het tweede team; herladen: de winst staat er nog (`localStorage.outmatch`).

### 20. Toernooi: het keuzescherm zonder lezen
- **Wat** Na "Start" vier shirts naast elkaar met 1 tot 4 sterren; open teams kun je kiezen,
  gewonnen teams hebben een bekertje, de rest een slotje.
- **Waarom** Kiezen tegen wie je speelt kan dan ook een kind dat niet leest.
- **Hoe** Nieuw `pick.js` + `pick.css`: shirts als inline SVG in de kleuren van `rivals.js`,
  knoppen van minstens 96 px, pijltjes en Enter of spatie kiezen het team met de focus, de
  ←-knop gaat terug naar het startscherm. `game.js`: `showStart` → `showPick` → `start()`.
  Munten en packs van de leerling horen hier niet bij: dat blijft de eigen stap bij het menu van
  stap 6 (`CLAUDE.md`).
- **Moeite** M. **Hangt af van** punt 19.
- **Controle** Preview op 1366 × 768 en 800 × 360: vier shirts passen, team 2 is pas na winst op
  team 1 te kiezen, alles met alleen het toetsenbord en met alleen tikken te doen.

### 21. Juichen na een doelpunt (afwerking van stap 8)
- **Wat** Het team dat scoort springt met de armen omhoog, het andere laat het hoofd hangen.
- **Waarom** In de 1,6 s na een doelpunt staat iedereen stil (`rules.js` 68, `MATCH.goalPause`);
  een doelpunt is nu alleen het woord "GOAL!".
- **Hoe** Nieuw `anim.js`: `poseFigure` uit `figure3d.js` hierheen, plus `celebrate(fig, t)` en
  `sad(fig, t)` zolang `match.pause > 0` (`view.js` geeft `match.scorer` mee).
- **Moeite** M. **Hangt af van** punt 17 (beide splitsen `figure3d.js`; 17 eerst).
- **Controle** Preview: doelpunt voor en tegen, met 1 en 2 spelers; schermafdrukken halverwege
  het juichen. `outmatch-test-cpu.mjs` gelijk (alleen beeld).

### 22. Confetti bij een doelpunt
- **Wat** Confetti in de kleur van het team dat scoort, boven het doel.
- **Waarom** Hoort bij het juichen; een doelpunt moet het grootste moment in beeld zijn.
- **Hoe** Nieuw `fx3d.js` (± 70 regels): één `THREE.Points` met 120 deeltjes, hergebruikt, gestart
  bij de gebeurtenis `goal` (`e.side`), 1,6 s.
- **Moeite** S. **Hangt af van** punt 21.
- **Controle** Preview: twee doelpunten kort na elkaar, de confetti begint opnieuw en blijft niet
  hangen; `renderer.info.memory.geometries` (via de meetstand van punt 23) loopt niet op.

## Later

### 23. Eerst meten op een Chromebook en de tablet
- **Wat** Een meetstand achter `?meet`: gemiddelde beeldtijd, de traagste 5% en het aantal
  tekenopdrachten in een hoekje, over 600 beelden.
- **Waarom** Niemand heeft gemeten of het hapert; zonder meting wordt er niets omgebouwd.
- **Hoe** `game.js` `frame()` geeft `now - last` door aan een klein `meet.js` (± 30 regels) dat
  alleen laadt met `?meet`; `world.js` geeft `renderer.info` door. Grens: gemiddeld ≤ 17 ms en
  de traagste 5% ≤ 25 ms.
- **Moeite** S. **Hangt af van** niets; moet vóór punt 25 en 26.
- **Controle** `/outmatch/index.html?meet`: de getallen staan in beeld; met 4× CPU-vertraging in
  de devtools stijgen ze duidelijk. Zonder `?meet` wordt `meet.js` niet geladen (netwerk-tab).

### 24. Toetsenbord werkt op de site zonder eerst te klikken (alleen als punt 2 het niet oplost)
- **Wat** `src/components/GameView.jsx` 77–82: `onLoad={(e) => e.currentTarget.focus({
  preventScroll: true })}` op het `iframe`.
- **Waarom** Anders doet spatie op de site niets tot het kind in het spel klikt. Dit raakt alle
  spellen: één keer doen, niet per spel.
- **Moeite** S. **Hangt af van** de laatste controle van punt 2.
- **Controle** `/#outmatch` openen via een kaart op de homepage, niets aanklikken, spatie: het
  spel start en de pagina scrolt niet. Hetzelfde bij één ander spel.

### 25. Alleen als punt 23 boven de grens komt: de resolutie zelf verlagen
- **Hoe** `world.js`: gemiddelde over 120 beelden; boven 22 ms `setPixelRatio(1)`, daarna 0,75;
  niet terug omhoog; beelden van meer dan 100 ms overslaan (tab op de achtergrond).
- **Moeite** S. **Controle** punt 23 opnieuw, voor en na, op hetzelfde apparaat.

### 26. Dak en veld aankleden in code
- **Wat** Het dak rond de kooi (één grijs vlak van 70 × 50 m, `arena.js` 27) krijgt tegels en
  lichtvlekken van de vier masten; het veld dezelfde lichtvlekken en een donkere rand.
- **Waarom** Dit zijn de grootste vlakken in beeld; maan, sterren en skyline vallen boven de
  schermrand.
- **Hoe** `textures.js` is 127 regels: `pitchTexture()` naar `pitch-texture.js`, daar ook
  `roofTexture()`; radiale verlopen op de plek van de masten (`city.js` 25–26). Blender: nee
  (`blender-c2.md` onderdeel d). Alleen als dit tegenvalt, één gebakken lichtkaart ter
  vergelijking, niet meer.
- **Moeite** S. **Hangt af van** punt 23 (meten voor en na).
- **Controle** Schermafdruk voor en na op 16:9 en 4:3; de meetstand blijft onder de grens.

### 27. Ring onder de teamgenoot waar je pass heen gaat
- `view.js` `draw()`: voor een echte speler met de bal `pickMate(player, match.players)`
  (`pass.js` 8–24, zonder bijwerkingen) en daar een dunne ring. S. Pas doen als bij het kijken
  met kinderen blijkt dat ze blind passen. Controle: schermafdruk met de bal bij P1 en een
  teamgenoot in de looprichting.

### 28. P1/P2-label na het laden van het lettertype
- `labelTexture()` tekent vermoedelijk vóór Fredoka geladen is. `document.fonts.load('700 40px
  Fredoka')` en daarna opnieuw tekenen met `needsUpdate`. S. Controle: cache leeg, herladen,
  schermafdruk van het label; eerst kijken of het nu echt fout gaat.

### 29. Startscherm met plaatjes
- Drie plaatjes (lopen, schieten, passen) in plaats van de lijst, de trucs achter een knop.
  Hoort bij het menu van stap 6 (moeilijkheid, teamnaam, namen en nummers); daar meenemen, niet
  los. M.

## Vragen aan de eigenaar

1. **Mag een schot van een kind dat naast het doel zou gaan voortaan binnen de paal komen
   (punt 7)?** Advies: ja. Bij ja: raak zonder keeper 58% → 97%, tegen de keeper 20% → 40%,
   kaatsballen via de zijrand blijven gelijk. Bij nee: punt 7 vervalt en de hulp blijft zoals nu
   (veel palen).
2. **De truc heet nu "Jezusloop"; mag dat "Luchtloop" worden?** Advies: ja, het zegt hetzelfde
   en ligt op een islamitische basisschool veiliger. Bij ja: punt 14. Bij nee: de naam blijft,
   punt 15 gebruikt hem in de uitleg.
3. **De penaltystip ligt straks op 5 m, net buiten het getekende vak (4,3 m); mag het vak tot 6 m
   getekend worden?** Advies: ja; geen regel verandert (de keeper pakt de bal nog steeds tot
   4 m, `KEEPER.box`). Bij ja: één regel in `textures.js` (`boxD = 6 * s`) in de commit van
   punt 4. Bij nee: de stip ligt buiten het vak.
4. **Hoe heten de vier tegenstanders: kiest de leerling, of mogen Dakduiven (wit), Nachtvossen
   (paars), Stormlopers (lichtblauw) en Maanridders (zwart met lime) erin?** Advies: de leerling
   laten kiezen uit dit lijstje, alleen verzonnen namen. Bij "deze": punt 17 gaat zo door. Bij
   "leerling kiest": punt 17 wacht op de namen; punt 16 kan al.

Blijft open zoals het in `CLAUDE.md` staat, hier niet opnieuw gevraagd: speler 1 als keeper bij
penalty's van de tegenstander, munten en packs, echte naam en maker.

## Kijken met kinderen

- **Echte Samsung-tablet, een kind van 6 en een van 10, een kwartier (na punt 11, 12 en 15).**
  Vinden ze zonder uitleg de knop om te schieten en te passen? Begrijpen ze dat de vierde knop
  wisselt? Raken de duimen de goede knop zonder te kijken? Gebruikt iemand Sprint, of is de balk
  altijd leeg? Daarna pas kiezen: Sprint-knop houden, joystick ver uit = rennen, of geen sprint
  op de tablet.
- **Chromebook van school, twee kinderen aan één toetsenbord (na punt 2, 3 en 7).** Start het
  spel met spatie zonder dat de bal wegvliegt? Scoren ze in de eerste wedstrijd? Lukt een
  penalty zonder uitleg?
- **Een kind dat het spel niet kent (na punt 13).** Laat het bij de aftrap wijzen waar het moet
  scoren, vóór het iets heeft gedaan.
- **Geluid in de klas (na punt 8 en 9).** Is het publiek niet te hard naast de trap? Vindt een
  kind het knopje om het uit te zetten?
- **Toernooi (na punt 19).** Wint een kind van 8 van team 1 en 2 binnen drie pogingen, en is
  team 4 te doen voor een kind van 11? Zo niet: de sterktes in `rivals.js` bijstellen (nu 0,
  0,1, 0,2 en 0,33).
- **Meetstand (punt 23).** Een hele wedstrijd op de Chromebook en op de tablet met `?meet`; de
  drie getallen opschrijven.

## Geschrapt

- Skyline, veld, figuuronderdelen en groepsplaatje uit Blender: `blender-c2.md` zegt voor
  OutMatch "niet doen"; licht en dak in code (punt 26).
- Rode rand langs het eigen doel: thuis speelt in rood, dus rood leest als "van mij"; alleen het
  doel waar je scoort wordt gemarkeerd.
- De penalty pas na 0,5 s laten tellen: op 0,4 s staat de pijl in de hoek; 0,3 s is genoeg.
- Schothulp met alleen een bredere kegel: boog 212 van de 408 schoten naar de zijrand om en
  maakte kaatsballen onmogelijk; nu met de grens op de achterwand.
- Geluidsknop rechtsboven: ligt in volledig scherm en op mobiel onder het deurtje van de site.
- Sprinten vanzelf (joystick vol uit of zonder bal): 4 procentpunt meer balbezit en de balk is
  42–57% van de tijd leeg; eerst kijken met kinderen.
- Penalty in één druk met een tragere pijl: willekeurig twee keer drukken is al 65% raak.
- Pijltjes aan de schermrand naar speler en bal: de bal is 0,0–0,1% van de tijd buiten beeld.
- CPU-teamgenoten passen vanzelf vaker naar het kind: punt 12 doet dit op het moment dat het
  kind het wil.
- De drie kleine besparingen (palen, `everyone()`, balken): geen meting die zegt dat het hapert.
- Lichtspoor, opbollend net, camerazoom, rimpel in het plafondnet: eerst juichen en confetti.
- Rugnummers als los punt: horen bij stap 6 (namen en nummers).
- Rusthouding en leunen in de bocht: op 100 px hoogte te weinig te zien.
- De vragen over sprint op de tablet, de sterkte per team en de tablettest: geen besluit voor de
  eigenaar; ze staan onder "Kijken met kinderen".
