(() => {
  'use strict';

  const H = window.Hub;
  const REMEMBER_KEY = 'hubAdminCode_v1';
  const MAX_UPLOAD = 15 * 1024 * 1024;

  const state = { items: [], openMode: 'modal', editingId: '', pendingFile: null, busy: false };
  let code = '';
  let lastTypedCode = '';

  const $ = (id) => document.getElementById(id);
  const el = {
    counter: $('adminCounter'), lockBtn: $('lockBtn'),
    lockForm: $('lockForm'), codeInput: $('codeInput'), remember: $('rememberInput'), lockError: $('lockError'), lockSubmit: $('lockSubmit'),
    setupCard: $('setupCard'), copyLib: $('copyLibBtn'), copyLine: $('copyLineBtn'), retrySetup: $('retrySetupBtn'),
    panel: $('panel'), saveText: $('saveText'), saveState: $('saveState'), retrySave: $('retrySave'),
    form: $('fileForm'), formHeading: $('formHeading'), nameInput: $('nameInput'), categoryInput: $('categoryInput'), categoryList: $('categoryList'),
    sourceRadios: document.querySelectorAll('input[name="source"]'), uploadField: $('uploadField'), linkField: $('linkField'),
    dropzone: $('dropzone'), fileInput: $('fileInput'), dropText: $('dropText'), dropInfo: $('dropInfo'), urlInput: $('urlInput'),
    iconGrid: $('iconGrid'), formError: $('formError'), saveBtn: $('saveBtn'), cancelEdit: $('cancelEditBtn'),
    openModeRadios: document.querySelectorAll('input[name="openMode"]'),
    rows: $('rows'), rowsEmpty: $('rowsEmpty'), listCount: $('listCount'),
    exportBtn: $('exportBtn'), importInput: $('importInput'),
    confirm: $('confirmDialog'), confirmTitle: $('confirmTitle'), confirmDesc: $('confirmDesc'), confirmYes: $('confirmYes'), confirmNo: $('confirmNo'),
    migrateCard: $('migrateCard'), migrateText: $('migrateText'), migrateBtn: $('migrateBtn'), migrateSkip: $('migrateSkip'),
    toast: $('toast')
  };

  const DEFAULT_DROP = 'اختر ملف PDF أو اسحبه هنا';
  const DEFAULT_INFO = 'حتى 15 ميجابايت — يُحفظ على Google Drive ويظهر لجميع المستخدمين';

  let toastTimer = null;
  function toast(msg) {
    clearTimeout(toastTimer);
    el.toast.textContent = msg;
    el.toast.hidden = false;
    toastTimer = setTimeout(() => { el.toast.hidden = true; }, 2600);
  }

  /* ==================== SCREENS ==================== */
  function showLock(message) {
    code = '';
    el.panel.hidden = true;
    el.setupCard.hidden = true;
    el.lockForm.hidden = false;
    el.lockBtn.hidden = true;
    el.counter.textContent = 'أدخل الكود للبدء';
    el.lockError.textContent = message || '';
  }

  function showSetup() {
    el.panel.hidden = true;
    el.lockForm.hidden = true;
    el.setupCard.hidden = false;
  }

  function showPanel() {
    el.lockForm.hidden = true;
    el.setupCard.hidden = true;
    el.panel.hidden = false;
    el.lockBtn.hidden = false;
    setSave('', '');
    renderAll();
    checkOldFiles();
  }

  /* ==================== SAVE STATE ==================== */
  function setSave(text, kind, canRetry) {
    el.saveText.textContent = text;
    el.saveState.className = 'save-state' + (kind ? ` is-${kind}` : '');
    el.retrySave.hidden = !canRetry;
  }

  const AUTH_MSG = {
    bad: 'الكود غير صحيح.',
    locked: 'محاولات خاطئة كثيرة. جرّب بعد 5 دقائق.',
    notset: 'كود التحكم لم يُضبط بعد داخل Apps Script (ADMIN_CODE).'
  };

  function authFailed(res) {
    try { sessionStorage.removeItem(REMEMBER_KEY); localStorage.removeItem(REMEMBER_KEY); } catch (_) {}
    showLock(AUTH_MSG[res.auth] || 'غير مسموح.');
  }

  /* ==================== SERVER ==================== */
  let saveChain = Promise.resolve();
  let saveTimer = null;

  function persist(immediate) {
    clearTimeout(saveTimer);
    if (!immediate) {
      setSave('جارٍ الحفظ…', '');
      saveTimer = setTimeout(() => { enqueueSave(); }, 700);
      return Promise.resolve(true);
    }
    return enqueueSave();
  }

  function enqueueSave() {
    saveChain = saveChain.then(doSave);
    return saveChain;
  }

  async function doSave() {
    setSave('جارٍ الحفظ…', '');
    try {
      const res = await H.adminCall(code, { do: 'save', items: state.items, openMode: state.openMode }, 60000);
      if (res && res.ok) {
        setSave('تم الحفظ ✓ — القائمة ظاهرة للجميع الآن، والملفات الجديدة تُحفظ على أجهزتهم لتفتح بدون إنترنت خلال 10 دقائق تقريباً.', 'ok');
        return true;
      }
      if (res && res.auth) { authFailed(res); return false; }
      setSave('لم يتم الحفظ. حاول مرة أخرى.', 'error', true);
      return false;
    } catch (_) {
      setSave('لم يتم الحفظ — تعذّر الاتصال بالخادم.', 'error', true);
      return false;
    }
  }

  el.retrySave.addEventListener('click', () => { persist(true); });

  function readBase64(file) {
    return new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.onload = () => resolve(String(reader.result).split(',')[1] || '');
      reader.onerror = () => reject(reader.error);
      reader.readAsDataURL(file);
    });
  }

  const UPLOAD_ERRORS = {
    'too big': 'الملف كبير. الحد الأقصى 15 ميجابايت — أو استخدم رابط Drive.',
    'not a pdf': 'الملف ليس PDF صالحاً.',
    'sharing blocked': 'حساب Google لا يسمح بمشاركة الملفات بالرابط. استخدم رابط Drive بدلاً من الرفع.'
  };

  /* ==================== UNLOCK ==================== */
  async function unlock(typed, silent) {
    el.lockError.textContent = '';
    el.lockSubmit.disabled = true;
    el.lockSubmit.textContent = 'جارٍ التحقق…';
    try {
      const res = await H.adminCall(typed, { do: 'check' }, 40000);
      if (res && res.ok && Array.isArray(res.items)) {
        code = typed;
        state.items = H.sanitizeItems(res.items);
        state.openMode = res.openMode === 'newtab' ? 'newtab' : 'modal';
        try {
          sessionStorage.setItem(REMEMBER_KEY, typed);
          if (el.remember.checked) localStorage.setItem(REMEMBER_KEY, typed);
        } catch (_) {}
        showPanel();
        return true;
      }
      if (H.isOldScript(res)) { showSetup(); return false; }
      if (res && res.auth) {
        if (silent) { showLock(''); try { sessionStorage.removeItem(REMEMBER_KEY); localStorage.removeItem(REMEMBER_KEY); } catch (_) {} }
        else authFailed(res);
        return false;
      }
      if (!silent) el.lockError.textContent = 'ردّ غير متوقع من الخادم. تأكد من نشر آخر نسخة من السكربت.';
    } catch (_) {
      if (!silent) el.lockError.textContent = 'تعذّر الاتصال بالخادم. تأكد من الإنترنت وحاول مرة أخرى.';
    } finally {
      el.lockSubmit.disabled = false;
      el.lockSubmit.textContent = 'دخول';
    }
    return false;
  }

  el.lockForm.addEventListener('submit', (e) => {
    e.preventDefault();
    const typed = el.codeInput.value;
    if (!typed) { el.lockError.textContent = 'اكتب الكود أولاً.'; return; }
    lastTypedCode = typed;
    unlock(typed, false);
  });

  el.lockBtn.addEventListener('click', () => {
    try { sessionStorage.removeItem(REMEMBER_KEY); localStorage.removeItem(REMEMBER_KEY); } catch (_) {}
    el.codeInput.value = '';
    showLock('');
  });

  el.retrySetup.addEventListener('click', async () => {
    const ok = await unlock(lastTypedCode || code, false);
    if (!ok && !el.setupCard.hidden) toast('لسه السكربت القديم شغال. تأكد من Deploy ← New version.');
  });

  async function copyText(text, okMsg) {
    try {
      await navigator.clipboard.writeText(text);
      toast(okMsg);
    } catch (_) {
      window.prompt('انسخ النص:', text);
    }
  }

  el.copyLine.addEventListener('click', () => copyText('d.action === "lib" ? lib_(d) :', 'تم نسخ السطر'));
  el.copyLib.addEventListener('click', async () => {
    try {
      const res = await fetch('./apps-script/Library.gs', { cache: 'no-cache' });
      if (!res.ok) throw new Error('missing');
      await copyText(await res.text(), 'تم نسخ كود Library.gs — الصقه في ملف Library الجديد');
    } catch (_) {
      toast('تعذّر نسخ الكود. افتح apps-script/Library.gs من GitHub وانسخه.');
    }
  });

  /* ==================== RENDER ==================== */
  function renderIconGrid(selected) {
    el.iconGrid.textContent = '';
    H.ICONS.forEach((icon) => {
      const label = document.createElement('label');
      const input = document.createElement('input');
      input.type = 'radio';
      input.name = 'icon';
      input.value = icon.id;
      input.className = 'visually-hidden';
      input.checked = icon.id === (selected || 'file-text');
      const span = document.createElement('span');
      span.innerHTML = icon.svg;
      span.append(icon.label);
      label.append(input, span);
      el.iconGrid.appendChild(label);
    });
  }

  function selectedValue(name, fallback) {
    const r = document.querySelector(`input[name="${name}"]:checked`);
    return r ? r.value : fallback;
  }

  function setRadio(name, value) {
    const r = document.querySelector(`input[name="${name}"][value="${value}"]`);
    if (r) r.checked = true;
  }

  function renderCategories() {
    const cats = [...new Set(state.items.map((i) => i.category.trim()).filter(Boolean))];
    el.categoryList.textContent = '';
    cats.forEach((c) => {
      const o = document.createElement('option');
      o.value = c;
      el.categoryList.appendChild(o);
    });
  }

  function iconButton(label, path, onClick, extraClass) {
    const b = document.createElement('button');
    b.type = 'button';
    b.className = 'icon-btn' + (extraClass ? ` ${extraClass}` : '');
    b.title = label;
    b.setAttribute('aria-label', label);
    b.innerHTML = `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${path}</svg>`;
    b.addEventListener('click', onClick);
    return b;
  }

  function renderRows() {
    const total = state.items.length;
    el.listCount.textContent = String(total);
    el.counter.textContent = H.countLabel(total);
    el.rows.textContent = '';
    el.rowsEmpty.hidden = total > 0;
    el.rows.hidden = total === 0;

    state.items.forEach((item, index) => {
      const li = document.createElement('li');
      li.className = 'row';

      const icon = document.createElement('span');
      icon.className = 'file-icon';
      icon.innerHTML = H.iconSvg(item.icon);

      const info = document.createElement('div');
      info.className = 'row-info';
      const strong = document.createElement('strong');
      strong.textContent = item.name;
      const small = document.createElement('small');
      small.textContent = [item.category || 'بدون تصنيف', item.fileId ? 'ملف مرفوع' : 'رابط', H.formatBytes(item.size)].filter(Boolean).join(' · ');
      info.append(strong, small);

      const actions = document.createElement('div');
      actions.className = 'row-actions';
      const up = iconButton('تحريك لأعلى', '<polyline points="18 15 12 9 6 15"/>', () => move(index, -1));
      const down = iconButton('تحريك لأسفل', '<polyline points="6 9 12 15 18 9"/>', () => move(index, 1));
      up.disabled = index === 0;
      down.disabled = index === total - 1;
      const edit = iconButton('تعديل', '<path d="M12 20h9"/><path d="M16.5 3.5a2.121 2.121 0 0 1 3 3L7 19l-4 1 1-4L16.5 3.5z"/>', () => startEdit(item));
      const del = iconButton('حذف', '<polyline points="3 6 5 6 21 6"/><path d="M19 6l-1 14a2 2 0 0 1-2 2H8a2 2 0 0 1-2-2L5 6"/><path d="M10 11v6M14 11v6"/>', () => askDelete(item), 'danger');
      actions.append(up, down, edit, del);

      li.append(icon, info, actions);
      el.rows.appendChild(li);
    });
  }

  function renderAll() {
    renderRows();
    renderCategories();
    el.openModeRadios.forEach((r) => { r.checked = r.value === state.openMode; });
  }

  /* ==================== FORM ==================== */
  function toggleSource() {
    const upload = selectedValue('source', 'upload') === 'upload';
    el.uploadField.hidden = !upload;
    el.linkField.hidden = upload;
    el.formError.textContent = '';
  }
  el.sourceRadios.forEach((r) => r.addEventListener('change', toggleSource));

  function resetForm() {
    el.form.reset();
    state.editingId = '';
    state.pendingFile = null;
    el.formHeading.textContent = 'إضافة ملف';
    el.saveBtn.textContent = 'إضافة الملف';
    el.cancelEdit.hidden = true;
    el.dropText.textContent = DEFAULT_DROP;
    el.dropInfo.textContent = DEFAULT_INFO;
    el.formError.textContent = '';
    setRadio('source', 'upload');
    renderIconGrid('file-text');
    toggleSource();
  }

  function startEdit(item) {
    resetForm();
    state.editingId = item.id;
    el.formHeading.textContent = 'تعديل الملف';
    el.saveBtn.textContent = 'حفظ التعديلات';
    el.cancelEdit.hidden = false;
    el.nameInput.value = item.name;
    el.categoryInput.value = item.category;
    renderIconGrid(item.icon);
    if (item.fileId) {
      setRadio('source', 'upload');
      el.dropText.textContent = item.fileName || 'ملف PDF محفوظ';
      el.dropInfo.textContent = 'اختر ملفاً آخر لاستبداله، أو اتركه كما هو';
    } else {
      setRadio('source', 'link');
      el.urlInput.value = item.url;
    }
    toggleSource();
    el.nameInput.focus();
    el.form.scrollIntoView({ behavior: 'smooth', block: 'start' });
  }
  el.cancelEdit.addEventListener('click', resetForm);

  function pickFile(file) {
    if (!file) return;
    if (!(file.type === 'application/pdf' || /\.pdf$/i.test(file.name))) {
      el.formError.textContent = 'اختر ملفاً بصيغة PDF فقط.';
      return;
    }
    if (file.size > MAX_UPLOAD) {
      el.formError.textContent = 'الملف أكبر من 15 ميجابايت. استخدم رابط Drive بدلاً من الرفع.';
      return;
    }
    state.pendingFile = file;
    el.formError.textContent = '';
    el.dropText.textContent = file.name;
    el.dropInfo.textContent = H.formatBytes(file.size);
    if (!el.nameInput.value.trim()) el.nameInput.value = file.name.replace(/\.pdf$/i, '').slice(0, 70);
  }

  el.fileInput.addEventListener('change', () => pickFile(el.fileInput.files && el.fileInput.files[0]));
  ['dragenter', 'dragover'].forEach((evt) => el.dropzone.addEventListener(evt, (e) => { e.preventDefault(); el.dropzone.classList.add('dragover'); }));
  ['dragleave', 'drop'].forEach((evt) => el.dropzone.addEventListener(evt, (e) => { e.preventDefault(); el.dropzone.classList.remove('dragover'); }));
  el.dropzone.addEventListener('drop', (e) => pickFile(e.dataTransfer && e.dataTransfer.files && e.dataTransfer.files[0]));

  function setBusy(on, label) {
    state.busy = on;
    el.saveBtn.disabled = on;
    if (on) el.saveBtn.textContent = label;
    else el.saveBtn.textContent = state.editingId ? 'حفظ التعديلات' : 'إضافة الملف';
  }

  el.form.addEventListener('submit', async (e) => {
    e.preventDefault();
    if (state.busy) return;
    el.formError.textContent = '';

    const name = el.nameInput.value.trim();
    const category = el.categoryInput.value.trim();
    const source = selectedValue('source', 'upload');
    const icon = selectedValue('icon', 'file-text');
    const existing = state.editingId ? state.items.find((i) => i.id === state.editingId) : null;

    if (!name) { el.formError.textContent = 'اكتب اسم الملف.'; el.nameInput.focus(); return; }

    let url = '';
    let fileId = '';
    let fileName = '';
    let size = 0;

    if (source === 'link') {
      url = el.urlInput.value.trim();
      if (!/^https?:\/\//i.test(url) || !H.isSafeUrl(url)) {
        el.formError.textContent = 'اكتب رابطاً صحيحاً يبدأ بـ https://';
        el.urlInput.focus();
        return;
      }
    } else if (!state.pendingFile) {
      if (existing && existing.fileId) {
        ({ url, fileId, fileName, size } = existing);
      } else {
        el.formError.textContent = 'اختر ملف PDF أولاً.';
        return;
      }
    }

    try {
      if (source === 'upload' && state.pendingFile) {
        setBusy(true, 'جارٍ رفع الملف…');
        const data = await readBase64(state.pendingFile);
        const up = await H.adminCall(code, { do: 'upload', name: state.pendingFile.name, data }, 180000);
        if (up && up.auth) { setBusy(false); authFailed(up); return; }
        if (!up || !up.ok) {
          el.formError.textContent = UPLOAD_ERRORS[up && up.error] || 'تعذّر رفع الملف. جرّب ملفاً أصغر أو استخدم رابط Drive.';
          setBusy(false);
          return;
        }
        ({ url, fileId, fileName, size } = up);
      }
    } catch (_) {
      el.formError.textContent = 'انقطع الاتصال أثناء الرفع. حاول مرة أخرى.';
      setBusy(false);
      return;
    }

    const item = { id: existing ? existing.id : H.uid(), name, category, url, icon, fileId, fileName, size };
    if (existing) state.items[state.items.findIndex((i) => i.id === existing.id)] = item;
    else state.items.push(item);

    setBusy(true, 'جارٍ الحفظ…');
    renderAll();
    const saved = await persist(true);
    setBusy(false);
    if (saved) toast(existing ? 'تم حفظ التعديلات' : 'تمت إضافة الملف');
    resetForm();
  });

  /* ==================== LIST ACTIONS ==================== */
  function move(index, delta) {
    const target = index + delta;
    if (target < 0 || target >= state.items.length) return;
    const [moved] = state.items.splice(index, 1);
    state.items.splice(target, 0, moved);
    renderRows();
    persist(false);
  }

  let confirmAction = null;
  function askConfirm(title, desc, yesLabel, action) {
    el.confirmTitle.textContent = title;
    el.confirmDesc.textContent = desc;
    el.confirmYes.textContent = yesLabel;
    confirmAction = action;
    el.confirm.showModal();
  }
  el.confirmNo.addEventListener('click', () => { confirmAction = null; el.confirm.close(); });
  el.confirmYes.addEventListener('click', () => {
    const action = confirmAction;
    confirmAction = null;
    el.confirm.close();
    if (action) action();
  });

  function askDelete(item) {
    askConfirm('حذف الملف', `هل تريد حذف «${item.name}» نهائياً؟${item.fileId ? ' سيُنقل الملف المرفوع إلى سلة Google Drive.' : ''}`, 'نعم، حذف', async () => {
      state.items = state.items.filter((i) => i.id !== item.id);
      if (state.editingId === item.id) resetForm();
      renderAll();
      if (await persist(true)) toast('تم الحذف');
    });
  }

  /* ==================== SETTINGS & BACKUP ==================== */
  el.openModeRadios.forEach((r) => r.addEventListener('change', () => {
    if (!r.checked) return;
    state.openMode = r.value;
    persist(false);
  }));

  el.exportBtn.addEventListener('click', () => {
    const payload = { title: H.APP_NAME, updatedAt: new Date().toISOString(), openMode: state.openMode, items: state.items };
    const blob = new Blob([JSON.stringify(payload, null, 2) + '\n'], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'aljawda-library.json';
    a.click();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
  });

  el.importInput.addEventListener('change', async () => {
    const file = el.importInput.files && el.importInput.files[0];
    el.importInput.value = '';
    if (!file) return;
    try {
      const parsed = JSON.parse(await file.text());
      const items = H.sanitizeItems(Array.isArray(parsed) ? parsed : parsed.items);
      if (!items.length) { toast('الملف لا يحتوي على ملفات صالحة.'); return; }
      askConfirm('استيراد قائمة', `سيتم استبدال القائمة الحالية بـ ${items.length} ملف. هل تريد المتابعة؟`, 'نعم، استبدال', async () => {
        state.items = items;
        renderAll();
        if (await persist(true)) toast('تم الاستيراد');
      });
    } catch (_) {
      toast('ملف JSON غير صالح.');
    }
  });


  /* ==================== OLD FILES FROM THIS BROWSER (before the shared library existed) ==================== */
  const OLD_ITEMS_KEY = 'qualityPdfItems_v1';
  const MIGRATED_KEY = 'hubMigrated_v1';

  function oldLocalItems() {
    try {
      if (localStorage.getItem(MIGRATED_KEY)) return [];
      const list = JSON.parse(localStorage.getItem(OLD_ITEMS_KEY) || '[]');
      return Array.isArray(list) ? list.filter((i) => i && i.name && (i.sourceType === 'upload' || H.isSafeUrl(i.url))) : [];
    } catch (_) {
      return [];
    }
  }

  function readOldBlob(id) {
    return new Promise((resolve) => {
      try {
        const req = indexedDB.open('pdfHubFilesDB', 1);
        req.onerror = () => resolve(null);
        req.onupgradeneeded = () => { req.transaction.abort(); resolve(null); };
        req.onsuccess = () => {
          try {
            const get = req.result.transaction('files', 'readonly').objectStore('files').get(id);
            get.onsuccess = () => resolve(get.result || null);
            get.onerror = () => resolve(null);
          } catch (_) { resolve(null); }
        };
      } catch (_) { resolve(null); }
    });
  }

  function checkOldFiles() {
    const old = oldLocalItems();
    el.migrateCard.hidden = old.length === 0;
    if (old.length) el.migrateText.textContent = `وُجد ${old.length} ملف أضفته سابقاً من هذا المتصفح ولم يظهر لباقي الأجهزة. يمكنك نقلها الآن لتظهر للجميع.`;
  }

  el.migrateSkip.addEventListener('click', () => {
    try { localStorage.setItem(MIGRATED_KEY, '1'); } catch (_) {}
    el.migrateCard.hidden = true;
  });

  el.migrateBtn.addEventListener('click', async () => {
    const old = oldLocalItems();
    el.migrateBtn.disabled = true;
    let moved = 0;
    const missing = [];
    for (let n = 0; n < old.length; n++) {
      const o = old[n];
      el.migrateBtn.textContent = `جارٍ النقل… (${n + 1}/${old.length})`;
      try {
        let item = null;
        if (o.sourceType === 'upload') {
          const blob = await readOldBlob(o.id);
          if (!blob) { missing.push(o.name); continue; }
          const up = await H.adminCall(code, { do: 'upload', name: o.fileName || `${o.name}.pdf`, data: await readBase64(blob) }, 180000);
          if (up && up.auth) { authFailed(up); return; }
          if (!up || !up.ok) { missing.push(o.name); continue; }
          item = { id: H.uid(), name: o.name, category: o.category || '', url: up.url, icon: o.icon, fileId: up.fileId, fileName: up.fileName, size: up.size };
        } else {
          item = { id: H.uid(), name: o.name, category: o.category || '', url: o.url, icon: o.icon, fileId: '', fileName: '', size: 0 };
        }
        const clean = H.sanitizeItems([item])[0];
        if (clean) { state.items.push(clean); moved++; }
      } catch (_) { missing.push(o.name); }
    }
    renderAll();
    const saved = moved ? await persist(true) : true;
    el.migrateBtn.disabled = false;
    el.migrateBtn.textContent = 'نقلها إلى المكتبة الآن';
    if (saved && !missing.length) {
      try { localStorage.setItem(MIGRATED_KEY, '1'); } catch (_) {}
      el.migrateCard.hidden = true;
      toast(`تم نقل ${moved} ملف`);
    } else if (missing.length) {
      el.migrateText.textContent = `تم نقل ${moved} ملف. لم يمكن نقل: ${missing.join('، ')} — أعد رفعها يدوياً.`;
    }
  });

  /* ==================== INIT ==================== */
  async function init() {
    renderIconGrid('file-text');
    toggleSource();
    if (!('closedBy' in HTMLDialogElement.prototype)) {
      el.confirm.addEventListener('click', (e) => { if (e.target === el.confirm) el.confirm.close(); });
    }
    let stored = '';
    try { stored = sessionStorage.getItem(REMEMBER_KEY) || localStorage.getItem(REMEMBER_KEY) || ''; } catch (_) {}
    if (stored) {
      lastTypedCode = stored;
      el.remember.checked = Boolean((() => { try { return localStorage.getItem(REMEMBER_KEY); } catch (_) { return ''; } })());
      await unlock(stored, true);
    }
  }

  init();
})();
