(() => {
  'use strict';

  const H = window.Hub;
  const O = window.Offline;
  const state = { items: [], openMode: 'modal', search: '', category: 'all', loaded: false, saved: new Set(), sync: null, lastSync: null };

  const $ = (id) => document.getElementById(id);
  const el = {
    counter: $('itemsCounter'), search: $('searchInput'), clear: $('clearSearchBtn'), tabsBar: $('tabsBar'), tabs: $('tabs'),
    notice: $('notice'), content: $('content'), toast: $('toast'), offlineStatus: $('offlineStatus'),
    viewer: $('viewerDialog'), viewerTitle: $('viewerTitle'), viewerOpen: $('viewerOpen'), viewerDownload: $('viewerDownload'),
    viewerClose: $('viewerClose'), viewerLoader: $('viewerLoader'), viewerFrame: $('viewerFrame'), viewerPages: $('viewerPages'),
    viewerZoom: $('viewerZoom'), viewerPage: $('viewerPage'), zoomIn: $('zoomIn'), zoomOut: $('zoomOut'), zoomFit: $('zoomFit'),
    installBtn: $('installBtn'), installDialog: $('installDialog'), iosSteps: $('iosSteps'), otherSteps: $('otherSteps'), installDone: $('installDone')
  };

  let toastTimer = null;
  function toast(msg) {
    clearTimeout(toastTimer);
    el.toast.textContent = msg;
    el.toast.hidden = false;
    toastTimer = setTimeout(() => { el.toast.hidden = true; }, 2600);
  }

  function setNotice(text, kind, retry) {
    if (!text) { el.notice.hidden = true; return; }
    el.notice.className = 'notice' + (kind ? ` is-${kind}` : '');
    el.notice.textContent = '';
    const span = document.createElement('span');
    span.textContent = text;
    el.notice.appendChild(span);
    if (retry) {
      const b = document.createElement('button');
      b.type = 'button';
      b.className = 'btn btn-sm';
      b.textContent = 'إعادة المحاولة';
      b.addEventListener('click', retry);
      el.notice.appendChild(b);
    }
    el.notice.hidden = false;
  }

  /* ==================== RENDER ==================== */
  function categories() {
    return [...new Set(state.items.map((i) => i.category.trim()).filter(Boolean))];
  }

  function renderTabs() {
    const cats = categories();
    if (cats.length === 0) {
      state.category = 'all';
      el.tabsBar.hidden = true;
      return;
    }
    if (state.category !== 'all' && !cats.includes(state.category)) state.category = 'all';
    el.tabsBar.hidden = false;
    el.tabs.textContent = '';
    ['all', ...cats].forEach((cat) => {
      const b = document.createElement('button');
      b.type = 'button';
      b.className = 'tab';
      b.setAttribute('aria-pressed', String(state.category === cat));
      b.textContent = cat === 'all' ? `الكل (${state.items.length})` : cat;
      b.addEventListener('click', () => {
        state.category = cat;
        renderTabs();
        renderList();
      });
      el.tabs.appendChild(b);
    });
  }

  function filtered() {
    const q = H.normalizeArabic(state.search);
    return state.items.filter((item) => {
      if (state.category !== 'all' && item.category.trim() !== state.category) return false;
      return !q || H.normalizeArabic(`${item.name} ${item.category}`).includes(q);
    });
  }

  function fileButton(item) {
    const li = document.createElement('li');
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.className = 'file';

    const icon = document.createElement('span');
    icon.className = 'file-icon';
    icon.innerHTML = H.iconSvg(item.icon);

    const text = document.createElement('span');
    text.className = 'file-text';
    const name = document.createElement('span');
    name.className = 'file-name';
    name.textContent = item.name;
    const meta = document.createElement('span');
    meta.className = 'file-meta';
    meta.textContent = ['PDF', H.formatBytes(item.size)].filter(Boolean).join(' · ');
    if (O.supported) {
      const saved = state.saved.has(O.cacheUrl(item));
      const mark = document.createElement('span');
      mark.className = saved ? 'saved-mark is-saved' : 'saved-mark';
      mark.textContent = saved ? ' · محفوظ على جهازك' : ' · غير محفوظ بعد';
      meta.appendChild(mark);
    }
    text.append(name, meta);

    btn.append(icon, text);
    btn.addEventListener('click', () => openItem(item));
    li.appendChild(btn);
    return li;
  }

  function renderList() {
    const list = filtered();
    el.content.textContent = '';

    if (!state.loaded) {
      for (let i = 0; i < 6; i++) {
        const s = document.createElement('div');
        s.className = 'skeleton';
        s.style.marginBottom = '.6rem';
        el.content.appendChild(s);
      }
      return;
    }

    if (list.length === 0) {
      const box = document.createElement('div');
      box.className = 'empty';
      const h = document.createElement('h2');
      const p = document.createElement('p');
      if (state.items.length === 0) {
        h.textContent = 'لا توجد ملفات حالياً';
        p.textContent = 'ستظهر الملفات هنا فور إضافتها.';
        box.append(h, p);
      } else {
        h.textContent = 'لا توجد نتائج مطابقة';
        p.textContent = 'جرّب كلمة أخرى أو امسح البحث.';
        const b = document.createElement('button');
        b.type = 'button';
        b.className = 'btn';
        b.textContent = 'مسح البحث';
        b.addEventListener('click', clearSearch);
        box.append(h, p, b);
      }
      el.content.appendChild(box);
      return;
    }

    const groups = new Map();
    list.forEach((item) => {
      const key = item.category.trim();
      if (!groups.has(key)) groups.set(key, []);
      groups.get(key).push(item);
    });
    const hasNamed = [...groups.keys()].some(Boolean);
    const keys = [...groups.keys()].sort((a, b) => (a === '' ? 1 : b === '' ? -1 : 0));

    keys.forEach((key) => {
      const section = document.createElement('section');
      section.className = 'group';
      if (hasNamed) {
        const h = document.createElement('h2');
        h.className = 'group-title';
        h.textContent = key || 'ملفات أخرى';
        const small = document.createElement('small');
        small.textContent = H.countLabel(groups.get(key).length);
        h.appendChild(small);
        section.appendChild(h);
      }
      const ul = document.createElement('ul');
      ul.className = 'file-grid';
      groups.get(key).forEach((item) => ul.appendChild(fileButton(item)));
      section.appendChild(ul);
      el.content.appendChild(section);
    });
  }

  function renderAll() {
    el.counter.textContent = state.loaded ? H.countLabel(state.items.length) : 'ملفات ومراجع';
    renderTabs();
    renderList();
  }

  /* ==================== VIEWER (from the device first) ==================== */
  let viewerHandle = null;
  let viewerBlobUrl = '';
  let openToken = 0;

  function resetViewer() {
    viewerHandle?.destroy();
    viewerHandle = null;
    if (viewerBlobUrl) URL.revokeObjectURL(viewerBlobUrl);
    viewerBlobUrl = '';
    el.viewerFrame.src = 'about:blank';
    el.viewerFrame.hidden = true;
    el.viewerOpen.hidden = true;
    el.viewerZoom.hidden = true;
    el.viewerPage.textContent = '—';
    el.viewerPages.textContent = '';
    el.viewerDownload.removeAttribute('download');
    el.viewerDownload.removeAttribute('href');
  }

  function loaderText(text) {
    el.viewerLoader.textContent = text;
    el.viewerLoader.hidden = !text;
  }

  /** Not on the device and cannot be saved (a link that Drive or the site does not allow): Drive's own viewer, online only */
  function showOnline(item) {
    const links = H.resolveLinks(item.url);
    if (state.openMode === 'newtab') {
      el.viewer.close();
      window.open(links.openUrl, '_blank', 'noopener,noreferrer');
      return;
    }
    el.viewerOpen.href = links.openUrl;
    el.viewerOpen.hidden = false;
    el.viewerDownload.href = links.downloadUrl;
    el.viewerFrame.hidden = false;
    el.viewerFrame.src = links.previewUrl;
  }

  async function openItem(item) {
    if (!H.isSafeUrl(item.url)) { toast('رابط الملف غير صالح.'); return; }
    const token = ++openToken;
    resetViewer();
    el.viewerTitle.textContent = item.name;
    loaderText('جارٍ فتح الملف…');
    el.viewer.showModal();
    const stale = () => token !== openToken || !el.viewer.open;

    let blob = await O.getBlob(item);
    if (!blob && navigator.onLine !== false) {
      loaderText('جارٍ تنزيل الملف وحفظه على جهازك…');
      try {
        blob = await O.download(item);
        state.saved.add(O.cacheUrl(item));
        renderList();
        showSyncState();
      } catch (err) {
        console.warn('Could not save the file:', err);
        blob = null;
      }
    }
    if (stale()) return;

    if (!blob) {
      if (navigator.onLine === false) {
        loaderText('هذا الملف لم يُحفظ على جهازك بعد. اتصل بالإنترنت مرة واحدة وسيُحفظ تلقائياً.');
        return;
      }
      showOnline(item);
      return;
    }

    viewerBlobUrl = URL.createObjectURL(blob);
    el.viewerDownload.href = viewerBlobUrl;
    el.viewerDownload.setAttribute('download', `${item.name}.pdf`);
    try {
      const handle = await window.PdfViewer.show(el.viewerPages, blob, {
        onPage: (n, total) => { el.viewerPage.textContent = `${n} / ${total}`; }
      });
      if (stale()) { handle.destroy(); return; }
      viewerHandle = handle;
      el.viewerZoom.hidden = false;
      loaderText('');
      el.viewerPages.focus({ preventScroll: true });
    } catch (err) {
      // An old browser that cannot run the viewer: its own PDF display, from the saved copy
      console.warn('Viewer failed, using the browser instead:', err);
      if (stale()) return;
      el.viewerOpen.href = viewerBlobUrl;
      el.viewerOpen.hidden = false;
      el.viewerFrame.hidden = false;
      el.viewerFrame.src = viewerBlobUrl;
    }
  }

  el.viewerFrame.addEventListener('load', () => {
    if (el.viewerFrame.src && el.viewerFrame.src !== 'about:blank') loaderText('');
  });
  el.zoomIn.addEventListener('click', () => viewerHandle?.zoomBy(0.25));
  el.zoomOut.addEventListener('click', () => viewerHandle?.zoomBy(-0.25));
  el.zoomFit.addEventListener('click', () => viewerHandle?.fit());
  el.viewerClose.addEventListener('click', () => el.viewer.close());
  el.viewer.addEventListener('close', () => {
    openToken += 1;
    resetViewer();
  });

  // Older browsers without the closedby attribute: close when clicking the backdrop.
  if (!('closedBy' in HTMLDialogElement.prototype)) {
    document.querySelectorAll('dialog[closedby="any"]').forEach((dialog) => {
      dialog.addEventListener('click', (e) => {
        if (e.target === dialog) dialog.close();
      });
    });
  }

  /* ==================== SEARCH ==================== */
  el.search.addEventListener('input', () => {
    state.search = el.search.value;
    el.clear.hidden = !state.search;
    renderList();
  });

  function clearSearch() {
    state.search = '';
    el.search.value = '';
    el.clear.hidden = true;
    renderList();
    el.search.focus();
  }
  el.clear.addEventListener('click', clearSearch);

  document.addEventListener('keydown', (e) => {
    const typing = /^(input|textarea|select)$/i.test(document.activeElement?.tagName || '');
    if (e.key === '/' && !typing && !el.viewer.open) {
      e.preventDefault();
      el.search.focus();
    }
  });

  /* ==================== LOAD (server first, saved copy while waiting) ==================== */
  function apply(items, openMode) {
    state.items = items;
    state.openMode = openMode === 'newtab' ? 'newtab' : 'modal';
    state.loaded = true;
    renderAll();
  }

  /* ==================== SAVED ON THE DEVICE ==================== */
  function countText(n) {
    return n === 1 ? 'ملف واحد' : n === 2 ? 'ملفان' : `${n} ملفات`;
  }

  function showSyncState() {
    const total = state.items.length;
    const box = el.offlineStatus;
    if (!O.supported || !state.loaded || total === 0) { box.hidden = true; return; }
    const saved = state.items.filter((item) => state.saved.has(O.cacheUrl(item))).length;
    const sync = state.sync;
    box.textContent = '';
    box.className = 'offline-status';
    const text = document.createElement('span');
    if ((sync && sync.busy) || (!state.lastSync && saved < total && navigator.onLine !== false)) {
      text.textContent = `جارٍ حفظ الملفات على جهازك لتفتح بدون إنترنت… ${saved} من ${total}`;
      box.classList.add('is-busy');
    } else if (saved === total) {
      text.textContent = total === 1 ? '✓ الملف محفوظ على جهازك ويفتح بدون إنترنت' : `✓ كل الملفات (${total}) محفوظة على جهازك وتفتح بدون إنترنت`;
      box.classList.add('is-ok');
    } else if (navigator.onLine === false) {
      text.textContent = `${saved} من ${total} محفوظة على جهازك — سيُحفظ الباقي عند الاتصال بالإنترنت`;
    } else if (state.lastSync && !state.lastSync.failed && state.lastSync.pending > 0) {
      const n = total - saved;
      text.textContent = `${saved} من ${total} محفوظة على جهازك — ${n === 1 ? 'ملف جديد يُجهَّز وسيُحفظ' : `${countText(n)} جديدة تُجهَّز وستُحفظ`} تلقائياً خلال دقائق`;
    } else {
      text.textContent = `${saved} من ${total} محفوظة على جهازك — تعذّر حفظ ${countText(total - saved)}`;
      box.classList.add('is-error');
      const b = document.createElement('button');
      b.type = 'button';
      b.className = 'btn btn-sm';
      b.textContent = 'إعادة المحاولة';
      b.addEventListener('click', () => { void saveAll(false); });
      box.append(text, b);
      box.hidden = false;
      return;
    }
    box.appendChild(text);
    box.hidden = false;
  }

  async function refreshSaved() {
    state.saved = await O.savedUrls();
    renderList();
    showSyncState();
  }

  /** Saves what is missing (one file at a time). prune: a fresh list from the server — files that left are removed */
  let running = null;
  function saveAll(prune) {
    if (!O.supported || !state.items.length) return Promise.resolve(null);
    if (running) return running;
    const items = state.items.slice();
    running = O.sync(items, {
      prune,
      onProgress: (progress) => {
        state.sync = progress;
        showSyncState();
      }
    }).then(async (result) => {
      state.lastSync = result;
      await refreshSaved();
      return result;
    }).catch((err) => {
      console.warn('Saving files failed:', err);
      state.lastSync = { total: items.length, saved: 0, pending: 0, failed: items.length, busy: false };
      return null;
    }).finally(() => {
      state.sync = null;
      running = null;
      showSyncState();
    });
    return running;
  }

  async function load() {
    const cached = H.readCache();
    if (cached) {
      apply(cached.items, cached.openMode);
      await refreshSaved();
    } else {
      renderAll();
    }

    if (!H.hasEndpoint()) {
      const fb = await H.fetchStaticFallback();
      apply(fb ? fb.items : [], fb ? fb.openMode : 'modal');
      await refreshSaved();
      void saveAll(true);
      return;
    }

    try {
      const res = await H.fetchLibrary();
      if (res && res.ok && Array.isArray(res.items)) {
        const items = H.sanitizeItems(res.items);
        H.writeCache(items, res.openMode);
        apply(items, res.openMode);
        setNotice('');
        await refreshSaved();
        void saveAll(true);
        window.PdfViewer?.preload();
        return;
      }
      if (H.isOldScript(res)) throw new Error('old-script');
      throw new Error('bad-answer');
    } catch (err) {
      if (cached) {
        await refreshSaved();
        if (navigator.onLine === false) setNotice('أنت غير متصل بالإنترنت الآن — الملفات المحفوظة على جهازك تفتح بشكل طبيعي.');
        else {
          setNotice('تعذّر تحديث القائمة الآن، وهذه آخر نسخة محفوظة على جهازك.', '', load);
          void saveAll(false);
        }
        return;
      }
      const fb = await H.fetchStaticFallback();
      if (fb && fb.items.length) {
        apply(fb.items, fb.openMode);
        return;
      }
      apply([], 'modal');
      setNotice('تعذّر تحميل الملفات. تأكد من الاتصال بالإنترنت ثم أعد المحاولة.', 'error', load);
    }
  }

  /* ==================== INSTALL (PWA) ==================== */
  function setupPWA() {
    if ('serviceWorker' in navigator) {
      window.addEventListener('load', () => { navigator.serviceWorker.register('./sw.js').catch(() => {}); });
    }
    const ua = navigator.userAgent || '';
    const isIOS = /iPad|iPhone|iPod/.test(ua) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);
    const standalone = () => window.matchMedia('(display-mode: standalone)').matches || window.navigator.standalone === true;
    let deferred = null;

    const refresh = () => { el.installBtn.hidden = standalone(); };
    window.addEventListener('beforeinstallprompt', (e) => { e.preventDefault(); deferred = e; refresh(); });
    window.addEventListener('appinstalled', () => { deferred = null; refresh(); toast('تم تثبيت التطبيق'); });

    el.installBtn.addEventListener('click', async () => {
      if (deferred) {
        deferred.prompt();
        try { await deferred.userChoice; } catch (_) {}
        deferred = null;
        return;
      }
      el.iosSteps.hidden = !isIOS;
      el.otherSteps.hidden = isIOS;
      el.installDialog.showModal();
    });
    el.installDone.addEventListener('click', () => el.installDialog.close());
    refresh();
  }

  // The internet came back: refresh the list and save what is missing
  window.addEventListener('online', () => { void load(); });
  window.addEventListener('offline', showSyncState);

  setupPWA();
  load();
})();
