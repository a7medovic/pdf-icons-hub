(() => {
  'use strict';

  const Q = window.QualityApp;

  const state = {
    items: [],
    settings: { openMode: 'modal' },
    search: '',
    selectedCategory: 'all',
    activeBlobUrl: null
  };

  const el = {
    itemsCounter: document.getElementById('itemsCounter'),
    searchInput: document.getElementById('searchInput'),
    clearSearchBtn: document.getElementById('clearSearchBtn'),
    categoryBar: document.getElementById('categoryBar'),
    iconsGrid: document.getElementById('iconsGrid'),
    emptyState: document.getElementById('emptyState'),
    emptyTitle: document.getElementById('emptyTitle'),
    emptyDesc: document.getElementById('emptyDesc'),
    emptyResetBtn: document.getElementById('emptyResetBtn'),

    // Viewer modal
    viewerDialog: document.getElementById('viewerDialog'),
    viewerBadge: document.getElementById('viewerBadge'),
    viewerTitle: document.getElementById('viewerTitle'),
    viewerSub: document.getElementById('viewerSub'),
    viewerOpenNewTab: document.getElementById('viewerOpenNewTab'),
    viewerDownload: document.getElementById('viewerDownload'),
    closeViewerBtn: document.getElementById('closeViewerBtn'),
    viewerLoader: document.getElementById('viewerLoader'),
    viewerFrame: document.getElementById('viewerFrame'),

    // PWA Install UI
    headerInstallBtn: document.getElementById('headerInstallBtn'),
    installBanner: document.getElementById('installBanner'),
    installBannerTitle: document.getElementById('installBannerTitle'),
    installBannerDesc: document.getElementById('installBannerDesc'),
    bannerInstallBtn: document.getElementById('bannerInstallBtn'),
    bannerInstallBtnText: document.getElementById('bannerInstallBtnText'),
    dismissInstallBannerBtn: document.getElementById('dismissInstallBannerBtn'),
    installGuideDialog: document.getElementById('installGuideDialog'),
    installGuideTitle: document.getElementById('installGuideTitle'),
    installGuideSub: document.getElementById('installGuideSub'),
    iosGuideBody: document.getElementById('iosGuideBody'),
    iosNonSafariNote: document.getElementById('iosNonSafariNote'),
    genericGuideBody: document.getElementById('genericGuideBody'),
    closeInstallGuideBtn: document.getElementById('closeInstallGuideBtn'),
    installGuideDoneBtn: document.getElementById('installGuideDoneBtn'),

    toast: document.getElementById('toast')
  };

  let toastTimer = null;
  function showToast(msg) {
    clearTimeout(toastTimer);
    el.toast.textContent = msg;
    el.toast.hidden = false;
    toastTimer = setTimeout(() => { el.toast.hidden = true; }, 2800);
  }

  /* ==================== RENDERING ==================== */
  function renderCounter() {
    const total = state.items.length;
    el.itemsCounter.textContent = total === 1 ? 'ملف واحد' : total === 2 ? 'ملفان' : `${total} ملفات`;
  }

  function renderCategories() {
    const categories = [...new Set(state.items.map((i) => (i.category || '').trim()).filter(Boolean))];
    if (categories.length === 0) {
      el.categoryBar.hidden = true;
      state.selectedCategory = 'all';
      return;
    }

    if (state.selectedCategory !== 'all' && !categories.includes(state.selectedCategory)) {
      state.selectedCategory = 'all';
    }

    el.categoryBar.hidden = false;
    el.categoryBar.innerHTML = '';

    const allBtn = document.createElement('button');
    allBtn.type = 'button';
    allBtn.className = 'cat-pill' + (state.selectedCategory === 'all' ? ' active' : '');
    allBtn.textContent = `الكل (${state.items.length})`;
    allBtn.addEventListener('click', () => {
      state.selectedCategory = 'all';
      renderCategories();
      renderGrid();
    });
    el.categoryBar.appendChild(allBtn);

    categories.forEach((cat) => {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'cat-pill' + (state.selectedCategory === cat ? ' active' : '');
      btn.textContent = cat;
      btn.addEventListener('click', () => {
        state.selectedCategory = cat;
        renderCategories();
        renderGrid();
      });
      el.categoryBar.appendChild(btn);
    });
  }

  function getFilteredItems() {
    const q = Q.normalizeArabic(state.search);
    return state.items.filter((item) => {
      if (state.selectedCategory !== 'all' && (item.category || '').trim() !== state.selectedCategory) {
        return false;
      }
      if (!q) return true;
      const haystack = Q.normalizeArabic(`${item.name} ${item.category || ''} ${item.fileName || ''}`);
      return haystack.includes(q);
    });
  }

  function renderGrid() {
    const filtered = getFilteredItems();
    el.iconsGrid.innerHTML = '';

    if (filtered.length === 0) {
      el.emptyState.hidden = false;
      if (state.items.length === 0) {
        el.emptyTitle.textContent = 'لا توجد ملفات حالياً';
        el.emptyDesc.textContent = 'سيتم عرض الملفات هنا فور إضافتها.';
        el.emptyResetBtn.hidden = true;
      } else {
        el.emptyTitle.textContent = 'لا توجد نتائج مطابقة';
        el.emptyDesc.textContent = 'جرّب البحث بكلمة مختلفة أو امسح نص البحث.';
        el.emptyResetBtn.hidden = false;
      }
      return;
    }

    el.emptyState.hidden = true;
    const frag = document.createDocumentFragment();

    filtered.forEach((item) => {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'pdf-tile';
      btn.setAttribute('aria-label', `فتح ملف ${item.name}`);

      const iconBox = document.createElement('div');
      iconBox.className = 'tile-icon-box';
      iconBox.dataset.color = item.color || 'blue';
      iconBox.innerHTML = `${Q.getIconSvg(item.icon)}<span class="tile-pdf-pill" aria-hidden="true">PDF</span>`;

      const nameEl = document.createElement('span');
      nameEl.className = 'tile-name';
      nameEl.textContent = item.name;

      const metaEl = document.createElement('span');
      metaEl.className = 'tile-meta';
      metaEl.textContent = item.category ? item.category : Q.getSourceLabel(item);

      btn.append(iconBox, nameEl, metaEl);
      btn.addEventListener('click', () => openPdfItem(item));
      frag.appendChild(btn);
    });

    el.iconsGrid.appendChild(frag);
  }

  function renderAll() {
    renderCounter();
    renderCategories();
    renderGrid();
  }

  /* ==================== PDF VIEWER ==================== */
  function cleanupActiveBlob() {
    if (state.activeBlobUrl) {
      URL.revokeObjectURL(state.activeBlobUrl);
      state.activeBlobUrl = null;
    }
  }

  async function openPdfItem(item) {
    let previewUrl = '';
    let openUrl = '';
    let downloadUrl = '';
    const subText = item.category ? `${item.category} • ${Q.getSourceLabel(item)}` : Q.getSourceLabel(item);

    if (item.sourceType === 'upload') {
      try {
        const blob = await Q.FileStore.get(item.id);
        if (!blob) {
          showToast('الملف غير متوفر على هذا الجهاز.');
          return;
        }
        cleanupActiveBlob();
        const blobUrl = URL.createObjectURL(blob);
        state.activeBlobUrl = blobUrl;
        previewUrl = blobUrl;
        openUrl = blobUrl;
        downloadUrl = blobUrl;
      } catch (_) {
        showToast('تعذّر فتح الملف.');
        return;
      }
    } else {
      if (!Q.isSafeUrl(item.url)) {
        showToast('رابط الملف غير صالح.');
        return;
      }
      const links = Q.resolvePdfLinks(item.url);
      previewUrl = links.previewUrl;
      openUrl = links.openUrl;
      downloadUrl = links.downloadUrl;
    }

    if (state.settings.openMode === 'newtab') {
      window.open(openUrl, '_blank', 'noopener,noreferrer');
      return;
    }

    el.viewerBadge.dataset.color = item.color || 'blue';
    el.viewerBadge.innerHTML = Q.getIconSvg(item.icon);
    el.viewerTitle.textContent = item.name;
    el.viewerSub.textContent = subText;
    el.viewerOpenNewTab.href = openUrl;
    el.viewerDownload.href = downloadUrl;
    el.viewerDownload.setAttribute('download', `${item.name}.pdf`);

    el.viewerLoader.hidden = false;
    el.viewerFrame.src = 'about:blank';
    el.viewerDialog.showModal();
    requestAnimationFrame(() => {
      el.viewerFrame.src = previewUrl;
    });
  }

  el.viewerFrame.addEventListener('load', () => {
    if (el.viewerFrame.src && el.viewerFrame.src !== 'about:blank') {
      el.viewerLoader.hidden = true;
    }
  });

  el.closeViewerBtn.addEventListener('click', () => el.viewerDialog.close());
  el.viewerDialog.addEventListener('close', () => {
    el.viewerFrame.src = 'about:blank';
    cleanupActiveBlob();
    el.viewerDialog.returnValue = '';
  });

  /* ==================== SEARCH ==================== */
  el.searchInput.addEventListener('input', () => {
    state.search = el.searchInput.value;
    el.clearSearchBtn.hidden = !state.search;
    renderGrid();
  });

  function clearSearch() {
    state.search = '';
    state.selectedCategory = 'all';
    el.searchInput.value = '';
    el.clearSearchBtn.hidden = true;
    renderCategories();
    renderGrid();
    el.searchInput.focus();
  }

  el.clearSearchBtn.addEventListener('click', clearSearch);
  el.emptyResetBtn.addEventListener('click', clearSearch);

  document.addEventListener('keydown', (e) => {
    if (e.key === '/' && !el.viewerDialog.open && !el.installGuideDialog.open && document.activeElement !== el.searchInput) {
      e.preventDefault();
      el.searchInput.focus();
    }
  });

  /* ==================== PWA INSTALL & SERVICE WORKER ==================== */
  function setupPWA() {
    if ('serviceWorker' in navigator) {
      window.addEventListener('load', () => {
        navigator.serviceWorker.register('./sw.js').catch(() => {});
      });
    }

    const ua = navigator.userAgent || '';
    const isIOS = /iPad|iPhone|iPod/.test(ua) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);
    const isIOSSafari = isIOS && /Safari/.test(ua) && !/CriOS|FxiOS|EdgiOS|OPiOS|DuckDuckGo/.test(ua);

    const isStandalone = () =>
      window.matchMedia('(display-mode: standalone)').matches ||
      window.navigator.standalone === true;

    let deferredPrompt = null;
    const BANNER_DISMISSED_KEY = 'qualityInstallBannerDismissed';

    function updateInstallUI() {
      if (isStandalone()) {
        el.headerInstallBtn.hidden = true;
        el.installBanner.hidden = true;
        return;
      }

      el.headerInstallBtn.hidden = false;

      if (isIOS) {
        el.installBannerTitle.textContent = 'ثبّت تطبيق الجودة على الآيفون بسهولة';
        el.installBannerDesc.textContent = 'أضف التطبيق إلى الشاشة الرئيسية في 3 خطوات سريعة ليفتح كأيقونة مستقلة.';
        el.bannerInstallBtnText.textContent = 'طريقة التثبيت';
      } else if (deferredPrompt) {
        el.installBannerTitle.textContent = 'ثبّت تطبيق الجودة على جهازك';
        el.installBannerDesc.textContent = 'افتح ملفاتك بضغطة واحدة من الشاشة الرئيسية ويعمل بسرعة فائقة حتى بدون إنترنت.';
        el.bannerInstallBtnText.textContent = 'تثبيت الآن';
      } else {
        el.installBannerTitle.textContent = 'ثبّت تطبيق الجودة على جهازك';
        el.installBannerDesc.textContent = 'اجعل تطبيق الجودة على شاشتك الرئيسية للوصول الفوري لملفاتك.';
        el.bannerInstallBtnText.textContent = 'تثبيت التطبيق';
      }

      let dismissed = false;
      try { dismissed = sessionStorage.getItem(BANNER_DISMISSED_KEY) === '1'; } catch (_) {}
      el.installBanner.hidden = dismissed;
    }

    function openInstallGuide(mode) {
      if (mode === 'ios') {
        el.installGuideTitle.textContent = 'تثبيت تطبيق الجودة على الآيفون';
        el.installGuideSub.textContent = '3 خطوات بسيطة ويظهر كأيقونة على شاشتك الرئيسية';
        el.iosGuideBody.hidden = false;
        el.genericGuideBody.hidden = true;
        el.iosNonSafariNote.hidden = isIOSSafari;
      } else {
        el.installGuideTitle.textContent = 'تثبيت تطبيق الجودة على جهازك';
        el.installGuideSub.textContent = 'أضف التطبيق للشاشة الرئيسية للفتح الفوري';
        el.iosGuideBody.hidden = true;
        el.genericGuideBody.hidden = false;
      }
      el.installGuideDialog.showModal();
    }

    async function handleInstallClick() {
      if (deferredPrompt) {
        deferredPrompt.prompt();
        try {
          const choice = await deferredPrompt.userChoice;
          if (choice.outcome === 'accepted') {
            showToast('جارٍ تثبيت تطبيق الجودة...');
          }
        } catch (_) {}
        deferredPrompt = null;
        updateInstallUI();
        return;
      }

      openInstallGuide(isIOS ? 'ios' : 'generic');
    }

    window.addEventListener('beforeinstallprompt', (e) => {
      e.preventDefault();
      deferredPrompt = e;
      updateInstallUI();
    });

    window.addEventListener('appinstalled', () => {
      deferredPrompt = null;
      el.headerInstallBtn.hidden = true;
      el.installBanner.hidden = true;
      showToast('تم تثبيت تطبيق الجودة بنجاح ✓');
    });

    window.matchMedia('(display-mode: standalone)').addEventListener?.('change', updateInstallUI);

    el.headerInstallBtn.addEventListener('click', handleInstallClick);
    el.bannerInstallBtn.addEventListener('click', handleInstallClick);
    el.dismissInstallBannerBtn.addEventListener('click', () => {
      el.installBanner.hidden = true;
      try { sessionStorage.setItem(BANNER_DISMISSED_KEY, '1'); } catch (_) {}
    });

    el.closeInstallGuideBtn.addEventListener('click', () => el.installGuideDialog.close());
    el.installGuideDoneBtn.addEventListener('click', () => el.installGuideDialog.close());

    updateInstallUI();
  }

  /* ==================== LOAD DATA & LIVE SYNC ==================== */
  async function loadData() {
    const hash = location.hash || '';
    if (hash.startsWith('#share=')) {
      try {
        const data = Q.decodeSharePayload(hash.slice('#share='.length));
        if (data && Array.isArray(data.items)) {
          state.items = Q.sanitizeItems(data.items.filter((i) => i.sourceType !== 'upload'));
          if (data.openMode === 'newtab') state.settings.openMode = 'newtab';
          renderAll();
          return;
        }
      } catch (_) {}
    }

    const loaded = await Q.loadUnifiedData();
    state.items = loaded.items;
    state.settings = loaded.settings;
    renderAll();
  }

  window.addEventListener('storage', (e) => {
    if (e.key === Q.STORAGE_ITEMS_KEY || e.key === Q.STORAGE_SETTINGS_KEY) {
      const local = Q.readLocalStore();
      if (local.items) state.items = local.items;
      state.settings = local.settings;
      renderAll();
    }
  });

  async function init() {
    Q.setupDialogLightDismissFallback();
    Q.listenThemeStorage();
    setupPWA();
    await loadData();
  }

  init();
})();
