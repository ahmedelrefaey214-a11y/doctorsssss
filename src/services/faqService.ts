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

const getSpecializationNameAr = (specialization: string): string => {
  const specializationMap: Record<string, string> = {
    'Ophthalmology': 'طب العيون',
    'Cardiology': 'أمراض القلب',
    'Dermatology': 'الأمراض الجلدية',
    'Pediatrics': 'طب الأطفال',
    'Orthopedics': 'جراحة العظام',
    'Neurology': 'طب الأعصاب',
    'Psychiatry': 'الطب النفسي',
    'General Surgery': 'الجراحة العامة',
    'Internal Medicine': 'الباطنة',
    'Obstetrics and Gynecology': 'النساء والتوليد',
    'ENT': 'الأنف والأذن والحنجرة',
    'Urology': 'المسالك البولية',
    'Dentistry': 'طب الأسنان',
    'Radiology': 'الأشعة',
    'Anesthesiology': 'التخدير',
    'Emergency Medicine': 'طب الطوارئ',
    'Family Medicine': 'طب الأسرة',
    'Oncology': 'الأورام',
    'Endocrinology': 'الغدد الصماء',
    'Rheumatology': 'أمراض الروماتيزم',
    'Nephrology': 'أمراض الكلى',
    'Pulmonology': 'أمراض الصدر',
    'Gastroenterology': 'الجهاز الهضمي',
    'Hematology': 'أمراض الدم',
    'Infectious Diseases': 'الأمراض المعدية',
    'Allergy and Immunology': 'الحساسية والمناعة',
    'Physical Medicine': 'الطب الطبيعي',
    'Physiotherapy': 'العلاج الطبيعي',
    'Plastic Surgery': 'جراحة التجميل',
    'Vascular Surgery': 'جراحة الأوعية الدموية',
    'Thoracic Surgery': 'جراحة الصدر'
  };
  return specializationMap[specialization] || specialization;
};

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
    'القاهرة': 'القاهرة',
    'الجيزة': 'الجيزة',
    'الإسكندرية': 'الإسكندرية',
  };
  return cityMap[governorate] || governorate;
};

const replacePlaceholders = (
  text: string,
  doctor: DoctorData,
  language: 'ar' | 'en'
): string => {
  const placeholders: Record<string, string> = {
    DOCTOR_NAME_AR: doctor.nameAr || doctor.name,
    DOCTOR_NAME_EN: doctor.name,
    SPECIALTY_AR: doctor.specializationNameAr || getSpecializationNameAr(doctor.specialization),
    SPECIALTY_EN: doctor.specializationNameEn || doctor.specialization,
    CITY_AR: getCityNameAr(doctor.governorate),
    CITY_EN: doctor.governorate,
    EXPERIENCE: doctor.experience?.toString() || '0',
    RATING: doctor.rating?.toFixed(1) || '0.0',
    TOTAL_REVIEWS: doctor.totalReviews?.toString() || '0',
    TOTAL_PATIENTS: doctor.totalPatients?.toString() || '0',
    PRICE: doctor.consultationPrice?.toString() || '0',
    CLINIC_ADDRESS: doctor.clinicAddress || '',
  };

  let result = text;
  Object.entries(placeholders).forEach(([key, value]) => {
    result = result.replace(new RegExp(`\\[${key}\\]`, 'g'), value);
  });

  return result;
};

export const generateDoctorFAQs = (
  doctor: DoctorData,
  language: 'ar' | 'en'
): ProcessedFAQ[] => {
  const relevantTemplates = faqTemplates.filter(template => {
    if (!template.specializations || template.specializations.length === 0) {
      return true;
    }
    return template.specializations.includes(doctor.specialization.toLowerCase());
  });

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
