# Play first: making the games obvious and worth staying in

Written 2026-12-10, after the children were bored within ten minutes.

## The problem, measured

`node tests/cold.mjs` opens every game as a child who was told nothing: it
waits, taps twelve places, and reports what came back. On 2026-12-10:

| What a child meets | Today | Target |
|---|---:|---:|
| Games where something on screen points at the first move | 15 / 109 | all |
| Taps that get any reaction (median game) | 42 % | 90 % or more |
| Games where at most 1 tap in 3 reacts | 44 / 99 | 0 |
| First instruction longer than 60 characters | 12 | 0 |
| Wait before a hint when the child does nothing | 14 s | 4 s |
| Tiles on the home screen (per world) | about 50 | 24 or fewer |
| Tiles that are a "listen, pick the right one" quiz | 56 / 109 | under 25 % |
| Rounds before a game stops getting harder | 10 | 30 |
| Things a star gives the child | a number on a tile | a sticker, a step on the trip |

What the numbers mean in practice:

- **Unclear.** The only instruction is a sentence from the iPad voice. On a
  plane it is easy to miss, and then the screen is a still picture.
- **Deaf.** Empty areas ignore touches, and drag games ignore taps.
- **Repetitive.** Half the tiles are the same quiz; every game rewards with
  the same star; the real games (kart, fox, kitchen, stories) are short.
- **Pointless.** Nothing is collected, unlocked or built.

Eight hours from one app is not realistic for a 3-year-old. The aim is
20 to 30 minutes at a time without help, several times over a flight.

## Rules that every phase keeps

- No build step, no dependency, no network at play time.
- Every sentence in `fr` and `ja`, in `js/data/phrases*.js`.
- **A game must be playable with the sound off.** New rule: the voice adds
  words, it never carries the only instruction.
- No named commercial game or character; pictures openly licensed or drawn here.
- One concern per file, `scripts/check-file-sizes.mjs` green.
- After any change: `node scripts/build-precache.mjs`.
- Each phase lands on `main` alone, with `tests/smoke.mjs`, `tests/play.mjs`
  and `tests/cold.mjs` run, and `docs/STATUS.toml` made true.

## Phases, in the order to build them

Phases 0 to 3 change shared code, so every game gains at once. Do them first
and in order. Phases 4 to 6 are content and can run in parallel worktrees.

### Phase 0. A measuring stick and a play log

1. Turn `tests/cold.mjs` into a ratchet: a baseline file records today's
   figures per game; a game may improve, never get worse; a new game must meet
   the targets. Same idea as the file-size gate.
2. Add a "sound off" check to it: with speech silenced, each game still shows
   what is asked (see phase 1, the picture bubble).
3. `js/core/playlog.js`: for each game, on the iPad only, store opens, seconds
   played, rounds won, and exits within 30 seconds. A parent page (long press
   on the world button, 2 s) lists the games by time played and by quick exits.
   This is how a real session with the children tells us what failed.

Done when: the ratchet runs in the gate list of `CLAUDE.md`; the parent page
shows a played session.

### Phase 1. Show, don't tell

1. `js/core/guide.js`: a hand that performs a gesture on screen. Four moves:
   `tap(el)`, `drag(from, to)`, `hold(el)`, `swipe(points)`. It is drawn above
   the stage, never blocks touches, and stops the moment the child touches.
2. Each mechanic declares its first move: `ctx.how = { move, from, to }`
   (a function, so it follows the round). Default when a mechanic sets only
   `ctx.hintTarget`: the hand taps it.
3. The shell (`js/core/shell.js`) plays the hand:
   - **Round 1 after opening a game is a guided round**: the hand shows the
     real answer. The child succeeds at once and has seen the gesture.
   - Later rounds: after 4 s without a touch the hand shows the gesture on a
     neutral spot; after 9 s, or after one wrong answer in the small world
     (two in the big), it shows the answer and the sentence is said again.
   - Replace `IDLE_MS = 14000` in `js/core/context.js` with these two steps.
4. **Picture bubble.** Next to 🔊, the thing asked for is shown as a picture
   (the animal, the colour, the number of dots) 4 s after the question, at once
   when the sound is off. `ctx.ask(fn, { picture })`. Tapping it repeats.
5. **Short sentences.** One action, 45 characters at most in French. Rewrite
   the 12 long ones (basketball, dinosaurs, drums, dress-up, "le plus",
   big fox, big chores, "le plus grand nombre"). The second half of each
   sentence becomes a hand move.
6. **No menu before play.** Football, dinosaurs, kart, kitchen and dance start
   straight in the next way to play (the rotation `core/modes.js` already
   keeps). A corner button with the pictures opens the choice.

Done when: `tests/cold.mjs` reports all games pointing, 0 long sentences, and
the sound-off check passes.

### Phase 2. No dead touch

1. Shell-level fallback: a touch that no game element handled draws a small
   ripple with a soft sound, and the nearest thing that can be touched hops.
   One place (`js/core/touch-feedback.js`), all games.
