<div align="center">
  <img src="logo.png" alt="a7sbly Logo" width="150" style="border-radius: 20px;" />
  
  <h1>احسبلي | a7sbly</h1>
  <p><b>نظام الإدارة المالية الذكي للمحلات والأفراد (PWA)</b></p>

  [![Version](https://img.shields.io/badge/Version-1.0.0-f97316.svg?style=flat-square)]()
  [![Platform](https://img.shields.io/badge/Platform-Web%20%7C%20PWA-10b981.svg?style=flat-square)]()
  [![Tech](https://img.shields.io/badge/Tech-Firebase%20%7C%20Vanilla%20JS-0ea5e9.svg?style=flat-square)]()
  [![Language](https://img.shields.io/badge/Language-AR%20%7C%20EN-8b5cf6.svg?style=flat-square)]()
</div>

---

## 📌 عن المشروع (About)
**احسبلي (a7sbly)** هو تطبيق ويب تقدمي (PWA) متكامل لتسهيل الإدارة المالية والمحاسبية. تم تصميمه ليتكيف مع احتياجات المستخدمين عبر وضعين للتشغيل:
1. **وضع المحل (Business Mode):** لإدارة المبيعات، حسابات العملاء، دفتر الديون، مخزون قطع الغيار، وماكينات الشحن.
2. **الوضع الشخصي (Personal Mode):** لإدارة المصروفات اليومية، تتبع الراتب، وتحديد ميزانيات شهرية للفئات المختلفة.

التطبيق مصمم ليعمل بكفاءة وسرعة، مع دعم كامل للعمل **بدون إنترنت (Offline-First)**، ومزامنة سحابية فورية فور عودة الاتصال.

---

## ✨ المميزات الرئيسية (Features)
* 🌐 **دعم لغتين (Bilingual):** واجهة كاملة باللغتين العربية والإنجليزية.
* ☁️ **مزامنة سحابية (Cloud Sync):** حفظ البيانات بأمان على Firebase واستعادتها من أي جهاز.
* 📶 **العمل دون اتصال (Offline Mode):** تسجيل العمليات وإدارة الحسابات بدون إنترنت عبر تقنيات Service Workers.
* 📱 **تطبيق ويب تقدمي (PWA):** قابل للتثبيت على الهواتف وأجهزة الكمبيوتر كتطبيق أصلي (Native-like experience).
* 🤝 **دفتر ديون احترافي:** تسجيل الديون (لك وعليك)، مع إمكانية إرسال **تذكيرات سداد عبر واتساب** وإنشاء كروت مطالبة مصورة.
* 👥 **إدارة العملاء:** كشف حساب مفصل لكل عميل مع إمكانية استخراجه كملف `PDF`.
* 💼 **فريق العمل والصلاحيات (RBAC):** إضافة موظفين وتخصيص صلاحيات دقيقة لكل فرد (إضافة، تعديل، حذف، رؤية الأرصدة).
* 📦 **المخزن والأصول:** تتبع مخزون قطع الغيار وأرصدة ماكينات الشحن وسجل الحركات.
* 📈 **تقارير وتحليلات:** استخراج تقارير مالية بملفات `PDF` و `Excel (CSV)`، ورسم منحنيات الأرباح.
* 🔒 **أمان وحماية:** تسجيل الدخول عبر Google، وقفل التطبيق برمز سرّي (PIN Code) مدمج محلياً للحماية.

---

## 🛠️ التقنيات المستخدمة (Tech Stack)
* **الواجهة الأمامية (Frontend):** HTML5, CSS3, Tailwind CSS (للتنسيق السريع والمستجيب)، Vanilla JavaScript.
* **الخلفية وقواعد البيانات (Backend/BaaS):** Firebase (Firestore, Auth, Storage).
* **أدوات إضافية (Libraries):**
  * `Chart.js` (للرسم البياني وتحليل البيانات).
  * `html2pdf.js` (لاستخراج تقارير وكشوفات الحساب).
  * `SheetJS (xlsx)` (لتصدير البيانات للإكسيل).
  * `Driver.js` (لعمل الجولة التعريفية داخل التطبيق).

---

## 🚀 طريقة التشغيل وتجهيز البيئة (Setup)

المشروع يعتمد بالكامل على الواجهة الأمامية وFirebase، لذا لا يحتاج إلى سيرفر خلفي (Node.js/PHP) للعمل.

### 1. إعداد مشروع Firebase
1. قم بإنشاء مشروع جديد على [Firebase Console](https://console.firebase.google.com/).
2. فعّل خدمات: **Firestore Database**, **Authentication (Google Provider)**, **Storage**.
3. قم بتطبيق قواعد الأمان المرفقة في المشروع:
   * `firestore.rules` لـ Firestore.
   * `storage.rules` لـ Storage.
   * `database.rules.json` لـ Realtime DB (إن وجدت).

### 2. ربط التطبيق
افتح ملفي `app-ar.js` و `app-en.js`، وابحث عن كائن `firebaseConfig`، ثم استبدله ببيانات مشروعك من Firebase:
```javascript
const firebaseConfig = {
  apiKey: "YOUR_API_KEY",
  authDomain: "YOUR_AUTH_DOMAIN",
  projectId: "YOUR_PROJECT_ID",
  storageBucket: "YOUR_STORAGE_BUCKET",
  messagingSenderId: "YOUR_MESSAGING_SENDER_ID",
  appId: "YOUR_APP_ID"
};
```

### 3. إعداد صلاحيات المدير (Super Admin)
في نفس الملفات (`app-ar.js` و `app-en.js`) وكذلك في ملف `firestore.rules`، قم بتغيير البريد الإلكتروني الخاص بك لتكون المدير العام للنظام:
```javascript
const SUPER_ADMIN_EMAILS = ['your.email@gmail.com'];
```

### 4. التشغيل المحلي (Local Development)
يمكنك استخدام أي سيرفر محلي بسيط لتشغيل المشروع:
* باستخدام Python: `python -m http.server 8000`
* باستخدام VS Code: استخدم إضافة `Live Server`.
* أو قم برفع الملفات مباشرة إلى أي استضافة تدعم المواقع الثابتة (مثل GitHub Pages أو Hostinger).

---

## 📂 هيكلة المشروع (Project Structure)
* `index-ar.html` / `index-en.html`: الواجهات الرئيسية (العربية والإنجليزية).
* `app-ar.js` / `app-en.js`: الكود البرمجي الأساسي للتعامل مع العمليات والـ Firebase.
* `styles-ar.css` / `styles-en.css`: التنسيقات المخصصة وتعديلات القوالب.
* `tailwind-*.css`: ملفات Tailwind المجمعة لتنسيق الواجهة.
* `service-worker.js`: محرك الـ PWA للعمل دون اتصال بالإنترنت والمزامنة بالخلفية.
* `manifest-ar.json` / `manifest-en.json`: تعريف التطبيق للأجهزة المحمولة ومتصفحات الويب.
* `ads.js`: ملف مخصص لإدارة إعلانات Google AdSense والتحكم في ظهورها للمستخدمين (خطة مجانية/مدفوعة).

---

<div align="center">
  <p>صُنع بكل 🧡 بواسطة <b>Honda</b></p>
</div>
