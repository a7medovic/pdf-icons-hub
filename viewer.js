/* The PDF viewer inside the app (PDF.js, kept on the device by the service worker), so a saved file opens the
   same way on every phone with or without internet. Android's Chrome and the iPhone do not reliably show a PDF
   inside a page on their own.
   Pages are drawn only when they come into view, at the screen's sharpness, and drawn again after a zoom. */
window.PdfViewer = (() => {
  'use strict';

  const BASE = new URL('./vendor/pdfjs/', location.href).href;
  const MAX_CANVAS_PIXELS = 16 * 1024 * 1024;   // keeps big pages from running phones out of memory
  let libPromise = null;

  function loadLib() {
    if (!libPromise) {
      libPromise = import(`${BASE}pdf.min.mjs`).then((lib) => {
        lib.GlobalWorkerOptions.workerSrc = `${BASE}pdf.worker.min.mjs`;
        return lib;
      }).catch((err) => {
        libPromise = null;
        throw err;
      });
    }
    return libPromise;
  }

  /**
   * Shows a PDF inside a container.
   * @param {HTMLElement} host scrollable element
   * @param {Blob} blob
   * @param {{onPage?: (current: number, total: number) => void}} [options]
   * @returns {Promise<{pages: number, zoomBy: (step: number) => void, fit: () => void, destroy: () => void}>}
   */
  async function show(host, blob, { onPage } = {}) {
    const lib = await loadLib();
    const data = new Uint8Array(await blob.arrayBuffer());
    const task = lib.getDocument({
      data,
      standardFontDataUrl: `${BASE}standard_fonts/`,
      wasmUrl: `${BASE}wasm/`,
      iccUrl: `${BASE}iccs/`,
      isEvalSupported: false,
      enableXfa: false
    });
    const doc = await task.promise;

    let zoom = 1;
    let destroyed = false;
    const pages = [];
    host.textContent = '';
    const list = document.createElement('div');
    list.className = 'pdf-pages';
    host.appendChild(list);

    for (let n = 1; n <= doc.numPages; n++) {
      const page = await doc.getPage(n);
      const base = page.getViewport({ scale: 1 });
      const box = document.createElement('div');
      box.className = 'pdf-page';
      box.dataset.page = String(n);
      box.setAttribute('role', 'img');
      box.setAttribute('aria-label', `صفحة ${n} من ${doc.numPages}`);
      list.appendChild(box);
      pages.push({ n, page, base, box, drawnAt: 0, task: null });
    }

    function cssWidth() {
      const avail = Math.max(200, host.clientWidth - 16);
      return Math.round(avail * zoom);
    }

    function sizeBoxes() {
      const w = cssWidth();
      for (const p of pages) {
        p.box.style.width = `${w}px`;
        p.box.style.height = `${Math.round((w * p.base.height) / p.base.width)}px`;
      }
    }

    async function draw(p) {
      const w = cssWidth();
      if (destroyed || p.drawnAt === w) return;
      p.task?.cancel();
      const dpr = Math.min(window.devicePixelRatio || 1, 3);
      let scale = (w / p.base.width) * dpr;
      const pixels = p.base.width * p.base.height * scale * scale;
      if (pixels > MAX_CANVAS_PIXELS) scale *= Math.sqrt(MAX_CANVAS_PIXELS / pixels);
      const viewport = p.page.getViewport({ scale });
      const canvas = document.createElement('canvas');
      canvas.width = Math.floor(viewport.width);
      canvas.height = Math.floor(viewport.height);
      p.task = p.page.render({ canvas, canvasContext: canvas.getContext('2d'), viewport });
      try {
        await p.task.promise;
        if (destroyed) return;
        p.box.textContent = '';
        p.box.appendChild(canvas);
        p.drawnAt = w;
      } catch (err) {
        if (err?.name !== 'RenderingCancelledException') console.warn('Page draw failed:', err);
      } finally {
        p.task = null;
      }
    }

    const visible = new Set();
    const drawObserver = new IntersectionObserver((entries) => {
      for (const e of entries) {
        const p = pages[Number(e.target.dataset.page) - 1];
        if (e.isIntersecting) {
          visible.add(p.n);
          void draw(p);
        } else {
          visible.delete(p.n);
        }
      }
      if (visible.size) onPage?.(Math.min(...visible), doc.numPages);
    }, { root: host, rootMargin: '600px 0px' });

    const pageObserver = new IntersectionObserver((entries) => {
      const shown = entries.filter((e) => e.isIntersecting).map((e) => Number(e.target.dataset.page));
      if (shown.length) onPage?.(Math.min(...shown), doc.numPages);
    }, { root: host, threshold: 0.5 });

    sizeBoxes();
    pages.forEach((p) => { drawObserver.observe(p.box); pageObserver.observe(p.box); });
    onPage?.(1, doc.numPages);

    function redrawVisible() {
      sizeBoxes();
      for (const n of visible) void draw(pages[n - 1]);
    }

    let resizeTimer = null;
    const resizeObserver = new ResizeObserver(() => {
      clearTimeout(resizeTimer);
      resizeTimer = setTimeout(redrawVisible, 150);
    });
    resizeObserver.observe(host);

    return {
      pages: doc.numPages,
      zoomBy(step) {
        // Keep the middle of what is on screen in the middle after zooming
        const midX = (host.scrollLeft + host.clientWidth / 2) / Math.max(1, host.scrollWidth);
        const midY = (host.scrollTop + host.clientHeight / 2) / Math.max(1, host.scrollHeight);
        zoom = Math.min(4, Math.max(0.5, Math.round((zoom + step) * 100) / 100));
        redrawVisible();
        host.scrollLeft = midX * host.scrollWidth - host.clientWidth / 2;
        host.scrollTop = midY * host.scrollHeight - host.clientHeight / 2;
      },
      fit() {
        const midY = (host.scrollTop + host.clientHeight / 2) / Math.max(1, host.scrollHeight);
        zoom = 1;
        redrawVisible();
        host.scrollLeft = 0;
        host.scrollTop = midY * host.scrollHeight - host.clientHeight / 2;
      },
      destroy() {
        destroyed = true;
        drawObserver.disconnect();
        pageObserver.disconnect();
        resizeObserver.disconnect();
        clearTimeout(resizeTimer);
        pages.forEach((p) => p.task?.cancel());
        host.textContent = '';
        task.destroy().catch(() => {});
      }
    };
  }

  return { show, preload: () => loadLib().catch(() => null) };
})();
