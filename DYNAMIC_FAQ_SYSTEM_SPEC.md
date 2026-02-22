# Dynamic FAQ System for Doctor Profiles - Complete Implementation Guide

## 🎯 Overview
Automatically generate and display relevant FAQs on each doctor's profile page using dynamic placeholders and structured data for SEO.

---

## 📁 File Structure

```
src/
├── services/
│   └── faqService.ts (To create)
├── components/
│   ├── DoctorFAQ.tsx (To create)
│   └── FAQItem.tsx (To create)
├── data/
│   └── faqTemplates.ts (To create)
└── pages/
    └── DoctorProfile.tsx (Update to include FAQ)
```

---

## 🔧 Implementation Steps

### Step 1: Create FAQ Templates Data

File: `src/data/faqTemplates.ts`

```typescript
export interface FAQTemplate {
  id: string;
  questionAr: string;
  questionEn: string;
  answerAr: string;
  answerEn: string;
  specializations?: string[]; // If empty, applies to all
  placeholders: string[]; // List of placeholders used
}

export const faqTemplates: FAQTemplate[] = [
  // General Questions (All Specializations)
  {
    id: 'best-doctor-city',
    questionAr: 'من هو أفضل [SPECIALTY_AR] في [CITY_AR]؟',
    questionEn: 'Who is the best [SPECIALTY_EN] in [CITY_EN]?',
    answerAr: 'د. [DOCTOR_NAME_AR] هو واحد من أفضل [SPECIALTY_AR] في [CITY_AR] ولديه خبرة [EXPERIENCE] سنة في المجال. يتميز بـ [RATING] نجوم من تقييمات المرضى.',
    answerEn: 'Dr. [DOCTOR_NAME_EN] is one of the best [SPECIALTY_EN] in [CITY_EN] with [EXPERIENCE] years of experience. Rated [RATING] stars by patients.',
    placeholders: ['DOCTOR_NAME_AR', 'DOCTOR_NAME_EN', 'SPECIALTY_AR', 'SPECIALTY_EN', 'CITY_AR', 'CITY_EN', 'EXPERIENCE', 'RATING'],
  },
  {
    id: 'consultation-price',
    questionAr: 'كم سعر الكشف عند د. [DOCTOR_NAME_AR]؟',
    questionEn: 'What is the consultation fee for Dr. [DOCTOR_NAME_EN]?',
    answerAr: 'سعر الكشف عند د. [DOCTOR_NAME_AR] هو [PRICE] جنيه مصري. يمكنك حجز موعد مباشرة من خلال المنصة.',
    answerEn: 'The consultation fee for Dr. [DOCTOR_NAME_EN] is [PRICE] EGP. You can book an appointment directly through the platform.',
    placeholders: ['DOCTOR_NAME_AR', 'DOCTOR_NAME_EN', 'PRICE'],
  },
  {
    id: 'clinic-location',
    questionAr: 'أين تقع عيادة د. [DOCTOR_NAME_AR]؟',
    questionEn: 'Where is Dr. [DOCTOR_NAME_EN]\'s clinic located?',
    answerAr: 'عيادة د. [DOCTOR_NAME_AR] تقع في [CLINIC_ADDRESS]. يمكنك الوصول إليها بسهولة في [CITY_AR].',
    answerEn: 'Dr. [DOCTOR_NAME_EN]\'s clinic is located at [CLINIC_ADDRESS] in [CITY_EN].',
    placeholders: ['DOCTOR_NAME_AR', 'DOCTOR_NAME_EN', 'CLINIC_ADDRESS', 'CITY_AR', 'CITY_EN'],
  },
  {
    id: 'experience-years',
    questionAr: 'كم سنة خبرة د. [DOCTOR_NAME_AR]؟',
    questionEn: 'How many years of experience does Dr. [DOCTOR_NAME_EN] have?',
    answerAr: 'د. [DOCTOR_NAME_AR] لديه [EXPERIENCE] سنة من الخبرة في مجال [SPECIALTY_AR] وقد عالج أكثر من [TOTAL_PATIENTS] مريض.',
    answerEn: 'Dr. [DOCTOR_NAME_EN] has [EXPERIENCE] years of experience in [SPECIALTY_EN] and has treated over [TOTAL_PATIENTS] patients.',
    placeholders: ['DOCTOR_NAME_AR', 'DOCTOR_NAME_EN', 'EXPERIENCE', 'SPECIALTY_AR', 'SPECIALTY_EN', 'TOTAL_PATIENTS'],
  },
  {
    id: 'patient-reviews',
    questionAr: 'ما هي تقييمات المرضى لـ د. [DOCTOR_NAME_AR]؟',
    questionEn: 'What are the patient reviews for Dr. [DOCTOR_NAME_EN]?',
    answerAr: 'د. [DOCTOR_NAME_AR] حاصل على تقييم [RATING] نجوم من [TOTAL_REVIEWS] تقييم من المرضى السابقين.',
    answerEn: 'Dr. [DOCTOR_NAME_EN] has a [RATING] star rating from [TOTAL_REVIEWS] patient reviews.',
    placeholders: ['DOCTOR_NAME_AR', 'DOCTOR_NAME_EN', 'RATING', 'TOTAL_REVIEWS'],
  },

  // Gynecology Specific
  {
    id: 'gynecology-services',
    questionAr: 'ما هي الخدمات التي يقدمها د. [DOCTOR_NAME_AR] في مجال النساء والتوليد؟',
    questionEn: 'What gynecology services does Dr. [DOCTOR_NAME_EN] provide?',
    answerAr: 'د. [DOCTOR_NAME_AR] متخصص في النساء والتوليد ويقدم خدمات متنوعة تشمل متابعة الحمل، الولادة، علاج العقم، وجراحات النساء.',
    answerEn: 'Dr. [DOCTOR_NAME_EN] specializes in gynecology and obstetrics, providing services including pregnancy care, delivery, infertility treatment, and gynecological surgeries.',
    specializations: ['gynecology', 'obstetrics'],
    placeholders: ['DOCTOR_NAME_AR', 'DOCTOR_NAME_EN'],
  },

  // Cardiology Specific
  {
    id: 'cardiology-services',
    questionAr: 'ما هي خدمات القلب التي يقدمها د. [DOCTOR_NAME_AR]؟',
    questionEn: 'What cardiology services does Dr. [DOCTOR_NAME_EN] provide?',
    answerAr: 'د. [DOCTOR_NAME_AR] متخصص في أمراض القلب ويقدم خدمات تشمل تخطيط القلب، الإيكو، قسطرة القلب، ومتابعة أمراض القلب المزمنة.',
    answerEn: 'Dr. [DOCTOR_NAME_EN] specializes in cardiology, providing ECG, echocardiography, cardiac catheterization, and chronic heart disease management.',
    specializations: ['cardiology'],
    placeholders: ['DOCTOR_NAME_AR', 'DOCTOR_NAME_EN'],
  },

  // Pediatrics Specific
  {
    id: 'pediatrics-services',
    questionAr: 'هل د. [DOCTOR_NAME_AR] متخصص في طب الأطفال؟',
    questionEn: 'Is Dr. [DOCTOR_NAME_EN] specialized in pediatrics?',
    answerAr: 'نعم، د. [DOCTOR_NAME_AR] متخصص في طب الأطفال ولديه خبرة [EXPERIENCE] سنة في رعاية الأطفال من حديثي الولادة حتى سن المراهقة.',
    answerEn: 'Yes, Dr. [DOCTOR_NAME_EN] is specialized in pediatrics with [EXPERIENCE] years of experience caring for children from newborns to adolescents.',
    specializations: ['pediatrics'],
    placeholders: ['DOCTOR_NAME_AR', 'DOCTOR_NAME_EN', 'EXPERIENCE'],
  },

  // Dermatology Specific
  {
    id: 'dermatology-services',
    questionAr: 'ما هي خدمات الجلدية التي يقدمها د. [DOCTOR_NAME_AR]؟',
    questionEn: 'What dermatology services does Dr. [DOCTOR_NAME_EN] provide?',
    answerAr: 'د. [DOCTOR_NAME_AR] متخصص في الأمراض الجلدية ويقدم خدمات علاج حب الشباب، الأكزيما، الصدفية، والليزر التجميلي.',
    answerEn: 'Dr. [DOCTOR_NAME_EN] specializes in dermatology, providing acne treatment, eczema, psoriasis, and cosmetic laser services.',
    specializations: ['dermatology'],
    placeholders: ['DOCTOR_NAME_AR', 'DOCTOR_NAME_EN'],
  },

  // Orthopedics Specific
  {
    id: 'orthopedics-services',
    questionAr: 'ما هي خدمات العظام التي يقدمها د. [DOCTOR_NAME_AR]؟',
    questionEn: 'What orthopedic services does Dr. [DOCTOR_NAME_EN] provide?',
    answerAr: 'د. [DOCTOR_NAME_AR] متخصص في جراحة العظام ويقدم خدمات علاج الكسور، جراحات المفاصل، وعلاج آلام الظهر والرقبة.',
    answerEn: 'Dr. [DOCTOR_NAME_EN] specializes in orthopedic surgery, providing fracture treatment, joint surgeries, and back and neck pain management.',
    specializations: ['orthopedics'],
    placeholders: ['DOCTOR_NAME_AR', 'DOCTOR_NAME_EN'],
  },

  // Dentistry Specific
  {
    id: 'dentistry-services',
    questionAr: 'ما هي خدمات الأسنان التي يقدمها د. [DOCTOR_NAME_AR]؟',
    questionEn: 'What dental services does Dr. [DOCTOR_NAME_EN] provide?',
    answerAr: 'د. [DOCTOR_NAME_AR] متخصص في طب الأسنان ويقدم خدمات الحشو، التنظيف، التبييض، التقويم، وزراعة الأسنان.',
    answerEn: 'Dr. [DOCTOR_NAME_EN] specializes in dentistry, providing fillings, cleaning, whitening, orthodontics, and dental implants.',
    specializations: ['dentistry'],
    placeholders: ['DOCTOR_NAME_AR', 'DOCTOR_NAME_EN'],
  },

  // Ophthalmology Specific
  {
    id: 'ophthalmology-services',
    questionAr: 'ما هي خدمات العيون التي يقدمها د. [DOCTOR_NAME_AR]؟',
    questionEn: 'What ophthalmology services does Dr. [DOCTOR_NAME_EN] provide?',
    answerAr: 'د. [DOCTOR_NAME_AR] متخصص في طب العيون ويقدم خدمات فحص النظر، علاج المياه البيضاء والزرقاء، وجراحات الليزك.',
    answerEn: 'Dr. [DOCTOR_NAME_EN] specializes in ophthalmology, providing eye exams, cataract and glaucoma treatment, and LASIK surgery.',
    specializations: ['ophthalmology'],
    placeholders: ['DOCTOR_NAME_AR', 'DOCTOR_NAME_EN'],
  },

  // ENT Specific
  {
    id: 'ent-services',
    questionAr: 'ما هي خدمات الأنف والأذن والحنجرة التي يقدمها د. [DOCTOR_NAME_AR]؟',
    questionEn: 'What ENT services does Dr. [DOCTOR_NAME_EN] provide?',
    answerAr: 'د. [DOCTOR_NAME_AR] متخصص في الأنف والأذن والحنجرة ويقدم خدمات علاج التهابات الجيوب الأنفية، اللوز، والحساسية.',
    answerEn: 'Dr. [DOCTOR_NAME_EN] specializes in ENT, providing treatment for sinusitis, tonsillitis, and allergies.',
    specializations: ['ent'],
    placeholders: ['DOCTOR_NAME_AR', 'DOCTOR_NAME_EN'],
  },
];
```

