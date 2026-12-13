/* Library backend for the "Al-Jawda" PDF hub.
   Add this as a NEW FILE (Library.gs) in the same Apps Script project as the exams' Code.gs, then add one line to reply_ in Code.gs:

       d.action === "lib" ? lib_(d) :

   right before   { ok: false, error: "unknown action" };   Then deploy a NEW VERSION (Deploy > Manage deployments > pencil > New version)
   and accept the Google Drive permission when asked. The /exec URL stays the same.

   It reuses the exams' ADMIN_CODE (checkCode_ in Code.gs), so the same secret code opens this admin page and the exams admin page.

   What it keeps:
     - a tab "Library" in the results Google Sheet: one row per file (order, id, name, category, link, icon, Drive file id, file name, size).
     - one Drive folder "Al-Jawda PDFs" holding the uploaded PDFs (shared as "anyone with the link can view").
     - the open mode ("modal" / "newtab") in the script properties.

   Requests (all go to the same /exec URL):
     GET  ?action=lib&do=get                       -> {ok, items, openMode, updatedAt}     (public, what the site shows)
     POST {action:"lib", code, do:"check"}         -> same as get, only if the code is right
     POST {action:"lib", code, do:"save", items, openMode}   -> replaces the whole list
     POST {action:"lib", code, do:"upload", name, data}      -> data is the PDF in base64; answers {ok, fileId, url, fileName, size}
   A wrong code answers {ok:false, auth:"bad"|"locked"|"notset"}, exactly like the exams admin. */

var LIB_TAB = "Library";
var LIB_HEAD = ["Order", "Id", "Name", "Category", "Url", "Icon", "FileId", "FileName", "Size", "Updated"];
var LIB_FOLDER_NAME = "Al-Jawda PDFs";
var LIB_MAX_B64 = 22000000;   // about 16 MB of PDF
var LIB_MAX_ITEMS = 500;

function lib_(d) {
  if (d["do"] === "get") return libGet_();
  var c = checkCode_(d.code);
  if (c !== "ok") return { ok: false, auth: c };
  if (d["do"] === "check") return libGet_();
  if (d["do"] === "save") return libSave_(d);
  if (d["do"] === "upload") return libUpload_(d);
  return { ok: false, error: "unknown lib action" };
}

function libSheet_() {
  var ss = SpreadsheetApp.getActive(), sh = ss.getSheetByName(LIB_TAB) || ss.insertSheet(LIB_TAB);
  if (sh.getLastRow() < 1) {
    sh.getRange(1, 1, 1, LIB_HEAD.length).setValues([LIB_HEAD]).setFontWeight("bold");
    sh.setFrozenRows(1);
  }
  return sh;
}

function libRead_() {
  var sh = libSheet_(), n = sh.getLastRow() - 1, out = [];
  if (n < 1) return out;
  sh.getRange(2, 1, n, LIB_HEAD.length).getValues().forEach(function (r) {
    if (!r[2]) return;
    out.push({ order: Number(r[0]) || 0, id: String(r[1]), name: String(r[2]), category: String(r[3] || ""), url: String(r[4] || ""),
      icon: String(r[5] || "file-text"), fileId: String(r[6] || ""), fileName: String(r[7] || ""), size: Number(r[8]) || 0 });
  });
  out.sort(function (a, b) { return a.order - b.order; });
  return out;
}

function libGet_() {
  var cache = CacheService.getScriptCache(), hit = cache.get("lib");
  if (hit) { try { return JSON.parse(hit); } catch (e) {} }
  var p = PropertiesService.getScriptProperties();
  var out = {
    ok: true,
    items: libRead_().map(function (i) { return { id: i.id, name: i.name, category: i.category, url: i.url, icon: i.icon, fileId: i.fileId, fileName: i.fileName, size: i.size }; }),
    openMode: p.getProperty("libOpenMode") === "newtab" ? "newtab" : "modal",
    updatedAt: new Date().toISOString()
  };
  try { cache.put("lib", JSON.stringify(out), 300); } catch (e) {}
  return out;
}

