# احسبلي / a7sbly — v20.11

تطبيق إدارة مالية (PWA) يعمل بالـ Firebase، بنسختين: عربي وإنجليزي. كل الملفات في جذر الريبو — ارفع محتوى المجلد مباشرةً إلى GitHub.

## الملفات الأساسية (اللي بتتحمّل فعلاً)
- `index.html` — يحوّل للغة المناسبة (`index-ar.html` أو `index-en.html`).
- `index-ar.html` / `index-en.html` — الصفحتان الرئيسيتان.
- `app-ar.js` / `app-en.js` — كل منطق التطبيق (نسخة لكل لغة، متطابقتان سطراً بسطر).
- `styles-ar.css` / `styles-en.css` و`tailwind-ar.css` / `tailwind-en.css` — التنسيقات.
- `driver.js` + `driver.css` — مكتبة الجولة التعريفية. (اسم الـ hook فيها `onPopoverRendered`.)
- `manifest-ar.json` / `manifest-en.json` و`service-worker.js` — PWA / offline.
- `firestore.rules`, `storage.rules`, `database.rules.json` — قواعد الأمان.
- `legacy/` — ملفات قديمة مابقتش بتتحمّل من أي صفحة (محفوظة للرجوع فقط، تقدر تحذفها).

## أي تعديل لازم يتعمل في النسختين
`app-ar.js` و`app-en.js` ليهم نفس السطور بالظبط (الفرق في النصوص بس). لو عدّلت منطق، عدّله في الاتنين. لما تغيّر ملف، ارفع رقم `?v=` في `index-*.html` وثابت `VERSION` في `service-worker.js` عشان المتصفحات تاخد النسخة الجديدة.

## قبل النشر على الإنترنت
1. غيّر `firebaseConfig` في `app-ar.js` و`app-en.js` إلى مشروعك.
2. في Firebase Console ← Authentication ← Settings ← **Authorized domains** ضيف دومين موقعك (مثلاً `hondagsm.online`). من غيره تسجيل الدخول بجوجل هيفشل.
3. غيّر `SUPER_ADMIN_EMAILS` في الملفين وفي `firestore.rules` إلى بريدك.
4. انشر القواعد: `firebase deploy --only firestore:rules,storage,database`

## تسجيل الدخول
الدخول بحساب Google فقط (وضع الزائر اتشال). بيجرّب النافذة المنبثقة الأول، ولو اتحجبت بيتحوّل تلقائي، وفي زرار «جرّب طريقة تانية» بيبدّل بين الطريقتين. لو الجلسة ما رجعتش بعد التحويل، سببها غالباً إن `authDomain` غير دومين الموقع — في الحالة دي النافذة المنبثقة هي الحل.

## أمان
ما ترفعش ملف التوقيع `*.jks` على GitHub. موجود في `.gitignore`. شوف `SECURITY.md`.
