/* The version for your own computer keeps your characters in a real file, in a folder you choose once.
   Chrome or Edge on a computer is needed. build-local.js puts this file, and all others, in one HTML page. */
(function (root) {
'use strict';
const FILE = 'Lakes of Legends save.json', FOLDER = 'Archief', DB = 'lakes-folder';
const able = typeof root.showDirectoryPicker === 'function';
const newer = (a, b) => !b || (a.stamp || 0) > (b.stamp || 0);
const merge = (into, from) => { for (const k in from) if (from[k] && typeof from[k] === 'object' && newer(from[k], into[k])) into[k] = from[k]; return into; };
/* the browser remembers the folder itself, not only its name */
const idb = (mode, f) => new Promise((ok, no) => { const o = indexedDB.open(DB, 1); o.onupgradeneeded = () => o.result.createObjectStore('kv'); o.onerror = () => no(o.error); o.onsuccess = () => { const t = o.result.transaction('kv', mode), r = f(t.objectStore('kv')); t.oncomplete = () => { o.result.close(); ok(r.result); }; t.onerror = t.onabort = () => { o.result.close(); no(t.error); }; }; });
let dir = null, open = false, busy = null, next = null;
const disk = { FILE, FOLDER, able, state: able ? 'none' : 'unable', saved: 0, error: '', onChange() {} };
const set = (state, error = '') => { disk.state = state; disk.error = error; disk.onChange(); };
Object.defineProperty(disk, 'folder', { get: () => dir ? dir.name : FOLDER });

async function read() {
  let h; try { h = await dir.getFileHandle(FILE); } catch (e) { if (e.name === 'NotFoundError') { await dir.keys().next(); return {}; } throw e; } /* a missing folder fails here, a missing file does not */
  const text = await (await h.getFile()).text(); if (!text.trim()) return {};
  try { const o = JSON.parse(text); if (o && typeof o.characters === 'object' && o.characters) return o.characters; throw 0; } catch { /* never write over something we cannot read */ const c = await dir.getFileHandle(`Lakes of Legends damaged ${Date.now()}.json`, { create: true }), w = await c.createWritable(); await w.write(text); await w.close(); await (await h.createWritable()).close(); return {}; }
}
/* looks for the folder from last time; true when it can be used at once */
disk.start = async () => {
  if (!able) return false; try { dir = await idb('readonly', s => s.get('dir')) || null; } catch { dir = null; } if (!dir) { set('none'); return false; }
  try { if (await dir.queryPermission({ mode: 'readwrite' }) !== 'granted') { set('ask'); return false; } } catch { set('ask'); return false; } return use();
};
async function use() { try { disk.found = await read(); open = true; set('ready'); return true; } catch (e) { open = false; set('lost', String(e && e.message || e)); return false; } }
/* must be called from a click: asks to use the folder again, or lets you choose one */
disk.ask = async (fresh = false) => {
  if (!able) return false; if (open && !fresh) return true;
  if (dir && !fresh && disk.state === 'ask') { try { if (await dir.requestPermission({ mode: 'readwrite' }) === 'granted') return use(); } catch {} set('ask'); return false; }
  let d; try { d = await root.showDirectoryPicker({ id: 'lakes', mode: 'readwrite', startIn: 'desktop' }); } catch (e) { if (e.name !== 'AbortError') set(disk.state, String(e.message || e)); return false; }
  dir = d; open = false; try { await idb('readwrite', s => s.put(d, 'dir')); } catch {} try { root.navigator.storage.persist(); } catch {} /* ask the browser not to clean it up */ return use();
};
/* one write at a time, and only the newest; what is in the file and newer than ours is kept */
disk.write = store => {
  if (!open) return Promise.resolve(false); next = JSON.parse(JSON.stringify(store)); if (busy) return busy;
  return busy = (async () => {
    try { while (next) { const s = next; next = null; const all = merge(await read(), s), h = await dir.getFileHandle(FILE, { create: true }), w = await h.createWritable(); await w.write(JSON.stringify({ game: 'Lakes of Legends', saved: new Date().toISOString(), characters: all }, null, 1)); await w.close(); } disk.saved = Date.now(); if (disk.state !== 'ready' || disk.error) set('ready'); return true; }
    catch (e) { const no = e && e.name === 'NotAllowedError'; open = !no && open; set(no ? 'ask' : 'lost', String(e && e.message || e)); return false; } finally { busy = null; }
  })();
};
disk.merge = merge; root.LAKES_DISK = disk;
})(window);