// Text that Sheets would read as a formula is kept as text.
function libText_(s, max) {
  s = String(s == null ? "" : s).slice(0, max);
  return /^[=+\-@]/.test(s) ? "'" + s : s;
}

function libClean_(list) {
  var out = [], seen = {};
  (Array.isArray(list) ? list : []).slice(0, LIB_MAX_ITEMS).forEach(function (i) {
    if (!i || !i.name || !/^https?:\/\//i.test(String(i.url || ""))) return;
    var id = String(i.id || "").replace(/[^\w-]/g, "").slice(0, 60) || Utilities.getUuid();
    if (seen[id]) id = Utilities.getUuid();
    seen[id] = 1;
    out.push({ id: id, name: libText_(i.name, 70), category: libText_(i.category, 30), url: String(i.url).trim().slice(0, 2000),
      icon: String(i.icon || "file-text").replace(/[^\w-]/g, "").slice(0, 30), fileId: String(i.fileId || "").replace(/[^\w-]/g, "").slice(0, 80),
      fileName: libText_(i.fileName, 120), size: Number(i.size) || 0 });
  });
  return out;
}

function libSave_(d) {
  if (!Array.isArray(d.items)) return { ok: false, error: "items is required" };
  var items = libClean_(d.items), old = libRead_(), keep = {};
  items.forEach(function (i) { if (i.fileId) keep[i.fileId] = 1; });

  var sh = libSheet_(), last = sh.getLastRow(), now = new Date();
  if (last > 1) sh.getRange(2, 1, last - 1, LIB_HEAD.length).clearContent();
  if (items.length) {
    var rows = items.map(function (it, n) { return [n + 1, it.id, it.name, it.category, it.url, it.icon, it.fileId, it.fileName, it.size, now]; });
    sh.getRange(2, 1, rows.length, LIB_HEAD.length).setValues(rows);
  }

  // A file that is no longer in the list goes to the Drive trash, but only if it lives in our own folder.
  var folderId = PropertiesService.getScriptProperties().getProperty("libFolderId");
  old.forEach(function (o) {
    if (!o.fileId || keep[o.fileId] || !folderId) return;
    try {
      var f = DriveApp.getFileById(o.fileId), ps = f.getParents(), ours = false;
      while (ps.hasNext()) if (ps.next().getId() === folderId) ours = true;
      if (ours) f.setTrashed(true);
    } catch (e) {}
  });

  if (d.openMode === "newtab" || d.openMode === "modal") PropertiesService.getScriptProperties().setProperty("libOpenMode", d.openMode);
  CacheService.getScriptCache().remove("lib");
  return libGet_();
}

function libFolder_() {
  var p = PropertiesService.getScriptProperties(), id = p.getProperty("libFolderId");
  if (id) { try { return DriveApp.getFolderById(id); } catch (e) {} }
  var f = DriveApp.createFolder(LIB_FOLDER_NAME);
  p.setProperty("libFolderId", f.getId());
  return f;
}

function libUpload_(d) {
  var data = String(d.data || "");
  if (!data) return { ok: false, error: "no file" };
  if (data.length > LIB_MAX_B64) return { ok: false, error: "too big" };
  var bytes = Utilities.base64Decode(data);
  if (bytes.length < 5 || bytes[0] !== 37 || bytes[1] !== 80 || bytes[2] !== 68 || bytes[3] !== 70) return { ok: false, error: "not a pdf" };
  var name = String(d.name || "file.pdf").replace(/[\\\/:*?"<>|\r\n]/g, " ").slice(0, 120);
  if (!/\.pdf$/i.test(name)) name += ".pdf";
  var file = libFolder_().createFile(Utilities.newBlob(bytes, "application/pdf", name));
  try { file.setSharing(DriveApp.Access.ANYONE_WITH_LINK, DriveApp.Permission.VIEW); }
  catch (e) { file.setTrashed(true); return { ok: false, error: "sharing blocked" }; }
  return { ok: true, fileId: file.getId(), url: "https://drive.google.com/file/d/" + file.getId() + "/view", fileName: name, size: bytes.length };
}
