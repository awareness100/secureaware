# 🛡 SecureAware — منصة قياس الوعي الأمني

---

## 📁 هيكل المشروع الكامل

```
secureaware/
│
├── index.html              ← الصفحة الرئيسية (SPA كامل مع Supabase)
├── vercel.json             ← إعداد Vercel للنشر
├── setup.sql               ← SQL لإعداد Supabase كاملاً
├── README.md
│
├── pages/
│   └── auth.html           ← صفحة تسجيل الدخول OTP
│
├── js/
│   ├── supabaseClient.js   ← إعداد Supabase (المفاتيح هنا)
│   ├── auth.js             ← المصادقة OTP
│   ├── assessments.js      ← إدارة القياسات CRUD
│   ├── questions.js        ← بنك الأسئلة CRUD
│   ├── test.js             ← منطق الاختبار والجلسات
│   ├── reports.js          ← التقارير والرسوم البيانية
│   └── utils.js            ← أدوات مشتركة
│
└── css/
    └── output.css          ← (اختياري — الأنماط في index.html)
```

---

## 🚀 النشر على Vercel (مجاني)

### الخطوة 1 — GitHub
```bash
# أنشئ مستودعاً في GitHub وارفع الملفات
git init
git add .
git commit -m "init: SecureAware platform"
git push origin main
```

### الخطوة 2 — Vercel
1. اذهب إلى [vercel.com](https://vercel.com) وسجّل دخول
2. اضغط **"Add New → Project"**
3. اختر مستودعك من GitHub
4. اضغط **Deploy** — سيتم النشر تلقائياً!

### الخطوة 3 — إضافة Domain الخاص بـ Supabase
في Supabase: **Authentication → URL Configuration**
- أضف **Site URL**: `https://your-project.vercel.app`
- أضف في **Redirect URLs**: `https://your-project.vercel.app`

---

## ⚙️ إعداد Supabase (خطوة بخطوة)

### 1. إنشاء الجداول
- اذهب إلى: `Supabase → SQL Editor → New Query`
- انسخ كامل محتوى ملف `setup.sql` والصقه
- اضغط **Run**

### 2. تفعيل Email OTP
- اذهب إلى: `Authentication → Email → Enable Email OTP`
- ✅ تأكد أن "Confirm email" **مُفعّل**

### 3. تعيين نفسك كـ Admin ✅

**هذه هي الطريقة الصحيحة:**

1. سجّل دخولك أولاً عبر المنصة ببريدك
2. اذهب إلى: `Supabase → SQL Editor`
3. شغّل هذا الأمر (استبدل البريد):

```sql
UPDATE profiles
SET role = 'admin'
WHERE user_id = (
  SELECT id FROM auth.users
  WHERE email = 'your-email@domain.com'
);
```

4. للتحقق:
```sql
SELECT user_id, role, full_name FROM profiles;
```

### 4. مفاتيح Supabase
الموجودة في: `Supabase → Settings → API`

في ملف `js/supabaseClient.js`:
```javascript
const SUPABASE_URL     = 'https://YOUR-PROJECT.supabase.co'
const SUPABASE_ANON_KEY = 'YOUR-ANON-KEY'
```

---

## 🖥 التشغيل المحلي (Windows)

```bash
# خيار 1: VS Code + Live Server
# انقر يمين على index.html → Open with Live Server

# خيار 2: Python
python -m http.server 8080
# ثم افتح: http://localhost:8080

# خيار 3: Node.js
npx serve .
```

⚠️ **مهم:** يجب تشغيله عبر خادم HTTP، **لا يعمل** بفتح الملف مباشرة (`file://`) بسبب ES modules.

---

## 👥 الأدوار والصلاحيات

| الدور | الصلاحيات |
|-------|-----------|
| `user` | تأدية الاختبارات + مشاهدة نتائجه فقط |
| `admin` | إدارة القياسات + الأسئلة + التقارير الكاملة |

---

## 📊 ميزات النظام

- ✅ تسجيل دخول بـ Email OTP عبر Supabase Auth
- ✅ قياسات متعددة مستقلة مع CRUD كامل
- ✅ بنك أسئلة ديناميكي (4-5 خيارات)
- ✅ حفظ كل إجابة فورياً في Supabase
- ✅ مؤقت تنازلي مع تحذيرات ملونة
- ✅ تفسيرات صح/خطأ مع ألوان
- ✅ لوحة تقارير مع Chart.js (Bar + Radar)
- ✅ تصدير CSV
- ✅ دعم كامل RTL عربي
- ✅ RLS كامل على Supabase
- ✅ Trigger تلقائي لإنشاء الـ profile
- ✅ جاهز للنشر على Vercel

---

## 🛠 التقنيات

- **HTML5 + Vanilla JS** (ES Modules)
- **Supabase** (Auth OTP + Database + RLS)
- **Chart.js 4** (الرسوم البيانية)
- **IBM Plex Sans Arabic** (الخط)
- **Vercel** (الاستضافة المجانية)

---

## ❓ مشاكل شائعة

**مشكلة: "لا يمكن تسجيل الدخول"**
→ تأكد أن Site URL في Supabase يطابق رابط موقعك (localhost أو Vercel URL)

**مشكلة: "لا تظهر لوحة الإدارة"**
→ تأكد من تنفيذ أمر UPDATE على جدول profiles لتعيين role = 'admin'

**مشكلة: "خطأ CORS عند التشغيل المحلي"**
→ أضف `http://localhost:8080` في Supabase → Authentication → Redirect URLs
