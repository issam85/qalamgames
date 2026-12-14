# Blender voor Lichting 4: waar wint het echt?

Toets van het oordeel uit cyclus 1 ("Blender bijna nergens"). Alleen gelezen: de voorstellen en
reviews, de code in `.claude/worktrees/review-l4/public/`, de site, en de handleiding van de
gehoste Blender (Higgsfield, preset `/3d-jutsu` met de bijlagen over animatie, materialen en
GLB). Niets gegenereerd, niets gewijzigd.

## Kort

- De controleurs hebben gelijk voor zes van de zeven spellen. Mijn Leven, Zoek Schelp Kristal,
  Tiktak Boom Bom en Fladder zijn in code getekend en horen zo te blijven; Sterrensprong en
  OutMatch zijn silhouet en effen vlakken, waar licht uit Blender weinig aan toevoegt.
- Er is één plek waar Blender wint: **het partyspel**. Daar moeten de figuren toch vervangen
  worden door eigen figuren, het spel is nu al een spel van glanzende 3D-renders (geen
  code-tekenstijl om te breken), en het sprite-formaat ligt vast. Alles wat daarbij hoort
  (portretten, kaarten, trapachtergrond, thumbnail, deelbeeld) komt uit dezelfde scène.
- Eén aanname uit de review klopt niet voor de gehoste Blender: "544 beelden renderen is
  minuten werk". De gehoste scène heeft een grens van ongeveer 5 minuten per opdracht en
  hooguit 8 bestanden per opdracht. Het kan, maar alleen met een strip per render (zie b).

## Wat de gehoste Blender wel en niet kan (uit de handleiding)

| Feit | Gevolg voor dit project |
|---|---|
| Bouwen, bewerken en renderen kost geen credits; AI-beeld of -video van een render wel, GPU-huur ook | Alles hieronder blijft op de gratis route. Geen `generate_angles`, geen `generate_video`, geen Blender Studio |
| `bpy` 5.2 zonder scherm; EEVEE, Workbench of Cycles | Sprites en stilstaande beelden: EEVEE |
| ± 5 minuten per opdracht; verloopt de tijd, dan is er niets bewaard | Geen lange renders. Eén of enkele kleine beelden per opdracht |
| Hooguit 8 bestanden per opdracht (PNG, JPEG of MP4) | 544 losse beelden = 68 opdrachten. Daarom: één render per strip |
| MP4 is volgens de handleiding "een poging, niet de standaard" | Filmpjes uit de gehoste Blender: niet op rekenen |
| Geen netwerk, geen eigen bestanden erin; alleen modellen uit de catalogus | Een kindertekening kan niet als voorbeeld in de scène; je kijkt ernaar en bouwt na met vormen. Geen plaatjes als textuur: gezichten zijn vormen of procedureel |
| GLB-export: procedurele materialen en wereldlicht gaan niet mee; vlaklampen vervallen | Een GLB is kaal (effen kleuren). Mooi licht zit alleen in een render of een gebakken textuur |
| `.blend` is te downloaden | Terugval: lokaal renderen op de Mac als de gehoste grens knelt |

Niet nagegaan (kan pas in een proef): hoe snel EEVEE daar is (mogelijk zonder videokaart),
of een doorzichtige achtergrond (`film_transparent`, RGBA-PNG) werkt, en of bakken naar een
textuur binnen 5 minuten past.

## De drie bezwaren van de controleurs, nagelopen

1. **Stijlbreuk.** Klopt voor de vijf 2D-spellen en voor de thumbnails: die zijn gemaakt uit
   de eigen tekeningen of de eigen 3D-wereld (bekeken: `thumbs/sterrensprong.webp`,
   `outmatch.webp`, `tiktakboombom.webp`, `fladder.webp`, `schelpkristal.webp`). Klopt níet
   voor het partyspel: dat is het enige spel dat al uit renders bestaat (`img/`, `sprites/`,
   `img/cards/`, `bg-stairs.jpg`). Daar is vlak tekenen juist de stijlbreuk, zeker in de
   3D-sprint waar de figuren als platen in een 3D-wereld staan.
