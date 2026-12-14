// Spellen: sleutel (= deep link #sleutel) → titel, iframe-bron (null = React-component),
// accentkleur, thumbnail in public/thumbs/ en optioneel een stille loop-video.

export const GAMES = {
  marioparty: {
    title: 'Mario Party', src: '/marioparty/index.html', accent: '#e53935', video: '/video/marioparty.mp4',
    blurb: 'Kies je karakter, win de sprint en krijg sterren van Toad. Wie verliest, zakt een trede op de stenen trap. Vijf rondes, met 1 of 2 spelers.',
    controls: [['Speler 1', 'Spatie'], ['Speler 2', 'Pijltje omhoog']],
    howto: 'Vijf rondes. Ram zo snel je kan in de sprint. De winnaar krijgt twee sterren van Toad; wie verliest, zakt een trede op de trap.',
  },
  mijnleven: {
    title: 'Mijn Leven', src: '/mijnleven/index.html', accent: '#c2419a',
    blurb: 'Een huis met acht kamers. Kleed je aan, ga naar de kapper, kook voor je gezin en verdien sterren voor de winkel.',
    controls: [['Muis of vinger', 'Klik of tik']],
    howto: 'Kies een kamer in het huis. Maak af wat de kamer vraagt en druk op Klaar: dan krijg je sterren voor de winkel. Na drie kamers kun je gaan slapen en begint een nieuwe dag. Alles wordt bewaard op je eigen apparaat.',
  },
  tiktakboombom: {
    title: 'Tiktak Boom Bom', src: '/tiktakboombom/index.html', accent: '#e53935',
    blurb: 'De bom gaat rond in de kring en knippert steeds sneller. Geef hem snel door, maar pas als hij echt bij je is. Ontploft hij bij jou, of terwijl hij naar je toe vliegt? Dan lig je eruit. De laatste die overblijft wint!',
    controls: [['Pijltje naar rechts', 'Bom doorgeven (1 speler)'], ['A, G, spatie, L of →', 'Elke speler heeft een eigen toets (A, G, spatie, L of →); het startscherm laat zien welke'], ['Tablet', 'Tik bij je eigen poppetje']],
    howto: 'Kies 1 tot 5 spelers; op het startscherm zie je wie welke toets heeft. Wacht tot de bom in je handen is en geef hem dan meteen door. Druk je te vroeg, dan laat je hem vallen.',
  },
  sterrensprong: {
    title: 'Sterrensprong', src: '/sterrensprong/index.html', accent: '#ffc93c',
    blurb: 'Jouw lantaarn rent vanzelf door een 3D-nachtstad. Spring over punten, doornen en torens en haal alle vier de werelden tot 100%. In de Woestijnoase zet je met lampen gouden en blauwe bruggen aan. Kies je eigen kleuren!',
    controls: [['Springen', 'Spatie, pijltje omhoog of klik'], ['Tablet', 'Tik op het scherm']],
    howto: 'Eén knop: springen. Vasthouden blijft springen. In een ring druk je nog een keer. Bots je, dan ga je terug naar je laatste gouden checkpoint en zie je de hoeveelste poging het is. Haal je de wereld, dan zie je in hoeveel pogingen. Alle werelden zijn meteen te spelen. In de Woestijnoase is alleen de kleur van de laatste lamp vast: spring of vlieg door een lamp om zijn kleur aan te zetten.',
  },
  schelpkristal: {
    title: 'Zoek Schelp Kristal', src: '/schelpkristal/index.html', accent: '#ff8ac8',
    blurb: "Kies je prinses en loop 's avonds met je lantaarn over het strand. Zoek schelpen en kristallen die glinsteren, douche het zand eraf en kies jurken, kronen, kettingen en schoenen in alle kleuren.",
    controls: [['Lopen', 'Pijltjes of WASD'], ['Tablet', 'Houd je vinger waar de prinses heen moet'], ['Douche en kleedhokje', 'Klik of tik, sleep']],
    howto: 'Zoek op het strand alle schelpen en kristallen: alleen wat in het licht van je lantaarn ligt zie je goed. Met wat je vindt speel je in het kleedhokje nieuwe jurken, kronen, kettingen en schoenen vrij.',
  },
  fladder: {
    title: 'Fladder over Gouda', src: '/fladder/index.html', accent: '#ffd43b',
    blurb: 'Help het musje over Gouda! Fladder tussen de torens van Goudse kaas door en haal zoveel mogelijk punten. Na elke 10 punten wordt het avond, nacht of ochtend.',
    controls: [['Fladderen', 'Spatie, pijltje omhoog of klik'], ['Tablet', 'Tik op het scherm']],
    howto: 'Eén knop: fladderen. Het musje valt vanzelf, dus tik op tijd. Elke kaastoren waar je langs vliegt is een punt. Je beste score wordt bewaard op je eigen apparaat.',
  },
  outmatch: {
    title: 'OutMatch', src: '/outmatch/index.html', accent: '#e03131',
    blurb: 'Voetbal 3 tegen 3 in een kooi op een dak in de avondstad. De bal kaatst tegen de muren, er is geen buitenspel. Pass, lob, tackel en scoor langs de keeper!',
    controls: [['Lopen en sprinten', 'WASD en Shift'], ['Schieten', 'F vasthouden en loslaten'], ['Pass, lob, tackle', 'Spatie, R en E'], ['Om de bal roepen', 'Q']],
    howto: 'Jij bent de speler met P1 en speelt samen met twee computerspelers tegen drie anderen. Houd F langer vast voor een harder schot. Druk Q en je teamgenoot passt naar je. Op een tablet loop je met de joystick links en speel je met de knoppen rechts.',
  },
  fightnight: {
    title: 'Fight Night', src: '/fightnight.html', accent: '#FAC775', video: '/video/fightnight.mp4',
    blurb: "Een knokspel in een echte boksarena: kies je vechter, doe de warming-up en versla je tegenstander met jabs, combo's en knock-outs.",
  },
  // Externe deploy (eigen repo: hajj-simulator-3d), via iframe ingeladen
  hajj: {
    title: 'Hajj Simulator 3D', src: 'https://hajj-simulator-3d.vercel.app', accent: '#d4af37', video: '/video/hajj.mp4',
    blurb: 'Beleef de hele bedevaart naar Mekka: van de intentie thuis tot de Tawaf, Arafat, Mina en het bezoek aan Medina. Met fotorealistische 3D-modellen.',
  },
  fifaultimate: { title: 'Fifa Ultimate', src: '/fifaultimate.html', accent: '#c8960a' },
  sonicultimate: { title: 'Sonic Ultimate', src: '/sonicultimate.html', accent: '#00ccff' },
  stuntracer: { title: 'Stunt Racer', src: '/stuntracer.html', accent: '#ff6600' },
  grannyhorrorgame: { title: "Granny's Nightmare", src: '/grannyhorrorgame.html', accent: '#ff2200' },
  turborace: { title: 'Turbo Race', src: '/turborace.html', accent: '#ff9933' },
  basketballislam: { title: 'Basketball Islam', src: '/basketballislam.html', accent: '#FDB927' },
  kickoff3d: { title: 'Voetbal Legends', src: '/kickoff3d.html', accent: '#ffd700' },
  mijncraft: { title: 'MijnCraft', src: '/mijncraft.html', accent: '#6FFFA0' },
  bananastorm: { title: 'Banana Storm Survivor', src: '/bananastorm.html', accent: '#8c9eff' },
  bananastorm2: { title: 'Banana Storm Survivor V2', src: '/bananastorm2.html', accent: '#8c9eff', thumb: 'bananastorm' },
  vicecity: { title: 'Vice City Racing 3D', src: '/vicecity.html', accent: '#ff00ff' },
  vicecity2: { title: 'Vice City Racing 3D V2', src: '/vicecity2.html', accent: '#ff00ff', thumb: 'vicecity' },
  game: { title: 'سباق السلام', src: null, accent: '#d4af37' },
  penalty: { title: 'Penalty Shooters Pro', src: '/penalty.html', accent: '#4caf50' },
  autospel: { title: 'Auto Spel met Islam Vragen', src: '/autospel.html', accent: '#f5576c' },
  autospel2: { title: 'Auto Spel V2', src: '/autospel2.html', accent: '#f5576c', thumb: 'autospel' },
  turboracer: { title: 'Turbo Racer 3D', src: '/turboracer.html', accent: '#00ff88' },
  turboracer2: { title: 'Turbo Racer 3D V2', src: '/turboracer2.html', accent: '#00ff88', thumb: 'turboracer' },
  mariospel: { title: 'Mario-achtig Spel', src: '/mariospel.html', accent: '#e52521' },
  mariospel2: { title: 'Mario-achtig Spel V2', src: '/mariospel2.html', accent: '#e52521' },
};

export const thumbOf = (key) => `/thumbs/${GAMES[key].thumb || key}.webp`;
