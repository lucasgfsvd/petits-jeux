# Prompt for the session that builds the plan

Start the session in `~/projects/petits-jeux` and paste the block below.

```
Implement docs/plans/play-first.md in this repo (Petits Jeux, the offline iPad
games for two children aged 3 and 5). Read that plan and CLAUDE.md first.

Why: the children were bored after ten minutes. They did not know where to
touch, many touches did nothing, and the games felt the same. The plan's table
gives today's figures and the targets; `node tests/cold.mjs` measures them.

What to do this session: phases 0, 1, 2 and 3, in that order. They change
shared code (shell, context, grab, home), so every game improves at once.
Stop after phase 3 and report; phases 4 to 6 are content for later sessions.

How to work:
- First sync: git fetch, pull --ff-only. Run `node tests/cold.mjs` and keep
  the summary as the baseline to beat.
- One worktree and branch per phase. Land each phase on main by itself
  (`git push origin <branch>:main` from the worktree) only when these pass:
  node tests/smoke.mjs (needs `python3 -m http.server 8765`),
  node tests/play.mjs, node tests/cold.mjs, node scripts/check-file-sizes.mjs,
  and after `node scripts/build-precache.mjs`. Read each gate's own exit code.
- After each phase print the cold-test summary next to the baseline, and
  update docs/STATUS.toml (next_actions = what is next now).
- Look at what you build: take screenshots with tests/shot.mjs of at least
  the fox, the kart, a "find it" game, shadows and the home, and check the
  hand, the picture bubble and the ripple are really visible.
- A changed gesture or a new first move needs its solver in
  tests/play/solvers/ kept working; solvers play like a child, they never
  call game code.

Rules that do not bend:
- A game must be playable with the sound off. The voice never carries the
  only instruction.
- Every sentence in fr and ja, in js/data/phrases*.js. First instructions are
  one action and at most 45 characters in French.
- No build step, no dependency, no network. Public repo: no personal names,
  no named commercial game or character.
- One concern per file; new shared pieces get their own module
  (js/core/guide.js, js/core/touch-feedback.js, js/core/playlog.js).
  Do not put per-game pointer code in mechanics; extend js/core/grab.js.

Decisions already taken, do not ask again:
- Round 1 after opening a game is guided: the hand shows the real answer.
- Hints: gesture after 4 s idle; answer after 9 s or after one wrong answer
  in the small world, two in the big.
- Games with several ways to play start straight in the next one; the choice
  moves to a corner button.
- A tap on a draggable piece lifts it; a second tap on a place drops it.
- Home: at most 24 cards per world, a "Continue" row first, no game deleted
  (the hidden ones return in phase 4 inside the Learn cards).

Ask me only if a target in the plan's table cannot be met without breaking
one of the rules above. Otherwise decide, build, verify, land, and go on to
the next phase.

At the end give me: the before/after table from tests/cold.mjs, the list of
what to try with the children on the iPad, and what is left for phase 4.
```
