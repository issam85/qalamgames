# Qalam Games

Website van basisschool Al Qalam (Gouda) met spellen die leerlingen uit groep 6, 7 en 8
met AI maken. React 18 + Vite 5, één pagina zonder router. Elk spel is een losse
HTML-pagina in `public/`, geopend in een iframe (`components/GameView.jsx`).

## Repo en draaien

- Bron van de live site (qalamgames.nl): `issam85/qalamgames`, branch `main`. Push naar
  `main` = live. Cloud-sessies hebben daar geen schrijfrecht (403); de lokale Mac wel.
- Kopie: `MinakamiMario/qalamgames2`, voor cloud-sessies. Houd die gelijk met `issam85`
  en bouw nooit verder op een eigen versie (zie "Herstel 26 oktober" hieronder).
- `npm install`, dan `npm run dev` → Vite (lokaal via `.claude/launch.json` op poort
  3099). Mario Party direct: `/marioparty/index.html` of `/#marioparty`.
- Lint: `npx eslint public/marioparty` moet groen zijn. In `src/` staan alleen
  `react/prop-types`-meldingen (het project gebruikt geen PropTypes) en bestaande
  meldingen in `IslamicRacingGame.jsx`.
- Opbouw `src/` (elk bestand < 150 regels, behalve `IslamicRacingGame.jsx`):
  - `App.jsx` kiest homepage of spel via `hooks/useHashPage.js` (deep link `#sleutel`,
    terug naar home herstelt de scrollpositie).
  - `data/games.js`: per spel titel, `src` (null = React-component), accentkleur,
    optioneel `video`, `blurb`, `controls`, `howto`; `thumbOf()` → `public/thumbs/`.
  - `data/lichtingen.js`: `LICHTINGEN` (top/rest per lichting), `FEATURED`, `LEGENDS`,
    `findEntry()`, `moreGames()`.
  - `components/`: NavBar, Hero, About, Featured, Lichtingen + GameCard, Legends, Footer,
    GameView + GameInfo, LoopVideo (video alleen ≥768 px en zonder "minder beweging").
  - `styles/`: `tokens.css` (kleuren, letters, vormen), `base.css`, `buttons.css` en
    per onderdeel een eigen bestand, geïmporteerd door het component.
- Nieuw spel toevoegen: bestand in `public/`, regel in `data/games.js`, leerling in
  `data/lichtingen.js`, thumbnail `public/thumbs/<sleutel>.webp` (960×540), plus
  `<noscript>`, `sitemap.xml` en het SEO-blok.
- Schoolfoto: `public/school.webp` (alleen het gebouw). Het oude `school.png` was een
  screenshot mét browserbalk en bladwijzers en is verwijderd. Deelbeelden (og:image,
  twitter:image, JSON-LD) staan in `public/og/` als 1200×630 JPG: `home.jpg` en één per
  spel; nieuw spel = ook een `og/<sleutel>.jpg`.
- De Hajj-game draait extern (`https://hajj-simulator-3d.vercel.app`, eigen repo).
- SEO staat al: meta, Open Graph, JSON-LD en `<noscript>` in `index.html`, een
  `<!-- qalam-seo -->`-blok per spelpagina, `public/robots.txt` en `public/sitemap.xml`.
  Nieuw spel = ook in `<noscript>`, `sitemap.xml` en een eigen SEO-blok.
- Meer achtergrond: `PROJECT.md`.
- Knoppen bij een spel: het deurtje (`GameView.jsx`, rechtsboven naast volledig scherm) gaat het
  spel uit. Linksboven is voor de eigen terugknop van het spel: een rond ←-knopje dat één stap
  teruggaat (Mario Party `back.js`, Tiktak Boom Bom `#to-menu`). Sterrensprong heeft daar ⏸ (`#pause`)
  en via de pauze ⌂. Nieuw
  spel = ook zo'n ←-knop op elk scherm waar een stap terug kan.
- Toetsen bij een spel: spatie en Enter doen wat de knop met de focus doet; staat de focus nergens,
  dan starten ze het spel. Vang een toets dus niet af als er een zichtbare knop onder zit:
  `if (e.code === 'Space' && shown(e.target.closest?.('<knoppen>'))) return;` met
  `shown = (el) => Boolean(el) && el.getClientRects().length > 0` (Sterrensprong `input.js`). De
  controle op zichtbaar is nodig: een net verborgen knop houdt soms nog even de focus.
- App-versie (installeren op een tablet, bv. voor Samsung Kids): `public/manifest.webmanifest`,
  iconen in `public/icons/` (blauw met het gouden Q-tegeltje, ruim in het midden zodat Android
  het rond of als druppel kan uitsnijden), `public/sw.js` en `public/offline.html`. De service
  worker bewaart bewust niets van de spellen (alles komt vers van de site); alleen zonder
  internet toont hij `offline.html`. Wordt alleen in de gebouwde site aangemeld (`main.jsx`).
  Installeren: in Chrome op de tablet ⋮ → "App installeren"; daarna in Samsung Kids bij de apps
  toevoegen.

## Herstel 26 oktober 2026

`qalamgames2` was in juni opnieuw opgebouwd uit de gedeployde build ("bron verloren"),
omdat een cloud-sessie niet bij `issam85` kon. Daardoor misten daar SEO, Fight Night en
Hall of Legends, en stond Mario Party alleen in `qalamgames2`. Hersteld door Mario Party
over te zetten op `issam85/main`; de geschiedenis van `qalamgames2` is via een merge
bewaard. De lokale Hajj-kopie (`public/hajj/`) uit `qalamgames2` is bewust niet
meegenomen.

## Werkwijze

- Communicatie in het Nederlands, kort en concreet.
- Eerst kort beschrijven wat je gaat aanpassen en wachten op akkoord; in stappen werken,
  één commit per stap.
- Bestanden kort houden (richtlijn < 150 regels); bij groei eerst logisch opsplitsen.
- Geen spaties aan regeleinden of op lege regels. Geen workarounds zonder te vragen.

## Voortgang 26 oktober 2026: Mario Party (Lichting 4)

