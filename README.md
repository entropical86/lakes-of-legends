![Lakes of Legends](docs/img/logo.jpg)

# Lakes of Legends

**Thirteen lakes. A thousand and one levels. One eternal weapon. Victoria, who has opinions. And Jack, who is a dog.**

Lakes of Legends is a text adventure in the spirit of the 1990s MUDs, the online worlds you explored by typing. You still type `kill rat`. But now the lake glows under an aurora, your weapon is on fire, and a small farm dog is telling you about his career.

It is free, it runs in your browser, and there is nothing to install.

[**Command guide**](docs/COMMANDS.md) · [Play](#play) · [Run it for friends](#run-it-for-friends) · [How it is built](docs/DEVELOPING.md)

## One weapon. For ever. And it is hungry.

![The six weapons of Eternal Chaos](docs/img/weapons.jpg)

You get one weapon on your first day, and you will never hold another. It starts out asleep, and it looks like junk. Then you feed it an orb of chaos, and something very old opens its eyes.

Every orb you **meld** into it makes it stronger and changes how it looks and fights:

| Orb | Your weapon | And you |
| --- | --- | --- |
| Crimson | burns | hit harder |
| Azure | is wrapped in living water | win back mana with every hit |
| Verdant | is overgrown with vines that flower | win back health with every hit |
| Golden | is banded with gold and written with runes | land more critical hits |
| Umbral | trails violet shadow, and the shadow has eyes | strike extra blows |

Mix the colours as you like. Now and then a meld surges and counts twice. Over a hundred ranks your weapon goes from Waking to Restless, Howling, Sundering and at last **Apocalyptic**.

Each class has its own: the Warrior's Greatsword, the Thief's Twin Daggers, the Cleric's Warhammer, the Mage's Grimoire, the Psionicist's Staff and the Lakewarden's Trident.

## From "tickle" to CHAOTIC

![A Psionicist hits a whole room at once, for CHAOTIC damage](docs/img/chaotic.jpg)

Your first blow will *tickle* a rat. Years of melding later you will MUTILATE, OBLITERATE and DISINTEGRATE, and one day a single thought will roll through the room and do **CHAOTIC** damage: 40,000 or more in one hit.

## You are never alone

- **Victoria** is the Wailing Queen, a healer, and a merchant with a shop in her handbag. She drowned once, and got a crown out of it. She patches you up in fights, teleports you anywhere, and answers when you talk to her.
- **Jack** is a small farm terrier with a halo. He throws himself in front of blows meant for you, sniffs out treasure, and never stops talking. He cannot die, but he does faint.

## What else is in it

- **Quests that are more than killing:** riddles, thefts to solve, treasure hunts, and tales in which you decide what happens.
- **Six classes and seven races.** At level 100 you master your class or learn a second one. The Unliving cannot die: Death asks them a riddle instead.
- **Thirteen lakes, each with its master.** Bosses draw back for a great blow, and you have four seconds to brace.
- **Moving pictures** made of glowing dots, for every hero, creature and weapon.
- **Easy on your hands.** The numpad walks, `mt` casts mind thrust, and you can make your own shortcuts.

## Play

1. Download this repository: the green **Code** button, then **Download ZIP**. Unpack it.
2. Open `index.html` in Chrome or Edge on a computer.
3. Choose a folder for your save file, a name, a race and a class.

Then type these, one at a time:

```
quest
astral reedmarsh
kill rat
hint
```

`hint` always knows what to do next. The [command guide](docs/COMMANDS.md) has everything else.

## Run it for friends

The same game also runs as a real MUD that friends join over telnet, with groups, clans and duels. You need Node.js 18 or newer, and nothing else.

```
node server.js                          # port 3456, as in the old days
PORT=4000 XP_RATE=2 node server.js      # another port, twice the experience
```

Players connect with any MUD client, or with `telnet <your address> 3456`.

- Characters are saved in `players/`, one file each, with hashed passwords. Back that folder up. `PLAYERS=<folder>` puts them somewhere else.
- Telnet is not encrypted, so ask players to choose a password they use nowhere else.
- Set your MUD client to UTF-8 to see the pictures, or type `art off`.
- Characters in the browser and on the server are separate.

## Where it comes from

This is a tribute to Legends of the Lakes, written from scratch. It uses none of the original game's code or areas, nor any DikuMUD, Merc or Envy code.

From the old listings of Legends of the Lakes: 1,001 levels, one class to level 100 and then single or
dual class, quest ranks from Champion at 164 to Legend, a battlefield without loss, clans, saved gear.
From Chaos MUD: a class weapon that grows by melding orbs won on quests.
Everything else (races, skills, places, creatures, the names of the middle ranks) is invented.

## Change it

Rooms, creatures, riddles and prices are all in plain files that are easy to edit. [How the game is built](docs/DEVELOPING.md) shows where everything is and how to test it.
