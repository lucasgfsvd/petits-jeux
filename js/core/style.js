// Each mechanic keeps its CSS next to its code and injects it once.
const done = new Set();

export function useStyle(id, css) {
  if (done.has(id)) return;
  done.add(id);
  const el = document.createElement('style');
  el.dataset.mech = id;
  el.textContent = css;
  document.head.append(el);
}