Gebouwd in `qalamgames2` (PR #1, merge-commit `ee82060`), daarna overgezet naar
`issam85` (zie Herstel). Staat op de homepage als Lichting 4, "De nieuwste lichting —
oktober 2026". Maker staat nu als "Al Qalam kids"; vervang door de leerling(en) zodra
bekend.

**Spel** (`public/marioparty/`, ES-modules zonder build):
- 1 of 2 spelers kiezen uit Mario, Luigi, Peach, Daisy, Toad, Yoshi en Bowser; de rest
  is CPU, 4 deelnemers. 5 rondes.
- Per ronde een keuzescherm met alle minigames (`minigames.js`): er is er al een
  voorgesteld (willekeurig, zonder herhaling), de spelers kunnen een andere kiezen. De
  grote kaart (`img/cards/<sleutel>.webp`, 960×540) toont uitleg en toetsen. Speler 1
  gebruikt spatie, speler 2 pijltje omhoog; op een tablet tik je op je helft.
  - Sprint (3D): momentum opbouwen, turbo bij volhouden, eerste over de finish.
  - Salto (`jump-input.js`, `fx2d.js`): springen = spatie / pijl omhoog; A/D (speler 1)
    of ←/→ (speler 2) = salto, vanaf de grond meteen een salto-sprong of in de lucht
    (Sterrenjacht: alleen in de lucht, op de grond loop je ermee); op een tablet in de
    lucht nog een tik. Alleen = beide sets. De figuur draait rond met vaagspoor
    (`drawSpinning`), "Salto!" springt op.
  - Mijnkar (2D): vier sporen boven elkaar, karretje rijdt vanzelf, spring (boog
    vooruit, in de lucht ×1,15) over rotsen, kristallen en gaten (botsing = 0,9 s
    stil). Salto = na de landing 1 s turbo ×1,5 met vonken. CPU's missen soms, vaker
    als ze ver voor de spelers liggen, en doen in 35% een salto.
  - Sterrenjacht (2D): 30 s, sterren vallen. Speler 1: A/D lopen, spatie springen, W
    salto, S duwen; speler 2: ←/→, ↑, Enter, ↓ (`STAR_KEYS` in `jump-input.js`). Tablet:
    onderste 55% vasthouden = lopen, bovenste 45% tikken = springen/salto, DUW-knop per
    speler (`touch-buttons.js`). Duw (`sterren-push.js`): bereik 80 px in de
    kijkrichting, geduwde vliegt 150 px opzij, 0,6 s duizelig (niet lopen, springen,
    vangen) en laat 1 ster vallen; 1,2 s wachttijd. Gewone ster 1, grote ster 3 punten,
    tijdens een salto dubbel; gelijke stand = wie het eerst zoveel had. CPU's kiezen
    elk een andere ster, springen soms, duwen soms wie naast ze staat en worden trager
    als ze 4 punten voorliggen.
  - Springtouw (2D): twee Toads draaien, omlooptijd 1,5 s → ×0,95 per ronde tot 0,62 s.
    Druk = sprong van 0,55 s, salto = 0,8 s en een stijlpunt (in de lucht tot 0,07 s
    voor de landing). Iedereen twee levens (hartjes). "SPRING!" + gloed op de vloer als
    aanwijzing, vol tot ronde 3, weg vanaf ronde 8. Laatste wint; wie tegelijk afvalt,
    staat hoger met meer salto's. CPU's missen vaker naarmate het sneller gaat, en veel
    vaker zodra alle spelers eruit liggen.
- Toad deelt uit: winnaar 2 sterren + 10 punten, tweede 1 ster + 5 punten, verliezers
  een trede omlaag op een stenen trap van 10 treden (vooraanzicht, ster bovenaan).
- Einde: overwinningsclip van de winnaar, finale, eindscherm met "Opnieuw spelen".
- Filmpjes: de rondefilmpjes (racestart, Toad, trap) alleen in ronde 1. Tijdens een
  filmpje grote knoppen "Overslaan" en "Alle filmpjes overslaan" (rest van dit spel);
  op het keuzescherm "Filmpjes: Aan/Uit", onthouden in `localStorage`
  (`marioparty-clips`).

**Bestanden:**
- `game.js` spelverloop · `setup.js` keuzescherm · `hud.js` spelerskaarten
- `board.js` trap, ster, sterrenlogica · `board-anim.js` springen/zakken op de trap
- Sprint in 3D (three.js 0.186.1, lokaal in `public/vendor/three/`, uitgesloten van ESLint):
  `minigame-sprint.js` raceverloop en spelklok · `sprint-input.js` toetsen, aanraken
  en CPU-tempo (volgt het tempo van de spelers) · `sprint-momentum.js` power/turbo ·
  `sprint-runners.js` lopers bewegen · `sprint-view.js` scène + 2D-overlay (logisch
  960×540) · `sprint-world.js` gedeelde renderer, lucht, heuvels, opruimen per ronde ·
  `sprint-track.js` baan · `sprint-decor.js` tribune, borden · `sprint-crowd.js`
  Toad-publiek · `sprint-runner3d.js` sprites als billboards (één GPU-textuur per strip)
  · `sprint-camera.js` camerashots · `sprint-particles.js` wolken, confetti in 3D ·
  `sprint-hud.js` + `sprint-hud.css`/`sprint-gauge.css` portret, tijd, power bars ·
  `sprint-fx.js` snelheidslijnen, flits, P1/P2-markering · `sprint-tex.js` ·
  `sprint.css` speelveld
- Minigames 2D: `stage2d.js` (canvas op logisch 960×540, status, labels) ·
  `minigame-mijnkar.js` verloop · `mijnkar-course.js` parcours, karretjes, CPU ·
  `mijnkar-scene.js` grot en sporen · `mijnkar-draw.js` karretjes, vonken, voortgang ·
  `minigame-sterren.js` verloop · `sterren-input.js` links/rechts vasthouden ·
  `sterren-world.js` sterren, lopen, springen, vangen · `sterren-push.js` duwen ·
  `sterren-cpu.js` · `sterren-scene.js` hemel, heuvels · `sterren-draw.js` sterren,
  figuren, scores · `touch-buttons.js` knoppen op het veld voor tablets · `minigame-springtouw.js` verloop ·
  `springtouw-world.js` touw, springen, levens, CPU · `springtouw-scene.js` plein en
  Toads · `springtouw-draw.js` touw, aanwijzing, springers, stand.
  Nieuwe minigame = regel in `minigames.js` (`start(canvas, statusEl, players,
  onFinish)` en `stop()`), kaart in `img/cards/`, en `three: true` als hij het
  3D-canvas gebruikt.
- `toad.js` Toad wijst/klapt, sterren vliegen naar de kaarten
- `sprites.js` sprite sheets afspelen · `effects.js` stof, confetti, sterretjes
- `cutscene.js` video's met "Overslaan" · `transition.js` sterwipe tussen schermen
- `characters.js`, `assets.js` plaatjes en cache
- CSS: `base.css`, `setup.css`, `play.css`, `toad.css`, `overlay.css`, `card.css`; schermindeling
  in `layout.css` (elk scherm één schermhoogte, grote knop altijd in beeld),
  `layout-phone.css` (staand) en `layout-low.css` (liggend)
- Beeld: `img/` (renders, achtergronden), `sprites/` (3,8 MB), `video/` (12 cutscenes, 16 MB)

**Huisstijl van de game** (basis voor de website-upgrade): blauwe lucht als radiaal
verloop (`#8ee0ff` → `#35a7f0` → `#1565c0`), lettertype Fredoka 600/700, goudgele koppen
(`#ffd43b`) met rode schaduw (`#c62828`), witte kaarten met ronde hoeken (18–24 px) en
zachte schaduw, bolle knoppen met een 3D-onderrand (groen `#43a047`, blauw `#1e88e5`,
geselecteerd goud), glanzende 3D-cartoonrenders.

## Higgsfield: wat werkt

Van de huidige figuren wordt niets nieuws gemaakt, omgezet of opnieuw ingepakt (geen beeld,
sprites, modellen of filmpjes). Ze horen bij bestaande spellen; het plan is ze te vervangen door
eigen figuren van de leerlingen (wacht op akkoord van de eigenaar).

- Max ± 4 taken tegelijk. Bij "Preset … was recommended" opnieuw indienen met
  `declined_preset_id`.

## Open punten Mario Party

- Sprint: finishlint die knapt; testen op een echte Chromebook (framerate).
- Nieuwe minigames (volgorde van de gebruiker): Mijnkar, Sterrenjacht en Springtouw
  zijn klaar. De achtergronden van de speelvelden zijn getekend in code.

## Mijn Leven (nieuw spel, november 2026)

Idee van een leerling: een levensspel voor moslimmeisjes. Een huis met kamers:
kledingkast (dress-up), kapper, badkamer (douchen, make-up), keuken, gezin (man en
kinderen), moskee en Mekka, slaapkamer (slapen, liedjes) en een winkel. Werktitel
"Mijn Leven"; naam en maker zijn nog niet bekend. Ontwerp op het Design-canvas:
https://claude.ai/artifact/PEg7qC9eBYx5Fp4X2mryHq (Kledingkast, Kapper, Het huis).

- Staat in `public/mijnleven/` (ES-modules zonder build), direct te openen op
  `/mijnleven/index.html` of `/#mijnleven`. Op de homepage in Lichting 4 met badge
  "Nieuw", maker voorlopig "Al Qalam kids" (vervang zodra de leerling bekend is).
  `thumbs/mijnleven.webp` en `og/mijnleven.jpg` zijn gemaakt uit de eigen tekeningen
  van het spel: drie meisjes (`dollSvg`) in een kamer (`decor.js`) met de titel. Opnieuw maken:
  `sh tools/mijnleven-beeld.sh` (pagina `tools/mijnleven-beeld.html`, headless Chrome).
- Klaar: het huis (overzicht) en alle acht kamers, in deze volgorde: Badkamer,
  Kledingkast, Kapper, Keuken, Gezin, Moskee en Mekka, Slaapkamer, Winkel. Alles wordt
  bewaard in `localStorage` (`mijnleven`); "Klaar!" geeft per kamer de eerste keer per
  dag 2 sterren.
  - Badkamer: onder de douche 8 plekken, elk spons → douche → handdoek (slepen; je
    ziet alleen het hoofd, de rest zit achter het douchescherm). Voor de spiegel (in
    badjas, handdoek om het haar): tanden poetsen (slepen over de mond) en make-up:
    lippenstift, blush en oogschaduw, elk 5 kleuren (kleur kiezen of op het gezicht
    tikken), watje = eraf. Make-up blijft zitten in het huis, de kast, op de foto en
    bij de kapper. "Klaar!" kan pas na douchen en tanden poetsen; elke dag opnieuw.
  - Kledingkast: 6 categorieën × 6 soorten × 8 kleuren, "Verras me!" (met
    daarna "Terug" naar de vorige outfit, tot je zelf iets kiest) en "Foto" (PNG
    720×960; kan het apparaat delen, dan deelt Opslaan, in een WebView-app (`; wv)`)
    staat er "Vraag een grote mens om een schermafbeelding"). Sieraden combineer je:
    `choice.sieraden` is een lijst (`[]` = Geen), hooguit één ketting (`NECKLACES`,
    `toggleJewel`/`wearJewel` in `data.js`); met horloge zitten armbanden alleen
    rechts (`jewels()` in `doll-parts.js`). Oude opslag (één getal) wordt omgezet.
  - Kapper (wensen van de leerling): elke dag 6 knopen, die je eruit borstelt door
    erover te slepen (borstel 2 halen, kam 4; de knoop wordt per haal kleiner). Puntkam
    = scheiding en twee vlechten. Schaar: los haar heeft zes lokken vóór de schouders,
    je sleept de schaar door een lok en die wordt daar afgeknipt (het stukje valt; per
    dag groeit een lok 50 terug, lengte 150–300; staart en vlechten volgen de
    gemiddelde lengte). Föhn = slepen tot het glanst (de glans komt langzaam op, een
    tik telt ook), hoed, hoofddoek (die uit de kledingkast). Kapsels met waar ze voor zijn: los (spelen met je dochters),
    staart (eten maken), vlechten, hoge knot, lage knot (onder een hoed), bruiloft.
    "Klaar!" kan pas als alle knopen eruit zijn.
  - Keuken: recept kiezen (pannenkoeken, couscous, soep). Stap 1: de 4 ingrediënten
    in de volgorde van het briefje in de kom tikken (er staan er 6, twee horen er
    niet in). Stap 2: met de lepel rondjes roeren (slepen, 3 rondjes). Stap 3: het
    vuur: een pijl loopt in 3,2 s over een balk, tik als hij in het groen staat
    (pannenkoeken 3 keer omdraaien, de andere 1 keer van het vuur); een tik telt
    alleen op de pan en pas na 0,7 s (`panTap`), de gouden knop altijd; te vroeg of te
    laat = opnieuw; na 3 keer mis wordt het groen 30% breder (`WIDER`). Zodra het
    gerecht af is staat het als `meal` bij het gezin (ook zonder "Klaar!"). Het blijft
    in de keuken staan tot "Klaar!", maar niet tot de volgende dag (`keepMeal`).
  - Gezin: papa en de dochters Amira en Noor (namen zelf gekozen, de leerling mag ze
    veranderen) met hartjes: papa eten en thee, een dochter eten, spelen en voorlezen.
    Links kies je wat je doet, daarna tik je op iemand: eten (alleen als er een `meal`
    is; als alle drie gegeten hebben is het op), thee (papa), bal (3 keer tikken),
    voorlezen (het boek over een dochter slepen), naar bed (pas met drie volle
    hartjes). "Klaar!" kan pas als alle hartjes vol zijn en beide dochters slapen;
    elke dag opnieuw.
  - Moskee en Mekka, drie onderdelen (links; wat af is krijgt een vinkje):
    Wudu: de 7 stappen in volgorde tikken (handen, mond, neus, gezicht, armen, hoofd,
    voeten); een foute keuze zegt wat eerst komt. Gebed (pas na wudu): de lucht laat
    een moment van de dag zien, kies het goede gebed (Fajr, Dhuhr, Asr, Maghrib,
    Isha; gevraagd in een vaste, door elkaar gezette volgorde; oosten rechts: Fajr
    donker met sterren en een bleke streep licht rechts, geen zon; Maghrib een
    oranjerode gloed links, boven al donker; de knoppen tonen elk hun lucht). Reis naar Mekka, in
    het zwart en goud van het Hajj-spel: tawaf (7 rondes om de Kaaba slepen, alleen
    tegen de klok in telt; van het plein af = de haal begint opnieuw, een sprong telt
    niet), Zamzam drinken (tik), sa'i (7 keer slepen tussen Safa en
    Marwa, begin op Safa, eind op Marwa); daarna een knop naar het Hajj-spel
    (`/#hajj`, `target="_top"`). "Klaar!" kan na wudu en de vijf gebeden; de reis
    geeft 3 extra sterren, één keer per dag (`mekkaDay`).
  - Slaapkamer: pyjama (4 soorten × 8 kleuren; aan = `pyjama.day` is vandaag),
    muziekdoosje (acht toetsen om zelf te spelen en drie eigen liedjes, geluid via
    WebAudio) en de groene knop "Slapen". Slapen kan pas als er vandaag 3 kamers af
    zijn en de pyjama aan is. Daarna is het nacht (2,6 s, alle knoppen uit; nog een
    tik telt niet, `isNight()`) en begint een nieuwe dag: `nights` + 1, make-up eraf,
    terug naar het huis. Geluid pas na een tik (`unlockAudio()` in `tunes.js`).
  - Winkel: 16 dingen voor sterren (`shop.js`, sleutel `<soort>:<nummer>` in
    `game.owned`): per kledingcategorie de zevende soort (4–8 sterren; `FREE_ITEMS`
    in `data.js`), twee extra make-upkleuren per soort (3 sterren; `FREE_COLORS` in
    `makeup.js`) en vier haarspullen (haarband, strik, bloem, diadeem; `HATS` in
    `hair.js`, `hair.hat` is een nummer, 1 = hoed, bij de kapper tik je met de hoed
    door wat je hebt). Links kies je de groep, tik op iets en het meisje past het in
    de etalage; de groene knop is "Kopen" (geen Opnieuw). Gekocht = meteen aan, en
    zichtbaar in kast, badkamer en kapper.
