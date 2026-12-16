# الأولمبياد الرياضي

موقع عربي بطابع ريترو لموارد الأولمبياد الرياضي.

## الصفحات
- `index.html`: الرئيسية.
- `lessons.html`: الدروس.
- `papers.html`: مكتبة أوراق التدريب.
- `papers.js`: يكتشف مجلدات المسابقات وملفات PDF تلقائيًا.
- `styles.css`: التصميم.
- `papers/`: ملفات PDF.

## إضافة ملفات PDF يدويًا من GitHub
1. افتح مجلد `papers/` في المستودع.
2. افتح مجلد المسابقة التي تريد إضافة الملفات إليها، أو أنشئ مجلدًا جديدًا للمسابقة.
3. اختر **Add file → Upload files**، ثم اسحب ملفات PDF إلى الصفحة.
4. اضغط **Commit changes**.

يمكن وضع الملفات داخل مجلدات فرعية. صفحة أوراق التدريب تقرأ شجرة الملفات من GitHub وتعرض مجلدات المسابقات تلقائيًا؛ لا يلزم تحديث JavaScript أو إنشاء فهرس يدوي بعد إضافة الملفات.

## النشر
الموقع منشور عبر GitHub Pages من فرع `main` والمجلد `/(root)`. بعد كل Commit على `main`، ينشر GitHub Pages التغييرات تلقائيًا.

الرابط: https://mehocha333.github.io/olympiad-community/

## معاينة محلية
شغّل خادمًا محليًا داخل مجلد المشروع:
`python -m http.server 8000`
ثم افتح `http://localhost:8000`.

ملاحظة: لا تضع ملف ZIP نفسه داخل `papers/`؛ ارفع ملفات PDF فقط.


## Custom cursor attribution

The animated Hachiware cursor artwork is by **PandoraBonf**:
https://www.rw-designer.com/cursor-set/hachiware

The supplied cursor pack states a **Creative Commons Attribution–NonCommercial (CC BY-NC)** licence. The Windows ANI animations were converted to APNG for browser use. Commercial use is not permitted under the supplied licence. See `assets/cursors/ATTRIBUTION.txt`.
