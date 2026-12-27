# AGENTS.md — Code Quest

## What this project is

A just-for-fun browser game built with React + TypeScript, styled after Pokémon FireRed. Players write JavaScript to walk a character through nine Kanto towns; each teaches one programming idea. Before them comes Pallet Town, an open place to try things out. Eight award a gym badge, and Lavender Town gives a flute. The story that ties them together is Professor Oak's Codedex, a Pokédex for programming ideas: each teacher fills in a page.

## Architecture overview

```
.github/workflows/deploy.yml  # Tests, builds and puts every push to main on GitHub Pages
sheets/                    # The ripped sprite sheets and sounds, as downloaded; the game doesn't load them. Only those in use
public/
├── service-worker.js      # Answers from the saved copy when there is no connection
├── manifest.webmanifest   # Name, colours and icons of the installed app
└── icons/ sounds/ sprites/  # Made by the scripts, except the badges and victory.gif
scripts/
├── kit.py                 # Shared tools: cut, lift, put, road, water, forest...
├── pick_sounds.py         # Copies the sounds the game uses into public/sounds
├── build_sprites.py       # Cuts what the game moves or repeats: world.png, people.png, red.png, leaf.png...
└── build_maps.py          # Paints each level's background into public/sprites/maps
src/
├── App.tsx                # State, playback of a run, end-of-run messages
├── theme.ts               # How the page looks: colours, pixel font, image addresses
├── types.ts               # Direction, Position and Player
├── routes.ts              # The programs on the routes between towns, in play order
├── sounds.ts              # Plays the sound effects and the music
├── offline.ts             # Keeps a copy of the built game for playing offline
├── storage.ts             # Badges, stars, player, programs, practice, routes, sound, speed and last place in localStorage
├── storage.test.ts        # Progress survives when a place gets a new name
├── engine/                # No React in here
│   ├── simulate.ts        # The game rules: runs a program and records frames
│   ├── code.ts            # Reads programs before they run: slips, command names, line counts
│   ├── map.ts             # Map lookups, distances, blocked cells, seeded variations
│   ├── runRoute.ts        # Runs a route's program and checks it with several inputs
│   ├── worker.ts          # Runs simulate() or runRoute() off the page's thread
│   ├── runner.ts          # Talks to the worker; stops programs that never end
│   ├── engine.test.ts     # Every level is winnable and its map is sound
│   └── routes.test.ts     # Every route is winnable, and slips with text are explained
├── levels/                # Pallet Town and one file per level; index.ts lists them in play order
├── sprites/atlas.ts       # Generated: where each sprite is in world.png
└── components/
    ├── GameGrid.tsx       # Canvas, walking animation, clickable people and signs
    ├── drawScene.ts       # Draws the background, what each run changes, and the characters
    ├── RouteScreen.tsx    # A route: the request, what the program is given, and what it prints
    ├── CommandInput.tsx   # Code editor with line highlights and insert buttons
    ├── Example.tsx        # The few lines of code beside the message on arrival and with a hint
    ├── highlight.tsx      # Colours for the code editor
    ├── AppHeader.tsx      # The bar at the top: map, Codedex, badges, new game, settings
    ├── Settings.tsx       # The gear's menu: music, sounds, animation speed, debug mode
    ├── TownMap.tsx        # Level select, in a dialog
    ├── TrainerCard.tsx    # Trainer card: badges and stars, in a dialog
    ├── Codedex.tsx        # Oak's notebook: one page per level
    ├── Intro.tsx          # The opening: Oak's talk, then "boy or girl" at the start of a game
    ├── HallOfFame.tsx     # The ending
    ├── NewGame.tsx        # Asks before a new game erases everything
    ├── OakTalk.tsx        # Oak's messages, one at a time; used by both
    ├── DialogBox.tsx      # Message window
    └── LevelCompleteBanner.tsx
```

## Key concepts

### Simulate first, animate afterwards
`simulate()` plays the whole program at once and returns a list of frames, each with the full game state after that step. `App.tsx` then shows them one by one. That is why `canMove()` and `readNumber()` can return real answers.

