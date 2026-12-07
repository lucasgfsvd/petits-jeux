// A story's reading order. story.pages holds plain pages and choice pages
// (page.options = [{ e, word, pages }]). A choice page is followed by the
// pages of the option the child picked; until then by the first option's, so
// the page counter always has a length. Chapter pages get their number.
export function pathOf(story, picks = {}) {
  let chapter = 0;
  return story.pages.flatMap((p, key) => {
    const here = p.chapter ? { ...p, chapterNo: ++chapter } : p;
    if (!p.options) return [here];
    return [{ ...here, key }, ...p.options[picks[key] ?? 0].pages];
  });
}

/** Has the child already answered this choice page? */
export const picked = (p, picks) => p.options && picks[p.key] != null;
