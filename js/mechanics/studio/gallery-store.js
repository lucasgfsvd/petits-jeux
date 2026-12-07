// The little gallery: saved drawings as JPEG pictures in IndexedDB, on the
// iPad only (works offline, nothing leaves the device). Keeps the newest
// MAX drawings; older ones make room.
const DB = 'petits-jeux-atelier';
const STORE = 'drawings';
const MAX = 24;

let opening = null;
function db() {
  opening ??= new Promise((resolve, reject) => {
    const req = indexedDB.open(DB, 1);
    req.onupgradeneeded = () => req.result.createObjectStore(STORE, { keyPath: 'id', autoIncrement: true });
    req.onsuccess = () => resolve(req.result);
    req.onerror = () => { opening = null; reject(req.error); };
  });
  return opening;
}

const done = (req) => new Promise((resolve, reject) => {
  req.onsuccess = () => resolve(req.result);
  req.onerror = () => reject(req.error);
});

/** Every saved drawing, newest first: [{ id, at, blob }]. */
export async function listDrawings() {
  const d = await db();
  const all = await done(d.transaction(STORE).objectStore(STORE).getAll());
  return all.sort((a, b) => b.at - a.at);
}

/** Save a picture (a Blob); drops the oldest beyond MAX. */
export async function saveDrawing(blob) {
  const d = await db();
  await done(d.transaction(STORE, 'readwrite').objectStore(STORE).add({ at: Date.now(), blob }));
  const all = await listDrawings();
  if (all.length <= MAX) return;
  const tx = d.transaction(STORE, 'readwrite');
  all.slice(MAX).forEach((x) => tx.objectStore(STORE).delete(x.id));
  await new Promise((r) => { tx.oncomplete = r; tx.onerror = r; });
}
