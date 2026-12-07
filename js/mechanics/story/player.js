// Plays one story: pages read aloud (◀ ▶ to turn, 🔊 in the bar re-reads),
// touchable characters, choice pages that branch (choice.js, path.js),
// chapter titles, then the quiz and "the end". A story with chapters keeps
// a bookmark (bookmark.js). Resolves when the child goes back to the shelf
// (📚) or finishes.
import { h, sleep } from '../../core/ui.js';
import { useStyle } from '../../core/style.js';
import { sfx } from '../../core/sfx.js';
import { lang } from '../../core/i18n.js';
import { speakable } from '../../core/spoken.js';
import { choose } from '../../core/choices.js';
import { visual } from '../../core/render.js';
import { confetti } from '../../core/celebrate.js';
import { storyPhrase, chapterLine } from '../../data/phrases-stories.js';
import { drawScene, invite } from './scene.js';
import { drawChoice } from './choice.js';
import { pathOf, picked } from './path.js';
import { bookmarkOf, saveBookmark, clearBookmark, askResume } from './bookmark.js';

useStyle('story-player', `
.st-text { font-size: clamp(22px, 3.6vmin, 34px); font-weight: 700; text-align: center; line-height: 1.35;
  background: #fff; border-radius: 22px; box-shadow: var(--shadow); padding: 12px 20px; align-self: stretch; }
.st-nav { display: flex; justify-content: space-between; align-items: center; align-self: stretch; }
.st-btn { font-size: 46px; width: 96px; height: 76px; border-radius: 24px; background: #fff; box-shadow: var(--shadow); }
.st-btn[disabled] { opacity: .3; }
.st-btn.ready { animation: hint 1s ease-in-out infinite; }
.st-count { font-size: 26px; font-weight: 800; color: #8d6e63; }
.st-end { font-size: min(40vw, 40vh); line-height: 1; }
.st-chap { position: absolute; left: 14px; top: 12px; background: #fff8e1; border-radius: 18px; box-shadow: var(--shadow);
  padding: 6px 14px; font-size: clamp(20px, 3vmin, 28px); font-weight: 800; color: #6d4c41; z-index: 2; }
.game.stories .stage { gap: 14px; }
`);

const btn = (label, on) => {
  const b = h('button', { class: 'st-btn' }, label);
  b.addEventListener('pointerdown', (e) => { e.preventDefault(); if (!b.disabled) { sfx.tap(); on(); } });
  return b;
};

export function playStory(ctx, story) {
  return new Promise((resolve) => {
    let i = 0;
    let token = 0;
    let picks = {};
    let seq = pathOf(story, picks);
    const leave = () => { token++; resolve(); };

    function drawPage(p, my) {
      if (!p.options) return drawScene(ctx, p);
      return drawChoice(ctx, p, picks[p.key], (k) => {
        if (my !== token) return;
        picks = { ...picks, [p.key]: k };
        seq = pathOf(story, picks);
        i += 1;
        showPage();
      });
    }

    function showPage() {
      const my = ++token;
      const p = seq[i];
      saveBookmark(story, i, picks);
      const { el, props } = drawPage(p, my);
      if (p.chapter) {
        const line = () => chapterLine(p.chapterNo, p.chapter[lang()]);
        el.append(speakable(h('div', { class: 'st-chap' }, `📖 ${p.chapterNo}`), line));
        ctx.intro = (ctx.intro || Promise.resolve()).then(() => ctx.say(line()));
      }
      const text = speakable(h('div', { class: 'st-text' }, p.text[lang()]), () => p.text[lang()]);
      const prev = btn('◀', () => { i -= 1; showPage(); });
      prev.disabled = i === 0;
      const next = btn('▶', () => { i += 1; if (i < seq.length) showPage(); else quiz(); });
      next.disabled = Boolean(p.options) && !picked(p, picks);
      const nav = h('div', { class: 'st-nav' }, prev, h('div', { class: 'st-count' }, `${i + 1} / ${seq.length}`), btn('📚', leave), next);
      ctx.stage.replaceChildren(el, text, nav);
      ctx.ask(() => p.text[lang()]).then(() => {
        if (my !== token) return;
        invite(props);
        if (!next.disabled) next.classList.add('ready');
      });
    }

    async function quiz() {
      const my = ++token;
      clearBookmark(story);
      for (const q of story.quiz) {
        if (my !== token) return;
        ctx.stage.replaceChildren(h('div', { class: 'show st-text' }, q.q[lang()]));
        ctx.say(storyPhrase('quizTime'));
        await sleep(1200);
        ctx.ask(() => q.q[lang()]);
        await choose(ctx, { items: q.choices, correct: q.choices[q.answer], render: (c) => visual(c, 'emoji-label') });
      }
      if (my !== token) return;
      ctx.stage.replaceChildren(h('div', { class: 'st-end' }, story.cover),
        h('div', { class: 'st-nav' }, btn('🔁', () => { i = 0; picks = {}; seq = pathOf(story, picks); showPage(); }), btn('📚', leave)));
      sfx.fanfare();
      confetti(40);
      ctx.ask(() => storyPhrase('theEnd'));
    }

    async function start() {
      const mark = bookmarkOf(story);
      if (mark && await askResume(ctx, story)) {
        picks = mark.picks || {};
        seq = pathOf(story, picks);
        i = Math.min(mark.at, seq.length - 1);
      }
      if (ctx.alive) showPage();
    }

    start();
  });
}
