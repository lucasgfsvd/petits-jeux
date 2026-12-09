# Petits Jeux

62 offline learning games for a 3-year-old (🐥) and a 5-year-old (🦁), in
French or Japanese, behind one icon on the iPad. No App Store, no account,
no internet once installed.

## Put it on the iPad (once, with wifi)

1. On the iPad, open the app's link in **Safari** (not Chrome).
2. Tap **Share** (□↑) → **Add to Home Screen** → **Add**.
3. Open it from the new icon **once while still on wifi**, wait 5 seconds:
   every game is now stored on the iPad.
4. **Airplane mode test:** switch on airplane mode, close the app (swipe up),
   open it again and try a few games from each world.

Do this in the **last few days before the flight**: iOS may delete the offline
copy of a home-screen app that has not been opened for some weeks.

**Updates are automatic.** Whenever the app is opened (or the iPad comes back
online while it is open), it checks for a new version, downloads every game in
the background, and switches to it the next time the home screen shows — never
in the middle of a game. Nothing to reinstall: one icon, always up to date.
Before the flight, just open it once on wifi and give it a few seconds.

## Before the flight (5 minutes)

- **Voices:** Settings → Accessibility → Spoken Content → Voices → download a
  French voice (e.g. *Audrey (Enhanced)*) and a Japanese one (e.g. *Kyoko
  (Enhanced)*). The games work with the basic voices, but these sound much
  nicer and are fully offline.
- **Volume:** turn the volume up and make sure the iPad is not in silent mode
  (the game sounds follow it; the voice does not).
- **Keep them in the app — Guided Access:** Settings → Accessibility → Guided
  Access → On, set a passcode. Open Petits Jeux, triple-click the top button →
  Start. The kids can no longer leave the app; triple-click + passcode to end.
- **Headphones for kids** (volume-limited) save the neighbours.

## How the kids use it

- Top left: 🐥 **3** or 🦁 **5** picks their world. Top right: 🇫🇷 / 🇯🇵
  switches the language of **every** game.
- The home screen has four shelves: 📚 Histoires · 🎮 Jouer · 🎨 Créer · 🧠 Apprendre. The learning games are grouped in folders (🔤 words, 🔢 numbers, 🕒 time…); ⬅️ goes back.
- Tap a big picture to play. 🏠 goes back, 🔊 repeats the instruction.
- Every instruction is spoken; nobody needs to read. If they do nothing for
  a while, the instruction is repeated and the answer glows. After two wrong
  taps, the answer glows too.
- 📚 **Histoires**: illustrated stories read aloud page by page (◀ ▶, 🔊 re-reads); touching a character or anything in the picture makes it move and speak; a short quiz at the end.
- 🎮 **Jouer**: 🚦 car town with rescue missions (fire, thief, ambulance, tow truck, rubbish, school bus, post, boat), 🏎️ kart race, ⚽ football penalties, 🏀 basketball, 💃 dance (the voice says "saute !", "tape dans tes mains !"… and they press the matching picture under the stage; the 5-year-old also taps the dancer's own hand or knee for "lève la main droite !"), 🟥 dance mat and 🎼 music copy-me games (a short pattern of colours or notes plays, then they repeat it), 🎣 fishing, 🦖 dinosaur dig, 🚀 rocket launch, 🐄 farm and 🦒 zoo playgrounds, 🥁 drums, balloons, puzzles and more.
- 🎨 **Créer**: 🖼️ the studio (plain, glitter and neon brushes in 11 inks incl. rainbow, paint pot, shapes, picture sticker packs + ~320 emoji stickers that say their name and can grow/shrink/turn, scenes and colouring pages, undo, a clear that asks for a ✔️ first, a gallery of saved drawings on the iPad), 🍳 cooking (burger, pizza, sushi, cake, ice cream for an animal customer), 👗 dress-up (everyday, princess, superhero and K-pop stage sets; 🎤 makes the character dance).
- 🧠 **Apprendre**: folders of word, number, letter, time and thinking games — mostly find-it scenes (everything moves and says its name when touched), a counting basket, a clock whose hands they drag (it says the time), a calendar to explore and days/months songs.
- 5 right answers = a big ⭐ (counted on the tile), and the game gets a bit harder.

## For the developer

Plain HTML + ES modules, no build step, no dependencies.

```sh
python3 -m http.server 8765                 # serve locally
node scripts/build-precache.mjs             # after ANY change (updates the offline list + version)
node tests/smoke.mjs [gameId]               # opens every game in fr + ja and taps around
node tests/play.mjs [gameId] [--star]       # plays every game: solves rounds, checks toys react
node scripts/check-file-sizes.mjs           # modularity gate
```

A game is one line in `js/games/catalog-small.js` / `catalog-big.js`: a
mechanic (`js/mechanics/<name>.js`, which exports `round(ctx)`) plus options.
Words live in `js/data/`; every word and sentence has `fr` and `ja`. To add a
language, add it to `LANGS` in `js/core/i18n.js` and give every word and
phrase that key.
