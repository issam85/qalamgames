# Eindcontrole C3: Sterrensprong, OutMatch, partyspel

Gecontroleerd tegen de worktree `review-l4` (commit `e7a3142`), niets in de repo gewijzigd.
Zelf gedraaid op kopieën in `scratchpad/l4/`: de telling van de checkpoints (`eind/life3.mjs`), de
vijf OutMatch-tests op `om-c3/` (vijf keer groen, de diff met live is precies punt 2, 3, 7 en 11),
en `c2r/sim.mjs`, `sprint.mjs`, `turbo.mjs` van het partyspel. Niets in een browser gespeeld.

Regelnummers in `CLAUDE.md` verschuiven na elke commit (partyspel 9 haalt ± 35 regels weg vóór de
blokken van Sterrensprong en OutMatch): zoek op tekst, niet op regelnummer.

## Sterrensprong: klaar voor uitvoering: ja, met drie kleine verbeteringen

Punt 1 t/m 8 en 10 kloppen met de code. Nagerekend: de stukken van punt 8 zijn
19/16/17/19/12/19/16/16 s, 18/22/18/20/23/17/17/10/23/19 s en 16/16/17/18/14/12/17/17/14/13 s,
5/7/9/9 gouden checkpoints, alle in de oefenlijst; de variant met twaalf hooguit 18,9 s. Opslag:
`last`, `bestX` en `muted` gaan via `patchSave` en oude opslag blijft geldig. Geen muziek, geen
levens, alle werelden open: in orde.

Nog fout:

- **Punt 9, controle "geen knop over een andere":** de regel in de console telt ook knoppen die in
  `.menu-scroll` (`menu.css:30-33`, `overflow-y: auto`) onder de vouw zitten; hun vak valt dan over
  Start en Oefenen en de regel geeft op 1024 × 600 en 640 × 360 ten onrechte `true`.
  Verbetering: per zichtbare knop buiten `.menu-scroll` (`.sound`, `#pause`, `#start`, `#practice`)
  `document.elementFromPoint(midden x, midden y).closest('button') === knop`; alles moet `true` zijn.
- **Punt 9, knop tijdens het spelen:** na een klik houdt `#sound` de focus; spatie is dan een
  sprong (`preventDefault` op `keydown`), maar Firefox klikt de knop alsnog bij `keyup`.
  Verbetering: in de klik-afhandeling `knop.blur()` (zoals OutMatch punt 9).
- **Punt 15:** `round.js` heeft geen `fx`, alleen `view`. Verbetering: `view.flagPassed(run)` in
  `view.js` (roept daar `fx.burst` aan), aangeroepen uit `simulate`.

Op hoofdlijnen:

- Punt 11, 15, 17 en 19 maken nieuwe bestanden die three.js laden: zie "Botsingen", punt A.
- Punt 6 en de controle: voeg toe "ook op `/#sterrensprong` zonder eerst te klikken" (zie B).
- Punt 16: "headless heeft geen WebGL" klopt niet helemaal; `chrome --headless --dump-dom` tekent
  wel WebGL (zo zijn thumbnail en deelbeeld van OutMatch gemaakt). `tools/sterrensprong-plaatjes.mjs`
  kan dus dezelfde weg nemen.
- Vragen aan de eigenaar: elk punt dat ervan afhangt (8, 17, 21-23, het meten bij 12) noemt de vraag.

## OutMatch: klaar voor uitvoering: ja, met één verbetering in punt 1

Punt 2 t/m 9 kloppen met de code. Punt 2, 3 en 7 zijn in de kopie precies zo toegepast als
beschreven en de vijf tests zijn groen. `KEEPER` en `CPU` (`config.js:93-126`) verwijzen naar niets
anders, dus de splitsing van punt 6 geeft geen kringverwijzing. De stip van punt 4 klopt (de
textuur begint op de doellijn, 32 px per meter). Bij geen WebGL (punt 5) worden `showStart` en de
lus overgeslagen; `showNoWebgl()` moet de kaart zelf vullen en niet via `open()` (die zoekt `.big`).

Nog fout:

- **Punt 1, controle:** niet uitvoerbaar. Een gebeurtenis staat maar één beeld in `match.events`;
  met de hand precies in het beeld van het eindsignaal draaien lukt niet, dus de proef bewijst niets.
  Verbetering: in `rules.js` `export function takeEvents(match) { return match.events.splice(0); }`,
  in `game.js` `takeEvents(match).forEach(onEvent)`, en een test in
  `tools/outmatch-test-wedstrijd.mjs`: na een stap met een gebeurtenis geeft de tweede aanroep een
  lege lijst. De proef met draaien blijft als controle bij punt 8 (rechtop = stil).
