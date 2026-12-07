// Bookmarks for long stories (those with chapters): the page the child was
// on (and the choices made) is kept, and opening the story again asks
// "carry on or start again?" with two big spoken buttons.
import { h } from '../../core/ui.js';
import { sfx } from '../../core/sfx.js';
import { lang } from '../../core/i18n.js';
import { get, set } from '../../core/store.js';
import { visual } from '../../core/render.js';
import { storyPhrase } from '../../data/phrases-stories.js';

const all = () => get('bookmarks') || {};
const hasChapters = (story) => story.pages.some((p) => p.chapter);

export const bookmarkOf = (story) => (hasChapters(story) ? all()[story.id] || null : null);

export function saveBookmark(story, at, picks) {
  if (!hasChapters(story)) return;
  if (at === 0) { clearBookmark(story); return; }
  set('bookmarks', { ...all(), [story.id]: { at, picks } });
}

export function clearBookmark(story) {
  if (!all()[story.id]) return;
  const rest = { ...all() };
  delete rest[story.id];
  set('bookmarks', rest);
}

const CHOICES = [
  { e: '🔖', fr: 'La suite', ja: 'つづき', said: 'goOn' },
  { e: '⏮️', fr: 'Le début', ja: 'はじめ から', said: 'fromStart' },
];

/** Resolves true to carry on from the bookmark, false to start again. */
export function askResume(ctx, story) {
  return new Promise((resolve) => {
    let done = false;
    const cards = CHOICES.map((c, k) => {
      const b = h('button', { class: 'card' }, visual(c, 'emoji-label'));
      b.addEventListener('pointerdown', async (e) => {
        e.preventDefault();
        if (done) return;
        done = true;
        sfx.tap();
        b.classList.add('right');
        await ctx.say(storyPhrase(c.said));
        resolve(k === 0);
      });
      return b;
    });
    ctx.stage.replaceChildren(h('div', { class: 'st-end' }, story.cover),
      h('div', { class: 'st-text' }, story.title[lang()]), h('div', { class: 'choices n2' }, ...cards));
    ctx.ask(() => storyPhrase('resume'));
  });
}
