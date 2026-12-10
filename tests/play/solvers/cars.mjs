// The car town (js/mechanics/cars.js) is a toy; touching it must react, and
// its missions must be playable the way a child plays them: wait for the
// pulsing place, drag the vehicle it asks for there (then on to the building
// it carries someone to) and a medal is won. Then the corner button turns
// day into night (or back) in place.
const medals = (page) => page.evaluate(() => Number(document.querySelector('.game .t-medals span')?.textContent || 0));
const night = (page) => page.evaluate(() => document.querySelector('.game .town')?.classList.contains('night'));

async function playMission(hand) {
  const { page } = hand;
  const marker = await page.waitForSelector('.game .t-marker', { timeout: 12000 }).catch(() => null);
  if (!marker) return 'no mission came';
  const { vehicle, to, mission } = await marker.evaluate((el) => ({ ...el.dataset }));
  const before = await medals(page);
  for (let i = 0; i < 16 && (await medals(page)) === before; i++) {
    const car = await hand.one(`.roam[data-vehicle="${vehicle}"]`);
    const carrying = await car.evaluate((el) => !!el.querySelector('.carry'));
    const where = carrying ? await hand.one(`.t-bld[data-building="${to}"]`) : await hand.one(`.t-marker[data-mission="${mission}"]`);
    if (where) await hand.drag(car, where, { steps: 12 });
    await hand.sleep(350);
  }
  return (await medals(page)) > before ? null : `mission ${mission} (${vehicle}) not won`;
}

export async function toy(hand) {
  const car = await hand.one('.roam[data-vehicle]');
  const said = await hand.page.evaluate(() => window.__said.length);
  await hand.tap(car);
  // it honks first (a siren is long), then says its name
  for (let i = 0; i < 30 && (await hand.page.evaluate(() => window.__said.length)) <= said; i++) await hand.sleep(100);
  if ((await hand.page.evaluate(() => window.__said.length)) <= said) return false;
  const why = await playMission(hand);
  if (why) { console.log(`  cars: ${why}`); return false; }
  const was = await night(hand.page);
  await hand.tap(await hand.page.$('.game .hbtn.corner'));
  await hand.sleep(300);
  if ((await night(hand.page)) === was) { console.log('  cars: the corner did not switch day/night'); return false; }
  return true;
}