### Step 2: Create FAQ Service

File: `src/services/faqService.ts`

```typescript
import { faqTemplates, FAQTemplate } from '@/data/faqTemplates';

export interface DoctorData {
  id: string;
  name: string;
  nameAr: string;
  specialization: string;
  specializationNameAr?: string;
  specializationNameEn?: string;
  governorate: string;
  clinicAddress: string;
  experience: number;
  rating: number;
  totalReviews: number;
  totalPatients: number;
  consultationPrice: number;
}

export interface ProcessedFAQ {
  id: string;
  question: string;
  answer: string;
}

/**
 * Get city name in Arabic
 */
const getCityNameAr = (governorate: string): string => {
  const cityMap: Record<string, string> = {
    'Cairo': 'القاهرة',
    'Giza': 'الجيزة',
    'Alexandria': 'الإسكندرية',
    'Dakahlia': 'الدقهلية',
    'Red Sea': 'البحر الأحمر',
    'Beheira': 'البحيرة',
    'Fayoum': 'الفيوم',
    'Gharbia': 'الغربية',
    'Ismailia': 'الإسماعيلية',
    'Monufia': 'المنوفية',
    'Minya': 'المنيا',
    'Qalyubia': 'القليوبية',
    'New Valley': 'الوادي الجديد',
    'Sharqia': 'الشرقية',
    'Suez': 'السويس',
    'Aswan': 'أسوان',
    'Asyut': 'أسيوط',
    'Beni Suef': 'بني سويف',
    'Port Said': 'بورسعيد',
    'Damietta': 'دمياط',
    'Luxor': 'الأقصر',
    'Qena': 'قنا',
    'Kafr El Sheikh': 'كفر الشيخ',
    'Matrouh': 'مطروح',
    'Sohag': 'سوهاج',
    'North Sinai': 'شمال سيناء',
    'South Sinai': 'جنوب سيناء',
  };
  return cityMap[governorate] || governorate;
};

/**
 * Replace placeholders in text with actual doctor data
 */
const replacePlaceholders = (
  text: string,
  doctor: DoctorData,
  language: 'ar' | 'en'
): string => {
  const placeholders: Record<string, string> = {
    DOCTOR_NAME_AR: doctor.nameAr || doctor.name,
    DOCTOR_NAME_EN: doctor.name,
    SPECIALTY_AR: doctor.specializationNameAr || doctor.specialization,
    SPECIALTY_EN: doctor.specializationNameEn || doctor.specialization,
    CITY_AR: getCityNameAr(doctor.governorate),
    CITY_EN: doctor.governorate,
    EXPERIENCE: doctor.experience.toString(),
    RATING: doctor.rating.toFixed(1),
    TOTAL_REVIEWS: doctor.totalReviews.toString(),
    TOTAL_PATIENTS: doctor.totalPatients.toString(),
    PRICE: doctor.consultationPrice.toString(),
    CLINIC_ADDRESS: doctor.clinicAddress,
  };

  let result = text;
  Object.entries(placeholders).forEach(([key, value]) => {
    result = result.replace(new RegExp(`\\[${key}\\]`, 'g'), value);
  });

  return result;
};

/**
 * Generate FAQs for a specific doctor
 */
export const generateDoctorFAQs = (
  doctor: DoctorData,
  language: 'ar' | 'en'
): ProcessedFAQ[] => {
  // Filter templates relevant to this doctor's specialization
  const relevantTemplates = faqTemplates.filter(template => {
    if (!template.specializations || template.specializations.length === 0) {
      return true; // General questions apply to all
    }
    return template.specializations.includes(doctor.specialization.toLowerCase());
  });

  // Process templates and replace placeholders
  return relevantTemplates.map(template => ({
    id: template.id,
    question: replacePlaceholders(
      language === 'ar' ? template.questionAr : template.questionEn,
      doctor,
      language
    ),
    answer: replacePlaceholders(
      language === 'ar' ? template.answerAr : template.answerEn,
      doctor,
      language
    ),
  }));
};

/**
 * Generate FAQ Schema for SEO (JSON-LD)
 */
export const generateFAQSchema = (faqs: ProcessedFAQ[]): string => {
  const schema = {
    '@context': 'https://schema.org',
    '@type': 'FAQPage',
    mainEntity: faqs.map(faq => ({
      '@type': 'Question',
      name: faq.question,
      acceptedAnswer: {
        '@type': 'Answer',
        text: faq.answer,
      },
    })),
  };

  return JSON.stringify(schema);
};
```

