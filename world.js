/* The world of the tribute: every area, room, creature and shop.
   Rooms sit on a grid ([x, y]); neighbouring cells are joined automatically.
   To add a room, add a line. y grows to the south. */
(function (root) {
'use strict';

const TOWN = {
  id: 'mirrormere', name: 'Mirrormere', lo: 0, hi: 1001, safe: true,
  intro: 'A lakeside town of slate roofs and rope bridges.',
  rooms: [
    [2, 2, 'Eagle Plaza', 'A bronze eagle spreads its wings over the plaza, wingtips worn bright by generations of hands. Every street in Mirrormere starts under its shadow. The lake glitters to the south.', 'plaza'],
    [2, 1, 'The Temple of Still Water', 'Seven shallow pools step down through this quiet hall. Those who fall on the lakes wake here, dripping and embarrassed. Rest here and your wounds close faster.', 'temple'],
    [1, 2, 'Netmenders\' Row', 'Nets hang between the houses like grey curtains. Gulls argue on the ridge tiles, and somebody is always singing two verses behind everybody else.'],
    [0, 2, 'The Chaos Forge', 'The furnace here has no fuel and has never gone out. Its flame turns crimson, azure, then colours that have no name. A smith with mismatched eyes holds out a hand for your orbs.', 'forge'],
    [1, 1, 'Tarn & Daughter, Outfitters', 'Armour stands in polite rows and blades hang by weight. The daughter does the fitting. Tarn does the haggling.', 'shop'],
    [3, 2, 'Lantern Street', 'Blue glass lanterns burn day and night along this lane. The smell of eel pie rolls out of the tavern to the north.'],
    [3, 1, 'The Drowned Rat', 'Low beams, a loud fire, and a wall of tankards with names scratched into them. Sellswords lean on the bar, hoping you look rich.', 'tavern'],
    [4, 2, 'The Hall of Legends', 'Portraits of champions climb the walls into shadow. The highest frame is empty. A Questmaster in a salt-stained coat keeps the ledger of deeds.', 'quest'],
    [4, 1, 'The Battlefield Gate', 'Beyond an iron arch lies a ring of raked white sand. Nobody truly dies here, which has never stopped anybody from bragging.', 'arena'],
    [2, 3, 'The Long Dock', 'Planks run out over water so clear that the boats seem to hang in air. The Ferrymaster knows every shore on every lake, and names a price for none of them.', 'dock'],
    [1, 3, 'The Pebble Beach', 'Flat stones, perfect for skipping. Children claim that a stone skipped seven times lands in a different lake.'],
    [3, 3, 'The Boathouse', 'Half-built hulls rest on trestles in curls of cedar shavings. Someone has carved "AIM FOR 1001" into the main beam.']
  ]
};

/* Each area: rooms run from the landing (first) to the lair (last).
   mobs: [name, line shown in the room, flags]  flags: a = aggressive, c = casts */
const AREAS = [
  { id: 'reedmarsh', name: 'The Reedmarsh', lo: 1, hi: 10, adj: 'reed-woven',
    intro: 'Waist-high water and waist-high trouble. Everyone starts here.',
    rooms: [
      [0, 0, 'The Marsh Landing', 'A tilting jetty meets a path of sunken logs. Frogs fall silent as you step ashore.'],
      [1, 0, 'Sunken Log Path', 'The logs roll a little underfoot. Pale roots drift below like fingers.'],
      [2, 0, 'Among the Bulrushes', 'Bulrushes close over your head and the world shrinks to green light and rustling.'],
      [2, 1, 'Heron Shallows', 'Still water, ankle deep. A heron watches you with professional interest.'],
      [3, 1, 'The Leech Pools', 'Round black pools lie in a honeycomb of mud. The surface of each one flexes slightly.'],
      [4, 1, 'Eelcatcher\'s Hut', 'A stilt hut, long abandoned. Woven traps hang from the rafters, and one of them is still moving.'],
      [4, 0, 'Whispering Reeds', 'The wind says words here. They are mostly rude.'],
      [5, 1, 'The Mudking\'s Wallow', 'A crater of warm mud, ringed with stolen boots. Something enormous has made itself comfortable.']
    ],
    mobs: [['a fat marsh rat', 'A fat marsh rat gnaws on a boot.', ''], ['a bog leech', 'A bog leech the length of your arm ripples past.', ''], ['a reed sprite', 'A reed sprite plays a rude tune on a stem.', ''], ['a marsh goblin', 'A marsh goblin sharpens a fishbone knife.', 'a'], ['a snapping turtle', 'A snapping turtle pretends to be a rock.', '']],
    boss: ['Grubbolt the Mudking', 'Grubbolt the Mudking lounges here in a crown of eels.', 'Mudking\'s Eelskin Belt', 'waist'] },

  { id: 'willowwood', name: 'The Willow Wood', lo: 10, hi: 25, adj: 'willow-carved',
    intro: 'The trees lean in to listen.',
    rooms: [
      [0, 0, 'Willow Landing', 'Branches trail in the lake like hair being washed. Your boat bumps softly against a root.'],
      [0, 1, 'The Trailing Curtain', 'You push through one curtain of leaves and find another, then another.'],
      [1, 1, 'Mossy Crossroads', 'Four paths meet at a stone so mossy that its directions are now only a suggestion.'],
      [1, 0, 'The Bandits\' Lookout', 'A rope ladder, a crate for a chair, and a view of every boat on the water.'],
      [2, 1, 'Spider-Silk Glade', 'Silk hangs between the trunks in sheets, beaded with dew. It is beautiful and it hums.'],
      [2, 2, 'The Hollow Trunk', 'A dead willow wide enough for a house. Someone has swept the floor.'],
      [3, 2, 'Bandit Camp', 'A ring of patched tents around a cookpot. The stew is good. The company is not.'],
      [3, 3, 'Grove of Old Voices', 'Faces have grown in the bark here. They watch your hands.'],
      [4, 3, 'Mother Willow', 'The oldest tree in the wood fills the clearing. Her roots lift, slowly, one at a time.']
    ],
    mobs: [['a grey wolf', 'A grey wolf circles just out of reach.', 'a'], ['a wood bandit', 'A wood bandit counts somebody else\'s coins.', ''], ['a silk spider', 'A silk spider plucks its web and listens.', ''], ['a bandit archer', 'A bandit archer tests a bowstring.', 'a'], ['a thornling', 'A thornling uproots itself with a creak.', '']],
    boss: ['Mother Willow', 'Mother Willow bends down to look at you more closely.', 'Heartwood Circlet', 'head'] },

  { id: 'chapel', name: 'The Drowned Chapel', lo: 25, hi: 45, adj: 'verdigrised',
    intro: 'When the dam broke, the bells kept ringing.',
    rooms: [
      [0, 0, 'The Steeple Mooring', 'Only the steeple stands above the water. You tie your boat to the weathercock and climb in.'],
      [0, 1, 'The Bell Loft', 'Four green bells hang in the gloom. One still sways, though there is no wind.'],
      [0, 2, 'The Flooded Nave', 'Pews stand in rows under knee-deep water. Hymn books float open, all to the same page.'],
      [1, 2, 'The South Aisle', 'Coloured light falls through cracked glass and slides over the water.'],
      [1, 3, 'The Vestry', 'Robes hang from pegs, heavy with lakeweed. One of them is breathing.'],
      [0, 3, 'The Font', 'The font overflows without end. The water tastes of iron.'],
      [0, 4, 'Crypt Stair', 'Steps go down into water, and then, impossibly, into air.'],
      [1, 4, 'The Ossuary', 'Skulls are stacked with great care and labelled in a neat hand.'],
      [1, 5, 'The Bishop\'s Rest', 'A marble tomb, open. Its owner kneels beside it, still at his prayers.']
    ],
    mobs: [['a drowned acolyte', 'A drowned acolyte gargles a hymn.', ''], ['a crypt eel', 'A crypt eel slides between the pews.', 'a'], ['a weeping statue', 'A weeping statue turns its head.', ''], ['a bone sexton', 'A bone sexton leans on a rusted spade.', ''], ['a pale chorister', 'A pale chorister holds one endless note.', 'ac']],
    boss: ['Bishop Undertow', 'Bishop Undertow kneels here, water pouring from his sleeves.', 'Undertow\'s Signet', 'finger'] },

  { id: 'mistmere', name: 'The Mere of Mists', lo: 45, hi: 70, adj: 'mist-silvered',
    intro: 'You will hear the shore long before you see it.',
    rooms: [
      [0, 0, 'Somewhere on the Shore', 'Mist presses against your face. Your boat is already gone from sight.'],
      [1, 0, 'The Lantern Posts', 'A line of posts leads inland. A cold flame burns on every second one.'],
      [1, 1, 'Standing Stones', 'Nine stones. You count again. Ten stones.'],
      [2, 1, 'The Echoing Shallows', 'Every splash comes back twice, and the second one is not yours.'],
      [3, 1, 'The Ferryman\'s Grave', 'An oar planted in the shingle, with fresh coins at its foot.'],
      [3, 0, 'Wreck of the Patient Anna', 'A little ship on her side, perfectly preserved. The table is laid for supper.'],
      [2, 2, 'Will-o\'-Wisp Hollow', 'Lights bob over black mud, always a little further on.'],
      [2, 3, 'The Silent Causeway', 'White slabs cross deep water. Your footsteps make no sound at all.'],
      [3, 3, 'The Widow\'s Island', 'A single rocking chair faces the lake. It has just stopped moving.']
    ],
    mobs: [['a will-o\'-wisp', 'A will-o\'-wisp bobs invitingly.', 'c'], ['a mist hound', 'A mist hound forms, dissolves, and forms again.', 'a'], ['a lost sailor', 'A lost sailor asks you the year, then draws steel.', ''], ['a fog giant', 'A fog giant wades by, taller than the mist.', ''], ['a grey lady', 'A grey lady combs the water with her fingers.', 'c']],
    boss: ['the Widow of the Mere', 'The Widow of the Mere lifts her veil, and there is only mist.', 'Veil of the Mere', 'cloak'] },

  { id: 'tarn', name: 'Hermit\'s Tarn', lo: 70, hi: 100, adj: 'granite-buckled',
    intro: 'Four thousand steps up to the smallest, coldest lake of all.',
    rooms: [
      [0, 5, 'Foot of the Stair', 'A landing stage, a signpost, and a great many steps.'],
      [0, 4, 'The First Thousand', 'Travellers have scratched encouragement into the rock. Below it, others have scratched replies.'],
      [1, 4, 'The Goat Ledge', 'A ledge as wide as one goat. There are four goats.'],
      [0, 3, 'The Windbreak', 'A low wall of stacked stone. Snow lies in its shadow, even in summer.'],
      [0, 2, 'The Rope Bridge', 'Seventy planks, of which sixty-one remain.'],
      [1, 2, 'Eagle Crags', 'Great nests crown the pinnacles. Bones litter the ground, picked very clean.'],
      [0, 1, 'The Hermit\'s Door', 'A round door in the cliff. The mat says NO.'],
      [1, 1, 'Meditation Shelf', 'Two hollows are worn into the stone here, exactly the shape of knees.'],
      [1, 0, 'The Tarn', 'A disc of black water at the top of the world, holding every star, even at noon. The hermit rises to greet you, cracking his knuckles.']
    ],
    mobs: [['a mountain goat', 'A mountain goat considers your centre of gravity.', ''], ['a crag eagle', 'A crag eagle folds its wings and drops.', 'a'], ['a stone troll', 'A stone troll scratches itself with a pine tree.', ''], ['a novice monk', 'A novice monk bows, then takes a stance.', ''], ['a snow leopard', 'A snow leopard is here, and has been for some time.', 'a']],
    boss: ['Old Master Tarn', 'Old Master Tarn balances on one finger, looking bored.', 'Wraps of the Tenth Thousand', 'hands'] },

  { id: 'glass', name: 'The Glass Lake', lo: 100, hi: 164, adj: 'glass-bright',
    intro: 'One century behind you. Choose your path, then walk on the water.',
    rooms: [
      [0, 0, 'The Glass Shore', 'The waves have stopped in mid-curl, clear and sharp. You step out onto the lake and it holds.'],
      [1, 0, 'The Frozen Swell', 'You walk uphill over a wave that has not moved in nine hundred years.'],
      [2, 0, 'The Fish in Amber Light', 'Shoals hang beneath your feet, every scale distinct. One eye follows you.'],
      [2, 1, 'Prism Field', 'Shards stand like wheat. The light comes apart and forgets how to go back together.'],
      [3, 1, 'Hall of Reflections', 'Every surface shows you. Not every one of them is doing what you are doing.'],
      [3, 2, 'The Singing Crack', 'A fissure runs across the lake. A single pure note rises from it.'],
      [4, 1, 'The Glassblowers\' Camp', 'Tall figures breathe slowly into long pipes. Small new creatures come out.'],
      [4, 2, 'The Drowned Moon', 'A full moon lies under the glass, much too close.'],
      [5, 2, 'The Mirror Throne', 'A throne of one unbroken pane. The one who sits there has your face, and wears it better.']
    ],
    mobs: [['a glass hound', 'A glass hound chimes as it paces.', 'a'], ['a shardling', 'A shardling catches the light, unkindly.', ''], ['your reflection', 'Your reflection steps out of the lake.', ''], ['a glassblower', 'A glassblower draws a slow breath.', 'c'], ['a prism golem', 'A prism golem throws rainbows with every step.', '']],
    boss: ['the Mirror Queen', 'The Mirror Queen copies your stance, a heartbeat early.', 'Mirror Queen\'s Aegis', 'shield'] },

  { id: 'lyrennis', name: 'Sunken Lyr Ennis', lo: 164, hi: 250, adj: 'pearl-inlaid',
    intro: 'The city that bargained with a lake, and lost.',
    rooms: [
      [0, 0, 'The Air Gate', 'A shimmering skin of air holds back the lake. You step through and your ears pop.'],
      [0, 1, 'Avenue of Anchors', 'Anchors of a hundred drowned ships line the road like statues of heroes.'],
      [1, 1, 'The Pearl Market', 'Stalls stand ready for customers who breathe water. Prices are listed in years.'],
      [2, 1, 'The Tide Clock', 'A tower of brass and shell. It counts down, and it is nearly done.'],
      [2, 0, 'The Merfolk Barracks', 'Tridents in racks, armour of overlapping scale, and the smell of oil and brine.'],
      [1, 2, 'The Kelp Gardens', 'Forests of kelp, trimmed into spirals by gardeners with far too many arms.'],
      [2, 2, 'The Whispering Library', 'The books here are shells. Hold one to your ear and it begins at chapter one.'],
      [3, 2, 'The Coral Stair', 'Living coral grows a new step ahead of each footfall.'],
      [3, 3, 'Court of the Tidelord', 'Columns of standing water hold up the dome. The Tidelord does not rise. The floor does.']
    ],
    mobs: [['a merfolk sentry', 'A merfolk sentry levels a trident.', 'a'], ['a kelp gardener', 'A kelp gardener snips eight pairs of shears.', ''], ['a pearl merchant', 'A pearl merchant appraises your remaining years.', ''], ['a tide priest', 'A tide priest draws the water up around her.', 'c'], ['a coral knight', 'A coral knight grows a longer sword.', '']],
    boss: ['Tidelord Ennis', 'Tidelord Ennis wears a crown of slow whirlpools.', 'Tidelord\'s Mantle', 'body'] },

  { id: 'embers', name: 'The Lake of Embers', lo: 250, hi: 350, adj: 'ember-forged',
    intro: 'It is a lake. Nobody said of what.',
    rooms: [
      [0, 0, 'The Cinder Quay', 'Black sand crunches. The lake glows sullen red and breathes heat at you.'],
      [1, 0, 'The Obsidian Flats', 'Plates of black glass drift and grind on the fire below.'],
      [2, 0, 'Smokers\' Row', 'Chimneys of rock puff out yellow smoke in turn, like old men on a bench.'],
      [2, 1, 'The Salamander Nests', 'Eggs glow in the ash. Their mothers are not far.'],
      [2, 2, 'The Slag Bridge', 'A bridge of cooled iron. It is not cooled all the way through.'],
      [3, 2, 'The Drowned Smithy', 'Hammers rise and fall without hands.'],
      [3, 1, 'The Ash Orchard', 'Trees of white ash hold their shape until you breathe.'],
      [4, 2, 'The Burning Fleet', 'Longships sail in circles, on fire, crewed, and in good spirits.'],
      [4, 3, 'The Heart Vent', 'The lake boils upward in a slow dome. A dragon lifts her head out of it and blinks.']
    ],
    mobs: [['a salamander', 'A salamander leaves glowing footprints.', 'a'], ['an ash wraith', 'An ash wraith crumbles and gathers.', ''], ['a cinder raider', 'A cinder raider grins with burning teeth.', ''], ['a slag golem', 'A slag golem drips as it walks.', ''], ['a fire caller', 'A fire caller whistles up a flame.', 'c']],
    boss: ['Cindermaw', 'Cindermaw the dragon yawns, and the air ignites.', 'Cindermaw\'s Fang', 'neck'] },

  { id: 'blackwater', name: 'Blackwater', lo: 350, hi: 475, adj: 'tar-blackened',
    intro: 'The pirates here gave up on treasure long ago. They collect captains.',
    rooms: [
      [0, 0, 'The Black Slip', 'Oily water slaps the stones. A crow gives you a slow, thorough look.'],
      [0, 1, 'Gallows Pier', 'Empty nooses creak along the pier. Each one is numbered.'],
      [1, 1, 'The Rum Cellar', 'Barrels to the ceiling. Several have been drinking.'],
      [2, 1, 'The Cutthroat Bazaar', 'Everything here was stolen this week, including the stalls.'],
      [2, 0, 'The Powder Loft', 'A sign says NO FLAME. Someone has lit a candle to read it.'],
      [3, 1, 'The Hulk Yard', 'Dead ships lie chained together, groaning in their sleep.'],
      [3, 2, 'The Kraken Pens', 'Iron bars, thick as masts, bent outward.'],
      [4, 2, 'Deck of the Last Word', 'A black ship under black sails. Her crew forms a ring around you, politely.'],
      [4, 3, 'The Captain\'s Cabin', 'A hundred captains\' hats hang on the wall. There is one empty hook.']
    ],
    mobs: [['a blackwater cutthroat', 'A blackwater cutthroat flips a coin.', 'a'], ['a powder monkey', 'A powder monkey, an actual monkey, lights a fuse.', ''], ['a tar hag', 'A tar hag stirs the harbour with a spoon.', 'c'], ['a deck brute', 'A deck brute cracks a mast over his knee.', ''], ['a young kraken', 'A young kraken tries each of your limbs for size.', '']],
    boss: ['Captain Nevermore', 'Captain Nevermore tips a hat that is not hers.', 'Nevermore\'s Boots', 'feet'] },

  { id: 'frostmere', name: 'Frostmere', lo: 475, hi: 600, adj: 'rime-crusted',
    intro: 'Cold enough to freeze a name in your mouth.',
    rooms: [
      [0, 0, 'The Ice Cut', 'A channel hacked through blue ice. It is already closing behind you.'],
      [1, 0, 'The White Mile', 'Nothing but white. Then some of it moves.'],
      [1, 1, 'The Frozen Army', 'Ten thousand soldiers stand in the ice, mid-charge. A few are thawing.'],
      [2, 1, 'Aurora Rise', 'Green fire ripples overhead, close enough to touch. Do not touch it.'],
      [2, 2, 'The Mammoth Road', 'A trench of footprints, each one a room.'],
      [3, 1, 'The Hall of Breath', 'Every word ever spoken here hangs in the air as frost.'],
      [3, 2, 'The Icewright\'s Workshop', 'Half-carved wolves turn their heads to the chisel.'],
      [4, 1, 'The Blue Crevasse', 'Steps cut in the ice lead down into a deepening blue.'],
      [4, 0, 'The Winter Seat', 'A throne at the bottom of the cold. The Jarl has been waiting for spring, and blames you.']
    ],
    mobs: [['an ice wolf', 'An ice wolf breathes no steam.', 'a'], ['a thawed soldier', 'A thawed soldier finishes his charge.', 'a'], ['an aurora witch', 'An aurora witch winds light around her wrist.', 'c'], ['a woolly mammoth', 'A woolly mammoth blocks out the sky.', ''], ['a frost carving', 'A frost carving looks almost finished.', '']],
    boss: ['Jarl Hvit', 'Jarl Hvit stands, and the ice stands with him.', 'Hvit\'s Bracers', 'arms'] },

  { id: 'starlake', name: 'The Lake of Stars', lo: 600, hi: 725, adj: 'star-threaded',
    intro: 'Skip a stone seven times and this is where it lands.',
    rooms: [
      [0, 0, 'The Upside-Down Shore', 'Your boat rests on the sky. The lake is above you, or you are below it.'],
      [0, 1, 'The Comet Moorings', 'Comets tug at their chains, tails streaming.'],
      [1, 1, 'Constellation Walk', 'You step from star to star. Each one rings a different note.'],
      [2, 1, 'The Orrery', 'Brass worlds swing past at walking pace. Mind your head on the ringed one.'],
      [2, 2, 'The Moonlit Archive', 'Every wish ever made on a falling star is filed here, stamped DENIED or PENDING.'],
      [1, 2, 'The Dark Between', 'No stars here. Something has eaten them, neatly, from the edges in.'],
      [3, 1, 'The Solar Wind', 'Golden gusts lean on you. Sails would be useful.'],
      [3, 0, 'The Hunter\'s Belt', 'Three bright steps, and the sense of an arrow being drawn.'],
      [4, 0, 'The Pole Star', 'Everything turns around this one still point. So does she.']
    ],
    mobs: [['a star eater', 'A star eater licks its lips.', 'a'], ['a comet hound', 'A comet hound strains at a broken chain.', ''], ['a wish clerk', 'A wish clerk stamps your forehead DENIED.', ''], ['a moon moth', 'A moon moth opens wings full of craters.', 'c'], ['a constellation', 'A constellation gets up off its back and draws a bow.', '']],
    boss: ['Polaris Unbound', 'Polaris Unbound turns the sky by its handle.', 'Lantern of the Pole', 'light'] },

  { id: 'darkness', name: 'The Lake of Darkness', lo: 725, hi: 875, adj: 'night-drinking',
    intro: 'An older game was played here once. The rules were fewer.',
    rooms: [
      [0, 0, 'The Unlit Landing', 'Your lantern burns, but its light falls straight down and does not get up.'],
      [1, 0, 'The Road of No Rules', 'A signpost has been snapped off at the base. The stump reads: BE POLITE TO THE GODS.'],
      [2, 0, 'The Forgotten Camp', 'Two hundred bedrolls around a dead fire. The names on them have worn away.'],
      [2, 1, 'The Hungry Dark', 'The dark here has a grain to it, like wood. You can feel it being stroked.'],
      [3, 1, 'The Well of Voices', 'Old conversations rise from the well: jokes, trades, goodnights.'],
      [3, 2, 'The Broken Code', 'The world stutters. A wall repeats the same brick, the same brick, the same brick.'],
      [2, 2, 'The Purged Halls', 'Doors open on nothing at all. Someone was angry here.'],
      [4, 2, 'The Last Connection', 'A thread of light runs up into the black. It is still, just barely, open.'],
      [4, 3, 'The Shape in the Lake', 'The water stands up. It has been waiting for someone to log in.']
    ],
    mobs: [['a nameless shade', 'A nameless shade tries on your name.', 'a'], ['a linkdead hero', 'A linkdead hero stands staring at nothing.', ''], ['a grue', 'It is pitch dark. There is a grue.', 'a'], ['a void scribe', 'A void scribe crosses out the room behind you.', 'c'], ['a corrupted guardian', 'A corrupted guardian flickers between three stances.', '']],
    boss: ['the Purge', 'The Purge reaches for the last light on the lake.', 'Greaves of the Two Hundredth', 'legs'] },

  { id: 'firstwater', name: 'The First Water', lo: 875, hi: 1001, adj: 'first-wrought',
    intro: 'Before the lakes had names, there was one.',
    rooms: [
      [0, 0, 'The Beginning of the Shore', 'Sand that has never been walked on. It keeps your footprints, proudly.'],
      [1, 0, 'The Unnamed Trees', 'Trees stand about, waiting to be told what kind they are.'],
      [1, 1, 'The First Rain', 'A single raindrop hangs in the air. It has not decided yet.'],
      [2, 1, 'The Meeting of Rivers', 'Rivers arrive here from every lake you have ever crossed. You recognise the smell of each.'],
      [3, 1, 'The Stair of Deeds', 'Every step is carved with something you did. Some you had forgotten.'],
      [3, 0, 'The Garden of Firsts', 'The first flower. The first bee. The first argument between them.'],
      [4, 1, 'The Gallery of Legends', 'The portraits from the Hall in Mirrormere, but here they breathe, and turn to look.'],
      [5, 1, 'The Edge of the Deep', 'The floor of the world slopes away under clear water, down and down.'],
      [5, 2, 'The Source', 'All water comes from here. The Lady of the Lakes stands on the surface with a sword held out, and this time she means to use it.']
    ],
    mobs: [['a first beast', 'A first beast has not settled on a shape.', 'a'], ['a river lord', 'A river lord pours himself into armour.', ''], ['a living legend', 'A living legend steps down out of her frame.', ''], ['a dawn seraph', 'A dawn seraph opens the first of six wings.', 'c'], ['an elder tide', 'An elder tide draws back, and back, and back.', '']],
    boss: ['the Lady of the Lakes', 'The Lady of the Lakes smiles, and raises the sword.', 'Crown of a Thousand and One', 'head'] }
];

const DIRS = { n: [0, -1], s: [0, 1], e: [1, 0], w: [-1, 0] };
const rooms = {};
function lay(a, i) {
  const at = {};
  a.rooms.forEach((r, k) => {
    const id = a.id + ':' + k;
    at[r[0] + ',' + r[1]] = id;
    rooms[id] = { id, area: a.id, x: r[0], y: r[1], name: r[2], desc: r[3], tag: r[4] || '', ex: {}, depth: a.rooms.length > 1 ? k / (a.rooms.length - 1) : 0 };
  });
  a.rooms.forEach((r, k) => {
    for (const d in DIRS) {
      const o = at[(r[0] + DIRS[d][0]) + ',' + (r[1] + DIRS[d][1])];
      if (o) rooms[a.id + ':' + k].ex[d] = o;
    }
  });
}
lay(TOWN); AREAS.forEach(lay);
/* The lakes are joined below the water: each lair drops into the next landing. */
AREAS.forEach((a, i) => {
  rooms[a.id + ':0'].tag = 'dock';
  rooms[a.id + ':' + (a.rooms.length - 1)].tag = 'lair';
  if (i) {
    const from = AREAS[i - 1].id + ':' + (AREAS[i - 1].rooms.length - 1);
    rooms[from].ex.d = a.id + ':0'; rooms[a.id + ':0'].ex.u = from;
  }
});
const api = { TOWN, AREAS, rooms, start: 'mirrormere:0', temple: 'mirrormere:1' };
if (typeof module !== 'undefined' && module.exports) module.exports = api; else root.LAKES_WORLD = api;
})(typeof self !== 'undefined' ? self : this);