2. **Bestandsgrootte.** Klopt overal waar een spel nu 70–350 KB is. Bij het partyspel is het
   omgekeerd: nu 22 MB (sprites 3,7 MB, portretten 1,2 MB, filmpjes 16,7 MB). Nieuwe strips
   maken het kleiner.
3. **GLTFLoader ontbreekt.** Klopt (`vendor/three.module.min.js`: 0 keer `GLTFLoader`), maar
   het is geen harde muur: `ObjectLoader` en `BufferGeometryLoader` zitten wel in het bestand.
   Een model kan buiten de repo worden omgezet naar three-JSON en dan zonder extra bibliotheek
   laden. Het oordeel verandert er niet door: de lantaarn (± 70 px) en een hoofd in OutMatch
   (± 20 px) zijn te klein om het verschil te zien, en `LatheGeometry` doet het in code.

## a. Thumbnails, deelbeelden en homepage

- **Wat het kind merkt:** bij de zes bestaande spellen niets beters, eerder iets slechters: een
  kind tikt op een 3D-plaatje en krijgt een vlak getekend spel. Thumbnail en spel horen
  hetzelfde te laten zien.
- **Stijl:** de huidige beelden kloppen met hun spel. Blender kan geen spelbeeld inladen (geen
  bestanden erin), dus elk beeld zou een nagebouwde versie zijn.
- **Werk:** per spel een scène nabouwen, M per spel. Nu kost een thumbnail één schermafdruk.
- **Grootte:** gelijk (thumbs 27–43 KB, deelbeelden 104–154 KB).
- **Code:** geen.
- **Risico:** thumbnail belooft iets anders dan het spel.
- **Oordeel:** **niet doen** voor Mijn Leven, Zoek Schelp Kristal, Tiktak Boom Bom, Fladder,
  Sterrensprong en OutMatch. **Doen, als onderdeel van b**, voor het partyspel: thumbnail
  960×540 WebP (≤ 50 KB), deelbeeld 1200×630 JPG (≤ 150 KB) en de vier minigamekaarten 960×540
  WebP (≤ 75 KB elk) uit de scène met de nieuwe figuren. De brede kaart op de homepage speelt
  nu `public/video/marioparty.mp4` (1,26 MB, montage van de oude filmpjes): vervangen door een
  stilstaand beeld uit dezelfde scène, het `video`-veld in `src/data/games.js:6` weg.
- **Los hiervan gevonden (geen Blender):** `thumbs/mijnleven.webp` toont nog de oude vlakke
  meisjes en de tekst "Kleed je eigen meisje aan", terwijl het spel nu in de Glans-stijl is
  en acht kamers heeft. Opnieuw maken uit de eigen SVG, zoals eerder (headless Chrome).
- De hero (`public/hero/hero-a.webp`) is een AI-render van kinderen aan laptops en past bij
  de site; geen reden om die in Blender over te doen.

## b. Eigen figuren voor het partyspel: modelleren en sprite-strips renderen

Hier wint Blender. Alleen proces en maten; de nieuwe figuren bedenkt de klas.

- **Wat het kind merkt:** een eigen bedachte figuur die rent, springt, juicht en sip kijkt in
  alle vier de minigames; het spel start sneller (zie grootte).
- **Stijl:** past. Het spel is al "glanzende 3D-cartoonrender" en de andere beelden in het
  spel (trap, kaarten) komen uit dezelfde scène, dus één geheel. Eerlijk: met alleen
  basisvormen uit een script wordt het "speelgoed", minder glad dan nu. Of dat mooi genoeg
  is, kan alleen de proef laten zien.
- **Waarom niet in code tekenen:** kan (zoals de kinderen van Tiktak Boom Bom) en kost 0 KB,
  maar vraagt een nieuwe tekenlaag in vier 2D-minigames én in `sprint-runner3d.js`, en geeft
  vlakke poppetjes in een 3D-sprint. Met strips in het bestaande formaat verandert de
  tekencode niet.
- **Waarom niet weer met AI-video:** kost credits, beelden verschillen per frame, uitsnijden
  geeft randjes, de hulpscripts zijn kwijt, en zulke modellen trekken naar bekende figuren.
  Blender is herhaalbaar: zelfde script, zelfde uitkomst, echte doorzichtigheid.