- **Punt 9, klein:** met de focus op `#mute` (Tab) starten spatie en Enter het spel in plaats van
  het geluid te wisselen, want `input.js:19-21` houdt de toets tegen en `screens.js` kijkt alleen
  naar `#screen button`. Verbetering: de regel uit punt 2 uitbreiden tot
  `e.target.closest?.('#screen button, .corner button')`.

Op hoofdlijnen:

- Punt 24 (focus op het `iframe` in `GameView.jsx`) staat ook als punt 11 onder "Nu doen" in de
  lijst van Tiktak Boom Bom, daar zonder voorwaarde: zie B.
- Punt 13, 17, 21, 22 en 26 maken nieuwe bestanden die three.js laden: zie A.
- De zin bij geen WebGL verschilt per spel ("Probeer een andere browser" zegt een kind niets);
  geen fout, wel mooier gelijk: "Dit spel werkt niet op dit apparaat."
- Vragen aan de eigenaar staan bij elk punt dat ervan afhangt (4, 7, 14, 15, 17).

## Partyspel: "Nu doen" klaar: ja, na verbetering van punt 6. "Daarna": nee, eerst vier verbeteringen

Beperking nageteld: geen enkel punt maakt nieuw beeld, animaties, sprites, modellen of filmpjes van
de huidige figuren, en geen punt zet de bestaande plaatjes om of pakt ze opnieuw in. Punt 21 en 26
gaan over eigen figuren; punt 25 maakt thumbnail en deelbeeld zonder figuren; "Geschrapt" noemt de
verboden varianten. Drie randgevallen, geen fout naar de letter:

- Punt 12 (feestscherm) toont de winnaar met de bestaande strip `cheer`, ongewijzigd, zoals de
  minigames dat nu al doen. Veiliger: tot punt 26 alleen confetti, de eigen ster en de naam; de
  figuur erbij in de commit van punt 26.
- Punt 14 zet `"from": 14` in de zeven bestaande JSON-bestanden (alleen een getal). Kan zonder die
  bestanden aan te raken: `playJump` gebruikt `anims.jump.from ?? JUMP_FROM` met
  `JUMP_FROM = 14` in `sprites.js`; nieuwe figuren zetten `"from": 0`.
- Punt 23.2 gebruikt de portretten die het spel al toont, ongewijzigd.

Punt 1 t/m 5, 7 en 8 kloppen met de code. Nagedraaid: Springtouw heeft na de wijziging bij elke T
een drukvenster vanaf 0,00 s; Sprint 2,5/s = 42% laatste, 3,5/s = 14% eerste en 12% laatste,
5,5/s = 62% eerste, 7/s = 85% eerste; turbo 17% / 54% / 67%.

Nog fout:

- **Punt 6, tweede speler:** `sideOf()` (`sterren-input.js:33-39`) rekent de richting met
  `f % 0.5`. Schuift speler 1 zijn duim over het midden van het veld, dan springt de richting naar
  links: precies de beweging die dit punt wil herstellen. Verbetering: bij een bekende vinger de
  richting rekenen binnen de eigen helft van die speler: `const lo = humans.length < 2 ? 0 :
  (idx === humans[0] ? 0 : 0.5); const span = humans.length < 2 ? 1 : 0.5; dir = f < lo + span / 2
  ? -1 : 1`. Controle erbij: twee spelers, duim van speler 1 van links tot voorbij het midden
  slepen: `input.dir(0)` blijft 1.
- **Punt 18, plek van de dempknop:** rechtsboven liggen in volledig scherm en op mobiel het deurtje
  en volledig scherm van de site (`src/styles/game.css:69-79`), buiten het iframe; de controle in
  het spel ziet dat niet. Sterrensprong en OutMatch wijzen die plek om dezelfde reden af.
  Verbetering: linksboven naast `#back-btn` (`layout.css:130-134`, 48 px), zoals `.corner` in
  OutMatch; is de terugknop verborgen, dan staat de dempknop op zijn eigen vaste plek.
- **Punt 9 hangt aan vraag 1, maar de beperking geldt ook bij "nee".** `CLAUDE.md` "Open punten"
  (rust-animatie, driewieler-sprites, strips opsplitsen) en de regels over hoe de figuren te
  omschrijven en de ID-tabel sturen dan nog steeds aan op nieuw beeld. Verbetering: punt 9 naar
  "Nu doen", los van vraag 1. Houd uit het blok "Higgsfield: wat werkt" de algemene regels
  (videomodel, hooguit vier taken tegelijk) die de website-beelden ook gebruiken.
- **Punt 16 t/m 20, 23 en 24 hangen via punt 11, 12 en 13 aan vraag 1, zonder dat er staat wat er
  bij "nee" gebeurt.** Toetsen en geluid zijn afspraken voor elk spel. Verbetering: punt 13
  (alleen hernoemen in code) is niet afhankelijk van vraag 1; bij "nee" gaan 16-20, 23 en 24 door,
  met in punt 17 de focusstijl uit `overlay.css:44` behouden, in punt 18 de filmpjes mee dempen en
  in punt 20 het deuntje in `showEnd()`.

