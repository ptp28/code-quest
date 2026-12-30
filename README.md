# Poké Code

**Play it: https://ptp28.github.io/poke-code/**

A just-for-fun mini game in the style of Pokémon FireRed. Professor Oak has made a Codedex: a notebook like the Pokédex, but for programming ideas. All ten of its pages are blank. You start at home in Pallet Town and travel Kanto by writing JavaScript. Each town teaches one idea, and its teacher then fills in a page. Eight of them lead a gym and give you a badge. Old Mr. Fuji in Lavender Town gives you a flute instead, and the last page is at the Pokémon League on Indigo Plateau.

![Celadon City, with the code editor beside the map](docs/screenshot.png)

## How to play

Choose to play as the boy (Red) or the girl (Leaf); that choice holds until you start a new game. You begin in Pallet Town, which you can explore as you like: every program carries on from where you stand, and people talk when you walk into them. There is a secret in each corner. When you are ready, call `startGame()`, and Oak gives you the Codedex and opens the road to Pewter City.

In every other town, write a program that walks from the start tile to the badge and calls `collectBadge()`. In Lavender Town, wake Snorlax and leave by the road south. There, every run begins at the start tile.

| Command | Effect | From level |
|---|---|---|
| `moveUp()` `moveDown()` `moveLeft()` `moveRight()` | Walk one tile | Pallet Town |
| `startGame()` | Take the Codedex and begin the journey, from anywhere in Pallet Town | Pallet Town only |
| `collectBadge()` | Pick up the badge you're standing on and finish the level | 1 |
| `portal()` | Go through the cave or teleport pad you're standing on | 2 |
| `takeGift()` | Take Mr. Fuji's flute, and get today's tune as the answer | 5 |
| `play(tune)` | Play a tune to Snorlax | 5 |
| `pickUp()` | Pick up the item you're standing on | 6 |
| `move('right')` | Walk one tile in the direction you give: `'up'`, `'down'`, `'left'` or `'right'` | 7 |
| `canMove('right')` | `true` if the next tile that way is clear | 7 |
| `readNumber()` | The number on the quiz machine you're standing at | 8 |

Any JavaScript works: loops, functions, variables, `console.log()`. **Ctrl/Cmd + Enter** runs the program. The line being played is highlighted. A run stops at its first mistake, and the game says which line it was and marks the tile on the map. The one-step buttons are for looking around and can't win a level. Click people, Pokémon, signs and buildings to hear what they have to say, or press **Hint**. **Grid** draws lines around the tiles, for counting steps.

The bar at the top opens the town map, the Codedex and the trainer card with your badges. The gear opens the settings: music, sounds, animation speed and debug mode. **New game** starts over: after asking, it erases your progress and your programs, but keeps your sound settings. The gear also has larger, plainer text. The sound effects are FireRed's own, Hoenn's tunes are from Ruby and Sapphire, and the music is the walking theme from Pokémon GO.

## Levels

| Level | Teaches |
|---|---|
| Pallet Town | Nothing yet: look around and try the commands |
| 1: Pewter City | Commands run in order |
| 2: Cerulean City | Order matters |
| 3: Vermilion Harbor | `for` loops |
| 4: Celadon City | Looping a pattern of steps |
| 5: Lavender Town | Keeping an answer in a variable |
| 6: Fuchsia City | Writing your own function |
| 7: Saffron City | `while` and `canMove()` |
| 8: Cinnabar Island | `if` / `else` |
| 9: Viridian Gym | Everything together |
| 10: Indigo Plateau | Breaking a big job into small functions |

## Hoenn

The town map also leads to a second region, in the style of Pokémon Emerald. Kanto is about telling a computer what to do; Hoenn is about what it should remember. The wind has blown Professor Birch's notes all over Hoenn, and sixteen towns each give a page back. Eight have a gym with a badge, and the others give a gift.

Its new command is `read()`, which gives you whatever is written where you stand: a number, a word, a list or a record.

