import { useState, useEffect } from 'react';
import { useLanguage } from '@/contexts/LanguageContext';
import { useSearchParams } from 'react-router-dom';
import DoctorCard from '@/components/DoctorCard';
import AdvancedSearchBar from '@/components/AdvancedSearchBar';
import { searchDoctors, SearchResult } from '@/services/searchService';
import { Filter, SlidersHorizontal, X } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';

const SearchPage = () => {
  const { language, t } = useLanguage();
  const [searchParams, setSearchParams] = useSearchParams();
  const [results, setResults] = useState<SearchResult[]>([]);
  const [loading, setLoading] = useState(false);
  const [showFilters, setShowFilters] = useState(false);
  
  // Filters
  const [filters, setFilters] = useState({
    specialization: '',
    governorate: '',
    minPrice: '',
    maxPrice: '',
    minRating: ''
  });

  // Initial search from URL params
  useEffect(() => {
    const query = searchParams.get('q');
    if (query) {
      performSearch(query);
    }
  }, [searchParams]);

  const performSearch = async (searchTerm: string) => {
    setLoading(true);
    
    try {
      const searchResults = await searchDoctors({
        searchTerm,
        language,
        maxResults: 50,
        filters: {
          specialization: filters.specialization || undefined,
          governorate: filters.governorate || undefined,
          minPrice: filters.minPrice ? Number(filters.minPrice) : undefined,
          maxPrice: filters.maxPrice ? Number(filters.maxPrice) : undefined,
          minRating: filters.minRating ? Number(filters.minRating) : undefined
        }
      });
      
      setResults(searchResults);
    } catch (error) {
      console.error('Search error:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleFilterChange = (key: string, value: string) => {
    setFilters(prev => ({ ...prev, [key]: value }));
  };

  const applyFilters = () => {
    const query = searchParams.get('q');
    if (query) {
      performSearch(query);
    }
    setShowFilters(false);
  };

  const clearFilters = () => {
    setFilters({
      specialization: '',
      governorate: '',
      minPrice: '',
      maxPrice: '',
      minRating: ''
    });
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 to-slate-100 py-6 md:py-12 px-4" dir={language === 'ar' ? 'rtl' : 'ltr'}>
      <div className="max-w-7xl mx-auto">
        {/* Header */}
        <div className="mb-6 md:mb-8">
          <h1 className="text-2xl md:text-4xl font-black text-slate-900 mb-2">
            {language === 'ar' ? 'ابحث عن طبيبك' : 'Find Your Doctor'}
          </h1>
          <p className="text-slate-600">
            {language === 'ar' 
              ? 'ابحث عن أفضل الأطباء في تخصصك'
              : 'Search for the best doctors in your specialty'}
          </p>
        </div>

        {/* Advanced Search Bar */}
        <div className="mb-6">
          <AdvancedSearchBar onSearch={(params) => {
            performSearch(params.doctorName || params.specialization || params.governorate);
            setFilters({
              ...filters,
              specialization: params.specialization,
              governorate: params.governorate
            });
          }} />
        </div>

        {/* Filters Button */}
        <div className="flex items-center justify-between mb-6">
          <div className="text-sm text-slate-600">
            {results.length > 0 && (
              <span>
                {language === 'ar' ? 'وجدنا' : 'Found'} <span className="font-bold text-slate-900">{results.length}</span> {language === 'ar' ? 'طبيب' : 'doctors'}
              </span>
            )}
          </div>
          
          <button
            onClick={() => setShowFilters(!showFilters)}
            className="flex items-center gap-2 px-4 py-2 bg-white border-2 border-slate-200 rounded-lg hover:border-blue-500 transition-all"
          >
            <SlidersHorizontal size={18} />
            <span className="font-bold text-sm">{language === 'ar' ? 'فلاتر' : 'Filters'}</span>
          </button>
        </div>

        {/* Filters Panel */}
        <AnimatePresence>
          {showFilters && (
            <motion.div
              initial={{ opacity: 0, height: 0 }}
              animate={{ opacity: 1, height: 'auto' }}
              exit={{ opacity: 0, height: 0 }}
              className="mb-6 overflow-hidden"
            >
              <div className="bg-white rounded-2xl border-2 border-slate-200 p-4 md:p-6">
                <div className="flex items-center justify-between mb-4">
                  <h3 className="font-bold text-lg">{language === 'ar' ? 'الفلاتر' : 'Filters'}</h3>
                  <button
                    onClick={() => setShowFilters(false)}
                    className="p-2 hover:bg-slate-100 rounded-lg"
                  >
                    <X size={20} />
                  </button>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                  {/* Specialization */}
                  <div>
                    <label className="block text-sm font-bold text-slate-700 mb-2">
                      {language === 'ar' ? 'التخصص' : 'Specialization'}
                    </label>
                    <input
                      type="text"
                      value={filters.specialization}
                      onChange={(e) => handleFilterChange('specialization', e.target.value)}
                      className="w-full px-4 py-2 rounded-lg border-2 border-slate-200 focus:border-blue-500 outline-none"
                      placeholder={language === 'ar' ? 'مثال: قلب' : 'e.g., Cardiology'}
                    />
                  </div>

                  {/* Governorate */}
                  <div>
                    <label className="block text-sm font-bold text-slate-700 mb-2">
                      {language === 'ar' ? 'المحافظة' : 'Governorate'}
                    </label>
                    <input
                      type="text"
                      value={filters.governorate}
                      onChange={(e) => handleFilterChange('governorate', e.target.value)}
                      className="w-full px-4 py-2 rounded-lg border-2 border-slate-200 focus:border-blue-500 outline-none"
                      placeholder={language === 'ar' ? 'مثال: القاهرة' : 'e.g., Cairo'}
                    />
                  </div>

                  {/* Min Rating */}
                  <div>
                    <label className="block text-sm font-bold text-slate-700 mb-2">
                      {language === 'ar' ? 'الحد الأدنى للتقييم' : 'Min Rating'}
                    </label>
                    <select
                      value={filters.minRating}
                      onChange={(e) => handleFilterChange('minRating', e.target.value)}
                      className="w-full px-4 py-2 rounded-lg border-2 border-slate-200 focus:border-blue-500 outline-none"
                    >
                      <option value="">{language === 'ar' ? 'الكل' : 'All'}</option>
                      <option value="4">4+ ⭐</option>
                      <option value="4.5">4.5+ ⭐</option>
                    </select>
                  </div>

                  {/* Min Price */}
                  <div>
                    <label className="block text-sm font-bold text-slate-700 mb-2">
                      {language === 'ar' ? 'السعر من' : 'Price From'}
                    </label>
                    <input
                      type="number"
                      value={filters.minPrice}
                      onChange={(e) => handleFilterChange('minPrice', e.target.value)}
                      className="w-full px-4 py-2 rounded-lg border-2 border-slate-200 focus:border-blue-500 outline-none"
                      placeholder="0"
                    />
                  </div>

                  {/* Max Price */}
                  <div>
                    <label className="block text-sm font-bold text-slate-700 mb-2">
                      {language === 'ar' ? 'السعر إلى' : 'Price To'}
                    </label>
                    <input
                      type="number"
                      value={filters.maxPrice}
                      onChange={(e) => handleFilterChange('maxPrice', e.target.value)}
                      className="w-full px-4 py-2 rounded-lg border-2 border-slate-200 focus:border-blue-500 outline-none"
                      placeholder="1000"
                    />
                  </div>
                </div>

                <div className="flex gap-3 mt-6">
                  <button
                    onClick={applyFilters}
                    className="flex-1 py-3 bg-gradient-to-r from-blue-600 to-blue-500 text-white rounded-xl font-bold hover:shadow-lg transition-all"
                  >
                    {language === 'ar' ? 'تطبيق' : 'Apply'}
                  </button>
                  <button
                    onClick={clearFilters}
                    className="px-6 py-3 border-2 border-slate-300 rounded-xl font-bold hover:bg-slate-50 transition-all"
                  >
                    {language === 'ar' ? 'مسح' : 'Clear'}
                  </button>
                </div>
              </div>
            </motion.div>
          )}
        </AnimatePresence>

        {/* Results */}
        {loading ? (
          <div className="text-center py-20">
            <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto mb-4"></div>
            <p className="text-slate-600">{language === 'ar' ? 'جاري البحث...' : 'Searching...'}</p>
          </div>
        ) : results.length > 0 ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4 md:gap-6">
            {results.map((doctor, index) => (
              <motion.div
                key={doctor.id}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: index * 0.05 }}
              >
                <DoctorCard doctor={doctor} />
              </motion.div>
            ))}
          </div>
        ) : (
          <div className="text-center py-20 bg-white rounded-2xl border-2 border-dashed border-slate-200">
            <div className="text-slate-300 mb-4">
              <Filter size={48} className="mx-auto" />
            </div>
            <h3 className="text-xl font-bold text-slate-900 mb-2">
              {language === 'ar' ? 'ابدأ البحث' : 'Start Searching'}
            </h3>
            <p className="text-slate-600">
              {language === 'ar' 
                ? 'استخدم شريط البحث أعلاه للعثور على طبيبك'
                : 'Use the search bar above to find your doctor'}
            </p>
          </div>
        )}
      </div>
    </div>
  );
};

export default SearchPage;
