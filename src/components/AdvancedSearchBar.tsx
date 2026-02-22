import { useState, useEffect } from 'react';
import { useLanguage } from '@/contexts/LanguageContext';
import { useNavigate } from 'react-router-dom';
import { Search, Stethoscope, MapPin, User, Loader2 } from 'lucide-react';
import { collection, getDocs } from 'firebase/firestore';
import { db } from '@/config/firebase';
import { motion } from 'framer-motion';

interface AdvancedSearchBarProps {
  onSearch?: (params: SearchParams) => void;
  className?: string;
}

interface SearchParams {
  doctorName: string;
  specialization: string;
  governorate: string;
}

const AdvancedSearchBar = ({ onSearch, className = '' }: AdvancedSearchBarProps) => {
  const { language } = useLanguage();
  const navigate = useNavigate();
  const [loading, setLoading] = useState(false);
  const [specializations, setSpecializations] = useState<any[]>([]);
  
  // Search form state
  const [searchParams, setSearchParams] = useState<SearchParams>({
    doctorName: '',
    specialization: '',
    governorate: ''
  });

  // Egyptian Governorates with translations
  const governorates = [
    { ar: 'القاهرة', en: 'Cairo' },
    { ar: 'الجيزة', en: 'Giza' },
    { ar: 'الإسكندرية', en: 'Alexandria' },
    { ar: 'الدقهلية', en: 'Dakahlia' },
    { ar: 'الشرقية', en: 'Sharqia' },
    { ar: 'القليوبية', en: 'Qalyubia' },
    { ar: 'كفر الشيخ', en: 'Kafr El Sheikh' },
    { ar: 'الغربية', en: 'Gharbia' },
    { ar: 'المنوفية', en: 'Monufia' },
    { ar: 'البحيرة', en: 'Beheira' },
    { ar: 'الإسماعيلية', en: 'Ismailia' },
    { ar: 'بورسعيد', en: 'Port Said' },
    { ar: 'السويس', en: 'Suez' },
    { ar: 'دمياط', en: 'Damietta' },
    { ar: 'الفيوم', en: 'Fayoum' },
    { ar: 'بني سويف', en: 'Beni Suef' },
    { ar: 'المنيا', en: 'Minya' },
    { ar: 'أسيوط', en: 'Asyut' },
    { ar: 'سوهاج', en: 'Sohag' },
    { ar: 'قنا', en: 'Qena' },
    { ar: 'أسوان', en: 'Aswan' },
    { ar: 'الأقصر', en: 'Luxor' },
    { ar: 'البحر الأحمر', en: 'Red Sea' },
    { ar: 'الوادي الجديد', en: 'New Valley' },
    { ar: 'مطروح', en: 'Matrouh' },
    { ar: 'شمال سيناء', en: 'North Sinai' },
    { ar: 'جنوب سيناء', en: 'South Sinai' }
  ];

  // Fetch specializations from Firestore
  useEffect(() => {
    const fetchSpecializations = async () => {
      try {
        const snapshot = await getDocs(collection(db, 'specializations'));
        const specs = snapshot.docs.map(doc => ({
          id: doc.id,
          ...doc.data()
        }));
        setSpecializations(specs);
      } catch (error) {
        console.error('Error fetching specializations:', error);
      }
    };

    fetchSpecializations();
  }, []);

  // Handle search
  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!searchParams.doctorName.trim() && !searchParams.specialization && !searchParams.governorate) {
      return;
    }

    setLoading(true);

    // Build query string
    const queryParams = new URLSearchParams();
    if (searchParams.doctorName.trim()) {
      queryParams.set('q', searchParams.doctorName.trim());
    }
    if (searchParams.specialization) {
      // Find the specialization key instead of sending the name
      const selectedSpec = specializations.find(s => 
        (language === 'ar' ? s.nameAr : s.nameEn) === searchParams.specialization
      );
      if (selectedSpec) {
        queryParams.set('specialization', selectedSpec.key);
      }
    }
    if (searchParams.governorate) {
      queryParams.set('governorate', searchParams.governorate);
    }

    // Navigate to search page or call callback
    if (onSearch) {
      onSearch(searchParams);
      setLoading(false);
    } else {
      navigate(`/doctors?${queryParams.toString()}`);
      setTimeout(() => setLoading(false), 500);
    }
  };

  return (
    <motion.form
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.5 }}
      onSubmit={handleSearch}
      className={`w-full ${className}`}
      dir={language === 'ar' ? 'rtl' : 'ltr'}
    >
      <div className="bg-white/95 backdrop-blur-xl rounded-3xl shadow-2xl border border-slate-200/50 p-4 md:p-6 hover:shadow-3xl transition-all duration-300">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
          
          {/* Doctor Name Input */}
          <motion.div 
            className="relative group"
            whileHover={{ scale: 1.02 }}
            transition={{ duration: 0.2 }}
          >
            <div className={`absolute top-1/2 -translate-y-1/2 ${language === 'ar' ? 'right-3' : 'left-3'} text-slate-400 group-focus-within:text-blue-600 transition-colors`}>
              <User size={16} />
            </div>
            <input
              type="text"
              value={searchParams.doctorName}
              onChange={(e) => setSearchParams({ ...searchParams, doctorName: e.target.value })}
              placeholder={language === 'ar' ? 'اسم الدكتور' : 'Doctor name'}
              className={`w-full ${language === 'ar' ? 'pr-10 pl-3' : 'pl-10 pr-3'} py-3 rounded-2xl border-2 border-slate-200 bg-slate-50/50 focus:bg-white focus:border-blue-500 focus:ring-4 focus:ring-blue-500/10 transition-all outline-none text-xs font-medium placeholder:text-slate-400`}
            />
          </motion.div>

          {/* Specialization Dropdown */}
          <motion.div 
            className="relative group"
            whileHover={{ scale: 1.02 }}
            transition={{ duration: 0.2 }}
          >
            <div className={`absolute top-1/2 -translate-y-1/2 ${language === 'ar' ? 'right-3' : 'left-3'} text-slate-400 group-focus-within:text-purple-600 transition-colors pointer-events-none z-10`}>
              <Stethoscope size={16} />
            </div>
            <select
              value={searchParams.specialization}
              onChange={(e) => setSearchParams({ ...searchParams, specialization: e.target.value })}
              className={`w-full ${language === 'ar' ? 'pr-10 pl-8' : 'pl-10 pr-8'} py-3 rounded-2xl border-2 border-slate-200 bg-slate-50/50 focus:bg-white focus:border-purple-500 focus:ring-4 focus:ring-purple-500/10 transition-all outline-none text-xs font-medium appearance-none cursor-pointer`}
            >
              <option value="">
                {language === 'ar' ? 'التخصص' : 'Select Specialty'}
              </option>
              {specializations.map((spec) => (
                <option key={spec.id} value={language === 'ar' ? spec.nameAr : spec.nameEn}>
                  {language === 'ar' ? spec.nameAr : spec.nameEn}
                </option>
              ))}
            </select>
            <div className={`absolute top-1/2 -translate-y-1/2 ${language === 'ar' ? 'left-3' : 'right-3'} pointer-events-none text-slate-400 group-focus-within:text-purple-600 transition-colors`}>
              <svg className="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
              </svg>
            </div>
          </motion.div>

          {/* Governorate Dropdown */}
          <motion.div 
            className="relative group"
            whileHover={{ scale: 1.02 }}
            transition={{ duration: 0.2 }}
          >
            <div className={`absolute top-1/2 -translate-y-1/2 ${language === 'ar' ? 'right-3' : 'left-3'} text-slate-400 group-focus-within:text-emerald-600 transition-colors pointer-events-none z-10`}>
              <MapPin size={16} />
            </div>
            <select
              value={searchParams.governorate}
              onChange={(e) => setSearchParams({ ...searchParams, governorate: e.target.value })}
              className={`w-full ${language === 'ar' ? 'pr-10 pl-8' : 'pl-10 pr-8'} py-3 rounded-2xl border-2 border-slate-200 bg-slate-50/50 focus:bg-white focus:border-emerald-500 focus:ring-4 focus:ring-emerald-500/10 transition-all outline-none text-xs font-medium appearance-none cursor-pointer`}
            >
              <option value="">
                {language === 'ar' ? 'المحافظة' : 'Select Governorate'}
              </option>
              {governorates.map((gov) => (
                <option key={gov.ar} value={gov.ar}>
                  {language === 'ar' ? gov.ar : gov.en}
                </option>
              ))}
            </select>
            <div className={`absolute top-1/2 -translate-y-1/2 ${language === 'ar' ? 'left-3' : 'right-3'} pointer-events-none text-slate-400 group-focus-within:text-emerald-600 transition-colors`}>
              <svg className="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
              </svg>
            </div>
          </motion.div>

          {/* Search Button */}
          <motion.button
            type="submit"
            disabled={loading}
            whileHover={{ scale: 1.05 }}
            whileTap={{ scale: 0.95 }}
            className="w-full py-3 px-4 bg-gradient-to-r from-red-600 via-red-500 to-rose-600 hover:from-red-700 hover:via-red-600 hover:to-rose-700 text-white rounded-2xl font-bold text-xs transition-all shadow-lg shadow-red-500/30 hover:shadow-xl hover:shadow-red-500/40 disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-1.5 relative overflow-hidden group"
          >
            <div className="absolute inset-0 bg-gradient-to-r from-white/0 via-white/20 to-white/0 translate-x-[-100%] group-hover:translate-x-[100%] transition-transform duration-700"></div>
            {loading ? (
              <>
                <Loader2 size={16} className="animate-spin" />
                <span>{language === 'ar' ? 'جاري البحث...' : 'Searching...'}</span>
              </>
            ) : (
              <>
                <Search size={16} />
                <span>{language === 'ar' ? 'ابحث' : 'Search'}</span>
              </>
            )}
          </motion.button>
        </div>
      </div>
    </motion.form>
  );
};

export default AdvancedSearchBar;
