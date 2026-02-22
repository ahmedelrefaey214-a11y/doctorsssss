import { useState, useEffect } from 'react';
import { useLanguage } from '@/contexts/LanguageContext';
import { 
  getFeaturedDoctors, 
  addFeaturedDoctor, 
  removeFeaturedDoctor,
  moveFeaturedDoctorUp,
  moveFeaturedDoctorDown 
} from '@/services/featuredDoctorsService';
import { getAllDoctors } from '@/services/firebaseService';
import { useAuth } from '@/contexts/AuthContext';
import { Star, Plus, Trash2, ChevronUp, ChevronDown, Search } from 'lucide-react';

const FeaturedDoctorsManagement = () => {
  const { currentUser } = useAuth();
  const { t, language } = useLanguage();
  const [featuredDoctors, setFeaturedDoctors] = useState<any[]>([]);
  const [allDoctors, setAllDoctors] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [showAddModal, setShowAddModal] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');

  useEffect(() => {
    fetchData();
  }, []);

  const fetchData = async () => {
    try {
      const [featured, doctors] = await Promise.all([
        getFeaturedDoctors(),
        getAllDoctors(),
      ]);
      setFeaturedDoctors(featured);
      setAllDoctors(doctors);
    } catch (error) {
      console.error('Error fetching data:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleAddFeatured = async (doctor: any) => {
    try {
      await addFeaturedDoctor(
        doctor.id,
        doctor.displayName || doctor.name,
        doctor.nameAr || doctor.displayName,
        doctor.specialization,
        currentUser!.uid
      );
      await fetchData();
      setShowAddModal(false);
      alert(t('adminDash.doctorAddedToFeatured'));
    } catch (error) {
      console.error('Error adding featured doctor:', error);
      alert(t('adminDash.errorAddingDoctor'));
    }
  };

  const handleRemoveFeatured = async (doctorId: string) => {
    if (!confirm(t('adminDash.confirmRemoveFeatured'))) return;
    
    try {
      await removeFeaturedDoctor(doctorId);
      await fetchData();
      alert(t('adminDash.doctorRemovedFromFeatured'));
    } catch (error) {
      console.error('Error removing featured doctor:', error);
      alert(t('adminDash.errorRemovingDoctor'));
    }
  };

  const handleMoveUp = async (doctorId: string) => {
    try {
      await moveFeaturedDoctorUp(doctorId);
      await fetchData();
    } catch (error) {
      console.error('Error moving doctor up:', error);
    }
  };

  const handleMoveDown = async (doctorId: string) => {
    try {
      await moveFeaturedDoctorDown(doctorId);
      await fetchData();
    } catch (error) {
      console.error('Error moving doctor down:', error);
    }
  };

  const availableDoctors = allDoctors.filter(
    doc => !featuredDoctors.some(f => f.doctorId === doc.id)
  );

  const filteredAvailableDoctors = availableDoctors.filter(doc =>
    (doc.displayName || doc.name || '').toLowerCase().includes(searchQuery.toLowerCase()) ||
    (doc.nameAr || '').includes(searchQuery) ||
    (doc.specialization || '').toLowerCase().includes(searchQuery.toLowerCase())
  );

  if (loading) {
    return (
      <div className="flex items-center justify-center p-8">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary"></div>
      </div>
    );
  }

  return (
    <div className="space-y-4">
      {/* Modern Header with Gradient - Responsive */}
      <div className="relative overflow-hidden bg-gradient-to-br from-amber-500 via-orange-500 to-pink-500 rounded-2xl md:rounded-3xl p-4 md:p-8 shadow-xl md:shadow-2xl">
        {/* Decorative Pattern */}
        <div className="absolute inset-0 opacity-10">
          <div className="absolute top-0 right-0 w-32 h-32 md:w-64 md:h-64 bg-white rounded-full blur-3xl"></div>
          <div className="absolute bottom-0 left-0 w-48 h-48 md:w-96 md:h-96 bg-white rounded-full blur-3xl"></div>
        </div>

        <div className="relative z-10 flex items-center justify-between gap-3">
          <div className="flex-1 min-w-0">
            <div className="flex items-center gap-2 md:gap-3 mb-2">
              <div className="w-10 h-10 md:w-14 md:h-14 rounded-xl md:rounded-2xl bg-white/20 backdrop-blur-xl flex items-center justify-center flex-shrink-0">
                <Star className="text-white w-5 h-5 md:w-8 md:h-8" fill="currentColor" />
              </div>
              <div className="flex-1 min-w-0">
                <h2 className="text-lg md:text-3xl font-black text-white truncate">
                  {t('adminDash.featuredDoctorsTitle')}
                </h2>
                <p className="text-white/80 text-xs md:text-sm font-medium mt-0.5 md:mt-1 truncate">
                  {t('adminDash.featuredDoctorsDesc')}
                </p>
              </div>
            </div>
          </div>
          <button
            onClick={() => setShowAddModal(!showAddModal)}
            className="flex items-center gap-1.5 md:gap-2 px-3 md:px-6 py-2 md:py-3 rounded-xl md:rounded-2xl bg-white text-orange-600 text-sm md:text-base font-bold hover:shadow-2xl hover:scale-105 active:scale-95 transition-all flex-shrink-0"
          >
            <Plus size={16} className="md:w-5 md:h-5" />
            <span className="hidden sm:inline">{t('adminDash.addDoctor')}</span>
          </button>
        </div>
      </div>

      {/* Featured Doctors Count Badge */}
      <div className="flex items-center gap-2">
        <div className="px-3 py-1.5 md:px-4 md:py-2 rounded-lg md:rounded-xl bg-gradient-to-r from-amber-50 to-orange-50 border border-amber-200">
          <span className="text-xs md:text-sm font-bold text-amber-900">
            {t('adminDash.featuredDoctorsCount')}: <span className="text-orange-600">{featuredDoctors.filter(f => allDoctors.find(d => d.id === f.doctorId)).length}</span>
          </span>
        </div>
      </div>

      {/* Featured Doctors Grid */}
      {featuredDoctors.length === 0 ? (
        <div className="bg-white rounded-2xl md:rounded-3xl border border-slate-200 p-8 md:p-16 text-center shadow-lg">
          <div className="w-16 h-16 md:w-24 md:h-24 mx-auto mb-4 md:mb-6 rounded-full bg-gradient-to-br from-amber-100 to-orange-100 flex items-center justify-center">
            <Star size={32} className="md:w-12 md:h-12 text-amber-400 opacity-50" />
          </div>
          <h3 className="text-base md:text-xl font-bold text-slate-900 mb-2">{t('adminDash.noFeaturedDoctors')}</h3>
          <p className="text-sm md:text-base text-slate-500 mb-4 md:mb-6">{t('adminDash.clickAddDoctor')}</p>
          <button
            onClick={() => setShowAddModal(true)}
            className="px-4 py-2 md:px-6 md:py-3 rounded-xl bg-gradient-to-r from-amber-500 to-orange-500 text-white text-sm md:text-base font-bold hover:shadow-xl hover:shadow-orange-500/50 transition-all"
          >
            <Plus size={16} className="inline mr-2 md:w-5 md:h-5" />
            {t('adminDash.addDoctor')}
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-3 md:gap-4">
          {featuredDoctors.map((featured, index) => {
            const doctor = allDoctors.find(d => d.id === featured.doctorId);
            if (!doctor) return null;

            return (
              <div
                key={featured.doctorId}
                className="group relative bg-white rounded-2xl md:rounded-3xl border border-slate-200 p-3 md:p-6 shadow-lg hover:shadow-2xl transition-all duration-300 hover:-translate-y-1 overflow-hidden"
              >
                {/* Gradient Background on Hover */}
                <div className="absolute inset-0 bg-gradient-to-br from-amber-50/50 via-orange-50/30 to-pink-50/20 opacity-0 group-hover:opacity-100 transition-opacity duration-300"></div>

                {/* Content */}
                <div className="relative z-10 flex items-center gap-3 md:gap-6">
                  {/* Priority Badge */}
                  <div className="relative flex-shrink-0">
                    <div className="w-12 h-12 md:w-16 md:h-16 rounded-xl md:rounded-2xl bg-gradient-to-br from-amber-400 to-orange-500 flex items-center justify-center shadow-lg md:shadow-xl">
                      <span className="text-lg md:text-2xl font-black text-white">{index + 1}</span>
                    </div>
                    <div className="absolute -top-1 -right-1 md:-top-2 md:-right-2 w-6 h-6 md:w-8 md:h-8 rounded-full bg-gradient-to-br from-yellow-400 to-amber-500 flex items-center justify-center shadow-lg">
                      <Star size={12} className="md:w-4 md:h-4 text-white" fill="currentColor" />
                    </div>
                  </div>

                  {/* Doctor Photo */}
                  <div className="relative w-14 h-14 md:w-20 md:h-20 rounded-xl md:rounded-2xl overflow-hidden bg-gradient-to-br from-blue-100 to-purple-100 shadow-lg md:shadow-xl ring-2 md:ring-4 ring-white flex-shrink-0">
                    {doctor.photoURL ? (
                      <img 
                        src={doctor.photoURL} 
                        alt={doctor.nameAr}
                        className="w-full h-full object-cover"
                        onError={(e) => {
                          e.currentTarget.style.display = 'none';
                          e.currentTarget.nextElementSibling?.classList.remove('hidden');
                        }}
                      />
                    ) : null}
                    <div className={`${doctor.photoURL ? 'hidden' : ''} absolute inset-0 flex items-center justify-center bg-gradient-to-br from-blue-500 to-purple-600`}>
                      <span className="text-lg md:text-2xl font-black text-white">
                        {(doctor.nameAr || doctor.displayName || doctor.name || '').charAt(0)}
                      </span>
                    </div>
                  </div>

                  {/* Doctor Info */}
                  <div className="flex-1 min-w-0">
                    <h4 className="text-sm md:text-xl font-black text-slate-900 mb-0.5 md:mb-1 truncate flex items-center gap-1.5 md:gap-2">
                      <span>{language === 'ar' ? (doctor.nameAr || doctor.displayName || doctor.name) : (doctor.displayName || doctor.name)}</span>
                      {doctor.promotionBadge === 'blue' && (
                        <span className="inline-flex items-center justify-center w-4 h-4 md:w-5 md:h-5 rounded-full bg-blue-500 text-white text-[10px] md:text-xs flex-shrink-0 shadow-lg">✓</span>
                      )}
                      {doctor.promotionBadge === 'gold' && (
                        <span className="inline-flex items-center justify-center w-5 h-5 md:w-6 md:h-6 rounded-full bg-gradient-to-br from-yellow-400 to-amber-500 text-white text-xs md:text-sm flex-shrink-0 shadow-lg">✓</span>
                      )}
                    </h4>
                    <p className="text-xs md:text-sm text-slate-500 font-medium truncate mb-1 md:mb-2">
                      {doctor.specialization}
                    </p>
                    <div className="flex items-center gap-1.5 md:gap-2">
                      <div className="flex items-center gap-0.5 md:gap-1">
                        {[1, 2, 3, 4, 5].map((star) => (
                          <Star 
                            key={star} 
                            size={12}
                            className={`md:w-3.5 md:h-3.5 ${star <= (doctor.rating || 0) ? 'text-amber-400 fill-amber-400' : 'text-slate-200 fill-slate-200'}`}
                          />
                        ))}
                      </div>
                      <span className="text-[10px] md:text-xs text-slate-500 font-bold">
                        {doctor.rating || 0} ({doctor.totalReviews || 0})
                      </span>
                    </div>
                  </div>

                  {/* Action Buttons */}
                  <div className="flex flex-col md:flex-row items-center gap-1.5 md:gap-2 flex-shrink-0">
                    <button
                      onClick={() => handleMoveUp(featured.doctorId)}
                      disabled={index === 0}
                      className="p-2 md:p-3 rounded-lg md:rounded-xl bg-slate-100 hover:bg-slate-200 disabled:opacity-30 disabled:cursor-not-allowed transition-all group/btn"
                      title={t('adminDash.moveUp')}
                    >
                      <ChevronUp size={14} className="md:w-[18px] md:h-[18px] text-slate-700 group-hover/btn:text-slate-900" />
                    </button>
                    <button
                      onClick={() => handleMoveDown(featured.doctorId)}
                      disabled={index === featuredDoctors.length - 1}
                      className="p-2 md:p-3 rounded-lg md:rounded-xl bg-slate-100 hover:bg-slate-200 disabled:opacity-30 disabled:cursor-not-allowed transition-all group/btn"
                      title={t('adminDash.moveDown')}
                    >
                      <ChevronDown size={14} className="md:w-[18px] md:h-[18px] text-slate-700 group-hover/btn:text-slate-900" />
                    </button>
                    <button
                      onClick={() => handleRemoveFeatured(featured.doctorId)}
                      className="p-2 md:p-3 rounded-lg md:rounded-xl bg-red-50 hover:bg-red-100 transition-all group/btn"
                      title={t('adminDash.remove')}
                    >
                      <Trash2 size={14} className="md:w-[18px] md:h-[18px] text-red-600 group-hover/btn:text-red-700" />
                    </button>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* Add Doctor Modal */}
      {showAddModal && (
        <div className="fixed inset-0 bg-black/60 backdrop-blur-sm flex items-center justify-center z-50 p-3 md:p-4">
          <div className="bg-white rounded-2xl md:rounded-3xl border border-slate-200 max-w-2xl w-full max-h-[90vh] md:max-h-[85vh] overflow-hidden flex flex-col shadow-2xl animate-in fade-in slide-in-from-bottom-4">
            {/* Modal Header */}
            <div className="relative overflow-hidden bg-gradient-to-br from-blue-500 via-purple-500 to-pink-500 p-4 md:p-6">
              <div className="absolute inset-0 opacity-10">
                <div className="absolute top-0 right-0 w-24 h-24 md:w-32 md:h-32 bg-white rounded-full blur-2xl"></div>
              </div>
              <div className="relative z-10">
                <h3 className="text-lg md:text-2xl font-black text-white mb-0.5 md:mb-1">{t('adminDash.addToFeatured')}</h3>
                <p className="text-white/80 text-xs md:text-sm font-medium">
                  {t('adminDash.selectDoctorToAdd')}
                </p>
              </div>
            </div>

            {/* Search */}
            <div className="p-3 md:p-4 border-b border-slate-200">
              <div className="relative">
                <Search size={16} className="md:w-[18px] md:h-[18px] absolute right-3 md:right-4 top-1/2 -translate-y-1/2 text-slate-400" />
                <input
                  type="text"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder={t('adminDash.searchDoctor')}
                  className="w-full pr-10 md:pr-12 pl-3 md:pl-4 py-2 md:py-3 rounded-lg md:rounded-xl border border-slate-200 bg-slate-50 text-xs md:text-sm focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-all outline-none"
                />
              </div>
            </div>

            {/* Doctors List */}
            <div className="flex-1 overflow-y-auto p-3 md:p-4">
              {filteredAvailableDoctors.length === 0 ? (
                <div className="text-center py-8 md:py-12 text-slate-500">
                  <Search size={32} className="md:w-12 md:h-12 mx-auto mb-3 md:mb-4 opacity-20" />
                  <p className="text-sm md:text-base font-medium">{t('adminDash.noDoctorsAvailable')}</p>
                </div>
              ) : (
                <div className="space-y-2 md:space-y-3">
                  {filteredAvailableDoctors.map(doctor => (
                    <button
                      key={doctor.id}
                      onClick={() => handleAddFeatured(doctor)}
                      className="w-full flex items-center gap-3 md:gap-4 p-3 md:p-4 rounded-xl md:rounded-2xl border border-slate-200 hover:border-blue-300 hover:bg-blue-50/50 transition-all text-right group"
                    >
                      {/* Doctor Photo */}
                      <div className="relative w-12 h-12 md:w-14 md:h-14 rounded-lg md:rounded-xl overflow-hidden bg-gradient-to-br from-blue-100 to-purple-100 shadow-md md:shadow-lg flex-shrink-0">
                        {doctor.photoURL ? (
                          <img 
                            src={doctor.photoURL} 
                            alt={doctor.nameAr}
                            className="w-full h-full object-cover"
                            onError={(e) => {
                              e.currentTarget.style.display = 'none';
                              e.currentTarget.nextElementSibling?.classList.remove('hidden');
                            }}
                          />
                        ) : null}
                        <div className={`${doctor.photoURL ? 'hidden' : ''} absolute inset-0 flex items-center justify-center bg-gradient-to-br from-blue-500 to-purple-600`}>
                          <span className="text-base md:text-xl font-black text-white">
                            {(doctor.displayName || doctor.name || '').charAt(0)}
                          </span>
                        </div>
                      </div>

                      <div className="flex-1 min-w-0">
                        <h4 className="font-bold text-slate-900 text-sm md:text-base truncate group-hover:text-blue-600 transition-colors">
                          {language === 'ar' ? (doctor.nameAr || doctor.displayName || doctor.name) : (doctor.displayName || doctor.name)}
                        </h4>
                        <p className="text-xs md:text-sm text-slate-500 truncate">
                          {doctor.specialization}
                        </p>
                      </div>
                      <div className="w-8 h-8 md:w-10 md:h-10 rounded-lg md:rounded-xl bg-blue-100 group-hover:bg-blue-500 flex items-center justify-center transition-all flex-shrink-0">
                        <Plus size={16} className="md:w-5 md:h-5 text-blue-600 group-hover:text-white transition-colors" />
                      </div>
                    </button>
                  ))}
                </div>
              )}
            </div>

            {/* Modal Footer */}
            <div className="p-3 md:p-4 border-t border-slate-200">
              <button
                onClick={() => {
                  setShowAddModal(false);
                  setSearchQuery('');
                }}
                className="w-full px-4 py-2.5 md:py-3 rounded-lg md:rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-900 text-sm md:text-base font-bold transition-all"
              >
                {t('adminDash.close')}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default FeaturedDoctorsManagement;
