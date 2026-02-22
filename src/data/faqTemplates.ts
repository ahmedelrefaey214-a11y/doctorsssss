export interface FAQTemplate {
  id: string;
  questionAr: string;
  questionEn: string;
  answerAr: string;
  answerEn: string;
  specializations?: string[];
  placeholders: string[];
}

export const faqTemplates: FAQTemplate[] = [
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
  {
    id: 'gynecology-services',
    questionAr: 'ما هي الخدمات التي يقدمها د. [DOCTOR_NAME_AR] في مجال النساء والتوليد؟',
    questionEn: 'What gynecology services does Dr. [DOCTOR_NAME_EN] provide?',
    answerAr: 'د. [DOCTOR_NAME_AR] متخصص في النساء والتوليد ويقدم خدمات متنوعة تشمل متابعة الحمل، الولادة، علاج العقم، وجراحات النساء.',
    answerEn: 'Dr. [DOCTOR_NAME_EN] specializes in gynecology and obstetrics, providing services including pregnancy care, delivery, infertility treatment, and gynecological surgeries.',
    specializations: ['gynecology', 'obstetrics'],
    placeholders: ['DOCTOR_NAME_AR', 'DOCTOR_NAME_EN'],
  },
  {
    id: 'cardiology-services',
    questionAr: 'ما هي خدمات القلب التي يقدمها د. [DOCTOR_NAME_AR]؟',
    questionEn: 'What cardiology services does Dr. [DOCTOR_NAME_EN] provide?',
    answerAr: 'د. [DOCTOR_NAME_AR] متخصص في أمراض القلب ويقدم خدمات تشمل تخطيط القلب، الإيكو، قسطرة القلب، ومتابعة أمراض القلب المزمنة.',
    answerEn: 'Dr. [DOCTOR_NAME_EN] specializes in cardiology, providing ECG, echocardiography, cardiac catheterization, and chronic heart disease management.',
    specializations: ['cardiology'],
    placeholders: ['DOCTOR_NAME_AR', 'DOCTOR_NAME_EN'],
  },
  {
    id: 'pediatrics-services',
    questionAr: 'هل د. [DOCTOR_NAME_AR] متخصص في طب الأطفال؟',
    questionEn: 'Is Dr. [DOCTOR_NAME_EN] specialized in pediatrics?',
    answerAr: 'نعم، د. [DOCTOR_NAME_AR] متخصص في طب الأطفال ولديه خبرة [EXPERIENCE] سنة في رعاية الأطفال من حديثي الولادة حتى سن المراهقة.',
    answerEn: 'Yes, Dr. [DOCTOR_NAME_EN] is specialized in pediatrics with [EXPERIENCE] years of experience caring for children from newborns to adolescents.',
    specializations: ['pediatrics'],
    placeholders: ['DOCTOR_NAME_AR', 'DOCTOR_NAME_EN', 'EXPERIENCE'],
  },
  {
    id: 'dermatology-services',
    questionAr: 'ما هي خدمات الجلدية التي يقدمها د. [DOCTOR_NAME_AR]؟',
    questionEn: 'What dermatology services does Dr. [DOCTOR_NAME_EN] provide?',
    answerAr: 'د. [DOCTOR_NAME_AR] متخصص في الأمراض الجلدية ويقدم خدمات علاج حب الشباب، الأكزيما، الصدفية، والليزر التجميلي.',
    answerEn: 'Dr. [DOCTOR_NAME_EN] specializes in dermatology, providing acne treatment, eczema, psoriasis, and cosmetic laser services.',
    specializations: ['dermatology'],
    placeholders: ['DOCTOR_NAME_AR', 'DOCTOR_NAME_EN'],
  },
  {
    id: 'orthopedics-services',
    questionAr: 'ما هي خدمات العظام التي يقدمها د. [DOCTOR_NAME_AR]؟',
    questionEn: 'What orthopedic services does Dr. [DOCTOR_NAME_EN] provide?',
    answerAr: 'د. [DOCTOR_NAME_AR] متخصص في جراحة العظام ويقدم خدمات علاج الكسور، جراحات المفاصل، وعلاج آلام الظهر والرقبة.',
    answerEn: 'Dr. [DOCTOR_NAME_EN] specializes in orthopedic surgery, providing fracture treatment, joint surgeries, and back and neck pain management.',
    specializations: ['orthopedics'],
    placeholders: ['DOCTOR_NAME_AR', 'DOCTOR_NAME_EN'],
  },
  {
    id: 'dentistry-services',
    questionAr: 'ما هي خدمات الأسنان التي يقدمها د. [DOCTOR_NAME_AR]؟',
    questionEn: 'What dental services does Dr. [DOCTOR_NAME_EN] provide?',
    answerAr: 'د. [DOCTOR_NAME_AR] متخصص في طب الأسنان ويقدم خدمات الحشو، التنظيف، التبييض، التقويم، وزراعة الأسنان.',
    answerEn: 'Dr. [DOCTOR_NAME_EN] specializes in dentistry, providing fillings, cleaning, whitening, orthodontics, and dental implants.',
    specializations: ['dentistry'],
    placeholders: ['DOCTOR_NAME_AR', 'DOCTOR_NAME_EN'],
  },
];
