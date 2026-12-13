# الجودة — مكتبة ملفات PDF

- **الموقع:** `index.html` — الملفات مرتبة حسب التصنيف مع بحث سريع.
- **لوحة التحكم:** `admin.html` — بنفس كود التحكم الخاص بلوحة الامتحانات.
- **التخزين:** نفس Google Apps Script / Google Sheet الخاص بالامتحانات (`config.js`)، في تبويب منفصل اسمه `Library`، والملفات المرفوعة في مجلد Drive اسمه `Al-Jawda PDFs`.
- لا يوجد GitHub Token ولا نشر يدوي: أي إضافة أو تعديل يُحفظ فوراً ويظهر لكل المستخدمين.

## العمل بدون إنترنت
- عند أول فتح للموقع بالإنترنت تُحمَّل كل الملفات مرة واحدة إلى الجهاز (`offline.js`)، وبعدها تفتح القائمة والملفات بدون إنترنت داخل التطبيق (`viewer.js` + PDF.js في `vendor/pdfjs`).
- Google Drive يرفض تحميل الملفات من داخل المتصفح، لذلك `.github/workflows/publish.yml` ينسخ ملفات المكتبة من Drive إلى الموقع نفسه (`files/`) عند كل دفع على `main` وكل 10 دقائق إذا تغيّرت المكتبة (`scripts/build-site.mjs`). الملفات لا تُحفظ في المستودع، فقط في الموقع المنشور.
- النشر على GitHub Pages من GitHub Actions (Settings ← Pages ← Source: GitHub Actions).

## إعداد السكربت (مرة واحدة)
انظر `apps-script/Library.gs`: يُضاف كملف جديد في نفس مشروع Apps Script، مع سطر واحد في `reply_` داخل `Code.gs`:

```js
d.action === "lib" ? lib_(d) :
```

ثم Deploy ← Manage deployments ← New version، والموافقة على صلاحية Google Drive.

