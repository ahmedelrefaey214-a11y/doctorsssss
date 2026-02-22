export const SPECIALIZATIONS = [
  { key: 'cardiology', nameAr: 'أمراض القلب', nameEn: 'Cardiology' },
  { key: 'dermatology', nameAr: 'الجلدية', nameEn: 'Dermatology' },
  { key: 'neurology', nameAr: 'المخ والأعصاب', nameEn: 'Neurology' },
  { key: 'orthopedics', nameAr: 'العظام', nameEn: 'Orthopedics' },
  { key: 'pediatrics', nameAr: 'الأطفال', nameEn: 'Pediatrics' },
  { key: 'ophthalmology', nameAr: 'العيون', nameEn: 'Ophthalmology' },
  { key: 'dentistry', nameAr: 'الأسنان', nameEn: 'Dentistry' },
  { key: 'psychiatry', nameAr: 'الطب النفسي', nameEn: 'Psychiatry' },
  { key: 'internal_medicine', nameAr: 'الباطنة', nameEn: 'Internal Medicine' },
  { key: 'obstetrics_gynecology', nameAr: 'النساء والتوليد', nameEn: 'Obstetrics and Gynecology' },
  { key: 'urology', nameAr: 'المسالك البولية', nameEn: 'Urology' },
  { key: 'ear_nose_throat', nameAr: 'الأنف والأذن والحنجرة', nameEn: 'ENT' },
  { key: 'general_surgery', nameAr: 'الجراحة العامة', nameEn: 'General Surgery' },
  { key: 'physiotherapy', nameAr: 'العلاج الطبيعي', nameEn: 'Physiotherapy' },
  { key: 'nutrition', nameAr: 'التغذية', nameEn: 'Nutrition' },
  { key: 'oncology', nameAr: 'الأورام', nameEn: 'Oncology' },
  { key: 'radiology', nameAr: 'الأشعة', nameEn: 'Radiology' },
  { key: 'anesthesia', nameAr: 'التخدير', nameEn: 'Anesthesia' },
  { key: 'chest_respiratory', nameAr: 'الصدر والجهاز التنفسي', nameEn: 'Chest and Respiratory' },
  { key: 'liver_gastrointestinal', nameAr: 'الكبد والجهاز الهضمي', nameEn: 'Liver and Gastrointestinal' },
  { key: 'nephrology', nameAr: 'الكلى', nameEn: 'Nephrology' }
];

export const getSpecializationEn = (specializationAr: string): string => {
  const spec = SPECIALIZATIONS.find(s => s.nameAr === specializationAr);
  return spec?.nameEn || specializationAr;
};

export const getSpecializationAr = (specializationEn: string): string => {
  const spec = SPECIALIZATIONS.find(s => s.nameEn === specializationEn);
  return spec?.nameAr || specializationEn;
};

export const getSpecializationByKey = (key: string): { nameAr: string; nameEn: string } | undefined => {
  return SPECIALIZATIONS.find(s => s.key === key);
};