### The first mistake ends the run
A failed command (walking into something, `portal()` off a cave, a wrong quiz path) stops the program, and `RunResult.error` says why in plain words. Keep it that way: it is what stops later, vaguer messages hiding the real cause, and what stops brute-force programs winning the levels that vary. `code.ts` catches slips such as missing brackets, Python syntax and `moveRight(3)` before the program runs; add new ones there with a case in the tests.

### Variations
A level with `vary` gets a new layout from a seed. A run is tried on several seeds and must win them all; if one fails, that is the one shown. `simulate()` is the single place where a level is won.

### Where player code runs
In a Web Worker that is used for one run only, through `new Function` with only the game commands and a recording `console` passed in. There is a limit on steps, and the worker is stopped if it takes too long. Line numbers come from the error stack, so they are missing in browsers that don't include them.

### Maps
Each level has two halves that must agree. `scenery` is a picture painted by `scripts/build_maps.py`, with everything that never changes. `map` has one string per row and says where one can walk; the legend is in `levels/types.ts`. The game draws the rest on top: people, badges, items, pads, arrows, and `buildings`, which are only for houses that move between runs. `sights` give painted things a name and something to say. After changing either half, play the level and look: the tests only check that the picture is the right size.

### Pallet Town
The one place without a route, marked `isHome`. A program carries on from where the player stands, walking into someone starts a talk (`RunResult.met`), and `startGame()` wins from anywhere. Winning gives the Codedex, which is saved among the badges and opens Pewter City. `PLACES` is every town, Pallet Town first, so an index there is also the level's number; `LEVELS` is only the nine that teach something. Use `LEVELS` for anything about pages, stars or badges.

### The story
The thread must hold for someone who clicks on nobody, so it lives in Oak's opening, each `victory` (which hands over the Codedex or a page, and names the next town) and the ending. Townsfolk only add to it. Team Rocket is first mentioned in Saffron, and returns in Cinnabar and Viridian. A `page` explains the idea in plain words. Pages are signed from the earned badges, so nothing extra is saved for that. Keep messages to about 130 characters.

### Teaching before the first run
A page's `example` and `caption` are also shown in the message box on arrival and beside every hint. So the example must not give the way to the badge away: point it in another direction, and keep it to 5 short lines. Until the badge is won, the page in the Codedex is a draft with only the example; the win adds the teacher's words.

### Practice rounds
Each teaching town has one optional extra round on the same map, offered once the town is won. It is the `practice` in the level file: whatever it gives (start, goal, items, hints, `vary`...) replaces the town's own, and `ROUNDS` in `levels/index.ts` holds the result. `people` and `sights` only replace those on the same tile; do that for anyone whose words would no longer be true. A round has its own saved program, and the one that wins it is shown on the Codedex page. Rounds have no stars, line limits or counts, on purpose. A round should need the town's idea in a new way, not just the same walk again; add the programs that miss the point to `SHORTCUTS` in the tests.

### Routes
Between two towns lies a route from Kanto with a small program to write, and no map: it prints text, or is a function the game calls. All of them are in `routes.ts`, and the one at index n leads on from `PLACES[n]`; Victory Road comes after the ending. A route is optional, so no town may depend on it. Each brings one new thing, and uses only what the towns and routes before it have taught.

A program must be right with every one of the `cases`, so a printed answer can't win; what is shown is the run with the player's own values. `check` looks at facts, such as a number or how many lines, and never at the player's wording. It says what is wrong in one plain sentence. A starter must run and print something, but not win. Each route has `hints`, and only after the last one is a solution offered; the player's own program is kept aside until they take it back. When a program fails, the window shows the run that went wrong. Once a route is won, anything goes: experiments are no longer judged. The winning program is saved, and what it prints is there when the player comes back. That is the reward: no badge, star or count.

`explain()` and `findSlip()` serve both towns and routes. Slips with text (a missing quote, a curly one from a phone, a forgotten `+`) are in `explainText()`.