**Proces**

1. Eén skelet (romp, hoofd, twee armen, twee benen), rechtopstaand. Onderdelen star aan de
   botten (geen huid met gewichten: dat gaat in een script vaak mis). Elke figuur = eigen
   vormen en twee kleuren plus één kenmerk; materialen zijn effen Principled-waarden.
2. Bewegingen één keer, als sinuscurves op de botten, voor alle figuren gelijk.
3. **Eén render per strip** (dit omzeilt de grens van 8 bestanden): zet per beeld een kopie
   van de figuur in de pose van dat beeld naast elkaar, op vaste afstand, voor een
   orthografische camera. Zonlicht is evenwijdig, dus elke kopie krijgt hetzelfde licht;
   schaduwen uit. Eén render = één hele strip. Vijf strips = één figuur = één opdracht.
   Terugval als dat niet werkt: `.blend` downloaden en lokaal renderen.
4. Lokaal (staat al op de Mac: `ffmpeg`, `cwebp`): verkleinen naar de helft, PNG → WebP, en
   de JSON schrijven. Bewaar het bpy-script en het omzetscript deze keer wél, buiten
   `public/` (bijvoorbeeld `tools/`), want de vorige scripts zijn weg.

**Maten** (formaat gelijk aan nu: `sprites/<sleutel>-<anim>.webp` + `sprites/<sleutel>.json`
met `frameW`, `frameH`, `fps: 12`, `footX`, `footY`, `anims`)

