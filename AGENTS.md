# AGENTS.md — Poké Code

## What this project is

A just-for-fun browser game built with React + TypeScript, styled after Pokémon FireRed. Players write JavaScript to walk a character through ten Kanto towns; each teaches one programming idea. Before them comes Pallet Town, an open place to try things out. Eight award a gym badge, Lavender Town gives a flute, and the last is the Pokémon League on Indigo Plateau. A second region, Hoenn, has sixteen more towns. The story that ties them together is Professor Oak's Codedex, a Pokédex for programming ideas: each teacher fills in a page.

## Architecture overview

```
.github/workflows/deploy.yml  # Tests, builds and puts every push to main on GitHub Pages
sheets/                    # Not in git: the ripped sprite sheets and sounds, as downloaded. What the game doesn't use is in unused/
public/
├── landing.html           # The front page; the build makes it the site's index.html, and moves the game to play/
├── manual.html towns.html about.html 404.html site.css share.png  # The rest of the site, and its picture for shared links
├── service-worker.js      # Answers from the saved copy when there is no connection
├── manifest.webmanifest   # Name, colours and icons of the installed app
├── fonts/                 # The two fonts with their licences, used by the game and the pages
└── icons/ sounds/ sprites/  # Made by the scripts, except the badges and victory.gif
scripts/                   # Not in git either
├── kit.py                 # Shared tools: cut, lift, put, road, water, forest...
├── pick_sounds.py         # Copies the sounds the game uses into public/sounds
├── make_ice.py            # Makes the breaking ice for Hoenn, the only sprite of our own
├── build_sprites.py       # Cuts what the game moves or repeats: world.png, people.png, red.png, leaf.png...
├── build_maps.py          # Paints each level's background into public/sprites/maps
├── maps_kanto.py          # What each town of Kanto looks like
├── maps_hoenn.py          # The same for Hoenn, from Littleroot to Verdanturf
├── maps_hoenn2.py         # Hoenn from Mt. Chimney to Ever Grande
└── maps_site.py           # The covers of the towns, manual and about pages, and the sea on the front page
src/
├── App.tsx                # State, playback of a run, end-of-run messages
├── setupProxy.js          # Only for npm start: the front page at /, the game at /play/
├── theme.ts               # How the page looks: colours, pixel font, image addresses
├── types.ts               # Direction, Position and Player
├── sounds.ts              # Plays the sound effects and the music
├── offline.ts             # Keeps a copy of the built game for playing offline
├── storage.ts             # Badges, stars, player, programs, practice, routes, sound, speed, text size and last place in localStorage
├── pages.test.ts          # The site's pages agree with the game, and their links lead somewhere
├── storage.test.ts        # Progress survives when a place gets a new name
├── engine/                # No React in here
│   ├── simulate.ts        # The game rules: runs a program and records frames
│   ├── commands.ts        # The names of the commands, and the line count for the star
│   ├── code.ts            # Reads programs before they run, to explain slips; brings the parser
│   ├── map.ts             # Map lookups, distances, blocked cells, seeded variations
│   ├── runRoute.ts        # Runs a route's program and checks it with several inputs
│   ├── worker.ts          # Runs simulate() or runRoute() off the page's thread
│   ├── runner.ts          # Talks to the worker; stops programs that never end
│   ├── engine.test.ts     # Every level is winnable and its map is sound
│   └── routes.test.ts     # Every route is winnable, and slips with text are explained
├── regions/
│   ├── index.ts           # The regions one can play
│   ├── types.ts           # What a town, a route and a region are made of
│   ├── makeRegion.ts      # Puts a region together, with its gyms and practice rounds
│   ├── kanto/             # Pallet Town, one file per level, routes.ts and story.ts; index.ts lists them in play order
│   ├── text.ts            # For the checks of the routes: whether a word stands in a line
│   ├── layout.ts          # For levels that change: pick, shuffled, withTiles, area, ways, follow
│   └── hoenn/             # The same for Hoenn: Littleroot Town and sixteen levels
├── sprites/atlas.ts       # Generated: where each sprite is in world.png
└── components/
    ├── GameGrid.tsx       # Canvas, walking animation, clickable people and signs
    ├── drawScene.ts       # Draws the background, what each run changes, and the characters
    ├── RouteScreen.tsx    # A route: the request, what the program is given, and what it prints
    ├── StepList.tsx       # What happened, step by step: every step of the last run
    ├── CommandInput.tsx   # Code editor with line highlights and insert buttons
    ├── Example.tsx        # The few lines of code beside the message on arrival and with a hint
    ├── highlight.tsx      # Colours for the code editor
    ├── AppHeader.tsx      # The bar at the top: map, Codedex, badges, new game, settings
    ├── Settings.tsx       # The gear's menu: music, sounds, animation speed, large text, debug mode
    ├── TownMap.tsx        # Level select, in a dialog
    ├── TrainerCard.tsx    # Trainer card: badges and stars, in a dialog
    ├── Codedex.tsx        # Oak's notebook: one page per level
    ├── Intro.tsx          # The opening: the professor's talk, then "boy or girl" at the start of a game
    ├── HallOfFame.tsx     # The ending
    ├── NewGame.tsx        # Asks before a new game erases everything
    ├── ProfessorTalk.tsx  # The professor's messages, one at a time; used by both
    ├── DialogBox.tsx      # Message window
    └── LevelCompleteBanner.tsx
```