| Level | Teaches |
|---|---|
| Littleroot Town | Nothing yet: look around |
| 1: Oldale Town | Reading once and using it twice |
| 2: Rustboro City | A function with two inputs |
| 3: Dewford Town | Two conditions at once |
| 4: Slateport City | A running total |
| 5: Mauville City | `%`, what is left over |
| 6: Verdanturf Town | `break` |
| 7: Mt. Chimney | Going through a list with `for...of` |
| 8: Lavaridge Town | Places in a list, from its end |
| 9: Fallarbor Town | The biggest in a list |
| 10: Petalburg City | Records |
| 11: Fortree City | Building a list with `push()` |
| 12: Lilycove City | `includes()` |
| 13: Mossdeep City | Looking things up in a table |
| 14: Pacifidlog Town | A list of records |
| 15: Sootopolis City | Loops in loops |
| 16: Ever Grande City | Everything together |

Seventeen routes lie between them, from Route 101 to the Sky Pillar. It is better to play Kanto first if you are new to code.

## Stars, routes and practice

Each badge (or the flute) opens the next town on the Town Map. Finishing within a level's line limit also earns a star. Levels 5 and 7 to 10 of Kanto and all of Hoenn change on every run, and a program only wins if it works on several variations, so lucky guesses don't count.

Between the towns of Kanto lie eleven **routes**, from Route 1 to Cerulean Cave. There is no map there: you write small real programs with text, numbers, lists and functions, such as a sign, a bill or a battle. Each has two hints, and then a solution if you want one. They are optional, and the town map lists them all.

Every town of Kanto except Indigo Plateau, and every gym town of Hoenn, also offers a **Practice** round once you have won it: one optional extra task on the same map, with a new start and goal. There is no star and no line limit. The program you win it with is kept on that town's Codedex page.

The **Codedex** button at the top opens the notebook. Each page keeps the idea of a town, with a short example that you also see when you arrive. The teacher signs the page when you win. Filling all the pages of a region opens its Hall of Fame. Badges, stars, your code and your character are saved in your browser.

## Debug mode

Add `#debug` to the game's URL, or turn it on in the settings, under the gear in the top bar. It opens every level, shows the grid and puts a working solution in the editor. Your own code comes back when you turn it off. Debug wins earn badges but not stars.

## Setup

```bash
npm install
npm start        # development server at http://localhost:3000, the game at /play/
npm run build    # production bundle → build/
npm run app      # builds the game and serves it at http://localhost:3000, ready to install
npm test         # checks that every level can be won
```

`npm run app` needs Python 3, and nothing beyond what comes with it.

The images and sounds in `public/` are ready to use. The sheets they were cut from, and the scripts that did it, are not part of this repository.

See [AGENTS.md](AGENTS.md) for how the code is organised and how to add levels, commands or sprites.

## Install it as an app

Open https://ptp28.github.io/poke-code/play/ in your browser and choose **Install** in the address bar or the menu. Some browsers call it **Add to Dock** or **Add to Home Screen**.

To install the version on your own computer: stop `npm start`, run `npm run app`, open http://localhost:3000/play/ in your browser and install it the same way. After that the app opens in its own window and works without the server or a connection. Your progress is kept, because the address is the same. After changing the code, run `npm run app` again and open the app once. Once installed, http://localhost:3000/play/ shows the saved copy even when no server is running.

On a computer everything fits on one screen, from a window of about 900×600. On a phone the page scrolls.

## Deployment

Every push to `main` runs the tests, builds the game and puts it on GitHub Pages. If a test fails, the site stays as it was. The steps are in [.github/workflows/deploy.yml](.github/workflows/deploy.yml).

## Built with

- React 18 + TypeScript
- Material UI (MUI)
- Create React App
- Acorn, which reads the player's program before it runs

## Credits

The sprites, maps, music and sound effects come from the Pokémon games and belong to their owners. [CREDITS.md](CREDITS.md) lists where each one came from, and who ripped it where that is known.

The code, story, texts and map layouts were made using AI: Claude, by Anthropic. The art and sounds were not, apart from some breaking ice.

## Licence

[MIT](LICENSE), for the code and texts only. The art, music and sounds belong to their owners, and are not covered by it.
