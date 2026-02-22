import { useLanguage } from '@/contexts/LanguageContext';
import SubscriptionBadge from './SubscriptionBadge';
import { Star, MapPin, Calendar, TrendingUp } from 'lucide-react';
import { Link } from 'react-router-dom';
import { getGovernorateEn } from '@/utils/governorates';
import { useState, useEffect } from 'react';
import { collection, getDocs } from 'firebase/firestore';
import { db } from '@/config/firebase';

interface DoctorCardProps {
  doctor: any;
}

const DoctorCard = ({ doctor }: DoctorCardProps) => {
  const { language } = useLanguage();
  const [specializations, setSpecializations] = useState<any[]>([]);
  
  const name = language === 'ar' ? (doctor.nameAr || doctor.displayName) : (doctor.name || doctor.displayName);
  const governorateAr = doctor.governorate || '';
  const governorateEn = doctor.governorateEn || getGovernorateEn(governorateAr);
  const location = language === 'ar' ? governorateAr : governorateEn || (language === 'ar' ? 'الموقع غير محدد' : 'Location not specified');
  
  // Get specialization display name based on language
  const getSpecializationName = () => {
    if (doctor.specializationNameAr && doctor.specializationNameEn) {
      return language === 'ar' ? doctor.specializationNameAr : doctor.specializationNameEn;
    }
    
    // Fallback: try to find from specializations list
    const spec = specializations.find(s => s.nameAr === doctor.specialization || s.key === doctor.specialization);
    if (spec) {
      return language === 'ar' ? spec.nameAr : spec.nameEn;
    }
    
    // Last fallback: return as is
    return doctor.specialization || '';
  };

  // Fetch specializations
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

  return (
    <div className="group relative bg-white rounded-2xl md:rounded-3xl shadow-sm hover:shadow-2xl transition-all duration-500 overflow-hidden border border-slate-100 hover:border-blue-200 flex flex-col h-full">
      {/* Gradient Background Overlay */}
      <div className="absolute inset-0 bg-gradient-to-br from-blue-50/50 via-transparent to-purple-50/30 opacity-0 group-hover:opacity-100 transition-opacity duration-500 pointer-events-none" />
      
      {/* Content */}
      <div className="relative z-10">
        {/* Header with Avatar */}
        <div className="relative p-4 md:p-6 pb-3 md:pb-4 flex flex-col items-center text-center bg-gradient-to-b from-slate-50/80 to-white/50 backdrop-blur-sm">
          <div className="relative mb-2 md:mb-3">
            {/* Avatar Container with Animated Ring */}
            <div className="relative">
              <div className="absolute inset-0 bg-gradient-to-r from-blue-500 to-purple-500 rounded-full blur-md opacity-0 group-hover:opacity-30 transition-opacity duration-500" />
              <div className="relative w-16 h-16 md:w-24 md:h-24 rounded-full bg-gradient-to-br from-blue-100 via-blue-50 to-purple-50 flex items-center justify-center text-xl md:text-2xl font-bold text-blue-600 overflow-hidden ring-2 md:ring-4 ring-white shadow-lg group-hover:ring-blue-100 transition-all duration-300">
                {doctor.photoURL ? (
                  <img
                    src={doctor.photoURL}
                    alt={name}
                    className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-110"
                    onError={(e) => {
                      e.currentTarget.style.display = 'none';
                      const initials = name.charAt(0) + (name.split(' ').pop()?.charAt(0) || '');
                      e.currentTarget.parentElement!.innerHTML = initials;
                    }}
                  />
                ) : (
                  <>
                    {name.charAt(0)}{name.split(' ').pop()?.charAt(0)}
                  </>
                )}
              </div>
            </div>
            
            {/* Promotion Badge - Removed from here, will show next to name */}
          </div>

          {/* Name & Specialization */}
          <h3 className="text-sm md:text-lg font-bold text-slate-900 mt-2 md:mt-3 mb-0.5 md:mb-1 leading-tight line-clamp-1 group-hover:text-blue-600 transition-colors duration-300 flex items-center justify-center gap-1.5">
            <span>{name}</span>
            {doctor.promotionBadge === 'blue' && (
              <span className="inline-flex items-center justify-center w-4 h-4 md:w-5 md:h-5 rounded-full bg-blue-500 text-white text-[10px] md:text-xs flex-shrink-0">✓</span>
            )}
            {doctor.promotionBadge === 'gold' && (
              <span className="inline-flex items-center justify-center w-5 h-5 md:w-6 md:h-6 rounded-full bg-gradient-to-br from-amber-400 to-yellow-500 text-white text-xs md:text-sm font-black flex-shrink-0 shadow-lg">✓</span>
            )}
          </h3>
          <p className="text-[10px] md:text-sm text-slate-500 font-medium line-clamp-1 px-2">{getSpecializationName()}</p>
        </div>

        {/* Stats & Info */}
        <div className="px-3 md:px-5 py-2 md:py-3 space-y-2 md:space-y-3">
          {/* Rating & Price Row */}
          <div className="flex items-center justify-between gap-2">
            {/* Rating - 5 Stars */}
            <div className="flex items-center gap-1 md:gap-1.5 bg-gradient-to-r from-amber-50 to-orange-50 px-2 md:px-2.5 py-1 md:py-1.5 rounded-full border border-amber-100 group-hover:border-amber-200 transition-colors">
              <div className="flex items-center gap-0.5">
                {[1, 2, 3, 4, 5].map((star) => (
                  <Star 
                    key={star} 
                    size={10} 
                    fill={star <= (doctor.rating || 0) ? "#F59E0B" : "none"} 
                    className={`${star <= (doctor.rating || 0) ? 'text-amber-500' : 'text-amber-300'} md:w-3 md:h-3`}
                  />
                ))}
              </div>
              <span className="text-[8px] md:text-[10px] text-amber-600/70">({doctor.totalReviews || 0})</span>
            </div>
            
            {/* Price */}
            <div className="flex items-center gap-0.5 md:gap-1 bg-gradient-to-r from-blue-50 to-blue-100 px-2 md:px-3 py-1 md:py-1.5 rounded-full border border-blue-100">
              <span className="text-sm md:text-lg font-bold text-blue-600">
                {doctor.consultationPrice || 0} {language === 'ar' ? 'ج.م' : 'EGP'}
              </span>
            </div>
          </div>

          {/* Location */}
          <div className="flex items-center gap-1.5 md:gap-2 text-slate-500 bg-slate-50 rounded-lg md:rounded-xl px-2 md:px-2.5 py-1.5 md:py-2 border border-slate-100 group-hover:bg-slate-100 group-hover:border-slate-200 transition-all">
            <MapPin size={12} className="flex-shrink-0 text-slate-400 md:w-3.5 md:h-3.5" />
            <span className="truncate text-[10px] md:text-xs font-medium">{location}</span>
          </div>

          {/* Experience Badge (if available) */}
          {doctor.experience && (
            <div className="flex items-center justify-center gap-1 text-[10px] md:text-xs text-emerald-600 bg-emerald-50 rounded-lg px-2 py-1 border border-emerald-100">
              <TrendingUp size={10} className="md:w-3 md:h-3" />
              <span className="font-semibold">{doctor.experience} {language === 'ar' ? 'سنة خبرة' : 'years exp'}</span>
            </div>
          )}
        </div>

        {/* Action Buttons */}
        <div className="px-3 md:px-4 pb-3 md:pb-4 mt-auto">
          <div className="grid grid-cols-2 gap-1.5 md:gap-2">
            <Link
              to={`/doctors/${doctor.id}`}
              className="flex items-center justify-center py-2 md:py-2.5 rounded-lg md:rounded-xl border-2 border-slate-200 text-[10px] md:text-xs font-bold text-slate-700 hover:bg-slate-50 hover:border-slate-300 transition-all active:scale-95 group-hover:border-blue-200 group-hover:text-blue-600"
            >
              {language === 'ar' ? 'عرض الملف' : 'View Profile'}
            </Link>
            <Link
              to={`/doctors/${doctor.id}`}
              className="flex items-center justify-center py-2 md:py-2.5 rounded-lg md:rounded-xl bg-gradient-to-r from-blue-600 to-blue-500 text-white text-[10px] md:text-xs font-bold hover:from-blue-700 hover:to-blue-600 transition-all shadow-md hover:shadow-xl active:scale-95 group-hover:shadow-blue-200"
            >
              {language === 'ar' ? 'احجز الآن' : 'Book Now'}
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
};

export default DoctorCard;