- Bediening voor kinderen die (nog) niet lezen: elke knop heeft een plaatje met het
  woord klein eronder (`button(…, icon)` in `ui.js`; plaatjes uit `thumbs.js`,
  `thumbs-hair.js`, `ingredient-icons.js`, `wudu-icons.js`, `toolIcon`s, `skyTile`,
  `pyjamaThumb`). Na een foute tik licht de goede knop op (`pulse()`, klasse
  `is-next`); bij een geblokkeerde "Klaar!" licht de knop op die eerst moet (derde
  element van de regels in `rooms.js`, knoppen met `data-key` via `keyed()`) en staat
  zijn plaatje in het meldinkje. Wat vandaag af is krijgt in het huis een gouden ster.
  Meldinkje 3,5 s, tik = weg, `role="status"`.
- Terug: rond ←-knopje linksboven (`.back-btn`). Een kamer of de foto openen doet
  `history.pushState`; ← en de terugtoets van Android gaan via `history.back()` en
  `popstate` één stap terug (foto dicht, tijdens de nacht niets, anders het huis).
  Rechts in de balk 66 px vrij voor het deurtje van de website.
- De dag in het spel (`today()` in `ui.js`) = de lokale datum plus het aantal nachten
  (`2026-11-09/3`; zonder nachten alleen de datum, zodat oude spellen blijven
  kloppen). Een nieuwe dag begint dus door te slapen én als het echt morgen is; dan
  zijn de knopen terug, moet je weer douchen, heeft het gezin lege hartjes en zijn
  de sterren per kamer weer te verdienen.
- Bestanden: `app.js` schermen, sterren, foto · `wardrobe.js` kiezen in de kast ·
  `data.js` categorieën, soorten, kleuren · `glans.js` de Glans-stijl (verloop per
  kleur via `paint()`, `defs()` bovenin elke SVG, `shape()`, glans, sterretjes,
  `mirror()`) · `doll.js` (gezicht met grote glanzende ogen en make-up, mouwen,
  handen; hoofd rond (150, 118), schouders op 196, handen op (90, 330) en (210, 330))
  + `doll-parts.js` de kleren als SVG (vak 300×520, één functie per soort, krijgt de
  verf `p`; de tas hangt aan de rechterhand; bij de baljurk `GOWN` geen tas en
  schoenen, wel pofmouwen) · `photo.js`
  · `storage.js` (kijkt de outfit per categorie na) · `ui.js` · `pointer.js` slepen
  met muis of vinger op een tekening (rekent om naar de viewBox, met pointer capture
  omdat de SVG bij elke beweging opnieuw wordt gemaakt; alleen de eerste vinger telt;
  `p.touch` = vinger, dan staat het plaatje 40 hoger en werkt het gereedschap bij het
  slepen op die plek: `toolPoint(p)` in `ui.js`; `onFrame(draw)` tekent hooguit
  één keer per beeldje; gebruik dit voor elke kamer waar je sleept) ·
  `thumbs.js` + `thumbs-hair.js` plaatjes van kleding, kapsels en haarspullen ·
  decor: `decor.js` kamerdecor · `house-icons.js` icoontjes in het huis ·
  kapper: `salon.js` scherm en slepen · `salon-panel.js` knoppen en meter ·
  `salon-actions.js` wat het gereedschap doet (losse functies, zo te testen) ·
  `salon-cut.js` knippen en het vallen van de stukjes ·
  `salon-tools.js` gereedschap en het plaatje bij de muis · `hair.js` knopen, nieuwe
  dag, hoofd en schouders · `hair-styles.js` kapsels (elk twee lagen: achter en vóór
  het lijf), lokken en vallende stukjes ·
  badkamer: `bathroom.js` scherm · `bath.js` plekken en wassen (losse functies) ·
  `bath-scene.js` douche en spiegel · `bath-tools.js` spullen · `makeup.js` kleuren ·
  keuken: `kitchen.js` scherm · `kitchen-panel.js` paneel · `ingredient-icons.js` ·
  `cook.js` stappen, roeren, op tijd zijn (losse
  functies) · `cook-scene.js` aanrecht, recept, kom · `cook-stove.js` fornuis, balk,
  gerechten · `recipes.js` ingrediënten en recepten ·
  gezin: `family-room.js` scherm en wat je vasthoudt · `family.js` hartjes en wat
  elke actie doet (losse functies) · `family-scene.js` woonkamer en de figuren ·
  moskee: `mosque-room.js` scherm · `mosque-panel.js` paneel · `wudu-icons.js` ·
  `mosque.js` wudu, gebeden, tawaf en sa'i (losse
  functies) · `mosque-text.js` uitleg · `mosque-scene.js` wasplaats en de lucht per
  gebed · `mecca-scene.js` tawaf, Zamzam en sa'i ·
  slaapkamer: `bedroom.js` scherm en slapen · `bedroom-scene.js` kamer, pyjama's en
  muziekdoosje · `tunes.js` toetsen en liedjes ·
  winkel: `shop-room.js` scherm · `shop.js` aanbod en kopen (losse functies) ·
  `shop-scene.js` etalage met het meisje die past.
  `rooms.js` sluit de kamers aan op het spel (wat een kamer mag lezen en bewaren, en
  de regel voor "Klaar!" per kamer); `app.js` houdt het spel, de sterren en de foto.
  `screen.js` bouwt het scherm van een kamer met de vaste indeling (balk, knoppen
  links, tekening, paneel met meter, uitleg, Opnieuw en Klaar!); Opnieuw vraagt in
  elke kamer een tweede tik binnen 3 s ("? Zeker?", goud); onderdelen heten
  `<kamer>-nav`, `-stage`, `-title`, `-label`, `-meter`, `-hint`, `-reset`, `-done`.
  Alleen het huis en de kast staan nog in `index.html`.
  CSS: `base.css`, `huis.css`, `kast.css`, `kleuren.css` (kleurknopjes van 44 px, met
  een vinkje op de gekozen kleur), `kast-phone.css` (staand),
  `knoppen.css` (plaatjesknoppen, ←, oplichten, grijs), `liggend.css` (lage tablet of
  telefoon liggend: knoppen minstens 44 px, kolommen schuiven), `kapper.css`,
  `bad.css`, `keuken.css`, `winkel.css`, `overlay.css`, `beweging.css` (als laatste:
  knoppen en meter staan stil als het apparaat om minder beweging vraagt). Elk scherm is één
  schermhoogte; knoppen altijd in beeld.
