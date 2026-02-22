import { useState, useEffect, useRef } from 'react';
import { useLanguage } from '@/contexts/LanguageContext';
import { Search, X, Loader2, MapPin, Star, Award, BadgeCheck } from 'lucide-react';
import { searchDoctors, SearchResult, debounce, highlightMatch } from '@/services/searchService';
import { Link } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { getGovernorateEn } from '@/utils/governorates';

interface SearchBarProps {
  onSelectDoctor?: (doctor: SearchResult) => void;
  placeholder?: string;
  autoFocus?: boolean;
}

const SearchBar = ({ onSelectDoctor, placeholder, autoFocus = false }: SearchBarProps) => {
  const { language, t } = useLanguage();
  const [searchTerm, setSearchTerm] = useState('');
  const [results, setResults] = useState<SearchResult[]>([]);
  const [loading, setLoading] = useState(false);
  const [showResults, setShowResults] = useState(false);
  const searchRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  // Close dropdown when clicking outside
  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (searchRef.current && !searchRef.current.contains(event.target as Node)) {
        setShowResults(false);
      }
    };

    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  // Debounced search function
  const performSearch = debounce(async (term: string) => {
    if (!term || term.trim().length < 2) {
      setResults([]);
      setLoading(false);
      return;
    }

    setLoading(true);
    
    try {
      const searchResults = await searchDoctors({
        searchTerm: term,
        language,
        maxResults: 10
      });
      
      setResults(searchResults);
      setShowResults(true);
    } catch (error) {
      console.error('Search error:', error);
      setResults([]);
    } finally {
      setLoading(false);
    }
  }, 400); // 400ms debounce

  // Handle input change
  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const value = e.target.value;
    setSearchTerm(value);
    
    if (value.trim().length >= 2) {
      setLoading(true);
      performSearch(value);
    } else {
      setResults([]);
      setLoading(false);
      setShowResults(false);
    }
  };

  // Clear search
  const handleClear = () => {
    setSearchTerm('');
    setResults([]);
    setShowResults(false);
    inputRef.current?.focus();
  };

  // Handle result click
  const handleResultClick = (doctor: SearchResult) => {
    setShowResults(false);
    if (onSelectDoctor) {
      onSelectDoctor(doctor);
    }
  };

  return (
    <div ref={searchRef} className="relative w-full">
      {/* Search Input */}
      <div className="relative">
        <div className="absolute left-3 md:left-4 top-1/2 -translate-y-1/2 text-slate-400">
          <Search size={18} className="md:w-5 md:h-5" />
        </div>
        
        <input
          ref={inputRef}
          type="text"
          value={searchTerm}
          onChange={handleInputChange}
          onFocus={() => {
            if (results.length > 0) setShowResults(true);
          }}
          placeholder={placeholder || (language === 'ar' ? 'ابحث عن طبيب، تخصص، أو مدينة...' : 'Search for doctor, specialty, or city...')}
          autoFocus={autoFocus}
          className="w-full pl-10 md:pl-12 pr-10 md:pr-12 py-3 md:py-4 rounded-xl md:rounded-2xl border-2 border-slate-200 bg-white focus:border-blue-500 focus:ring-4 focus:ring-blue-500/20 transition-all outline-none text-sm md:text-base"
          dir={language === 'ar' ? 'rtl' : 'ltr'}
        />
        
        <div className="absolute right-3 md:right-4 top-1/2 -translate-y-1/2 flex items-center gap-2">
          {loading && (
            <Loader2 size={18} className="md:w-5 md:h-5 text-blue-500 animate-spin" />
          )}
          
          {searchTerm && !loading && (
            <button
              onClick={handleClear}
              className="p-1 hover:bg-slate-100 rounded-full transition-colors"
            >
              <X size={18} className="md:w-5 md:h-5 text-slate-400" />
            </button>
          )}
        </div>
      </div>

      {/* Search Results Dropdown */}
      <AnimatePresence>
        {showResults && results.length > 0 && (
          <motion.div
            initial={{ opacity: 0, y: -10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -10 }}
            transition={{ duration: 0.2 }}
            className="absolute top-full left-0 right-0 mt-2 bg-white rounded-xl md:rounded-2xl shadow-2xl border-2 border-slate-200 overflow-hidden z-50 max-h-[400px] md:max-h-[500px] overflow-y-auto"
          >
            {results.map((doctor, index) => (
              <Link
                key={doctor.id}
                to={`/doctors/${doctor.id}`}
                onClick={() => handleResultClick(doctor)}
                className="block p-3 md:p-4 hover:bg-slate-50 transition-colors border-b border-slate-100 last:border-b-0"
              >
                <div className="flex items-center gap-3">
                  {/* Doctor Photo */}
                  <div className="relative flex-shrink-0">
                    <div className="w-12 h-12 md:w-14 md:h-14 rounded-full bg-gradient-to-br from-blue-100 to-purple-100 flex items-center justify-center text-sm md:text-base font-bold text-blue-600 overflow-hidden">
                      {doctor.photoURL ? (
                        <img
                          src={doctor.photoURL}
                          alt={doctor.name || doctor.nameAr || doctor.displayName}
                          className="w-full h-full object-cover"
                        />
                      ) : (
                        <>
                          {(doctor.name || doctor.nameAr || doctor.displayName || 'D').charAt(0)}
                        </>
                      )}
                    </div>
                    
                    {/* Promotion Badge */}
                    {doctor.promotionBadge === 'gold' && (
                      <div className="absolute -top-1 -right-1 w-5 h-5 md:w-6 md:h-6 rounded-full bg-gradient-to-br from-amber-400 to-yellow-500 flex items-center justify-center shadow-lg">
                        <Award size={10} className="md:w-3 md:h-3 text-white" />
                      </div>
                    )}
                    {doctor.promotionBadge === 'blue' && (
                      <div className="absolute -top-1 -right-1 w-5 h-5 md:w-6 md:h-6 rounded-full bg-blue-500 flex items-center justify-center shadow-lg">
                        <BadgeCheck size={10} className="md:w-3 md:h-3 text-white" />
                      </div>
                    )}
                  </div>

                  {/* Doctor Info */}
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2 mb-0.5">
                      <h4 
                        className="font-bold text-sm md:text-base text-slate-900 truncate"
                        dangerouslySetInnerHTML={{
                          __html: highlightMatch(
                            language === 'ar' 
                              ? (doctor.nameAr || doctor.displayName) 
                              : (doctor.name || doctor.displayName),
                            searchTerm
                          )
                        }}
                      />
                    </div>
                    
                    <p className="text-xs md:text-sm text-slate-600 truncate mb-1">
                      {doctor.specialization}
                    </p>
                    
                    <div className="flex items-center gap-3 text-xs text-slate-500">
                      {/* Location */}
                      <div className="flex items-center gap-1">
                        <MapPin size={12} />
                        <span className="truncate">
                          {language === 'ar' ? (doctor.governorateAr || doctor.governorate) : (doctor.governorateEn || getGovernorateEn(doctor.governorateAr || doctor.governorate))}
                        </span>
                      </div>
                      
                      {/* Rating */}
                      {doctor.rating > 0 && (
                        <div className="flex items-center gap-1">
                          <Star size={12} fill="#F59E0B" className="text-amber-500" />
                          <span className="font-medium">{doctor.rating.toFixed(1)}</span>
                        </div>
                      )}
                      
                      {/* Price */}
                      <div className="font-bold text-blue-600">
                        {doctor.consultationPrice} {language === 'ar' ? 'ج.م' : 'EGP'}
                      </div>
                    </div>
                  </div>
                </div>
              </Link>
            ))}
          </motion.div>
        )}
      </AnimatePresence>

      {/* No Results */}
      <AnimatePresence>
        {showResults && !loading && searchTerm.trim().length >= 2 && results.length === 0 && (
          <motion.div
            initial={{ opacity: 0, y: -10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -10 }}
            className="absolute top-full left-0 right-0 mt-2 bg-white rounded-xl md:rounded-2xl shadow-2xl border-2 border-slate-200 p-6 md:p-8 text-center z-50"
          >
            <div className="text-slate-400 mb-2">
              <Search size={32} className="md:w-10 md:h-10 mx-auto" />
            </div>
            <h4 className="font-bold text-slate-900 mb-1">
              {language === 'ar' ? 'لا توجد نتائج' : 'No results found'}
            </h4>
            <p className="text-sm text-slate-600">
              {language === 'ar' 
                ? 'جرب البحث بكلمات مختلفة'
                : 'Try searching with different keywords'}
            </p>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};

export default SearchBar;
