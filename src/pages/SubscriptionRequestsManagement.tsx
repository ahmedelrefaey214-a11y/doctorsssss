import { useState, useEffect } from 'react';
import { useLanguage } from '@/contexts/LanguageContext';
import { motion, AnimatePresence } from 'framer-motion';
import {
  Check, X, User, Mail, Phone, Calendar, CreditCard, Clock,
  MessageCircle, AlertCircle, Filter, Search
} from 'lucide-react';
import {
  collection, getDocs, updateDoc, doc, query, where, orderBy, getDoc, deleteDoc
} from 'firebase/firestore';
import { db } from '@/config/firebase';

interface SubscriptionRequest {
  id: string;
  doctorId: string;
  doctorEmail: string;
  planId: string;
  planName: string;
  planNameAr: string;
  planNameEn: string;
  durationType: string;
  durationLabel: string;
  durationDays: number;
  price: number;
  status: 'pending' | 'approved' | 'rejected';
  createdAt: any;
}

interface DoctorProfile {
  id: string;
  nameAr?: string;
  name?: string;
  email?: string;
  phone?: string;
  specialization?: string;
  governorate?: string;
  clinicAddress?: string;
  experience?: number;
  totalPatients?: number;
  rating?: number;
}

const SubscriptionRequestsManagement = () => {
  const { t, language } = useLanguage();
  const [requests, setRequests] = useState<SubscriptionRequest[]>([]);
  const [filteredRequests, setFilteredRequests] = useState<SubscriptionRequest[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedStatus, setSelectedStatus] = useState<'all' | 'pending' | 'approved' | 'rejected'>('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedDoctor, setSelectedDoctor] = useState<DoctorProfile | null>(null);
  const [loadingProfile, setLoadingProfile] = useState(false);

  useEffect(() => {
    loadRequests();
  }, []);

  useEffect(() => {
    filterRequests();
  }, [requests, selectedStatus, searchQuery]);

  const loadRequests = async () => {
    try {
      setLoading(true);
      const q = query(
        collection(db, 'subscriptionRequestsNew'),
        orderBy('createdAt', 'desc')
      );
      const snapshot = await getDocs(q);
      const requestsData = snapshot.docs.map(doc => ({
        id: doc.id,
        ...doc.data()
      })) as SubscriptionRequest[];
      setRequests(requestsData);
    } catch (error) {
      console.error('Error loading requests:', error);
    } finally {
      setLoading(false);
    }
  };

  const filterRequests = () => {
    let filtered = requests;

    // Filter by status
    if (selectedStatus !== 'all') {
      filtered = filtered.filter(req => req.status === selectedStatus);
    }

    // Filter by search query
    if (searchQuery.trim()) {
      const query = searchQuery.toLowerCase();
      filtered = filtered.filter(req =>
        req.doctorEmail?.toLowerCase().includes(query) ||
        req.planNameAr?.toLowerCase().includes(query) ||
        req.planNameEn?.toLowerCase().includes(query)
      );
    }

    setFilteredRequests(filtered);
  };

  const handleDeleteAll = async () => {
    const confirmMessage = language === 'ar'
      ? 'هل أنت متأكد من حذف جميع طلبات الاشتراك؟ لا يمكن التراجع عن هذا الإجراء!'
      : 'Are you sure you want to delete all subscription requests? This action cannot be undone!';

    if (!confirm(confirmMessage)) {
      return;
    }

    try {
      setLoading(true);
      const snapshot = await getDocs(collection(db, 'subscriptionRequestsNew'));
      const deletePromises = snapshot.docs.map(docSnapshot => 
        deleteDoc(doc(db, 'subscriptionRequestsNew', docSnapshot.id))
      );
      await Promise.all(deletePromises);
      
      alert(language === 'ar' ? 'تم حذف جميع الطلبات بنجاح' : 'All requests deleted successfully');
      await loadRequests();
    } catch (error) {
      console.error('Error deleting all requests:', error);
      alert(language === 'ar' ? 'حدث خطأ أثناء الحذف' : 'Error deleting requests');
    } finally {
      setLoading(false);
    }
  };

  const loadDoctorProfile = async (doctorId: string) => {
    try {
      setLoadingProfile(true);
      const docRef = doc(db, 'users', doctorId);
      const docSnap = await getDoc(docRef);
      
      if (docSnap.exists()) {
        setSelectedDoctor({
          id: docSnap.id,
          ...docSnap.data()
        } as DoctorProfile);
      }
    } catch (error) {
      console.error('Error loading doctor profile:', error);
    } finally {
      setLoadingProfile(false);
    }
  };

  const handleApprove = async (request: SubscriptionRequest) => {
    if (!confirm(t('subscriptions.confirmApprove'))) return;

    try {
      await updateDoc(doc(db, 'subscriptionRequestsNew', request.id), {
        status: 'approved',
        approvedAt: new Date()
      });

      // Update doctor's subscription in users collection
      await updateDoc(doc(db, 'users', request.doctorId), {
        subscriptionPlan: request.planId,
        subscriptionPlanName: language === 'ar' ? request.planNameAr : request.planNameEn,
        subscriptionDuration: request.durationDays,
        subscriptionPrice: request.price,
        subscriptionStartDate: new Date(),
        subscriptionEndDate: new Date(Date.now() + request.durationDays * 24 * 60 * 60 * 1000)
      });

      alert(t('subscriptions.requestApproved'));
      loadRequests();
    } catch (error: any) {
      alert(t('errors.somethingWentWrong') + ': ' + error.message);
    }
  };

  const handleReject = async (request: SubscriptionRequest) => {
    if (!confirm(t('subscriptions.confirmReject'))) return;

    try {
      await updateDoc(doc(db, 'subscriptionRequestsNew', request.id), {
        status: 'rejected',
        rejectedAt: new Date()
      });

      alert(t('subscriptions.requestRejected'));
      loadRequests();
    } catch (error: any) {
      alert(t('errors.somethingWentWrong') + ': ' + error.message);
    }
  };

  const openWhatsApp = (phone: string) => {
    if (!phone) {
      alert(t('errors.phoneNotAvailable'));
      return;
    }
    
    // Remove any non-digit characters
    const cleanPhone = phone.replace(/\D/g, '');
    
    // Add Egypt country code if not present
    const phoneWithCode = cleanPhone.startsWith('20') ? cleanPhone : '20' + cleanPhone;
    
    window.open(`https://wa.me/${phoneWithCode}`, '_blank');
  };

  const stats = {
    total: requests.length,
    pending: requests.filter(r => r.status === 'pending').length,
    approved: requests.filter(r => r.status === 'approved').length,
    rejected: requests.filter(r => r.status === 'rejected').length
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary mx-auto mb-4"></div>
          <p className="text-muted-foreground">{t('common.loading')}</p>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-4 md:space-y-6">
      {/* Modern Header with Gradient - Responsive */}
      <div className="relative overflow-hidden bg-gradient-to-br from-blue-500 via-indigo-500 to-purple-600 rounded-2xl md:rounded-3xl p-4 md:p-8 shadow-xl md:shadow-2xl">
        {/* Decorative Pattern */}
        <div className="absolute inset-0 opacity-10">
          <div className="absolute top-0 right-0 w-32 h-32 md:w-64 md:h-64 bg-white rounded-full blur-3xl"></div>
          <div className="absolute bottom-0 left-0 w-48 h-48 md:w-96 md:h-96 bg-white rounded-full blur-3xl"></div>
        </div>

        <div className="relative z-10">
          <div className="flex items-center gap-2 md:gap-3 mb-3 md:mb-4">
            <div className="w-10 h-10 md:w-14 md:h-14 rounded-xl md:rounded-2xl bg-white/20 backdrop-blur-xl flex items-center justify-center flex-shrink-0">
              <CreditCard className="text-white w-5 h-5 md:w-8 md:h-8" />
            </div>
            <div className="flex-1 min-w-0">
              <h2 className="text-lg md:text-3xl font-black text-white truncate">
                {t('subscriptions.manageRequests')}
              </h2>
              <p className="text-white/80 text-xs md:text-sm font-medium mt-0.5 md:mt-1 truncate">
                {language === 'ar' 
                  ? 'إدارة طلبات اشتراك الأطباء في الخطط المختلفة'
                  : 'Manage doctor subscription requests for different plans'}
              </p>
            </div>
            {requests.length > 0 && (
              <button
                onClick={handleDeleteAll}
                className="px-3 md:px-4 py-2 md:py-2.5 bg-red-600 hover:bg-red-700 text-white rounded-lg md:rounded-xl font-bold text-xs md:text-sm shadow-lg hover:shadow-xl transition-all active:scale-95 flex items-center gap-1.5 md:gap-2"
              >
                <X size={16} className="md:w-5 md:h-5" />
                <span className="hidden sm:inline">{language === 'ar' ? 'حذف الكل' : 'Delete All'}</span>
              </button>
            )}
          </div>

          {/* Stats Cards - Inline */}
          <div className="grid grid-cols-4 gap-2 md:gap-4">
            <div className="bg-white/10 backdrop-blur-xl rounded-lg md:rounded-xl p-2 md:p-4 border border-white/20">
              <div className="text-lg md:text-3xl font-black text-white mb-0.5 md:mb-1">{stats.total}</div>
              <div className="text-[10px] md:text-sm text-white/80 font-medium truncate">{language === 'ar' ? 'إجمالي الطلبات' : 'Total'}</div>
            </div>
            <div className="bg-amber-500/20 backdrop-blur-xl rounded-lg md:rounded-xl p-2 md:p-4 border border-amber-300/30">
              <div className="text-lg md:text-3xl font-black text-amber-100 mb-0.5 md:mb-1">{stats.pending}</div>
              <div className="text-[10px] md:text-sm text-amber-100/80 font-medium truncate">{language === 'ar' ? 'قيد المراجعة' : 'Pending'}</div>
            </div>
            <div className="bg-green-500/20 backdrop-blur-xl rounded-lg md:rounded-xl p-2 md:p-4 border border-green-300/30">
              <div className="text-lg md:text-3xl font-black text-green-100 mb-0.5 md:mb-1">{stats.approved}</div>
              <div className="text-[10px] md:text-sm text-green-100/80 font-medium truncate">{language === 'ar' ? 'الموافق عليها' : 'Approved'}</div>
            </div>
            <div className="bg-red-500/20 backdrop-blur-xl rounded-lg md:rounded-xl p-2 md:p-4 border border-red-300/30">
              <div className="text-lg md:text-3xl font-black text-red-100 mb-0.5 md:mb-1">{stats.rejected}</div>
              <div className="text-[10px] md:text-sm text-red-100/80 font-medium truncate">{language === 'ar' ? 'المرفوضة' : 'Rejected'}</div>
            </div>
          </div>
        </div>
      </div>

      {/* Filters */}
      <div className="bg-white rounded-xl md:rounded-2xl p-3 md:p-4 border-2 border-slate-200 shadow-sm">
        <div className="flex flex-col md:flex-row gap-3 md:gap-4">
          {/* Search */}
          <div className="flex-1">
            <div className="relative">
              <Search size={16} className="md:w-5 md:h-5 absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder={language === 'ar' ? 'بحث بالبريد أو اسم الخطة...' : 'Search by email or plan name...'}
                className="w-full pl-9 md:pl-10 pr-3 md:pr-4 py-2 md:py-3 rounded-lg border-2 border-slate-200 bg-white focus:border-blue-500 focus:ring-2 focus:ring-blue-500/20 transition-all outline-none text-sm"
              />
            </div>
          </div>

          {/* Status Filter */}
          <div className="flex gap-2 overflow-x-auto pb-1">
            {(['all', 'pending', 'approved', 'rejected'] as const).map((status) => (
              <button
                key={status}
                onClick={() => setSelectedStatus(status)}
                className={`px-3 md:px-4 py-2 md:py-3 rounded-lg font-bold text-xs md:text-sm transition-all whitespace-nowrap ${
                  selectedStatus === status
                    ? 'bg-gradient-to-r from-blue-600 to-indigo-600 text-white shadow-lg'
                    : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
                }`}
              >
                {t(`subscriptions.${status}`)}
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Requests List */}
      {filteredRequests.length === 0 ? (
        <div className="text-center py-12 md:py-20 bg-gradient-to-br from-blue-50 via-white to-indigo-50 rounded-2xl md:rounded-3xl border-2 border-dashed border-blue-200">
          <div className="relative inline-block mb-4 md:mb-6">
            <div className="absolute inset-0 bg-blue-200 rounded-full blur-2xl opacity-30 animate-pulse"></div>
            <AlertCircle size={48} className="md:w-16 md:h-16 relative text-blue-300" />
          </div>
          <h3 className="text-lg md:text-2xl font-black text-slate-900 mb-2">
            {t('subscriptions.noRequests')}
          </h3>
          <p className="text-sm md:text-base text-slate-600 max-w-md mx-auto px-4">
            {t('subscriptions.noRequestsDesc')}
          </p>
        </div>
      ) : (
        <div className="space-y-3 md:space-y-4">
          {filteredRequests.map((request, index) => (
            <motion.div
              key={request.id}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: index * 0.05 }}
              className="group bg-white rounded-xl md:rounded-2xl border-2 border-slate-200 overflow-hidden hover:shadow-xl hover:border-blue-200 transition-all"
            >
              <div className="p-4 md:p-6">
                <div className="flex flex-col md:flex-row md:items-center justify-between gap-3 md:gap-4 mb-4">
                  {/* Status Badge */}
                  <div className="flex items-center gap-3">
                    <div className={`px-3 md:px-4 py-1.5 md:py-2 rounded-full font-bold text-xs md:text-sm flex items-center gap-1.5 md:gap-2 ${
                      request.status === 'pending'
                        ? 'bg-amber-100 text-amber-700'
                        : request.status === 'approved'
                        ? 'bg-green-100 text-green-700'
                        : 'bg-red-100 text-red-700'
                    }`}>
                      {request.status === 'pending' && <Clock size={14} className="md:w-4 md:h-4" />}
                      {request.status === 'approved' && <Check size={14} className="md:w-4 md:h-4" />}
                      {request.status === 'rejected' && <X size={14} className="md:w-4 md:h-4" />}
                      {t(`subscriptions.${request.status}`)}
                    </div>
                  </div>

                  {/* Date */}
                  <div className="flex items-center gap-1.5 md:gap-2 text-xs md:text-sm text-slate-600">
                    <Calendar size={14} className="md:w-4 md:h-4" />
                    {request.createdAt?.toDate ? 
                      request.createdAt.toDate().toLocaleDateString(language === 'ar' ? 'ar-EG' : 'en-US', {
                        year: 'numeric',
                        month: 'long',
                        day: 'numeric'
                      })
                      : language === 'ar' ? 'الآن' : 'Now'
                    }
                  </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4 md:gap-6">
                  {/* Doctor Info */}
                  <div className="space-y-2 md:space-y-3">
                    <h4 className="font-bold text-sm md:text-base text-slate-900 flex items-center gap-1.5 md:gap-2">
                      <User size={16} className="md:w-5 md:h-5 text-blue-600" />
                      {t('subscriptions.doctorName')}
                    </h4>
                    <div className="space-y-1.5 md:space-y-2 pl-5 md:pl-6">
                      <div className="flex items-center gap-1.5 md:gap-2 text-xs md:text-sm">
                        <Mail size={12} className="md:w-3.5 md:h-3.5 text-slate-400" />
                        <span className="text-slate-700 truncate">{request.doctorEmail}</span>
                      </div>
                      <button
                        onClick={() => loadDoctorProfile(request.doctorId)}
                        className="text-xs md:text-sm text-blue-600 hover:text-blue-700 font-bold hover:underline"
                      >
                        {t('subscriptions.viewProfile')}
                      </button>
                    </div>
                  </div>

                  {/* Plan Info */}
                  <div className="space-y-2 md:space-y-3">
                    <h4 className="font-bold text-sm md:text-base text-slate-900 flex items-center gap-1.5 md:gap-2">
                      <CreditCard size={16} className="md:w-5 md:h-5 text-purple-600" />
                      {t('subscriptions.selectedPlan')}
                    </h4>
                    <div className="space-y-1.5 md:space-y-2 pl-5 md:pl-6">
                      <div className="text-base md:text-lg font-bold text-slate-900">
                        {language === 'ar' ? request.planNameAr : request.planNameEn}
                      </div>
                      <div className="text-xs md:text-sm text-slate-600">
                        {request.durationLabel} • {request.durationDays} {t('subscriptions.days')}
                      </div>
                      <div className="text-xl md:text-2xl font-black text-blue-600">
                        {request.price} {t('subscriptions.egp')}
                      </div>
                    </div>
                  </div>
                </div>

                {/* Actions */}
                {request.status === 'pending' && (
                  <div className="flex flex-col sm:flex-row gap-2 md:gap-3 mt-4 md:mt-6 pt-4 md:pt-6 border-t-2 border-slate-100">
                    <button
                      onClick={() => handleApprove(request)}
                      className="flex-1 py-2.5 md:py-3 bg-gradient-to-r from-green-600 to-emerald-600 text-white rounded-lg md:rounded-xl text-sm md:text-base font-bold shadow-lg hover:shadow-xl hover:scale-105 active:scale-95 transition-all flex items-center justify-center gap-1.5 md:gap-2"
                    >
                      <Check size={16} className="md:w-5 md:h-5" />
                      {t('subscriptions.approve')}
                    </button>
                    <button
                      onClick={() => handleReject(request)}
                      className="flex-1 py-2.5 md:py-3 bg-gradient-to-r from-red-600 to-pink-600 text-white rounded-lg md:rounded-xl text-sm md:text-base font-bold shadow-lg hover:shadow-xl hover:scale-105 active:scale-95 transition-all flex items-center justify-center gap-1.5 md:gap-2"
                    >
                      <X size={16} className="md:w-5 md:h-5" />
                      {t('subscriptions.reject')}
                    </button>
                  </div>
                )}
              </div>
            </motion.div>
          ))}
        </div>
      )}

      {/* Doctor Profile Modal */}
      <AnimatePresence>
        {selectedDoctor && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 bg-black/50 backdrop-blur-sm z-50 flex items-center justify-center p-4"
            onClick={() => setSelectedDoctor(null)}
          >
            <motion.div
              initial={{ scale: 0.9, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.9, opacity: 0 }}
              className="bg-white rounded-2xl md:rounded-3xl shadow-2xl max-w-2xl w-full max-h-[90vh] overflow-y-auto"
              onClick={(e) => e.stopPropagation()}
            >
              {loadingProfile ? (
                <div className="p-12 text-center">
                  <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary mx-auto mb-4"></div>
                  <p className="text-muted-foreground">{t('common.loading')}</p>
                </div>
              ) : (
                <>
                  {/* Header */}
                  <div className="p-6 md:p-8 bg-gradient-to-r from-blue-600 via-indigo-600 to-purple-600 text-white relative">
                    <button
                      onClick={() => setSelectedDoctor(null)}
                      className="absolute top-3 md:top-4 right-3 md:right-4 w-8 h-8 md:w-10 md:h-10 bg-white/20 hover:bg-white/30 rounded-full flex items-center justify-center transition-all"
                    >
                      <X size={18} className="md:w-5 md:h-5" />
                    </button>
                    
                    <div className="flex items-center gap-3 md:gap-4">
                      <div className="w-16 h-16 md:w-20 md:h-20 rounded-full bg-white/20 flex items-center justify-center text-2xl md:text-3xl font-black">
                        {(selectedDoctor.nameAr || selectedDoctor.name || 'D')[0]}
                      </div>
                      <div className="flex-1 min-w-0">
                        <h2 className="text-xl md:text-2xl font-black mb-1 truncate">
                          {language === 'ar' ? selectedDoctor.nameAr : selectedDoctor.name}
                        </h2>
                        <p className="text-white/80 text-sm md:text-base truncate">{selectedDoctor.specialization}</p>
                      </div>
                    </div>
                  </div>

                  {/* Body */}
                  <div className="p-6 md:p-8 space-y-4 md:space-y-6">
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4 md:gap-6">
                      <div>
                        <div className="text-xs md:text-sm font-bold text-slate-600 mb-1">
                          {t('subscriptions.doctorEmail')}
                        </div>
                        <div className="text-sm md:text-base text-slate-900 font-medium truncate">
                          {selectedDoctor.email || '-'}
                        </div>
                      </div>

                      <div>
                        <div className="text-xs md:text-sm font-bold text-slate-600 mb-1">
                          {t('subscriptions.doctorPhone')}
                        </div>
                        <div className="flex items-center gap-2">
                          <span className="text-sm md:text-base text-slate-900 font-medium">
                            {selectedDoctor.phone || '-'}
                          </span>
                          {selectedDoctor.phone && (
                            <button
                              onClick={() => openWhatsApp(selectedDoctor.phone!)}
                              className="p-1.5 md:p-2 bg-green-100 text-green-600 rounded-lg hover:bg-green-200 transition-all"
                              title={t('subscriptions.openWhatsApp')}
                            >
                              <MessageCircle size={14} className="md:w-4 md:h-4" />
                            </button>
                          )}
                        </div>
                      </div>

                      <div>
                        <div className="text-xs md:text-sm font-bold text-slate-600 mb-1">
                          {language === 'ar' ? 'المحافظة' : 'Governorate'}
                        </div>
                        <div className="text-sm md:text-base text-slate-900 font-medium">
                          {selectedDoctor.governorate || '-'}
                        </div>
                      </div>

                      <div>
                        <div className="text-xs md:text-sm font-bold text-slate-600 mb-1">
                          {language === 'ar' ? 'سنوات الخبرة' : 'Experience'}
                        </div>
                        <div className="text-sm md:text-base text-slate-900 font-medium">
                          {selectedDoctor.experience || 0} {language === 'ar' ? 'سنة' : 'years'}
                        </div>
                      </div>

                      <div>
                        <div className="text-xs md:text-sm font-bold text-slate-600 mb-1">
                          {language === 'ar' ? 'عدد المرضى' : 'Total Patients'}
                        </div>
                        <div className="text-sm md:text-base text-slate-900 font-medium">
                          {selectedDoctor.totalPatients || 0}
                        </div>
                      </div>

                      <div>
                        <div className="text-xs md:text-sm font-bold text-slate-600 mb-1">
                          {language === 'ar' ? 'التقييم' : 'Rating'}
                        </div>
                        <div className="text-sm md:text-base text-slate-900 font-medium flex items-center gap-0.5">
                          {[1, 2, 3, 4, 5].map((star) => (
                            <span key={star} className={`text-base md:text-lg ${star <= (selectedDoctor.rating || 0) ? 'text-amber-500' : 'text-slate-300'}`}>⭐</span>
                          ))}
                        </div>
                      </div>
                    </div>

                    {selectedDoctor.clinicAddress && (
                      <div>
                        <div className="text-xs md:text-sm font-bold text-slate-600 mb-1">
                          {language === 'ar' ? 'عنوان العيادة' : 'Clinic Address'}
                        </div>
                        <div className="text-sm md:text-base text-slate-900 font-medium">
                          {selectedDoctor.clinicAddress}
                        </div>
                      </div>
                    )}
                  </div>
                </>
              )}
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};

export default SubscriptionRequestsManagement;