| Wat | Maat |
|---|---|
| Staande hoogte | 128 px (`STAND` in `sprites.js:7`); renderen op 256 px en halveren |
| Beeld | hooguit 120 × 230 px (render 240 × 460), driekwart van voren, kijkt naar rechts, voeten in elk beeld op hetzelfde punt |
| `idle` / `run` / `jump` / `cheer` / `sad` | 12 pingpong / 8 loop / 12 once / 16 pingpong / 16 once |
| Helper erbij | `clap` 16 en `point` 16, beide pingpong |
| Breedste strip | 16 × 120 = 1920 px (render 3840 px); nu tot 4828 px |
| Aantal beelden | 7 × 64 + 96 = 544 (nu 984, zelf geteld uit de JSON's) |
| Grootte | nu 3,7 MB = 3,8 KB per beeld; doel ≤ 2,5 KB per beeld → **≤ 1,4 MB voor alle acht** |
| Portret | 256 px hoog, doorzichtig, WebP ≤ 25 KB (nu PNG 512 px, 134–246 KB per stuk, samen 1,2 MB) |
| Uit dezelfde scène | trapachtergrond 800 × 480 JPG ≤ 60 KB · ster 160 px PNG ≤ 20 KB · 4 kaarten · thumbnail · deelbeeld |

- **Werk:** skelet, bewegingen en renderscript 1 tot 1,5 dag; daarna 1–2 uur per figuur;
  omzetscript 2 uur; inbouwen en nakijken in vier minigames een halve dag. Samen L. Het
  hernoemen van spel, map en site (9a en 9d uit de review) staat hier los van.
- **Laadtijd:** sprites 3,7 → ± 1,4 MB, portretten 1,2 MB → ± 0,2 MB. De grote winst
  (16,7 MB filmpjes, waarvan 10,8 MB winnaarsclips) komt uit code: een feestscherm met
  `cheer` en confetti, geen video.
- **Code:** `characters.js` (sleutels, namen, kleuren; `.png` → `.webp`);
  `springtouw-world.js:47` en `sterren-world.js:44` (`sprite.t = 14 / 12` hoort bij een
  springstrip van 31 beelden, wordt 0); `sprint-crowd.js:49` (`t > 2.6`, zelfde reden);
  de helper staat hard in `minigame-springtouw.js:79`, `sprint-crowd.js:18` en `toad.js:79`
  → één constante. `sprites.js` en `sprint-runner3d.js` blijven gelijk.
- **Risico's:** (1) figuren ogen te simpel; (2) renders te traag binnen de 5 minuten;
  (3) een figuur lijkt toch op een bestaande: leerkracht kijkt mee, alleen eigen ontwerpen;
  (4) een vierpotig dier past niet op het gedeelde skelet: rechtop houden; (5) tekeningen van
  kinderen kunnen niet in de scène, dus het ontwerp gaat "op het oog".
- **GLB voor de 3D-sprint:** niet doen. De strips werken daar al als platen, en een GLB uit
  deze Blender is kaal.
- **Filmpjes uit Blender:** niet doen. MP4 is op de gehoste route onzeker, en de review
  schrapt de filmpjes terecht.
- **Oordeel:** **eerst een kleine proef** (zie onderaan), daarna **doen**.

## c. Sterrensprong: achtergrondplaten, texturen, modellen

- **Wat het kind merkt:** weinig. Het kind kijkt naar de baan en de hindernissen.
- **Stijl:** de achtergrond is silhouet in één donkere kleur met gele ramen
  (`scenery.js`: `MeshBasicMaterial`, geen licht, geen mist). Licht, schaduw en zachte
  vormen zijn precies wat Blender toevoegt en wat hier niet gebruikt wordt. Een silhouet
  tekent een 2D-canvas net zo goed.
- **Extra bezwaar dat de review niet noemt:** de stad is nu oneindig gevarieerd (per huis
  een eigen maat uit `hash()`), over een breedte van de helft van het level plus 70. Een
  plaat moet naadloos herhalen; bij 2048 px voor ± 60 eenheden zie je in het langste level
  dezelfde plaat ruim tien keer voorbijkomen.
- **Werk:** vier naadloze scènes, twee lagen elk: L. In code één wereld: M.
- **Grootte:** ± 300 KB per wereld, 1,2 MB voor vier; het spel is nu 228 KB op schijf.
  Laden per wereld met terugval; ± 10 MB videogeheugen per wereld.
- **Code:** `TextureLoader` (zit in three), twee doorzichtige vlakken in `scenery.js`,
  opruimen gaat al via `dispose()` in `world.js`.
- **Texturen** (`pattern.js`, `textures-blocks.js`): kleine herhalende patronen uit canvas,
  0 KB. Blender: nee.
- **Modellen** (lantaarn, ringen, veren): te klein in beeld; rondere vormen kunnen met
  `LatheGeometry`. Blender: nee.
- **Oordeel:** **niet doen**. Wil je een mooiere achtergrond: de proef uit de review (een in
  code getekende plaat voor de Woestijnoase) is de goede eerste stap.

## d. OutMatch: dak, arena, bal, gebakken licht

- **Wat het kind merkt:** sfeer. Het veld (twee tinten groen) en het dak (één grijs vlak van
  70 × 50, `arena.js:27`) zijn de grootste vlakken in beeld en hebben geen licht of schaduw.
- **Het enige serieuze Blender-idee hier:** het licht van de vier masten en de donkere rand
  langs de boarding bakken in één grijs plaatje en dat in `pitchTexture()` over het veld
  vermenigvuldigen (lijnen blijven uit `config.js` komen). 1024 × 512 JPG, ± 40–60 KB, geen
  bibliotheek, geen GLB.
- **Waarom toch niet:** vier ronde verlopen en een donkere rand in dezelfde functie geven
  op deze afstand bijna hetzelfde beeld voor 0 KB, en blijven vanzelf kloppen als het veld
  van maat verandert. De schaduw van het gaas is te fijn om te bakken. Het spel is 200 KB;
  één plaatje is een kwart erbij voor een verschil dat je moet zoeken.
- **Dak aankleden** (airco, bankje, leidingen): dozen in code, zoals de review zegt. Als
  render kan het niet: de camera schuift 6 m, dingen met hoogte op een plat plaatje zien er
  dan geschilderd uit.
- **Bal:** 256 × 128 canvas, rolt zichtbaar. Niets te winnen.
- **Arena als model:** kaal uit GLB, en de maten moeten uit `config.js` blijven komen.
- **Werk:** bakken S–M plus inbouwen S; in code S.
- **Risico:** bakken binnen 5 minuten is niet nagegaan.
- **Oordeel:** **niet doen**; licht en dak in code. Alleen als de code-versie tegenvalt: één
  gebakken lichtkaart als vergelijking, meer niet.

## e. De 2D-spellen: renders tegenover SVG en canvas

- **Mijn Leven:** de eigenaar koos de Glans-stijl en die is doorgevoerd tot in de kamers
  (`decor.js`). Het meisje is een SVG met 6 × 7 × 8 combinaties; een render ernaast breekt
  het beeld, en het spel is 73 KB gzip. **Niet doen.**
- **Zoek Schelp Kristal:** zelfde stijl en zelfde reden; op het strand ligt bovendien
  80–89% donker over het beeld, dus een render is grotendeels onzichtbaar. **Niet doen.**
- **Tiktak Boom Bom:** de bom is 50–100 px op een tablet, groeit en knippert in code; het
  plein moet liggend en staand kloppen met de kring. Er laadt nu geen enkel plaatje.
  **Niet doen.**
- **Fladder:** het musje is 38 × 32, de stad is silhouet in drie luchten. Een 3D-mus voor
  vlakke huizen is een stijlbreuk; ± 500 KB erbij op een spel van 68 KB. **Niet doen.**
- **Wat het kind opbrengt:** niets wat tekenen in code niet ook geeft; wel langer laden.
- **Oordeel:** de controleurs hebben hier op alle punten gelijk.

## Rangorde

1. **b. Eigen figuren partyspel (strips, portretten, trap, ster):** eerst proef, dan doen.
   De enige plek waar Blender meer oplevert dan code, en het werk moet toch gebeuren.
2. **a. Thumbnail, deelbeeld, kaarten en homepagekaart:** doen voor het partyspel, in één
   moeite met b; niet doen voor de andere zes spellen.
3. **d. OutMatch gebakken licht:** niet doen; in code. Hooguit later één plaatje als vergelijking.
4. **c. Sterrensprong platen, texturen, modellen:** niet doen; silhouet tekent code net zo goed.
5. **e. 2D-spellen:** niet doen; bevestigd.

## Proef van één uur: één proeffiguur, één loopstrip

Doel: zien of een figuur uit basisvormen op 128 px mooi genoeg is, en of de gehoste Blender
een strip in één keer kan leveren. Kost geen credits (route: gehoste scène; Blender vraagt
dat één keer). Niets wordt gecommit.

1. (20 min) Eén neutrale proeffiguur bouwen uit basisvormen, twee kleuren, één kenmerk. Geen
   ontwerp van de klas en geen bestaande figuur; bijvoorbeeld een rond robotje met een
   antenne. Onderdelen star aan een skelet, zon plus zacht invullicht, doorzichtige
   achtergrond.
2. (10 min) `run` als sinuscurves, 8 beelden.
3. (10 min) Acht kopieën naast elkaar, orthografische camera, één render van 1920 × 460 px
   (EEVEE, weinig samples), plus één portret van 512 px hoog. Tijd per render noteren.
4. (10 min) Lokaal halveren en omzetten: `proef-run.webp` (960 × 230) en `proef.json`
   (`frameW: 120`, `frameH: 230`, `footX: 60`, `footY` waar de voeten staan, alleen `run`).
5. (10 min) In een losse werkmap, niet in `main`: de twee bestanden in `sprites/` zetten en
   één regel in `characters.js`; Mijnkar en Sprint starten en naast de trapachtergrond
   bekijken, op een tablet als het kan.

Wat je moet zien om door te gaan:

- De figuur is op speelgrootte herkenbaar en leuk (oordeel van de eigenaar, liefst van een kind).
- De strip is ≤ 20 KB (8 beelden × 2,5 KB).
- De render duurt korter dan ± 1 minuut, zodat 44 strips haalbaar zijn.
- De voeten glijden niet in Mijnkar; de rand is schoon op lichte én donkere achtergrond.

Valt één van de eerste twee tegen, dan is het antwoord: Blender voegt ook hier niets toe, en
de figuren worden in code getekend. Valt alleen de rendertijd tegen: zelfde script, lokaal
renderen met de gedownloade `.blend`.
