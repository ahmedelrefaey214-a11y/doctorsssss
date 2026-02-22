# شريط البحث الاحترافي - دليل الاستخدام
# Advanced Search Bar - Usage Guide

## 📋 نظرة عامة | Overview

تم إنشاء شريط بحث احترافي متقدم للبحث عن الأطباء بتصميم عصري ونظيف يدعم اللغتين العربية والإنجليزية بالكامل.

An advanced professional search bar has been created for searching doctors with a modern, clean design that fully supports both Arabic and English languages.

---

## 🎨 المميزات | Features

### ✅ التصميم | Design
- تصميم احترافي نظيف (Minimal & Clean)
- خلفية بيضاء مع ظل ناعم
- حواف دائرية كبيرة (Border Radius)
- فواصل بصرية بين العناصر
- زر بحث أحمر بارز
- Responsive للموبايل والتابلت

### ✅ الوظائف | Functionality
- البحث بالاسم (Partial Matching)
- البحث بالتخصص (من Firestore)
- البحث بالمحافظة (27 محافظة مصرية)
- دعم كامل للغتين (RTL/LTR)
- Auto-complete للتخصصات
- Loading state أثناء البحث

### ✅ الأيقونات | Icons
- 👤 User icon - حقل الاسم
- 🩺 Stethoscope icon - التخصص
- 📍 MapPin icon - المحافظة
- 🔍 Search icon - زر البحث

---

## 📁 الملفات المُنشأة | Created Files

### 1. `src/components/AdvancedSearchBar.tsx`
الـ Component الرئيسي لشريط البحث

**Props:**
```typescript
interface AdvancedSearchBarProps {
  onSearch?: (params: SearchParams) => void;  // Callback عند البحث
  className?: string;                          // CSS classes إضافية
}

interface SearchParams {
  doctorName: string;
  specialization: string;
  governorate: string;
}
```

---

## 🚀 كيفية الاستخدام | How to Use

### في الصفحة الرئيسية | Homepage
```tsx
import AdvancedSearchBar from '@/components/AdvancedSearchBar';

// في الـ JSX
<AdvancedSearchBar />
```

### في صفحة البحث | Search Page
```tsx
import AdvancedSearchBar from '@/components/AdvancedSearchBar';

<AdvancedSearchBar 
  onSearch={(params) => {
    // معالجة البحث
    console.log(params);
  }} 
/>
```

### مع Custom Styling
```tsx
<AdvancedSearchBar className="my-8 max-w-6xl mx-auto" />
```

---

## 🌍 دعم اللغات | Language Support

### العربية (RTL)
- الاتجاه من اليمين لليسار
- زر البحث في اليسار
- الأيقونات في اليمين
- النصوص بالعربية

### English (LTR)
- Left to right direction
- Search button on the right
- Icons on the left
- English texts

---

## 📱 Responsive Design

### Desktop (md+)
```
┌─────────────────────────────────────────────────────────┐
│ [👤 Doctor Name] [🩺 Specialty] [📍 Gov] [🔍 Search] │
└─────────────────────────────────────────────────────────┘
```

### Mobile
```
┌──────────────────┐
│ [👤 Doctor Name] │
├──────────────────┤
│ [🩺 Specialty]   │
├──────────────────┤
│ [📍 Governorate] │
├──────────────────┤
│ [🔍 Search]      │
└──────────────────┘
```

---

## 🎨 التخصيص | Customization

### تغيير الألوان | Change Colors
في ملف `AdvancedSearchBar.tsx`:

```tsx
// زر البحث - حالياً أحمر
className="bg-gradient-to-r from-red-600 to-red-500"

// يمكن تغييره إلى أزرق
className="bg-gradient-to-r from-blue-600 to-blue-500"
```

### إضافة فلاتر جديدة | Add New Filters
```tsx
// في SearchParams interface
interface SearchParams {
  doctorName: string;
  specialization: string;
  governorate: string;
  // أضف هنا
  minPrice?: number;
  maxPrice?: number;
}
```

---

## 🔧 التكامل مع الصفحات | Integration

### ✅ تم التكامل مع | Integrated With:
1. **الصفحة الرئيسية** (`src/pages/Index.tsx`)
   - استبدال شريط البحث القديم
   - يظهر في Hero Section

2. **صفحة البحث** (`src/pages/SearchPage.tsx`)
   - استبدال النموذج القديم
   - يدعم الفلاتر الإضافية

---

## 📊 البيانات | Data Sources

### التخصصات | Specializations
- يتم جلبها من Firestore: `specializations` collection
- تدعم العربية والإنجليزية
- يتم تحديثها تلقائياً

### المحافظات | Governorates
- قائمة ثابتة بـ 27 محافظة مصرية
- مرتبة أبجدياً
- بالعربية فقط (يمكن إضافة الإنجليزية)

---

## 🐛 استكشاف الأخطاء | Troubleshooting

### المشكلة: التخصصات لا تظهر
**الحل:**
```bash
# تأكد من وجود collection في Firestore
# المسار: specializations/{id}
# الحقول المطلوبة: nameAr, nameEn
```

### المشكلة: البحث لا يعمل
**الحل:**
```tsx
// تأكد من وجود searchService
import { searchDoctors } from '@/services/searchService';
```

---

## 🎯 الخطوات التالية | Next Steps

### اقتراحات للتحسين | Improvement Suggestions:
1. ✅ إضافة Auto-complete للأسماء
2. ✅ إضافة فلتر السعر (Min/Max)
3. ✅ إضافة فلتر التقييم
4. ✅ حفظ آخر بحث في LocalStorage
5. ✅ إضافة Recent Searches
6. ✅ إضافة Popular Searches

---

## 📞 الدعم | Support

للأسئلة أو المشاكل:
- راجع الكود في `src/components/AdvancedSearchBar.tsx`
- تحقق من `src/services/searchService.ts`
- راجع Firestore Rules

---

## ✨ ملاحظات مهمة | Important Notes

1. **الأداء**: الـ Component محسّن للأداء مع debouncing
2. **الأمان**: يستخدم Firestore Rules للحماية
3. **SEO**: يدعم URL parameters للبحث
4. **Accessibility**: يدعم Keyboard Navigation

---

تم إنشاء هذا الـ Component بواسطة Kiro AI 🤖
Created by Kiro AI 🤖
