window.Hub = (() => {
  'use strict';

  const APP_NAME = 'الجودة';
  const CACHE_KEY = 'hubLibraryCache_v2';
  const CFG = window.HUB_CONFIG || {};

  /* ==================== ICONS (one neutral style) ==================== */
  const ICON_DEFS = [
    ['file-text', 'مستند', '<path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/><polyline points="14 2 14 8 20 8"/><line x1="16" y1="13" x2="8" y2="13"/><line x1="16" y1="17" x2="8" y2="17"/><line x1="10" y1="9" x2="8" y2="9"/>'],
    ['book', 'كتاب', '<path d="M4 19.5A2.5 2.5 0 0 1 6.5 17H20"/><path d="M6.5 2H20v20H6.5A2.5 2.5 0 0 1 4 19.5v-15A2.5 2.5 0 0 1 6.5 2z"/>'],
    ['scale', 'معايير / قانون', '<line x1="12" y1="3" x2="12" y2="21"/><path d="M5 7h14"/><path d="M3 14l2-7 2 7a3 3 0 0 1-4 0z"/><path d="M17 14l2-7 2 7a3 3 0 0 1-4 0z"/><line x1="8" y1="21" x2="16" y2="21"/>'],
    ['wallet', 'مالي / فواتير', '<rect x="2" y="5" width="20" height="14" rx="2"/><line x1="2" y1="10" x2="22" y2="10"/><circle cx="17" cy="14.5" r="1"/>'],
    ['heart-pulse', 'طبي / صحي', '<path d="M19 14c1.49-1.46 3-3.21 3-5.5A5.5 5.5 0 0 0 16.5 3c-1.76 0-3 .5-4.5 2-1.5-1.5-2.74-2-4.5-2A5.5 5.5 0 0 0 2 8.5c0 2.3 1.5 4.05 3 5.5l7 7Z"/><polyline points="7 12 10 12 11.5 9.5 13 14.5 14.5 12 17 12"/>'],
    ['graduation', 'تدريب / تعليم', '<path d="M22 10v6M2 10l10-5 10 5-10 5z"/><path d="M6 12v5c3 3 9 3 12 0v-5"/>'],
    ['calendar', 'جدول', '<rect x="3" y="4" width="18" height="18" rx="2"/><line x1="16" y1="2" x2="16" y2="6"/><line x1="8" y1="2" x2="8" y2="6"/><line x1="3" y1="10" x2="21" y2="10"/>'],
    ['compass', 'دليل', '<circle cx="12" cy="12" r="10"/><polygon points="16.24 7.76 14.12 14.12 7.76 16.24 9.88 9.88 16.24 7.76"/>'],
    ['checklist', 'قائمة فحص', '<path d="M9 11l3 3L22 4"/><path d="M21 12v7a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h11"/>'],
    ['award', 'شهادة / جودة', '<circle cx="12" cy="8" r="6"/><path d="M15.477 12.89 17 22l-5-3-5 3 1.523-9.11"/>'],
    ['chart', 'تقرير / مؤشرات', '<line x1="18" y1="20" x2="18" y2="10"/><line x1="12" y1="20" x2="12" y2="4"/><line x1="6" y1="20" x2="6" y2="14"/><line x1="3" y1="20" x2="21" y2="20"/>'],
    ['presentation', 'عرض', '<rect x="2" y="3" width="20" height="14" rx="2"/><line x1="8" y1="21" x2="16" y2="21"/><line x1="12" y1="17" x2="12" y2="21"/>'],
    ['folder', 'مجلد', '<path d="M22 19a2 2 0 0 1-2 2H4a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h5l2 3h9a2 2 0 0 1 2 2z"/>'],
    ['clipboard', 'نموذج / استمارة', '<rect x="8" y="2" width="8" height="4" rx="1"/><path d="M16 4h2a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2V6a2 2 0 0 1 2-2h2"/><line x1="9" y1="12" x2="15" y2="12"/><line x1="9" y1="16" x2="13" y2="16"/>'],
    ['briefcase', 'إدارة / عمل', '<rect x="2" y="7" width="20" height="14" rx="2"/><path d="M16 7V5a2 2 0 0 0-2-2h-4a2 2 0 0 0-2 2v2"/>']
  ];
  const ICONS = ICON_DEFS.map(([id, label, body]) => ({
    id,
    label,
    svg: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${body}</svg>`
  }));

  function iconSvg(id) {
    return (ICONS.find((i) => i.id === id) || ICONS[0]).svg;
  }

  /* ==================== HELPERS ==================== */
  function uid() {
    if (window.crypto && crypto.randomUUID) return crypto.randomUUID();
    return 'id-' + Date.now().toString(36) + '-' + Math.random().toString(36).slice(2, 8);
  }

  function normalizeArabic(str) {
    return String(str || '')
      .toLowerCase()
      .trim()
      .replace(/[ً-ٰٟ]/g, '')
      .replace(/[أإآ]/g, 'ا')
      .replace(/ة/g, 'ه')
      .replace(/ى/g, 'ي');
  }

  function formatBytes(bytes) {
    if (!bytes) return '';
    if (bytes < 1024 * 1024) return Math.max(1, Math.round(bytes / 1024)) + ' KB';
    return (bytes / (1024 * 1024)).toFixed(1) + ' MB';
  }

  function extractDriveId(rawUrl) {
    try {
      const u = new URL(String(rawUrl || '').trim(), location.href);
      if (!/(^|\.)drive\.google\.com$/i.test(u.hostname)) return null;
      const m = u.pathname.match(/\/file\/d\/([\w-]+)/);
      return m ? m[1] : (u.searchParams.get('id') || null);
    } catch (_) {
      return null;
    }
  }

  function isSafeUrl(rawUrl) {
    const t = String(rawUrl || '').trim();
    if (!t) return false;
    if (t.startsWith('./') || t.startsWith('/')) return true;
    try {
      const u = new URL(t);
      return u.protocol === 'https:' || u.protocol === 'http:';
    } catch (_) {
      return false;
    }
  }

  function resolveLinks(rawUrl) {
    const url = String(rawUrl || '').trim();
    const id = extractDriveId(url);
    if (id) {
      return {
        previewUrl: `https://drive.google.com/file/d/${id}/preview`,
        openUrl: `https://drive.google.com/file/d/${id}/view`,
        downloadUrl: `https://drive.google.com/uc?export=download&id=${id}`
      };
    }
    return { previewUrl: url, openUrl: url, downloadUrl: url };
  }

  function sanitizeItems(list) {
    if (!Array.isArray(list)) return [];
    return list
      .filter((i) => i && i.name && isSafeUrl(i.url))
      .map((i) => ({
        id: String(i.id || uid()).slice(0, 60),
        name: String(i.name).slice(0, 70),
        category: String(i.category || '').slice(0, 30),
        url: String(i.url).trim(),
        icon: ICONS.some((x) => x.id === i.icon) ? i.icon : 'file-text',
        fileId: String(i.fileId || '').replace(/[^\w-]/g, '').slice(0, 80),
        fileName: String(i.fileName || '').slice(0, 120),
        size: Number(i.size) || 0
      }));
  }

  function countLabel(n) {
    return n === 0 ? 'لا توجد ملفات' : n === 1 ? 'ملف واحد' : n === 2 ? 'ملفان' : n <= 10 ? `${n} ملفات` : `${n} ملفاً`;
  }

  /* ==================== SERVER (same Apps Script as the exams) ==================== */
  async function request(url, options, timeoutMs) {
    const ctl = new AbortController();
    const timer = setTimeout(() => ctl.abort(), timeoutMs);
    try {
      const res = await fetch(url, Object.assign({ cache: 'no-store', signal: ctl.signal }, options));
      const text = await res.text();
      try {
        return JSON.parse(text);
      } catch (_) {
        throw new Error('bad-response');
      }
    } finally {
      clearTimeout(timer);
    }
  }

  function hasEndpoint() {
    return Boolean(CFG.endpoint);
  }

  // Public read: what the site shows.
  function fetchLibrary() {
    return request(`${CFG.endpoint}?action=lib&do=get`, {}, 15000);
  }

  // Admin call: the secret code travels in the POST body only, like the exams admin page.
  function adminCall(code, payload, timeoutMs) {
    return request(CFG.endpoint, {
      method: 'POST',
      headers: { 'Content-Type': 'text/plain;charset=utf-8' },
      body: JSON.stringify(Object.assign({ action: 'lib', code }, payload))
    }, timeoutMs || 30000);
  }

  function isOldScript(res) {
    return Boolean(res && res.ok === false && /unknown action/i.test(String(res.error || '')));
  }

  async function fetchStaticFallback() {
    try {
      const res = await fetch('./data.json', { cache: 'no-cache' });
      if (!res.ok) return null;
      const data = await res.json();
      return { items: sanitizeItems(data.items), openMode: data.openMode === 'newtab' ? 'newtab' : 'modal' };
    } catch (_) {
      return null;
    }
  }

  /* ==================== LOCAL COPY (only to show something while loading / offline) ==================== */
  function readCache() {
    try {
      const raw = JSON.parse(localStorage.getItem(CACHE_KEY) || 'null');
      if (raw && Array.isArray(raw.items)) {
        return { items: sanitizeItems(raw.items), openMode: raw.openMode === 'newtab' ? 'newtab' : 'modal' };
      }
    } catch (_) {}
    return null;
  }

  function writeCache(items, openMode) {
    try {
      localStorage.setItem(CACHE_KEY, JSON.stringify({ items, openMode, savedAt: Date.now() }));
    } catch (_) {}
  }

  return {
    APP_NAME, ICONS, iconSvg, uid, normalizeArabic, formatBytes, extractDriveId, isSafeUrl, resolveLinks,
    sanitizeItems, countLabel, hasEndpoint, fetchLibrary, adminCall, isOldScript, fetchStaticFallback, readCache, writeCache
  };
})();
