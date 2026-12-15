# الأولمبياد الرياضي

موقع عربي بسيط بطابع ريترو لدروس الرياضيات الأولمبية وأوراق التدريب.

## الصفحات
- `index.html`: الرئيسية.
- `lessons.html`: فروع الدروس.
- `papers.html`: مكتبة الأوراق مع البحث والتصفية.
- `styles.css`: التصميم.
- `papers/`: ملفات PDF لكل مسابقة.
- `papers-data.js`: فهرس ملفات PDF الذي تقرؤه صفحة الأوراق.

## تفعيل النشر على GitHub Pages (مرة واحدة)
1. افتح **Settings → Pages** في المستودع.
2. في **Build and deployment → Source** اختر **Deploy from a branch**.
3. اختر الفرع **main** والمجلد **/(root)** ثم اضغط **Save**.

سيكون رابط الموقع:
https://mehocha333.github.io/olympiad-community/

## رفع ملفات PDF
1. ثبّت GitHub Desktop: https://desktop.github.com/
2. استنسخ المستودع عبر **File → Clone Repository → URL**:
   `https://github.com/Mehocha333/olympiad-community.git`
3. فك ضغط أرشيف `here.zip`.
4. شغّل `import_papers.bat` من المجلد المحلي للمستودع، وأدخل مسار المجلد الذي فككت فيه الأرشيف. سينسخ مجلدات المسابقات الثمانية إلى `papers/`.
5. شغّل `build_papers.bat` لتحديث فهرس الملفات `papers-data.js`.
6. في GitHub Desktop نفّذ **Commit to main** ثم **Push origin**.

## إضافة ملفات لاحقًا
أضف ملفات PDF إلى مجلد المسابقة المناسب داخل `papers/`، ثم شغّل `build_papers.bat`، وبعدها Commit وPush. سيحدّث GitHub Pages الموقع تلقائيًا من فرع `main`.

## المعاينة المحلية
شغّل `build_papers.bat` ثم:
`python -m http.server 8000`
وافتح `http://localhost:8000`.

## الحالة الحالية
كود الموقع ومجلدات المسابقات موجودة. ملفات PDF الأصلية لم تُرفع بعد، وسيبقى عداد المكتبة صفرًا حتى تضيفها.
