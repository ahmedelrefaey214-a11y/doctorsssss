import { useState, useEffect } from 'react';
import { useAuth } from '@/contexts/AuthContext';
import { db, auth } from '@/config/firebase';
import { doc, getDoc, updateDoc, serverTimestamp } from 'firebase/firestore';
import { updatePassword, EmailAuthProvider, reauthenticateWithCredential } from 'firebase/auth';
import { useLanguage } from '@/contexts/LanguageContext';
import Layout from '@/components/Layout';
import BackButton from '@/components/BackButton';
import ProfilePhotoUploader from '@/components/ProfilePhotoUploader';
import ChangePasswordModal from '@/components/ChangePasswordModal';
import { Save, User, Mail, Phone, MapPin, Calendar, Lock, Globe } from 'lucide-react';
import { toast } from 'sonner';
import { motion } from 'framer-motion';

const PatientSettings = () => {
  const { currentUser } = useAuth();
  const { language, t } = useLanguage();
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [isPasswordModalOpen, setIsPasswordModalOpen] = useState(false);
  
  // Form states
  const [nameAr, setNameAr] = useState('');
  const [nameEn, setNameEn] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [governorate, setGovernorate] = useState('');
  const [address, setAddress] = useState('');
  const [dateOfBirth, setDateOfBirth] = useState('');
  const [photoURL, setPhotoURL] = useState('');

  const governorates = [
    { ar: 'القاهرة', en: 'Cairo' },
    { ar: 'الجيزة', en: 'Giza' },
    { ar: 'الإسكندرية', en: 'Alexandria' },
    { ar: 'الدقهلية', en: 'Dakahlia' },
    { ar: 'البحر الأحمر', en: 'Red Sea' },
    { ar: 'البحيرة', en: 'Beheira' },
    { ar: 'الفيوم', en: 'Fayoum' },
    { ar: 'الغربية', en: 'Gharbia' },
    { ar: 'الإسماعيلية', en: 'Ismailia' },
    { ar: 'المنوفية', en: 'Monufia' },
    { ar: 'المنيا', en: 'Minya' },
    { ar: 'القليوبية', en: 'Qalyubia' },
    { ar: 'الوادي الجديد', en: 'New Valley' },
    { ar: 'الشرقية', en: 'Sharqia' },
    { ar: 'السويس', en: 'Suez' },
    { ar: 'أسوان', en: 'Aswan' },
    { ar: 'أسيوط', en: 'Asyut' },
    { ar: 'بني سويف', en: 'Beni Suef' },
    { ar: 'بورسعيد', en: 'Port Said' },
    { ar: 'دمياط', en: 'Damietta' },
    { ar: 'الأقصر', en: 'Luxor' },
    { ar: 'قنا', en: 'Qena' },
    { ar: 'كفر الشيخ', en: 'Kafr El Sheikh' },
    { ar: 'مطروح', en: 'Matrouh' },
    { ar: 'سوهاج', en: 'Sohag' },
    { ar: 'جنوب سيناء', en: 'South Sinai' },
    { ar: 'شمال سيناء', en: 'North Sinai' }
  ];

  useEffect(() => {
    loadPatientData();
  }, [currentUser]);

  const loadPatientData = async () => {
    if (!currentUser) return;

    try {
      setLoading(true);
      const docRef = doc(db, 'users', currentUser.uid);
      const docSnap = await getDoc(docRef);

      if (docSnap.exists()) {
        const data = docSnap.data();
        setNameAr(data.nameAr || data.displayName || data.name || '');
        setNameEn(data.nameEn || '');
        setEmail(data.email || currentUser.email || '');
        setPhone(data.phone || '');
        setGovernorate(data.governorate || '');
        setAddress(data.address || '');
        setDateOfBirth(data.dateOfBirth || '');
        setPhotoURL(data.photoURL || '');
      }
    } catch (error) {
      console.error('Error loading patient data:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleSaveProfile = async () => {
    if (!currentUser) return;

    // Validation
    if (!nameAr && !nameEn) {
      toast.error(language === 'ar' ? 'الرجاء إدخال الاسم بالعربي أو الإنجليزي' : 'Please enter your name in Arabic or English');
      return;
    }

    setSaving(true);
    try {
      const displayName = nameAr || nameEn;
      const updateData: any = {
        displayName,
        name: displayName,
        nameAr,
        nameEn,
        phone,
        governorate,
        address,
        dateOfBirth,
        photoURL,
        updatedAt: serverTimestamp(),
      };

      await updateDoc(doc(db, 'users', currentUser.uid), updateData);

      toast.success(language === 'ar' ? 'تم حفظ التغييرات بنجاح' : 'Changes saved successfully');
      
      // Reload the page to refresh user data in context
      setTimeout(() => {
        window.location.reload();
      }, 1000);
    } catch (error: any) {
      console.error('Error saving profile:', error);
      toast.error(language === 'ar' ? 'حدث خطأ أثناء الحفظ' : 'Error saving changes');
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return (
      <Layout>
        <div className="flex items-center justify-center min-h-screen">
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
        {/* Header */}
        <div className="bg-gradient-to-r from-blue-600 via-blue-500 to-purple-600 text-white">
          <div className="container mx-auto px-4 py-6">
            <BackButton variant="floating" />
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
            >
              <h1 className="text-2xl sm:text-3xl font-bold mb-1">
                {language === 'ar' ? 'إعدادات الحساب' : 'Account Settings'}
              </h1>
              <p className="text-sm text-blue-100">
                {language === 'ar' ? 'إدارة معلوماتك الشخصية' : 'Manage your personal information'}
              </p>
            </motion.div>
          </div>
        </div>

        <div className="container mx-auto px-3 sm:px-4 -mt-4">
          {/* Profile Photo Section */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.1 }}
            className="bg-white rounded-2xl p-6 sm:p-8 mb-4 shadow-lg border border-gray-100"
          >
            <div className="flex flex-col items-center">
              <ProfilePhotoUploader
                currentPhotoUrl={photoURL}
                userName={nameAr || nameEn || email || 'Patient'}
                onPhotoUploaded={(url) => setPhotoURL(url)}
                size="xl"
                editable={true}
              />
              <div className="mt-4 text-center">
                <h2 className="text-xl sm:text-2xl font-bold text-gray-900 mb-1">
                  {nameAr || nameEn || (language === 'ar' ? 'مريض' : 'Patient')}
                </h2>
                <p className="text-sm text-gray-500">{email}</p>
              </div>
            </div>
          </motion.div>

          {/* Basic Info */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.2 }}
            className="bg-white rounded-2xl p-4 sm:p-6 mb-4 shadow-lg border border-gray-100"
          >
            <h2 className="text-base sm:text-lg font-bold text-gray-900 mb-4 flex items-center gap-2">
              <User size={20} className="text-blue-600" />
              {language === 'ar' ? 'المعلومات الأساسية' : 'Basic Information'}
            </h2>

            <div className="space-y-4">
              {/* Name Arabic */}
              <div>
                <label className="block text-xs sm:text-sm font-bold text-gray-700 mb-2">
                  {language === 'ar' ? 'الاسم بالعربي' : 'Name (Arabic)'}
                </label>
                <div className="relative">
                  <Globe size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
                  <input
                    type="text"
                    value={nameAr}
                    onChange={(e) => setNameAr(e.target.value)}
                    className="w-full pl-10 pr-3 sm:pr-4 py-2 sm:py-3 rounded-xl border-2 border-gray-200 bg-white focus:border-blue-500 focus:ring-2 focus:ring-blue-500/20 transition-all outline-none text-sm"
                    placeholder="أحمد محمد علي"
                    dir="rtl"
                  />
                </div>
              </div>

              {/* Name English */}
              <div>
                <label className="block text-xs sm:text-sm font-bold text-gray-700 mb-2">
                  {language === 'ar' ? 'الاسم بالإنجليزي' : 'Name (English)'}
                </label>
                <div className="relative">
                  <Globe size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
                  <input
                    type="text"
                    value={nameEn}
                    onChange={(e) => setNameEn(e.target.value)}
                    className="w-full pl-10 pr-3 sm:pr-4 py-2 sm:py-3 rounded-xl border-2 border-gray-200 bg-white focus:border-blue-500 focus:ring-2 focus:ring-blue-500/20 transition-all outline-none text-sm"
                    placeholder="Ahmed Mohamed Ali"
                    dir="ltr"
                  />
                </div>
              </div>

              {/* Email (Read-only) */}
              <div>
                <label className="block text-xs sm:text-sm font-bold text-gray-700 mb-2">
                  {language === 'ar' ? 'البريد الإلكتروني' : 'Email'}
                </label>
                <div className="relative">
                  <Mail size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
                  <input
                    type="email"
                    value={email}
                    disabled
                    className="w-full pl-10 pr-3 sm:pr-4 py-2 sm:py-3 rounded-xl border-2 border-gray-200 bg-gray-50 text-gray-500 cursor-not-allowed text-sm"
                  />
                </div>
              </div>

              {/* Phone */}
              <div>
                <label className="block text-xs sm:text-sm font-bold text-gray-700 mb-2">
                  {language === 'ar' ? 'رقم الهاتف' : 'Phone Number'}
                </label>
                <div className="relative">
                  <Phone size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
                  <input
                    type="tel"
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                    className="w-full pl-10 pr-3 sm:pr-4 py-2 sm:py-3 rounded-xl border-2 border-gray-200 bg-white focus:border-blue-500 focus:ring-2 focus:ring-blue-500/20 transition-all outline-none text-sm"
                    placeholder="01234567890"
                    dir="ltr"
                  />
                </div>
              </div>

              {/* Governorate */}
              <div>
                <label className="block text-xs sm:text-sm font-bold text-gray-700 mb-2">
                  {language === 'ar' ? 'المحافظة' : 'Governorate'}
                </label>
                <div className="relative">
                  <MapPin size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
                  <select
                    value={governorate}
                    onChange={(e) => setGovernorate(e.target.value)}
                    className="w-full pl-10 pr-3 sm:pr-4 py-2 sm:py-3 rounded-xl border-2 border-gray-200 bg-white focus:border-blue-500 focus:ring-2 focus:ring-blue-500/20 transition-all outline-none text-sm appearance-none"
                  >
                    <option value="">{language === 'ar' ? 'اختر المحافظة' : 'Select Governorate'}</option>
                    {governorates.map((gov) => (
                      <option key={gov.en} value={gov.ar}>
                        {language === 'ar' ? gov.ar : gov.en}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              {/* Date of Birth */}
              <div>
                <label className="block text-xs sm:text-sm font-bold text-gray-700 mb-2">
                  {language === 'ar' ? 'تاريخ الميلاد' : 'Date of Birth'}
                </label>
                <div className="relative">
                  <Calendar size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
                  <input
                    type="date"
                    value={dateOfBirth}
                    onChange={(e) => setDateOfBirth(e.target.value)}
                    className="w-full pl-10 pr-3 sm:pr-4 py-2 sm:py-3 rounded-xl border-2 border-gray-200 bg-white focus:border-blue-500 focus:ring-2 focus:ring-blue-500/20 transition-all outline-none text-sm"
                  />
                </div>
              </div>

              {/* Address */}
              <div>
                <label className="block text-xs sm:text-sm font-bold text-gray-700 mb-2">
                  {language === 'ar' ? 'العنوان' : 'Address'}
                </label>
                <div className="relative">
                  <MapPin size={16} className="absolute left-3 top-3 text-gray-400" />
                  <textarea
                    value={address}
                    onChange={(e) => setAddress(e.target.value)}
                    rows={3}
                    className="w-full pl-10 pr-3 sm:pr-4 py-2 sm:py-3 rounded-xl border-2 border-gray-200 bg-white focus:border-blue-500 focus:ring-2 focus:ring-blue-500/20 transition-all outline-none resize-none text-sm"
                    placeholder={language === 'ar' ? 'الشارع، المدينة' : 'Street, City'}
                  />
                </div>
              </div>
            </div>
          </motion.div>

          {/* Security Section */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.3 }}
            className="bg-white rounded-2xl p-4 sm:p-6 mb-4 shadow-lg border border-gray-100"
          >
            <h2 className="text-base sm:text-lg font-bold text-gray-900 mb-4 flex items-center gap-2">
              <Lock size={20} className="text-blue-600" />
              {language === 'ar' ? 'الأمان' : 'Security'}
            </h2>

            <button
              onClick={() => setIsPasswordModalOpen(true)}
              className="w-full flex items-center justify-between p-3 sm:p-4 rounded-xl bg-gray-50 hover:bg-gray-100 transition-colors border border-gray-200"
            >
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-xl bg-red-50 flex items-center justify-center">
                  <Lock size={18} className="text-red-600" />
                </div>
                <div className="text-left">
                  <p className="text-sm font-bold text-gray-900">
                    {language === 'ar' ? 'تغيير كلمة المرور' : 'Change Password'}
                  </p>
                  <p className="text-xs text-gray-500">
                    {language === 'ar' ? 'قم بتحديث كلمة المرور الخاصة بك' : 'Update your password'}
                  </p>
                </div>
              </div>
              <svg className="w-5 h-5 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
              </svg>
            </button>
          </motion.div>

          {/* Save Button */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.4 }}
            className="flex justify-end"
          >
            <button
              onClick={handleSaveProfile}
              disabled={saving}
              className="w-full sm:w-auto px-6 sm:px-8 py-3 sm:py-4 bg-gradient-to-r from-blue-600 to-purple-600 text-white rounded-xl font-bold shadow-lg hover:shadow-xl transition-all flex items-center justify-center gap-2 disabled:opacity-50 disabled:cursor-not-allowed text-sm"
            >
              {saving ? (
                <>
                  <div className="animate-spin rounded-full h-5 w-5 border-2 border-white border-t-transparent" />
                  {language === 'ar' ? 'جاري الحفظ...' : 'Saving...'}
                </>
              ) : (
                <>
                  <Save size={18} />
                  {language === 'ar' ? 'حفظ التغييرات' : 'Save Changes'}
                </>
              )}
            </button>
          </motion.div>
        </div>
      </div>

      {/* Change Password Modal */}
      <ChangePasswordModal
        isOpen={isPasswordModalOpen}
        onClose={() => setIsPasswordModalOpen(false)}
      />
    </Layout>
  );
};

export default PatientSettings;
