// The locker room: pick your animal player, your ball and your shirt colour
// (everything says its name), then the big arrow starts. And the prize after
// each round: a gift box that opens on a new ball or a new shirt.
import { h, sleep } from '../../core/ui.js';
import { useStyle } from '../../core/style.js';
import { sfx } from '../../core/sfx.js';
import { word } from '../../core/i18n.js';
import { confetti, sparkle } from '../../core/celebrate.js';
import { sportsPhrase, colorAdj } from '../../data/phrases-sports.js';
import { PLAYERS, owned, loadTeam, saveTeam, earnPrize, playerEl } from './team.js';

useStyle('sports-locker', `
.lk { flex: 1; display: flex; flex-direction: column; justify-content: center; gap: clamp(8px, 2vmin, 18px); padding: 6px; }
.lk-row { display: flex; flex-wrap: wrap; gap: 10px; justify-content: center; }
.lk-pick { min-width: clamp(70px, 11vmin, 104px); height: clamp(70px, 11vmin, 104px); border-radius: 22px; background: #fff; box-shadow: var(--shadow);
  font-size: clamp(40px, 7vmin, 64px); display: grid; place-items: center; border: 5px solid transparent; }
.lk-pick.on { border-color: #ffb300; transform: scale(1.08); }
.lk-kit { width: 70%; height: 70%; border-radius: 50%; border: 3px solid rgba(0,0,0,.25); }
.lk-go { align-self: center; font-size: clamp(54px, 10vmin, 90px); background: #66bb6a; border-radius: 30px; padding: 4px 40px; box-shadow: var(--shadow); animation: bounce .7s infinite alternate; }
.lk-me { align-self: center; }
.lk-gift { flex: 1; display: grid; place-items: center; font-size: min(34vw, 40vh); line-height: 1; }
.lk-gift button { font-size: inherit; background: none; animation: wiggle .8s infinite; }
`);

/** Show the locker room; resolves with the chosen team. */
export function pickTeam(ctx, sport) {
  return new Promise((resolve) => {
    const team = loadTeam(sport);
    const own = owned(sport);
    const me = h('div', { class: 'lk-me' });
    const drawMe = () => me.replaceChildren(playerEl(team.animal, team.kit, 'clamp(60px, 12vmin, 110px)'));
    const row = (items, key, render, say) => {
      const btns = items.map((it) => {
        const b = h('button', { class: `lk-pick${team[key] === it ? ' on' : ''}` }, render(it));
        b.addEventListener('pointerdown', (e) => {
          e.preventDefault();
          sfx.tap();
          team[key] = it;
          btns.forEach((x) => x.classList.toggle('on', x === b));
          drawMe();
          ctx.say(say(it));
        });
        return b;
      });
      return h('div', { class: 'lk-row' }, ...btns);
    };
    const go = h('button', { class: 'lk-go' }, '▶️');
    ctx.hintTarget = go;
    go.addEventListener('pointerdown', (e) => {
      e.preventDefault();
      sfx.good();
      saveTeam(sport, team);
      ctx.say(sportsPhrase('go'));
      resolve(team);
    });
    drawMe();
    ctx.stage.replaceChildren(h('div', { class: 'lk' },
      row(PLAYERS, 'animal', (a) => a.e, (a) => word(a)),
      h('div', { class: 'lk-row' }, row(own.balls, 'ball', (b) => b.e, (b) => word(b)), me,
        row(own.kits, 'kit', (c) => h('span', { class: 'lk-kit', style: { background: c.hex } }), (c) => sportsPhrase('shirt', colorAdj(c)))),
      go));
    ctx.ask(() => sportsPhrase('pickTeam'));
  });
}

/** After a round: unwrap the next prize and wear it at once. */
export async function givePrize(ctx, sport, team) {
  const prize = earnPrize(sport);
  if (!prize || !ctx.alive) return;
  const box = h('button', { 'aria-label': 'gift' }, '🎁');
  const wrap = h('div', { class: 'lk-gift' }, box);
  ctx.stage.replaceChildren(wrap);
  ctx.hintTarget = box;
  await new Promise((resolve) => {
    box.addEventListener('pointerdown', (e) => { e.preventDefault(); resolve(); }, { once: true });
    ctx.ask(() => sportsPhrase('giftAsk'));
  });
  sfx.good();
  confetti(30);
  const shown = prize.kind === 'ball' ? h('span', {}, prize.item.e) : playerEl(team.animal, prize.item, 'min(26vw, 30vh)');
  wrap.replaceChildren(shown);
  sparkle(shown, 14);
  if (prize.kind === 'ball') team.ball = prize.item; else team.kit = prize.item;
  saveTeam(sport, team);
  await ctx.say(prize.kind === 'ball' ? sportsPhrase('gotBall', word(prize.item)) : sportsPhrase('gotShirt', colorAdj(prize.item)));
  await sleep(500);
}
