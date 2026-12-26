# Lakes of Legends, a tribute

A MUD in the spirit of Legends of the Lakes, written from scratch. It uses none of the original game's
code or areas, nor any DikuMUD, Merc or Envy code.

## Play alone
Open `index.html` in Chrome or Edge. Keep the other `.js` files beside it. The first time, choose a folder for your
save file; new versions of the game keep using it. Opened this way, Victoria uses her own written lines; on claude.ai
she can also answer through Claude.

## Run it for friends
You need Node.js 18 or newer, and nothing else.

    node server.js                 # port 3456, as in the old days
    PORT=4000 XP_RATE=2 node server.js

Players connect with any MUD client, or `telnet <your address> 3456`.
Characters are saved in `players/`, one file each, with hashed passwords. Back that folder up.
The server sends colour and block art, so set your MUD client to UTF-8. `art off` turns pictures off.
Victoria is there too, with her written lines.
Telnet is not encrypted, so tell players to choose a password they use nowhere else.
Browser characters and server characters are separate.

## Shortcuts
Skills answer to their initials: `mt` is mind thrust. `alias zap cast mind thrust` makes your own,
`alias` lists them, `unalias zap` removes one. Chain commands with a semicolon.

## Victoria and Jack
Victoria is the Banshee Queen, and still a cleric who blesses you for good, heals you by herself and talks: `v hello`, `v heal me`, `v wait here`.
Her healing comes out of a limited supply, her grace, that only returns between fights.
`astral` lists every place she can teleport you to, `astral forge` goes there.
Jack is a Boerenfox, a small farm terrier, and he talks. He takes some of the blows meant for you. He cannot die, but he faints: `pray` for a minute to wake him.
Their lines and characters are in `victoria.js`.

In the browser, F1 to F10 command Victoria and Jack.

## Quests
`quest` offers three: a hunt, and two out of riddles, mysteries, treasure hunts and tales with choices. Answer with a
number. They are paid wherever you are. Small surprises turn up on the road, and Quill plays `dice` in the tavern.
Bosses announce a great blow: `brace`, or `b`.

## What came from the old games
From the old listings of Legends of the Lakes: 1,001 levels, one class to level 100 and then single or
dual class, quest ranks from Champion at 164 to Legend, a battlefield without loss, clans, saved gear.
From Chaos MUD: a class weapon that grows by melding orbs won on quests.
Everything else (races, skills, places, creatures, the names of the middle ranks) is invented.

## Change it
- `world.js` holds every room, creature and boss. Add a line to add a room.
- `help.js` holds the help pages. They read their numbers from the game, so they follow your changes.
- `art.js` draws every picture in 16 colours. `victoria.js` holds Victoria and Jack.
- `glow.js` turns the pictures in the browser into moving dots of light on the graphics card (WebGL): the logo, and sculpted heads for every race and class, Victoria and Jack. Foes are sculpted from their entry in the art.js `F` table (shape, colour, eyes, mouth, extras), so a new foe there gets a 3D head by itself. Weapons are art.js pictures brought to life. Without WebGL the page shows art.js as it is; telnet always does. The engine reports blows in `p.hits` when a page sets it to an array.
  Its programs are prepared at the start, behind the progress bar (`ALL`, `preload`). Keep a creature's shape in one place in a shader: Windows copies it into every place that asks for it, and preparing it then takes many times longer.
- `quests.js` holds the riddles, mysteries, tales, surprises and dice. The top of the file explains how a scene is written.
- `forsaken.js` holds the Forsaken (Death's riddles, their answers and hints, the minute of contemplation), Penance and Psychic Scream.
- `disk.js` keeps characters in a save file in a folder you choose, when the game is opened as a file. `node build-local.js` puts the whole game in one file, handy to send to somebody.
- `shop.js` holds Victoria's shop: beads, prices and the surprise box.
- `weapons.js` holds the six weapons of Eternal Chaos: their names, their lore and how they are drawn.
- `engine.js` starts with races, classes, skills and ranks. `F` holds the balance formulas,
  and `DAMAGE` the ladder of damage words up to CHAOTIC.
- `node test/features.js`, `node test/server.js` and `node test/play.js mage thief elf 1` check it.
  The last one is a bot that plays from level 1 to Legend. `node test/probe.js` measures fights.
