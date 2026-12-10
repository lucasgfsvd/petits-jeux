# Petits Jeux

Offline PWA of learning games for two small children (3 and 5) on an iPad mini, French or Japanese. Plain HTML + ES modules, no build step, no dependencies, no network at play time.

- **A game = a catalog entry** (`js/games/catalog-*.js`): a mechanic name + options, **plus its id on a shelf or in a folder of `js/games/layout.js`** (unlisted games are hidden). The home shows shelves Play (interactive games + memory, first) · Stories · Create · More (simpler toys) · Learn; keep look-alike card games inside Learn folders, never as a wall of similar tiles. A mechanic (`js/mechanics/<name>.js`) exports `round(ctx)`, draws into `ctx.stage`, resolves when solved; toys never resolve. The ctx API is documented in `js/core/context.js`.
- **Every word and sentence has every language** (`fr`, `ja`). Sentences live in `js/data/phrases*.js`, never inline in a mechanic. Japanese prompts avoid the particle は (the iOS voice may read it "ha").
- **Children cannot read**: every instruction is spoken, targets are big, no text-only buttons, no fail states.
- **Play areas stay quiet**: touching the ball (or anything on a court/pitch marked `data-quiet`) plays — throws, kicks — it never names it; words are said when something happens (a goal, a catch).
- **Everything on screen speaks**: a wrong answer names itself (choose() default), a right one is said, and any other word/number is marked with speakable() (js/core/spoken.js); never nest data-say inside an element that already speaks.
- **Stories are data**: one file per story in `js/data/stories/` (format in `kit.js`), listed in `shelf-small.js` / `shelf-big.js`; the player lives in `js/mechanics/story/`.
- **Dragging**: use `makeDraggable()` from `js/core/grab.js` (tap vs. drag decided once for every game; modes position/float/none, list scrolling) or `addRoamer()` (core/roam.js) for vehicles/animals; never write per-game pointer code (exceptions: the dance puppet's joint-turning limbs, `js/mechanics/dance/limbs.js`; held steering/jump buttons in `kart/controls.js` and `jump/controls.js`).
- **Pictures** (`icons/stickers/`, `icons/coloring/`, `icons/scenes/`) are openly licensed or drawn here, each source listed in `icons/stickers/CREDITS.md`; the app is public, so never trademarked characters or real people (style-alike generic art only).
- **Sound** goes to `soundOut()` (js/core/sfx.js), never `ac.destination`: closing a game cuts that bus, so nothing carries into the next game.
- Mechanic CSS goes next to its code via `useStyle()`; shared look in `css/`.
- **After any file change run `node scripts/build-precache.mjs`**: it stamps the version into `sw.js`, which is how installed iPads notice and download the update (`js/core/updates.js`; tested by `tests/update.mjs`).
- Tests open games through `window.__pj.open(id)` / `__pj.ids(world)` (js/app.js), not by clicking tiles.
- Gates: `node tests/smoke.mjs` (needs `python3 -m http.server 8765`) and `node scripts/check-file-sizes.mjs`; `node tests/play.mjs [id]` proves every game can be played (solves rounds with real taps/drags; a new mechanic needs `tests/play/solvers/<mech>.mjs` unless it keeps `ctx.hintTarget` on the answer).
- `node tests/cold.mjs [id]` meets every game as an untold child (does anything point at the first move, do taps react, is the first sentence short); targets and the improvement plan are in `docs/plans/play-first.md`.
