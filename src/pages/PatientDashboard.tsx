import { useState, useEffect } from 'react';
import { useLanguage } from '@/contexts/LanguageContext';
import { useAuth } from '@/contexts/AuthContext';
import { getAppointmentsByPatient } from '@/services/firebaseService';
import Layout from '@/components/Layout';
import UserAvatar from '@/components/UserAvatar';
import { 
  Calendar, 
  Clock, 
  User, 
  MessageCircle, 
  ChevronRight,
  Activity,
  Heart,
  TrendingUp,
  CheckCircle2,
  XCircle,
  AlertCircle,
  Settings,
  Home
} from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { toast } from 'sonner';
import { motion } from 'framer-motion';

const PatientDashboard = () => {
  const { language, t } = useLanguage();
  const { currentUser, userData } = useAuth();
  const navigate = useNavigate();
  const [appointments, setAppointments] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState<'home' | 'chat' | 'settings'>('home');

  useEffect(() => {
    if (currentUser?.uid) {
      setLoading(true);
      getAppointmentsByPatient(currentUser.uid)
        .then(setAppointments)
        .catch(console.error)
        .finally(() => setLoading(false));
    }
  }, [currentUser]);

  const upcoming = appointments.filter(a => ['pending', 'confirmed'].includes(a.status));
  const completed = appointments.filter(a => a.status === 'completed');
  const cancelled = appointments.filter(a => ['cancelled', 'rejected'].includes(a.status));

  const getStatusIcon = (status: string) => {
    switch (status) {
      case 'confirmed':
        return <CheckCircle2 size={16} className="text-green-500" />;
      case 'pending':
        return <AlertCircle size={16} className="text-amber-500" />;
      case 'cancelled':
      case 'rejected':
        return <XCircle size={16} className="text-red-500" />;
      case 'completed':
        return <CheckCircle2 size={16} className="text-blue-500" />;
      default:
        return null;
    }
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'confirmed':
        return 'bg-green-50 text-green-700 border-green-200';
      case 'pending':
        return 'bg-amber-50 text-amber-700 border-amber-200';
      case 'cancelled':
      case 'rejected':
        return 'bg-red-50 text-red-700 border-red-200';
      case 'completed':
        return 'bg-blue-50 text-blue-700 border-blue-200';
      default:
        return 'bg-gray-50 text-gray-700 border-gray-200';
    }
  };

  if (loading) {
    return (
      <Layout>
        <div className="flex items-center justify-center min-h-[60vh]">
          <div className="text-center">
            <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto mb-4"></div>
            <p className="text-sm text-gray-500">{language === 'ar' ? 'جاري التحميل...' : 'Loading...'}</p>
          </div>
        </div>
      </Layout>
    );
  }

  return (
    <Layout>
      <div className="min-h-screen bg-gradient-to-br from-blue-50 via-white to-purple-50 pb-20">
        {/* Modern Header */}
        <div className="bg-gradient-to-r from-blue-600 via-blue-500 to-purple-600 text-white">
          <div className="container mx-auto px-4 py-6 sm:py-8">
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              className="flex items-center gap-3 sm:gap-4"
            >
              <UserAvatar 
                photoURL={userData?.photoURL} 
                name={userData?.displayName || userData?.name || 'User'} 
                className="w-14 h-14 sm:w-16 sm:h-16 border-4 border-white/30 shadow-lg"
              />
              <div className="flex-1">
                <h1 className="text-xl sm:text-2xl font-bold mb-1">
                  {language === 'ar' ? 'مرحباً' : 'Welcome'}, {userData?.name?.split(' ')[0] || userData?.displayName?.split(' ')[0] || 'User'} 👋
                </h1>
                <p className="text-xs sm:text-sm text-blue-100">
                  {language === 'ar' ? 'كيف حالك اليوم؟' : 'How are you feeling today?'}
                </p>
              </div>
            </motion.div>
          </div>
        </div>

        <div className="container mx-auto px-3 sm:px-4 -mt-4">
          {/* Stats Cards */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.1 }}
            className="grid grid-cols-3 gap-2 sm:gap-4 mb-6"
          >
            {/* Total Appointments */}
            <div className="bg-white rounded-2xl p-3 sm:p-4 shadow-lg border border-gray-100">
              <div className="flex items-center justify-between mb-2">
                <div className="w-8 h-8 sm:w-10 sm:h-10 rounded-xl bg-blue-50 flex items-center justify-center">
                  <Calendar size={16} className="text-blue-600 sm:w-5 sm:h-5" />
                </div>
              </div>
              <div className="text-xl sm:text-2xl font-bold text-gray-900 mb-0.5">
                {appointments.length}
              </div>
              <div className="text-[10px] sm:text-xs text-gray-500 font-medium">
                {language === 'ar' ? 'إجمالي المواعيد' : 'Total Visits'}
              </div>
            </div>

            {/* Upcoming */}
            <div className="bg-white rounded-2xl p-3 sm:p-4 shadow-lg border border-gray-100">
              <div className="flex items-center justify-between mb-2">
                <div className="w-8 h-8 sm:w-10 sm:h-10 rounded-xl bg-green-50 flex items-center justify-center">
                  <Activity size={16} className="text-green-600 sm:w-5 sm:h-5" />
                </div>
              </div>
              <div className="text-xl sm:text-2xl font-bold text-gray-900 mb-0.5">
                {upcoming.length}
              </div>
              <div className="text-[10px] sm:text-xs text-gray-500 font-medium">
                {language === 'ar' ? 'قادمة' : 'Upcoming'}
              </div>
            </div>

            {/* Completed */}
            <div className="bg-white rounded-2xl p-3 sm:p-4 shadow-lg border border-gray-100">
              <div className="flex items-center justify-between mb-2">
                <div className="w-8 h-8 sm:w-10 sm:h-10 rounded-xl bg-purple-50 flex items-center justify-center">
                  <Heart size={16} className="text-purple-600 sm:w-5 sm:h-5" />
                </div>
              </div>
              <div className="text-xl sm:text-2xl font-bold text-gray-900 mb-0.5">
                {completed.length}
              </div>
              <div className="text-[10px] sm:text-xs text-gray-500 font-medium">
                {language === 'ar' ? 'مكتملة' : 'Completed'}
              </div>
            </div>
          </motion.div>

          {/* Quick Actions */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.2 }}
            className="bg-white rounded-2xl p-4 sm:p-5 shadow-lg border border-gray-100 mb-6"
          >
            <h2 className="text-base sm:text-lg font-bold text-gray-900 mb-3 sm:mb-4">
              {language === 'ar' ? 'إجراءات سريعة' : 'Quick Actions'}
            </h2>
            <div className="grid grid-cols-2 gap-2 sm:gap-3">
              <button
                onClick={() => setActiveTab('settings')}
                className="flex flex-col items-center gap-2 p-3 sm:p-4 rounded-xl bg-gradient-to-br from-blue-50 to-blue-100 hover:from-blue-100 hover:to-blue-200 transition-all border border-blue-200"
              >
                <div className="w-10 h-10 sm:w-12 sm:h-12 rounded-xl bg-blue-500 flex items-center justify-center">
                  <Settings size={18} className="text-white sm:w-6 sm:h-6" />
                </div>
                <span className="text-xs sm:text-sm font-bold text-blue-900">
                  {language === 'ar' ? 'الإعدادات' : 'Settings'}
                </span>
              </button>

              <button
                onClick={() => setActiveTab('chat')}
                className="flex flex-col items-center gap-2 p-3 sm:p-4 rounded-xl bg-gradient-to-br from-purple-50 to-purple-100 hover:from-purple-100 hover:to-purple-200 transition-all border border-purple-200"
              >
                <div className="w-10 h-10 sm:w-12 sm:h-12 rounded-xl bg-purple-500 flex items-center justify-center">
                  <MessageCircle size={18} className="text-white sm:w-6 sm:h-6" />
                </div>
                <span className="text-xs sm:text-sm font-bold text-purple-900">
                  {language === 'ar' ? 'المحادثات' : 'Messages'}
                </span>
              </button>
            </div>
          </motion.div>

          {/* Upcoming Appointments */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.3 }}
            className="mb-6"
          >
            <div className="flex items-center justify-between mb-3 sm:mb-4">
              <h2 className="text-base sm:text-lg font-bold text-gray-900">
                {language === 'ar' ? 'المواعيد القادمة' : 'Upcoming Appointments'}
              </h2>
              {upcoming.length > 0 && (
                <span className="text-xs sm:text-sm text-gray-500">
                  {upcoming.length} {language === 'ar' ? 'موعد' : 'appointments'}
                </span>
              )}
            </div>

            {upcoming.length > 0 ? (
              <div className="space-y-2 sm:space-y-3">
                {upcoming.slice(0, 3).map((appt) => (
                  <motion.div
                    key={appt.id}
                    initial={{ opacity: 0, x: -20 }}
                    animate={{ opacity: 1, x: 0 }}
                    className="bg-white rounded-2xl p-3 sm:p-4 shadow-lg border border-gray-100 hover:shadow-xl transition-all"
                  >
                    <div className="flex items-start gap-3">
                      <UserAvatar 
                        photoURL={appt.doctorPhoto} 
                        name={appt.doctorName || 'Doctor'} 
                        className="w-12 h-12 sm:w-14 sm:h-14"
                      />
                      <div className="flex-1 min-w-0">
                        <div className="flex items-start justify-between gap-2 mb-1">
                          <h3 className="font-bold text-sm sm:text-base text-gray-900 truncate">
                            {appt.doctorName}
                          </h3>
                          {getStatusIcon(appt.status)}
                        </div>
                        <div className="flex flex-wrap items-center gap-2 text-xs sm:text-sm text-gray-600 mb-2">
                          <span className="flex items-center gap-1">
                            <Calendar size={12} className="sm:w-3.5 sm:h-3.5" />
                            {appt.date}
                          </span>
                          <span className="flex items-center gap-1">
                            <Clock size={12} className="sm:w-3.5 sm:h-3.5" />
                            {appt.time}
                          </span>
                        </div>
                        <div className="flex items-center gap-2">
                          <span className={`px-2 py-1 rounded-lg text-[10px] sm:text-xs font-bold border ${getStatusColor(appt.status)}`}>
                            {language === 'ar' 
                              ? appt.status === 'confirmed' ? 'مؤكد' : 'قيد الانتظار'
                              : appt.status === 'confirmed' ? 'Confirmed' : 'Pending'
                            }
                          </span>
                          {appt.status === 'confirmed' && (
                            <button
                              onClick={() => navigate('/patient/chat')}
                              className="flex items-center gap-1 px-2 sm:px-3 py-1 rounded-lg bg-blue-500 text-white hover:bg-blue-600 transition-colors text-[10px] sm:text-xs font-bold"
                            >
                              <MessageCircle size={12} className="sm:w-3.5 sm:h-3.5" />
                              {language === 'ar' ? 'محادثة' : 'Chat'}
                            </button>
                          )}
                        </div>
                      </div>
                    </div>
                  </motion.div>
                ))}
              </div>
            ) : (
              <div className="bg-white rounded-2xl p-6 sm:p-8 shadow-lg border border-gray-100 text-center">
                <div className="w-16 h-16 sm:w-20 sm:h-20 rounded-full bg-gray-100 flex items-center justify-center mx-auto mb-3 sm:mb-4">
                  <Calendar size={28} className="text-gray-400 sm:w-10 sm:h-10" />
                </div>
                <h3 className="text-base sm:text-lg font-bold text-gray-900 mb-1 sm:mb-2">
                  {language === 'ar' ? 'لا توجد مواعيد قادمة' : 'No Upcoming Appointments'}
                </h3>
                <p className="text-xs sm:text-sm text-gray-500 mb-3 sm:mb-4">
                  {language === 'ar' ? 'ابحث عن طبيب واحجز موعدك الآن' : 'Find a doctor and book your appointment'}
                </p>
                <button
                  onClick={() => navigate('/doctors')}
                  className="inline-flex items-center gap-2 px-4 sm:px-6 py-2 sm:py-3 rounded-xl bg-gradient-to-r from-blue-600 to-purple-600 text-white font-bold text-xs sm:text-sm hover:from-blue-700 hover:to-purple-700 transition-all shadow-lg"
                >
                  {language === 'ar' ? 'ابحث عن طبيب' : 'Find Doctor'}
                  <ChevronRight size={14} className="sm:w-4 sm:h-4" />
                </button>
              </div>
            )}
          </motion.div>

          {/* Recent History */}
          {(completed.length > 0 || cancelled.length > 0) && (
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.4 }}
            >
              <h2 className="text-base sm:text-lg font-bold text-gray-900 mb-3 sm:mb-4">
                {language === 'ar' ? 'السجل الطبي' : 'Medical History'}
              </h2>
              <div className="space-y-2 sm:space-y-3">
                {[...completed, ...cancelled].slice(0, 3).map((appt) => (
                  <div
                    key={appt.id}
                    className="bg-white rounded-2xl p-3 sm:p-4 shadow-lg border border-gray-100"
                  >
                    <div className="flex items-center gap-3">
                      <UserAvatar 
                        photoURL={appt.doctorPhoto} 
                        name={appt.doctorName || 'Doctor'} 
                        className="w-10 h-10 sm:w-12 sm:h-12"
                      />
                      <div className="flex-1 min-w-0">
                        <h3 className="font-bold text-sm sm:text-base text-gray-900 truncate">
                          {appt.doctorName}
                        </h3>
                        <p className="text-xs sm:text-sm text-gray-500">
                          {appt.date} • {appt.time}
                        </p>
                      </div>
                      <span className={`px-2 py-1 rounded-lg text-[10px] sm:text-xs font-bold border ${getStatusColor(appt.status)}`}>
                        {language === 'ar' 
                          ? appt.status === 'completed' ? 'مكتمل' : 'ملغي'
                          : appt.status === 'completed' ? 'Completed' : 'Cancelled'
                        }
                      </span>
                    </div>
                  </div>
                ))}
              </div>
            </motion.div>
          )}
        </div>
      </div>
    </Layout>
  );
};

export default PatientDashboard;
