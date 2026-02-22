import { useLanguage } from '@/contexts/LanguageContext';
import { Article } from '@/services/articleService';
import { Calendar, Eye, User, ArrowRight, Star } from 'lucide-react';
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { format } from 'date-fns';
import { ar, enUS } from 'date-fns/locale';

interface ArticleCardProps {
  article: Article;
  featured?: boolean;
}

const ArticleCard = ({ article, featured = false }: ArticleCardProps) => {
  const { language, t } = useLanguage();
  
  // Specialization translations
  const specializationTranslations: { [key: string]: string } = {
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
    'Plastic Surgery': 'جراحة التجميل',
    'Vascular Surgery': 'جراحة الأوعية الدموية',
    'Thoracic Surgery': 'جراحة الصدر'
  };
  
  const title = language === 'ar' ? article.titleAr : article.titleEn;
  const excerpt = language === 'ar' ? article.excerptAr : article.excerptEn;
  
  // Get specialization name with fallback translation
  let specializationName = language === 'ar' ? article.specializationNameAr : article.specializationNameEn;
  if (!specializationName && article.specializationNameEn) {
    specializationName = language === 'ar' 
      ? (specializationTranslations[article.specializationNameEn] || article.specializationNameEn)
      : article.specializationNameEn;
  }
  
  const doctorName = language === 'ar' ? (article.doctorNameAr || article.doctorName) : (article.doctorName || article.doctorNameAr);
  
  const publishedDate = article.publishedAt?.toDate ? article.publishedAt.toDate() : new Date();
  const formattedDate = format(publishedDate, 'dd MMM yyyy', { 
    locale: language === 'ar' ? ar : enUS 
  });

  if (featured) {
    return (
      <Link to={`/articles/${article.id}`}>
        <motion.div
          whileHover={{ y: -8, scale: 1.02 }}
          className="group relative bg-gradient-to-br from-white via-blue-50/30 to-purple-50/30 rounded-3xl shadow-xl hover:shadow-2xl transition-all duration-500 overflow-hidden border-2 border-blue-100/50 h-full backdrop-blur-sm"
        >
          {/* Animated Background Gradient */}
          <div className="absolute inset-0 bg-gradient-to-br from-blue-500/5 via-purple-500/5 to-pink-500/5 opacity-0 group-hover:opacity-100 transition-opacity duration-500" />
          
          {/* Featured Badge */}
          <div className="absolute top-4 start-4 z-20">
            <div className="flex items-center gap-2 px-4 py-2 bg-gradient-to-r from-amber-400 via-orange-500 to-red-500 text-white rounded-full text-xs font-bold shadow-lg animate-pulse">
              <Star size={16} fill="currentColor" className="animate-spin-slow" />
              <span className="uppercase tracking-wide">{t('articles.featured')}</span>
            </div>
          </div>

          {/* Cover Image with Overlay */}
          <div className="relative h-72 overflow-hidden">
            <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/30 to-transparent z-10" />
            <img
              src={article.coverImage}
              alt={title}
              className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-110 group-hover:rotate-1"
            />
            
            {/* Floating Specialization Badge on Image */}
            {specializationName && (
              <div className="absolute bottom-4 start-4 z-20">
                <span className="inline-block px-4 py-2 bg-white/95 backdrop-blur-md text-blue-600 rounded-full text-sm font-bold shadow-lg">
                  {specializationName}
                </span>
              </div>
            )}
          </div>

          {/* Content */}
          <div className="relative p-6 z-10">
            {/* Title */}
            <h3 className="text-2xl font-black text-slate-900 mb-3 line-clamp-2 group-hover:text-blue-600 transition-colors leading-tight">
              {title}
            </h3>

            {/* Excerpt */}
            <p className="text-slate-600 text-base mb-5 line-clamp-3 leading-relaxed">
              {excerpt}
            </p>

            {/* Meta Info */}
            <div className="flex items-center justify-between pt-4 border-t-2 border-slate-100">
              <div className="flex items-center gap-4 text-sm text-slate-600">
                {doctorName && (
                  <div className="flex items-center gap-2 font-medium">
                    <div className="w-8 h-8 rounded-full bg-gradient-to-br from-blue-500 to-purple-600 flex items-center justify-center">
                      <User size={16} className="text-white" />
                    </div>
                    <span>{doctorName}</span>
                  </div>
                )}
                <div className="flex items-center gap-2">
                  <Calendar size={16} className="text-blue-500" />
                  <span>{formattedDate}</span>
                </div>
              </div>
              <div className="flex items-center gap-2 px-3 py-1.5 bg-slate-100 rounded-full text-sm font-semibold text-slate-700">
                <Eye size={16} />
                <span>{article.views || 0}</span>
              </div>
            </div>

            {/* Read More Button */}
            <div className="mt-4">
              <div className="flex items-center justify-center gap-2 px-6 py-3 bg-gradient-to-r from-blue-600 to-purple-600 text-white rounded-xl font-bold text-sm group-hover:shadow-lg group-hover:scale-105 transition-all">
                <span>{t('articles.readMore')}</span>
                <ArrowRight size={18} className={`group-hover:translate-x-1 transition-transform ${language === 'ar' ? 'rotate-180' : ''}`} />
              </div>
            </div>
          </div>
        </motion.div>
      </Link>
    );
  }

  return (
    <Link to={`/articles/${article.id}`}>
      <motion.div
        whileHover={{ y: -6 }}
        className="group relative bg-white rounded-2xl shadow-md hover:shadow-2xl transition-all duration-500 overflow-hidden border border-slate-200 hover:border-blue-300 h-full flex flex-col"
      >
        {/* Cover Image */}
        <div className="relative h-52 overflow-hidden bg-gradient-to-br from-slate-100 to-slate-200">
          <img
            src={article.coverImage}
            alt={title}
            className="w-full h-full object-cover transition-all duration-700 group-hover:scale-110 group-hover:brightness-110"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-black/50 via-transparent to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300" />
          
          {/* Specialization Badge */}
          {specializationName && (
            <div className="absolute top-3 start-3">
              <span className="inline-block px-3 py-1.5 bg-white/95 backdrop-blur-sm text-blue-600 rounded-lg text-xs font-bold shadow-md">
                {specializationName}
              </span>
            </div>
          )}
        </div>

        {/* Content */}
        <div className="p-5 flex-1 flex flex-col">
          {/* Title */}
          <h3 className="text-lg font-bold text-slate-900 mb-2 line-clamp-2 group-hover:text-blue-600 transition-colors leading-snug">
            {title}
          </h3>

          {/* Excerpt */}
          <p className="text-slate-600 text-sm mb-4 line-clamp-3 leading-relaxed flex-1">
            {excerpt}
          </p>

          {/* Footer */}
          <div className="flex items-center justify-between pt-3 border-t border-slate-100 mt-auto">
            <div className="flex items-center gap-3 text-xs text-slate-500">
              {doctorName && (
                <div className="flex items-center gap-1.5 font-medium">
                  <div className="w-6 h-6 rounded-full bg-gradient-to-br from-blue-400 to-purple-500 flex items-center justify-center">
                    <User size={12} className="text-white" />
                  </div>
                  <span className="line-clamp-1 max-w-[100px]">{doctorName}</span>
                </div>
              )}
              <div className="flex items-center gap-1">
                <Eye size={14} className="text-slate-400" />
                <span>{article.views || 0}</span>
              </div>
            </div>
            <div className="flex items-center gap-1.5 text-blue-600 font-bold text-sm group-hover:gap-2.5 transition-all">
              <span>{t('articles.readMore')}</span>
              <ArrowRight size={16} className={language === 'ar' ? 'rotate-180' : ''} />
            </div>
          </div>
        </div>
      </motion.div>
    </Link>
  );
};

export default ArticleCard;
