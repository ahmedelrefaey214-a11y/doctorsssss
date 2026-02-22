# دليل إعداد Brevo للبريد الإلكتروني

## الخطوات المطلوبة

### 1️⃣ إنشاء حساب Brevo (مجاني)

1. اذهب إلى: https://app.brevo.com/account/register
2. سجل حساب جديد (مجاني - 300 بريد يومياً)
3. فعّل حسابك من البريد الإلكتروني

### 2️⃣ الحصول على API Key

1. بعد تسجيل الدخول، اذهب إلى: https://app.brevo.com/settings/keys/api
2. اضغط على "Create a new API key"
3. أدخل اسم للـ API Key (مثل: "Health Connect")
4. انسخ الـ API Key (ستظهر مرة واحدة فقط!)

### 3️⃣ إعداد البريد الإلكتروني المرسل

1. اذهب إلى: https://app.brevo.com/senders
2. اضغط "Add a new sender"
3. أدخل:
   - الاسم: Health Connect
   - البريد الإلكتروني: noreply@yourdomain.com (أو أي بريد تملكه)
4. فعّل البريد من خلال الرابط المرسل

### 4️⃣ إضافة المفاتيح في المشروع

1. أنشئ ملف `.env` في جذر المشروع
2. أضف المفاتيح التالية:

```env
VITE_BREVO_API_KEY=xkeysib-xxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxx
VITE_SENDER_EMAIL=noreply@yourdomain.com
VITE_SENDER_NAME=Health Connect
```

3. احفظ الملف

### 5️⃣ إعادة تشغيل السيرفر

```bash
npm run dev
```

## اختبار الإعداد

1. افتح صفحة طبيب
2. احجز موعد كضيف
3. تحقق من:
   - ✅ تم إنشاء الحجز بنجاح
   - ✅ وصل بريد إلكتروني للطبيب
   - ✅ لا توجد أخطاء في Console

## الحد المجاني

- 300 بريد إلكتروني يومياً
- غير محدود من المستلمين
- تقارير مفصلة
- دعم فني

## الترقية (اختياري)

إذا احتجت أكثر من 300 بريد يومياً:
- https://app.brevo.com/settings/plan

## استكشاف الأخطاء

### خطأ: "Invalid API Key"
- تأكد من نسخ الـ API Key بشكل صحيح
- تأكد من عدم وجود مسافات في البداية أو النهاية
- تأكد من أن الـ API Key نشط في لوحة التحكم

### خطأ: "Sender not verified"
- تأكد من تفعيل البريد المرسل من لوحة التحكم
- افتح البريد المرسل من Brevo وفعّل الرابط

### لا يصل البريد
- تحقق من مجلد Spam
- تحقق من صحة بريد الطبيب في قاعدة البيانات
- راجع السجلات في: https://app.brevo.com/log

## الدعم

- التوثيق الرسمي: https://developers.brevo.com/
- الدعم الفني: https://help.brevo.com/
