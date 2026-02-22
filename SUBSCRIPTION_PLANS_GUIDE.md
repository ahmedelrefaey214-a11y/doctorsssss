# دليل صفحة إدارة خطط الاشتراك
# Subscription Plans Management Guide

## ✅ تم التنفيذ بنجاح!

تم إنشاء صفحة إدارة خطط الاشتراك بالتصميم المطلوب مع جميع المميزات.

---

## 🎨 المميزات المُنفذة | Implemented Features

### 1️⃣ اسم الخطة | Plan Name
- ✅ حقل اسم الخطة (عربي) - إجباري
- ✅ حقل اسم الخطة (إنجليزي) - إجباري
- ✅ دعم كامل للغتين (RTL/LTR)

### 2️⃣ لون الخطة | Plan Color
- ✅ Color Picker لاختيار اللون
- ✅ عرض الكود اللوني (Hex Code)
- ✅ زر معاينة لعرض الكارت قبل الحفظ
- ✅ اللون يظهر في كارت العرض

### 3️⃣ خيارات المدة والسعر | Duration & Price Options
- ✅ Dropdown لاختيار المدة:
  - شهر واحد (30 يوم)
  - 6 شهور (180 يوم)
  - سنة (365 يوم)
- ✅ حقل إدخال السعر بالجنيه المصري
- ✅ زر "إضافة خيار سعر آخر"
- ✅ إمكانية إضافة أكثر من مدة وسعر
- ✅ إمكانية حذف أي مدة قبل الحفظ
- ✅ تخزين المدد والأسعار في Array

### 4️⃣ نوع التوثيق | Verification Type
- ✅ Radio Selection (اختيار واحد فقط)
- ✅ الخيارات:
  - بدون توثيق
  - 🔵 شارة التوثيق الزرقاء (توثيق قياسي)
  - 🟡 شارة التوثيق الذهبية (توثيق مميز)
- ✅ عند اختيار نوع يتم تعطيل الآخر تلقائياً
- ✅ حفظ نوع التوثيق في بيانات الخطة

### 5️⃣ الأزرار | Buttons
- ✅ زر "إلغاء" - يغلق النموذج بدون حفظ
- ✅ زر "حفظ" - يحفظ البيانات في Firebase
- ✅ التحقق من الحقول الإلزامية
- ✅ رسائل نجاح/خطأ

---

## 📊 هيكل البيانات | Data Structure

### في Firebase Collection: `subscriptionPlansNew`

```typescript
{
  nameAr: string;           // اسم الخطة بالعربي
  nameEn: string;           // اسم الخطة بالإنجليزي
  color: string;            // لون الخطة (Hex)
  pricingOptions: [         // خيارات المدة والسعر
    {
      duration: number;      // المدة بالأيام
      durationLabel: string; // تسمية المدة
      price: number;         // السعر بالجنيه
    }
  ];
  badgeType: 'none' | 'blue' | 'gold';  // نوع التوثيق
  status: 'active' | 'inactive';        // حالة الخطة
  createdAt: Timestamp;
  updatedAt: Timestamp;
}
```

---

## 🎯 كيفية الاستخدام | How to Use

### إنشاء خطة جديدة:
1. اضغط على زر "إنشاء خطة جديدة"
2. أدخل اسم الخطة بالعربي والإنجليزي
3. اختر لون الخطة
4. أضف خيارات المدة والسعر:
   - اختر المدة من القائمة
   - أدخل السعر
   - اضغط "إضافة خيار"
   - كرر لإضافة خيارات أخرى
5. اختر نوع التوثيق (اختياري)
6. اضغط "معاينة" لرؤية الكارت
7. اضغط "حفظ"

### تعديل خطة:
1. مرر الماوس على الكارت
2. اضغط على أيقونة التعديل ✏️
3. عدّل البيانات
4. اضغط "حفظ"

### حذف خطة:
1. مرر الماوس على الكارت
2. اضغط على أيقونة الحذف 🗑️
3. أكد الحذف

---

## 🎨 التصميم | Design

### الألوان المستخدمة:
- **Primary**: Blue (#3b82f6)
- **Success**: Green (#10b981)
- **Warning**: Yellow (#f59e0b)
- **Danger**: Red (#ef4444)

### الأيقونات:
- 📦 Package - للخطط
- 🔵 BadgeCheck - للتوثيق الأزرق
- 🟡 Award - للتوثيق الذهبي
- 📅 Calendar - للمدة
- ✏️ Edit - للتعديل
- 🗑️ Trash - للحذف

---

## 🌍 دعم اللغات | Language Support

### العربية (RTL):
- الاتجاه من اليمين لليسار
- جميع النصوص بالعربية
- الأزرار في المواضع الصحيحة

### English (LTR):
- Left to right direction
- All texts in English
- Proper button positioning

---

## 📱 Responsive Design

- ✅ Desktop: 3 columns grid
- ✅ Tablet: 2 columns grid
- ✅ Mobile: 1 column stack

---

## 🔧 التخصيص | Customization

### إضافة مدة جديدة:
في ملف `SubscriptionPlansNew.tsx`:

```typescript
const durationOptions = [
  { value: 30, labelAr: 'شهر واحد', labelEn: '1 Month' },
  { value: 180, labelAr: '6 شهور', labelEn: '6 Months' },
  { value: 365, labelAr: 'سنة', labelEn: '1 Year' },
  // أضف هنا
  { value: 90, labelAr: '3 شهور', labelEn: '3 Months' },
];
```

### تغيير الألوان الافتراضية:
```typescript
const [formData, setFormData] = useState({
  // ...
  color: '#ec4899', // غيّر هذا اللون
});
```

---

## ✨ مميزات إضافية | Additional Features

1. **معاينة مباشرة**: يمكن معاينة الكارت قبل الحفظ
2. **تحقق من البيانات**: لا يسمح بالحفظ بدون البيانات الإلزامية
3. **رسائل واضحة**: رسائل نجاح/خطأ بالعربي والإنجليزي
4. **Animation**: حركات سلسة عند الفتح/الإغلاق
5. **Hover Effects**: تأثيرات عند المرور بالماوس

---

## 🐛 استكشاف الأخطاء | Troubleshooting

### المشكلة: لا يتم حفظ البيانات
**الحل:**
- تأكد من إدخال الاسم بالعربي والإنجليزي
- تأكد من إضافة خيار سعر واحد على الأقل
- تحقق من Firestore Rules

### المشكلة: اللون لا يظهر
**الحل:**
- تأكد من اختيار لون صحيح من Color Picker
- تحقق من أن القيمة بصيغة Hex (#xxxxxx)

---

## 📞 الدعم | Support

للأسئلة أو المشاكل:
- راجع الكود في `src/pages/SubscriptionPlansNew.tsx`
- تحقق من Firebase Console
- راجع Firestore Rules

---

تم إنشاء هذه الصفحة بواسطة Kiro AI 🤖
Created by Kiro AI 🤖