### One screen, and installable
On a computer the page never scrolls: the map takes the space the message box leaves, and the editor takes what the buttons leave. Check a change to the layout in a 900×600 window, on Viridian Gym, which has the most buttons. On a phone the map and the editor are small on purpose, so that the map, the message, the code and Run fit together, and nothing floats over the code. For playing offline, `npm run build` lists its files in `files.txt`, `offline.ts` sends that list, and `public/service-worker.js` saves them all. Only the built game does this, but a browser that has it installed also passes `npm start` through the service worker, so that file must never save what it merely sees go by. While there is a server, everything comes fresh from it.

### GitHub Pages
The game was called Codedex Quest for a while, and the repository still is. So the site is https://ptp28.github.io/codedex-quest/, and the `id` in the manifest and the cache's name keep it too: a new `id` would make an installed game a different app. That address is a folder and not the root of an address. So every address in the code starts with `process.env.PUBLIC_URL`, or is relative; one that starts with `/` works on localhost and breaks on the site.

### Sprites
Everything is drawn at 16px per tile and scaled up with CSS. Use only art cut from the ripped sheets in `sheets/`; never draw or generate sprites. If something is missing, ask for the sheet. Note where a new sheet or sound came from in `CREDITS.md`. Never edit the generated images or `atlas.ts`: change the scripts and run `python3 scripts/build_sprites.py`, then `python3 scripts/build_maps.py` (add a town's name to paint only that one). The tile sheets have a 1px gap between tiles; the map and character sheets are cut by exact position. To add a person, add their row to `LEADERS` or `OTHERS` in the script.

### Sounds
Use only sounds from the original game; never make them up. The one exception is the background music, the walking theme from Pokémon GO, which the owner chose. `simulate()` puts a `sound` on the frames it records, and `App.tsx` plays it with the frame. To add one, name its file in `sounds.ts` and its number or title in `scripts/pick_sounds.py`, then run the script. The numbers are those of the original game's song table, and each effect in use sits in `sheets/sounds/`; the full pack is not in git. A missing file is simply not heard, so the tests check that each one is there.

## Adding a level

1. Add a function for its scenery to `scripts/build_maps.py`, list it in `TOWNS` and run the script.
2. Create `src/levels/levelN.ts`, with its Codedex `page` and its `practice` round, and add it to `LEVELS` in `src/levels/index.ts`.
3. Put its badge in `public/sprites/badges/`.
4. Add the route that leads on from it to `ROUTES`, and its `SHORTCUTS` to `routes.test.ts`.
5. Update the story: the counts in `palletTown.ts` and `HallOfFame.tsx`, and the page numbers and next town in each `victory`.
6. Add the round's `SHORTCUTS` to `engine.test.ts`.
7. Run `npm test`. It checks the solution, the star limit, and that every open tile can be reached.

## Adding a command

Add the name to `COMMANDS` in `engine/code.ts` and the behaviour to `api` in `engine/simulate.ts`, then list it in the `commands` of the levels that offer it. If it takes or gives a value, see `ANSWERS` in `code.ts`. Its editor buttons are in `BUTTONS` in `CommandInput.tsx`; TypeScript complains until it has a row there.

A player's program runs in a block of its own, so it may use a command's name for something else; Viridian's solution has a parameter called `move`. `move('up')` is the same step as `moveUp()`, offered from Saffron on, where directions in quotes are taught.

## Saving something new

Add it to `Saved` in `storage.ts`, save it with an effect in `App.tsx`, and clear it in `startNewGame()` if it is progress and not a setting.

Progress is saved by the names of towns and routes. If one gets a new name, `renamePlaces()` in `storage.ts` must carry the old one over.

## Dev setup

```bash
npm install
npm start      # http://localhost:3000
npm test
npm run build
npm run app    # builds, then serves the game to install; needs Python 3
```

Add `#debug` to the URL to open every level, show the grid and load each level's solution.