### Step 3: Create FAQ Item Component

File: `src/components/FAQItem.tsx`

```typescript
import { useState } from 'react';
import { ChevronDown, ChevronUp } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';

interface Props {
  question: string;
  answer: string;
  isOpen: boolean;
  onToggle: () => void;
}

export const FAQItem = ({ question, answer, isOpen, onToggle }: Props) => {
  return (
    <div className="border-2 border-slate-200 rounded-xl overflow-hidden hover:border-blue-300 transition-all">
      <button
        onClick={onToggle}
        className="w-full flex items-center justify-between p-4 md:p-5 text-left hover:bg-slate-50 transition-colors"
      >
        <span className="font-bold text-sm md:text-base text-slate-900 flex-1 pr-4">
          {question}
        </span>
        <div className="flex-shrink-0">
          {isOpen ? (
            <ChevronUp className="text-blue-600" size={20} />
          ) : (
            <ChevronDown className="text-slate-400" size={20} />
          )}
        </div>
      </button>

      <AnimatePresence>
        {isOpen && (
          <motion.div
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: 'auto', opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            transition={{ duration: 0.3 }}
            className="overflow-hidden"
          >
            <div className="p-4 md:p-5 pt-0 text-sm md:text-base text-slate-700 leading-relaxed">
              {answer}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};
```