- Testen zonder scherm: `node tools/mijnleven-test.mjs` (keuken, badkamer, winkel, gezin,
  dag) moet `ok` geven; een nieuwe regel in de losse functies krijgt daar ook een controle.
- Nieuwe kamer = `roomScreen({...})` bovenaan de module van de kamer, `init…`,
  `show…` en de regel voor "Klaar!" in `rooms.js`, knop `data-room` in het huis, en
  een `<kamer>Day` in `storage.js` voor de sterren. Nieuwe bestanden in `public/` ziet Vite pas
  na een herstart van de dev-server.
- Nieuwe soort kleding = naam in `data.js` en tekening op dezelfde plek in
  `doll-parts.js`, met `shape(d, p)` uit `glans.js`.
- Stijl (10 nov 2026): de gebruiker koos "C · Glans" (verloop, dunne lijn in een
  donkere tint, glans, sterretjes, zoals de Mario Party-renders) boven "Zacht" en
  "Strip". Het meisje, de kapsels, de badkamer en de slaapkamer zijn overgetekend; de
  haarlengtes staan nog in het oude vak (`HAIR_DY` in `hair-styles.js`). Papa (gewaad,
  kufi, baard) en de dochters (knotjes) staan ook in deze stijl (`family-scene.js`,
  gezicht via `look()`). De kamers zijn ook overgetekend met `decor.js` (muur,
  planken, tegels, kleed, raam met gordijnen, plant, lamp, lijstje, gloed; elk hulpje
  brengt zijn eigen `<defs>` mee met `g-`-id's), het huis heeft icoontjes per kamer
  (`house-icons.js`, `decorateHouse()` in `app.js`) en de kapper een spiegel met
  lampjes achter het meisje (`SALON` in `hair.js`, vijfde argument van `bustSvg`).
- Echte liedjes (de leerling noemde bestaande nummers) mogen er niet in: wel eigen
  liedjes maken met AI. Plaatjes zijn getekend in code; met Higgsfield-credits worden
  het 3D-renders zoals bij Mario Party.
- Alle kamers uit het idee van de leerling zijn gebouwd. Het kapsel is alleen bij
  de kapper, onder de douche en in pyjama te zien; in het huis draagt het meisje haar
  hoofddoek. Open: echte naam en maker van het spel, de namen van de dochters, test
  op een echte tablet of telefoon, en een leerkracht die wudu, de gebedstijden en de
  reis naar Mekka nakijkt.

## Tiktak Boom Bom (nieuw spel, november 2026)

Idee en schets van een leerling: kinderen staan in een kring, de bom knippert rood en gaat
met pijltje naar rechts door tot hij ontploft. "Tik Tak Boem" is de naam van een bestaand
bordspel, daarom heet dit spel Tiktak Boom Bom. Maker voorlopig "Al Qalam kids". Staat in
`public/tiktakboombom/` (ES-modules zonder build), op de homepage in Lichting 4.

- 1 t/m 5 spelers plus computerkinderen, samen 6. Toetsen (`input.js`), ver uit elkaar en
  in de volgorde van de kring: 1 = →; 2 = A, →; 3 = A, spatie, →; 4 = A, G, L, →; 5 = A, G,
  spatie, L, → (`e.code`). Tablet: tik bij je eigen poppetje (`humanAt()` in `seats.js`:
  elk kind heeft een vast vak; het midden, een computerkind en iemand die eruit ligt tellen
  niet, dan zie je een grijze kring; met 1 speler telt elke tik). Het rondje toont een
  handje of de toets, naar wat je het laatst gebruikte (`isTouch()`). Elke speler heeft een kleur
  (`PLAYER_COLORS` in `data.js`): ring onder het poppetje, naam, toetsen en stipjes op het
  startscherm, de kring waar je tikt (grijs als het niet jouw beurt is) en de stand op het
  eindscherm. ← of Escape = pauze (Verder / Spelers kiezen); de geluidsknop staat alleen in
  menu, pauze en eindscherm. Toetsen op de schermen (`screen-keys.js`): spatie of Enter =
  de grote knop (op het eindscherm pas na 1 s), 1–5 = aantal spelers. De bom gaat
  met de klok mee; wie onderaan staat, ziet hem dus naar links gaan (pijlen op de grond). Met 2 of meer spelers houdt iedereen zijn plek: wie
  eruit ligt laat een gat; alleen spelen: de kring sluit zich (op een staand scherm sta je
  dan onderaan).
- Lont 12–30 s, knippert steeds sneller. Druk je terwijl de bom nog naar je toe vliegt, dan
  valt hij (0,8 s kwijt); in de laatste 0,16 s van de vlucht telt een druk al als goed. Ontploft hij in de lucht, dan ligt de ontvanger eruit. Het spel
  stopt zodra er één over is of geen enkele speler meer meedoet.
- `game.js` regels (zonder tekenen, zo te testen) · `game-util.js` hulpjes · `ending.js` knal en
  einde · `game-setup.js` · `result.js` · `cpu.js` · `events.js` geluid en effect per gebeurtenis ·
  `scene.js` + `scene-bg.js` + `scene-hud.js` · `seats.js` plekken in de kring, vakken om te
  tikken en het rondje met de toets · `kid.js` · `bomb.js` · `fx.js` · `sound.js` ·
  `input.js` · `presses.js` (toets of tik → speler, kring) · `menu.js` (startscherm,
  eindscherm, geluidsknop) · `app.js` · `controls.css`. Thumbnail en deelbeeld zijn gemaakt uit de eigen tekeningen.
- Controle zonder beeld: `node tools/tiktakboombom-test.mjs` (regels, tikken, geluid) en
  `node tools/tiktakboombom-sim.mjs` (4000 potjes: duur, wachttijd, winkans).

## Sterrensprong (nieuw spel, november 2026)

De gebruiker vroeg om Geometry Dash in 3D. Dat wordt niet nagebouwd (naam, figuur, levels en
uiterlijk horen bij dat spel): dit is een eigen spel in hetzelfde genre, met een lantaarn in
een nachtstad. Geen muziek (keuze van de gebruiker). Maker voorlopig "Al Qalam kids". Staat in
`public/sterrensprong/` (ES-modules zonder build, three.js uit `public/vendor/three/`), op de
homepage in Lichting 4.

- Eén knop (spatie, pijl omhoog, W, klik, tik); vasthouden blijft springen. Vier werelden, elk
  één level aan één stuk tot 100%: Lantaarnstad, Sterrenbazaar, Hemelpaleis, Woestijnoase
  (92, 133, 187 en 154 s). Elk stuk heeft een eigen kleur, naam en snelheid (9 → 13).
  Wereld 1 heeft geen drie punten op een rij meer (alleen `row(1)`/`row(2)`); wereld 3 heeft
  minstens 4 blokken rust tussen stukjes ('De top' 5). Alle werelden zijn open; 100% met
  Start (niet Oefenen) geeft een ster en het aantal pogingen. In `localStorage` (`sterrensprong`): kleuren, open werelden, beste
  percentage (ook als je via ⌂ of het deurtje stopt, niet bij Oefenen), `last` (de laatst gekozen
  wereld; daar opent het menu) en `seen` (welke handjes al getoond zijn); altijd via `patchSave`
  (voegt samen).
- Invoer (`input.js`): elke vinger telt apart (pointerId). Na een botsing, tijdens het klaarstaan
  en na de pauze roept het spel `requireRelease()` aan: een vinger of toets die nog neer is,
  springt pas weer na loslaten, en tikken tijdens het klaarstaan tellen niet. In het menu start
  alleen de Start-knop of het toetsenbord het spel, niet een tik naast het menu. Start heeft
  daar de focus. Spatie op Start, Oefenen, ▶ of ⌂ is die knop; na een klik op een wereld of kleur
  start spatie het spel. Enter start ook, kiest op een wereld of kleur die knop, en is geen sprong.
- Start: geen levens (keuze gebruiker, 16 nov) maar checkpoints (gouden ruitjes op de balk, uit
  `level.lifeCheckpoints`) op de veilige plek het dichtst bij `lifeAt` van de wereld: wereld 1
  vijf, wereld 2 zeven, wereld 3 en 4 negen, zodat een stuk ertussen hooguit 24 s duurt. Een checkpoint ligt
  `max(3, snelheid × 0,8)` blokken vóór het stukje (hooguit rust − 0,6). Botsen = terug naar het
  laatste checkpoint, onbeperkt; `tries.js` telt de pogingen. Na elke botsing "Poging N", op het
  eindscherm "in N pogingen"; het kleinste aantal per wereld staat in `attempts` (`progress.js`)
  en als "N×" op het kaartje in het menu.
- In een tunnel of onder een blok stoot je lopend je hoofd (`physics.js` + `settleWalking` in
  `motion.js`) in plaats van af te gaan; tegen de zijkant ben je nog steeds af.
- Beeld zonder lezen: meldingen (`toast.js`) zijn een groot plaatje met een woord eronder, in een
  rij (minstens 0,8 s elk; poorten en checkpoints eerst). Plaatjes in `icons.js` (ruitjes, ster met getal, slot, ▶, ⌂, ⏸, ∞, voortgangsring), handjes in
  `hint.js` (tik, vasthouden, tik naar beneden, niet tikken). `tutorial.js`: de eerste keer een
  handje vóór de eerste punt, ring, tunnel en de eerste vlieg- en ondersteboven-poort; bewaard
  in `seen` zodra je er voorbij bent.
- Geluid (`sound.js`): korte eigen tonen via WebAudio, geen muziek en geen trillen: sprong, landen,
  botsing, checkpoint, ring, veer, poorten, lampen, 3-2-1 en finish. In de pauze staat het stil. Luidsprekerknop (`sound-button.js`, `sound.css`) onder ⏸ en
  in de hoek van het menu (op een laag scherm ernaast); de stand staat als `muted` in de opslag.
- Pauze (`pause.js`): ⏸ linksboven, Escape of het tabblad weg; ▶ verder (eerst 3-2-1)
  of ⌂ menu. Eindscherm: na 1,5 s twee grote knoppen, ▶ volgende
  wereld (na Oefenen: Start) en ⌂ menu. ▶ gaat naar de eerstvolgende wereld die nog geen 100% heeft
  (`nextOpen` in `progress.js`, rondlopend); "Alles gehaald!" met alleen ⌂ komt pas als alle vier op
  100% staan. Regels van `progress.js`: `node tools/sterrensprong-test.mjs`. Menu: slotje, voortgangsring of ster per wereld; Start = ▶ + goud ruitje,
  Oefenen = ∞ + groen ruitje.
- Alle werelden zijn altijd open (`open` in `levels.js`, keuze gebruiker 23 nov; het menu kijkt
  naar `unlocked` óf `open`). Na de pauze telt het spel 3-2-1 af (`countdown.js`, 0,8 s per cijfer).
- Wereld 4 "Woestijnoase" (23 nov), 154 s in vijf stukken: De oase, De karavaan, Over de
  duinen vliegen, Ondersteboven in de oase, De sterrenbron. Stijl `oase` (`styles.js`):
  zandsteen (`sandstoneTexture`), duinen, palmen, kamelen en water (`scenery-desert.js`).
  Handjes de eerste keer (`tutorial.js`): gekleurde muur, zwevende lamp, lamp bij het vliegen.
  Kleurlampen (`lamps.js` regels, `lamps3d.js`
  beeld, `patterns-lamps.js` stukjes). Blokken met `tone` 'gold'/'blue' zijn alleen vast als die
  kleur aan staat (`run.tone`), anders doorschijnend. Een lamp (`type: 'lamp'`) zet zijn kleur aan:
  een lichtzuil (`beam`) raak je altijd, een zwevende lamp alleen als je erdoor springt of vliegt.
  Wordt een blok vast terwijl je erin zit, dan laat het je door (`run.through`). Elk lampstukje
  begint met een lichtzuil; `toneAt()` geeft na een checkpoint de kleur van de laatste zuil. De
  lantaarn gloeit in de kleur die aan staat. Stukjes: `lampWalls`, `lampBridges`, `lampOrbs`,
  `lampStairs` (trap de lucht in, wens van de gebruiker: elke trede één hoger, elke sprong
  gecontroleerd), `lampFlight` (vlieg door de lamp in de andere kleur dan de muur; `traps`).
- Vliegen (`patterns-fly.js`, `carpet.js`, `portals3d.js`): door een roze poort op het vliegende
  tapijt, vasthouden = omhoog, loslaten = zakken; een mint poort = weer lopen. Tussen een plafond
  (onderkant op 7) en doornen door openingen van 4 (makkelijk) of 3 blokken hoog
  (`gap` + 1), tussen pilaren van 0,6 breed. Blokken mogen een gebroken maat hebben. Langs de
  onderkant van een blok schuif je, tegen de zijkant ben je af. Elke wereld heeft een vliegstuk.
  Na de poort eerst `snelheid × 1,4 + 4` blokken vrij vliegen (geen doornen) om gevoel te krijgen,
  daarna poortjes om de `snelheid × 0,6 + 4` blokken.
  De ring: een druk in de lucht telt 0,2 s vooruit (`ringBuffer`), een sprong vanaf de grond niet.
- Ondersteboven (`patterns-flip.js`, bewegen in `motion.js`): door een gele poort draait de
  zwaartekracht om, je valt naar het plafond (onderkant op 6) en loopt daar ondersteboven;
  springen gaat naar beneden. Punten hangen aan het plafond, vanaf niveau 2 ook blokken waar je
  onderlangs moet. Op de bovenkant van een blok komen is ondersteboven botsen; boven 12 = af.
  Een mint poort zet alles weer gewoon. Elke wereld heeft een ondersteboven-stuk.
- Gevaren (`hazards.js` regels, `hazards3d.js` beeld, `patterns-hazards.js` stukken): punten
  omhoog, omlaag (plafond) of naar links (zijkant van een toren), doornen, zilveren sterzagen
  (rond, raken iets binnen de rand) en knotsen aan een ketting. De knots zwaait mee met hoe ver
  je bent (`maceBall(ob, x)`), niet met de klok, zodat hij na een checkpoint altijd hetzelfde
  hangt. Om en om hangt hij onderaan als je aankomt (springen) of zwaait hij opzij (doorlopen).
  Vliegstukken kunnen `spiky` (punten rond de openingen) en `saws` (zagen in het plafond).
- Uiterlijk per wereld (`styles.js`): Lantaarnstad steen met een gouden ster, Sterrenbazaar
  mozaïek met marktkraampjes en lichtsnoeren, Hemelpaleis marmer met goud, gouden koepels en
  wolken. Blokvlakken in `textures-blocks.js`, kraampjes en wolken in `scenery-extra.js`.
- Oefenen: onbeperkt, checkpoints (groene ruitjes) voor de meeste stukjes, na een botsing 0,7 s klaarstaan.
  Op hoge snelheid geen checkpoint vlak voor torens en trappen (`noCheckpoint`): zonder aanloop
  klopt de sprong daar niet.
- Nieuw parcours: stukjes in `patterns.js` rekenen met de snelheid, de volgorde staat in
  `levels.js`. Controleer na een wijziging aan parcours of regels met
  `node tools/sterrensprong-zoeker.mjs` (± 2 minuten) of elke wereld én elk checkpoint te halen
  is. Goed = per wereld `vanaf 0: haalbaar` en `niet haalbaar: geen`, exitcode 0. Eén wereld:
  de naam erachter.
- `boot.js` start het spel, of toont zonder WebGL 2 de kaart `#nogl` (lantaarn uit, één zin) ·
  `game.js` spelverloop en toestand · `round.js` één poging (botsen, checkpoints, finish) ·
  `pause.js` · `physics.js` spelregels (zonder beeld) · `config.js` · `levels.js` +
  `patterns.js` · `view.js` alles in 3D samen · `world.js` renderer, camera, vloer, muur,
  kleurzones · `scenery.js` stad en maan · `obstacles3d.js` + `neon.js` · `boosts3d.js` ringen
  en veren · `player3d.js` lantaarn · `shatter.js` · `fx.js` + `events.js` · `pattern.js`
  texturen · `menu.js` + `menu.css` · `skins.js` kleuren · `progress.js` + `storage.js` ·
  `hud.js` (balk, pogingen, eindscherm) · `toast.js` · `icons.js` · `hint.js` · `tutorial.js` ·
  `input.js` · `quality.js` (trage computer: na 2 s meten, > 20 ms per beeld → 1 pixel per
  pixel; gladde randen alleen bij devicePixelRatio 1) · CSS `style.css`, `menu.css`,
  `overlay.css` (eindscherm, pauze, handjes, minder beweging). Thumbnail en deelbeeld zijn
  gerenderd uit de eigen 3D-wereld.

## Volgende opdracht: website-upgrade

Opdracht van de gebruiker: "de website moet geüpgraded worden. Gebruik Higgsfield waar
mogelijk. Structuur, professionalisering en duidelijkheid van het huidige actuele project
van Mario moeten herkenbaar zijn."

Oude site: donker bruin/goud thema, serif-lettertype Amiri, hero met de schoolfoto,
blok "Wat is Qalam Games?" (groep 6, 7 en 8 maken met AI hun eigen spellen; "Geen
ervaring nodig — alleen creativiteit en nieuwsgierigheid!"), tabs Lichting 4 → 1, per
lichting top 3 en eervolle vermeldingen, uitgelichte spellen (Fight Night, Hajj) en
Hall of Legends (winnaars per lichting).

Richting: de heldere structuur en huisstijl van Mario Party (zie Huisstijl hierboven)
doorvoeren op de hele site, met het goud van Al Qalam als accent. Duidelijke secties,
één kaartensysteem voor alle spellen, consistente knoppen, goed op telefoon.

Stappen (elk eerst voorleggen):
1. Klaar (27 okt): ontwerp op het Design-canvas
   https://claude.ai/artifact/7wcxC1rz83yokZzQ4f9efs: homepage desktop, spelpagina
   Mario Party, homepage mobiel. Witte navigatiebalk, hero als illustratie over de volle
   breedte met donkerblauw verloop links achter de tekst, schoolfoto bij "Wat is Qalam
   Games?", Mario Party als brede kaart, één kaartensysteem (thumbnail 16:9, badge
   Nieuw/#rang, cijfer, Speel + Versie 2), Hall of Legends met 3 winnaars (Lichting 3 =
   Hajj, namens de hele groep). Letters: Fredoka (koppen) + Nunito (tekst). Knoppen groen
   `#2e7d32`/`#1b5e20`, blauw `#1565c0`/`#0d47a1`, goud `#ffd43b`/`#c9a400`.
2. Klaar (27 okt): beelden in `public/thumbs/` (17 spellen, WebP 960×540),
   `public/hero/` (A/B/C, desktop 21:9 en `-mobile` uitsnede) en `public/video/`
   (hero-a/b/c, fightnight, hajj; zonder geluid, `marioparty.mp4` is een montage van de
   game-cutscenes). Nog niet gecommit. Gekozen hero is nog open (canvas: Tweaks → Hero;
   A = kinderen aan laptops is de standaard).
3. Klaar (27 okt), op branch `website-upgrade`: App.jsx opgesplitst en de nieuwe stijl
   gebouwd (hero A gekozen). Nog niet gemerged/gepusht; wacht op akkoord gebruiker.
4. `og:image` per spel naar de thumbnail. Video's alleen op desktop afspelen
   (`muted`, `playsinline`, `loop`), op mobiel het stilstaande beeld.

Higgsfield-ID's website-beelden (`nano_banana_pro`, 2k; video `kling4_0` 1080p met
dezelfde start- en eindframe voor een naadloze loop). Thumbnails zijn gemaakt met een
screenshot van het startscherm van elk spel als `image_references`; Sonic werd met
screenshot geweigerd en is zonder referentie (zonder figuur) gemaakt.