`sheets/` and `scripts/` are only on the owner's computer. The game, its tests and the build never read them, so a clone works without; what they make is in `public/` and `sprites/atlas.ts`, which are in git. Whatever is said below about painting maps or cutting sprites needs them. They have no history, so be careful when changing or deleting something there.

## Key concepts

### Simulate first, animate afterwards
`simulate()` plays the whole program at once and returns a list of frames, each with the full game state after that step. `App.tsx` then shows them one by one. That is why `canMove()` and `readNumber()` can return real answers.

### The first mistake ends the run
A failed command (walking into something, `portal()` off a cave, a wrong quiz path) stops the program, and `RunResult.error` says why in plain words. Keep it that way: it is what stops later, vaguer messages hiding the real cause, and what stops brute-force programs winning the levels that vary. `code.ts` catches slips such as missing brackets, Python syntax and `moveRight(3)` before the program runs; add new ones there with a case in the tests. A `for` loop that compares with `undefined` or a word goes round no times and says nothing, so a program that fails is played once more by `watchLoops()`, which looks for that.

### Variations
A level with `vary` gets a new layout from a seed. A run is tried on several seeds and must win them all; if one fails, that is the one shown. `simulate()` is the single place where a level is won.

### Slips on the routes
A route's program that fails is played again by `findOddLoop()`, as `watchLoops()` does in the towns. Advice for habits from Python and spreadsheets is in `code.ts` when the code can't be read, and in `explain()` when it can.

### Where player code runs
In a Web Worker that is used for one run only, through `new Function` with only the game commands and a recording `console` passed in. There is a limit on steps, and the worker is stopped if it takes too long. Line numbers come from the error stack, so they are missing in browsers that don't include them. The parser is only needed there: nothing the page itself loads may import `code.ts` or `simulate.ts`, or players download it twice.

### Maps
Each level has two halves that must agree. `scenery` is a picture painted by `scripts/build_maps.py`, with everything that never changes. `map` has one string per row and says where one can walk; the legend is in `regions/types.ts`. The game draws the rest on top: people, badges, items, pads, arrows, and `buildings`, which are only for houses that move between runs. `sights` give painted things a name and something to say. After changing either half, play the level and look: the tests only check that the picture is the right size.

