(() => {
  'use strict';

  /* ==================== ICON & COLOR CATALOG ==================== */
  const ICONS = [
    {
      id: 'file-text',
      label: 'مستند',
      svg: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/><polyline points="14 2 14 8 20 8"/><line x1="16" y1="13" x2="8" y2="13"/><line x1="16" y1="17" x2="8" y2="17"/><line x1="10" y1="9" x2="8" y2="9"/></svg>`
    },
    {
      id: 'book',
      label: 'كتاب',
      svg: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><path d="M4 19.5A2.5 2.5 0 0 1 6.5 17H20"/><path d="M6.5 2H20v20H6.5A2.5 2.5 0 0 1 4 19.5v-15A2.5 2.5 0 0 1 6.5 2z"/></svg>`
    },
    {
      id: 'scale',
      label: 'عقد / قانون',
      svg: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><line x1="12" y1="3" x2="12" y2="21"/><path d="M5 7h14"/><path d="M3 14l2-7 2 7a3 3 0 0 1-4 0z"/><path d="M17 14l2-7 2 7a3 3 0 0 1-4 0z"/><line x1="8" y1="21" x2="16" y2="21"/></svg>`
    },
    {
      id: 'wallet',
      label: 'مالي / فواتير',
      svg: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><rect x="2" y="5" width="20" height="14" rx="2"/><line x1="2" y1="10" x2="22" y2="10"/><circle cx="17" cy="14.5" r="1"/></svg>`
    },
    {
      id: 'heart-pulse',
      label: 'طبي / صحي',
      svg: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><path d="M19 14c1.49-1.46 3-3.21 3-5.5A5.5 5.5 0 0 0 16.5 3c-1.76 0-3 .5-4.5 2-1.5-1.5-2.74-2-4.5-2A5.5 5.5 0 0 0 2 8.5c0 2.3 1.5 4.05 3 5.5l7 7Z"/><polyline points="7 12 10 12 11.5 9.5 13 14.5 14.5 12 17 12"/></svg>`
    },
    {
      id: 'graduation',
      label: 'تعليمي',
      svg: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><path d="M22 10v6M2 10l10-5 10 5-10 5z"/><path d="M6 12v5c3 3 9 3 12 0v-5"/></svg>`
    },
    {
      id: 'calendar',
      label: 'جدول',
      svg: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="4" width="18" height="18" rx="2"/><line x1="16" y1="2" x2="16" y2="6"/><line x1="8" y1="2" x2="8" y2="6"/><line x1="3" y1="10" x2="21" y2="10"/><path d="M8 14h.01M12 14h.01M16 14h.01M8 18h.01M12 18h.01"/></svg>`
    },
    {
      id: 'compass',
      label: 'دليل',
      svg: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="10"/><polygon points="16.24 7.76 14.12 14.12 7.76 16.24 9.88 9.88 16.24 7.76"/></svg>`
    },
    {
      id: 'checklist',
      label: 'قائمة مهام',
      svg: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><path d="M9 11l3 3L22 4"/><path d="M21 12v7a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h11"/></svg>`
    },
    {
      id: 'award',
      label: 'شهادة',
      svg: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="8" r="6"/><path d="M15.477 12.89 17 22l-5-3-5 3 1.523-9.11"/></svg>`
    },
    {
      id: 'chart',
      label: 'تقرير',
      svg: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><line x1="18" y1="20" x2="18" y2="10"/><line x1="12" y1="20" x2="12" y2="4"/><line x1="6" y1="20" x2="6" y2="14"/><line x1="3" y1="20" x2="21" y2="20"/></svg>`
    },
    {
      id: 'presentation',
      label: 'عرض',
      svg: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><rect x="2" y="3" width="20" height="14" rx="2"/><line x1="8" y1="21" x2="16" y2="21"/><line x1="12" y1="17" x2="12" y2="21"/></svg>`
    },
    {
      id: 'folder',
      label: 'مجلد',
      svg: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><path d="M22 19a2 2 0 0 1-2 2H4a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h5l2 3h9a2 2 0 0 1 2 2z"/></svg>`
    },
    {
      id: 'clipboard',
      label: 'استمارة',
      svg: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><rect x="8" y="2" width="8" height="4" rx="1"/><path d="M16 4h2a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2V6a2 2 0 0 1 2-2h2"/><line x1="9" y1="12" x2="15" y2="12"/><line x1="9" y1="16" x2="13" y2="16"/></svg>`
    },
    {
      id: 'code',
      label: 'تقني',
      svg: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><polyline points="16 18 22 12 16 6"/><polyline points="8 6 2 12 8 18"/></svg>`
    },
    {
      id: 'briefcase',
      label: 'عمل / مشروع',
      svg: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><rect x="2" y="7" width="20" height="14" rx="2"/><path d="M16 7V5a2 2 0 0 0-2-2h-4a2 2 0 0 0-2 2v2"/></svg>`
    }
  ];

  const COLORS = [
    { id: 'blue', label: 'أزرق' },
    { id: 'red', label: 'أحمر' },
    { id: 'green', label: 'أخضر' },
    { id: 'purple', label: 'بنفسجي' },
    { id: 'orange', label: 'برتقالي' },
    { id: 'teal', label: 'فيروزي' },
    { id: 'pink', label: 'وردي' },
    { id: 'slate', label: 'رمادي' }
  ];

  const DEFAULT_SAMPLES = [
    {
      id: 'sample-guide',
      name: 'دليل الاستخدام السريع',
      category: 'دليل',
      sourceType: 'link',
      url: './samples/guide.pdf',
      icon: 'compass',
      color: 'blue'
    },
    {
      id: 'sample-schedule',
      name: 'جدول المواعيد الأسبوعي',
      category: 'عمل',
      sourceType: 'link',
      url: './samples/schedule.pdf',
      icon: 'calendar',
      color: 'purple'
    },
    {
      id: 'sample-finance',
      name: 'تقرير الميزانية الشهرية',
      category: 'مالي',
      sourceType: 'link',
      url: './samples/finance.pdf',
      icon: 'wallet',
      color: 'green'
    }
  ];

  const STORAGE_ITEMS_KEY = 'pdfHubItems_v1';
  const STORAGE_SETTINGS_KEY = 'pdfHubSettings_v1';
  const STORAGE_THEME_KEY = 'color-scheme';

  /* ==================== INDEXEDDB FILE STORE ==================== */
  const FileStore = (() => {
    const DB_NAME = 'pdfHubFilesDB';
    const STORE_NAME = 'files';
    let dbPromise = null;

    function openDB() {
      if (dbPromise) return dbPromise;
      dbPromise = new Promise((resolve, reject) => {
        const req = indexedDB.open(DB_NAME, 1);
        req.onupgradeneeded = () => {
          const db = req.result;
          if (!db.objectStoreNames.contains(STORE_NAME)) {
            db.createObjectStore(STORE_NAME);
          }
        };
        req.onsuccess = () => resolve(req.result);
        req.onerror = () => reject(req.error);
      });
      return dbPromise;
    }

    async function save(id, blob) {
      const db = await openDB();
      return new Promise((resolve, reject) => {
        const tx = db.transaction(STORE_NAME, 'readwrite');
        tx.objectStore(STORE_NAME).put(blob, id);
        tx.oncomplete = () => resolve();
        tx.onerror = () => reject(tx.error);
      });
    }

    async function get(id) {
      const db = await openDB();
      return new Promise((resolve, reject) => {
        const tx = db.transaction(STORE_NAME, 'readonly');
        const req = tx.objectStore(STORE_NAME).get(id);
        req.onsuccess = () => resolve(req.result || null);
        req.onerror = () => reject(req.error);
      });
    }

    async function remove(id) {
      const db = await openDB();
      return new Promise((resolve, reject) => {
        const tx = db.transaction(STORE_NAME, 'readwrite');
        tx.objectStore(STORE_NAME).delete(id);
        tx.oncomplete = () => resolve();
        tx.onerror = () => reject(tx.error);
      });
    }

    async function clearAll() {
      const db = await openDB();
      return new Promise((resolve, reject) => {
        const tx = db.transaction(STORE_NAME, 'readwrite');
        tx.objectStore(STORE_NAME).clear();
        tx.oncomplete = () => resolve();
        tx.onerror = () => reject(tx.error);
      });
    }

    return { save, get, remove, clearAll };
  })();

  /* ==================== HELPERS ==================== */
  function uid() {
    if (crypto.randomUUID) return crypto.randomUUID();
    return 'id-' + Date.now().toString(36) + '-' + Math.random().toString(36).slice(2, 8);
  }

  function normalizeArabic(str) {
    return (str || '')
      .toLowerCase()
      .trim()
      .replace(/[\u064B-\u065F\u0670]/g, '')
      .replace(/[أإآ]/g, 'ا')
      .replace(/ة/g, 'ه')
      .replace(/ى/g, 'ي');
  }

  function getIconSvg(iconId) {
    const found = ICONS.find((i) => i.id === iconId) || ICONS[0];
    return found.svg;
  }

  function formatBytes(bytes) {
    if (!bytes) return '';
    if (bytes < 1024) return bytes + ' B';
    if (bytes < 1024 * 1024) return (bytes / 1024).toFixed(1) + ' KB';
    return (bytes / (1024 * 1024)).toFixed(2) + ' MB';
  }

  function extractDriveId(rawUrl) {
    if (!rawUrl) return null;
    try {
      const u = new URL(rawUrl, location.href);
      if (!/(^|\.)drive\.google\.com$/i.test(u.hostname)) return null;
      const fileMatch = u.pathname.match(/\/file\/d\/([a-zA-Z0-9_-]+)/);
      if (fileMatch) return fileMatch[1];
      const idParam = u.searchParams.get('id');
      if (idParam) return idParam;
      return null;
    } catch (_) {
      return null;
    }
  }

  function isSafeUrl(rawUrl) {
    if (!rawUrl) return false;
    const trimmed = rawUrl.trim();
    if (trimmed.startsWith('./') || trimmed.startsWith('/')) return true;
    try {
      const u = new URL(trimmed);
      return u.protocol === 'https:' || u.protocol === 'http:';
    } catch (_) {
      return false;
    }
  }

  function resolvePdfLinks(rawUrl) {
    const trimmed = (rawUrl || '').trim();
    const driveId = extractDriveId(trimmed);
    if (driveId) {
      return {
        isDrive: true,
        previewUrl: `https://drive.google.com/file/d/${driveId}/preview`,
        openUrl: `https://drive.google.com/file/d/${driveId}/view`,
        downloadUrl: `https://drive.google.com/uc?export=download&id=${driveId}`
      };
    }
    return {
      isDrive: false,
      previewUrl: trimmed,
      openUrl: trimmed,
      downloadUrl: trimmed
    };
  }

  function encodeSharePayload(payload) {
    const json = JSON.stringify(payload);
    const bytes = new TextEncoder().encode(json);
    let binary = '';
    bytes.forEach((b) => { binary += String.fromCharCode(b); });
    return btoa(binary).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
  }

  function decodeSharePayload(encoded) {
    const b64 = encoded.replace(/-/g, '+').replace(/_/g, '/');
    const pad = b64.length % 4 === 0 ? '' : '='.repeat(4 - (b64.length % 4));
    const binary = atob(b64 + pad);
    const bytes = Uint8Array.from(binary, (ch) => ch.charCodeAt(0));
    const json = new TextDecoder().decode(bytes);
    return JSON.parse(json);
  }

  /* ==================== STATE ==================== */
  let state = {
    items: [],
    settings: {
      title: 'مكتبة الملفات',
      openMode: 'modal' // 'modal' | 'newtab'
    },
    search: '',
    selectedCategory: 'all',
    sharedMode: false,
    pendingUploadFile: null,
    activeBlobUrl: null
  };

  /* ==================== DOM REFS ==================== */
  const el = {
    appTitle: document.getElementById('appTitle'),
    itemsCounter: document.getElementById('itemsCounter'),
    searchInput: document.getElementById('searchInput'),
    clearSearchBtn: document.getElementById('clearSearchBtn'),
    categoryBar: document.getElementById('categoryBar'),
    openAdminBtn: document.getElementById('openAdminBtn'),
    sharedBanner: document.getElementById('sharedBanner'),
    saveSharedBtn: document.getElementById('saveSharedBtn'),
    dismissSharedBtn: document.getElementById('dismissSharedBtn'),
    iconsGrid: document.getElementById('iconsGrid'),
    emptyState: document.getElementById('emptyState'),
    emptyTitle: document.getElementById('emptyTitle'),
    emptyDesc: document.getElementById('emptyDesc'),
    emptyActionBtn: document.getElementById('emptyActionBtn'),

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

    // Admin drawer
    adminDialog: document.getElementById('adminDialog'),
    closeAdminBtn: document.getElementById('closeAdminBtn'),
    adminTabs: document.querySelectorAll('.admin-tab'),
    tabPanels: document.querySelectorAll('.tab-panel'),
    adminListCount: document.getElementById('adminListCount'),

    // Form
    iconForm: document.getElementById('iconForm'),
    editingId: document.getElementById('editingId'),
    formModeHeading: document.getElementById('formModeHeading'),
    previewTileIcon: document.getElementById('previewTileIcon'),
    previewTileName: document.getElementById('previewTileName'),
    previewTileBadge: document.getElementById('previewTileBadge'),
    fileNameInput: document.getElementById('fileNameInput'),
    fileCategoryInput: document.getElementById('fileCategoryInput'),
    sourceRadios: document.querySelectorAll('input[name="sourceType"]'),
    linkSourceField: document.getElementById('linkSourceField'),
    fileUrlInput: document.getElementById('fileUrlInput'),
    driveDetectedNote: document.getElementById('driveDetectedNote'),
    uploadSourceField: document.getElementById('uploadSourceField'),
    uploadDropzone: document.getElementById('uploadDropzone'),
    fileUploadInput: document.getElementById('fileUploadInput'),
    uploadLabelText: document.getElementById('uploadLabelText'),
    uploadFileInfo: document.getElementById('uploadFileInfo'),
    uploadError: document.getElementById('uploadError'),
    iconPickerGrid: document.getElementById('iconPickerGrid'),
    colorPickerRow: document.getElementById('colorPickerRow'),
    saveIconBtn: document.getElementById('saveIconBtn'),
    cancelEditBtn: document.getElementById('cancelEditBtn'),

    // Admin list
    adminItemsList: document.getElementById('adminItemsList'),
    adminListEmpty: document.getElementById('adminListEmpty'),
    goToAddBtn: document.getElementById('goToAddBtn'),

    // Settings
    appTitleInput: document.getElementById('appTitleInput'),
    themeRadios: document.querySelectorAll('input[name="themeMode"]'),
    openModeRadios: document.querySelectorAll('input[name="openMode"]'),
    copyShareLinkBtn: document.getElementById('copyShareLinkBtn'),
    exportJsonBtn: document.getElementById('exportJsonBtn'),
    importJsonInput: document.getElementById('importJsonInput'),
    resetSamplesBtn: document.getElementById('resetSamplesBtn'),
    clearAllBtn: document.getElementById('clearAllBtn'),

    // Confirm
    confirmDialog: document.getElementById('confirmDialog'),
    confirmTitle: document.getElementById('confirmTitle'),
    confirmDesc: document.getElementById('confirmDesc'),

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

    // Toast
    toast: document.getElementById('toast')
  };

  /* ==================== TOAST ==================== */
  let toastTimer = null;
  function showToast(message) {
    clearTimeout(toastTimer);
    el.toast.textContent = message;
    el.toast.hidden = false;
    toastTimer = setTimeout(() => {
      el.toast.hidden = true;
    }, 2800);
  }

  /* ==================== PERSISTENCE ==================== */
  function loadLocalData() {
    try {
      const rawSettings = localStorage.getItem(STORAGE_SETTINGS_KEY);
      if (rawSettings) {
        const parsed = JSON.parse(rawSettings);
        state.settings = {
          title: parsed.title || 'مكتبة الملفات',
          openMode: parsed.openMode === 'newtab' ? 'newtab' : 'modal'
        };
      }
    } catch (_) {}

    try {
      const rawItems = localStorage.getItem(STORAGE_ITEMS_KEY);
      if (rawItems !== null) {
        const parsed = JSON.parse(rawItems);
        state.items = Array.isArray(parsed) ? parsed : [];
      } else {
        state.items = DEFAULT_SAMPLES.map((item) => ({ ...item }));
        persistItems();
      }
    } catch (_) {
      state.items = DEFAULT_SAMPLES.map((item) => ({ ...item }));
    }
  }

  function persistItems() {
    if (state.sharedMode) return;
    try {
      localStorage.setItem(STORAGE_ITEMS_KEY, JSON.stringify(state.items));
    } catch (_) {
      showToast('تعذّر الحفظ في المتصفح');
    }
  }

  function persistSettings() {
    try {
      localStorage.setItem(STORAGE_SETTINGS_KEY, JSON.stringify(state.settings));
    } catch (_) {}
  }

  function checkSharedHash() {
    const hash = location.hash || '';
    if (!hash.startsWith('#share=')) return false;
    try {
      const encoded = hash.slice('#share='.length);
      const data = decodeSharePayload(encoded);
      if (data && Array.isArray(data.items)) {
        state.sharedMode = true;
        state.items = data.items
          .filter((item) => item && item.name && isSafeUrl(item.url))
          .map((item) => ({
            id: item.id || uid(),
            name: String(item.name).slice(0, 70),
            category: String(item.category || '').slice(0, 30),
            sourceType: 'link',
            url: String(item.url),
            icon: ICONS.some((i) => i.id === item.icon) ? item.icon : 'file-text',
            color: COLORS.some((c) => c.id === item.color) ? item.color : 'blue'
          }));
        if (data.title) {
          state.settings.title = String(data.title).slice(0, 40);
        }
        el.sharedBanner.hidden = false;
        return true;
      }
    } catch (_) {
      showToast('رابط المشاركة غير صالح');
    }
    return false;
  }

  /* ==================== THEME MANAGEMENT (dark-mode-toggle) ==================== */
  function getStoredTheme() {
    try {
      const val = localStorage.getItem(STORAGE_THEME_KEY);
      return val === 'light' || val === 'dark' ? val : 'system';
    } catch (_) {
      return 'system';
    }
  }

  function applyTheme(mode) {
    const meta = document.querySelector('meta[name="color-scheme"]');
    if (mode === 'light' || mode === 'dark') {
      meta.content = mode;
      try { localStorage.setItem(STORAGE_THEME_KEY, mode); } catch (_) {}
    } else {
      meta.content = 'light dark';
      try { localStorage.removeItem(STORAGE_THEME_KEY); } catch (_) {}
    }
    syncThemeRadios();
  }

  function syncThemeRadios() {
    const current = getStoredTheme();
    el.themeRadios.forEach((radio) => {
      radio.checked = radio.value === current;
    });
  }

  window.addEventListener('storage', (event) => {
    if (event.key === STORAGE_THEME_KEY) {
      const meta = document.querySelector('meta[name="color-scheme"]');
      meta.content = event.newValue === 'light' || event.newValue === 'dark' ? event.newValue : 'light dark';
      syncThemeRadios();
    }
  });

  /* ==================== RENDERING ==================== */
  function renderHeader() {
    el.appTitle.textContent = state.settings.title || 'مكتبة الملفات';
    document.title = `${state.settings.title || 'مكتبة الملفات'} — PDF Hub`;
    const total = state.items.length;
    el.itemsCounter.textContent = total === 1 ? 'ملف واحد' : total === 2 ? 'ملفان' : `${total} ملفات`;
    el.adminListCount.textContent = String(total);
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
    const q = normalizeArabic(state.search);
    return state.items.filter((item) => {
      if (state.selectedCategory !== 'all' && (item.category || '').trim() !== state.selectedCategory) {
        return false;
      }
      if (!q) return true;
      const haystack = normalizeArabic(`${item.name} ${item.category || ''} ${item.fileName || ''}`);
      return haystack.includes(q);
    });
  }

  function getSourceLabel(item) {
    if (item.sourceType === 'upload') return 'ملف مرفوع';
    if (extractDriveId(item.url)) return 'Google Drive';
    return 'رابط PDF';
  }

  function renderGrid() {
    const filtered = getFilteredItems();
    el.iconsGrid.innerHTML = '';

    if (filtered.length === 0) {
      el.emptyState.hidden = false;
      if (state.items.length === 0) {
        el.emptyTitle.textContent = 'مكتبتك فارغة حالياً';
        el.emptyDesc.textContent = 'أضف أول ملف PDF عبر رابط Google Drive أو ارفعه مباشرة من جهازك.';
        el.emptyActionBtn.textContent = 'إضافة أيقونة ملف PDF';
      } else {
        el.emptyTitle.textContent = 'لا توجد نتائج مطابقة';
        el.emptyDesc.textContent = 'جرّب البحث بكلمة مختلفة أو امسح نص البحث.';
        el.emptyActionBtn.textContent = 'مسح البحث';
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
      iconBox.innerHTML = `${getIconSvg(item.icon)}<span class="tile-pdf-pill" aria-hidden="true">PDF</span>`;

      const nameEl = document.createElement('span');
      nameEl.className = 'tile-name';
      nameEl.textContent = item.name;

      const metaEl = document.createElement('span');
      metaEl.className = 'tile-meta';
      metaEl.textContent = item.category ? item.category : getSourceLabel(item);

      btn.append(iconBox, nameEl, metaEl);
      btn.addEventListener('click', () => openPdfItem(item));
      frag.appendChild(btn);
    });

    el.iconsGrid.appendChild(frag);
  }

  function renderAdminList() {
    el.adminItemsList.innerHTML = '';
    if (state.items.length === 0) {
      el.adminListEmpty.hidden = false;
      return;
    }
    el.adminListEmpty.hidden = true;

    const frag = document.createDocumentFragment();
    state.items.forEach((item, index) => {
      const row = document.createElement('div');
      row.className = 'admin-item';

      const iconDiv = document.createElement('div');
      iconDiv.className = 'admin-item-icon';
      iconDiv.dataset.color = item.color || 'blue';
      iconDiv.innerHTML = getIconSvg(item.icon);

      const infoDiv = document.createElement('div');
      infoDiv.className = 'admin-item-info';

      const nameDiv = document.createElement('div');
      nameDiv.className = 'admin-item-name';
      nameDiv.textContent = item.name;

      const subDiv = document.createElement('div');
      subDiv.className = 'admin-item-sub';
      const parts = [getSourceLabel(item)];
      if (item.category) parts.push(item.category);
      if (item.fileSize) parts.push(formatBytes(item.fileSize));
      subDiv.textContent = parts.join(' • ');

      infoDiv.append(nameDiv, subDiv);

      const actionsDiv = document.createElement('div');
      actionsDiv.className = 'admin-item-actions';

      // Move up
      if (index > 0) {
        const upBtn = makeMiniBtn('تحريك لأعلى', `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2"><polyline points="18 15 12 9 6 15"/></svg>`);
        upBtn.addEventListener('click', () => moveItem(index, -1));
        actionsDiv.appendChild(upBtn);
      }

      // Move down
      if (index < state.items.length - 1) {
        const downBtn = makeMiniBtn('تحريك لأسفل', `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2"><polyline points="6 9 12 15 18 9"/></svg>`);
        downBtn.addEventListener('click', () => moveItem(index, 1));
        actionsDiv.appendChild(downBtn);
      }

      // Edit
      const editBtn = makeMiniBtn('تعديل', `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M12 20h9"/><path d="M16.5 3.5a2.121 2.121 0 0 1 3 3L7 19l-4 1 1-4L16.5 3.5z"/></svg>`);
      editBtn.addEventListener('click', () => startEditingItem(item));
      actionsDiv.appendChild(editBtn);

      // Delete
      const delBtn = makeMiniBtn('حذف', `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><polyline points="3 6 5 6 21 6"/><path d="M19 6l-1 14a2 2 0 0 1-2 2H8a2 2 0 0 1-2-2L5 6"/><path d="M10 11v6M14 11v6"/></svg>`, true);
      delBtn.addEventListener('click', () => confirmDeleteItem(item));
      actionsDiv.appendChild(delBtn);

      row.append(iconDiv, infoDiv, actionsDiv);
      frag.appendChild(row);
    });

    el.adminItemsList.appendChild(frag);
  }

  function makeMiniBtn(label, svgMarkup, isDanger = false) {
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.className = 'mini-btn' + (isDanger ? ' danger' : '');
    btn.title = label;
    btn.setAttribute('aria-label', label);
    btn.innerHTML = svgMarkup;
    return btn;
  }

  function renderAll() {
    renderHeader();
    renderCategories();
    renderGrid();
    renderAdminList();
  }

  /* ==================== OPEN PDF VIEWER ==================== */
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
    let subText = item.category ? `${item.category} • ${getSourceLabel(item)}` : getSourceLabel(item);

    if (item.sourceType === 'upload') {
      try {
        const blob = await FileStore.get(item.id);
        if (!blob) {
          showToast('لم يتم العثور على الملف المرفوع على هذا الجهاز.');
          return;
        }
        cleanupActiveBlob();
        const blobUrl = URL.createObjectURL(blob);
        state.activeBlobUrl = blobUrl;
        previewUrl = blobUrl;
        openUrl = blobUrl;
        downloadUrl = blobUrl;
      } catch (_) {
        showToast('تعذّر قراءة الملف المرفوع.');
        return;
      }
    } else {
      if (!isSafeUrl(item.url)) {
        showToast('رابط الملف غير صالح.');
        return;
      }
      const links = resolvePdfLinks(item.url);
      previewUrl = links.previewUrl;
      openUrl = links.openUrl;
      downloadUrl = links.downloadUrl;
    }

    if (state.settings.openMode === 'newtab') {
      window.open(openUrl, '_blank', 'noopener,noreferrer');
      return;
    }

    el.viewerBadge.dataset.color = item.color || 'blue';
    el.viewerBadge.innerHTML = getIconSvg(item.icon);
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

  /* ==================== ICON & COLOR PICKERS ==================== */
  function buildPickers() {
    el.iconPickerGrid.innerHTML = ICONS.map((icon, idx) => `
      <label class="icon-choice">
        <input type="radio" name="iconShape" value="${icon.id}" ${idx === 0 ? 'checked' : ''}>
        <span class="icon-choice-card">
          ${icon.svg}
          <span>${icon.label}</span>
        </span>
      </label>
    `).join('');

    el.colorPickerRow.innerHTML = COLORS.map((color, idx) => `
      <label class="color-choice" title="${color.label}">
        <input type="radio" name="iconColor" value="${color.id}" ${idx === 0 ? 'checked' : ''}>
        <span class="color-swatch" data-color="${color.id}" aria-label="${color.label}"></span>
      </label>
    `).join('');

    el.iconPickerGrid.addEventListener('change', updateLivePreview);
    el.colorPickerRow.addEventListener('change', updateLivePreview);
  }

  function getSelectedRadio(name, fallback) {
    const checked = el.iconForm.querySelector(`input[name="${name}"]:checked`);
    return checked ? checked.value : fallback;
  }

  function setSelectedRadio(name, value) {
    const target = el.iconForm.querySelector(`input[name="${name}"][value="${value}"]`);
    if (target) target.checked = true;
  }

  function updateLivePreview() {
    const name = el.fileNameInput.value.trim() || 'اسم الملف';
    const iconId = getSelectedRadio('iconShape', 'file-text');
    const colorId = getSelectedRadio('iconColor', 'blue');
    const sourceType = getSelectedRadio('sourceType', 'link');

    el.previewTileIcon.dataset.color = colorId;
    el.previewTileIcon.innerHTML = getIconSvg(iconId);
    el.previewTileName.textContent = name;

    if (sourceType === 'upload') {
      el.previewTileBadge.textContent = 'ملف مرفوع';
    } else if (extractDriveId(el.fileUrlInput.value.trim())) {
      el.previewTileBadge.textContent = 'Google Drive';
    } else {
      el.previewTileBadge.textContent = 'رابط PDF';
    }
  }

  function toggleSourceFields() {
    const sourceType = getSelectedRadio('sourceType', 'link');
    const isLink = sourceType === 'link';
    el.linkSourceField.hidden = !isLink;
    el.uploadSourceField.hidden = isLink;
    el.fileUrlInput.required = isLink;
    el.uploadError.classList.remove('visible');
    updateLivePreview();
  }

  /* ==================== ADMIN FORM LOGIC ==================== */
  function switchAdminTab(tabName) {
    el.adminTabs.forEach((btn) => {
      const active = btn.dataset.tab === tabName;
      btn.classList.toggle('active', active);
      btn.setAttribute('aria-selected', String(active));
    });
    el.tabPanels.forEach((panel) => {
      const active = panel.id === `panel-${tabName}`;
      panel.hidden = !active;
      panel.classList.toggle('active', active);
    });
  }

  function resetForm() {
    el.iconForm.reset();
    el.editingId.value = '';
    state.pendingUploadFile = null;
    el.formModeHeading.textContent = 'أيقونة جديدة';
    el.saveIconBtn.textContent = 'حفظ وإضافة الأيقونة';
    el.cancelEditBtn.hidden = true;
    el.driveDetectedNote.hidden = true;
    el.uploadLabelText.textContent = 'اضغط لاختيار ملف PDF أو اسحبه هنا';
    el.uploadFileInfo.textContent = 'PDF فقط';
    el.uploadError.classList.remove('visible');
    setSelectedRadio('sourceType', 'link');
    setSelectedRadio('iconShape', 'file-text');
    setSelectedRadio('iconColor', 'blue');
    toggleSourceFields();
    updateLivePreview();
  }

  function startEditingItem(item) {
    resetForm();
    el.editingId.value = item.id;
    el.formModeHeading.textContent = 'تعديل الأيقونة';
    el.saveIconBtn.textContent = 'حفظ التعديلات';
    el.cancelEditBtn.hidden = false;

    el.fileNameInput.value = item.name || '';
    el.fileCategoryInput.value = item.category || '';
    setSelectedRadio('sourceType', item.sourceType === 'upload' ? 'upload' : 'link');
    setSelectedRadio('iconShape', item.icon || 'file-text');
    setSelectedRadio('iconColor', item.color || 'blue');

    if (item.sourceType === 'upload') {
      el.uploadLabelText.textContent = item.fileName ? `الملف الحالي: ${item.fileName}` : 'ملف PDF محفوظ حالياً';
      el.uploadFileInfo.textContent = item.fileSize ? `${formatBytes(item.fileSize)} — اضغط لتغييره (اختياري)` : 'اضغط لاستبداله بملف آخر';
    } else {
      el.fileUrlInput.value = item.url || '';
      el.driveDetectedNote.hidden = !extractDriveId(item.url);
    }

    toggleSourceFields();
    updateLivePreview();
    switchAdminTab('form');
    el.fileNameInput.focus();
  }

  function handleSelectedPdfFile(file) {
    if (!file) return;
    const isPdf = file.type === 'application/pdf' || /\.pdf$/i.test(file.name);
    if (!isPdf) {
      showToast('يرجى اختيار ملف بصيغة PDF فقط.');
      return;
    }
    state.pendingUploadFile = file;
    el.uploadLabelText.textContent = file.name;
    el.uploadFileInfo.textContent = formatBytes(file.size);
    el.uploadError.classList.remove('visible');

    if (!el.fileNameInput.value.trim()) {
      el.fileNameInput.value = file.name.replace(/\.pdf$/i, '');
      updateLivePreview();
    }
  }

  el.fileUploadInput.addEventListener('change', () => {
    handleSelectedPdfFile(el.fileUploadInput.files?.[0]);
  });

  ['dragenter', 'dragover'].forEach((evt) => {
    el.uploadDropzone.addEventListener(evt, (e) => {
      e.preventDefault();
      el.uploadDropzone.classList.add('dragover');
    });
  });

  ['dragleave', 'drop'].forEach((evt) => {
    el.uploadDropzone.addEventListener(evt, (e) => {
      e.preventDefault();
      el.uploadDropzone.classList.remove('dragover');
    });
  });

  el.uploadDropzone.addEventListener('drop', (e) => {
    const file = e.dataTransfer?.files?.[0];
    handleSelectedPdfFile(file);
  });

  el.iconForm.addEventListener('submit', async (e) => {
    e.preventDefault();

    const name = el.fileNameInput.value.trim();
    const category = el.fileCategoryInput.value.trim();
    const sourceType = getSelectedRadio('sourceType', 'link');
    const icon = getSelectedRadio('iconShape', 'file-text');
    const color = getSelectedRadio('iconColor', 'blue');
    const editId = el.editingId.value;
    const existingItem = editId ? state.items.find((i) => i.id === editId) : null;

    // Validate native fields
    if (!el.fileNameInput.checkValidity() || !name) {
      el.fileNameInput.reportValidity?.();
      el.fileNameInput.focus();
      return;
    }

    if (sourceType === 'link') {
      const urlVal = el.fileUrlInput.value.trim();
      if (!el.fileUrlInput.checkValidity() || !isSafeUrl(urlVal)) {
        el.fileUrlInput.reportValidity?.();
        el.fileUrlInput.focus();
        return;
      }
    } else {
      const hasExistingUpload = existingItem && existingItem.sourceType === 'upload';
      if (!state.pendingUploadFile && !hasExistingUpload) {
        el.uploadError.classList.add('visible');
        el.uploadDropzone.focus?.();
        return;
      }
    }

    // If currently in shared preview mode, exit shared mode to local editing
    if (state.sharedMode) {
      state.sharedMode = false;
      el.sharedBanner.hidden = true;
      history.replaceState(null, '', location.pathname + location.search);
    }

    const itemId = existingItem ? existingItem.id : uid();
    const newItem = {
      id: itemId,
      name,
      category,
      sourceType,
      icon,
      color,
      url: sourceType === 'link' ? el.fileUrlInput.value.trim() : '',
      fileName: sourceType === 'upload' ? (state.pendingUploadFile?.name || existingItem?.fileName || `${name}.pdf`) : '',
      fileSize: sourceType === 'upload' ? (state.pendingUploadFile?.size || existingItem?.fileSize || 0) : 0
    };

    try {
      if (sourceType === 'upload' && state.pendingUploadFile) {
        await FileStore.save(itemId, state.pendingUploadFile);
      } else if (existingItem && existingItem.sourceType === 'upload' && sourceType === 'link') {
        await FileStore.remove(itemId);
      }
    } catch (_) {
      showToast('حدث خطأ أثناء حفظ ملف PDF في المتصفح.');
      return;
    }

    if (existingItem) {
      const idx = state.items.findIndex((i) => i.id === itemId);
      if (idx !== -1) state.items[idx] = newItem;
      showToast('تم حفظ التعديلات بنجاح');
    } else {
      state.items.unshift(newItem);
      showToast('تمت إضافة الأيقونة بنجاح');
    }

    persistItems();
    renderAll();
    resetForm();
  });

  function moveItem(index, delta) {
    const target = index + delta;
    if (target < 0 || target >= state.items.length) return;
    const [moved] = state.items.splice(index, 1);
    state.items.splice(target, 0, moved);
    persistItems();
    renderAll();
  }

  /* ==================== CONFIRM DIALOG ==================== */
  let pendingConfirmAction = null;

  function openConfirm(title, desc, onConfirm) {
    el.confirmTitle.textContent = title;
    el.confirmDesc.textContent = desc;
    pendingConfirmAction = onConfirm;
    el.confirmDialog.showModal();
  }

  el.confirmDialog.addEventListener('close', async () => {
    const choice = el.confirmDialog.returnValue;
    el.confirmDialog.returnValue = '';
    const action = pendingConfirmAction;
    pendingConfirmAction = null;
    if (choice === 'confirm' && action) {
      await action();
    }
  });

  function confirmDeleteItem(item) {
    openConfirm(
      'حذف الأيقونة',
      `هل تريد حذف "${item.name}" من مكتبتك؟`,
      async () => {
        state.items = state.items.filter((i) => i.id !== item.id);
        if (item.sourceType === 'upload') {
          try { await FileStore.remove(item.id); } catch (_) {}
        }
        persistItems();
        renderAll();
        showToast('تم حذف الأيقونة');
      }
    );
  }

  /* ==================== SHARE & BACKUP ==================== */
  el.copyShareLinkBtn.addEventListener('click', async () => {
    const linkItems = state.items.filter((i) => i.sourceType === 'link' && isSafeUrl(i.url));
    if (linkItems.length === 0) {
      showToast('لا توجد روابط Drive أو روابط PDF لمشاركتها.');
      return;
    }
    const payload = {
      title: state.settings.title,
      items: linkItems.map(({ id, name, category, url, icon, color }) => ({
        id, name, category, url, icon, color
      }))
    };
    const encoded = encodeSharePayload(payload);
    const shareUrl = `${location.origin}${location.pathname}#share=${encoded}`;
    try {
      await navigator.clipboard.writeText(shareUrl);
      showToast('تم نسخ رابط المشاركة! أرسله لأي شخص ليفتح نفس الأيقونات.');
    } catch (_) {
      prompt('انسخ رابط المشاركة:', shareUrl);
    }
  });

  el.exportJsonBtn.addEventListener('click', () => {
    const data = {
      exportedAt: new Date().toISOString(),
      settings: state.settings,
      items: state.items
    };
    const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'pdf-hub-backup.json';
    a.click();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
    showToast('تم تصدير النسخة الاحتياطية');
  });

  el.importJsonInput.addEventListener('change', async () => {
    const file = el.importJsonInput.files?.[0];
    if (!file) return;
    try {
      const text = await file.text();
      const parsed = JSON.parse(text);
      const list = Array.isArray(parsed) ? parsed : parsed.items;
      if (!Array.isArray(list)) throw new Error('invalid');

      const sanitized = list
        .filter((item) => item && item.name)
        .map((item) => ({
          id: item.id || uid(),
          name: String(item.name).slice(0, 70),
          category: String(item.category || '').slice(0, 30),
          sourceType: item.sourceType === 'upload' ? 'upload' : 'link',
          url: isSafeUrl(item.url) ? String(item.url) : '',
          icon: ICONS.some((i) => i.id === item.icon) ? item.icon : 'file-text',
          color: COLORS.some((c) => c.id === item.color) ? item.color : 'blue',
          fileName: item.fileName || '',
          fileSize: item.fileSize || 0
        }))
        .filter((item) => item.sourceType === 'upload' || item.url);

      state.sharedMode = false;
      el.sharedBanner.hidden = true;
      state.items = sanitized;
      if (parsed.settings?.title) {
        state.settings.title = String(parsed.settings.title).slice(0, 40);
        el.appTitleInput.value = state.settings.title;
        persistSettings();
      }
      persistItems();
      renderAll();
      showToast(`تم استيراد ${sanitized.length} أيقونة بنجاح`);
    } catch (_) {
      showToast('ملف JSON غير صالح.');
    } finally {
      el.importJsonInput.value = '';
    }
  });

  el.resetSamplesBtn.addEventListener('click', () => {
    state.sharedMode = false;
    el.sharedBanner.hidden = true;
    history.replaceState(null, '', location.pathname + location.search);
    state.items = DEFAULT_SAMPLES.map((s) => ({ ...s }));
    persistItems();
    renderAll();
    showToast('تمت استعادة الأمثلة الافتراضية');
  });

  el.clearAllBtn.addEventListener('click', () => {
    openConfirm(
      'حذف جميع الأيقونات',
      'هل أنت متأكد من حذف جميع الأيقونات والملفات المرفوعة؟ لا يمكن التراجع عن هذا الإجراء.',
      async () => {
        state.items = [];
        try { await FileStore.clearAll(); } catch (_) {}
        persistItems();
        renderAll();
        showToast('تم مسح جميع الأيقونات');
      }
    );
  });

  /* ==================== SHARED BANNER ACTIONS ==================== */
  el.saveSharedBtn.addEventListener('click', () => {
    state.sharedMode = false;
    el.sharedBanner.hidden = true;
    persistItems();
    persistSettings();
    history.replaceState(null, '', location.pathname + location.search);
    showToast('تم حفظ المكتبة على جهازك بنجاح');
  });

  el.dismissSharedBtn.addEventListener('click', () => {
    state.sharedMode = false;
    el.sharedBanner.hidden = true;
    history.replaceState(null, '', location.pathname + location.search);
    loadLocalData();
    syncSettingsUI();
    renderAll();
  });

  /* ==================== SETTINGS UI SYNC ==================== */
  function syncSettingsUI() {
    el.appTitleInput.value = state.settings.title || 'مكتبة الملفات';
    syncThemeRadios();
    el.openModeRadios.forEach((radio) => {
      radio.checked = radio.value === state.settings.openMode;
    });
  }

  el.appTitleInput.addEventListener('input', () => {
    state.settings.title = el.appTitleInput.value.trim() || 'مكتبة الملفات';
    persistSettings();
    renderHeader();
  });

  el.themeRadios.forEach((radio) => {
    radio.addEventListener('change', () => {
      if (radio.checked) applyTheme(radio.value);
    });
  });

  el.openModeRadios.forEach((radio) => {
    radio.addEventListener('change', () => {
      if (radio.checked) {
        state.settings.openMode = radio.value;
        persistSettings();
      }
    });
  });

  /* ==================== SEARCH & KEYBOARD ==================== */
  el.searchInput.addEventListener('input', () => {
    state.search = el.searchInput.value;
    el.clearSearchBtn.hidden = !state.search;
    renderGrid();
  });

  el.clearSearchBtn.addEventListener('click', () => {
    state.search = '';
    el.searchInput.value = '';
    el.clearSearchBtn.hidden = true;
    renderGrid();
    el.searchInput.focus();
  });

  el.emptyActionBtn.addEventListener('click', () => {
    if (state.items.length > 0 && state.search) {
      state.search = '';
      el.searchInput.value = '';
      el.clearSearchBtn.hidden = true;
      state.selectedCategory = 'all';
      renderCategories();
      renderGrid();
    } else {
      openAdminPanel('form');
    }
  });

  document.addEventListener('keydown', (e) => {
    if (e.key === '/' && !el.adminDialog.open && !el.viewerDialog.open && document.activeElement !== el.searchInput) {
      e.preventDefault();
      el.searchInput.focus();
    }
  });

  /* ==================== ADMIN DRAWER EVENTS ==================== */
  function openAdminPanel(tab = 'form') {
    switchAdminTab(tab);
    renderAdminList();
    syncSettingsUI();
    el.adminDialog.showModal();
  }

  el.openAdminBtn.addEventListener('click', () => openAdminPanel('form'));
  el.closeAdminBtn.addEventListener('click', () => el.adminDialog.close());
  el.goToAddBtn.addEventListener('click', () => switchAdminTab('form'));
  el.cancelEditBtn.addEventListener('click', resetForm);

  el.adminTabs.forEach((btn) => {
    btn.addEventListener('click', () => switchAdminTab(btn.dataset.tab));
  });

  el.fileNameInput.addEventListener('input', updateLivePreview);
  el.fileUrlInput.addEventListener('input', () => {
    el.driveDetectedNote.hidden = !extractDriveId(el.fileUrlInput.value.trim());
    updateLivePreview();
  });

  el.sourceRadios.forEach((r) => r.addEventListener('change', toggleSourceFields));

  /* ==================== LIGHT-DISMISS FALLBACK FOR DIALOGS ==================== */
  function setupDialogLightDismissFallback() {
    if ('closedBy' in HTMLDialogElement.prototype) return;
    const isOutside = (e, dialog) => {
      const r = dialog.getBoundingClientRect();
      return e.clientX < r.left || e.clientX > r.right || e.clientY < r.top || e.clientY > r.bottom;
    };
    for (const dialog of document.querySelectorAll('dialog[closedby="any"]')) {
      let pressedOutside = false;
      dialog.addEventListener('pointerdown', (e) => {
        pressedOutside = isOutside(e, dialog);
      });
      dialog.addEventListener('pointerup', (e) => {
        if (pressedOutside && isOutside(e, dialog)) dialog.close();
      });
    }
  }

  /* ==================== ARIA VALIDATION SYNC (:user-invalid) ==================== */
  function setupFormAriaValidation(form) {
    const supportsUserInvalid = CSS.supports('selector(:user-invalid)');
    const dirtyState = new WeakMap();

    const linkError = (input, shown) => {
      const errorId = input.dataset.error;
      if (!errorId) return;
      const ids = (input.getAttribute('aria-describedby') || '')
        .split(/\s+/)
        .filter((id) => id && id !== errorId);
      if (shown) ids.push(errorId);
      if (ids.length) input.setAttribute('aria-describedby', ids.join(' '));
      else input.removeAttribute('aria-describedby');
    };

    const syncField = (input) => {
      if (!input.matches?.('input[data-error]')) return;
      const isInvalid = supportsUserInvalid
        ? input.matches(':user-invalid')
        : input.classList.contains('user-invalid-fallback');
      input.setAttribute('aria-invalid', isInvalid ? 'true' : 'false');
      linkError(input, isInvalid);
    };

    form.querySelectorAll('input[data-error]').forEach((input) => {
      input.setAttribute('aria-invalid', 'false');
    });

    if (!supportsUserInvalid) {
      const updateFallback = (input) => {
        const valid = input.validity.valid;
        input.classList.toggle('user-invalid-fallback', !valid);
        syncField(input);
      };

      form.addEventListener('blur', (e) => {
        const t = e.target;
        if (!t.matches?.('input[data-error]')) return;
        const st = dirtyState.get(t) || { interacted: false, blurred: false };
        st.blurred = true;
        dirtyState.set(t, st);
        if (st.interacted) updateFallback(t);
      }, true);

      form.addEventListener('input', (e) => {
        const t = e.target;
        if (!t.matches?.('input[data-error]')) return;
        const st = dirtyState.get(t) || { interacted: false, blurred: false };
        st.interacted = true;
        dirtyState.set(t, st);
        if (st.blurred) updateFallback(t);
      });

      form.addEventListener('invalid', (e) => {
        const t = e.target;
        dirtyState.set(t, { interacted: true, blurred: true });
        updateFallback(t);
      }, true);

      form.addEventListener('reset', () => {
        form.querySelectorAll('input[data-error]').forEach((input) => {
          dirtyState.delete(input);
          input.classList.remove('user-invalid-fallback');
          syncField(input);
        });
      });
    } else {
      form.addEventListener('blur', (e) => syncField(e.target), true);
      form.addEventListener('input', (e) => syncField(e.target));
      form.addEventListener('invalid', (e) => syncField(e.target), true);
      form.addEventListener('reset', () => {
        setTimeout(() => {
          form.querySelectorAll('input[data-error]').forEach((input) => syncField(input));
        });
      });
    }
  }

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
    const BANNER_DISMISSED_KEY = 'pdfHubInstallBannerDismissed';

    function updateInstallUI() {
      if (isStandalone()) {
        el.headerInstallBtn.hidden = true;
        el.installBanner.hidden = true;
        return;
      }

      // Always keep the topbar install button visible when not installed
      el.headerInstallBtn.hidden = false;

      if (isIOS) {
        el.installBannerTitle.textContent = 'ثبّت التطبيق على الآيفون بسهولة';
        el.installBannerDesc.textContent = 'أضف التطبيق إلى الشاشة الرئيسية في 3 خطوات سريعة ليفتح كأيقونة مستقلة.';
        el.bannerInstallBtnText.textContent = 'طريقة التثبيت';
      } else if (deferredPrompt) {
        el.installBannerTitle.textContent = 'ثبّت التطبيق على جهازك';
        el.installBannerDesc.textContent = 'افتح ملفاتك بضغطة واحدة من الشاشة الرئيسية ويعمل بسرعة فائقة حتى بدون إنترنت.';
        el.bannerInstallBtnText.textContent = 'تثبيت الآن';
      } else {
        el.installBannerTitle.textContent = 'ثبّت التطبيق على جهازك';
        el.installBannerDesc.textContent = 'اجعل مكتبة PDF تطبيقاً سريعاً على شاشتك الرئيسية للوصول الفوري.';
        el.bannerInstallBtnText.textContent = 'تثبيت التطبيق';
      }

      let dismissed = false;
      try { dismissed = sessionStorage.getItem(BANNER_DISMISSED_KEY) === '1'; } catch (_) {}
      el.installBanner.hidden = dismissed;
    }

    function openInstallGuide(mode) {
      if (mode === 'ios') {
        el.installGuideTitle.textContent = 'تثبيت التطبيق على الآيفون';
        el.installGuideSub.textContent = '3 خطوات بسيطة ويظهر كأيقونة على شاشتك الرئيسية';
        el.iosGuideBody.hidden = false;
        el.genericGuideBody.hidden = true;
        el.iosNonSafariNote.hidden = isIOSSafari;
      } else {
        el.installGuideTitle.textContent = 'تثبيت التطبيق على جهازك';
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
            showToast('جارٍ تثبيت التطبيق...');
          }
        } catch (_) {}
        deferredPrompt = null;
        updateInstallUI();
        return;
      }

      if (isIOS) {
        openInstallGuide('ios');
      } else {
        openInstallGuide('generic');
      }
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
      showToast('تم تثبيت التطبيق بنجاح على جهازك ✓');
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

  /* ==================== INIT ==================== */
  function init() {
    buildPickers();
    setupDialogLightDismissFallback();
    setupFormAriaValidation(el.iconForm);
    setupPWA();

    if (!checkSharedHash()) {
      loadLocalData();
    }

    syncSettingsUI();
    resetForm();
    renderAll();
  }

  init();
})();
