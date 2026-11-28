# GLOBAL TRADE BRIDGE — Website (Development Version)

[النسخة العربية من هذا الدليل في الأسفل](#العربية)

A bilingual (English + Arabic RTL), static, dependency-free website for the
GLOBAL TRADE BRIDGE trade brokerage project. Plain HTML + CSS + JavaScript:
no frameworks, no build step required, no external services, fonts, or CDNs.

**Status:** development version. Not published. No account or deployment exists yet.

## Quick start

```
python3 -m http.server 8000
```
Open `http://localhost:8000/` (English) or `http://localhost:8000/ar/` (Arabic).
Opening `index.html` directly in a browser also works.

## Structure

```
├── index.html … privacy.html     9 English pages
├── ar/                           the same 9 pages, Arabic RTL
├── assets/
│   ├── css/style.css             all styles (color tokens at top, RTL at bottom)
│   ├── js/site-config.js         ★ THE ONLY CONTACT CONFIG FILE (see below)
│   ├── js/main.js                nav, contact links, validation, mailto/WhatsApp compose
│   └── img/                      SVG logo and artwork (no external images)
├── docs/                         QA report + screenshots + Arabic publishing guide
├── tools/                        build.py + content files (regenerate all pages)
├── .github/workflows/            GitHub Pages workflow — INACTIVE (manual only)
└── README.md / LICENSE(placeholder) / .gitignore
```

## Contact details — one file

Edit **only** `assets/js/site-config.js`:

```js
CONTACT_EMAIL: "you@example.com",   // your business email
CONTACT_PHONE: "+9715XXXXXXXX",     // international format with +
WHATSAPP:      "9715XXXXXXXX",      // digits only, no +
IS_PLACEHOLDER: false               // set false once real values are in
```

Every email / phone / WhatsApp link on the site (contact page + footer,
both languages) updates automatically. While `IS_PLACEHOLDER` is true,
a small "placeholder" badge appears next to each value.

The contact form needs no backend: it validates input, keeps a local copy
in the visitor's browser, then opens the visitor's own email app or WhatsApp
with the message pre-filled. Nothing is sent by the site itself; no tracking.

## Editing & extending

- Text: pages are plain HTML. For coordinated edits in both languages, edit
  `tools/pages_en*.py` / `tools/pages_ar*.py` and run `python3 tools/build.py`.
- Colors: CSS variables at the top of `assets/css/style.css`.
- Add a product category: add a card in the index "Sourcing Categories"
  section (both languages) and optionally an option in `CATEGORIES` in
  `tools/forms_def.py`.
- Add a page: add it to `PAGES` in both content files + `NAV_ORDER` in
  `tools/build.py`, then rebuild.

## Identity guardrails

The site never describes GLOBAL TRADE BRIDGE as a company/LLC/agency, claims
no clients, partners, offices, or certifications, and always states that
buyer and supplier contract directly. Keep these rules in any edit.

## Publishing

See `docs/github-pages-guide-ar.txt` for a step-by-step guide (Egyptian
Arabic) to create the GitHub repository and enable GitHub Pages. The
workflow in `.github/workflows/` is manual-only until activated.

---

## العربية

موقع ثنائي اللغة (إنجليزي + عربي RTL) لمشروع GLOBAL TRADE BRIDGE للوساطة التجارية.
HTML + CSS + JavaScript فقط: بدون أي مكتبات أو خدمات خارجية.

**الحالة:** نسخة تطوير. غير منشور. لا يوجد حساب ولا نشر بعد.

### التشغيل محليًا

```
python3 -m http.server 8000
```
ثم افتح `http://localhost:8000/` للإنجليزية أو `http://localhost:8000/ar/` للعربية.
فتح ملف `index.html` مباشرة في المتصفح يعمل أيضًا.

### بيانات التواصل — ملف واحد فقط

عدّل ملف `assets/js/site-config.js` فقط: ضع البريد الإلكتروني ورقم الهاتف
ورقم الواتساب (أرقام فقط بدون +) ثم غيّر `IS_PLACEHOLDER` إلى `false`.
كل روابط التواصل في الموقع (صفحة الاتصال + التذييل، باللغتين) تتحدّث تلقائيًا.
طالما `IS_PLACEHOLDER` بقيمة `true` تظهر علامة «بيانات مؤقتة» بجانب كل قيمة.

نموذج التواصل لا يحتاج خادمًا: يتحقق من المدخلات ويحفظ نسخة محلية في متصفح
الزائر فقط، ثم يفتح تطبيق البريد أو الواتساب لدى الزائر برسالة جاهزة —
والزائر هو من يضغط إرسال. الموقع نفسه لا يرسل شيئًا ولا يتتبّع أحدًا.

### التعديل والتطوير

- النصوص: الصفحات HTML عادية. ولتعديل اللغتين معًا: عدّل ملفات `tools/`
  ثم نفّذ `python3 tools/build.py`.
- الألوان: متغيرات أعلى ملف `assets/css/style.css`.
- إضافة فئة منتجات: أضف بطاقة في قسم «فئات التوريد» في الصفحة الرئيسية
  باللغتين، واختياريًا خيارًا في `CATEGORIES` داخل `tools/forms_def.py`.
- إضافة صفحة: أضفها إلى `PAGES` في ملفي المحتوى وإلى `NAV_ORDER` في
  `tools/build.py` ثم أعد البناء.

### قواعد الهوية

الموقع لا يصف المشروع أبدًا كشركة أو ذ.م.م أو وكالة، ولا يدّعي عملاء أو
شركاء أو مكاتب أو شهادات، ويؤكد دائمًا أن المشتري والمورّد يتعاقدان مباشرة.
التزم بهذه القواعد في أي تعديل.

### النشر

دليل خطوة بخطوة (بالعربية المصري) لإنشاء مستودع GitHub وتفعيل GitHub Pages
في `docs/github-pages-guide-ar.txt`. سير العمل في `.github/workflows/`
يدوي فقط ولن ينشر شيئًا تلقائيًا حتى تفعّله أنت.