### Pallet Town
The one place without a route, marked `isHome`. A program carries on from where the player stands, walking into someone starts a talk (`RunResult.met`), and `startGame()` wins from anywhere. Winning gives the Codedex, which is saved among the badges and opens Pewter City. A region's `places` is every town, its home first, so an index there is also the level's number; `levels` is only those that teach something. Use `levels` for anything about pages, stars or badges.

### Bubbles
A `!` stands over the people with `isMain` until they are clicked, for those who don't know such games. In each town that is the teacher, and whoever explains the idea best. Everyone and everything else can be clicked too, but without a sign. It is left out where it would hide the player, the goal, an item or a mat. In Pallet Town only the `greeter` has one until the player talks to someone or walks off. Who has been talked to is saved as `talks`.

### The story
The thread must hold for someone who clicks on nobody, so it lives in Oak's opening, each `victory` (which hands over the Codedex or a page, and names the next town) and the ending. Townsfolk only add to it. Team Rocket is first mentioned in Saffron, and returns in Cinnabar and Viridian. A `page` explains the idea in plain words. Pages are signed from the earned badges, so nothing extra is saved for that. Keep messages to about 130 characters.

### Indigo Plateau
The end of Kanto: the rooms of the Elite Four and the Champion's hall in one picture, as in Ever Grande City. Lorelei's ice, Agatha's numbers and Lance's claws change on every run; Bruno's pillars never do. Pillars fill three tiles. Lorelei, Agatha, Lance and Blue stand exactly where `run()` should stop, so do not move them. It has no practice round.

### Teaching before the first run
A page's `example` and `caption` are also shown in the message box on arrival and beside every hint. On a phone it is folded, or it would push Run off the screen. So the example must not give the way to the badge away: point it in another direction, and keep it to 5 lines of at most 42 letters. Longer ones are cut off, as are the starters' lines in a narrow editor. Until the badge is won, the page in the Codedex is a draft with only the example; the win adds the teacher's words.

### Regions
A `Region` has a home, levels and routes, with its own Codedex pages and badges. Components get the region they should show; none of them may import `kanto`. The town map lets you travel between them. All progress is saved by name, so towns, routes and badges need names that differ between regions too: Hoenn's Victory Road must be called something else. The tests check that. Which region the player is in follows from the last place they were.

The controls are the same in every region: the layout, the header, the editor, hints and dialogs hold no names, words or pictures of a region. Those are data. How the player looks is in the region's `heroes`. The professor, the opening and the ending are in the region's `story.ts`; whoever gives a gift, and whatever sleeps on the road, say in the town's file who they are (`gift`, `sleeper`). If a new region seems to need a change to a component, first see whether it can be a field in `regions/types.ts`.

### Hoenn
Kanto is about what to do, Hoenn about what to remember. Its one new command is `read()`, which gives what the `notes` say on the player's tile: a number, a string, a list or a record. A town that offers `read()` but not `canMove()` refuses the latter, or one could feel one's way to the badge. Eight towns have a gym. The others give a gift (`isItem`) and have no practice round.

What changes between runs is drawn by the game from these fields, all in `regions/types.ts`:

- `buildings` stand in the way, such as Rustboro's rocks and the graves in Ever Grande. `mats` lie flat on tiles one can walk on: Mossdeep's coloured tiles, the bridges of Pacifidlog.
- `items` and `duds` may each have their own `sprite`. Picking up a dud ends the run. If a real item was left lying before it, `passed` is said in place of `says`.
- `barriers` close some tiles until every item is picked up, or until all of their `ice` has been stepped on. One can be a sprite, a person, or only a row of G tiles, like the beam in Mauville.
- `ice` bears one only once. The town's floors must be crossed without a gap.
- `traps` end the run. With a `sprite` the tile breaks before the player steps on it, as on Fortree's bridges.

Dewford has six floor plans, each with its own picture (`otherSceneries`), and is `dark`. `tunes` swaps some sounds for the region's own.