| Wat | ID |
|---|---|
| Hero A (zonder logo's) / B / C | `b43eef1c-1f9c-4609-b448-6df4e83c982a` / `d1cc0456-2f4d-4081-b21b-80a84b614fd4` / `9d093655-5e82-4b45-b556-4111cd46d4ef` |
| Fight Night / Hajj / Fifa Ultimate | `07e49b0c-2564-4b20-9873-7a54842d39a2` / `15f542e8-d6c3-49b5-955b-da041293199c` / `03a96326-4c6c-44dc-b252-4b962ff64955` |
| Sonic / Stunt Racer / Granny | `38e00cad-d513-405e-8fd1-d5c0b711fb14` / `efcc4cd3-2b72-4b0c-944a-00b4b5a4e88c` / `46c0a2d7-c9b4-4da2-939b-feec57d3b125` |
| Turbo Race / Basketball Islam / Voetbal Legends | `322368b8-c469-47a1-9ab7-48cd24135709` / `0a2f35e7-26a0-40ec-ad10-82e943d4817c` / `a6515259-efab-4a99-b819-261f35b3ce4d` |
| MijnCraft / Banana Storm / Vice City | `e156562c-e71e-4cc9-9d41-2fefaea0002b` / `3fc67245-4272-4f04-8999-d9e1c96b1c8d` / `16857310-51c8-4e7d-9699-c9a148672557` |
| Penalty / Auto Spel / Turbo Racer 3D | `2e0fa1e6-e961-4a25-b17e-2f95c47f658a` / `3dcfa57b-5b10-4bbd-92fd-5af7de90320a` / `9b194f15-c439-4592-887c-51b557b1a694` |
| سباق السلام (Race of Peace) | `9b9be001-db78-4c1e-a355-7f9bb22b9d61` |
| Video hero A / B / C | `fe2d198b-7ee7-49bd-b0a4-bf67523ccd81` / `a4170df9-d86e-42d7-aa4e-02b419d974b8` / `821a1284-d2ab-42bd-8fd5-bafa13fc6bbf` |
| Video Fight Night / Hajj | `9c9c2e01-4955-499d-85c4-2d98d05ed975` / `edab91e8-1953-4ded-92a3-2bd82fd2c764` |

## Zoek Schelp Kristal (nieuw spel, november 2026)

Idee van een leerling: een prinses loopt 's avonds (zomer, donker) over het strand en zoekt
kristallen en schelpen; op het strand kan ze douchen en zich aankleden. Wensen: prinsessen
zoals in tekenfilms, zonder hoofddoek en zonder tas, verschillende jurken in alle kleuren,
een kroon, een ketting die bij de jurk past, hakken en andere schoenen. Echte
tekenfilmprinsessen mogen er niet in: het zijn eigen prinsessen (Lina, Sara, Yasmina, Roos).
Maker "Al Qalam kids". Staat in `public/schelpkristal/` (ES-modules zonder build), branch
`schelpkristal`.

- Stappen: 1 prinsessen + kleedhokje (klaar), 2 strand met zoeken in het donker (klaar), 3 douche (klaar),
  4a met schelpen en kristallen kronen, jurken, kettingen en schoenen vrijspelen (klaar), 4b
  homepage (Lichting 4), thumbnail, `og/`, `<noscript>`, sitemap en SEO-blok (klaar).
  `thumbs/schelpkristal.webp` en `og/schelpkristal.jpg` zijn gemaakt uit de eigen
  tekeningen (drie prinsessen op het strand, headless Chrome); het hulpscript staat niet in
  de repo. Open: echte naam en maker, namen van de prinsessen, test op een echte tablet.
- `princess.js` bouwt de prinses (vak 300 × 520, zoals het meisje van Mijn Leven) ·
  `hair.js` lang haar in drie lagen (golf, krul, vlecht, steil) · `dresses.js` jurken
  (lijfje, mouwen, rok, soms sleep) · `jewels.js` kronen, kettingen, schoenen · `glans.js`
  de Glans-stijl; `svg()` geeft elke tekening eigen id's (een verloop in een verborgen
  scherm werkt anders niet) · `data.js` prinsessen, soorten, 18 kleuren, ketting `MATCH` =
  kleur van de jurk · `storage.js` (`localStorage` `schelpkristal`) · `dressing.js`
  kleedhokje · `app.js` beginscherm en schermen.
