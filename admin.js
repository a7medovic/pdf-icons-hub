(() => {
  'use strict';

  const Q = window.QualityApp;

  const state = {
    items: [],
    settings: { openMode: 'modal' },
    pendingUploadFile: null
  };

  const el = {
    adminCounter: document.getElementById('adminCounter'),
    adminListCount: document.getElementById('adminListCount'),
    formModeBadge: document.getElementById('formModeBadge'),
    formModeHeading: document.getElementById('formModeHeading'),

    // Form
    iconForm: document.getElementById('iconForm'),
    editingId: document.getElementById('editingId'),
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

    // List
    adminItemsList: document.getElementById('adminItemsList'),
    adminListEmpty: document.getElementById('adminListEmpty'),

    // Publish & Backup
    ghTokenInput: document.getElementById('ghTokenInput'),
    publishGithubBtn: document.getElementById('publishGithubBtn'),
    publishStatus: document.getElementById('publishStatus'),
    copyShareLinkBtn: document.getElementById('copyShareLinkBtn'),
    downloadDataJsonBtn: document.getElementById('downloadDataJsonBtn'),
    importJsonInput: document.getElementById('importJsonInput'),
    clearAllBtn: document.getElementById('clearAllBtn'),

    // Settings
    openModeRadios: document.querySelectorAll('input[name="openMode"]'),
    themeRadios: document.querySelectorAll('input[name="themeMode"]'),

    // Confirm
    confirmDialog: document.getElementById('confirmDialog'),
    confirmTitle: document.getElementById('confirmTitle'),
    confirmDesc: document.getElementById('confirmDesc'),

    toast: document.getElementById('toast')
  };

  let toastTimer = null;
  function showToast(msg) {
    clearTimeout(toastTimer);
    el.toast.textContent = msg;
    el.toast.hidden = false;
    toastTimer = setTimeout(() => { el.toast.hidden = true; }, 3000);
  }

  /* ==================== PERSISTENCE ==================== */
  function persistAll() {
    Q.saveLocalStore(state.items, state.settings);
  }

  /* ==================== PICKERS & LIVE PREVIEW ==================== */
  function buildPickers() {
    el.iconPickerGrid.innerHTML = Q.ICONS.map((icon, idx) => `
      <label class="icon-choice">
        <input type="radio" name="iconShape" value="${icon.id}" ${idx === 0 ? 'checked' : ''}>
        <span class="icon-choice-card">
          ${icon.svg}
          <span>${icon.label}</span>
        </span>
      </label>
    `).join('');

    el.colorPickerRow.innerHTML = Q.COLORS.map((color, idx) => `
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
    el.previewTileIcon.innerHTML = Q.getIconSvg(iconId);
    el.previewTileName.textContent = name;

    if (sourceType === 'upload') {
      el.previewTileBadge.textContent = 'ملف مرفوع';
    } else if (Q.extractDriveId(el.fileUrlInput.value.trim())) {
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

  /* ==================== RENDER LIST ==================== */
  function makeMiniBtn(label, svgMarkup, isDanger = false) {
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.className = 'mini-btn' + (isDanger ? ' danger' : '');
    btn.title = label;
    btn.setAttribute('aria-label', label);
    btn.innerHTML = svgMarkup;
    return btn;
  }

  function renderList() {
    const total = state.items.length;
    el.adminCounter.textContent = total === 1 ? 'ملف واحد' : total === 2 ? 'ملفان' : `${total} ملفات`;
    el.adminListCount.textContent = String(total);

    el.adminItemsList.innerHTML = '';
    if (total === 0) {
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
      iconDiv.innerHTML = Q.getIconSvg(item.icon);

      const infoDiv = document.createElement('div');
      infoDiv.className = 'admin-item-info';

      const nameDiv = document.createElement('div');
      nameDiv.className = 'admin-item-name';
      nameDiv.textContent = item.name;

      const subDiv = document.createElement('div');
      subDiv.className = 'admin-item-sub';
      const parts = [Q.getSourceLabel(item)];
      if (item.category) parts.push(item.category);
      if (item.fileSize) parts.push(Q.formatBytes(item.fileSize));
      subDiv.textContent = parts.join(' • ');

      infoDiv.append(nameDiv, subDiv);

      const actionsDiv = document.createElement('div');
      actionsDiv.className = 'admin-item-actions';

      if (index > 0) {
        const upBtn = makeMiniBtn('تحريك لأعلى', `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2"><polyline points="18 15 12 9 6 15"/></svg>`);
        upBtn.addEventListener('click', () => moveItem(index, -1));
        actionsDiv.appendChild(upBtn);
      }

      if (index < total - 1) {
        const downBtn = makeMiniBtn('تحريك لأسفل', `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2"><polyline points="6 9 12 15 18 9"/></svg>`);
        downBtn.addEventListener('click', () => moveItem(index, 1));
        actionsDiv.appendChild(downBtn);
      }

      const editBtn = makeMiniBtn('تعديل', `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M12 20h9"/><path d="M16.5 3.5a2.121 2.121 0 0 1 3 3L7 19l-4 1 1-4L16.5 3.5z"/></svg>`);
      editBtn.addEventListener('click', () => startEditingItem(item));
      actionsDiv.appendChild(editBtn);

      const delBtn = makeMiniBtn('حذف', `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><polyline points="3 6 5 6 21 6"/><path d="M19 6l-1 14a2 2 0 0 1-2 2H8a2 2 0 0 1-2-2L5 6"/><path d="M10 11v6M14 11v6"/></svg>`, true);
      delBtn.addEventListener('click', () => confirmDeleteItem(item));
      actionsDiv.appendChild(delBtn);

      row.append(iconDiv, infoDiv, actionsDiv);
      frag.appendChild(row);
    });

    el.adminItemsList.appendChild(frag);
  }

  /* ==================== FORM CRUD ==================== */
  function resetForm() {
    el.iconForm.reset();
    el.editingId.value = '';
    state.pendingUploadFile = null;
    el.formModeBadge.textContent = 'جديد';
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
    el.formModeBadge.textContent = 'تعديل';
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
      el.uploadFileInfo.textContent = item.fileSize ? `${Q.formatBytes(item.fileSize)} — اضغط لتغييره (اختياري)` : 'اضغط لاستبداله بملف آخر';
    } else {
      el.fileUrlInput.value = item.url || '';
      el.driveDetectedNote.hidden = !Q.extractDriveId(item.url);
    }

    toggleSourceFields();
    updateLivePreview();
    el.fileNameInput.focus();
    el.fileNameInput.scrollIntoView({ behavior: 'smooth', block: 'center' });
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
    el.uploadFileInfo.textContent = Q.formatBytes(file.size);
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
    handleSelectedPdfFile(e.dataTransfer?.files?.[0]);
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

    if (!el.fileNameInput.checkValidity() || !name) {
      el.fileNameInput.reportValidity?.();
      el.fileNameInput.focus();
      return;
    }

    if (sourceType === 'link') {
      const urlVal = el.fileUrlInput.value.trim();
      if (!el.fileUrlInput.checkValidity() || !Q.isSafeUrl(urlVal)) {
        el.fileUrlInput.reportValidity?.();
        el.fileUrlInput.focus();
        return;
      }
    } else {
      const hasExistingUpload = existingItem && existingItem.sourceType === 'upload';
      if (!state.pendingUploadFile && !hasExistingUpload) {
        el.uploadError.classList.add('visible');
        return;
      }
    }

    const itemId = existingItem ? existingItem.id : Q.uid();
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
        await Q.FileStore.save(itemId, state.pendingUploadFile);
      } else if (existingItem && existingItem.sourceType === 'upload' && sourceType === 'link') {
        await Q.FileStore.remove(itemId);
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

    persistAll();
    renderList();
    resetForm();
  });

  function moveItem(index, delta) {
    const target = index + delta;
    if (target < 0 || target >= state.items.length) return;
    const [moved] = state.items.splice(index, 1);
    state.items.splice(target, 0, moved);
    persistAll();
    renderList();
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
    if (choice === 'confirm' && action) await action();
  });

  function confirmDeleteItem(item) {
    openConfirm(
      'حذف الأيقونة',
      `هل تريد حذف "${item.name}" من تطبيق الجودة؟`,
      async () => {
        state.items = state.items.filter((i) => i.id !== item.id);
        if (item.sourceType === 'upload') {
          try { await Q.FileStore.remove(item.id); } catch (_) {}
        }
        persistAll();
        renderList();
        showToast('تم حذف الأيقونة');
      }
    );
  }

  /* ==================== PUBLISH TO GITHUB (data.json) ==================== */
  function buildPublishPayload() {
    const publicItems = state.items
      .filter((i) => i.sourceType === 'link' && Q.isSafeUrl(i.url))
      .map(({ id, name, category, sourceType, url, icon, color }) => ({
        id, name, category, sourceType, url, icon, color
      }));

    return {
      title: Q.APP_NAME,
      updatedAt: new Date().toISOString(),
      openMode: state.settings.openMode,
      items: publicItems
    };
  }

  function showPublishStatus(text, isError = false) {
    el.publishStatus.textContent = text;
    el.publishStatus.className = 'publish-status' + (isError ? ' is-error' : ' is-success');
    el.publishStatus.hidden = false;
  }

  el.ghTokenInput.addEventListener('input', () => {
    const val = el.ghTokenInput.value.trim();
    try {
      if (val) localStorage.setItem(Q.STORAGE_GH_TOKEN_KEY, val);
      else localStorage.removeItem(Q.STORAGE_GH_TOKEN_KEY);
    } catch (_) {}
  });

  el.publishGithubBtn.addEventListener('click', async () => {
    const token = el.ghTokenInput.value.trim();
    if (!token) {
      showPublishStatus('يرجى إدخال GitHub Token أولاً، أو استخدم «نسخ رابط مشاركة سريع» بالأسفل.', true);
      el.ghTokenInput.focus();
      return;
    }

    const payload = buildPublishPayload();
    const apiUrl = `https://api.github.com/repos/${Q.GITHUB_OWNER}/${Q.GITHUB_REPO}/contents/data.json`;

    el.publishGithubBtn.disabled = true;
    el.publishGithubBtn.textContent = 'جارٍ النشر...';
    el.publishStatus.hidden = true;

    try {
      // 1. Get current SHA of data.json
      let sha = undefined;
      const getRes = await fetch(apiUrl, {
        headers: {
          Authorization: `Bearer ${token}`,
          Accept: 'application/vnd.github+json'
        }
      });
      if (getRes.ok) {
        const meta = await getRes.json();
        sha = meta.sha;
      } else if (getRes.status === 401 || getRes.status === 403) {
        throw new Error('الـ Token غير صحيح أو لا يملك صلاحية التعديل على المستودع.');
      }

      // 2. Encode UTF-8 JSON to Base64
      const jsonStr = JSON.stringify(payload, null, 2) + '\n';
      const bytes = new TextEncoder().encode(jsonStr);
      let binary = '';
      bytes.forEach((b) => { binary += String.fromCharCode(b); });
      const contentB64 = btoa(binary);

      // 3. Commit updated data.json
      const putRes = await fetch(apiUrl, {
        method: 'PUT',
        headers: {
          Authorization: `Bearer ${token}`,
          Accept: 'application/vnd.github+json',
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({
          message: `Update Quality app icons (${payload.items.length} items)`,
          content: contentB64,
          sha
        })
      });

      if (!putRes.ok) {
        const errData = await putRes.json().catch(() => ({}));
        throw new Error(errData.message || 'فشل تحديث الملف على GitHub.');
      }

      persistAll();
      showPublishStatus(`✓ تم النشر بنجاح (${payload.items.length} ملفات)! ستظهر التعديلات للجميع خلال 20-30 ثانية.`);
      showToast('تم نشر التعديلات للجميع ✓');
    } catch (err) {
      showPublishStatus(err.message || 'حدث خطأ أثناء النشر.', true);
    } finally {
      el.publishGithubBtn.disabled = false;
      el.publishGithubBtn.textContent = 'نشر التعديلات للجميع على الرابط الرئيسي';
    }
  });

  /* ==================== SHARE LINK & JSON BACKUP ==================== */
  el.copyShareLinkBtn.addEventListener('click', async () => {
    const payload = buildPublishPayload();
    if (payload.items.length === 0) {
      showToast('لا توجد روابط Drive أو روابط PDF لمشاركتها.');
      return;
    }
    const encoded = Q.encodeSharePayload(payload);
    const baseUrl = new URL('./', location.href).href;
    const shareUrl = `${baseUrl}#share=${encoded}`;
    try {
      await navigator.clipboard.writeText(shareUrl);
      showToast('تم نسخ رابط المشاركة السريع ✓');
    } catch (_) {
      prompt('انسخ رابط المشاركة:', shareUrl);
    }
  });

  el.downloadDataJsonBtn.addEventListener('click', () => {
    const payload = buildPublishPayload();
    const blob = new Blob([JSON.stringify(payload, null, 2) + '\n'], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'data.json';
    a.click();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
    showToast('تم تحميل ملف data.json');
  });

  el.importJsonInput.addEventListener('change', async () => {
    const file = el.importJsonInput.files?.[0];
    if (!file) return;
    try {
      const parsed = JSON.parse(await file.text());
      const list = Array.isArray(parsed) ? parsed : parsed.items;
      if (!Array.isArray(list)) throw new Error('invalid');
      state.items = Q.sanitizeItems(list);
      if (parsed.openMode === 'newtab' || parsed.openMode === 'modal') {
        state.settings.openMode = parsed.openMode;
      }
      persistAll();
      syncSettingsUI();
      renderList();
      showToast(`تم استيراد ${state.items.length} أيقونة بنجاح`);
    } catch (_) {
      showToast('ملف JSON غير صالح.');
    } finally {
      el.importJsonInput.value = '';
    }
  });

  el.clearAllBtn.addEventListener('click', () => {
    openConfirm(
      'حذف جميع الأيقونات',
      'هل أنت متأكد من حذف جميع الأيقونات والملفات المرفوعة؟',
      async () => {
        state.items = [];
        try { await Q.FileStore.clearAll(); } catch (_) {}
        persistAll();
        renderList();
        showToast('تم مسح جميع الأيقونات');
      }
    );
  });

  /* ==================== SETTINGS UI ==================== */
  function syncSettingsUI() {
    const currentTheme = Q.getStoredTheme();
    el.themeRadios.forEach((r) => { r.checked = r.value === currentTheme; });
    el.openModeRadios.forEach((r) => { r.checked = r.value === state.settings.openMode; });
  }

  el.themeRadios.forEach((radio) => {
    radio.addEventListener('change', () => {
      if (radio.checked) Q.applyTheme(radio.value);
    });
  });

  el.openModeRadios.forEach((radio) => {
    radio.addEventListener('change', () => {
      if (radio.checked) {
        state.settings.openMode = radio.value;
        persistAll();
      }
    });
  });

  /* ==================== ARIA VALIDATION SYNC ==================== */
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
        input.classList.toggle('user-invalid-fallback', !input.validity.valid);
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

  /* ==================== EVENTS & INIT ==================== */
  el.cancelEditBtn.addEventListener('click', resetForm);
  el.fileNameInput.addEventListener('input', updateLivePreview);
  el.fileUrlInput.addEventListener('input', () => {
    el.driveDetectedNote.hidden = !Q.extractDriveId(el.fileUrlInput.value.trim());
    updateLivePreview();
  });
  el.sourceRadios.forEach((r) => r.addEventListener('change', toggleSourceFields));

  async function init() {
    buildPickers();
    Q.setupDialogLightDismissFallback();
    Q.listenThemeStorage(syncSettingsUI);
    setupFormAriaValidation(el.iconForm);

    try {
      const savedToken = localStorage.getItem(Q.STORAGE_GH_TOKEN_KEY);
      if (savedToken) el.ghTokenInput.value = savedToken;
    } catch (_) {}

    const loaded = await Q.loadUnifiedData();
    state.items = loaded.items;
    state.settings = loaded.settings;

    syncSettingsUI();
    resetForm();
    renderList();
  }

  init();
})();