### Step 4: Create Doctor FAQ Component

File: `src/components/DoctorFAQ.tsx`

```typescript
import { useState, useEffect } from 'react';
import { useLanguage } from '@/contexts/LanguageContext';
import { generateDoctorFAQs, generateFAQSchema, ProcessedFAQ, DoctorData } from '@/services/faqService';
import { FAQItem } from './FAQItem';
import { HelpCircle } from 'lucide-react';
import { Helmet } from 'react-helmet-async';

interface Props {
  doctor: DoctorData;
}

export const DoctorFAQ = ({ doctor }: Props) => {
  const { language } = useLanguage();
  const [faqs, setFaqs] = useState<ProcessedFAQ[]>([]);
  const [openIndex, setOpenIndex] = useState<number | null>(0); // First item open by default
  const [faqSchema, setFaqSchema] = useState<string>('');

  useEffect(() => {
    const generatedFAQs = generateDoctorFAQs(doctor, language as 'ar' | 'en');
    setFaqs(generatedFAQs);
    setFaqSchema(generateFAQSchema(generatedFAQs));
  }, [doctor, language]);

  const handleToggle = (index: number) => {
    setOpenIndex(openIndex === index ? null : index);
  };

  if (faqs.length === 0) return null;

  return (
    <>
      {/* SEO Schema */}
      <Helmet>
        <script type="application/ld+json">{faqSchema}</script>
      </Helmet>

      {/* FAQ Section */}
      <div className="bg-gradient-to-br from-blue-50 via-white to-purple-50 rounded-2xl md:rounded-3xl p-6 md:p-8 border-2 border-blue-100">
        {/* Header */}
        <div className="flex items-center gap-3 mb-6">
          <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-blue-500 to-purple-600 flex items-center justify-center">
            <HelpCircle className="text-white" size={24} />
          </div>
          <div>
            <h2 className="text-xl md:text-2xl font-black text-slate-900">
              {language === 'ar' ? 'الأسئلة الشائعة' : 'Frequently Asked Questions'}
            </h2>
            <p className="text-sm text-slate-600">
              {language === 'ar' 
                ? `أسئلة شائعة عن د. ${doctor.nameAr || doctor.name}`
                : `Commo