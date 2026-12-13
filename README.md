# الجودة — مكتبة ملفات PDF

- **الموقع:** `index.html` — الملفات مرتبة حسب التصنيف مع بحث سريع.
- **لوحة التحكم:** `admin.html` — بنفس كود التحكم الخاص بلوحة الامتحانات.
- **التخزين:** نفس Google Apps Script / Google Sheet الخاص بالامتحانات (`config.js`)، في تبويب منفصل اسمه `Library`، والملفات المرفوعة في مجلد Drive اسمه `Al-Jawda PDFs`.
- لا يوجد GitHub Token ولا نشر يدوي: أي إضافة أو تعديل يُحفظ فوراً ويظهر لكل المستخدمين.

## إعداد السكربت (مرة واحدة)
انظر `apps-script/Library.gs`: يُضاف كملف جديد في نفس مشروع Apps Script، مع سطر واحد في `reply_` داخل `Code.gs`:

```js
d.action === "lib" ? lib_(d) :
```

ثم Deploy ← Manage deployments ← New version، والموافقة على صلاحية Google Drive.

كل صفحة تحمل الفوتر: «Made with love by A7medovic» (رابطه `https://eyadaty-app.web.app/`).
