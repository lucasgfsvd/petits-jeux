// Stories test: every story on both shelves, in both languages, is opened from
// its shelf with a real tap and read to the end like a child: on each page one
// prop is touched (it must speak), a choice page takes one branch (fr: the
// first, ja: the last), ▶ turns the page, the quiz is answered by tapping the
// card the game would make glow, and "the end" must come. Page errors fail.
// Run: node tests/stories.mjs [storyId] [--workers=N]   (no server needed)
import { BASE, launch, newPage } from './play/browser.mjs';
import { sleep } from './play/hand.mjs';

const args = process.argv.slice(2);
const only = args.find((a) => !a.startsWith('--'));
const workers = Number(args.find((a) => a.startsWith('--workers='))?.split('=')[1] || 4);

async function tapEl(page, el) {
  await el.evaluate((e) => e.scrollIntoView({ block: 'nearest' }));
  await sleep(50);
  const b = await el.boundingBox();
  if (!b) return false;
  await page.mouse.move(b.x + b.width / 2, b.y + b.height / 2);
  await page.mouse.down();
  await page.mouse.up();
  return true;
}
const said = (page) => page.evaluate(() => window.__said.length);

/** Read one story; → null when fine, else what went wrong. */
async function read(page, { lang, world, id }) {
  page.errors.length = 0;
  await page.goto(BASE);
  await page.waitForFunction(() => window.__pj);
  await page.evaluate((w) => window.__pj.open(`${w === 'small' ? 's' : 'b'}-stories`), world);
  await page.waitForSelector('.st-cover');
  await sleep(300);
  const title = await page.evaluate(async ([sid, w, l]) => {
    const m = await import(`./js/data/stories/shelf-${w}.js`);
    return m.default.find((x) => x.id === sid).title[l];
  }, [id, world, lang]);
  let cover = null;
  for (const c of await page.$$('.st-cover')) if ((await c.innerText()).includes(title)) cover = c;
  if (!cover) return 'cover not found on the shelf';
  await tapEl(page, cover);
  if (!(await page.waitForSelector('.st-scene', { timeout: 5000 }).catch(() => null))) return 'did not open on a tap';
  for (let pages = 0; pages < 40 && (await page.$('.st-scene')); pages++) {
    await sleep(250);
    // touch a prop; a moving one may be missed, so try again, then another one (as a child does)
    const props = (await page.$$('.st-scene .st-prop')).slice(0, 2);
    if (props.length) {
      const before = await said(page);
      for (const p of [props[0], ...props]) {
        await tapEl(page, p);
        await sleep(400);
        if ((await said(page)) > before) break;
      }
      if ((await said(page)) === before) return `page ${pages + 1}: touched props said nothing`;
    }
    const opts = await page.$$('.st-opt');
    if (opts.length) {
      await tapEl(page, opts[lang === 'fr' ? 0 : opts.length - 1]);
      await sleep(500);
      continue; // the choice turns the page itself
    }
    const next = await page.$('.st-nav .st-btn:last-child');
    if (!next || (await next.evaluate((e) => e.disabled))) return `page ${pages + 1}: ▶ missing or disabled`;
    await tapEl(page, next);
    await sleep(150);
  }
  for (let q = 0; q < 6 && !(await page.$('.st-end')); q++) {
    await page.waitForSelector('.stage .card', { timeout: 4000 }).catch(() => {});
    await sleep(1400);
    const hint = (await page.evaluateHandle(() => window.__pj.ctx?.hintTarget || null)).asElement();
    if (!hint) return 'quiz: nothing to answer';
    await tapEl(page, hint);
    await sleep(1500);
  }
  if (!(await page.$('.st-end'))) return 'never reached the end';
  return page.errors.length ? `page error: ${page.errors[0]}` : null;
}

const browser = await launch();
const tasks = [];
const probe = await newPage(browser, 'fr', 'small');
await probe.goto(BASE);
await probe.waitForFunction(() => window.__pj);
for (const world of ['small', 'big']) {
  const ids = await probe.evaluate(async (w) => (await import(`./js/data/stories/shelf-${w}.js`)).default.map((s) => s.id), world);
  for (const lang of ['fr', 'ja']) for (const id of ids) if (!only || id === only) tasks.push({ lang, world, id });
}
await probe.context().close();

let failed = 0;
await Promise.all(Array.from({ length: workers }, async () => {
  const pages = {};
  for (let t = tasks.shift(); t; t = tasks.shift()) {
    const key = `${t.lang}-${t.world}`;
    pages[key] ||= await newPage(browser, t.lang, t.world);
    const why = await read(pages[key], t).catch((e) => e.message.split('\n')[0]);
    if (why) failed++;
    console.log(`${why ? '✗' : '✓'} ${t.lang} ${t.world.padEnd(5)} ${t.id.padEnd(10)} ${why || 'read to the end'}`);
  }
  for (const p of Object.values(pages)) await p.context().close();
}));
await browser.close();
console.log(failed ? `\n${failed} story run(s) failed` : '\nstories ok');
process.exit(failed ? 1 : 0);
