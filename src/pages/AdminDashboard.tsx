import { useState, useEffect } from 'react';
import { useLanguage } from '@/contexts/LanguageContext';
import SubscriptionBadge from '@/components/SubscriptionBadge';
import { Link } from 'react-router-dom';
import {
  addDoctor,
  getAllDoctors,
  getSubscriptionPlans,
  getPendingRequests,
  getSpecializations,
  updateDoctorInfo,
  toggleDoctorFeaturedStatus,
  getPlatformSettings,
  updatePlatformSettings,
  getSubscriptionRequests,
  updateSubscriptionRequestStatus,
  getAllUsers,
  deleteUser,
  deleteSpecialization,
  updateSpecialization
} from '@/services/firebaseService';
import { db } from '@/config/firebase';
import { collection, addDoc, serverTimestamp } from 'firebase/firestore';
import {
  LayoutDashboard, Users, FileCheck, CreditCard, UserCog, BarChart3, Bell, Settings, Stethoscope, Menu, X, Check, XCircle, Plus, Star, Image as ImageIcon, Trash2, Heart, UserPlus, ShieldCheck, LogOut, Edit, TrendingUp, User, MessageCircle, Calendar, ChevronUp, ChevronDown, AlertTriangle
} from 'lucide-react';
import DoctorRequests from './DoctorRequests';
import SubscriptionPlansNew from './SubscriptionPlansNew';
import SubscriptionRequestsManagement from './SubscriptionRequestsManagement';
import FeaturedDoctorsManagement from './FeaturedDoctorsManagement';
import ArticlesManagement from './ArticlesManagement';
import AdminChatManagement from './AdminChatManagement';
import { useAuth } from '@/contexts/AuthContext';

type Section = 'overview' | 'doctors' | 'featuredDoctors' | 'doctorRequests' | 'subscriptions' | 'subscriptionPlans' | 'users' | 'reports' | 'notifications' | 'settings' | 'specializations' | 'articles' | 'chatManagement';