- Strand (canvas, logisch 960 × 540, strand 2600 breed): pijltjes/WASD of de vinger
  vasthouden waar ze heen moet. Per tocht 10 schelpen en 5 kristallen, half in het zand;
  in het donker zie je alleen wat in het licht van de lantaarn of de lampjes ligt, de rest
  glinstert af en toe. Oprapen = dichtbij lopen; telt op bij `game.shells`/`crystals`.
  `beach-world.js` regels (zonder tekenen, zo te testen) · `beach-scene.js` lucht, zee,
  palmen, strandhuisje (twee lagen: achter en vóór de golven) · `beach-draw.js` donker,
  glinsteren, prinses met lantaarn · `beach-items.js` schelpen en kristallen ·
  `beach-input.js` (alleen de eerste vinger telt; proef: `tools/schelpkristal-test-invoer.mjs`) ·
  `beach.js` scherm en spellus. De prinses is een plaatje van haar SVG.
- Bloot: de gebruiker wil het spel blootvrij, geen bikini of badpak. Onder de douche en in
  de zee draagt de prinses een burkini (`swim.js`: lange mouwen, tuniek, lange broek).
- Stranddouche: de prinses in burkini achter een houten schotje, 8 plekken met zand; elk
  spons → douche → handdoek (slepen, zoals de badkamer van Mijn Leven). Na elke stap
  pakt ze vanzelf het volgende. Elke keer opnieuw zand, niets bewaard. Bij een vinger staat
  het ding 40 hoger dan de vinger en wast het ook daar (`lift()`); bij de muis op de muis.
  Proef: `tools/schelpkristal-test-douche.mjs`. `shower.js` regels
  · `shower-scene.js` tekening en gereedschap · `shower-room.js` scherm · `pointer.js`
  (uit Mijn Leven) · `bathingPrincess()` in `princess.js`.
- Vrijspelen: per soort `prices` in `data.js` (null = meteen van jou, anders [schelpen,
  kristallen, parels]); tik op iets met een slotje, pas het en koop het (zie Verbeterronde).
  Vrijgespeeld staat in `game.owned` (`'jurk:4'`); `hasItem()`. Draagt een oude bewaarde
  outfit iets op slot, dan zet `loadGame()` dat terug naar het begin.
- Zwemmen (wens van de leerling: eerst omkleden, dan de zee in): knop Zwemmen opent het
  kleedhokje bij Zwemkleding (4 burkini's: effen, bloemen, golven, sterren, alle kleuren,
  capuchon aan/uit = `outfit.hood`); "Naar de zee!" gaat naar de zee. Daar zwem je met
  pijltjes of vinger (canvas 960 × 540, zee 2400 breed) en pak je bij 8 oesters de parel
  als de oester open is (3 s open, 2 s dicht). Parels = `game.pearls`, voor de Parelkroon
  en het Parelsnoer (prijs `[0, 0, parels]`). `sea-world.js` regels · `sea-scene.js` lucht,
  water, golven, vissen · `sea-oysters.js` · `sea.js` · `sound.js` geluid.
  Een oud bewaard spel zonder zwemkleding krijgt die uit de standaard (`fillOutfit`).
- Vrienden op het strand (wens van de leerling): prins Adam, prins Yusuf (`prince.js`:
  kort haar, tuniek, lange broek, laarzen, cape, kroontje; zelfde gezicht zonder wimpers)
  en de eerste prinses die je zelf niet bent, in een paarse glitterjurk. Elk met een
  lantaarn. Ze zoeken samen (wat zij vinden telt mee), lopen langzamer (95) en
  wijzen aan wat ze zien: ze blijven erbij staan met een wippend wolkje, en raapt de prinses het
  niet binnen 8 s op, dan doen ze het zelf en rusten ze 4 s. Wie niets doet, is na ± 80 s klaar.
  Proef: `tools/schelpkristal-test-vrienden.mjs`. `beach-friends.js` regels · tekenen in `beach.js` en `drawSay()` in `beach-draw.js`.
- Voor kinderen die (nog) niet lezen (stap 1 van 4, nov 2026): overal een plaatje met het woord
  klein eronder. Beginscherm, Klaar, Verras me en Terug krijgen een icoon (`pictures.js`,
  `decorate()`); de soorten een icoon (`CAT_ICONS`); elk ding een kleine tekening uit de prinses
  zelf in haar kleuren (`itemPicture()`, uitsnede per soort in `CROPS`). Tik op de prinses en de
  soort van die plek gaat open (`doll-touch.js`, `zoneAt()`: hoofd en kroon = kronen, hals =
  kettingen, voeten = schoenen, de rest = jurk); een wijzend handje laat dat zien tot de eerste
  tik. CSS: `pictures.css`, `kleed-fit.css` (raster binnen de schermhoogte, Klaar! altijd in
  beeld).