2. `js/core/grab.js`: a tap on something that must be dragged no longer does
   nothing. The piece lifts and the places it can go pulse; a second tap on a
   place drops it there. Dragging keeps working. Shadows, sorting, months and
   seasons, puzzle, feeding, chores and dress-up gain it without their own code.
3. Big targets: nothing a child must touch is smaller than 88 px. Known small
   ones: rocket parts, studio tools, clock buttons, dance buttons, song
   buttons. `tests/cold.mjs` lists any touchable element under 60 px.
4. Xylophone and animal sounds gave 0 of 12 in the test: find out whether that
   is the test (mouse versus touch) or the game, and fix whichever it is.

Done when: median reaction is 90 % or more and no game is at 1 in 3 or below.

### Phase 3. A home made of pictures

1. Tiles become large picture cards, with a small moving preview where cheap
   (the fox hops, the kart drives). The written name stays, small, for parents.
2. Each world shows at most 24 cards: one row "Continue" (the last three
   played), then Play, Stories, Create, Learn. Rows scroll sideways.
3. The two Play shelves stop being identical: the small world leads with the
   fox, car town, fishing, dinosaurs, balloons; the big with kart, football,
   basketball, rocket, the shop.
4. Learn shrinks to four cards per world (see phase 4).

Done when: a world's home fits the card budget and `tests/smoke.mjs` reaches
every game.

### Phase 4. Fewer tiles, deeper games

1. **One "find it" game instead of twelve.** `seek` gets a `tour` option: each
   round is another scene (meadow, market, street, sea, sky, stage…) with its
   own words. Same for the big world. The 24 seek tiles become 2.
2. **A surprise bag (🎁).** A game whose every round is a different mechanic
   drawn from a list (find, puzzle, balloons, memory, shadows, feeding, hide
   and seek, sorting). It lives in the shell: a catalog entry with
   `mix: [ids]`. This is the cheapest cure for sameness.
3. The other one-question quizzes (seasons, morning and evening, sums,
   reading, first sound, sequences, who left, days) sit behind the four Learn
   cards: Words, Numbers, Letters, Time, each one a surprise bag of its topic.
   Nothing is deleted; `layout.js` changes, the mechanics stay.
4. **Levels keep going.** `ctx.level` rises to 5 (was 2). Each mechanic's
   option arrays get three more steps; where a game cannot grow, it changes
   scene or pool instead.
5. **Depth for the games that work**, one worktree each:
   - Kart: 4 tracks to 8; karts and hats won on the trip (phase 5).
   - Fox: 5 themes to 10 (new pools: vehicles, clothes, sky, music, jobs).
   - Car town: twice the missions; a night version of the town.
   - Kitchen: 5 dishes to 10; a customer who reacts to the plate.
   - Stories: 5 to 10 per world.
   - Fishing, dinosaurs, rocket: one new way to play each.
6. **Four new toys of kinds that are missing** (original, no borrowed names):
   a pet to feed, wash and put to bed; a train set (lay track, the train runs);
   blocks that stack and fall; a maze to trace with a finger.

Done when: quiz tiles are under 25 % of each home and each game above has its
new content with a solver in `tests/play/solvers/`.

### Phase 5. A reason to continue

1. **Sticker album.** A star opens a gift: a sticker (the app has six packs)
   flies into an album, a card on the home. Stickers won are the ones the
   studio offers first. A full page gives a kart, a fox hat or an outfit.
   State in `js/core/store.js` (`album`), drawing in `js/album/`.
2. **The trip.** A strip at the top of the home: a small plane on a dotted
   route with 40 stops. Each star moves it one stop; the next stop shows the
   picture of a game of another kind than the last one, and that card bounces.
   It answers "what do I play now" and forces variety. Landing spots give a
   bigger gift.
3. **Different celebrations.** `js/core/celebrate.js` gets five (balloons,
   fireworks, the fox dancing, a rain of stickers, a rocket). Never the same
   twice in a row.
4. **The fox is the guide.** It already plays football, basketball and the
   jump game. It sits on the home, and the hand of phase 1 is its paw.

Done when: a star gives a sticker and a step, both survive a restart, and the
play test covers the album.

### Phase 6. Sound and look

1. Quiet background music made in code (like `ballet/music.js`), one loop per
   kind of game, sent through `soundOut()`. A music switch on the parent page.
2. The plain cream games (feeding, hide and seek, seasons, shadows, memory,
   order) get a scene from `icons/scenes/` or a new drawn one.
3. Softer, rounder effects in `js/core/sfx.js` (a pop, a whoosh, a chime).

## After each phase: ask the children

Ten minutes, one child, parent silent. Then open the parent page and read:
which games were left within 30 seconds, which were played longest. The quick
exits are the next fixes; they come before the next phase.

## Not in this plan

Recorded human voices, an App Store build, more languages, accounts or
anything that needs a network.
