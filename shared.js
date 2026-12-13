window.QualityApp = (() => {
  'use strict';

  const APP_NAME = 'الجودة';
  const STORAGE_ITEMS_KEY = 'qualityPdfItems_v1';
  const STORAGE_META_KEY = 'qualityPdfMeta_v1';
  const STORAGE_SETTINGS_KEY = 'qualityPdfSettings_v1';
  const STORAGE_THEME_KEY = 'color-scheme';
  const STORAGE_GH_TOKEN_KEY = 'qualityGhToken_v1';
  const GITHUB_OWNER = 'a7medovic';
  const GITHUB_REPO = 'pdf-icons-hub';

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
      label: 'معايير / قانون',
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
      label: 'تدريب / تعليم',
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
      label: 'قائمة فحص',
      svg: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><path d="M9 11l3 3L22 4"/><path d="M21 12v7a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h11"/></svg>`
    },
    {
      id: 'award',
      label: 'شهادة / جودة',
      svg: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="8" r="6"/><path d="M15.477 12.89 17 22l-5-3-5 3 1.523-9.11"/></svg>`
    },
    {
      id: 'chart',
      label: 'تقرير / مؤشرات',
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
      label: 'نموذج / استمارة',
      svg: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><rect x="8" y="2" width="8" height="4" rx="1"/><path d="M16 4h2a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2V6a2 2 0 0 1 2-2h2"/><line x1="9" y1="12" x2="15" y2="12"/><line x1="9" y1="16" x2="13" y2="16"/></svg>`
    },
    {
      id: 'code',
      label: 'تقني',
      svg: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><polyline points="16 18 22 12 16 6"/><polyline points="8 6 2 12 8 18"/></svg>`
    },
    {
      id: 'briefcase',
      label: 'إدارة / عمل',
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

  function getSourceLabel(item) {
    if (item.sourceType === 'upload') return 'ملف مرفوع';
    if (extractDriveId(item.url)) return 'Google Drive';
    return 'رابط PDF';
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

  function sanitizeItems(list) {
    if (!Array.isArray(list)) return [];
    return list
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
  }

  /* ==================== DATA SYNC (LOCAL + data.json) ==================== */
  async function fetchPublishedData() {
    try {
      const res = await fetch('./data.json', { cache: 'no-cache' });
      if (!res.ok) return null;
      return await res.json();
    } catch (_) {
      return null;
    }
  }

  function readLocalStore() {
    let items = null;
    let meta = { updatedAt: null };
    let settings = { openMode: 'modal' };
    try {
      const rawItems = localStorage.getItem(STORAGE_ITEMS_KEY);
      if (rawItems !== null) items = sanitizeItems(JSON.parse(rawItems));
    } catch (_) {}
    try {
      const rawMeta = localStorage.getItem(STORAGE_META_KEY);
      if (rawMeta) meta = JSON.parse(rawMeta);
    } catch (_) {}
    try {
      const rawSettings = localStorage.getItem(STORAGE_SETTINGS_KEY);
      if (rawSettings) {
        const parsed = JSON.parse(rawSettings);
        settings.openMode = parsed.openMode === 'newtab' ? 'newtab' : 'modal';
      }
    } catch (_) {}
    return { items, meta, settings };
  }

  function saveLocalStore(items, settings) {
    const now = new Date().toISOString();
    try {
      localStorage.setItem(STORAGE_ITEMS_KEY, JSON.stringify(items));
      localStorage.setItem(STORAGE_META_KEY, JSON.stringify({ updatedAt: now }));
      if (settings) {
        localStorage.setItem(STORAGE_SETTINGS_KEY, JSON.stringify({
          openMode: settings.openMode === 'newtab' ? 'newtab' : 'modal'
        }));
      }
    } catch (_) {}
    return now;
  }

  async function loadUnifiedData() {
    const local = readLocalStore();
    const published = await fetchPublishedData();

    if (published && Array.isArray(published.items)) {
      const pubTime = published.updatedAt ? Date.parse(published.updatedAt) : 0;
      const locTime = local.meta?.updatedAt ? Date.parse(local.meta.updatedAt) : 0;

      // Prefer published data.json when local has never been saved OR published is newer
      if (local.items === null || (pubTime && pubTime > locTime)) {
        const items = sanitizeItems(published.items);
        const settings = {
          openMode: published.openMode === 'newtab' ? 'newtab' : (local.settings.openMode || 'modal')
        };
        return { items, settings, source: 'published' };
      }
    }

    return {
      items: local.items || [],
      settings: local.settings,
      source: 'local'
    };
  }

  /* ==================== THEME & DIALOG HELPERS ==================== */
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
  }

  function listenThemeStorage(onChange) {
    window.addEventListener('storage', (event) => {
      if (event.key === STORAGE_THEME_KEY) {
        const meta = document.querySelector('meta[name="color-scheme"]');
        meta.content = event.newValue === 'light' || event.newValue === 'dark' ? event.newValue : 'light dark';
        onChange?.();
      }
    });
  }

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

  return {
    APP_NAME,
    STORAGE_ITEMS_KEY,
    STORAGE_META_KEY,
    STORAGE_SETTINGS_KEY,
    STORAGE_THEME_KEY,
    STORAGE_GH_TOKEN_KEY,
    GITHUB_OWNER,
    GITHUB_REPO,
    ICONS,
    COLORS,
    FileStore,
    uid,
    normalizeArabic,
    getIconSvg,
    formatBytes,
    extractDriveId,
    isSafeUrl,
    resolvePdfLinks,
    getSourceLabel,
    encodeSharePayload,
    decodeSharePayload,
    sanitizeItems,
    fetchPublishedData,
    readLocalStore,
    saveLocalStore,
    loadUnifiedData,
    getStoredTheme,
    applyTheme,
    listenThemeStorage,
    setupDialogLightDismissFallback
  };
})();