- Haar per prinses (stap 2): soort "Haar", zes kapsels (`HAIR_STYLES`: golf, krul, vlecht, steil,
  staart, knot; staart en knot in `hair.js`) en negen kleuren (`HAIR_COLORS`). Bewaard in
  `game.looks[nummer]`; `setLooks()` in `princess.js` laat elke tekening dat haar gebruiken.
- Verbeterronde (nov 2026, branch `lichting4-verbeteren`):
  - Kleedhokje met acht soorten: Jurk (+ rij Patroon), Kroon, Haar (+ rij Haarversiering),
    Gezicht, Ketting, Sieraden (oorbellen + armband), Schoenen, Zwemkleding. De soorten op het
    scherm staan in `SCREEN_CATS` (`dressing-rows.js`, met `showColorRows()`); per rij een kleurrij met het icoon van wat je
    kleurt (strook die opzij schuift en na een tik blijft staan, rondjes 40 px, pijl naar
    de rest). Nieuwe soorten in `CATS` (`data.js`):
    `patroon`, `oorbellen`, `armband`, `speld`; nummer 0 = geen/effen (dan geen kleurrij).
    Tekeningen in `extras.js` (oorbellen ná de lokken, armband om de linkerpols, versiering
    opzij van het hoofd; bij een staart vervangt hij het elastiekje, `replacesTie`); patroon =
    `PATTERNS` uit `swim.js` in de omtrek van de rok (`outline` per jurk, `dressPattern()`).
  - Gezicht per prinses (in `game.looks`, net als het haar): ogen (`EYE_COLORS`), lippen
    (`LIP_COLORS`), mond (`MOUTHS`, 0 = de oude glimlach), wimpers kort/lang, blosjes,
    sproetjes, glitter; standaard in `FACE`. `face()` in `princess.js` (de prinsen gebruiken de
    standaard). `hair-pick.js`: `lookOf`, `validLooks()` (per veld nakijken) en
    `lookChoices('haar' | 'gezicht')`. `outfit-pick.js`: de knoppen en kleurrijen voor wat ze
    aanheeft.
  - Vrijspelen = eerst passen, dan kopen (`unlock.js`): tik op iets met een slotje en de prinses
    past het (niet bewaard); in het notitievak het plaatje met een gouden knop met de prijs. Te
    weinig: kruisje, wat je nog mist en een knop naar strand of zee. Kopen = "ting" en
    sterretjes. Elke andere tik zet het passen terug.
  - "Verras me!" (`surprise.js`): daarna staat in het notitievak een pijl terug naar wat je
    aanhad, tot je zelf iets kiest.
  - Opslag: `validOutfit()` in `storage.js` kijkt per soort keuze en kleur na; wat ontbreekt of
    niet klopt komt uit de standaard, de rest blijft (de oude zwemkleur `#5ec8ff` stond niet in
    `SWATCHES` en gooide eerder de hele outfit weg). `princessSvg()` vult zelf ontbrekende
    sleutels aan; het vriendinnetje op het strand komt uit `friendDress()` (`sprites.js`).
  - Terugknop: één ronde ←-knop linksboven (`back.js`, zoals Mario Party; Esc doet hetzelfde):
    kleedhokje/strand/douche → begin, zee → kleedhokje bij Zwemkleding. Terug op de
    eindschermen doet dezelfde stap.
  - Strand en zee: ook één korte tik (< 250 ms, < 15 px) = daarheen lopen/zwemmen, met een
    kloppend ringetje (`beach-input.js`, `drawGoal()`); vasthouden blijft. De vinger staat nu
    op de voeten (geen `lift`), en vlak bij een schelp of kristal loopt ze naar dat ding
    (`snap()`). Boven een oester wachten geeft een parel (`sea-world.js`). Pijltjes werken
    alleen op het eigen scherm. Figuren worden één keer naar een canvas gezet (`sprites.js`,
    scherpte hooguit 1,5).
  - Plaatjes i.p.v. tekst: `icons.js` (alle iconen, ook ←, ↻, kruisje, vinkje, handje),
    `pictures.js` (`itemPicture`, `lookPicture`, `hoodPicture`, `decorate`, `pictureNote`,
    `countPart`). Voortgang als icoon + 3/10, wolkje boven een vriendje met de schelp of het
    kristal, bordjes op de deurtjes van het strandhuisje, capuchon aan/uit als twee plaatjes,
    douchespullen als tekening. Douche: sleep je met het verkeerde ding, dan licht de knop van
    het goede op (`neededAt()`); schoon = de knop naar het kleedhokje klopt.
  - Tikken op de prinses (`doll-touch.js`, `zoneAt()`): naast haar = niets, gezicht = Gezicht,
    oor of pols = Sieraden. Geluid gaat aan bij de eerste tik of toets (`sound.js`).
  - Toetsen: op het beginscherm heeft "Naar het strand" de focus, op de eindkaart de groene
    knop "Terug" (`showEnd()` in `end-card.js`); spatie of Enter drukt hem in. Geen eigen
    toetsen daarvoor: het zijn gewone knoppen.
  - Dempknop (`mute.js`): ronde luidspreker linksboven, naast de terugknop (niet rechtsonder:
    daar ligt de groene knop). Onthouden in `game.muted`; alle geluid gaat door één
    volumeknop in `sound.js` (`setMuted()`).
  - Geluidjes (`sound-fx.js`, eigen klanken): `riedel()` bij een eindkaart, kopen en een
    afgeronde douchestap, `plons()` bij een parel, `tik()` bij een keuze in het kleedhokje en
    elke gewassen plek. `sound.js` levert `tone()`, `noise()` en de "ting" bij oprapen.
  - CSS: `start.css` (beginscherm), `kleed.css` en `kleed-phone.css` (kleedhokje, ook de
    indeling van de douche), `kleed-fit.css` (maten, kleurrijen, liggend alleen iconen),
    `strand.css` (strand, zee en eindkaart), `douche.css`, `extra.css` (niets te selecteren bij
    lang drukken, terugknop, meldingen, douche-knipperen, eindschermen). Gemeten en (nog) niet nodig: de douche en het
    kleedhokje sneller tekenen (< 1 ms per beweging, < 10 ms per tik op een laptop).
- Let op: `requestAnimationFrame` geeft in de browser van de app geen tijd mee, en een
  verborgen browserpaneel tekent alleen bij een schermafdruk. Meet de tijd zelf met
  `performance.now()`.

## Fladder over Gouda (nieuw spel, november 2026)

De gebruiker vroeg om Flappy Bird. Dat wordt niet nagebouwd (naam, vogel, groene buizen en
uiterlijk horen bij dat spel): dit is een eigen één-knop-fladderspel. Een musje vliegt over
Gouda tussen torens van Goudse kaas door (keuze van de gebruiker). Maker voorlopig "Al Qalam
kids". Staat in `public/fladder/` (ES-modules zonder build), op de homepage in Lichting 4.

- Eén knop (spatie, pijl omhoog, W, klik, tik). Spatie en Enter doen in een kaart de hoofdknop
  (die heeft focus), Escape of P is pauze, M is geluid. Elke toren = 1 punt; kaas of straat raken =
  einde; tegen de bovenkant stoot het musje zijn hoofd en zakt het weer. De eerste 3 torens hebben een opening van 210, daarna 3 kleiner per toren tot
  150; snelheid 170 + 3 per punt tot 250. Na elke 10 punten: avond → nacht → ochtend.
  Beste score en geluid aan/uit in `localStorage` (`fladder`).
- Maat van het musje (`SIZE`, wens van de gebruiker): begint 1,3× zo groot, vanaf 10 punten
  gewoon (1×), vanaf 20 punten 0,85×. In en vlak bij de opening van een kaastoren krimpt het
  vanzelf naar 0,75× daarvan en daarna groeit het weer; botsen rekent met de maat.
- Alle getallen om het makkelijker of moeilijker te maken staan in `config.js`. Na een wijziging
  aan `config.js` of `world.js`: `node tools/fladder-proef.mjs` (40 van 40 op elke maat, ± 30 s).
- `world.js` regels (zonder tekenen, zo te testen) · `scene.js` alles samen tekenen ·
  `sky.js` lucht, sterren, zon/maan, wolken · `skyline.js` grachtenhuizen, stadhuis, molen,
  straat · `cheese.js` kaastorens · `bird.js` musje · `fx.js` +1, sterretjes, veertjes ·
  `controls.js` toetsen, tikken, geluidsknop · `sound.js` · `storage.js` · `screens.js`
  menu, pauze en eindscherm met hun knoppen · `stage.js` canvas passend op het scherm ·
  `events.js` geluid en effecten bij punt, botsing en landen · `app.js` spelverloop en spellus. Thumbnail en deelbeeld zijn gerenderd uit de eigen
  tekeningen (headless Chrome); het hulpscript staat niet in de repo.
- Het eindscherm wacht 1 s (`END_WAIT` in `app.js`, knoppen flets), zodat een kind dat nog
  aan het tikken is eerst zijn score ziet; daarna is een tik naast de kaart ook "Opnieuw".

## OutMatch (nieuw spel, november 2026)

De gebruiker vroeg om een spel als Rematch. Dat wordt niet nagebouwd: dit is een eigen
arcade-voetbalspel in hetzelfde genre. 3 tegen 3 met een CPU-keeper per team, in een kooi op een
dak in een avondstad, brede camera, geen muziek. Maker voorlopig "Al Qalam kids". Staat in
`public/outmatch/` (ES-modules zonder build, three.js uit `public/vendor/three/`), op de homepage
in Lichting 4. De volledige opdracht en alle keuzes van de gebruiker: `docs/outmatch-prompt.md`
(stappen 1–10).

