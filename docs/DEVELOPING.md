# How the game is built

Plain JavaScript, with no libraries and nothing to install. The same engine runs in the browser and in the telnet server.

## The files

- `world.js` holds every room, creature and boss. Add a line to add a room.
- `help.js` holds the help pages. They read their numbers from the game, so they follow your changes.
- `art.js` draws every picture in 16 colours. `victoria.js` holds Victoria and Jack.
- `glow.js` turns the pictures in the browser into moving dots of light on the graphics card (WebGL): the logo, and sculpted heads for every race and class, Victoria and Jack. Foes are sculpted from their entry in the art.js `F` table (shape, colour, eyes, mouth, extras), so a new foe there gets a 3D head by itself. Weapons are art.js pictures brought to life. Telnet shows art.js as it is. The engine reports blows in `p.hits` when a page sets it to an array.
  Its programs are prepared at the start, behind the progress bar (`ALL`, `preload`). Keep a creature's shape in one place in a shader: Windows copies it into every place that asks for it, and preparing it then takes many times longer.
- `book.js` is the flipbook: every head in seven positions, the logo and the scream, made beforehand from `glow.js`. The page uses it when there is no graphics card, when the card is old or slow, and for a day after the card stopped. After a change to faces, races, classes or `glow.js`, run `node test/book.js` (needs Playwright). To choose yourself, set `lakes.pictures` in localStorage to `live` or `book`.
- `quests.js` holds the riddles, mysteries, tales, surprises and dice. The top of the file explains how a scene is written.
- `unliving.js` holds the Unliving (Death's riddles, their answers and hints, the minute of contemplation), Penance and the Banshee Scream.
- `disk.js` keeps characters in a save file in a folder you choose, when the game is opened as a file. `node build-local.js` puts the whole game in one file, handy to send to somebody.
- `shop.js` holds Victoria's shop: beads, prices and the surprise box.
- `weapons.js` holds the six weapons of Eternal Chaos: their names, their lore and how they are drawn.
- `gear.js` draws the twelve kinds of armour for the equipment screen. The first word of a name (`STUFF`) chooses the metal. `gearOf` in `engine.js` collects what the screen shows.
- `site/` is the website. It runs the game's own files, so it follows your changes by itself. `node site/build.js` puts it together in `dist/`, with the game in `dist/play/`, and GitHub publishes that after every change to main. After a change to faces, names or the game screen, run `node site/capture.js` (needs Playwright) for new still pictures.
- `mobile/` is the version for phones: a screen of its own (`index.html`, `style.css`, `app.js`) around the same game files, which `site/build.js` puts next to it. So new rooms, foes and rules appear there by themselves, but a change to the screen in the main `index.html` does not. Look there too when the engine sends a new kind of picture, or `view()` changes.
  It keeps its characters under a name of their own in localStorage (`lakes.mobile.v1`) and only reads those of the PC version. `qr.js` draws the scan code that carries a character from the PC to the phone. `sw.js` keeps the game on the phone for playing without internet, and brings in new versions whole.
  To try it: `node site/build.js`, and serve `dist/` over http.
- `engine.js` starts with races, classes, skills and ranks. `F` holds the balance formulas,
  and `DAMAGE` the ladder of damage words up to CHAOTIC.

## The tests

- `node test/mobile.js` plays the mobile version on twelve phone sizes, moves a character by scan code, and switches the internet off (needs Playwright). `SHOTS=<folder>` saves what it sees.
- `node test/guide.js` checks that the [command guide](COMMANDS.md) names every command, short form, skill, lake and F key. Run it after you add one.
- `node test/features.js`, `node test/server.js` and `node test/play.js mage thief elf 1` check it.
  The last one is a bot that plays from level 1 to Legend. `node test/probe.js` measures fights.
