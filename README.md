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

## إصلاح «تسجيل الدخول بيرجّعني لنفس الشاشة» (v20.11.4)
السبب: `authDomain` = `a7sble.firebaseapp.com` غير دومين الموقع (`a7sbly.com`)، فالمتصفحات الحديثة (وبالأخص التطبيق المثبّت PWA/APK) بتعزل التخزين بين الدومينين وجلسة الدخول ما بترجعش.
الحل: الدخول بـ Google Identity Services من نفس الدومين، ثم `signInWithCredential`. خطوات التفعيل (مرة واحدة):
1. Firebase Console ← Authentication ← Sign-in method ← Google ← *Web SDK configuration* ← انسخ **Web client ID**.
2. الصقه في `GOOGLE_WEB_CLIENT_ID` في `app-ar.js` و`app-en.js`.
3. Google Cloud Console ← APIs & Services ← Credentials ← الـ OAuth Web client ده ← **Authorized JavaScript origins** ← ضيف `https://a7sbly.com` (و`https://www.a7sbly.com` لو بتستخدمه) ← Save (ممكن ياخد دقايق).
4. ارفع الملفات، وافتح الموقع مرة وحدّث الصفحة (أو امسح بيانات الموقع) عشان الـ Service Worker الجديد يتفعّل.
لو `GOOGLE_WEB_CLIENT_ID` فاضي، الكود بيشتغل بالطريقة القديمة.
