# Blender C2: controle van `blender-c2.md`

Gecontroleerd tegen de worktree `review-l4` (commit `e7a3142`). Niets gewijzigd, niets
gegenereerd. De handleiding van de gehoste Blender heb ik niet nagelezen; de grenzen
(5 minuten, 8 bestanden) neem ik over zoals ze er staan.

## Oordeel in het kort

De rangorde klopt: Blender alleen voor de eigen figuren van het partyspel, nergens anders.
Aanpassen: de proef en de route. Er staat een Blender op deze Mac
(`/opt/homebrew/bin/blender`, versie 5.1.2, ook `/Applications/Blender.app`). Het stuk rekent
alleen met de gehoste Blender en noemt lokaal renderen als terugval. Lokaal is de eenvoudigste
route: geen grens van 5 minuten of 8 bestanden, geen truc met kopieën naast elkaar, en het
script staat in de repo en draait met `blender -b -P`.

## Per bewering

| Bewering | Oordeel | Bewijs |
|---|---|---|
| `GLTFLoader` ontbreekt, `ObjectLoader` en `BufferGeometryLoader` zitten erin | goed | `vendor/three.module.min.js`: 0 / 15 / 1 keer, beide geëxporteerd; ook `TextureLoader` en `LatheGeometry` |
| Sterrensprong-achtergrond is silhouet zonder licht en mist | goed | `scenery.js:71–77`: alles `MeshBasicMaterial` met `fog: false`; idem `scenery-extra.js:41–55`, `scenery-desert.js:16` |
| Stad over "de helft van het level plus 70", per huis een maat uit `hash()` | goed | `scenery.js:26–28, 78` |
| Plaat herhaalt "ruim tien keer" in het langste level | aanpassen: het is ± 20 keer | Hemelpaleis is 2328 lang (uit `levels.js`): 2328 × 0,5 + 130 = 1294, gedeeld door 60. Het bezwaar wordt sterker |
| OutMatch: dak is één vlak van 70 × 50 | goed | `arena.js:27` |
| Sprites 3,7 MB, 984 beelden, formaat JSON + strip | goed | zelf geteld: 37 strips + 7 JSON, 984 beelden, elke strip `frames × frameW` breed en `frameH` hoog |
| `frameW`/`frameH`, `fps` 12, voeten | goed | `frameW` 110–142, `frameH` 178–232, `footX` = halve breedte, `footY` = `frameH − 8` |
| Strips nu tot 4828 px | goed | vijf strips breder dan 4096 px |
| Portretten 134–246 KB, samen 1,2 MB | goed | 7 PNG, 1,21 MB |
| Filmpjes 16,7 MB, waarvan 10,8 MB winnaarsclips | goed (afgerond) | `du`: 16 MB en 10 MB |
| Thumbnails 27–43 KB, deelbeelden 104–154 KB | goed | `public/thumbs`, `public/og` |
| Spelgroottes (228 KB, 200 KB, 68 KB) | goed | `du -sh` |
| `sprite.t = 14 / 12` en `t > 2.6` horen bij 31 beelden; presentator op drie plekken hard | goed | `springtouw-world.js:47`, `sterren-world.js:44`, `sprint-crowd.js:49`; `minigame-springtouw.js:79`, `sprint-crowd.js:18`, `toad.js:79` |
| `sprites.js` en `sprint-runner3d.js` blijven gelijk | goed | `sprint-runner3d.js:29–40` leest alleen de strip en het aantal beelden |
| `thumbs/mijnleven.webp` toont de oude vlakke stijl | goed | bekeken |
| "44 strips haalbaar" | aanpassen | 44 is het aantal bestanden nu (37 strips + 7 JSON). De nieuwe set is 7 × 5 + 7 = 42 strips |
| `src/data/games.js:6` `video` weg | goed | `LoopVideo` toont niets zonder `src` |

## De proef van een uur

**Bewijst ze wat ze moet bewijzen? Nee, op drie punten.**

1. **Ze loopt vast.** Een JSON met alleen `run` werkt niet. Elke figuur begint in `idle`
   (`sprites.js:26`), en een ontbrekende beweging valt terug op `idle` (`sprites.js:43`).
   Zonder `idle` is `a` leeg en crasht `drawSprite` (`sprites.js:79`). Zet `idle` erbij met
   1 beeld (het eerste beeld van de loopstrip als eigen bestand).
2. **Mijnkar bewijst niets over glijdende voeten.** De figuur zit daar in een karretje en
   gebruikt `idle`, `sad` en `cheer`, nooit `run` (`mijnkar-course.js:39, 69, 115, 126`,
   `mijnkar-draw.js:54`, hoogte 72). Lopen zie je in Sterrenjacht (`sterren-world.js:77`) en
   in de Sprint (`sprint-runners.js:40`). Neem die twee.
3. **De maat klopt niet met de lijst.** De proef gebruikt 120 × 230, het partyspel-voorstel
   128 × 224 met `footY` 216. Kies één stel vóór de proef, anders meet je de verkeerde strip.

**Is ze zo klein mogelijk? Bijna.**

- Het portret van 512 px is voor geen van de vier criteria nodig. Wel heeft de kaart van de
  speler een plaatje nodig (`characters.js:17`, `sprint-hud.js:18`): één beeld uit de strip
  opslaan als `img/proef.png` is genoeg.
- "Eén regel in `characters.js`" klopt; `game.js:139` laadt de strips dan vanzelf.
- Lokaal renderen maakt stap 3 eenvoudiger: acht losse beelden, plakken met `ffmpeg` of
  `cwebp` (beide aanwezig; Pillow niet). De truc met acht kopieën is alleen nodig op de
  gehoste route. Wil je die route toch weten, meet dan apart of een strip van 16 beelden
  (3840 px) binnen de tijd past; de proef meet alleen 8.
- Eén ding ontbreekt in "wat je moet zien": de strip heeft echte doorzichtigheid
  (`film_transparent`). Het stuk noemt zelf dat dit niet is nagegaan.

**Proeffiguur.** "Een rond robotje met een antenne" is een eigen, neutraal ontwerp: goed.
Houd het zo: geen ontwerp van de klas en niets dat op een bestaande figuur lijkt.

**Plek in de volgorde.** De proef hoort vóór de les met de klas. Valt ze tegen, dan worden de
figuren in code getekend en gelden de eisen "rechtop, één skelet" niet. Het partyspel-voorstel
noemt de proef nu niet.

## Verschillen met het partyspel-voorstel

1. Maten en aantallen: 120 × 230 en 544 beelden hier, 128 × 224 en 536 daar.
2. Kaarten, thumbnail, deelbeeld, ster en trapachtergrond: hier uit de Blender-scène, daar als
   schermafdruk van het spel en in code. De versie van het voorstel is beter: ze volgt de
   eigen regel van dit stuk ("thumbnail en spel horen hetzelfde te laten zien") en vraagt geen
   extra scène.
3. GLB voor de sprint: hier "niet doen", daar punt 14 "later". Schrappen daar.