const AdminDashboard = () => {
  const { isAdmin, currentUser, signOut } = useAuth();
  const { language, t, setLanguage } = useLanguage();
  const [section, setSection] = useState<Section>('overview');
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [isAddingDoctor, setIsAddingDoctor] = useState(false);
  const [isAddingSpecialization, setIsAddingSpecialization] = useState(false);
  const [editingDoctor, setEditingDoctor] = useState<any>(null);
  const [editingSpecialization, setEditingSpecialization] = useState<any>(null);
  const [doctorList, setDoctorList] = useState<any[]>([]);
  const [subscriptionPlans, setSubscriptionPlans] = useState<any[]>([]);
  const [pendingApprovals, setPendingApprovals] = useState<any[]>([]);
  const [subscriptionRequests, setSubscriptionRequests] = useState<any[]>([]);
  const [specializations, setSpecializations] = useState<any[]>([]);
  const [usersList, setUsersList] = useState<any[]>([]);
  const [platformSettings, setPlatformSettings] = useState<any>({ heroImages: [] });
  const [loading, setLoading] = useState(true);
  const [uploading, setUploading] = useState(false);
  const [expandedDates, setExpandedDates] = useState<{ [key: string]: boolean }>({});

  const [newDoctor, setNewDoctor] = useState({
    name: '',
    nameAr: '',
    email: '',
    password: '',
    specialization: '',
    governorate: '',
    price: '',
    clinicAddress: '',
    experience: '0',
    promotionBadge: 'none',
    totalPatients: 0,
    rating: 0,
    totalReviews: 0
  });

  const [newSpecialization, setNewSpecialization] = useState({
    key: '',
    nameAr: '',
    nameEn: '',
    icon: '',
  });

  // Egyptian Governorates with translations
  const egyptianGovernorates = [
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
    { ar: 'شمال سيناء', en: 'North Sinai' },
    { ar: 'جنوب سيناء', en: 'South Sinai' },
  ];

  useEffect(() => {
    fetchData();
  }, []);

  const fetchData = async () => {
    try {
      const [doctors, plans, requests, specs, subRequests, settings, users] = await Promise.all([
        getAllDoctors(),
        getSubscriptionPlans(),
        getPendingRequests(),
        getSpecializations(),
        getSubscriptionRequests(),
        getPlatformSettings(),
        getAllUsers()
      ]);
      setDoctorList(doctors);
      setSubscriptionPlans(plans);
      setPendingApprovals(requests);
      setSpecializations(specs);
      setSubscriptionRequests(subRequests);
      setUsersList(users);
      setPlatformSettings(settings || { heroImages: [] });
    } catch (error) {
      console.error("Failed to fetch data", error);
    } finally {
      setLoading(false);
    }
  };

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setNewDoctor({ ...newDoctor, [e.target.name]: e.target.value });
  };

  const handleSaveDoctor = async () => {
    try {
      if (!newDoctor.email || !newDoctor.password || !newDoctor.nameAr) {
        alert(t('adminDash.fillBasicFields'));
        return;
      }
      
      // Find the selected specialization to get both names
      const selectedSpec = specializations.find(s => s.nameAr === newDoctor.specialization || s.key === newDoctor.specialization);
      
      await addDoctor({
        ...newDoctor,
        specialization: newDoctor.specialization,
        specializationNameAr: selectedSpec?.nameAr || newDoctor.specialization,
        specializationNameEn: selectedSpec?.nameEn || newDoctor.specialization,
        promotionBadge: newDoctor.promotionBadge === 'none' ? null : newDoctor.promotionBadge,
        governorate: newDoctor.governorate,
        workingHours: {},
        experience: Number(newDoctor.experience) || 0,
        totalPatients: Number(newDoctor.totalPatients) || 0,
        rating: Number(newDoctor.rating) || 0,
        totalReviews: Number(newDoctor.totalReviews) || 0,
        consultationPrice: Number(newDoctor.price) || 0,
        bio: '',
        role: 'doctor'
      });
      alert(t('adminDash.doctorAddedSuccess'));
      setIsAddingDoctor(false);
      setNewDoctor({
        name: '',
        nameAr: '',
        email: '',
        password: '',
        specialization: '',
        governorate: '',
        price: '',
        clinicAddress: '',
        experience: '0',
        promotionBadge: 'none',
        totalPatients: 0,
        rating: 0,
        totalReviews: 0
      });
      fetchData();
    } catch (error: any) {
      console.error(error);
      alert(t('adminDash.errorOccurredTryAgain') + ': ' + (error.message || ''));
    }
  };

  const handleSpecializationInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setNewSpecialization({ ...newSpecialization, [e.target.name]: e.target.value });
  };

  const handleSaveSpecialization = async () => {
    try {
      if (!newSpecialization.key || !newSpecialization.nameAr || !newSpecialization.nameEn) {
        alert(t('adminDash.fillAllRequiredFields'));
        return;
      }

      await addDoc(collection(db, 'specializations'), {
        key: newSpecialization.key,
        nameAr: newSpecialization.nameAr,
        nameEn: newSpecialization.nameEn,
        icon: newSpecialization.icon || '🩺',
        createdAt: serverTimestamp(),
      });

      alert(t('adminDash.specializationAddedSuccess'));
      setIsAddingSpecialization(false);
      setNewSpecialization({ key: '', nameAr: '', nameEn: '', icon: '' });
      fetchData();
    } catch (error: any) {
      console.error(error);
      alert(t('adminDash.errorOccurredTryAgain') + ': ' + (error.message || ''));
    }
  };

  const handleUpdateSpecialization = async () => {
    try {
      if (!editingSpecialization) return;
      if (!editingSpecialization.key || !editingSpecialization.nameAr || !editingSpecialization.nameEn) {
        alert(t('adminDash.fillAllRequiredFields'));
        return;
      }

      await updateSpecialization(editingSpecialization.id, {
        key: editingSpecialization.key,
        nameAr: editingSpecialization.nameAr,
        nameEn: editingSpecialization.nameEn,
      });

      alert(t('adminDash.specializationUpdated'));
      setEditingSpecialization(null);
      fetchData();
    } catch (error: any) {
      console.error(error);
      alert(t('adminDash.errorOccurredTryAgain') + ': ' + (error.message || ''));
    }
  };

  const handleDeleteSpecialization = async (specId: string, specKey: string, specName: string) => {
    const confirmMessage = `⚠️ ${t('adminDash.confirmDeleteSpec')} "${specName}"?\n\n${t('adminDash.deleteSpecWarning')}\n\n${t('adminDash.cannotUndo')}`;

    if (confirm(confirmMessage)) {
      // Double confirmation for safety
      const doubleConfirm = prompt(t('adminDash.typeDeleteToConfirm'));

      if ((language === 'ar' && doubleConfirm === 'حذف') || (language === 'en' && doubleConfirm === 'DELETE') || doubleConfirm === 'DELETE') {
        try {
          setLoading(true);
          await deleteSpecialization(specId, specKey);
          alert(t('adminDash.specializationDeleted'));
          fetchData();
        } catch (error: any) {
          console.error(error);
          alert(t('adminDash.errorOccurredTryAgain') + ': ' + (error.message || ''));
        } finally {
          setLoading(false);
        }
      } else {
        alert(t('adminDash.deletionCancelled'));
      }
    }
  };

  const handleEditDoctor = (doctor: any) => {
    setEditingDoctor({
      id: doctor.id,
      nameAr: doctor.nameAr || doctor.displayName || '',
      name: doctor.name || '',
      specialization: doctor.specialization || '',
      bio: doctor.bio || '',
      clinicAddress: doctor.clinicAddress || doctor.address || '',
      phone: doctor.phone || '',
      experience: doctor.experience || 0,
      totalPatients: doctor.totalPatients || 0,
      rating: doctor.rating || 0,
      consultationPrice: doctor.consultationPrice || 0,
      totalReviews: doctor.totalReviews || 0,
      governorate: doctor.governorate || '',
      promotionBadge: doctor.promotionBadge || 'none',
    });
  };

  const handleUpdateDoctor = async () => {
    try {
      if (!editingDoctor) return;

      // Find the selected specialization to get both names
      const selectedSpec = specializations.find(s => s.nameAr === editingDoctor.specialization || s.key === editingDoctor.specialization);

      await updateDoctorInfo(editingDoctor.id, {
        nameAr: editingDoctor.nameAr,
        name: editingDoctor.name,
        specialization: editingDoctor.specialization,
        specializationNameAr: selectedSpec?.nameAr || editingDoctor.specialization,
        specializationNameEn: selectedSpec?.nameEn || editingDoctor.specialization,
        bio: editingDoctor.bio,
        clinicAddress: editingDoctor.clinicAddress,
        phone: editingDoctor.phone,
        governorate: editingDoctor.governorate,
        experience: editingDoctor.experience,
        totalPatients: editingDoctor.totalPatients,
        rating: editingDoctor.rating,
        consultationPrice: editingDoctor.consultationPrice,
        totalReviews: editingDoctor.totalReviews,
        promotionBadge: editingDoctor.promotionBadge === 'none' ? null : editingDoctor.promotionBadge,
      });


      alert(t('adminDash.doctorInfoUpdatedSuccess'));
      setEditingDoctor(null);
      fetchData();
    } catch (error: any) {
      console.error(error);
      alert(t('adminDash.errorOccurredTryAgain') + ': ' + (error.message || ''));
    }
  };

  const handleToggleFeatured = async (doctorId: string, currentStatus: boolean) => {
    try {
      await toggleDoctorFeaturedStatus(doctorId, !currentStatus);
      setDoctorList(prev => prev.map(d => d.id === doctorId ? { ...d, isFeatured: !currentStatus } : d));
    } catch (e) {
      alert(t('adminDash.errorUpdatingFeaturedStatus'));
    }
  };

  const handleApproveSubscription = async (req: any) => {
    try {
      await updateSubscriptionRequestStatus(req.id, req.doctorId, 'approved', req.targetLevel);
      alert(t('adminDash.upgradeRequestApproved'));
      fetchData();
    } catch (e) {
      alert(t('adminDash.errorDuringApproval'));
    }
  };

  const handleRejectSubscription = async (req: any) => {
    try {
      await updateSubscriptionRequestStatus(req.id, req.doctorId, 'rejected');
      alert(t('adminDash.requestRejected'));
      fetchData();
    } catch (e) {
      alert(t('adminDash.errorDuringRejection'));
    }
  };

  const handleDeleteUser = async (userId: string, userName: string, userRole: string) => {
    const roleText = userRole === 'doctor' ? t('adminDash.doctor') : userRole === 'admin' ? t('adminDash.admin') : t('adminDash.patient');

    const confirmMessage = language === 'ar'
      ? `⚠️ ${t('adminDash.confirmDeleteUser')} ${roleText} "${userName}"?\n\n${t('adminDash.willDelete')}:\n• ${t('adminDash.account')}\n• ${t('adminDash.allRelatedData')}\n• ${t('adminDash.appointments')}\n• ${t('adminDash.chats')}\n• ${t('adminDash.notificationsData')}\n\n⚠️ ${t('adminDash.cannotUndo')}!`
      : `⚠️ ${t('adminDash.confirmDeleteUser')} ${roleText} "${userName}"?\n\n${t('adminDash.willDelete')}:\n• ${t('adminDash.account')}\n• ${t('adminDash.allRelatedData')}\n• ${t('adminDash.appointments')}\n• ${t('adminDash.chats')}\n• ${t('adminDash.notificationsData')}\n\n⚠️ ${t('adminDash.cannotUndo')}!`;

    if (!confirm(confirmMessage)) {
      return;
    }

    // Prevent deleting yourself
    if (userId === currentUser?.uid) {
      alert('❌ ' + t('adminDash.cannotDeleteOwnAccount'));
      return;
    }

    setLoading(true);
    try {
      await deleteUser(userId, userRole);
      alert(`✅ ${t('adminDash.userDeletedSuccess')}: ${roleText} "${userName}"`);
      await fetchData();
    } catch (error: any) {
      console.error('Error deleting user:', error);
      alert('❌ ' + t('adminDash.errorDuringDeletion') + ': ' + (error.message || ''));
    } finally {
      setLoading(false);
    }
  };

  const removeHeroImage = async (imageToRemove: any) => {
    try {
      const newImages = platformSettings.heroImages.filter((img: any) => {
        const urlA = typeof img === 'string' ? img : img.url;
        const urlToRemove = typeof imageToRemove === 'string' ? imageToRemove : imageToRemove.url;
        return urlA !== urlToRemove;
      });
      await updatePlatformSettings({ ...platformSettings, heroImages: newImages });
      setPlatformSettings({ ...platformSettings, heroImages: newImages });
    } catch (e) {
      alert(t('adminDash.errorDeletingImage'));
    }
  };

  const sidebarItems: { key: Section; labelAr: string; labelEn: string; icon: any }[] = [
    { key: 'overview', labelAr: 'نظرة عامة', labelEn: 'Overview', icon: LayoutDashboard },
    { key: 'doctors', labelAr: 'الأطباء', labelEn: 'Doctors', icon: Stethoscope },
    { key: 'featuredDoctors', labelAr: 'الأطباء المميزين', labelEn: 'Featured Doctors', icon: Star },
    { key: 'doctorRequests', labelAr: 'طلبات الأطباء', labelEn: 'Doctor Requests', icon: UserPlus },
    { key: 'specializations', labelAr: 'التخصصات', labelEn: 'Specializations', icon: Users },
    { key: 'articles', labelAr: 'المقالات الطبية', labelEn: 'Medical Articles', icon: FileCheck },
    { key: 'chatManagement', labelAr: 'إدارة المحادثات', labelEn: 'Chat Management', icon: MessageCircle },
    { key: 'subscriptions', labelAr: 'طلبات الاشتراكات', labelEn: 'Subscription Requests', icon: CreditCard },
    { key: 'subscriptionPlans', labelAr: 'خطط الاشتراكات', labelEn: 'Subscription Plans', icon: ShieldCheck },
    { key: 'users', labelAr: 'المستخدمين', labelEn: 'Users', icon: UserCog },
    { key: 'settings', labelAr: 'الإعدادات', labelEn: 'Settings', icon: Settings },
  ];

  const overviewStats = [
    { labelAr: 'إجمالي الأطباء', labelEn: 'Total Doctors', value: doctorList.length.toString(), icon: Stethoscope },
    { labelAr: 'إجمالي المستخدمين', labelEn: 'Total Users', value: usersList.length.toString(), icon: Users },
    { labelAr: 'إجمالي المرضى', labelEn: 'Total Patients', value: usersList.filter(u => u.role === 'patient').length.toString(), icon: UserCog },
    { labelAr: 'طلبات الانضمام', labelEn: 'Join Requests', value: pendingApprovals.filter(r => r.status === 'pending').length.toString(), icon: FileCheck },
    { labelAr: 'الأطباء الأكثر اختياراً', labelEn: 'Featured Doctors', value: doctorList.filter(d => d.isFeatured).length.toString(), icon: Star },
  ];

  if (!isAdmin && !loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-background">
        <div className="text-center p-8 bg-card rounded-2xl border border-border shadow-xl">
          <ShieldCheck size={48} className="text-rose-500 mx-auto mb-4" />
          <h2 className="text-2xl font-bold mb-2">{t('adminDash.accessDenied')}</h2>
          <p className="text-muted-foreground mb-6">{t('adminDash.noPermission')}</p>
          <Link to="/" className="px-6 py-2 bg-primary text-primary-foreground rounded-lg font-bold">{t('adminDash.backToHome')}</Link>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen flex bg-gradient-to-br from-slate-50 via-blue-50/30 to-purple-50/20" dir={language === 'ar' ? 'rtl' : 'ltr'}>
      {loading ? (
        <div className="flex items-center justify-center w-full min-h-screen">
          <div className="text-center">
            <div className="relative w-16 h-16 mx-auto mb-4">
              <div className="absolute inset-0 rounded-full border-4 border-blue-200 animate-ping"></div>
              <div className="relative rounded-full h-16 w-16 border-4 border-t-blue-600 border-r-purple-600 border-b-blue-200 border-l-purple-200 animate-spin"></div>
            </div>
            <p className="text-slate-600 font-medium">{t('common.loading')}</p>
          </div>
        </div>
      ) : (
        <>
          {/* Modern Sidebar with Gradient */}
          <aside className={`fixed inset-y-0 ${language === 'ar' ? 'right-0' : 'left-0'} z-50 w-64 bg-gradient-to-b from-slate-900 via-slate-800 to-slate-900 backdrop-blur-xl transform transition-all duration-300 lg:relative lg:translate-x-0 shadow-2xl ${sidebarOpen ? 'translate-x-0' : (language === 'ar' ? 'translate-x-full' : '-translate-x-full')}`}>
            {/* Header with Logo */}
            <div className="p-4 border-b border-white/10">
              <Link to="/" className="flex items-center gap-2.5 group">
                <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-blue-500 to-purple-600 flex items-center justify-center shadow-lg shadow-blue-500/50 group-hover:shadow-blue-500/70 transition-all group-hover:scale-105">
                  <Stethoscope size={18} className="text-white" />
                </div>
                <div>
                  <span className="font-bold text-white text-sm block leading-tight">Health Connect</span>
                  <span className="text-[10px] text-slate-400 font-medium">Admin Panel</span>
                </div>
              </Link>
              <button onClick={() => setSidebarOpen(false)} className="lg:hidden absolute top-4 right-4 text-white/60 hover:text-white"><X size={18} /></button>
            </div>

            {/* Navigation */}
            <nav className="px-3 py-4 space-y-1.5 overflow-y-auto h-[calc(100vh-160px)]">
              {sidebarItems.map(item => (
                <button
                  key={item.key}
                  onClick={() => { setSection(item.key); setSidebarOpen(false); }}
                  className={`w-full flex items-center gap-2.5 px-3 py-2.5 rounded-lg text-xs font-semibold transition-all duration-200 group ${
                    section === item.key 
                      ? 'bg-gradient-to-r from-blue-500 to-purple-600 text-white shadow-lg shadow-blue-500/30' 
                      : 'text-slate-300 hover:bg-white/5 hover:text-white'
                  }`}
                >
                  <div className={`p-1.5 rounded-lg ${section === item.key ? 'bg-white/20' : 'bg-white/5 group-hover:bg-white/10'}`}>
                    <item.icon size={16} />
                  </div>
                  <span>{language === 'ar' ? item.labelAr : item.labelEn}</span>
                </button>
              ))}
            </nav>

            {/* Logout Button */}
            <div className="absolute bottom-0 left-0 right-0 p-3 border-t border-white/10 bg-slate-900/50 backdrop-blur">
              <button
                onClick={async () => {
                  await signOut();
                  window.location.href = '/';
                }}
                className="w-full flex items-center gap-2.5 px-3 py-2.5 rounded-lg text-xs font-semibold text-red-400 hover:bg-red-500/10 hover:text-red-300 transition-all"
              >
                <LogOut size={16} />
                {t('common.logout')}
              </button>
            </div>
          </aside>

          {/* Main Content Area */}
          <div className="flex-1 min-h-screen relative">
            {/* Mobile Overlay */}
            {sidebarOpen && (
              <div
                className="fixed inset-0 bg-slate-900/60 backdrop-blur-sm z-40 lg:hidden"
                onClick={() => setSidebarOpen(false)}
              />
            )}

            {/* Modern Header */}
            <header className="h-20 bg-white/80 backdrop-blur-xl border-b border-slate-200/60 flex items-center justify-between px-6 sticky top-0 z-30 shadow-sm">
              <div className="flex items-center gap-4">
                <button 
                  onClick={() => setSidebarOpen(true)} 
                  className="lg:hidden p-2.5 hover:bg-slate-100 rounded-xl transition-colors"
                >
                  <Menu size={20} className="text-slate-700" />
                </button>
                <div>
                  <h2 className="text-xl font-bold bg-gradient-to-r from-slate-900 to-slate-700 bg-clip-text text-transparent">
                    {language === 'ar' ? sidebarItems.find(i => i.key === section)?.labelAr : sidebarItems.find(i => i.key === section)?.labelEn}
                  </h2>
                  <p className="text-xs text-slate-500 font-medium mt-0.5">Welcome back, Admin</p>
                </div>
              </div>
              <div className="flex items-center gap-3">
                {/* Language Switcher */}
                <div className="flex items-center bg-slate-100 rounded-xl p-1">
                  <button 
                    onClick={() => setLanguage('en')} 
                    className={`px-3 py-1.5 text-xs font-bold rounded-lg transition-all ${
                      language === 'en' 
                        ? 'bg-white text-slate-900 shadow-sm' 
                        : 'text-slate-500 hover:text-slate-700'
                    }`}
                  >
                    EN
                  </button>
                  <button 
                    onClick={() => setLanguage('ar')} 
                    className={`px-3 py-1.5 text-xs font-bold rounded-lg transition-all ${
                      language === 'ar' 
                        ? 'bg-white text-slate-900 shadow-sm' 
                        : 'text-slate-500 hover:text-slate-700'
                    }`}
                  >
                    AR
                  </button>
                </div>
                {/* Admin Avatar */}
                <div className="w-11 h-11 rounded-xl bg-gradient-to-br from-blue-500 to-purple-600 flex items-center justify-center text-sm font-bold text-white shadow-lg shadow-blue-500/30">
                  A
                </div>
              </div>
            </header>

            {/* Main Content with Modern Overview */}
            <main className="p-6 lg:p-8 space-y-8">
              {section === 'overview' && (
                <div className="space-y-8">
                  {/* Welcome Banner */}
                  <div className="relative bg-gradient-to-br from-blue-600 via-purple-600 to-pink-500 rounded-3xl p-8 overflow-hidden shadow-2xl">
                    <div className="absolute inset-0 bg-[url('data:image/svg+xml;base64,PHN2ZyB3aWR0aD0iMjAwIiBoZWlnaHQ9IjIwMCIgeG1sbnM9Imh0dHA6Ly93d3cudzMub3JnLzIwMDAvc3ZnIj48ZGVmcz48cGF0dGVybiBpZD0iZ3JpZCIgd2lkdGg9IjQwIiBoZWlnaHQ9IjQwIiBwYXR0ZXJuVW5pdHM9InVzZXJTcGFjZU9uVXNlIj48cGF0aCBkPSJNIDQwIDAgTCAwIDAgMCA0MCIgZmlsbD0ibm9uZSIgc3Ryb2tlPSJ3aGl0ZSIgc3Ryb2tlLW9wYWNpdHk9IjAuMSIgc3Ryb2tlLXdpZHRoPSIxIi8+PC9wYXR0ZXJuPjwvZGVmcz48cmVjdCB3aWR0aD0iMTAwJSIgaGVpZ2h0PSIxMDAlIiBmaWxsPSJ1cmwoI2dyaWQpIi8+PC9zdmc+')] opacity-30"></div>
                    <div className="relative z-10 flex items-center justify-between">
                      <div>
                        <h1 className="text-3xl md:text-4xl font-black text-white mb-2">
                          {language === 'ar' ? 'مرحباً بك، Admin' : 'Welcome back, Admin'}
                        </h1>
                        <p className="text-white/80 text-sm md:text-base font-medium">
                          {language === 'ar' ? 'إليك نظرة عامة على نظامك اليوم' : "Here's what's happening with your system today"}
                        </p>
                      </div>
                      <div className="hidden md:block">
                        <div className="w-24 h-24 rounded-full bg-white/20 backdrop-blur-xl flex items-center justify-center">
                          <Stethoscope size={48} className="text-white" />
                        </div>
                      </div>
                    </div>
                  </div>

                  {/* Stats Grid - Modern Design */}
                  <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
                    {overviewStats.map((s, index) => {
                      const gradients = [
                        { from: 'from-blue-500', to: 'to-cyan-400', shadow: 'shadow-blue-500/30', bg: 'bg-blue-50' },
                        { from: 'from-purple-500', to: 'to-pink-400', shadow: 'shadow-purple-500/30', bg: 'bg-purple-50' },
                        { from: 'from-emerald-500', to: 'to-teal-400', shadow: 'shadow-emerald-500/30', bg: 'bg-emerald-50' },
                        { from: 'from-amber-500', to: 'to-orange-400', shadow: 'shadow-amber-500/30', bg: 'bg-amber-50' },
                        { from: 'from-rose-500', to: 'to-pink-400', shadow: 'shadow-rose-500/30', bg: 'bg-rose-50' }
                      ];
                      const gradient = gradients[index % gradients.length];

                      return (
                        <div 
                          key={language === 'ar' ? s.labelAr : s.labelEn}
                          className="group relative"
                          style={{ animationDelay: `${index * 100}ms` }}
                        >
                          {/* Card */}
                          <div className="relative bg-white rounded-3xl p-6 shadow-xl hover:shadow-2xl transition-all duration-500 hover:-translate-y-2 border border-slate-100 overflow-hidden">
                            {/* Animated Background Pattern */}
                            <div className={`absolute inset-0 ${gradient.bg} opacity-0 group-hover:opacity-100 transition-opacity duration-500`}></div>
                            
                            {/* Floating Circles */}
                            <div className={`absolute -top-10 -right-10 w-32 h-32 bg-gradient-to-br ${gradient.from} ${gradient.to} rounded-full blur-3xl opacity-20 group-hover:opacity-30 transition-opacity`}></div>
                            <div className={`absolute -bottom-10 -left-10 w-32 h-32 bg-gradient-to-br ${gradient.from} ${gradient.to} rounded-full blur-3xl opacity-10 group-hover:opacity-20 transition-opacity`}></div>

                            {/* Content */}
                            <div className="relative z-10">
                              {/* Icon */}
                              <div className={`w-16 h-16 rounded-2xl bg-gradient-to-br ${gradient.from} ${gradient.to} flex items-center justify-center mb-4 shadow-lg ${gradient.shadow} group-hover:scale-110 group-hover:rotate-6 transition-all duration-500`}>
                                <s.icon size={28} className="text-white" />
                              </div>

                              {/* Value */}
                              <div className="mb-2">
                                <div className="text-4xl font-black text-slate-900 mb-1 group-hover:scale-105 transition-transform">
                                  {s.value}
                                </div>
                                <div className={`h-1 w-12 bg-gradient-to-r ${gradient.from} ${gradient.to} rounded-full group-hover:w-20 transition-all duration-500`}></div>
                              </div>

                              {/* Label */}
                              <p className="text-sm font-bold text-slate-600 group-hover:text-slate-900 transition-colors">
                                {language === 'ar' ? s.labelAr : s.labelEn}
                              </p>
                            </div>
                          </div>
                        </div>
                      );
                    })}
                  </div>


                </div>
              )}

              {section === 'doctors' && (
                <div className="space-y-3 md:space-y-4">
                  <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-3">
                    <h3 className="text-lg md:text-xl font-bold">{t('adminDash.manageDoctorsTitle')}</h3>
                    <button
                      onClick={() => setIsAddingDoctor(!isAddingDoctor)}
                      className="w-full sm:w-auto px-4 md:px-6 py-2 md:py-2.5 bg-gradient-to-r from-blue-600 to-purple-600 text-white rounded-xl text-xs md:text-sm font-bold hover:shadow-lg hover:shadow-blue-500/50 active:scale-95 transition-all flex items-center justify-center gap-2"
                    >
                      <Plus size={16} className="md:hidden" />
                      <Plus size={18} className="hidden md:block" />
                      {isAddingDoctor ? t('adminDash.cancel') : t('adminDash.addNewDoctor')}
                    </button>
                  </div>

                  {isAddingDoctor && (
                    <div className="bg-white rounded-2xl border border-slate-200 p-4 md:p-6 shadow-xl animate-in fade-in slide-in-from-top-4">
                      <h3 className="text-base md:text-lg font-bold mb-4 md:mb-6 bg-gradient-to-r from-slate-900 to-slate-700 bg-clip-text text-transparent">{t('adminDash.newDoctorInfo')}</h3>
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-5 mb-8">
                        <div className="space-y-1.5">
                          <label className="text-xs font-bold text-muted-foreground">{t('adminDash.nameEn')}</label>
                          <input name="name" value={newDoctor.name} onChange={handleInputChange} className="w-full px-4 py-3 rounded-xl border border-input bg-background focus:ring-2 focus:ring-primary/20 transition-all outline-none" placeholder="Dr. John Doe" />
                        </div>
                        <div className="space-y-1.5">
                          <label className="text-xs font-bold text-muted-foreground">{t('adminDash.nameAr')}</label>
                          <input name="nameAr" value={newDoctor.nameAr} onChange={handleInputChange} className="w-full px-4 py-3 rounded-xl border border-input bg-background focus:ring-2 focus:ring-primary/20 transition-all outline-none" placeholder="د. أحمد محمد" />
                        </div>
                        <div className="space-y-1.5">
                          <label className="text-xs font-bold text-muted-foreground">{t('adminDash.email')}</label>
                          <input name="email" value={newDoctor.email} onChange={handleInputChange} className="w-full px-4 py-3 rounded-xl border border-input bg-background focus:ring-2 focus:ring-primary/20 transition-all outline-none" placeholder={t('common.emailPlaceholder')} />
                        </div>
                        <div className="space-y-1.5">
                          <label className="text-xs font-bold text-muted-foreground">{t('adminDash.password')}</label>
                          <input name="password" value={newDoctor.password} onChange={handleInputChange} className="w-full px-4 py-3 rounded-xl border border-input bg-background focus:ring-2 focus:ring-primary/20 transition-all outline-none" placeholder={t('common.passwordPlaceholder')} type="password" />
                        </div>
                        <div className="space-y-1.5">
                          <label className="text-xs font-bold text-muted-foreground">{t('adminDash.specialization')}</label>
                          <select
                            name="specialization"
                            value={newDoctor.specialization}
                            onChange={(e) => setNewDoctor({ ...newDoctor, specialization: e.target.value })}
                            className="w-full px-4 py-3 rounded-xl border border-input bg-background focus:ring-2 focus:ring-primary/20 transition-all outline-none"
                          >
                            <option value="">{t('adminDash.selectSpecialization')}</option>
                            {specializations.map(spec => (
                              <option key={spec.id} value={spec.key}>
                                {language === 'ar' ? spec.nameAr : spec.nameEn}
                              </option>
                            ))}
                          </select>
                        </div>
                        <div className="space-y-1.5">
                          <label className="text-xs font-bold text-muted-foreground">{t('adminDash.governorate')}</label>
                          <select
                            name="governorate"
                            value={newDoctor.governorate}
                            onChange={(e) => setNewDoctor({ ...newDoctor, governorate: e.target.value })}
                            className="w-full px-4 py-3 rounded-xl border border-input bg-background focus:ring-2 focus:ring-primary/20 transition-all outline-none"
                          >
                            <option value="">{t('adminDash.selectGovernorate')}</option>
                            {egyptianGovernorates.map(gov => (
                              <option key={gov.ar} value={gov.ar}>
                                {language === 'ar' ? gov.ar : gov.en}
                              </option>
                            ))}
                          </select>
                        </div>
                        <div className="space-y-1.5">
                          <label className="text-xs font-bold text-muted-foreground">{t('adminDash.consultationPrice')}</label>
                          <input name="price" value={newDoctor.price} onChange={handleInputChange} className="w-full px-4 py-3 rounded-xl border border-input bg-background focus:ring-2 focus:ring-primary/20 transition-all outline-none" placeholder="500" type="number" />
                        </div>
                        <div className="space-y-1.5">
                          <label className="text-xs font-bold text-muted-foreground">{t('adminDash.experience')}</label>
                          <input name="experience" value={newDoctor.experience} onChange={handleInputChange} className="w-full px-4 py-3 rounded-xl border border-input bg-background focus:ring-2 focus:ring-primary/20 transition-all outline-none" placeholder="10" type="number" />
                        </div>
                        <div className="space-y-1.5">
                          <label className="text-xs font-bold text-muted-foreground">{t('adminDash.totalPatientsCount')}</label>
                          <input name="totalPatients" value={newDoctor.totalPatients} onChange={handleInputChange} className="w-full px-4 py-3 rounded-xl border border-input bg-background focus:ring-2 focus:ring-primary/20 transition-all outline-none" placeholder="500" type="number" />
                        </div>
                        <div className="space-y-1.5">
                          <label className="text-xs font-bold text-muted-foreground">{t('adminDash.ratingOutOf5')}</label>
                          <input name="rating" value={newDoctor.rating} onChange={handleInputChange} className="w-full px-4 py-3 rounded-xl border border-input bg-background focus:ring-2 focus:ring-primary/20 transition-all outline-none" placeholder="4.5" type="number" step="0.1" min="0" max="5" />
                        </div>
                        <div className="space-y-1.5">
                          <label className="text-xs font-bold text-muted-foreground">{t('adminDash.totalReviews')}</label>
                          <input name="totalReviews" value={newDoctor.totalReviews} onChange={handleInputChange} className="w-full px-4 py-3 rounded-xl border border-input bg-background focus:ring-2 focus:ring-primary/20 transition-all outline-none" placeholder="120" type="number" />
                        </div>
                        <div className="space-y-1.5">
                          <label className="text-xs font-bold text-muted-foreground">{t('adminDash.promotionBadge')}</label>
                          <select
                            name="promotionBadge"
                            value={newDoctor.promotionBadge || 'none'}
                            onChange={(e) => setNewDoctor({ ...newDoctor, promotionBadge: e.target.value })}
                            className="w-full px-4 py-3 rounded-xl border border-input bg-background focus:ring-2 focus:ring-primary/20 transition-all outline-none"
                          >
                            <option value="none">{t('adminDash.noBadge')}</option>
                            <option value="blue">{t('adminDash.blueBadge')}</option>
                            <option value="gold">{t('adminDash.goldBadge')}</option>
                          </select>
                        </div>
                        <div className="space-y-1.5">
                          <label className="text-xs font-bold text-muted-foreground">{t('adminDash.clinicAddress')}</label>
                          <input name="clinicAddress" value={newDoctor.clinicAddress} onChange={handleInputChange} className="w-full px-4 py-3 rounded-xl border border-input bg-background focus:ring-2 focus:ring-primary/20 transition-all outline-none" placeholder="شارع، مدينة" />
                        </div>
                      </div>
                      <div className="flex justify-end gap-3">
                        <button onClick={() => setIsAddingDoctor(false)} className="px-6 py-3 text-muted-foreground font-bold hover:bg-muted rounded-xl transition-all">{t('common.cancel')}</button>
                        <button onClick={handleSaveDoctor} className="px-10 py-3 bg-primary text-primary-foreground rounded-xl font-bold shadow-lg shadow-primary/20 active:scale-95 transition-all">{t('adminDash.saveData')}</button>
                      </div>
                    </div>
                  )}

                  {editingDoctor && (
                    <div className="bg-card rounded-xl border border-border p-6 animate-in slide-in-from-top-4">
                      <h3 className="text-lg font-semibold mb-4">{t('adminDash.newDoctorInfo')}</h3>
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-4">
                        <div>
                          <label className="block text-sm font-medium text-foreground mb-1.5">{t('adminDash.nameAr')}</label>
                          <input
                            type="text"
                            value={editingDoctor.nameAr}
                            onChange={(e) => setEditingDoctor({ ...editingDoctor, nameAr: e.target.value })}
                            className="w-full px-4 py-2 rounded-lg border border-input bg-background"
                            placeholder="د. أحمد محمد"
                          />
                        </div>
                        <div>
                          <label className="block text-sm font-medium text-foreground mb-1.5">{t('adminDash.nameEn')}</label>
                          <input
                            type="text"
                            value={editingDoctor.name}
                            onChange={(e) => setEditingDoctor({ ...editingDoctor, name: e.target.value })}
                            className="w-full px-4 py-2 rounded-lg border border-input bg-background"
                            placeholder="Dr. Ahmed Mohamed"
                          />
                        </div>
                        <div>
                          <label className="block text-sm font-medium text-foreground mb-1.5">{t('adminDash.specialization')}</label>
                          <select
                            value={editingDoctor.specialization}
                            onChange={(e) => setEditingDoctor({ ...editingDoctor, specialization: e.target.value })}
                            className="w-full px-4 py-2 rounded-lg border border-input bg-background"
                          >
                            <option value="">{t('adminDash.selectSpecialization')}</option>
                            {specializations.map(spec => (
                              <option key={spec.id} value={spec.key}>
                                {language === 'ar' ? spec.nameAr : spec.nameEn}
                              </option>
                            ))}
                          </select>
                        </div>
                        <div>
                          <label className="block text-sm font-medium text-foreground mb-1.5">{t('adminDash.phone')}</label>
                          <input
                            type="tel"
                            value={editingDoctor.phone}
                            onChange={(e) => setEditingDoctor({ ...editingDoctor, phone: e.target.value })}
                            className="w-full px-4 py-2 rounded-lg border border-input bg-background"
                            placeholder={t('common.phonePlaceholder')}
                          />
                        </div>
                        <div>
                          <label className="block text-sm font-medium text-foreground mb-1.5">{t('adminDash.governorate')}</label>
                          <select
                            value={editingDoctor.governorate}
                            onChange={(e) => setEditingDoctor({ ...editingDoctor, governorate: e.target.value })}
                            className="w-full px-4 py-2 rounded-lg border border-input bg-background"
                          >
                            <option value="">{t('adminDash.selectGovernorate')}</option>
                            {egyptianGovernorates.map(gov => (
                              <option key={gov.ar} value={gov.ar}>
                                {language === 'ar' ? gov.ar : gov.en}
                              </option>
                            ))}
                          </select>
                        </div>
                        <div>
                          <label className="block text-sm font-medium text-foreground mb-1.5">{t('adminDash.clinicAddress')}</label>
                          <input
                            type="text"
                            value={editingDoctor.clinicAddress}
                            onChange={(e) => setEditingDoctor({ ...editingDoctor, clinicAddress: e.target.value })}
                            className="w-full px-4 py-2 rounded-lg border border-input bg-background"
                            placeholder={language === 'ar' ? 'شارع، مبنى، رقم' : 'Street, Building, Number'}
                          />
                        </div>
                        <div>
                          <label className="block text-sm font-medium text-foreground mb-1.5">{t('adminDash.yearsExperience')}</label>
                          <input
                            type="number"
                            value={editingDoctor.experience}
                            onChange={(e) => setEditingDoctor({ ...editingDoctor, experience: Number(e.target.value) })}
                            className="w-full px-4 py-2 rounded-lg border border-input bg-background"
                            placeholder={language === 'ar' ? 'مثال: 10' : 'Example: 10'}
                          />
                        </div>
                        <div>
                          <label className="block text-sm font-medium text-foreground mb-1.5">{t('adminDash.patientsCount')}</label>
                          <input
                            type="number"
                            value={editingDoctor.totalPatients}
                            onChange={(e) => setEditingDoctor({ ...editingDoctor, totalPatients: Number(e.target.value) })}
                            className="w-full px-4 py-2 rounded-lg border border-input bg-background"
                            placeholder={language === 'ar' ? 'مثال: 500' : 'Example: 500'}
                          />
                        </div>
                        <div>
                          <label className="block text-sm font-medium text-foreground mb-1.5">{t('adminDash.ratingOutOf5')}</label>
                          <input
                            type="number"
                            step="0.1"
                            min="0"
                            max="5"
                            value={editingDoctor.rating}
                            onChange={(e) => setEditingDoctor({ ...editingDoctor, rating: Number(e.target.value) })}
                            className="w-full px-4 py-2 rounded-lg border border-input bg-background"
                            placeholder={language === 'ar' ? 'مثال: 4.5' : 'Example: 4.5'}
                          />
                        </div>
                        <div>
                          <label className="block text-sm font-medium text-foreground mb-1.5">{t('adminDash.reviewsCount')}</label>
                          <input
                            type="number"
                            value={editingDoctor.totalReviews}
                            onChange={(e) => setEditingDoctor({ ...editingDoctor, totalReviews: Number(e.target.value) })}
                            className="w-full px-4 py-2 rounded-lg border border-input bg-background"
                            placeholder={language === 'ar' ? 'مثال: 120' : 'Example: 120'}
                          />
                        </div>
                        <div>
                          <label className="block text-sm font-medium text-foreground mb-1.5">{t('adminDash.consultationPrice')}</label>
                          <input
                            type="number"
                            value={editingDoctor.consultationPrice}
                            onChange={(e) => setEditingDoctor({ ...editingDoctor, consultationPrice: Number(e.target.value) })}
                            className="w-full px-4 py-2 rounded-lg border border-input bg-background"
                            placeholder={language === 'ar' ? 'مثال: 500' : 'Example: 500'}
                          />
                        </div>
                        <div>
                          <label className="block text-sm font-medium text-foreground mb-1.5">{t('adminDash.promotionBadge')}</label>
                          <select
                            value={editingDoctor.promotionBadge || 'none'}
                            onChange={(e) => setEditingDoctor({ ...editingDoctor, promotionBadge: e.target.value })}
                            className="w-full px-4 py-2 rounded-lg border border-input bg-background"
                          >
                            <option value="none">{t('adminDash.noBadge')}</option>
                            <option value="blue">{t('adminDash.blueBadge')}</option>
                            <option value="gold">{t('adminDash.goldBadge')}</option>
                          </select>
                        </div>
                        <div className="md:col-span-2">
                          <label className="block text-sm font-medium text-foreground mb-1.5">{t('adminDash.shortBio')}</label>
                          <textarea
                            value={editingDoctor.bio}
                            onChange={(e) => setEditingDoctor({ ...editingDoctor, bio: e.target.value })}
                            rows={3}
                            className="w-full px-4 py-2 rounded-lg border border-input bg-background resize-none"
                            placeholder={t('common.bioPlaceholder')}
                          />
                        </div>
                      </div>
                      <div className="flex justify-end gap-2">
                        <button onClick={() => setEditingDoctor(null)} className="px-4 py-2 text-muted-foreground hover:bg-muted rounded-lg">{t('common.cancel')}</button>
                        <button onClick={handleUpdateDoctor} className="px-6 py-2 bg-primary text-primary-foreground rounded-lg font-medium">{t('common.save')}</button>
                      </div>
                    </div>
                  )}

                  {/* Modern Cards Grid View */}
                  <div className="grid grid-cols-1 gap-3">
                    {doctorList.map(doc => (
                      <div key={doc.id} className="group relative bg-white rounded-2xl border border-slate-200 p-4 shadow-lg hover:shadow-xl transition-all duration-300 hover:-translate-y-1 overflow-hidden">
                        {/* Gradient Background on Hover */}
                        <div className="absolute inset-0 bg-gradient-to-br from-blue-50/50 via-purple-50/30 to-pink-50/20 opacity-0 group-hover:opacity-100 transition-opacity duration-300"></div>
                        
                        {/* Content */}
                        <div className="relative z-10 flex items-start gap-4">
                          {/* Doctor Photo */}
                          <div className="relative flex-shrink-0">
                            {/* Featured Star Badge */}
                            <button
                              onClick={() => handleToggleFeatured(doc.id, doc.isFeatured || false)}
                              className={`absolute -top-1 -left-1 z-10 p-1.5 rounded-full transition-all shadow-md ${doc.isFeatured ? 'bg-gradient-to-br from-amber-400 to-orange-500 text-white' : 'bg-white text-slate-300 hover:text-amber-500'}`}
                            >
                              <Star size={14} fill={doc.isFeatured ? "currentColor" : "none"} strokeWidth={2.5} />
                            </button>

                            {/* Photo Container */}
                            <div className="relative w-16 h-16 rounded-xl overflow-hidden bg-gradient-to-br from-blue-100 to-purple-100 shadow-lg ring-2 ring-white group-hover:ring-blue-100 transition-all">
                              {doc.photoURL ? (
                                <img 
                                  src={doc.photoURL} 
                                  alt={doc.nameAr}
                                  className="w-full h-full object-cover"
                                  onError={(e) => {
                                    e.currentTarget.style.display = 'none';
                                    e.currentTarget.nextElementSibling?.classList.remove('hidden');
                                  }}
                                />
                              ) : null}
                              <div className={`${doc.photoURL ? 'hidden' : ''} absolute inset-0 flex items-center justify-center bg-gradient-to-br from-blue-500 to-purple-600`}>
                                <span className="text-xl font-black text-white">
                                  {doc.nameAr?.charAt(0) || doc.name?.charAt(0) || '?'}
                                </span>
                              </div>
                            </div>
                          </div>

                          {/* Doctor Info */}
                          <div className="flex-1 min-w-0">
                            {/* Name */}
                            <div className="flex items-start justify-between gap-4 mb-2">
                              <div className="flex-1 min-w-0">
                                <a 
                                  href={`/doctors/${doc.id}`}
                                  target="_blank"
                                  rel="noopener noreferrer"
                                  className="block group/link"
                                >
                                  <h3 className="text-base font-bold text-slate-900 mb-0.5 truncate group-hover/link:text-blue-600 transition-colors">
                                    {doc.nameAr}
                                  </h3>
                                  <p className="text-xs text-slate-500 font-medium truncate">{doc.name}</p>
                                </a>
                              </div>
                            </div>

                            {/* Email */}
                            <div className="mb-3">
                              <div className="text-[10px] font-bold text-slate-400 uppercase tracking-wider mb-0.5">
                                {language === 'ar' ? 'البريد الإلكتروني' : 'Email'}
                              </div>
                              <div className="text-xs text-slate-700 font-medium truncate">{doc.email}</div>
                            </div>

                            {/* Info Grid */}
                            <div className="grid grid-cols-2 gap-3 mb-3">
                              {/* Specialization */}
                              <div>
                                <div className="text-[10px] font-bold text-slate-400 uppercase tracking-wider mb-1">
                                  {language === 'ar' ? 'التخصص' : 'Specialization'}
                                </div>
                                <span className="inline-flex items-center px-2 py-1 rounded-lg bg-gradient-to-r from-blue-50 to-blue-100 text-blue-700 text-xs font-bold border border-blue-200">
                                  {(() => {
                                    const spec = specializations.find(s => s.key === doc.specialization);
                                    return spec ? (language === 'ar' ? spec.nameAr : spec.nameEn) : doc.specialization;
                                  })()}
                                </span>
                              </div>

                              {/* Rating */}
                              <div>
                                <div className="text-[10px] font-bold text-slate-400 uppercase tracking-wider mb-1">
                                  {language === 'ar' ? 'التقييم' : 'Rating'}
                                </div>
                                <div className="flex items-center gap-0.5">
                                  {[1, 2, 3, 4, 5].map((star) => (
                                    <Star 
                                      key={star} 
                                      size={12}
                                      className={star <= (doc.rating || 0) ? 'text-amber-400 fill-amber-400' : 'text-slate-200 fill-slate-200'}
                                    />
                                  ))}
                                  <span className="text-xs text-slate-500 font-bold ms-1">
                                    {doc.rating || 0} <span className="text-[10px] font-normal">({doc.totalReviews || 0})</span>
                                  </span>
                                </div>
                              </div>
                            </div>

                            {/* Edit Button */}
                            <button
                              onClick={() => handleEditDoctor(doc)}
                              className="w-full sm:w-auto px-4 py-2 rounded-lg bg-gradient-to-r from-blue-600 to-purple-600 text-white text-sm font-bold hover:shadow-lg hover:shadow-blue-500/50 active:scale-95 transition-all flex items-center justify-center gap-1.5"
                            >
                              <Edit size={14} />
                              {t('common.edit')}
                            </button>
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {section === 'specializations' && (
                <div className="space-y-4">
                  {/* Modern Header with Gradient */}
                  <div className="relative overflow-hidden bg-gradient-to-br from-emerald-500 via-teal-500 to-cyan-600 rounded-2xl md:rounded-3xl p-4 md:p-6 shadow-xl">
                    <div className="absolute inset-0 opacity-10">
                      <div className="absolute top-0 right-0 w-32 h-32 md:w-64 md:h-64 bg-white rounded-full blur-3xl"></div>
                      <div className="absolute bottom-0 left-0 w-48 h-48 md:w-96 md:h-96 bg-white rounded-full blur-3xl"></div>
                    </div>

                    <div className="relative z-10 flex items-center justify-between">
                      <div className="flex items-center gap-2 md:gap-3">
                        <div className="w-10 h-10 md:w-12 md:h-12 rounded-xl md:rounded-2xl bg-white/20 backdrop-blur-xl flex items-center justify-center">
                          <Stethoscope className="text-white w-5 h-5 md:w-6 md:h-6" />
                        </div>
                        <div>
                          <h2 className="text-lg md:text-2xl font-black text-white">{language === 'ar' ? 'التخصصات الطبية' : 'Medical Specializations'}</h2>
                          <p className="text-white/80 text-xs md:text-sm font-medium">{language === 'ar' ? 'إدارة التخصصات المتاحة' : 'Manage available specializations'}</p>
                        </div>
                      </div>
                      <button
                        onClick={() => setIsAddingSpecialization(!isAddingSpecialization)}
                        className="flex items-center gap-1.5 md:gap-2 px-3 md:px-4 py-2 md:py-2.5 rounded-xl bg-white text-emerald-600 text-xs md:text-sm font-bold hover:shadow-xl transition-all"
                      >
                        <Plus size={16} className="md:w-5 md:h-5" />
                        <span className="hidden sm:inline">{isAddingSpecialization ? t('adminDash.cancel') : t('adminDash.addSpecialization')}</span>
                      </button>
                    </div>
                  </div>

                  {isAddingSpecialization && (
                    <div className="bg-white rounded-2xl border border-slate-200 p-4 md:p-6 shadow-lg animate-in slide-in-from-top-4">
                      <h3 className="text-base md:text-lg font-bold mb-4 bg-gradient-to-r from-emerald-600 to-teal-600 bg-clip-text text-transparent">{t('adminDash.addNewSpecialization')}</h3>
                      <div className="grid grid-cols-1 gap-3 mb-4">
                        <input
                          name="key"
                          value={newSpecialization.key}
                          onChange={handleSpecializationInputChange}
                          className="px-4 py-3 rounded-xl border border-slate-200 bg-slate-50 text-sm focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500 transition-all outline-none"
                          placeholder={language === 'ar' ? 'المفتاح بالإنجليزية (مثال: cardiology)' : 'Key in English (e.g. cardiology)'}
                        />
                        <input
                          name="nameAr"
                          value={newSpecialization.nameAr}
                          onChange={handleSpecializationInputChange}
                          className="px-4 py-3 rounded-xl border border-slate-200 bg-slate-50 text-sm focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500 transition-all outline-none"
                          placeholder={language === 'ar' ? 'الاسم بالعربية (مثال: أمراض القلب)' : 'Name in Arabic'}
                        />
                        <input
                          name="nameEn"
                          value={newSpecialization.nameEn}
                          onChange={handleSpecializationInputChange}
                          className="px-4 py-3 rounded-xl border border-slate-200 bg-slate-50 text-sm focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500 transition-all outline-none"
                          placeholder={language === 'ar' ? 'الاسم بالإنجليزية (مثال: Cardiology)' : 'Name in English (e.g. Cardiology)'}
                        />
                      </div>
                      <div className="flex justify-end gap-2">
                        <button
                          onClick={() => setIsAddingSpecialization(false)}
                          className="px-4 py-2 text-sm text-slate-600 hover:bg-slate-100 rounded-lg transition-all"
                        >
                          {t('adminDash.cancel')}
                        </button>
                        <button
                          onClick={handleSaveSpecialization}
                          className="px-6 py-2 bg-gradient-to-r from-emerald-500 to-teal-600 text-white rounded-lg font-bold text-sm hover:shadow-lg hover:shadow-emerald-500/50 transition-all"
                        >
                          {t('common.save')}
                        </button>
                      </div>
                    </div>
                  )}

                  {editingSpecialization && (
                    <div className="bg-white rounded-2xl border border-slate-200 p-4 md:p-6 shadow-lg animate-in slide-in-from-top-4">
                      <h3 className="text-base md:text-lg font-bold mb-4 bg-gradient-to-r from-blue-600 to-indigo-600 bg-clip-text text-transparent">{t('adminDash.editSpecialization')}</h3>
                      <div className="grid grid-cols-1 gap-3 mb-4">
                        <input
                          value={editingSpecialization.key}
                          onChange={(e) => setEditingSpecialization({ ...editingSpecialization, key: e.target.value })}
                          className="px-4 py-3 rounded-xl border border-slate-200 bg-slate-50 text-sm focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-all outline-none"
                          placeholder={language === 'ar' ? 'المفتاح بالإنجليزية' : 'Key'}
                        />
                        <input
                          value={editingSpecialization.nameAr}
                          onChange={(e) => setEditingSpecialization({ ...editingSpecialization, nameAr: e.target.value })}
                          className="px-4 py-3 rounded-xl border border-slate-200 bg-slate-50 text-sm focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-all outline-none"
                          placeholder={language === 'ar' ? 'الاسم بالعربية' : 'Name (Arabic)'}
                        />
                        <input
                          value={editingSpecialization.nameEn}
                          onChange={(e) => setEditingSpecialization({ ...editingSpecialization, nameEn: e.target.value })}
                          className="px-4 py-3 rounded-xl border border-slate-200 bg-slate-50 text-sm focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-all outline-none"
                          placeholder={language === 'ar' ? 'الاسم بالإنجليزية' : 'Name (English)'}
                        />
                      </div>
                      <div className="flex justify-end gap-2">
                        <button
                          onClick={() => setEditingSpecialization(null)}
                          className="px-4 py-2 text-sm text-slate-600 hover:bg-slate-100 rounded-lg transition-all"
                        >
                          {t('adminDash.cancel')}
                        </button>
                        <button
                          onClick={handleUpdateSpecialization}
                          className="px-6 py-2 bg-gradient-to-r from-blue-500 to-indigo-600 text-white rounded-lg font-bold text-sm hover:shadow-lg hover:shadow-blue-500/50 transition-all"
                        >
                          {t('adminDash.saveChanges')}
                        </button>
                      </div>
                    </div>
                  )}

                  {/* Modern Cards Grid */}
                  {specializations.length === 0 ? (
                    <div className="bg-white rounded-2xl md:rounded-3xl border border-slate-200 p-12 md:p-16 text-center shadow-lg">
                      <div className="w-20 h-20 md:w-24 md:h-24 mx-auto mb-4 md:mb-6 rounded-full bg-gradient-to-br from-emerald-100 to-teal-100 flex items-center justify-center">
                        <Stethoscope size={40} className="md:w-12 md:h-12 text-emerald-500 opacity-50" />
                      </div>
                      <h3 className="text-lg md:text-xl font-bold text-slate-900 mb-2">{t('adminDash.noSpecializations')}</h3>
                      <p className="text-sm md:text-base text-slate-500 mb-6">{language === 'ar' ? 'ابدأ بإضافة تخصص جديد' : 'Start by adding a new specialization'}</p>
                      <button
                        onClick={() => setIsAddingSpecialization(true)}
                        className="px-6 py-3 bg-gradient-to-r from-emerald-500 to-teal-600 text-white rounded-xl font-bold hover:shadow-xl hover:shadow-emerald-500/50 transition-all"
                      >
                        <Plus size={20} className="inline mr-2" />
                        {t('adminDash.addSpecialization')}
                      </button>
                    </div>
                  ) : (
                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3 md:gap-4">
                      {specializations.map(spec => (
                        <div key={spec.id} className="group bg-white rounded-2xl border border-slate-200 p-4 md:p-5 hover:shadow-xl hover:-translate-y-1 transition-all duration-300">
                          <div className="flex items-start justify-between mb-3">
                            <div className="flex-1 min-w-0">
                              <div className="w-10 h-10 md:w-12 md:h-12 rounded-xl bg-gradient-to-br from-emerald-100 to-teal-100 flex items-center justify-center mb-3">
                                <Stethoscope size={20} className="md:w-6 md:h-6 text-emerald-600" />
                              </div>
                              <h3 className="text-base md:text-lg font-bold text-slate-900 mb-1">{language === 'ar' ? spec.nameAr : spec.nameEn}</h3>
                              <p className="text-xs md:text-sm text-slate-500 font-mono bg-slate-50 px-2 py-1 rounded-lg inline-block">{spec.key}</p>
                            </div>
                          </div>
                          
                          <div className="flex gap-2 mt-4">
                            <button
                              onClick={() => setEditingSpecialization(spec)}
                              className="flex-1 px-3 py-2 rounded-lg bg-blue-50 text-blue-600 hover:bg-blue-100 text-xs md:text-sm font-bold transition-all flex items-center justify-center gap-1.5"
                            >
                              <Edit size={14} />
                              {t('common.edit')}
                            </button>
                            <button
                              onClick={() => handleDeleteSpecialization(spec.id, spec.key, language === 'ar' ? spec.nameAr : spec.nameEn)}
                              className="px-3 py-2 rounded-lg bg-red-50 text-red-600 hover:bg-red-100 transition-all"
                            >
                              <Trash2 size={14} />
                            </button>
                          </div>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              )}

              {section === 'doctorRequests' && <DoctorRequests />}

              {section === 'subscriptions' && <SubscriptionRequestsManagement />}

              {section === 'subscriptionPlans' && <SubscriptionPlansNew />}

              {section === 'featuredDoctors' && <FeaturedDoctorsManagement />}

              {section === 'articles' && <ArticlesManagement />}

              {section === 'chatManagement' && <AdminChatManagement />}

              {section === 'users' && (
                <div className="space-y-4 md:space-y-6">
                  {/* Modern Header with Gradient */}
                  <div className="relative overflow-hidden bg-gradient-to-br from-rose-500 via-pink-500 to-fuchsia-600 rounded-2xl md:rounded-3xl p-4 md:p-6 shadow-xl">
                    <div className="absolute inset-0 opacity-10">
                      <div className="absolute top-0 right-0 w-32 h-32 md:w-64 md:h-64 bg-white rounded-full blur-3xl"></div>
                      <div className="absolute bottom-0 left-0 w-48 h-48 md:w-96 md:h-96 bg-white rounded-full blur-3xl"></div>
                    </div>

                    <div className="relative z-10 flex items-center justify-between">
                      <div className="flex items-center gap-2 md:gap-3">
                        <div className="w-10 h-10 md:w-12 md:h-12 rounded-xl md:rounded-2xl bg-white/20 backdrop-blur-xl flex items-center justify-center">
                          <UserCog className="text-white w-5 h-5 md:w-6 md:h-6" />
                        </div>
                        <div>
                          <h2 className="text-lg md:text-2xl font-black text-white">{t('adminDash.manageUsers')}</h2>
                          <p className="text-white/80 text-xs md:text-sm font-medium">{t('adminDash.totalUsers')} {usersList.length}</p>
                        </div>
                      </div>
                    </div>
                  </div>

                  {/* Users Table */}
                  <div className="bg-white rounded-xl md:rounded-2xl border-2 border-slate-200 overflow-hidden shadow-sm">
                    <div className="overflow-x-auto">
                      <table className="w-full text-xs md:text-sm">
                        <thead className="bg-gradient-to-r from-slate-50 to-slate-100 border-b-2 border-slate-200">
                          <tr>
                            <th className="text-start px-3 md:px-6 py-3 md:py-4 font-black text-[10px] md:text-sm text-slate-700">{t('adminDash.user')}</th>
                            <th className="text-start px-3 md:px-6 py-3 md:py-4 font-black text-[10px] md:text-sm text-slate-700 hidden sm:table-cell">{t('adminDash.email')}</th>
                            <th className="text-start px-3 md:px-6 py-3 md:py-4 font-black text-[10px] md:text-sm text-slate-700">{t('adminDash.role')}</th>
                            <th className="text-start px-3 md:px-6 py-3 md:py-4 font-black text-[10px] md:text-sm text-slate-700 hidden lg:table-cell">{t('adminDash.joinDate')}</th>
                            <th className="text-start px-3 md:px-6 py-3 md:py-4 font-black text-[10px] md:text-sm text-slate-700">{t('adminDash.actions')}</th>
                          </tr>
                        </thead>
                        <tbody className="divide-y divide-slate-100">
                          {usersList.map((user: any) => (
                            <tr key={user.id} className="hover:bg-gradient-to-r hover:from-rose-50/50 hover:to-pink-50/30 transition-all">
                              <td className="px-3 md:px-6 py-3 md:py-4">
                                <div className="flex items-center gap-2 md:gap-3">
                                  <div className="w-7 h-7 md:w-10 md:h-10 rounded-full bg-gradient-to-br from-rose-500 to-pink-600 flex items-center justify-center text-white font-black text-xs md:text-base shadow-md">
                                    {(user.displayName || user.name || 'U')[0].toUpperCase()}
                                  </div>
                                  <span className="font-bold text-xs md:text-sm truncate max-w-[80px] md:max-w-none text-slate-900">{user.displayName || user.name || t('adminDash.user')}</span>
                                </div>
                              </td>
                              <td className="px-3 md:px-6 py-3 md:py-4 text-slate-600 text-xs hidden sm:table-cell truncate max-w-[150px]">{user.email}</td>
                              <td className="px-3 md:px-6 py-3 md:py-4">
                                <span className={`px-2 md:px-3 py-1 md:py-1.5 rounded-lg text-[9px] md:text-[10px] font-black uppercase shadow-sm ${user.role === 'admin' ? 'bg-gradient-to-r from-rose-500 to-pink-600 text-white' : user.role === 'doctor' ? 'bg-gradient-to-r from-blue-500 to-indigo-600 text-white' : 'bg-slate-100 text-slate-600'}`}>
                                  {user.role || 'patient'}
                                </span>
                              </td>
                              <td className="px-3 md:px-6 py-3 md:py-4 text-[10px] md:text-xs text-slate-500 hidden lg:table-cell">
                                {user.createdAt ? new Date(user.createdAt).toLocaleDateString(language === 'ar' ? 'ar-EG' : 'en-US') : t('adminDash.unknown')}
                              </td>
                              <td className="px-3 md:px-6 py-3 md:py-4">
                                <button
                                  onClick={() => handleDeleteUser(user.id, user.displayName || user.name || t('adminDash.user'), user.role || 'patient')}
                                  disabled={user.id === currentUser?.uid}
                                  className={`px-2 md:px-4 py-1.5 md:py-2 rounded-lg text-[10px] md:text-sm font-bold transition-all flex items-center gap-1 md:gap-2 ${user.id === currentUser?.uid
                                    ? 'bg-slate-100 text-slate-400 cursor-not-allowed opacity-50'
                                    : 'bg-gradient-to-r from-red-50 to-pink-50 text-red-600 hover:from-red-600 hover:to-pink-600 hover:text-white border-2 border-red-200 hover:border-red-600 hover:shadow-lg'
                                    }`}
                                  title={user.id === currentUser?.uid ? t('adminDash.cannotDeleteOwnAccount') : t('adminDash.deleteUser')}
                                >
                                  <Trash2 size={14} className="md:hidden" />
                                  <Trash2 size={16} className="hidden md:block" />
                                  <span className="hidden md:inline">{t('common.delete')}</span>
                                </button>
                              </td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                  </div>
                </div>
              )}

              {section === 'settings' && (
                <div className="space-y-8 max-w-4xl">
                  <div className="bg-card rounded-2xl border border-border p-8 shadow-sm">
                    <div className="flex items-center gap-3 mb-8 border-b border-border pb-4">
                      <ImageIcon className="text-primary" size={24} />
                      <div>
                        <h3 className="text-xl font-bold text-foreground">صور الخلفية (Hero Slider)</h3>
                        <p className="text-sm text-muted-foreground mt-1">هذه الصور ستظهر في الصفحة الرئيسية بشكل متحرك</p>
                      </div>
                    </div>

                    {/* Add Image by Link */}
                    <div className="mb-8 p-6 bg-muted/30 rounded-2xl border border-border">
                      <h4 className="text-sm font-bold mb-4 flex items-center gap-2">
                        <Plus size={16} />
                        {t('adminDash.addImageByUrl')}
                      </h4>
                      <div className="flex flex-col sm:flex-row gap-3">
                        <input
                          id="new-hero-url"
                          type="text"
                          placeholder="ضع رابط الصورة هنا (e.g. https://example.com/image.jpg)"
                          className="flex-1 px-4 py-3 rounded-xl border border-input bg-background outline-none focus:ring-2 focus:ring-primary/20 transition-all text-sm"
                        />
                        <button
                          onClick={async () => {
                            const input = document.getElementById('new-hero-url') as HTMLInputElement;
                            const url = input.value.trim();
                            if (url) {
                              const currentImages = platformSettings.heroImages || [];
                              const isObjects = currentImages.length > 0 && typeof currentImages[0] === 'object';

                              let newImages;
                              if (isObjects) {
                                newImages = [...currentImages, { url, link: '' }];
                              } else {
                                // Convert existing strings to objects if needed
                                newImages = currentImages.map((img: any) => typeof img === 'string' ? { url: img, link: '' } : img);
                                newImages.push({ url, link: '' });
                              }

                              await updatePlatformSettings({ ...platformSettings, heroImages: newImages });
                              setPlatformSettings({ ...platformSettings, heroImages: newImages });
                              input.value = '';
                              alert(t('adminDash.linkAddedSuccess'));
                            }
                          }}
                          className="px-6 py-3 bg-primary text-primary-foreground rounded-xl font-bold shadow-sm active:scale-95 transition-all text-sm"
                        >
                          {t('adminDash.add')}
                        </button>
                      </div>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6 mb-8">
                      {platformSettings.heroImages.map((img: any, i: number) => {
                        const imageUrl = typeof img === 'string' ? img : img.url;
                        const targetLink = typeof img === 'string' ? '' : (img.link || '');

                        return (
                          <div key={i} className="flex flex-col gap-3 group">
                            <div className="relative aspect-video bg-muted rounded-2xl overflow-hidden shadow-inner border border-border transition-all hover:scale-[1.02]">
                              <img src={imageUrl} className="w-full h-full object-cover" />
                              <div className="absolute inset-0 bg-black/40 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center">
                                <button
                                  onClick={() => removeHeroImage(img)}
                                  className="w-10 h-10 rounded-full bg-rose-500 text-white flex items-center justify-center hover:bg-rose-600 transition-all shadow-lg active:scale-90"
                                >
                                  <Trash2 size={20} />
                                </button>
                              </div>
                            </div>
                            <div className="space-y-1">
                              <label className="text-[10px] font-bold text-muted-foreground uppercase tracking-wider px-1">رابط التوجيه (Link)</label>
                              <input
                                type="text"
                                value={targetLink}
                                placeholder="e.g. /doctors or https://..."
                                onChange={async (e) => {
                                  const newLink = e.target.value;
                                  const newImages = [...platformSettings.heroImages];
                                  if (typeof newImages[i] === 'string') {
                                    newImages[i] = { url: newImages[i], link: newLink };
                                  } else {
                                    newImages[i] = { ...newImages[i], link: newLink };
                                  }
                                  setPlatformSettings({ ...platformSettings, heroImages: newImages });
                                }}
                                onBlur={async () => {
                                  await updatePlatformSettings(platformSettings);
                                }}
                                className="w-full px-3 py-2 rounded-lg border border-input bg-card text-xs outline-none focus:ring-2 focus:ring-primary/20 transition-all"
                              />
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  </div>

                  <div className="bg-card rounded-2xl border border-border p-8 shadow-sm">
                    <h3 className="text-lg font-bold text-foreground mb-6">معلومات الموقع العامة</h3>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-8">
                      <div className="space-y-1.5">
                        <label className="text-xs font-bold text-muted-foreground">اسم المنصة (عربي)</label>
                        <input defaultValue="هيلث كونكت" className="w-full px-4 py-3 rounded-xl border border-input bg-background outline-none focus:ring-2 focus:ring-primary/20 transition-all" />
                      </div>
                      <div className="space-y-1.5">
                        <label className="text-xs font-bold text-muted-foreground">بريد الدعم</label>
                        <input defaultValue="support@hconnect.com" className="w-full px-4 py-3 rounded-xl border border-input bg-background outline-none focus:ring-2 focus:ring-primary/20 transition-all" />
                      </div>
                    </div>
                    <button className="px-10 py-3 rounded-xl bg-primary text-primary-foreground font-bold shadow-lg shadow-primary/20 active:scale-95 transition-all">{t('adminDash.saveChanges')}</button>
                  </div>
                </div>
              )}
            </main>
          </div>
        </>
      )}
    </div>
  );
};

export default AdminDashboard;