Op hoofdlijnen:

- Punt 8, controle: de variant met de console (`getContext = () => null` vóór het laden) kan niet,
  herladen wist haar. Houd alleen Chrome met `--disable-3d-apis` (dezelfde vlag als OutMatch 5).
  `#card-btn` moet bij een andere minigame weer `disabled = false` krijgen.
- Punt 18: de terugknop staat in `layout.css`, niet in `base.css`.
- Vragen 2 en 3 staan bij punt 25 en 27.

## Botsingen tussen de lijsten

**A. three.js verhuizen (`public/marioparty/vendor/` → `public/vendor/three/`).**
Staat alleen in het partyspel, punt 10, onder "Daarna (na ja op vraag 1)"; Sterrensprong en OutMatch
noemen het niet. De telling klopt: 7 bestanden in het partyspel, 17 in Sterrensprong, 7 in OutMatch,
`eslint.config.js:8`, en tekst op `CLAUDE.md:120, 395, 675` en `docs/outmatch-prompt.md:73`.
`tools/` laadt nergens three.js, de zoeker en de OutMatch-tests merken er niets van.
Probleem: elk nieuw 3D-bestand dat vóór punt 10 wordt gebouwd krijgt het oude pad, en dan klopt de
telling niet meer. Dat zijn in Sterrensprong `hitmark.js` (11), `flag3d.js` (15),
`backdrop-desert.js` (17), `renderer.js` (19) en in OutMatch `guide3d.js` (13), `figure-parts.js`
(17), `fx3d.js` (22), `pitch-texture.js` (26).
Verbetering: partyspel 10 hangt niet van vraag 1 af (staat er zelf); voer het uit als allereerste
commit van de drie spellen, vóór Sterrensprong 11 en OutMatch 13. Alle "Nu doen"-punten van
Sterrensprong (1-10) en OutMatch (1-9) raken geen import van three.js en kunnen ervoor of erna.
Vertrouw bij de controle op `git grep -n "marioparty/vendor"` (moet leeg zijn), niet op de aantallen.

**B. `src/components/GameView.jsx` (focus op het iframe bij laden).**
Dezelfde regel staat in OutMatch 24 ("alleen als punt 2 het niet oplost") en in Tiktak Boom Bom 11
("Nu doen", zonder voorwaarde). Verbetering: één keer doen, in de commit van Tiktak Boom Bom 11;
OutMatch 24 vervalt en de laatste controle van OutMatch 2 wordt "na Tiktak Boom Bom 11". Daarna bij
Sterrensprong 6, OutMatch 2 en partyspel 17 controleren op de site zonder te klikken: de toets
start één keer, de pagina scrolt niet.

**C. `CLAUDE.md`.**
- "Knoppen bij een spel" (regel 41-44): Sterrensprong 6 zet de toetsafspraak erin, Sterrensprong 7
  haalt `#to-menu` van Sterrensprong weg, OutMatch 10 voegt de ←-knop toe. Zelfde alinea, drie
  commits: de eerste schrijft de afspraak, de andere vullen alleen hun spel aan (Sterrensprong 6
  zegt dat al; OutMatch 2 en partyspel 17 moeten het ook zo doen).
- Partyspel 9 en 10 wijzigen regels in de blokken van Sterrensprong (395) en OutMatch (675);
  Sterrensprong 1, 7, 8 verwijzen naar 405-424 en 467-469. Geen inhoudelijke botsing, wel
  verschuivende nummers.

**D. `tools/`.**
Geen dubbele namen: `tools/sterrensprong-*.mjs`, `tools/outmatch-*.mjs` en de map
`tools/partyspel/`. `.mjs` valt buiten ESLint. `npm install` is nodig vóór elke ESLint-controle
(geen `node_modules/.bin` in de worktree); dat staat alleen in de lijst van Sterrensprong en geldt
voor alle drie.

**E. Dempknop.**
Sterrensprong: onder ⏸ linksboven en in de kaart van het menu. OutMatch: linksboven in `.corner`.
Partyspel: rechtsboven, fout (zie hierboven). Na de verbetering staan ze alle drie linksboven.

**F. Controle zonder WebGL.**
Drie verschillende recepten. Gebruik overal
`chrome --headless --disable-3d-apis --virtual-time-budget=3000 --dump-dom <url> | grep "<zin>"`.

## Volgorde over de drie spellen

1. `npm install`.
2. Partyspel 10 (three.js verhuizen), partyspel 9 (documentatie, los van vraag 1).
3. Tiktak Boom Bom 11 (`GameView.jsx`), daarna de toetspunten: Sterrensprong 6, OutMatch 2.
4. De rest van "Nu doen" per spel in de volgorde van de eigen lijst.