The plot follows Pokémon Emerald. The wind has taken Birch's notes about land, sea and sky. Maxie, on Mt. Chimney, has those about the land and wakes Groudon; Archie, in Lilycove, has those about the sea and wakes Kyogre. In Pacifidlog one hears that the two fight in Sootopolis. There the ice rings under the player's steps, which wakes Rayquaza, and it comes down when the town is won (`finale`). In the practice round all three have gone home, and the rain stops in the ending. The Wailmer in Slateport and Pacifidlog are only there to be looked at.

`GUESSES` in `engine.test.ts` lists, for each town, changes to the solution that miss the point. None of them may win.

### Practice rounds
Each town with a gym, and Lavender Town, has one optional extra round on the same map, offered once the town is won. It is the `practice` in the level file: whatever it gives (start, goal, items, hints, `vary`...) replaces the town's own, and the region's `rounds` holds the result. `people` and `sights` only replace those on the same tile; do that for anyone whose words would no longer be true. A round has its own saved program, and the one that wins it is shown on the Codedex page. Rounds have no stars, line limits or counts, on purpose. A round should need the town's idea in a new way, not just the same walk again; add the programs that miss the point to `SHORTCUTS` in the tests.

### Routes
Between two towns lies a route from Kanto with a small program to write, and no map: it prints text, or is a function the game calls. All of them are in the region's `routes.ts`, and the one at index n leads on from `places[n]`; Cerulean Cave comes after the ending. A route is optional, so no town may depend on it. Each brings one new thing, and uses only what the towns and routes before it have taught.

A program must be right with every one of the `cases`, so a printed answer can't win; what is shown is the run with the player's own values. `check` looks at facts, such as a number or how many lines, and never at the player's wording. It says what is wrong in one plain sentence. A starter must run and print something, but not win. Each route has `hints`, and only after the last one is a solution offered; the player's own program is kept aside until they take it back. When a program fails, the window shows the run that went wrong. Once a route is won, anything goes: experiments are no longer judged. The winning program is saved, and what it prints is there when the player comes back. That is the reward: no badge, star or count.

`explain()` and `findSlip()` serve both towns and routes. Slips with text (a missing quote, a curly one from a phone, a forgotten `+`) are in `explainText()`.

### One screen, and installable
On a computer the page never scrolls: the map takes the space the message box leaves, and the editor takes what the buttons leave. Check a change to the layout in a 900×600 window, on Viridian Gym, which has the most buttons. On a phone the map and the editor are small on purpose, so that the map, the message, the code and Run fit together, and nothing floats over the code. Run stands right under the code there. The large text in the settings is a class on the page (`theme.ts`): it swaps the pixel letters and makes every size in `rem` grow, so give text its size in `rem`. For playing offline, `npm run build` lists its files in `files.txt`, `offline.ts` sends that list, and `public/service-worker.js` saves them all. Only the built game does this, but a browser that has it installed also passes `npm start` through the service worker, so that file must never save what it merely sees go by. While there is a server, everything comes fresh from it.

### GitHub Pages
The site is https://ptp28.github.io/poke-code/. The game has been called Code Quest and Codedex Quest before. The names of what is saved still begin with `code-quest-`, or the progress would be lost. The `id` in the manifest and the cache's name are still `codedex-quest`: a new `id` would make an installed game a different app. The site's address is a folder and not the root of an address. The front page is at that address and the game in `play/`; `postbuild` in `package.json` moves them there, and `src/setupProxy.js` does the same for `npm start`. The front page sends an old installed game or a bookmark with `#debug` on to `play/`. The service worker and the manifest stay at the top, for both. So every address in the code starts with `process.env.PUBLIC_URL`, or is relative; one that starts with `/` works on localhost and breaks on the site.

### The front page talks
Anything in `landing.html` with `data-says` speaks when clicked, one line at a time; `|` stands between the lines. A `spot` lies over something in the painted picture, so check the places again after repainting one of those maps. A `secret` is counted. On a small screen, what falls outside its picture is hidden and does not count.