- Klaar: stap 1 (kooi, bal, lopen, sprinten, schieten), 2 (passen, lob, tackle, CPU-keeper met
  Makkelijk/Normaal/Lastig), 3 (CPU-teams 3 tegen 3), 4 (startscherm, klok van 1:30, blessuretijd
  10 of 20 s met bordje, bij gelijkspel penalty's, eindscherm met doelpuntenmakers en Opnieuw) en
  de homepage (eerder dan gepland, op verzoek van de gebruiker live gezet) en 5 (twee spelers,
  tablet en telefoon, zie hieronder). Nog te doen: 6 menu (moeilijkheid kiezen,
  teamnaam, namen en nummers; nu altijd Makkelijk, namen vast in `teams.js`), 7 toernooi en
  training, 8 afwerking (het geluid is klaar).
- Wensen van de ontwerper (een leerling, 23 nov): het moet makkelijker ("als je Shift drukt is
  het al te laat"), trucs (klaar, zie hieronder), en een eigen team zoals in FC: munten verdienen
  (winst 300, verlies 50) en packs kopen (goud 1200, brons goedkoper; alleen munten uit het spel,
  nooit echt geld, laten zien wat erin kan zitten). Team en packs worden een eigen stap, samen met
  het menu van stap 6.
- Makkelijker (klaar): het spel staat op niveau Makkelijk (`createMatch` in `game.js`). Per
  niveau in `CPU.levels`: trager denken en lopen, minder tackles, en `calm` = zo lang laat de CPU
  een echte speler met rust nadat die de bal heeft aangenomen (1,2 / 0,4 / 0 s; `ball.ownTime`).
  Bal vasthouden tegen de bots: makkelijk ~5,6 s, normaal ~2,9 s.
- Schothulp (`aimAt()` in `kick.js`): een schot dat naast het doel zou gaan, buigt naar binnen de
  paal. Echte spelers krijgen meer hulp (`SHOT.help`, gezet in `setHumans()`): 70 cm binnen de
  paal, tegen de keeper op Makkelijk 40% raak in plaats van 20%. CPU's niet, en een schot naar de
  zijrand blijft een kaatsbal. Meten: `tools/outmatch-meet-schothulp.mjs`.
- Trucs (`tricks.js`, getallen in `TRICK`): schiet je de bal hard tegen de rand (`ball.rebound`,
  gezet in `collide.js`) en neem je hem binnen 2 s zelf weer aan, dan begint de flip reset (3 s).
  Schiet je dan, dan krijg je een krulschot: 15% harder, eerst 0,26 rad naar buiten en per
  afgelegde meter terug naar waar je mikte (`ball.curve`); tegen de keeper op Lastig 28/40 raak
  tegen 16/40 gewoon. Druk je Lob (of op een losse eigen kaatsbal dichtbij), dan de Luchtloop: 5 s
  met de bal 1,3 m boven de grond (`player.y`, `player.air`), niemand kan tackelen, over anderen
  heen, schieten gaat omlaag naar het doel; bal weg = landen; één keer per wedstrijd
  (`airUsed`). In beeld zweeft het lijf boven schaduw en ring. CPU's doen de trucs (nog) niet
  bewust. Test: `tools/outmatch-test-trucs.mjs`.
- Penalty's (`shootout.js` volgorde en winnaar, `penalty.js` één penalty, `penalty3d.js`
  doelwit en pijl): 3 per team om en om, daarna tot er een verschil is; stip op 5 m (`MATCH.spot`, ook
  de getekende stip), in een getekend vak van ± 6 m (de keeper pakt de bal tot 4 m, `KEEPER.box`). Een echte
  schutter drukt F of spatie twee keer: richten (pijl heen en weer) en kracht (balk; bijna vol =
  over de lat). Een toets die al ingedrukt was (`kick.held`) of een druk in de eerste 0,3 s telt
  niet, zodat het richten niet wordt overgeslagen. De CPU-keeper gokt een hoek (`guess` per niveau: 0,2 / 0,3 / 0,45); hoek ~75%
  raak, midden ~62%. Het voorstel dat speler 1 bij penalty's van de tegenstander de keeper
  bestuurt, is nog niet bevestigd en niet gebouwd. Klok: `clock.js` (stopt tijdens het juichen).
- Toetsen (`KEYS` in `input.js`): WASD lopen, Shift sprint, F vasthouden = schieten, Spatie pass,
  R lob, E tackle, Q om de bal roepen. Met één speler werken ook de pijltjes en de toetsen van
  speler 2.
- Twee spelers (startscherm "1 speler / 2 spelers", ook toets 1 en 2): samen in team 0, P1 =
  'rechts', P2 = 'links', de 'achter' blijft CPU. `setHumans()` in `teams.js` zet plekken om naar
  echt of CPU (zelfde spelerobjecten, dus het beeld blijft); ring en label horen bij de plek
  (`TAGS` in `view.js`). P2: pijltjes, rechter Shift, Enter, `/`, `.`, `'`, `\`. Penalty's om en om
  P1, P2. Uitleg en toetsenregel: `help.js`. Per speler een sprint- en krachtbalk (`meters.css`).
- Tablet en telefoon (`touch.js` + `touch.css`): per speler een joystick die naar je duim springt
  (links) en knoppen Lob, Tackle, Sprint, Pas, Schiet (rechts); met twee spelers ieder een eigen
  helft. Aan bij `pointer: coarse` of na een aanraking, uit zodra iemand een speltoets gebruikt
  (`body.touch`). `input.js` telt toetsen en knoppen bij elkaar op. Rechtop: "Draai je scherm"
  en het spel pauzeert (`layout.css`); lage schermen (≤ 500 px) krijgen een compacte kaart en HUD.
  Testen zonder echt apparaat: `body.touch` zelf zetten en PointerEvents sturen; `touchState(id)`
  laat zien wat de knoppen doorgeven. Nog niet getest op een echte tablet of telefoon.
- Gebeurtenissen (`match.events`): `game.js` haalt ze elk beeld op met `takeEvents()`, dus elke
  gebeurtenis wordt één keer afgehandeld, ook als het spel rechtop stilstaat.
- Menu en toetsen: de toets waarmee je start, telt in het spel pas na loslaten (`player.wait`,
  gezet in `start()`, gelezen in `doActions`). De grote knop heeft de focus; een andere knop met
  focus doet zijn eigen ding. Het eindscherm reageert de eerste 0,7 s niet, en een toets die je
  nog vasthoudt telt niet (`screens.js`).
- Geluid (`sound.js`, WebAudio, geen bestanden en geen muziek): `play(e)` kiest op `e.type`; trap,
  muur en stuit klinken harder naarmate de bal sneller gaat, hetzelfde geluid hooguit één keer per
  60 ms. Fluit bij aftrap en eindsignaal, publiek bij een doelpunt (lager bij een tegengoal).
  Geluidsknop linksboven (`mute.js`, `corner.css`), bewaard als `sound` in `localStorage` `outmatch`
  (`storage.js`); de plek links ervan is vrij voor de ←-knop.
  De `AudioContext` ontstaat pas bij de eerste klik, toets of tik. Nieuw geluid = regel in `SOUNDS`.
- Lukt WebGL niet, dan toont `showNoWebgl()` een kaart "Dit spel werkt niet op dit apparaat."
  (proef: Chrome met `--headless --disable-3d-apis --dump-dom`).
- Regels zonder beeld, te testen in Node: `config.js` (alle getallen; `KEEPER`
  en `CPU` staan in `config-cpu.js`), `ball.js` + `collide.js`
  (vloer, muren, plafondnet, palen, net vangt de bal), `player.js` + `actions.js` + `kick.js`
  (schothulp buigt alleen een schot dat net naast gaat naar binnen de palen) + `pass.js` +
  `tackle.js`, `keeper.js` + `save.js`, `teams.js` (rollen achter/links/rechts, speler 1 =
  rechts), `cpu.js` + `cpu-roles.js` + `cpu-ball.js` + `geo.js`, `rules.js` (wedstrijd, aftrap,
  doelpunt, fases ready/play/injury/penalties/end). Beeld: `view.js`, `world.js` (camera), `arena.js`, `city.js`, `textures.js`,
  `figure3d.js`, `keeper3d.js`, `ball3d.js`, `hud.js` + `hud.css`, `screens.js` + `screen.css`
  (start- en eindscherm).
- Tests (in de repo, `tools/`): `node tools/outmatch-test.mjs` (bal), `outmatch-test-wedstrijd.mjs`
  (klok, blessuretijd, penalty's), `outmatch-test-spel.mjs`
  (passen, tackle, keeper: zachte schoten gehouden, harde hoekschoten ~80% raak, per niveau
  44/35/11% raak) en `outmatch-test-cpu.mjs` (50 CPU-wedstrijden: ~5,5 doelpunten, 50 passes,
  24 tackles per 90 s) en `outmatch-test-trucs.mjs`. Draai ze na elke wijziging aan de regels.
- In de browser van de app tekent een verborgen paneel alleen bij een schermafdruk (elke
  afdruk = één beeld van max. 0,05 s). Thumbnail en deelbeeld zijn gemaakt met een tijdelijke
  pagina die de wedstrijd neerzet, het 3D-beeld direct na het tekenen op een 2D-canvas zet met de
  titel, en het als data-URL in de pagina schrijft (`chrome --headless --dump-dom`); een gewone
  headless schermafdruk geeft geen WebGL. Het hulpscript staat niet in de repo.
