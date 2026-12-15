# الأولمبياد الرياضي

موقع عربي بسيط بطابع ريترو لدروس الرياضيات الأولمبية وأوراق التدريب.

## الصفحات
- `index.html`: الرئيسية.
- `lessons.html`: فروع الدروس.
- `papers.html`: مكتبة الأوراق مع البحث والتصفية.
- `styles.css`: التصميم.
- `papers/`: ملفات PDF لكل مسابقة.

## رفع ملفات PDF لأول مرة
1. ثبّت GitHub Desktop: https://desktop.github.com/
2. من GitHub Desktop اختر **File → Clone Repository → URL** والصق:
   `https://github.com/Mehocha333/olympiad-community.git`
3. فك ضغط ملف `here.zip` الذي يحتوي مجلدات المسابقات الثمانية.
4. افتح المجلد المحلي للمستودع الذي استنسخته.
5. شغّل `import_papers.bat` الموجود في جذر المستودع، ثم أدخل مسار المجلد الذي فككت فيه `here.zip`. سيضع الملفات داخل `papers/` في مجلداتها المناسبة.
6. في GitHub Desktop اكتب رسالة مثل `Add olympiad practice papers`، ثم اضغط **Commit to main** وبعدها **Push origin**.

## إضافة ملفات جديدة لاحقًا
ضع ملفات PDF داخل المجلد المناسب في `papers/`: `aime`, `amc8`, `amc12`, `BMC`, `BWMO`, `imo`, `PAMO`, `usajmo`. يمكن استخدام مجلدات فرعية. بعد ذلك اعمل Commit وPush فقط؛ سيعيد GitHub Actions إنشاء `papers-data.js` تلقائيًا ثم ينشر الموقع.

## تفعيل النشر مرة واحدة
1. افتح **Settings → Pages** في المستودع.
2. ضمن **Build and deployment** اختر **GitHub Actions** من **Source**.

بعد هذه الخطوة، كل عملية Push إلى `main` تنشر الموقع تلقائيًا.

## المعاينة المحلية
شغّل `build_papers.bat` أو `python build_papers.py` لإنشاء فهرس الأوراق، ثم افتح `index.html` أو شغّل:
`python -m http.server 8000`

## الحالة الحالية
كود الموقع وسير عمل النشر ومجلدات المسابقات موجودة على GitHub. ملفات PDF الـ149 من الأرشيف لم تُرفع بعد؛ استخدم خطوات الرفع الأولى أعلاه لإضافتها دفعة واحدة من جهازك.
