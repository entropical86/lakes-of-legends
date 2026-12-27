# Command guide

Every command, short form, key and skill in Lakes of Legends. The game has its own help too: type `help`, or `help` and any word.

New here? You only need six things to start: `quest`, `astral reedmarsh`, `n` `s` `e` `w`, `kill rat`, `rest` and `hint`. When you are lost, `hint` always knows the next step.

**Contents**

- [How typing works](#how-typing-works)
- [Moving and looking](#moving-and-looking)
- [Fighting](#fighting)
- [Skills](#skills)
- [Your character](#your-character)
- [Gear and your weapon](#gear-and-your-weapon)
- [Shopping](#shopping)
- [Quests](#quests)
- [Victoria](#victoria)
- [Jack](#jack)
- [When the Unliving fall](#when-the-unliving-fall)
- [The Battlefield, dice and hired help](#the-battlefield-dice-and-hired-help)
- [Talking and playing together](#talking-and-playing-together)
- [Shortcuts and settings](#shortcuts-and-settings)
- [Keys and buttons in the browser](#keys-and-buttons-in-the-browser)
- [Playing over telnet](#playing-over-telnet)
- [Every short form](#every-short-form)
- [Skills of every class](#skills-of-every-class)
- [The lakes](#the-lakes)

## How typing works

Words between `<` and `>` are yours to fill in. Capitals never matter.

| You want to | Do this | Example |
| --- | --- | --- |
| Shorten a command | Type its first letters, two or more | `inv`, `sco`, `con rat` |
| Shorten a skill | Type the first letter of each word | `mt` is `mind thrust` |
| Name something | Any part of its name will do | `kill rat` |
| Pick the second one | Put a number and a dot in front | `kill 2.rat` |
| Do several things | Put semicolons between them, ten at most | `astral forge;meld all` |
| Answer a question | Type the number, or `0` for "not now" | `2` |
| Make your own word | Use `alias` | `alias zap cast mind thrust` |

If letters could mean two things: in a fight, the initials of a skill always win. Outside a fight, full commands and [short forms](#every-short-form) win, then skill initials, then shortened commands. So a Mage who types `ma` casts mage armour; type `map` for the map.

## Moving and looking

| Command | What it does | Also |
| --- | --- | --- |
| `north` `south` `east` `west` `up` `down` | Walk | `n` `s` `e` `w` `u` `d` |
| `look` | Look around | `l` |
| `look <who>` | Look at a creature, or at a player and what they wear | `l rat` |
| `map` | Draw a map of this lake | |
| `scan` | See who is around you, up to three places away in every direction | |
| `areas` | List all lakes and their levels | |
| `astral` | List every place Victoria can take you | `tp`, `teleport` |
| `astral <place>` | Go there at once, for free, from anywhere | `astral reedmarsh` |
| `recall` | Return to Eagle Plaza, for free, from anywhere | `rec` |
| `travel <lake>` | Take the ferry from any dock. `travel town` goes home | `ferry` |

**Where `astral` goes**

- **In town:** `plaza`, `temple`, `shop`, `forge`, `tavern`, `hall`, `battlefield`, `dock`, `netmenders`, `lanterns`, `pebbles`, `boathouse`.
- **To a lake:** its short name, listed under [The lakes](#the-lakes). A lake opens five levels below its lowest level.
- **Back to somewhere:** any place you have already walked to, such as `astral heron shallows`.

You cannot use `recall`, `travel` or `astral` in a fight, and `astral` needs Victoria with you.

## Fighting

| Command | What it does | Also |
| --- | --- | --- |
| `kill <who>` | Attack. After that you strike by yourself, every two seconds | `k`, `attack` |
| `<skill>` | Use a skill. In a fight it hits the foe you are fighting | `mt` |
| `<skill> <who>` | Start a fight with a skill | `mt rat` |
| `consider <who>` | Judge how hard a creature is before you attack | `con` |
| `brace` | Get ready for the great blow of a boss | `b` |
| `quaff` | Drink a healing potion: 40% of your health | `drink` |
| `flee` | Run away. Works three times in four | |
| `rest` | Sit down and heal faster | |
| `sleep` | Heal fastest of all | |
| `stand` | Get up. Walking does this too | `st`, `wake` |
| `wimpy <percent>` | Warn you below this much health. It does not flee for you. `wimpy 0` switches it off | |

Skills typed too fast wait their turn, up to four in line.

**The tags behind a name** tell you how a creature measures up to you:

| Tag | Meaning |
| --- | --- |
| `[WORTHLESS]` | It teaches you nothing any more |
| `[EASY]` | You will win |
| `[HARD]` | Bring potions |
| `[SUICIDE]` | Do not |

Creatures shown in red attack first.

**Great blows.** When a boss draws back, you have four seconds. `brace` cuts the blow to less than a quarter, and your next hit is half as strong again. Stunning the boss stops it completely.

**CHAOTIC damage.** Every blow has a word, from "tickle" and "scratch" through ANNIHILATE and DISINTEGRATE up to CHAOTIC, for 40,000 or more in one hit. `help damage` shows the whole ladder and where you stand on it.

## Skills

| Command | What it does | Also |
| --- | --- | --- |
| `skills` | List your skills, with their levels and short forms | `cast` alone |
| `cast <skill> [who]` | Use a skill. You can leave the word `cast` out | `c`, `use` |
| `affects` | Show what is strengthening you, and for how long | `aff` |
| `help <skill>` | Exact numbers for one skill | `help mt` |

Skills are learned by themselves when you reach their level. Healing skills also work on friends: `cure anna`. All of them are listed under [Skills of every class](#skills-of-every-class).

## Your character

| Command | What it does | Also |
| --- | --- | --- |
| `score` | Everything about your character | `sc`, `stats` |
| `hint` | What to do next | |
| `rank` | See your next rank, or claim it in the Hall of Legends | |
| `choose single` | At level 100: master your class, for 20% more damage and 15% more health | |
| `choose dual <class>` | At level 100: learn every skill of a second class | |
| `reborn <race> [male or female]` | Become somebody else and keep all you earned. Free, at any time outside a fight | `reborn Elf female` |
| `title <words>` | Words shown after your name. `title` alone removes them | |

The choice at level 100 cannot be undone.

**Races:** Human, Elf, Dwarf, Halfling, Troll, Lakeborn, Unliving.
**Classes:** Warrior, Thief, Cleric, Mage, Psionicist, Lakewarden.

## Gear and your weapon

| Command | What it does | Also |
| --- | --- | --- |
| `inventory` | What you carry | `i`, `inv` |
| `equipment`, or `look self` | Your whole outfit on one big screen: a picture of every piece, how good it is, and what to replace | `eq` |
| `wear all` | Put on the best of everything you carry | `wear best` |
| `wear <item>` | Put one thing on | `wield`, `hold` |
| `remove <item>` | Take something off | |
| `get all`, or `get <item>` | Pick things up | |
| `drop <item>` | Put something down. It stays for five minutes | |
| `autoloot` | Switch automatic pick-up on or off | |

You have one weapon for your whole life, a weapon of Eternal Chaos. It grows by eating orbs of chaos.

| Command | What it does | Also |
| --- | --- | --- |
| `weapon` | Look at your weapon | `staff`, `sword`, `greatsword`, `daggers`, `hammer`, `warhammer`, `grimoire`, `trident` |
| `orbs` | Count your orbs, and see what the next meld costs | |
| `meld` | Choose which colour to feed it | |
| `meld <colour>` | Feed it one colour | `meld crimson` |
| `meld all` | Feed it as much as it can take | |
| `transmute <colour>` | Turn your other orbs into this colour, two for one | |

| Colour | What it gives |
| --- | --- |
| `crimson` | More damage |
| `azure` | Mana back as you hit |
| `verdant` | Health back as you hit |
| `golden` | More critical hits |
| `umbral` | Extra swings |

Melding works anywhere outside a fight. At the Chaos Forge a meld counts double more often.

## Shopping

Victoria carries a shop in her handbag, so you can buy and sell almost anywhere.

| Command | What it does | Also |
| --- | --- | --- |
| `shop` | Open Victoria's bag and choose with numbers | `bag`, `store`, `market`, `beads` |
| `list` | At Tarn & Daughter: see what they sell. Anywhere else: the same as `shop` | |
| `buy <thing>` | Buy something by name | |
| `sell all` | Sell what you do not need. It keeps anything better than what you wear | |
| `sell <item>` | Sell one thing | |

**What you can buy**

| Type | What you get |
| --- | --- |
| `buy 5 potions` | Healing potions. You can carry twenty |
| `buy outfit` | Plain new armour for every slot that has fallen behind |
| `buy helm` | One plain piece. Any slot works |
| `buy fine helm`, `buy rare helm` | A better piece, with one power |
| `buy epic helm of might` | The best, with two powers. You choose the first |
| `buy 3 crimson orbs` | Orbs of chaos, in any colour |
| `buy bead of strength` | A bead that makes you stronger for ever |
| `buy sausage` | Heals Jack, who then bites half as hard again for 40 fights |
| `buy candle` | Fills up Victoria's grace |
| `buy surprise` | A box. Anything could be in it |

- **Slots:** `shield`, `head`, `body`, `arms`, `hands`, `waist`, `legs`, `feet`, `cloak`, `neck`, `finger`, `light`. Names such as `helm`, `boots` and `ring` work too.
- **Powers:** `might` (damage), `vigour` (health), `wells` (mana), `needles` (critical hits), `wards` (protection).
- **Beads:** `strength` (damage), `life` (health), `spirit` (mana), `mercy` (Victoria heals better), `fortune` (gold).

## Quests

| Command | What it does | Also |
| --- | --- | --- |
| `quest` | Choose one of three quests, or see and continue the one you have | `q` |
| `quest abandon` | Drop your quest, for free | |
| `quest buy` | In the Hall of Legends: see what quest points buy | |
| `quest buy orb` | A random orb of chaos | |
| `quest buy might`, `quest buy vigour` | 1% more damage or health, for ever | |
| `clues` | In a mystery: your notebook and the suspects | |
| `accuse`, or `accuse <who>` | In a mystery: name the thief, once, after hearing three witnesses or more | |
| `dig` | In a treasure hunt: dig here | |

You are paid the moment you finish, wherever you are.

| Kind | How it works |
| --- | --- |
| Hunt | Defeat a few creatures of one kind, or a lake boss |
| Riddles | Give three right answers by number. Victoria can strike out two wrong ones |
| Mystery | Hear the witnesses in town, compare the suspects, accuse |
| Treasure hunt | Find the place the clue describes. Jack says "warmer" or "colder" |
| Tale | A story in which you decide what happens, by number |

## Victoria

Victoria is a Cleric, a merchant and the Wailing Queen. She heals you by herself in fights, blesses you for good, and answers when you talk to her with `v` and anything you like.

| Type | What she does |
| --- | --- |
| `victoria` | Tells you where she is, and how close you two are |
| `v <anything>` | Talks with you |
| `v heal me` | Heals you: 40% of your health, or 15% in a fight |
| `v scream` | In a real fight: her Banshee Scream sends every foe running for ten seconds |
| `v take me to the forge` | Teleports you, like `astral` |
| `v what do you sell?` | Opens her shop |
| `v buy 2 potions` | Sells you something by name |
| `v sell my stuff` | Buys what you do not need |
| `v what now?` | Gives you advice |
| `v how do I meld?` | Points you to the right help page |
| `v wait here` | Goes to the temple and waits |
| `v come` | Joins you again |
| `v be quiet` | Speaks only when spoken to |
| `v talk more` | Chatters freely |

You can also write `vic` or `ask` instead of `v`. Her healing in fights, called Penance, comes out of a supply called grace. It returns between fights, and faster while you rest.

## Jack

Jack is a small farm dog, and he talks. He takes blows meant for you, lands the killing blow when something is nearly dead, runs through everything when you use an area skill, and finds things. He bites hardest right after you use a skill, and `brace` protects him too.

| Type | What happens |
| --- | --- |
| `jack` | See how he is |
| `j <anything>` | Talk to him |
| `pray` | When he has fainted: kneel beside him for one minute and he wakes. Also `revive`, `resurrect` |

If you walk away or stand up, the prayer goes on later from where you were.

## When the Unliving fall

The Unliving cannot die. Death asks them a riddle instead.

| Type | What happens |
| --- | --- |
| *your answer* | Try as often as you like. A wrong answer costs nothing |
| `Victoria, help me please` | A hint from Victoria. `v` or `help` works too |
| `Jack, help me please` | A hint from Jack. `j` works too |
| `another riddle` | A different riddle. Also `skip` or `pass` |
| `repeat` | Hear the riddle again. Also `look` or `riddle` |

After the right answer you sit for one minute and think about why you exist. If a thought comes up, type it. Then you rise.

Everybody else simply wakes in the temple, and loses only a little progress towards the next level.

## The Battlefield, dice and hired help

| Command | Where | What it does |
| --- | --- | --- |
| `challenge` or `arena` | Battlefield Gate | Fight a gladiator of your level for quest points |
| `kill <player>` | Battlefield Gate | Duel another player. It is the only place where you can |
| `dice` | The tavern | Play twenty-one against Quill, for gold |
| `hire` | The tavern | See who is looking for work |
| `hire shieldmate` | The tavern | Brann takes a third of the blows meant for you |
| `hire healer` | The tavern | Oona heals you a little every round |
| `hire sellsword` | The tavern | Quill fights beside you |

Hired help stays for 40 fights. You lose nothing on the Battlefield except your winning streak.

## Talking and playing together

These matter most on a shared [telnet server](#playing-over-telnet). In the browser you play with Victoria and Jack.

| Command | What it does | Also |
| --- | --- | --- |
| `say <words>` | Speak to the room | `'hello` |
| `tell <player> <words>` | Speak to one player in private | |
| `reply <words>` | Answer the last tell | |
| `gossip <words>` | Speak to everyone | `gos`, `goss`, `chat` |
| `emote <action>` | Act something out | `emote skips a stone` |
| `who` | List the players who are on | |
| `follow <player>` | Walk along with somebody. `follow` alone stops | |
| `group <player>` | Share fights with somebody who follows you | |
| `group` | See how your group is doing | |
| `gtell <words>` | Speak to your group | `gt` |
| `clan` | See your clan | |
| `clan create <name>` | Found a clan, for 5,000 gold | |
| `clan invite <player>` | Invite somebody | |
| `clan accept` | Join the clan that invited you | |
| `clan leave` | Leave your clan | |
| `clantalk <words>` | Speak to your clan | `ct` |

**Gestures:** `smile`, `bow`, `laugh`, `dance`, `wave`, `nod`, `hug`, `cheer`, `shrug`, `cry`.

## Shortcuts and settings

| Command | What it does |
| --- | --- |
| `alias` | List your shortcuts |
| `alias <word> <commands>` | Make one, such as `alias go kill rat;kick` |
| `alias <word>` | See what one does |
| `unalias <word>` | Remove one |
| `art on`, `art off` | Show or hide the pictures |
| `help` | List all help pages. Also `?` |
| `help <anything>` | Open a page about a command, skill, race, class, lake or creature |
| `help commands` | A list of all commands, inside the game |
| `save` | Save now. The game also saves you every minute |
| `quit` | Save and leave |

A shortcut is one word of up to twelve letters and digits. You can have forty. What you type after it is added at the end, so with `alias zap cast mind thrust`, `zap rat` attacks the rat.

## Keys and buttons in the browser

You never have to click first. While the text field is empty, the numpad walks. Any letter starts typing.

| Key | What it does |
| --- | --- |
| Numpad 8, 2, 4, 6 | Walk north, south, west, east |
| Numpad 9, 3 | Go up, go down |
| Numpad 5 | Look |
| 1 to 9 | Press the numbered buttons above the text field, or choose an answer |
| F1 | Victoria heals you |
| F2 | Victoria's shop |
| F3 | Astral travel: list all places |
| F4 | Scan |
| F6 | Sell what you do not need |
| F7 | Talk to Victoria: type, then Enter |
| F8 | Ask Victoria for advice |
| F9 | Meld orbs into your weapon |
| F10 | Talk to Jack, or pray for him when he has fainted |
| B, or the space bar | Brace, when a boss draws back |
| Up, Down | What you typed before |
| Page Up, Page Down | Scroll the text |
| Enter | Send |
| Esc | Clear the text field, or stop talking to a companion |

F5 is left alone, because it reloads the page.

**Buttons:** A- and A+ change the size of the text. Help opens a searchable help book. Shortcuts shows your keys and lets you make your own words. Victoria, beside the text field, sends everything you type to her until you press it again. Her panel also has buttons to let her wait or be quiet.

## Playing over telnet

Somebody has to run the server first: see [Run it for friends](../README.md#run-it-for-friends). Then connect with any MUD client, or with `telnet <address> 3456`.

- You give a name of two to fourteen letters and a password of eight characters or more, and choose a race, a gender and a class.
- Every command in this guide works. The numpad, the F keys and the buttons belong to the browser. Most MUD clients let you make your own.
- Questions come with numbers: type `2`, or `0` for "not now".
- Set your client to UTF-8 for the pictures, or type `art off`.
- After thirty minutes without typing you are saved and disconnected.

## Every short form

These work exactly as written, everywhere.

| Command | Short forms |
| --- | --- |
| `affects` | `aff` |
| `astral` | `teleport`, `tp` |
| `brace` | `b` |
| `cast` | `c`, `use` |
| `challenge` | `arena` |
| `clantalk` | `ct` |
| `consider` | `con` |
| `equipment` | `eq` |
| `gossip` | `goss`, `gos`, `chat` |
| `gtell` | `gt` |
| `help` | `?` |
| `inventory` | `i`, `inv` |
| `jack` | `j` |
| `kill` | `k`, `attack` |
| `look` | `l` |
| `pray` | `revive`, `resurrect` |
| `quaff` | `drink` |
| `quest` | `q` |
| `recall` | `rec` |
| `score` | `sc`, `stats` |
| `shop` | `bag`, `store`, `market`, `beads` |
| `stand` | `st`, `wake` |
| `travel` | `ferry` |
| `victoria` | `v`, `vic`, `ask` |
| `weapon` | `staff`, `sword`, `greatsword`, `daggers`, `hammer`, `warhammer`, `grimoire`, `trident` |
| `wear` | `wield`, `hold` |

## Skills of every class

Mana is a share of your full mana. Skills without a short form have only one word, or work by themselves.

### Warrior

Steel, muscle and volume.

| Level | Skill | Short | What it does | Mana |
| ---: | --- | --- | --- | ---: |
| 1 | `kick` |  | damage | 5% |
| 8 | `bash` |  | stuns | 10% |
| 20 | second attack |  | always on, an extra blow |  |
| 35 | `war cry` | `wc` | strengthens you | 15% |
| 55 | `cleave` |  | damage | 12% |
| 80 | third attack |  | always on, an extra blow |  |
| 120 | `shield wall` | `sw` | strengthens you | 18% |
| 220 | `whirlwind` |  | damage | 18% |
| 380 | fourth attack |  | always on, an extra blow |  |
| 600 | `titan strike` | `ts` | damage | 24% |

### Thief

If the fight is fair, somebody made a mistake.

| Level | Skill | Short | What it does | Mana |
| ---: | --- | --- | --- | ---: |
| 1 | `backstab` |  | damage, half as much again as an opener | 8% |
| 8 | `envenom` |  | damage over time | 10% |
| 15 | second attack |  | always on, an extra blow |  |
| 30 | `dirt kick` | `dk` | weakens a foe | 10% |
| 50 | `circle` |  | damage | 11% |
| 90 | `shadow step` | `ss` | strengthens you | 15% |
| 130 | third attack |  | always on, an extra blow |  |
| 240 | `assassinate` |  | damage | 20% |
| 420 | `thousand cuts` | `tc` | damage over time | 20% |
| 620 | `perfect crime` | `pc` | damage | 24% |

### Cleric

Heals first, then hits with the holy hammer.

| Level | Skill | Short | What it does | Mana |
| ---: | --- | --- | --- | ---: |
| 1 | `cure` |  | heals | 10% |
| 5 | `smite` |  | damage | 8% |
| 15 | `bless` |  | strengthens you | 12% |
| 30 | second attack |  | always on, an extra blow |  |
| 45 | `curse` |  | weakens a foe | 10% |
| 70 | `heal` |  | heals | 16% |
| 110 | `holy fire` | `hf` | damage | 14% |
| 180 | `sanctuary` |  | strengthens you | 22% |
| 340 | `wrath of the deep` | `wotd` | damage | 20% |
| 560 | `miracle` |  | heals | 30% |

### Mage

Small health bar, large consequences.

| Level | Skill | Short | What it does | Mana |
| ---: | --- | --- | --- | ---: |
| 1 | `magic missile` | `mm` | damage | 7% |
| 8 | `chill touch` | `ct` | weakens a foe | 9% |
| 14 | `mage armour` | `ma` | strengthens you | 12% |
| 28 | `fireball` |  | damage | 12% |
| 55 | `lightning bolt` | `lb` | damage | 13% |
| 95 | `acid rain` | `ar` | damage over time | 14% |
| 150 | `haste` |  | strengthens you | 18% |
| 260 | `maelstrom` |  | damage | 18% |
| 420 | `time stop` | `ts` | stuns | 22% |
| 620 | `starfall` |  | damage | 24% |

### Psionicist

Knew you would read this line.

| Level | Skill | Short | What it does | Mana |
| ---: | --- | --- | --- | ---: |
| 1 | `mind thrust` | `mt` | damage | 7% |
| 10 | `ego whip` | `ew` | weakens a foe | 9% |
| 12 | `mind storm` | `ms` | hits everything here | 13% |
| 18 | `body control` | `bc` | heals | 13% |
| 32 | psychic blade |  | always on, an extra blow |  |
| 50 | `psychic crush` | `pc` | damage | 12% |
| 85 | `id insinuation` | `ii` | stuns | 14% |
| 110 | `mass hysteria` | `mh` | hits and frightens everything here | 18% |
| 140 | `inertial barrier` | `ib` | strengthens you | 16% |
| 250 | `ultrablast` |  | hits everything here | 18% |
| 400 | `drain will` | `dw` | steals life | 18% |
| 480 | `mindquake` |  | hits everything here | 22% |
| 620 | `unmake` |  | damage | 24% |

### Lakewarden

Friend to otters. Enemy to most other things.

| Level | Skill | Short | What it does | Mana |
| ---: | --- | --- | --- | ---: |
| 1 | `spear cast` | `sc` | damage | 6% |
| 10 | otter companion |  | always on, an extra blow |  |
| 18 | `still waters` | `sw` | heals | 13% |
| 32 | `undertow` |  | weakens a foe | 10% |
| 52 | `tidal strike` | `ts` | damage | 12% |
| 75 | second attack |  | always on, an extra blow |  |
| 115 | `heron stance` | `hs` | strengthens you | 14% |
| 230 | `drowning grasp` | `dg` | steals life | 17% |
| 400 | `leviathan` |  | damage | 20% |
| 610 | `voice of the lakes` | `votl` | damage | 24% |

## The lakes

| Levels | Lake | Teleport | Opens at | Master |
| --- | --- | --- | ---: | --- |
| 1 to 10 | The Reedmarsh | `astral reedmarsh` | 1 | Grubbolt the Mudking |
| 10 to 25 | The Willow Wood | `astral willowwood` | 5 | Mother Willow |
| 25 to 45 | The Drowned Chapel | `astral chapel` | 20 | Bishop Undertow |
| 45 to 70 | The Mere of Mists | `astral mistmere` | 40 | The Widow of the Mere |
| 70 to 100 | Hermit's Tarn | `astral tarn` | 65 | Old Master Tarn |
| 100 to 164 | The Glass Lake | `astral glass` | 95 | The Mirror Queen |
| 164 to 250 | Sunken Lyr Ennis | `astral lyrennis` | 159 | Tidelord Ennis |
| 250 to 350 | The Lake of Embers | `astral embers` | 245 | Cindermaw |
| 350 to 475 | Blackwater | `astral blackwater` | 345 | Captain Nevermore |
| 475 to 600 | Frostmere | `astral frostmere` | 470 | Jarl Hvit |
| 600 to 725 | The Lake of Stars | `astral starlake` | 595 | Polaris Unbound |
| 725 to 875 | The Lake of Darkness | `astral darkness` | 720 | The Purge |
| 875 to 1001 | The First Water | `astral firstwater` | 870 | The Lady of the Lakes |

Type `help <lake>`, such as `help reedmarsh`, for its creatures.