### Sprites
Everything is drawn at 16px per tile and scaled up with CSS. Use only art cut from the ripped sheets in `sheets/`; never draw or generate sprites. If something is missing, ask for the sheet. The one exception is the breaking ice for Sootopolis, which the owner asked for; `scripts/make_ice.py` makes it. Note where a new sheet or sound came from in `CREDITS.md`. Never edit the generated images or `atlas.ts`: change the scripts and run `python3 scripts/build_sprites.py`, then `python3 scripts/build_maps.py` (add a town's name to paint only that one). The tile sheets have a 1px gap between tiles; the map and character sheets are cut by exact position. To add a person, add their row to `LEADERS` or `OTHERS` in the script.

### Sounds
Use only sounds from the original game; never make them up. The one exception is the background music, the walking theme from Pokémon GO, which the owner chose. `simulate()` puts a `sound` on the frames it records, and `App.tsx` plays it with the frame. To add one, name its file in `sounds.ts` and its number or title in `scripts/pick_sounds.py`, then run the script. The numbers are those of the original game's song table, and each effect in use sits in `sheets/sounds/`; the full pack is not in git. A missing file is simply not heard, so the tests check that each one is there.

## Adding a level

1. Add a function for its scenery to the region's `scripts/maps_*.py`, list it in `TOWNS` there and run `python3 scripts/build_maps.py`.
2. Create `levelN.ts` in the region's folder, with its Codedex `page` and its `practice` round, and add it to `levels` in the `index.ts` there.
3. Put its badge in `public/sprites/badges/`.
4. Add the route that leads on from it to the region's `routes.ts`, and its `SHORTCUTS` to `routes.test.ts`.
5. Add the town to `public/towns.html`, and update the story: the counts in the region's home town and `story.ts`, and the page numbers and next town in each `victory`.
6. Add the round's `SHORTCUTS`, and in Hoenn the town's `GUESSES`, to `engine.test.ts`.
7. Run `npm test`. It checks the solution, the star limit, and that every open tile can be reached.

## Adding a region

It gets a folder of its own, as Hoenn has, and is listed in `regions/index.ts`. A region is open from the start.

1. Copy the sheets that get used to a folder in `sheets/`. In the scripts, such a sheet is `cut('hoenn/its file name', ...)`. Note them in `CREDITS.md`.
2. Write its home town (`isHome`), give it to `makeRegion()` in its `index.ts` as `home`, and add levels as above. There is one route for every town, home included.
3. New people, buildings and Pokémon go through `build_sprites.py`, like those of Kanto.
4. Fill in its `story.ts`: the professor, with a picture in `public/sprites`, the opening and the ending.

## Adding a command

Add the name to `COMMANDS` in `engine/commands.ts` and the behaviour to `api` in `engine/simulate.ts`, then list it in the `commands` of the levels that offer it. If it takes or gives a value, see `ANSWERS` in `code.ts`. Its editor buttons are in `BUTTONS` in `CommandInput.tsx`; TypeScript complains until it has a row there.

A player's program runs in a block of its own, so it may use a command's name for something else; Viridian's solution has a parameter called `move`. `move('up')` is the same step as `moveUp()`, offered from Saffron on, where directions in quotes are taught.

## Saving something new

Add it to `Saved` in `storage.ts`, save it with an effect in `App.tsx`, and clear it in `startNewGame()` if it is progress and not a setting.

Progress is saved by the names of towns and routes. If one gets a new name, `renamePlaces()` in `storage.ts` must carry the old one over.

## Dev setup

```bash
npm install
npm start      # http://localhost:3000, the game at /play/
npm test
npm run build
npm run app    # builds, then serves the game to install; needs Python 3
```

Add `#debug` to the game's URL to open every level, show the grid and load each level's solution.
