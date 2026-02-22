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
  const [openIndex, setOpenIndex] = useState<number | null>(0);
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
      <Helmet>
        <script type="application/ld+json">{faqSchema}</script>
      </Helmet>

      <div className="bg-gradient-to-br from-blue-50 via-white to-purple-50 rounded-2xl md:rounded-3xl p-6 md:p-8 border-2 border-blue-100">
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
                : `Common questions about Dr. ${doctor.name}`
              }
            </p>
          </div>
        </div>

        <div className="space-y-3">
          {faqs.map((faq, index) => (
            <FAQItem
              key={faq.id}
              question={faq.question}
              answer={faq.answer}
              isOpen={openIndex === index}
              onToggle={() => handleToggle(index)}
            />
          ))}
        </div>
      </div>
    </>
  );
};
