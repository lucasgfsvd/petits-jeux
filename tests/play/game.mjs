// Play one game on a page: open it, check it speaks an instruction, solve
// `rounds` rounds with its solver (each must advance the progress dots), try
// one wrong move that must not advance, or run the toy check for toys.
import { BASE } from './browser.mjs';
import { makeHand, sleep } from './hand.mjs';
import { solverFor } from './registry.mjs';
import { checkToy, watchScreen } from './toys.mjs';

const ROUND_MS = Number(process.env.ROUND_MS || 30000);

async function until(fn, ms, every = 100) {
  const end = Date.now() + ms;
  for (;;) {
    const v = await fn();
    if (v) return v;
    if (Date.now() > end) return null;
    await sleep(every);
  }
}

async function open(page, id) {
  await page.goto(BASE);
  await page.waitForFunction(() => window.__pj, null, { polling: 100, timeout: 20000 }).catch(() => { throw new Error(`the app did not start: ${page.errors.join(' | ')}`); });
  // the home screen unlocks audio on the first tap; __pj.open skips the home tap
  await page.evaluate(() => import('./js/core/sfx.js').then((m) => m.unlockAudio()));
  await page.evaluate((x) => window.__pj.open(x), id);
  await page.waitForFunction(() => window.__pj.ctx && document.querySelector('.game .stage'), null, { polling: 100, timeout: 20000 }).catch(() => { throw new Error(`the game did not open: ${page.errors.join(' | ')}`); });
  return page.evaluate(() => ({ mech: window.__pj.game.mech, toy: !!window.__pj.game.toy }));
}

async function solveRound(hand, solver, n) {
  const start = await hand.dots();
  hand.state = {};
  const ms = solver.timeout || ROUND_MS;
  const end = Date.now() + ms;
  while ((await hand.dots()) === start) {
    if (Date.now() > end) throw new Error(`round ${n + 1} not solved in ${ms / 1000}s`);
    if (!(await hand.page.$('.game'))) throw new Error(`left the game during round ${n + 1}`);
    await solver.step(hand);
    await sleep(150);
  }
  // a full star: wait for the big win to end and the dots to empty
  if (start === 4 && !(await until(() => hand.dots().then((d) => d === 0), 12000))) throw new Error('dots did not reset after the star'); // a star: celebration + gift (+ a landing or a full page: longer)
}

/** → { mech, status: 'ok'|'fail'|'none', why, rounds } */
export async function playGame(page, id, rounds) {
  page.errors.length = 0;
  const { mech, toy } = await open(page, id);
  const solver = await solverFor(mech);
  if (!solver) return { mech, status: 'none', why: 'no solver yet' };
  const hand = makeHand(page);
  await watchScreen(page);
  let why = null;
  let done = 0;
  try {
    if (toy) {
      why = await checkToy(hand, solver);
    } else {
      const asked = await until(() => page.evaluate(() => !!window.__pj.ctx._prompt && window.__said.length > 0), 8000);
      if (!asked) throw new Error('no spoken instruction');
      if (solver.wrong) {
        const before = await hand.dots();
        if (await solver.wrong(hand)) {
          await sleep(900);
          if ((await hand.dots()) !== before) throw new Error('a wrong answer advanced the round');
        }
      }
      for (; done < rounds; done++) await solveRound(hand, solver, done);
    }
  } catch (e) {
    why = e.message.split('\n')[0];
  }
  if (!why && page.errors.length) why = `page error: ${page.errors[0]}`;
  return { mech, status: why ? 'fail' : 'ok', why, rounds: done };
}
