/* Offline copies of the PDFs.
   Google Drive refuses downloads made from inside a browser, so a GitHub Action (.github/workflows/publish.yml,
   every 10 minutes and on every update) copies each library file onto this site as ./files/<key>.pdf and lists them
   in ./files/index.json. Every file is downloaded from there ONCE and kept on the device in the Cache Storage
   "aljawda-files-v1" (address ./offline/<key>.pdf). After that it opens from the device, with or without internet.
   A new upload has a new Drive id, so it is downloaded again; a file that left the library is removed; a file whose
   size changed is downloaded again. The service worker never deletes this cache when the app updates. */
window.Offline = (() => {
  'use strict';

  const H = window.Hub;
  const FILES_CACHE = 'aljawda-files-v1';
  const supported = typeof caches !== 'undefined' && typeof fetch === 'function';

  /** Stable key for an item: the Drive file id, otherwise a short hash of its link */
  function keyOf(item) {
    const id = item.fileId || H.extractDriveId(item.url);
    if (id) return `d-${id}`;
    let h = 0;
    const s = String(item.url || '');
    for (let i = 0; i < s.length; i++) h = (Math.imul(31, h) + s.charCodeAt(i)) | 0;
    return `u-${(h >>> 0).toString(36)}`;
  }

  function cacheUrl(item) {
    return new URL(`./offline/${encodeURIComponent(keyOf(item))}.pdf`, location.href).href;
  }

  /** The copy on this site (made by the GitHub Action) */
  function sourceUrl(item) {
    return new URL(`./files/${encodeURIComponent(keyOf(item))}.pdf`, location.href).href;
  }

  /** Which files the site has right now: { key: { size } } — null when offline or not published yet */
  async function siteIndex() {
    try {
      const res = await fetch(new URL(`./files/index.json?t=${Date.now()}`, location.href).href, { cache: 'no-store' });
      if (!res.ok) return null;
      const data = await res.json();
      return data && typeof data.files === 'object' ? data.files : null;
    } catch (_) {
      return null;
    }
  }

  async function open() {
    return caches.open(FILES_CACHE);
  }

  /** Every saved file: cache address → size */
  async function savedSizes() {
    const out = new Map();
    if (!supported) return out;
    try {
      const cache = await open();
      for (const req of await cache.keys()) {
        const res = await cache.match(req);
        out.set(req.url, Number(res?.headers.get('Content-Length')) || 0);
      }
    } catch (_) { /* nothing saved */ }
    return out;
  }

  /** Addresses of every saved file */
  async function savedUrls() {
    return new Set((await savedSizes()).keys());
  }

  async function getBlob(item) {
    if (!supported) return null;
    try {
      const res = await (await open()).match(cacheUrl(item));
      return res ? await res.blob() : null;
    } catch (_) {
      return null;
    }
  }

  function isPdf(bytes) {
    // "%PDF-" — Drive answers with an HTML page instead when a file is not shared or is too big to scan
    return bytes.length > 5 && bytes[0] === 37 && bytes[1] === 80 && bytes[2] === 68 && bytes[3] === 70 && bytes[4] === 45;
  }

  /** Downloads one file and keeps it. Throws if the answer is not a PDF. */
  async function download(item) {
    const res = await fetch(sourceUrl(item), { mode: 'cors', credentials: 'omit', cache: 'no-store', redirect: 'follow' });
    if (!res.ok) throw new Error(`http-${res.status}`);
    const buf = new Uint8Array(await res.arrayBuffer());
    if (!isPdf(buf)) throw new Error('not-pdf');
    const blob = new Blob([buf], { type: 'application/pdf' });
    await (await open()).put(cacheUrl(item), new Response(blob, {
      headers: { 'Content-Type': 'application/pdf', 'Content-Length': String(blob.size), 'X-Saved-At': String(Date.now()) }
    }));
    return blob;
  }

  /**
   * Saves every file that is not on the device yet (one at a time), and removes the ones that left the library.
   * A file the site does not have yet (just uploaded — the Action copies it within minutes) counts as pending.
   * @param {Object[]} items the library
   * @param {{prune?: boolean, onProgress?: (state) => void}} options prune only with a fresh list from the server
   * @returns {Promise<{total: number, saved: number, pending: number, failed: number}>}
   */
  async function sync(items, { prune = false, onProgress } = {}) {
    const total = items.length;
    if (!supported) return { total, saved: 0, pending: 0, failed: 0, busy: false };
    const cache = await open();
    const have = await savedSizes();
    const index = navigator.onLine === false ? null : await siteIndex();
    if (prune) {
      const wanted = new Set(items.map(cacheUrl));
      for (const url of have.keys()) if (!wanted.has(url)) { await cache.delete(url); have.delete(url); }
    }
    // Missing, or the site has it with another size (replaced) — and the site has it
    const fresh = (item) => {
      const size = have.get(cacheUrl(item));
      if (size === undefined) return false;
      const onSite = index?.[keyOf(item)];
      return !onSite || !onSite.size || !size || onSite.size === size;
    };
    let saved = items.filter(fresh).length;
    const todo = items.filter((item) => !fresh(item));
    const ready = index ? todo.filter((item) => index[keyOf(item)]) : [];
    let pending = todo.length - ready.length;
    let failed = 0;
    onProgress?.({ total, saved, pending, failed, busy: ready.length > 0 });
    for (const item of ready) {
      if (navigator.onLine === false) { pending += 1; continue; }
      try {
        await download(item);
        saved += 1;
      } catch (err) {
        failed += 1;
        console.warn('Offline save failed:', item.name, err);
      }
      onProgress?.({ total, saved, pending, failed, busy: true });
    }
    if (saved > 0 && navigator.storage?.persist) {
      // Ask the browser not to clear the saved files when space runs low (installed apps usually get it)
      navigator.storage.persist().catch(() => {});
    }
    const state = { total, saved, pending, failed, busy: false };
    onProgress?.(state);
    return state;
  }

  return { supported, keyOf, cacheUrl, savedUrls, getBlob, download, sync };
})();
