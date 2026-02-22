import { useState, useEffect } from 'react';
import { useLanguage } from '@/contexts/LanguageContext';
import { useAuth } from '@/contexts/AuthContext';
import UserAvatar from '@/components/UserAvatar';
import { ChatList } from '@/components/ChatList';
import { ChatWindow } from '@/components/ChatWindow';
import { Chat as ChatType } from '@/types/firebase';
import { NotificationDropdown } from '@/components/NotificationDropdown';
import {
    getDoctorById,
    getDoctorPatients,
    getDoctorReviews,
    updateDoctorProfile,
    updateDoctorSchedule,
    subscribeDoctor,
    getNotificationsByUser,
    markNotificationAsRead,
    getSpecializations
} from '@/services/firebaseService';
import { getDoctorBookings } from '@/services/bookingService';
import { db } from '@/config/firebase';
import { collection, getDocs, addDoc, serverTimestamp } from 'firebase/firestore';
import {
    LayoutDashboard,
    Calendar,
    Users,
    Clock,
    CreditCard,
    Star,
    Settings,
    LogOut,
    Menu,
    X,
    TrendingUp,
    TrendingDown,
    User,
    Phone,
    MapPin,
    DollarSign,
    MessageCircle,
    Bell,
    ChevronRight,
    CheckCircle2,
    XCircle,
    Info,
    Shield,
    FileText,
    Mail,
    Languages
} from 'lucide-react';
import {
    LineChart,
    Line,
    XAxis,
    YAxis,
    CartesianGrid,
    Tooltip,
    ResponsiveContainer,
    AreaChart,
    Area
} from 'recharts';
import { Link, useNavigate } from 'react-router-dom';
import ChangePasswordModal from '@/components/ChangePasswordModal';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { toast } from 'sonner';
import { format } from 'date-fns';
import { ar, enUS } from 'date-fns/locale';

type Section = 'overview' | 'bookings' | 'patients' | 'schedule' | 'earnings' | 'reviews' | 'subscription' | 'settings' | 'chat';

const DoctorDashboard = () => {
    const { language, t, setLanguage } = useLanguage();
    const { currentUser, userData, signOut } = useAuth();
    const navigate = useNavigate();

    const [section, setSection] = useState<Section>('overview');
    const [sidebarOpen, setSidebarOpen] = useState(false);
    const [loading, setLoading] = useState(true);
    const [doctorData, setDoctorData] = useState<any>(null);
    const [bookings, setBookings] = useState<any[]>([]);
    const [patients, setPatients] = useState<any[]>([]);
    const [reviews, setReviews] = useState<any[]>([]);
    const [plans, setPlans] = useState<any[]>([]);
    const [notifications, setNotifications] = useState<any[]>([]);
    const [isPasswordModalOpen, setIsPasswordModalOpen] = useState(false);
    const [selectedChat, setSelectedChat] = useState<ChatType | null>(null);
    const [isNotificationOpen, setIsNotificationOpen] = useState(false);
    const [specializations, setSpecializations] = useState<any[]>([]);

    // Form states
    const [profileForm, setProfileForm] = useState({
        displayName: '',
        nameAr: '',
        bio: '',
        phone: '',
        clinicAddress: '',
        consultationPrice: 0,
        specialization: '',
        governorate: '',
        showInSearch: true
    });

    const [scheduleForm, setScheduleForm] = useState<any>({
        workingDays: [],
        startTime: '09:00',
        endTime: '17:00',
        appointmentDuration: 30
    });

    const [expandedDates, setExpandedDates] = useState<Set<string>>(new Set());
    const [selectedOptions, setSelectedOptions] = useState<Record<string, any>>({});
    const [searchTerm, setSearchTerm] = useState('');

    const toggleDate = (date: string) => {
        const newExpanded = new Set(expandedDates);
        if (newExpanded.has(date)) {
            newExpanded.delete(date);
        } else {
            newExpanded.add(date);
        }
        setExpandedDates(newExpanded);
    };
    
    useEffect(() => {
        if (currentUser) {
            fetchDashboardData();
            fetchSpecializations();
        }
    }, [currentUser]);

    const fetchSpecializations = async () => {
        try {
            const specs = await getSpecializations();
            setSpecializations(specs);
        } catch (error) {
            console.error('Error fetching specializations:', error);
        }
    };

    // Handle URL-based section navigation
    useEffect(() => {
        // Check if coming from /doctor/chat route
        if (window.location.pathname === '/doctor/chat') {
            setSection('chat');
            // Update URL without reload
            window.history.replaceState({}, '', '/doctor/dashboard?section=chat');
        } else {
            const urlParams = new URLSearchParams(window.location.search);
            const sectionParam = urlParams.get('section');
            if (sectionParam && ['overview', 'bookings', 'patients', 'schedule', 'earnings', 'reviews', 'subscription', 'settings', 'chat'].includes(sectionParam)) {
                setSection(sectionParam as Section);
            }
        }
    }, []);

    const fetchDashboardData = async () => {
        setLoading(true);
        try {
            const [docInfo, bkgs, pts, revs, notifs] = await Promise.all([
                getDoctorById(currentUser!.uid),
                getDoctorBookings(currentUser!.uid),
                getDoctorPatients(currentUser!.uid),
                getDoctorReviews(currentUser!.uid),
                getNotificationsByUser(currentUser!.uid)
            ]);

            setDoctorData(docInfo);
            setBookings(bkgs);
            setPatients(pts);
            setReviews(revs);
            setNotifications(notifs);

            // Fetch subscription plans from subscriptionPlansNew
            const plansSnapshot = await getDocs(collection(db, 'subscriptionPlansNew'));
            const plansData = plansSnapshot.docs.map(doc => ({ id: doc.id, ...doc.data() }));
            setPlans(plansData);

            if (docInfo) {
                setProfileForm({
                    displayName: docInfo.displayName || '',
                    nameAr: docInfo.nameAr || '',
                    bio: docInfo.bio || '',
                    phone: docInfo.phone || '',
                    clinicAddress: docInfo.clinicAddress || '',
                    consultationPrice: docInfo.consultationPrice || 0,
                    specialization: docInfo.specialization || '',
                    governorate: docInfo.governorate || '',
                    showInSearch: docInfo.showInSearch !== false
                });
                setScheduleForm(docInfo.schedule || {
                    workingDays: [],
                    startTime: '09:00',
                    endTime: '17:00',
                    appointmentDuration: 30
                });
            }
        } catch (error) {
            console.error("Error fetching dashboard data:", error);
            toast.error(t('errors.somethingWentWrong'));
        } finally {
            setLoading(false);
        }
    };

    const handleLogout = async () => {
        try {
            await signOut();
            navigate('/login/doctor');
        } catch (error) {
            toast.error("Logout failed");
        }
    };

    const handleUpdateProfile = async (e: React.FormEvent) => {
        e.preventDefault();
        try {
            // Find the selected specialization to get both names
            const selectedSpec = specializations.find(s => s.nameAr === profileForm.specialization);
            
            const updatedProfile = {
                ...profileForm,
                specializationNameAr: selectedSpec?.nameAr || profileForm.specialization,
                specializationNameEn: selectedSpec?.nameEn || profileForm.specialization
            };
            
            await updateDoctorProfile(currentUser!.uid, updatedProfile);
            toast.success(t('success.profileUpdated'));
            fetchDashboardData();
        } catch (error) {
            toast.error(t('errors.somethingWentWrong'));
        }
    };

    const handleUpdateSchedule = async () => {
        try {
            await updateDoctorSchedule(currentUser!.uid, scheduleForm);
            toast.success(t('common.success'));
            fetchDashboardData();
        } catch (error) {
            toast.error(t('errors.somethingWentWrong'));
        }
    };

    // Handle Message Patient
    const handleMessagePatient = (booking: any) => {
        // Navigate to chat section
        setSection('chat');
        window.history.pushState({}, '', '/doctor/dashboard?section=chat');
        toast.info(language === 'ar' ? 'افتح الدردشة مع المريض' : 'Open chat with patient');
    };

    const handleSelectPlan = async (plan: any) => {
        try {
            await subscribeDoctor(currentUser!.uid, plan);
            toast.success(t('common.success'));
            fetchDashboardData();
        } catch (error) {
            toast.error(t('errors.somethingWentWrong'));
        }
    };

    // Get specialization display name based on language
    const getSpecializationName = (specNameAr: string) => {
        const spec = specializations.find(s => s.nameAr === specNameAr);
        if (!spec) return specNameAr;
        return language === 'ar' ? spec.nameAr : spec.nameEn;
    };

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
        { ar: 'شمال سيناء', en: 'North Sinai' },
        { ar: 'جنوب سيناء', en: 'South Sinai' },
    ];

    const sidebarItems = [
        { key: 'overview', label: t('doctorDash.overview'), icon: LayoutDashboard },
        { key: 'bookings', label: language === 'ar' ? 'الحجوزات' : 'Bookings', icon: Calendar },
        { key: 'patients', label: t('doctorDash.patients'), icon: Users },
        { key: 'earnings', label: t('doctorDash.earnings'), icon: DollarSign },
        { key: 'schedule', label: t('doctorDash.schedule'), icon: Settings },
        { key: 'subscription', label: t('doctorDash.subscription'), icon: CreditCard },
        { key: 'chat', label: language === 'ar' ? 'المحادثات' : 'Chat', icon: MessageCircle },
        { key: 'settings', label: t('doctorDash.settings'), icon: Settings },
    ];

    if (loading) {
        return (
            <div className="min-h-screen flex items-center justify-center bg-[#f8faff]">
                <div className="text-center">
                    <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary mx-auto mb-4"></div>
                    <p className="text-muted-foreground">{t('common.loading')}</p>
                </div>
            </div>
        );
    }

    const unreadNotifications = notifications.filter(n => !n.read).length;

    // Chart data preparation - Start from zero for new doctors
    const visitsData = [
        { name: 'Mon', visits: 0 },
        { name: 'Tue', visits: 0 },
        { name: 'Wed', visits: 0 },
        { name: 'Thu', visits: 0 },
        { name: 'Fri', visits: 0 },
        { name: 'Sat', visits: 0 },
        { name: 'Sun', visits: 0 },
    ];

    const earningsData = [
        { name: 'Jan', amount: 0 },
        { name: 'Feb', amount: 0 },
        { name: 'Mar', amount: 0 },
        { name: 'Apr', amount: 0 },
        { name: 'May', amount: 0 },
        { name: 'Jun', amount: 0 },
    ];

    return (
        <div className="min-h-screen bg-gradient-to-br from-slate-50 via-blue-50/30 to-purple-50/20 flex overflow-x-hidden" dir={language === 'ar' ? 'rtl' : 'ltr'} style={{ fontFamily: language === 'ar' ? "'Cairo', sans-serif" : "'Inter', sans-serif" }}>
            {/* Sidebar */}
            <aside className={`fixed inset-y-0 ${language === 'ar' ? 'right-0' : 'left-0'} z-50 w-80 bg-white/70 backdrop-blur-2xl border-${language === 'ar' ? 'l' : 'r'} border-slate-100/50 shadow-2xl transition-all duration-300 lg:translate-x-0 ${sidebarOpen ? 'translate-x-0' : (language === 'ar' ? 'translate-x-full' : '-translate-x-full')}`}>
                <div className="h-full flex flex-col">
                    {/* Header with Profile */}
                    <div className="p-4 border-b border-slate-100/50">
                        <div className="flex items-center justify-between mb-4">
                            <Link to="/" className="flex items-center gap-2 group">
                                <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-blue-600 via-purple-600 to-pink-500 flex items-center justify-center text-white shadow-lg shadow-purple-200 group-hover:shadow-xl group-hover:scale-105 transition-all duration-300">
                                    <Shield size={20} />
                                </div>
                                <span className="text-lg font-black bg-clip-text text-transparent bg-gradient-to-r from-blue-700 via-purple-600 to-pink-600">
                                    {language === 'ar' ? 'هيلث كونكت' : 'Health Connect'}
                                </span>
                            </Link>
                            <button onClick={() => setSidebarOpen(false)} className="lg:hidden p-1.5 text-slate-400 hover:text-slate-600 hover:bg-slate-100 rounded-lg transition-all">
                                <X size={18} />
                            </button>
                        </div>

                        {/* Profile Section */}
                        <div className="flex items-center gap-2.5 p-2.5 rounded-xl bg-gradient-to-br from-slate-50 to-blue-50/50 border border-slate-100/50">
                            <div className="w-10 h-10 rounded-lg bg-gradient-to-br from-blue-500 to-purple-600 flex items-center justify-center text-white font-bold text-sm shadow-md overflow-hidden">
                                {doctorData?.photoURL ? (
                                    <img src={doctorData.photoURL} alt="Doctor" className="w-full h-full object-cover" />
                                ) : (
                                    doctorData?.displayName?.charAt(0) || 'D'
                                )}
                            </div>
                            <div className="flex-1 min-w-0">
                                <p className="text-xs font-bold text-slate-900 truncate">{language === 'ar' ? doctorData?.nameAr : doctorData?.displayName}</p>
                                <p className="text-[10px] text-slate-500 font-medium truncate">{doctorData?.email}</p>
                            </div>
                        </div>
                    </div>

                    {/* Navigation */}
                    <nav className="flex-1 px-3 py-3 space-y-1 overflow-y-auto">
                        {sidebarItems.map((item, index) => (
                            <button
                                key={item.key}
                                onClick={() => { 
                                    if (item.key === 'chat') {
                                        setSection('chat');
                                        window.history.pushState({}, '', '/doctor/dashboard?section=chat');
                                        setSidebarOpen(false);
                                    } else {
                                        setSection(item.key as Section);
                                        window.history.pushState({}, '', `/doctor/dashboard?section=${item.key}`);
                                        setSidebarOpen(false);
                                    }
                                }}
                                style={{ animationDelay: `${index * 30}ms` }}
                                className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-bold transition-all duration-300 group relative overflow-hidden ${section === item.key
                                    ? 'bg-gradient-to-r from-blue-600 via-purple-600 to-pink-500 text-white shadow-lg shadow-purple-200/50 scale-[1.01]'
                                    : 'text-slate-600 hover:bg-slate-50/80 hover:text-slate-900'
                                    }`}
                            >
                                <div className={`flex items-center justify-center w-8 h-8 rounded-lg transition-all duration-300 ${
                                    section === item.key 
                                        ? 'bg-white/20 backdrop-blur-sm' 
                                        : 'bg-slate-100 group-hover:bg-slate-200'
                                }`}>
                                    <item.icon size={16} className={`transition-transform duration-300 ${section === item.key ? 'text-white' : 'text-slate-500 group-hover:text-slate-700'}`} />
                                </div>
                                <span className="relative z-10 flex-1 text-${language === 'ar' ? 'right' : 'left'}">{item.label}</span>
                                {section === item.key && (
                                    <>
                                        <div className="absolute inset-0 bg-gradient-to-r from-blue-600 via-purple-600 to-pink-500 opacity-100" />
                                        <ChevronRight size={16} className={`relative z-10 ${language === 'ar' ? 'rotate-180' : ''}`} />
                                    </>
                                )}
                            </button>
                        ))}
                    </nav>

                    {/* Logout Button */}
                    <div className="p-3 border-t border-slate-100/50 mt-auto">
                        <button onClick={handleLogout} className="w-full flex items-center gap-3 px-3 py-2.5 rounded-xl text-rose-600 font-bold hover:bg-rose-50 transition-all duration-300 group">
                            <div className="flex items-center justify-center w-8 h-8 rounded-lg bg-rose-100 group-hover:bg-rose-200 transition-colors">
                                <LogOut size={16} className="text-rose-600" />
                            </div>
                            <span className="flex-1 text-sm text-${language === 'ar' ? 'right' : 'left'}">{language === 'ar' ? 'خروج' : 'Logout'}</span>
                        </button>
                    </div>
                </div>
            </aside>

            {/* Main Content */}
            <main className={`flex-1 min-h-screen transition-all duration-300 lg:${language === 'ar' ? 'me' : 'ms'}-80 ${sidebarOpen ? 'overflow-hidden' : ''}`}>
                {/* Overlay for mobile sidebar */}
                {sidebarOpen && (
                    <div
                        className="fixed inset-0 bg-black/20 backdrop-blur-sm z-40 lg:hidden"
                        onClick={() => setSidebarOpen(false)}
                    />
                )}
                
                {/* Header */}
                <header className="bg-white/90 backdrop-blur-md sticky top-0 z-40 border-b border-slate-100">
                    <div className="px-4 py-4 flex items-center justify-between">
                        <div className="flex items-center gap-3">
                            <button onClick={() => setSidebarOpen(true)} className="lg:hidden p-2 text-slate-600 hover:bg-slate-100 rounded-xl transition-colors">
                                <Menu size={22} />
                            </button>
                            <div>
                                <h1 className="text-lg font-black text-slate-900">
                                    {sidebarItems.find(i => i.key === section)?.label}
                                </h1>
                            </div>
                        </div>

                        <div className="flex items-center gap-3">
                            {/* Language Switcher */}
                            <div className="flex items-center bg-slate-100 rounded-lg p-0.5">
                              <button
                                onClick={() => setLanguage('en')}
                                className={`px-3 py-1.5 text-xs font-bold rounded-md transition-all ${
                                  language === 'en' ? 'bg-white text-blue-600 shadow-sm' : 'text-slate-500'
                                }`}
                              >
                                EN
                              </button>
                              <button
                                onClick={() => setLanguage('ar')}
                                className={`px-3 py-1.5 text-xs font-bold rounded-md transition-all ${
                                  language === 'ar' ? 'bg-white text-blue-600 shadow-sm' : 'text-slate-500'
                                }`}
                              >
                                ع
                              </button>
                            </div>

                            {/* Notifications */}
                            <NotificationDropdown
                                notifications={notifications}
                                isOpen={isNotificationOpen}
                                onClose={() => setIsNotificationOpen(false)}
                                onToggle={() => setIsNotificationOpen(!isNotificationOpen)}
                                unreadCount={notifications.filter(n => !n.read).length}
                            />

                            {/* Profile Avatar */}
                            <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-blue-500 to-purple-600 flex items-center justify-center text-white font-bold text-sm shadow-md overflow-hidden">
                                {doctorData?.photoURL ? (
                                    <img src={doctorData.photoURL} alt="Doctor" className="w-full h-full object-cover" />
                                ) : (
                                    doctorData?.displayName?.charAt(0) || 'D'
                                )}
                            </div>
                        </div>
                    </div>
                </header>

                <div className="p-4 md:p-6 max-w-7xl mx-auto">
                    {/* Content Sections */}
                    {section === 'overview' && (
                        <div className="space-y-4 animate-in fade-in duration-500">
                            {/* Stats Cards - Glassmorphism Design */}
                            <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                                {/* Today's Bookings */}
                                <div className="relative bg-blue-500/10 backdrop-blur-xl rounded-2xl p-5 border border-blue-200/20 shadow-lg overflow-hidden">
                                    <div className={`absolute top-3 ${language === 'ar' ? 'left-3' : 'right-3'}`}>
                                        <div className="w-10 h-10 rounded-lg bg-blue-500/20 backdrop-blur-sm flex items-center justify-center border border-blue-300/30">
                                            <Calendar size={18} className="text-blue-600" />
                                        </div>
                                    </div>
                                    <div className="absolute -bottom-8 -right-8 w-32 h-32 bg-blue-400/10 rounded-full blur-2xl"></div>
                                    
                                    <div className="relative z-10 mt-12">
                                        <div className="text-5xl font-black text-slate-800 mb-0.5">
                                            {bookings.filter(b => b.date === format(new Date(), 'yyyy-MM-dd')).length}
                                        </div>
                                        <div className="text-xs font-semibold text-slate-600">
                                            {language === 'ar' ? 'حجوزات اليوم' : "Today's Bookings"}
                                        </div>
                                    </div>
                                </div>

                                {/* This Month Bookings */}
                                <div className="relative bg-green-500/10 backdrop-blur-xl rounded-2xl p-5 border border-green-200/20 shadow-lg overflow-hidden">
                                    <div className={`absolute top-3 ${language === 'ar' ? 'left-3' : 'right-3'}`}>
                                        <div className="w-10 h-10 rounded-lg bg-green-500/20 backdrop-blur-sm flex items-center justify-center border border-green-300/30">
                                            <Clock size={18} className="text-green-600" />
                                        </div>
                                    </div>
                                    <div className="absolute -bottom-8 -right-8 w-32 h-32 bg-green-400/10 rounded-full blur-2xl"></div>
                                    
                                    <div className="relative z-10 mt-12">
                                        <div className="text-5xl font-black text-slate-800 mb-0.5">
                                            {bookings.filter(b => b.date.startsWith(format(new Date(), 'yyyy-MM'))).length}
                                        </div>
                                        <div className="text-xs font-semibold text-slate-600">
                                            {language === 'ar' ? 'حجوزات الشهر' : 'Monthly Bookings'}
                                        </div>
                                    </div>
                                </div>

                                {/* Total Earnings */}
                                <div className="relative bg-orange-500/10 backdrop-blur-xl rounded-2xl p-5 border border-orange-200/20 shadow-lg overflow-hidden">
                                    <div className={`absolute top-3 ${language === 'ar' ? 'left-3' : 'right-3'}`}>
                                        <div className="w-10 h-10 rounded-lg bg-orange-500/20 backdrop-blur-sm flex items-center justify-center border border-orange-300/30">
                                            <DollarSign size={18} className="text-orange-600" />
                                        </div>
                                    </div>
                                    <div className="absolute -bottom-8 -right-8 w-32 h-32 bg-orange-400/10 rounded-full blur-2xl"></div>
                                    
                                    <div className="relative z-10 mt-12">
                                        <div className="text-5xl font-black text-slate-800 mb-0.5">
                                            {doctorData?.totalEarnings || 0}
                                        </div>
                                        <div className="text-xs font-semibold text-slate-600">
                                            {language === 'ar' ? 'إجمالي الأرباح (ج.م)' : 'Total Earnings (EGP)'}
                                        </div>
                                    </div>
                                </div>

                                {/* Average Rating */}
                                <div className="relative bg-purple-500/10 backdrop-blur-xl rounded-2xl p-5 border border-purple-200/20 shadow-lg overflow-hidden">
                                    <div className={`absolute top-3 ${language === 'ar' ? 'left-3' : 'right-3'}`}>
                                        <div className="w-10 h-10 rounded-lg bg-purple-500/20 backdrop-blur-sm flex items-center justify-center border border-purple-300/30">
                                            <Star size={18} className="text-purple-600" fill="currentColor" />
                                        </div>
                                    </div>
                                    <div className="absolute -bottom-8 -right-8 w-32 h-32 bg-purple-400/10 rounded-full blur-2xl"></div>
                                    
                                    <div className="relative z-10 mt-12">
                                        <div className="text-5xl font-black text-slate-800 mb-0.5">
                                            {doctorData?.rating || '0.0'}
                                        </div>
                                        <div className="text-xs font-semibold text-slate-600">
                                            {language === 'ar' ? 'متوسط التقييم' : 'Average Rating'}
                                        </div>
                                    </div>
                                </div>
                            </div>
                        </div>
                    )}

                    {section === 'appointments' && (
                        <div className="space-y-6 animate-in fade-in slide-in-from-bottom-4 duration-500">
                            {/* Header with Gradient */}
                            <div className="bg-gradient-to-br from-blue-600 via-indigo-600 to-purple-600 rounded-3xl p-8 shadow-2xl relative overflow-hidden">
                                {/* Decorative Pattern */}
                                <div className="absolute inset-0 opacity-10" style={{
                                    backgroundImage: `url("data:image/svg+xml,%3Csvg width='60' height='60' viewBox='0 0 60 60' xmlns='http://www.w3.org/2000/svg'%3E%3Cg fill='none' fill-rule='evenodd'%3E%3Cg fill='%23ffffff' fill-opacity='1'%3E%3Cpath d='M36 34v-4h-2v4h-4v2h4v4h2v-4h4v-2h-4zm0-30V0h-2v4h-4v2h4v4h2V6h4V4h-4zM6 34v-4H4v4H0v2h4v4h2v-4h4v-2H6zM6 4V0H4v4H0v2h4v4h2V6h4V4H6z'/%3E%3C/g%3E%3C/g%3E%3C/svg%3E")`
                                }}></div>
                                
                                <div className="relative z-10 flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
                                    <div className="flex items-center gap-4">
                                        <div className="w-16 h-16 rounded-2xl bg-white/20 backdrop-blur-xl flex items-center justify-center border border-white/30">
                                            <Calendar size={32} className="text-white" />
                                        </div>
                                        <div>
                                            <h3 className="text-3xl font-extrabold text-white drop-shadow-lg">
                                                {t('doctorDash.appointments')}
                                            </h3>
                                            <p className="text-white/90 text-sm mt-1">
                                                {appointments.length} {language === 'ar' ? 'موعد مجدول' : 'total scheduled'}
                                            </p>
                                        </div>
                                    </div>
                                    <div className="flex gap-3">
                                        <Button variant="outline" className="rounded-xl border-white/30 bg-white/10 backdrop-blur-xl text-white hover:bg-white/20 h-11 px-6 font-bold">
                                            {language === 'ar' ? 'تصفية' : 'Filter'}
                                        </Button>
                                        <Button className="rounded-xl bg-white text-blue-600 hover:bg-white/90 h-11 px-6 shadow-xl font-bold">
                                            {language === 'ar' ? 'اليوم' : 'Today'}
                                        </Button>
                                    </div>
                                </div>
                            </div>

                            <div className="space-y-4">
                                {Object.keys(appointmentsByDate).length ? Object.entries(appointmentsByDate).map(([date, appts]) => (
                                    <div key={date} className="bg-white rounded-3xl border-2 border-gray-100 shadow-xl overflow-hidden hover:shadow-2xl transition-all">
                                        {/* Date Header - Clickable */}
                                        <button
                                            onClick={() => toggleDate(date)}
                                            className="w-full flex items-center justify-between p-6 hover:bg-gradient-to-r hover:from-blue-50 hover:to-indigo-50 transition-all group"
                                        >
                                            <div className="flex items-center gap-4">
                                                <div className="w-14 h-14 rounded-2xl bg-gradient-to-br from-blue-500 to-indigo-500 flex items-center justify-center shadow-lg group-hover:scale-110 transition-transform">
                                                    <Calendar size={28} className="text-white" />
                                                </div>
                                                <div className="text-left">
                                                    <span className="font-extrabold text-gray-900 text-xl block group-hover:text-blue-600 transition-colors">{date}</span>
                                                    <span className="text-sm text-gray-500 font-medium">
                                                        {appts.length} {language === 'ar' ? 'موعد' : 'appointments'}
                                                    </span>
                                                </div>
                                            </div>
                                            <div className={`p-2 rounded-xl bg-gray-100 group-hover:bg-blue-100 transition-all ${expandedDates.has(date) ? 'rotate-90' : ''}`}>
                                                <ChevronRight size={24} className="text-gray-600 group-hover:text-blue-600 transition-all" />
                                            </div>
                                        </button>

                                        {/* Appointments List - Collapsible */}
                                        {expandedDates.has(date) && (
                                            <div className="border-t-2 border-gray-100 bg-gradient-to-br from-gray-50 to-blue-50/30">
                                                <div className="overflow-x-auto">
                                                    <table className="w-full text-sm">
                                                        <thead>
                                                            <tr className="border-b-2 border-gray-100 bg-white/80">
                                                                <th className="px-6 py-5 text-start font-extrabold text-gray-700 uppercase tracking-wider text-xs">
                                                                    {t('doctorDash.appointmentsTable.patientName')}
                                                                </th>
                                                                <th className="px-6 py-5 text-start font-extrabold text-gray-700 uppercase tracking-wider text-xs">
                                                                    {t('doctorDash.appointmentsTable.time')}
                                                                </th>
                                                                <th className="px-6 py-5 text-start font-extrabold text-gray-700 uppercase tracking-wider text-xs">
                                                                    {t('doctorDash.appointmentsTable.status')}
                                                                </th>
                                                                <th className="px-6 py-5 text-end font-extrabold text-gray-700 uppercase tracking-wider text-xs">
                                                                    {t('doctorDash.appointmentsTable.actions')}
                                                                </th>
                                                            </tr>
                                                        </thead>
                                                        <tbody className="divide-y divide-gray-100">
                                                            {appts.map((appt) => (
                                                                <tr key={appt.id} className="hover:bg-white transition-all group">
                                                                    <td className="px-6 py-5">
                                                                        <div className="flex items-center gap-3">
                                                                            <UserAvatar 
                                                                                photoURL={appt.patientPhoto} 
                                                                                name={appt.patientName} 
                                                                                size="sm"
                                                                                className="border-2 border-white shadow-lg group-hover:scale-110 transition-transform"
                                                                            />
                                                                            <span className="font-bold text-gray-900 group-hover:text-blue-600 transition-colors">
                                                                                {appt.patientName}
                                                                            </span>
                                                                        </div>
                                                                    </td>
                                                                    <td className="px-6 py-5">
                                                                        <div className="flex items-center gap-2 text-gray-700 font-bold">
                                                                            <div className="w-8 h-8 rounded-lg bg-blue-100 flex items-center justify-center">
                                                                                <Clock size={16} className="text-blue-600" />
                                                                            </div>
                                                                            {appt.time}
                                                                        </div>
                                                                    </td>
                                                                    <td className="px-6 py-5">
                                                                        <StatusBadge status={appt.status} />
                                                                    </td>
                                                                    <td className="px-6 py-5 text-end">
                                                                        <div className="flex justify-end gap-2">
                                                                            <button 
                                                                                onClick={() => {
                                                                                    setSection('chat');
                                                                                    window.history.pushState({}, '', '/doctor/dashboard?section=chat');
                                                                                }}
                                                                                className="p-3 text-gray-400 hover:text-white hover:bg-gradient-to-br hover:from-blue-500 hover:to-indigo-500 rounded-xl transition-all shadow-md hover:shadow-lg hover:scale-110" 
                                                                                title={t('doctorDash.appointmentsTable.openChat')}
                                                                            >
                                                                                <MessageCircle size={18} />
                                                                            </button>
                                                                            <button className="p-3 text-gray-400 hover:text-white hover:bg-gradient-to-br hover:from-purple-500 hover:to-pink-500 rounded-xl transition-all shadow-md hover:shadow-lg hover:scale-110" title={t('doctorDash.appointmentsTable.openDetails')}>
                                                                                <Info size={18} />
                                                                            </button>
                                                                        </div>
                                                                    </td>
                                                                </tr>
                                                            ))}
                                                        </tbody>
                                                    </table>
                                                </div>
                                            </div>
                                        )}
                                    </div>
                                )) : (
                                    <div className="bg-white rounded-3xl border-2 border-gray-100 shadow-xl p-20 text-center">
                                        <div className="w-32 h-32 rounded-full bg-gradient-to-br from-blue-100 to-indigo-100 flex items-center justify-center mx-auto mb-6">
                                            <Calendar size={64} className="text-blue-500" />
                                        </div>
                                        <h3 className="text-2xl font-extrabold text-gray-800 mb-3">
                                            {language === 'ar' ? 'لا توجد مواعيد' : 'No appointments found'}
                                        </h3>
                                        <p className="text-gray-500 text-base">
                                            {language === 'ar' ? 'سيتم عرض المواعيد المجدولة هنا' : 'Scheduled appointments will appear here'}
                                        </p>
                                    </div>
                                )}
                            </div>
                        </div>
                    )}

                    {/* Bookings Section - Calm & Simple */}
                    {section === 'bookings' && (
                        <div className="space-y-6 animate-in fade-in duration-500">
                            {/* Simple Header */}
                            <div className="bg-white rounded-2xl p-6 shadow-md border border-gray-200">
                                <div className="flex items-center gap-3">
                                    <div className="w-12 h-12 rounded-xl bg-green-100 flex items-center justify-center">
                                        <Calendar size={24} className="text-green-600" />
                                    </div>
                                    <div>
                                        <h3 className="text-2xl font-bold text-gray-900">
                                            {language === 'ar' ? 'الحجوزات المؤكدة' : 'Confirmed Bookings'}
                                        </h3>
                                        <p className="text-sm text-gray-500 mt-0.5">
                                            {bookings.length} {language === 'ar' ? 'حجز مؤكد' : 'confirmed bookings'}
                                        </p>
                                    </div>
                                </div>
                            </div>

                            {/* Bookings Grouped by Date */}
                            <div className="space-y-3">
                                {bookings.length > 0 ? (() => {
                                    // Group bookings by date
                                    const bookingsByDate: Record<string, typeof bookings> = {};
                                    bookings.forEach(booking => {
                                        if (!bookingsByDate[booking.date]) {
                                            bookingsByDate[booking.date] = [];
                                        }
                                        bookingsByDate[booking.date].push(booking);
                                    });

                                    return Object.entries(bookingsByDate).map(([date, dateBookings]) => (
                                        <div key={date} className="bg-white rounded-2xl border border-gray-200 shadow-sm overflow-hidden hover:shadow-md transition-shadow">
                                            {/* Date Header - Clickable */}
                                            <button
                                                onClick={() => toggleDate(date)}
                                                className="w-full flex items-center justify-between p-5 hover:bg-gray-50 transition-colors"
                                            >
                                                <div className="flex items-center gap-4">
                                                    <div className="w-14 h-14 rounded-xl bg-blue-100 flex items-center justify-center">
                                                        <Calendar size={24} className="text-blue-600" />
                                                    </div>
                                                    <div className="text-left">
                                                        <span className="font-bold text-gray-900 text-xl block">
                                                            {date}
                                                        </span>
                                                        <span className="text-sm text-gray-500 mt-0.5 block">
                                                            {dateBookings.length} {language === 'ar' ? 'حجز' : 'bookings'}
                                                        </span>
                                                    </div>
                                                </div>
                                                <div className={`p-2 rounded-lg bg-gray-100 transition-transform ${expandedDates.has(date) ? 'rotate-90' : ''}`}>
                                                    <ChevronRight size={20} className="text-gray-600" />
                                                </div>
                                            </button>

                                            {/* Bookings List - Collapsible */}
                                            {expandedDates.has(date) && (
                                                <div className="border-t border-gray-200 bg-gray-50 p-4">
                                                    <div className="space-y-3">
                                                        {dateBookings.map((booking) => (
                                                            <div 
                                                                key={booking.id} 
                                                                className="bg-white rounded-xl border border-gray-200 p-5 hover:border-blue-300 transition-colors"
                                                            >
                                                                {/* Patient Info */}
                                                                <div className="flex items-center justify-between mb-4 pb-4 border-b border-gray-100">
                                                                    <div className="flex items-center gap-3">
                                                                        <div className="w-12 h-12 rounded-xl bg-blue-100 flex items-center justify-center text-blue-600 font-bold text-lg">
                                                                            {booking.patientName?.charAt(0) || 'P'}
                                                                        </div>
                                                                        <div>
                                                                            <p className="font-bold text-gray-900">{booking.patientName}</p>
                                                                            <p className="text-sm text-gray-500 flex items-center gap-1.5 mt-0.5">
                                                                                <Phone size={12} />
                                                                                {booking.patientMobile}
                                                                            </p>
                                                                        </div>
                                                                    </div>
                                                                    <span className="px-3 py-1 rounded-full bg-green-100 text-green-700 font-medium text-xs">
                                                                        {language === 'ar' ? '✓ مؤكد' : '✓ Confirmed'}
                                                                    </span>
                                                                </div>

                                                                {/* Details */}
                                                                <div className="grid grid-cols-2 gap-3 mb-4">
                                                                    {/* Time */}
                                                                    <div className="bg-gray-50 rounded-lg p-3 border border-gray-100">
                                                                        <div className="flex items-center gap-2 mb-1">
                                                                            <Clock size={14} className="text-gray-500" />
                                                                            <span className="text-xs font-medium text-gray-500 uppercase">
                                                                                {language === 'ar' ? 'الوقت' : 'Time'}
                                                                            </span>
                                                                        </div>
                                                                        <p className="font-bold text-gray-900">{booking.timeSlot}</p>
                                                                    </div>

                                                                    {/* Price */}
                                                                    <div className="bg-gray-50 rounded-lg p-3 border border-gray-100">
                                                                        <div className="flex items-center gap-2 mb-1">
                                                                            <DollarSign size={14} className="text-gray-500" />
                                                                            <span className="text-xs font-medium text-gray-500 uppercase">
                                                                                {language === 'ar' ? 'السعر' : 'Price'}
                                                                            </span>
                                                                        </div>
                                                                        <p className="font-bold text-green-600">
                                                                            {doctorData?.consultationPrice || 0} {language === 'ar' ? 'جنيه' : 'EGP'}
                                                                        </p>
                                                                    </div>
                                                                </div>

                                                                {/* Case Description */}
                                                                {booking.caseDescription && (
                                                                    <div className="bg-blue-50 rounded-lg p-3 border border-blue-100 mb-4">
                                                                        <div className="flex items-center gap-2 mb-1">
                                                                            <FileText size={14} className="text-blue-600" />
                                                                            <span className="text-xs font-medium text-blue-600 uppercase">
                                                                                {language === 'ar' ? 'وصف الحالة' : 'Case Description'}
                                                                            </span>
                                                                        </div>
                                                                        <p className="text-sm text-gray-700">{booking.caseDescription}</p>
                                                                    </div>
                                                                )}

                                                                {/* Message Button Only */}
                                                                <Button 
                                                                    onClick={() => handleMessagePatient(booking)}
                                                                    className="w-full h-10 rounded-lg bg-blue-600 hover:bg-blue-700 text-sm font-medium"
                                                                >
                                                                    <MessageCircle size={16} className="mr-1.5" />
                                                                    {language === 'ar' ? 'مراسلة المريض' : 'Message Patient'}
                                                                </Button>

                                                                {/* Footer */}
                                                                <div className="mt-3 pt-3 border-t border-gray-100 text-xs text-gray-500 text-center">
                                                                    {language === 'ar' ? 'تم الحجز:' : 'Booked:'} {booking.createdAt ? format(booking.createdAt.toDate ? booking.createdAt.toDate() : new Date(booking.createdAt), 'dd MMM yyyy, HH:mm', { locale: language === 'ar' ? ar : enUS }) : '-'}
                                                                </div>
                                                            </div>
                                                        ))}
                                                    </div>
                                                </div>
                                            )}
                                        </div>
                                    ));
                                })() : (
                                    <div className="bg-white rounded-2xl border border-gray-200 shadow-sm p-16 text-center">
                                        <div className="w-20 h-20 rounded-full bg-gray-100 flex items-center justify-center mx-auto mb-4">
                                            <Calendar size={40} className="text-gray-400" />
                                        </div>
                                        <h3 className="text-xl font-bold text-gray-800 mb-2">
                                            {language === 'ar' ? 'لا توجد حجوزات' : 'No bookings'}
                                        </h3>
                                        <p className="text-gray-500 text-sm">
                                            {language === 'ar' ? 'سيتم عرض الحجوزات المؤكدة هنا' : 'Confirmed bookings will appear here'}
                                        </p>
                                    </div>
                                )}
                            </div>
                        </div>
                    )}

                    {section === 'patients' && (
                        <div className="space-y-4 animate-in fade-in duration-500">
                            {/* Header with Search */}
                            <div className="bg-white p-4 rounded-2xl border border-slate-100 shadow-sm">
                                <div className="flex flex-col md:flex-row gap-3 items-start md:items-center justify-between">
                                    <div>
                                        <h3 className="text-xl font-black text-slate-900">
                                            {language === 'ar' ? 'المرضى' : 'My Patients'}
                                        </h3>
                                        <p className="text-xs text-slate-500 mt-0.5">
                                            {patients.length} {language === 'ar' ? 'مريض' : 'patients'}
                                        </p>
                                    </div>
                                    
                                    {/* Search Bar */}
                                    <div className="relative w-full md:w-80">
                                        <input
                                            type="text"
                                            value={searchTerm}
                                            placeholder={language === 'ar' ? 'ابحث عن مريض...' : 'Search for a patient...'}
                                            className="w-full px-4 py-2.5 pr-10 rounded-xl border border-slate-200 focus:border-blue-500 focus:ring-2 focus:ring-blue-100 outline-none text-sm"
                                            onChange={(e) => setSearchTerm(e.target.value)}
                                        />
                                        <User size={18} className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400" />
                                    </div>
                                </div>
                            </div>

                            {/* Patients Grouped by Date */}
                            {patients.length > 0 ? (
                                <div className="space-y-3">
                                    {(() => {
                                        // Filter patients based on search term
                                        const filteredPatients = patients.filter(patient => {
                                            if (!searchTerm) return true;
                                            const search = searchTerm.toLowerCase();
                                            return (
                                                patient.displayName?.toLowerCase().includes(search) ||
                                                patient.phone?.includes(search) ||
                                                patient.email?.toLowerCase().includes(search)
                                            );
                                        });

                                        // If searching, show patients directly without date grouping
                                        if (searchTerm) {
                                            return filteredPatients.length > 0 ? (
                                                <div className="space-y-2">
                                                    {filteredPatients.map(patient => (
                                                        <div key={patient.id} className="bg-white rounded-xl p-4 border border-slate-100 hover:shadow-md transition-all">
                                                            <div className="flex items-start gap-3">
                                                                {/* Patient Avatar */}
                                                                <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-blue-500 to-purple-600 flex items-center justify-center text-white font-bold text-sm shadow-md overflow-hidden flex-shrink-0">
                                                                    {patient.photoURL ? (
                                                                        <img src={patient.photoURL} alt={patient.displayName} className="w-full h-full object-cover" />
                                                                    ) : (
                                                                        patient.displayName?.charAt(0) || 'P'
                                                                    )}
                                                                </div>

                                                                {/* Patient Info */}
                                                                <div className="flex-1 min-w-0">
                                                                    <h5 className="text-sm font-bold text-slate-900 mb-1">
                                                                        {patient.displayName || (language === 'ar' ? 'مريض' : 'Patient')}
                                                                    </h5>
                                                                    
                                                                    {/* Phone */}
                                                                    {patient.phone && (
                                                                        <div className="flex items-center gap-1.5 text-xs text-slate-600 mb-1">
                                                                            <Phone size={12} className="text-slate-400" />
                                                                            <span dir="ltr">{patient.phone}</span>
                                                                        </div>
                                                                    )}
                                                                    
                                                                    {/* Email */}
                                                                    {patient.email && (
                                                                        <div className="flex items-center gap-1.5 text-xs text-slate-600 mb-1">
                                                                            <Mail size={12} className="text-slate-400" />
                                                                            <span className="truncate">{patient.email}</span>
                                                                        </div>
                                                                    )}
                                                                    
                                                                    {/* Address */}
                                                                    {patient.address && (
                                                                        <div className="flex items-center gap-1.5 text-xs text-slate-600">
                                                                            <MapPin size={12} className="text-slate-400" />
                                                                            <span className="truncate">{patient.address}</span>
                                                                        </div>
                                                                    )}

                                                                    {/* Stats */}
                                                                    <div className="flex items-center gap-3 mt-2 pt-2 border-t border-slate-100">
                                                                        <div className="text-xs">
                                                                            <span className="text-slate-500">{language === 'ar' ? 'الزيارات:' : 'Visits:'}</span>
                                                                            <span className="font-bold text-slate-900 ml-1">{patient.totalVisits || 1}</span>
                                                                        </div>
                                                                        <div className="text-xs">
                                                                            <span className="text-slate-500">{language === 'ar' ? 'آخر زيارة:' : 'Last:'}</span>
                                                                            <span className="font-bold text-slate-900 ml-1">
                                                                                {patient.lastVisit ? format(new Date(patient.lastVisit), 'dd MMM', { locale: language === 'ar' ? ar : enUS }) : '-'}
                                                                            </span>
                                                                        </div>
                                                                    </div>
                                                                </div>
                                                            </div>
                                                        </div>
                                                    ))}
                                                </div>
                                            ) : (
                                                <div className="text-center py-12 bg-white rounded-2xl border border-slate-100">
                                                    <User size={48} className="mx-auto text-slate-300 mb-3" />
                                                    <p className="text-slate-500 text-sm">
                                                        {language === 'ar' ? 'لا توجد نتائج' : 'No results found'}
                                                    </p>
                                                </div>
                                            );
                                        }

                                        // Group patients by their last visit date
                                        const patientsByDate: Record<string, any[]> = {};
                                        filteredPatients.forEach(patient => {
                                            const date = patient.lastVisit 
                                                ? format(new Date(patient.lastVisit), 'yyyy-MM-dd')
                                                : 'no-date';
                                            if (!patientsByDate[date]) {
                                                patientsByDate[date] = [];
                                            }
                                            patientsByDate[date].push(patient);
                                        });

                                        // Sort dates in descending order
                                        const sortedDates = Object.keys(patientsByDate).sort((a, b) => {
                                            if (a === 'no-date') return 1;
                                            if (b === 'no-date') return -1;
                                            return new Date(b).getTime() - new Date(a).getTime();
                                        });

                                        return sortedDates.map(date => {
                                            const patientsOnDate = patientsByDate[date];
                                            const isExpanded = expandedDates.has(date);
                                            
                                            return (
                                                <div key={date} className="bg-white rounded-2xl border border-slate-100 shadow-sm overflow-hidden">
                                                    {/* Date Header - Clickable */}
                                                    <button
                                                        onClick={() => toggleDate(date)}
                                                        className="w-full flex items-center justify-between p-4 hover:bg-slate-50 transition-colors"
                                                    >
                                                        <div className="flex items-center gap-3">
                                                            <div className="w-12 h-12 rounded-xl bg-purple-50 flex items-center justify-center">
                                                                <Users size={20} className="text-purple-600" />
                                                            </div>
                                                            <div className="text-left">
                                                                <h4 className="text-base font-bold text-slate-900">
                                                                    {date === 'no-date' 
                                                                        ? (language === 'ar' ? 'بدون تاريخ' : 'No Date')
                                                                        : format(new Date(date), 'dd/MM/yyyy', { locale: language === 'ar' ? ar : enUS })
                                                                    }
                                                                </h4>
                                                                <p className="text-xs text-slate-500">
                                                                    {patientsOnDate.length} {language === 'ar' ? 'مريض' : 'patients'}
                                                                </p>
                                                            </div>
                                                        </div>
                                                        <ChevronRight 
                                                            size={20} 
                                                            className={`text-slate-400 transition-transform ${isExpanded ? 'rotate-90' : ''} ${language === 'ar' ? 'rotate-180' : ''}`}
                                                        />
                                                    </button>

                                                    {/* Patients List */}
                                                    {isExpanded && (
                                                        <div className="p-3 space-y-2">
                                                            {patientsOnDate.map(patient => (
                                                                <div key={patient.id} className="bg-white rounded-xl p-4 border border-slate-100 hover:shadow-md transition-all">
                                                                    <div className="flex items-start gap-3">
                                                                        {/* Patient Avatar */}
                                                                        <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-blue-500 to-purple-600 flex items-center justify-center text-white font-bold text-sm shadow-md overflow-hidden flex-shrink-0">
                                                                            {patient.photoURL ? (
                                                                                <img src={patient.photoURL} alt={patient.displayName} className="w-full h-full object-cover" />
                                                                            ) : (
                                                                                patient.displayName?.charAt(0) || 'P'
                                                                            )}
                                                                        </div>

                                                                        {/* Patient Info */}
                                                                        <div className="flex-1 min-w-0">
                                                                            <h5 className="text-sm font-bold text-slate-900 mb-1">
                                                                                {patient.displayName || (language === 'ar' ? 'مريض' : 'Patient')}
                                                                            </h5>
                                                                            
                                                                            {/* Phone */}
                                                                            {patient.phone && (
                                                                                <div className="flex items-center gap-1.5 text-xs text-slate-600 mb-1">
                                                                                    <Phone size={12} className="text-slate-400" />
                                                                                    <span dir="ltr">{patient.phone}</span>
                                                                                </div>
                                                                            )}
                                                                            
                                                                            {/* Email */}
                                                                            {patient.email && (
                                                                                <div className="flex items-center gap-1.5 text-xs text-slate-600 mb-1">
                                                                                    <Mail size={12} className="text-slate-400" />
                                                                                    <span className="truncate">{patient.email}</span>
                                                                                </div>
                                                                            )}
                                                                            
                                                                            {/* Address */}
                                                                            {patient.address && (
                                                                                <div className="flex items-center gap-1.5 text-xs text-slate-600">
                                                                                    <MapPin size={12} className="text-slate-400" />
                                                                                    <span className="truncate">{patient.address}</span>
                                                                                </div>
                                                                            )}

                                                                            {/* Stats */}
                                                                            <div className="flex items-center gap-3 mt-2 pt-2 border-t border-slate-100">
                                                                                <div className="text-xs">
                                                                                    <span className="text-slate-500">{language === 'ar' ? 'الزيارات:' : 'Visits:'}</span>
                                                                                    <span className="font-bold text-slate-900 ml-1">{patient.totalVisits || 1}</span>
                                                                                </div>
                                                                                <div className="text-xs">
                                                                                    <span className="text-slate-500">{language === 'ar' ? 'آخر زيارة:' : 'Last:'}</span>
                                                                                    <span className="font-bold text-slate-900 ml-1">
                                                                                        {patient.lastVisit ? format(new Date(patient.lastVisit), 'dd MMM', { locale: language === 'ar' ? ar : enUS }) : '-'}
                                                                                    </span>
                                                                                </div>
                                                                            </div>
                                                                        </div>
                                                                    </div>
                                                                </div>
                                                            ))}
                                                        </div>
                                                    )}
                                                </div>
                                            );
                                        });
                                    })()}
                                </div>
                            ) : (
                                <div className="bg-white rounded-3xl border border-gray-100 shadow-soft p-20 text-center">
                                    <div className="w-24 h-24 rounded-full bg-gradient-to-br from-blue-100 to-purple-100 flex items-center justify-center mx-auto mb-4">
                                        <Users size={40} className="text-blue-500" />
                                    </div>
                                    <h3 className="text-xl font-bold text-gray-800 mb-2">
                                        {language === 'ar' ? 'لا يوجد مرضى بعد' : 'No patients yet'}
                                    </h3>
                                    <p className="text-gray-500">
                                        {language === 'ar' ? 'سيظهر المرضى هنا بعد أول موعد' : 'Patients will appear here after your first appointment'}
                                    </p>
                                </div>
                            )}
                        </div>
                    )}

                    {section === 'schedule' && (
                        <div className="max-w-5xl mx-auto animate-in fade-in slide-in-from-top-4 duration-500">
                            {/* Header with Gradient */}
                            <div className="bg-gradient-to-br from-indigo-600 via-purple-600 to-pink-600 rounded-3xl p-8 mb-6 shadow-2xl relative overflow-hidden">
                                {/* Decorative Pattern */}
                                <div className="absolute inset-0 opacity-10" style={{
                                    backgroundImage: `url("data:image/svg+xml,%3Csvg width='60' height='60' viewBox='0 0 60 60' xmlns='http://www.w3.org/2000/svg'%3E%3Cg fill='none' fill-rule='evenodd'%3E%3Cg fill='%23ffffff' fill-opacity='1'%3E%3Cpath d='M36 34v-4h-2v4h-4v2h4v4h2v-4h4v-2h-4zm0-30V0h-2v4h-4v2h4v4h2V6h4V4h-4zM6 34v-4H4v4H0v2h4v4h2v-4h4v-2H6zM6 4V0H4v4H0v2h4v4h2V6h4V4H6z'/%3E%3C/g%3E%3C/g%3E%3C/svg%3E")`
                                }}></div>
                                
                                <div className="relative z-10 flex items-center gap-4">
                                    <div className="w-16 h-16 rounded-2xl bg-white/20 backdrop-blur-xl flex items-center justify-center border border-white/30">
                                        <Clock size={32} className="text-white" />
                                    </div>
                                    <div>
                                        <h3 className="text-3xl font-extrabold text-white drop-shadow-lg">
                                            {language === 'ar' ? 'إدارة الجدول الزمني' : 'Schedule Management'}
                                        </h3>
                                        <p className="text-white/90 text-sm mt-1">
                                            {language === 'ar' ? 'حدد أوقات العمل والأيام المتاحة للحجز' : 'Set your working hours and available days'}
                                        </p>
                                    </div>
                                </div>
                            </div>

                            <div className="space-y-6">
                                {/* Working Days Section */}
                                <div className="bg-white rounded-3xl border-2 border-gray-100 shadow-xl p-8">
                                    <div className="flex items-center gap-3 mb-6">
                                        <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-indigo-500 to-purple-500 flex items-center justify-center">
                                            <Calendar size={20} className="text-white" />
                                        </div>
                                        <div>
                                            <h4 className="text-xl font-bold text-gray-900">
                                                {language === 'ar' ? 'أيام العمل' : 'Working Days'}
                                            </h4>
                                            <p className="text-sm text-gray-500">
                                                {language === 'ar' ? 'اختر الأيام المتاحة للحجز' : 'Select available days for booking'}
                                            </p>
                                        </div>
                                    </div>

                                    <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-7 gap-3">
                                        {['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday'].map((day) => {
                                            const isSelected = scheduleForm.workingDays.includes(day);
                                            const dayNames: Record<string, { ar: string; en: string; short: string }> = {
                                                'Monday': { ar: 'الاثنين', en: 'Monday', short: 'Mon' },
                                                'Tuesday': { ar: 'الثلاثاء', en: 'Tuesday', short: 'Tue' },
                                                'Wednesday': { ar: 'الأربعاء', en: 'Wednesday', short: 'Wed' },
                                                'Thursday': { ar: 'الخميس', en: 'Thursday', short: 'Thu' },
                                                'Friday': { ar: 'الجمعة', en: 'Friday', short: 'Fri' },
                                                'Saturday': { ar: 'السبت', en: 'Saturday', short: 'Sat' },
                                                'Sunday': { ar: 'الأحد', en: 'Sunday', short: 'Sun' }
                                            };
                                            return (
                                                <button
                                                    key={day}
                                                    onClick={() => {
                                                        const newDays = isSelected
                                                            ? scheduleForm.workingDays.filter((d: string) => d !== day)
                                                            : [...scheduleForm.workingDays, day];
                                                        setScheduleForm({ ...scheduleForm, workingDays: newDays });
                                                    }}
                                                    className={`relative p-4 rounded-2xl text-center transition-all duration-300 group ${
                                                        isSelected
                                                            ? 'bg-gradient-to-br from-indigo-500 via-purple-500 to-pink-500 text-white shadow-xl scale-105'
                                                            : 'bg-gray-50 text-gray-600 hover:bg-gray-100 hover:scale-105'
                                                    }`}
                                                >
                                                    {isSelected && (
                                                        <div className="absolute -top-2 -right-2 w-6 h-6 rounded-full bg-green-500 flex items-center justify-center shadow-lg">
                                                            <CheckCircle2 size={14} className="text-white" />
                                                        </div>
                                                    )}
                                                    <div className="text-xs font-bold mb-1 opacity-75">
                                                        {dayNames[day].short}
                                                    </div>
                                                    <div className="text-sm font-extrabold">
                                                        {language === 'ar' ? dayNames[day].ar : dayNames[day].en}
                                                    </div>
                                                </button>
                                            );
                                        })}
                                    </div>
                                </div>

                                {/* Working Hours Section */}
                                <div className="bg-gradient-to-br from-blue-50 via-indigo-50 to-purple-50 rounded-3xl border-2 border-white/50 shadow-xl p-8">
                                    <div className="flex items-center gap-3 mb-6">
                                        <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-blue-500 to-indigo-500 flex items-center justify-center">
                                            <Clock size={20} className="text-white" />
                                        </div>
                                        <div>
                                            <h4 className="text-xl font-bold text-gray-900">
                                                {language === 'ar' ? 'ساعات العمل' : 'Working Hours'}
                                            </h4>
                                            <p className="text-sm text-gray-600">
                                                {language === 'ar' ? 'حدد وقت البداية والنهاية' : 'Set start and end time'}
                                            </p>
                                        </div>
                                    </div>

                                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                                        {/* Start Time */}
                                        <div className="bg-white rounded-2xl p-6 shadow-lg border-2 border-gray-100">
                                            <Label className="text-xs font-bold text-gray-500 uppercase tracking-wider mb-3 block flex items-center gap-2">
                                                <Clock size={14} className="text-blue-500" />
                                                {language === 'ar' ? 'وقت البداية' : 'START TIME'}
                                            </Label>
                                            <div className="relative">
                                                <Clock className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400" size={20} />
                                                <Input
                                                    type="time"
                                                    className="pl-12 h-16 rounded-xl border-2 border-gray-200 focus:border-blue-500 bg-white shadow-sm font-bold text-2xl text-gray-900 text-center"
                                                    value={scheduleForm.startTime}
                                                    onChange={e => setScheduleForm({ ...scheduleForm, startTime: e.target.value })}
                                                />
                                            </div>
                                        </div>

                                        {/* End Time */}
                                        <div className="bg-white rounded-2xl p-6 shadow-lg border-2 border-gray-100">
                                            <Label className="text-xs font-bold text-gray-500 uppercase tracking-wider mb-3 block flex items-center gap-2">
                                                <Clock size={14} className="text-purple-500" />
                                                {language === 'ar' ? 'وقت النهاية' : 'END TIME'}
                                            </Label>
                                            <div className="relative">
                                                <Clock className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400" size={20} />
                                                <Input
                                                    type="time"
                                                    className="pl-12 h-16 rounded-xl border-2 border-gray-200 focus:border-purple-500 bg-white shadow-sm font-bold text-2xl text-gray-900 text-center"
                                                    value={scheduleForm.endTime}
                                                    onChange={e => setScheduleForm({ ...scheduleForm, endTime: e.target.value })}
                                                />
                                            </div>
                                        </div>
                                    </div>
                                </div>

                                {/* Appointment Duration Section */}
                                <div className="bg-white rounded-3xl border-2 border-gray-100 shadow-xl p-8">
                                    <div className="flex items-center gap-3 mb-6">
                                        <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-emerald-500 to-teal-500 flex items-center justify-center">
                                            <Clock size={20} className="text-white" />
                                        </div>
                                        <div>
                                            <h4 className="text-xl font-bold text-gray-900">
                                                {language === 'ar' ? 'مدة الموعد' : 'Appointment Duration'}
                                            </h4>
                                            <p className="text-sm text-gray-600">
                                                {language === 'ar' ? 'اختر المدة الزمنية لكل موعد' : 'Choose duration for each appointment'}
                                            </p>
                                        </div>
                                    </div>

                                    <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
                                        {[15, 30, 45, 60].map(duration => (
                                            <button
                                                key={duration}
                                                type="button"
                                                onClick={() => setScheduleForm({ ...scheduleForm, appointmentDuration: duration })}
                                                className={`relative p-6 rounded-2xl border-2 transition-all duration-300 group ${
                                                    scheduleForm.appointmentDuration === duration
                                                        ? 'border-emerald-500 bg-gradient-to-br from-emerald-500 to-teal-500 text-white shadow-xl scale-105'
                                                        : 'border-gray-200 bg-white text-gray-700 hover:border-emerald-300 hover:scale-105'
                                                }`}
                                            >
                                                {scheduleForm.appointmentDuration === duration && (
                                                    <div className="absolute -top-2 -right-2 w-6 h-6 rounded-full bg-green-500 flex items-center justify-center shadow-lg">
                                                        <CheckCircle2 size={14} className="text-white" />
                                                    </div>
                                                )}
                                                <div className="text-3xl font-extrabold mb-1">{duration}</div>
                                                <div className="text-xs font-bold opacity-75">
                                                    {language === 'ar' ? 'دقيقة' : 'minutes'}
                                                </div>
                                            </button>
                                        ))}
                                    </div>

                                    <div className="mt-6 p-4 bg-blue-50 rounded-xl border border-blue-100">
                                        <p className="text-sm text-blue-900 flex items-start gap-2">
                                            <Info size={16} className="text-blue-500 mt-0.5 flex-shrink-0" />
                                            <span>
                                                {language === 'ar' 
                                                    ? 'سيتم تقسيم ساعات العمل تلقائياً إلى فترات زمنية بناءً على المدة المحددة.'
                                                    : 'Working hours will be automatically divided into time slots based on the selected duration.'
                                                }
                                            </span>
                                        </p>
                                    </div>
                                </div>

                                {/* Save Button */}
                                <div className="flex justify-end">
                                    <Button
                                        onClick={handleUpdateSchedule}
                                        className="h-16 px-12 rounded-2xl bg-gradient-to-r from-indigo-600 via-purple-600 to-pink-600 hover:from-indigo-700 hover:via-purple-700 hover:to-pink-700 text-white font-bold shadow-2xl hover:shadow-3xl active:scale-95 transition-all text-lg"
                                    >
                                        <CheckCircle2 size={24} className="mr-2" />
                                        {language === 'ar' ? 'حفظ الجدول الزمني' : 'Save Schedule'}
                                    </Button>
                                </div>
                            </div>
                        </div>
                    )}

                    {section === 'earnings' && (
                        <div className="space-y-6 animate-in fade-in duration-500">
                            {/* Modern Header */}
                            <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 mb-8">
                                <div>
                                    <h2 className="text-3xl font-black text-slate-900 mb-2">
                                        {language === 'ar' ? 'الأرباح' : 'Earnings'}
                                    </h2>
                                    <p className="text-slate-500">
                                        {language === 'ar' ? 'تتبع أرباحك وحجوزاتك' : 'Track your earnings and bookings'}
                                    </p>
                                </div>
                                <div className="flex gap-2">
                                    <Button
                                        onClick={async () => {
                                            try {
                                                toast.info(language === 'ar' ? 'جاري إصلاح الحجوزات...' : 'Fixing bookings...');
                                                const { fixAllBookingsStatus } = await import('@/utils/fixAllBookings');
                                                const result = await fixAllBookingsStatus();
                                                if (result.success) {
                                                    toast.success(language === 'ar' ? `تم تحديث ${result.updatedCount} حجز` : `Updated ${result.updatedCount} bookings`);
                                                    // Now recalculate earnings
                                                    const { recalculateDoctorEarnings } = await import('@/utils/recalculateEarnings');
                                                    const earnResult = await recalculateDoctorEarnings(currentUser!.uid);
                                                    if (earnResult.success) {
                                                        toast.success(language === 'ar' ? `الأرباح: ${earnResult.totalEarnings} جنيه` : `Earnings: ${earnResult.totalEarnings} EGP`);
                                                        fetchDashboardData();
                                                    }
                                                } else {
                                                    toast.error(language === 'ar' ? 'حدث خطأ' : 'Error occurred');
                                                }
                                            } catch (error) {
                                                console.error(error);
                                                toast.error(language === 'ar' ? 'حدث خطأ' : 'Error occurred');
                                            }
                                        }}
                                        variant="outline"
                                        className="rounded-xl border-orange-300 text-orange-600 hover:bg-orange-50"
                                    >
                                        {language === 'ar' ? '🔧 إصلاح الحجوزات' : '🔧 Fix Bookings'}
                                    </Button>
                                    <Button
                                        onClick={async () => {
                                            try {
                                                toast.info(language === 'ar' ? 'جاري إعادة حساب الأرباح...' : 'Recalculating earnings...');
                                                const { recalculateDoctorEarnings } = await import('@/utils/recalculateEarnings');
                                                const result = await recalculateDoctorEarnings(currentUser!.uid);
                                                if (result.success) {
                                                    toast.success(language === 'ar' ? `تم التحديث: ${result.totalEarnings} جنيه` : `Updated: ${result.totalEarnings} EGP`);
                                                    fetchDashboardData();
                                                } else {
                                                    toast.error(language === 'ar' ? 'حدث خطأ' : 'Error occurred');
                                                }
                                            } catch (error) {
                                                console.error(error);
                                                toast.error(language === 'ar' ? 'حدث خطأ' : 'Error occurred');
                                            }
                                        }}
                                        className="rounded-xl bg-gradient-to-r from-blue-600 to-purple-600 hover:from-blue-700 hover:to-purple-700 text-white shadow-lg"
                                    >
                                        <TrendingUp size={16} className="mr-2" />
                                        {language === 'ar' ? 'إعادة حساب' : 'Recalculate'}
                                    </Button>
                                </div>
                            </div>
                            
                            {/* Stats Cards - Modern Grid */}
                            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                                {/* Total Earnings - Large Featured Card */}
                                <div className="md:col-span-2 relative overflow-hidden rounded-3xl bg-gradient-to-br from-blue-600 via-blue-700 to-indigo-800 p-8 text-white shadow-2xl">
                                    {/* Animated Background Pattern */}
                                    <div className="absolute inset-0 opacity-10">
                                        <div className="absolute top-0 left-0 w-64 h-64 bg-white rounded-full blur-3xl -translate-x-1/2 -translate-y-1/2"></div>
                                        <div className="absolute bottom-0 right-0 w-96 h-96 bg-white rounded-full blur-3xl translate-x-1/2 translate-y-1/2"></div>
                                    </div>
                                    
                                    <div className="relative z-10">
                                        <div className="flex items-start justify-between mb-6">
                                            <div>
                                                <p className="text-blue-100 text-sm font-semibold mb-1 uppercase tracking-wider">
                                                    {language === 'ar' ? 'إجمالي الأرباح' : 'Total Earnings'}
                                                </p>
                                                <div className="flex items-baseline gap-2">
                                                    <h3 className="text-6xl font-black">
                                                        {doctorData?.totalEarnings || 0}
                                                    </h3>
                                                    <span className="text-2xl font-bold text-blue-100">
                                                        {language === 'ar' ? 'ج.م' : 'EGP'}
                                                    </span>
                                                </div>
                                            </div>
                                            <div className="w-16 h-16 rounded-2xl bg-white/20 backdrop-blur-xl flex items-center justify-center">
                                                <TrendingUp size={32} />
                                            </div>
                                        </div>
                                        
                                        <div className="flex items-center gap-6 pt-4 border-t border-white/20">
                                            <div>
                                                <p className="text-blue-100 text-xs mb-1">
                                                    {language === 'ar' ? 'عدد الحجوزات' : 'Total Bookings'}
                                                </p>
                                                <p className="text-2xl font-bold">
                                                    {bookings.filter(b => b.status === 'confirmed').length}
                                                </p>
                                            </div>
                                            <div className="w-px h-12 bg-white/20"></div>
                                            <div>
                                                <p className="text-blue-100 text-xs mb-1">
                                                    {language === 'ar' ? 'سعر الكشف' : 'Price per Visit'}
                                                </p>
                                                <p className="text-2xl font-bold">
                                                    {doctorData?.consultationPrice || 0} {language === 'ar' ? 'ج.م' : 'EGP'}
                                                </p>
                                            </div>
                                        </div>
                                    </div>
                                </div>

                                {/* This Month & Completed Sessions - Stacked */}
                                <div className="space-y-6">
                                    {/* This Month Earnings */}
                                    <div className="bg-white rounded-2xl p-6 border-2 border-slate-100 shadow-sm hover:shadow-md transition-shadow">
                                        <div className="flex items-center justify-between mb-4">
                                            <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-emerald-400 to-green-600 flex items-center justify-center shadow-lg">
                                                <DollarSign size={24} className="text-white" />
                                            </div>
                                        </div>
                                        <p className="text-slate-500 text-sm font-semibold mb-1">
                                            {language === 'ar' ? 'أرباح الشهر' : 'This Month'}
                                        </p>
                                        <div className="flex items-baseline gap-2">
                                            <h4 className="text-3xl font-black text-slate-900">
                                                {(() => {
                                                    const currentMonth = format(new Date(), 'yyyy-MM');
                                                    const monthBookings = bookings.filter(b => 
                                                        b.status === 'confirmed' && 
                                                        b.date.startsWith(currentMonth)
                                                    );
                                                    return monthBookings.length * (doctorData?.consultationPrice || 0);
                                                })()}
                                            </h4>
                                            <span className="text-lg font-bold text-slate-500">
                                                {language === 'ar' ? 'ج.م' : 'EGP'}
                                            </span>
                                        </div>
                                        <p className="text-xs text-slate-400 mt-2">
                                            {bookings.filter(b => b.status === 'confirmed' && b.date.startsWith(format(new Date(), 'yyyy-MM'))).length} {language === 'ar' ? 'حجز' : 'bookings'}
                                        </p>
                                    </div>

                                    {/* Completed Sessions */}
                                    <div className="bg-white rounded-2xl p-6 border-2 border-slate-100 shadow-sm hover:shadow-md transition-shadow">
                                        <div className="flex items-center justify-between mb-4">
                                            <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-blue-400 to-indigo-600 flex items-center justify-center shadow-lg">
                                                <CheckCircle2 size={24} className="text-white" />
                                            </div>
                                        </div>
                                        <p className="text-slate-500 text-sm font-semibold mb-1">
                                            {language === 'ar' ? 'الجلسات المكتملة' : 'Completed Sessions'}
                                        </p>
                                        <h4 className="text-3xl font-black text-slate-900">
                                            {bookings.filter(b => b.status === 'confirmed').length}
                                        </h4>
                                        <p className="text-xs text-slate-400 mt-2">
                                            {language === 'ar' ? 'حجز مؤكد' : 'confirmed bookings'}
                                        </p>
                                    </div>
                                </div>
                            </div>
                        </div>
                    )}

                    {section === 'subscription' && (
                        <div className="space-y-8 animate-in fade-in duration-500" dir={language === 'ar' ? 'rtl' : 'ltr'}>
                            {/* Available Plans Section */}
                            <div>
                                <h3 className="text-2xl font-black text-slate-900 mb-6">
                                    {language === 'ar' ? 'الخطط المتاحة' : 'Available Plans'}
                                </h3>

                                {plans.length === 0 ? (
                                    <div className="text-center py-20 bg-white rounded-3xl border-2 border-dashed border-slate-200">
                                        <FileText size={64} className="mx-auto text-slate-300 mb-4" />
                                        <p className="text-slate-400 text-lg">
                                            {language === 'ar' ? 'لا توجد خطط متاحة حالياً' : 'No plans available at the moment'}
                                        </p>
                                    </div>
                                ) : (
                                    <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                                        {plans.map((plan: any) => {
                                            const planName = language === 'ar' ? plan.nameAr : plan.nameEn;
                                            const selectedOption = selectedOptions[plan.id] || null;
                                            
                                            return (
                                                <div 
                                                    key={plan.id} 
                                                    className="rounded-3xl p-8 text-white relative overflow-hidden shadow-xl hover:shadow-2xl transition-all"
                                                    style={{ backgroundColor: plan.color || '#ec4899' }}
                                                >
                                                    {/* Badge Icon */}
                                                    <div className="absolute top-6 right-6">
                                                        {plan.badgeType === 'blue' && (
                                                            <div className="w-12 h-12 rounded-full bg-white/20 flex items-center justify-center">
                                                                <CheckCircle2 className="text-blue-200" size={28} />
                                                            </div>
                                                        )}
                                                        {plan.badgeType === 'gold' && (
                                                            <div className="w-12 h-12 rounded-full bg-white/20 flex items-center justify-center">
                                                                <Star className="text-yellow-200" size={28} fill="currentColor" />
                                                            </div>
                                                        )}
                                                    </div>

                                                    {/* New Badge */}
                                                    <div className="mb-4">
                                                        <span className="inline-block px-3 py-1 bg-white/20 rounded-full text-xs font-bold">
                                                            new
                                                        </span>
                                                    </div>

                                                    {/* Plan Name */}
                                                    <h4 className="text-3xl font-black mb-6">{planName}</h4>

                                                    {/* Badge Type Label */}
                                                    <div className="flex items-center gap-2 mb-6 text-sm opacity-90">
                                                        {plan.badgeType === 'blue' && (
                                                            <>
                                                                <CheckCircle2 size={18} />
                                                                <span>{language === 'ar' ? 'توثيق أزرق' : 'Blue Verification'}</span>
                                                            </>
                                                        )}
                                                        {plan.badgeType === 'gold' && (
                                                            <>
                                                                <Star size={18} fill="currentColor" />
                                                                <span>{language === 'ar' ? 'توثيق ذهبي' : 'Gold Verification'}</span>
                                                            </>
                                                        )}
                                                    </div>

                                                    {/* Pricing Options */}
                                                    <div className="space-y-3 mb-6">
                                                        <p className="text-sm font-bold opacity-90 mb-3">
                                                            {language === 'ar' ? 'خيارات الأسعار' : 'Pricing Options'}
                                                        </p>
                                                        {plan.pricingOptions?.map((option: any, index: number) => (
                                                            <button
                                                                key={index}
                                                                onClick={() => setSelectedOptions(prev => ({ ...prev, [plan.id]: option }))}
                                                                className={`w-full flex items-center justify-between rounded-xl p-4 border-2 transition-all ${
                                                                    selectedOption?.duration === option.duration
                                                                        ? 'bg-white text-slate-900 border-white shadow-lg scale-105'
                                                                        : 'bg-white/10 backdrop-blur-sm border-white/20 hover:bg-white/20'
                                                                }`}
                                                            >
                                                                <div className="flex items-center gap-2">
                                                                    <Calendar size={18} className={selectedOption?.duration === option.duration ? 'text-slate-900' : ''} />
                                                                    <span className="font-medium">{option.durationLabel}</span>
                                                                </div>
                                                                <span className="text-xl font-black">
                                                                    {option.price} {language === 'ar' ? 'ج' : 'EGP'}
                                                                </span>
                                                            </button>
                                                        ))}
                                                    </div>

                                                    {/* Subscribe Button */}
                                                    <button
                                                        onClick={async () => {
                                                            if (!selectedOption) {
                                                                toast.error(
                                                                    language === 'ar' 
                                                                        ? 'الرجاء اختيار مدة الاشتراك أولاً'
                                                                        : 'Please select a subscription duration first'
                                                                );
                                                                return;
                                                            }

                                                            try {
                                                                // Create subscription request
                                                                await addDoc(collection(db, 'subscriptionRequestsNew'), {
                                                                    doctorId: currentUser?.uid,
                                                                    doctorName: doctorData?.displayName || doctorData?.nameAr,
                                                                    doctorEmail: doctorData?.email,
                                                                    doctorPhone: doctorData?.phone,
                                                                    planId: plan.id,
                                                                    planName: planName,
                                                                    planColor: plan.color,
                                                                    selectedDuration: selectedOption.duration,
                                                                    selectedDurationLabel: selectedOption.durationLabel,
                                                                    selectedPrice: selectedOption.price,
                                                                    badgeType: plan.badgeType || 'none',
                                                                    status: 'pending',
                                                                    createdAt: serverTimestamp()
                                                                });
                                                                
                                                                toast.success(
                                                                    language === 'ar' 
                                                                        ? 'تم إرسال طلب الاشتراك بنجاح! سيتم التواصل معك قريباً'
                                                                        : 'Subscription request sent successfully! We will contact you soon'
                                                                );
                                                                
                                                                // Reset selection
                                                                setSelectedOptions(prev => {
                                                                    const newState = { ...prev };
                                                                    delete newState[plan.id];
                                                                    return newState;
                                                                });
                                                            } catch (error) {
                                                                console.error('Error sending request:', error);
                                                                toast.error(
                                                                    language === 'ar' 
                                                                        ? 'حدث خطأ أثناء إرسال الطلب'
                                                                        : 'Error sending request'
                                                                );
                                                            }
                                                        }}
                                                        disabled={!selectedOption}
                                                        className={`w-full py-4 rounded-xl font-bold transition-all shadow-lg flex items-center justify-center gap-2 ${
                                                            selectedOption
                                                                ? 'bg-white text-slate-900 hover:bg-white/90 cursor-pointer'
                                                                : 'bg-white/30 text-white/50 cursor-not-allowed'
                                                        }`}
                                                    >
                                                        <CreditCard size={20} />
                                                        {language === 'ar' ? 'طلب الاشتراك' : 'Request Subscription'}
                                                    </button>

                                                    {/* Background decoration */}
                                                    <div className="absolute bottom-[-50px] right-[-50px] w-40 h-40 bg-white/5 rounded-full blur-2xl" />
                                                </div>
                                            );
                                        })}
                                    </div>
                                )}
                            </div>
                        </div>
                    )}

                    {section === 'settings' && (
                        <div className="max-w-4xl animate-in fade-in duration-500">
                            <div className="bg-white rounded-3xl border border-slate-100 shadow-soft overflow-hidden">
                                <div className="p-10 border-b border-slate-50 overflow-hidden relative">
                                    <div className="flex flex-col sm:flex-row items-center gap-8 relative z-10">
                                        <div className="relative group cursor-pointer">
                                            <div className="w-32 h-32 rounded-[40px] bg-blue-100 flex items-center justify-center text-4xl font-black text-blue-700 border-4 border-white shadow-xl overflow-hidden group-hover:scale-105 transition-transform duration-300">
                                                {doctorData?.photoURL ? (
                                                    <img src={doctorData.photoURL} alt="Profile" className="w-full h-full object-cover" />
                                                ) : doctorData?.displayName?.charAt(0)}
                                            </div>
                                            <div className="absolute inset-0 bg-black/40 rounded-[40px] flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity">
                                                <LogOut className="text-white rotate-[-90deg]" size={24} />
                                            </div>
                                        </div>
                                        <div className="text-center sm:text-left">
                                            <h3 className="text-2xl font-black text-slate-900 mb-1">{language === 'ar' ? doctorData?.nameAr : doctorData?.displayName}</h3>
                                            <p className="text-slate-500 font-medium mb-4">{doctorData?.email}</p>
                                            <div className="flex flex-wrap gap-2 justify-center sm:justify-start">
                                                <span className="px-3 py-1 bg-blue-50 text-blue-600 rounded-xl text-xs font-black uppercase tracking-tighter">
                                                    {doctorData?.specialization && getSpecializationName(doctorData.specialization)}
                                                </span>
                                                <span className="px-3 py-1 bg-amber-50 text-amber-600 rounded-xl text-xs font-black uppercase tracking-tighter flex items-center gap-1">
                                                    {[1, 2, 3, 4, 5].map((star) => (
                                                        <span key={star} className={star <= (doctorData?.rating || 0) ? '' : 'opacity-30'}>⭐</span>
                                                    ))}
                                                </span>
                                            </div>
                                        </div>
                                    </div>
                                    {/* Decoration */}
                                    <div className="absolute top-[-50px] end-[-50px] w-64 h-64 bg-blue-50/50 rounded-full blur-3xl -z-0" />
                                </div>

                                <form onSubmit={handleUpdateProfile} className="p-10 space-y-8">
                                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-8">
                                        <div className="space-y-2">
                                            <Label className="text-xs font-black text-slate-500 uppercase tracking-widest ps-1">{t('doctorDash.profile.name')} (EN)</Label>
                                            <Input
                                                className="h-14 rounded-2xl bg-slate-50 border-transparent focus:bg-white focus:border-blue-500 transition-all font-bold text-slate-900"
                                                value={profileForm.displayName}
                                                onChange={e => setProfileForm({ ...profileForm, displayName: e.target.value })}
                                            />
                                        </div>
                                        <div className="space-y-2">
                                            <Label className="text-xs font-black text-slate-500 uppercase tracking-widest ps-1">{t('doctorDash.profile.name')} (AR)</Label>
                                            <Input
                                                className="h-14 rounded-2xl bg-slate-50 border-transparent focus:bg-white focus:border-blue-500 transition-all font-bold text-slate-900"
                                                value={profileForm.nameAr}
                                                onChange={e => setProfileForm({ ...profileForm, nameAr: e.target.value })}
                                            />
                                        </div>
                                        <div className="space-y-2">
                                            <Label className="text-xs font-black text-slate-500 uppercase tracking-widest ps-1">{t('doctorDash.profile.phone')}</Label>
                                            <Input
                                                className="h-14 rounded-2xl bg-slate-50 border-transparent focus:bg-white focus:border-blue-500 transition-all font-bold text-slate-900"
                                                value={profileForm.phone}
                                                onChange={e => setProfileForm({ ...profileForm, phone: e.target.value })}
                                            />
                                        </div>
                                        <div className="space-y-2">
                                            <Label className="text-xs font-black text-slate-500 uppercase tracking-widest ps-1">{t('doctorDash.profile.price')}</Label>
                                            <Input
                                                type="number"
                                                className="h-14 rounded-2xl bg-slate-50 border-transparent focus:bg-white focus:border-blue-500 transition-all font-bold text-slate-900"
                                                value={profileForm.consultationPrice}
                                                onChange={e => setProfileForm({ ...profileForm, consultationPrice: Number(e.target.value) })}
                                            />
                                        </div>
                                        <div className="space-y-2">
                                            <Label className="text-xs font-black text-slate-500 uppercase tracking-widest ps-1">{t('doctorDash.profile.specialization')}</Label>
                                            <select
                                                className="w-full h-14 rounded-2xl bg-slate-50 border-transparent focus:bg-white focus:border-blue-500 transition-all font-bold text-slate-900 px-4 outline-none"
                                                value={profileForm.specialization}
                                                onChange={e => setProfileForm({ ...profileForm, specialization: e.target.value })}
                                            >
                                                <option value="">{language === 'ar' ? 'اختر التخصص' : 'Select Specialization'}</option>
                                                {specializations.map(s => (
                                                    <option key={s.id} value={s.nameAr}>
                                                        {language === 'ar' ? s.nameAr : s.nameEn}
                                                    </option>
                                                ))}
                                            </select>
                                        </div>
                                        <div className="space-y-2">
                                            <Label className="text-xs font-black text-slate-500 uppercase tracking-widest ps-1">Governorate</Label>
                                            <select
                                                className="w-full h-14 rounded-2xl bg-slate-50 border-transparent focus:bg-white focus:border-blue-500 transition-all font-bold text-slate-900 px-4 outline-none"
                                                value={profileForm.governorate}
                                                onChange={e => setProfileForm({ ...profileForm, governorate: e.target.value })}
                                            >
                                                <option value="">{language === 'ar' ? 'اختر المحافظة' : 'Select Governorate'}</option>
                                                {governorates.map(g => <option key={g.ar} value={g.ar}>{language === 'ar' ? g.ar : g.en}</option>)}
                                            </select>
                                        </div>
                                        <div className="sm:col-span-2 flex items-center justify-between p-6 bg-slate-50 rounded-2xl border border-slate-100">
                                            <div>
                                                <h4 className="font-bold text-slate-900">Show Profile in Search</h4>
                                                <p className="text-xs text-slate-500 font-medium">Toggle your visibility on the public platform</p>
                                            </div>
                                            <button
                                                type="button"
                                                onClick={() => setProfileForm({ ...profileForm, showInSearch: !profileForm.showInSearch })}
                                                className={`w-14 h-8 rounded-full transition-all relative ${profileForm.showInSearch ? 'bg-blue-600' : 'bg-slate-300'}`}
                                            >
                                                <div className={`absolute top-1 w-6 h-6 bg-white rounded-full transition-all ${profileForm.showInSearch ? 'right-1' : 'left-1'}`} />
                                            </button>
                                        </div>
                                        <div className="sm:col-span-2 space-y-2">
                                            <Label className="text-xs font-black text-slate-500 uppercase tracking-widest ps-1">{t('doctorDash.profile.address')}</Label>
                                            <Input
                                                className="h-14 rounded-2xl bg-slate-50 border-transparent focus:bg-white focus:border-blue-500 transition-all font-bold text-slate-900"
                                                value={profileForm.clinicAddress}
                                                onChange={e => setProfileForm({ ...profileForm, clinicAddress: e.target.value })}
                                            />
                                        </div>
                                        <div className="sm:col-span-2 space-y-2">
                                            <Label className="text-xs font-black text-slate-500 uppercase tracking-widest ps-1">{t('doctorDash.profile.bio')}</Label>
                                            <Textarea
                                                className="min-h-[120px] rounded-2xl bg-slate-50 border-transparent focus:bg-white focus:border-blue-500 transition-all font-medium text-slate-700 leading-relaxed"
                                                value={profileForm.bio}
                                                onChange={e => setProfileForm({ ...profileForm, bio: e.target.value })}
                                            />
                                        </div>
                                    </div>

                                    <div className="flex flex-col sm:flex-row justify-between items-center gap-6 pt-10 border-t border-slate-50">
                                        <button
                                            type="button"
                                            onClick={() => setIsPasswordModalOpen(true)}
                                            className="text-slate-400 font-bold hover:text-rose-500 transition-colors flex items-center gap-2"
                                        >
                                            <Shield size={18} /> {t('doctorDash.profile.changePassword')}
                                        </button>
                                        <Button
                                            type="submit"
                                            className="w-full sm:w-auto h-14 px-12 rounded-2xl bg-blue-600 hover:bg-blue-700 text-white font-black shadow-xl shadow-blue-100 active:scale-95 transition-all"
                                        >
                                            {t('common.save')}
                                        </Button>
                                    </div>
                                </form>
                            </div>
                        </div>
                    )}

                    {/* Chat Section */}
                    {section === 'chat' && (
                        <div className="animate-in fade-in duration-500">
                            <div className="bg-gradient-to-br from-indigo-50 via-purple-50 to-pink-50 rounded-3xl border-2 border-white/50 shadow-2xl overflow-hidden" style={{ height: 'calc(100vh - 200px)', minHeight: '600px' }}>
                                <div className="h-full flex">
                                    {/* Chat List - Sidebar */}
                                    <div className={`${selectedChat ? 'hidden md:flex' : 'flex'} w-full md:w-96 bg-white/95 backdrop-blur-xl flex-col overflow-hidden border-r-2 border-indigo-100/50`}>
                                        <ChatList
                                            onSelectChat={setSelectedChat}
                                            selectedChatId={selectedChat?.id}
                                        />
                                    </div>

                                    {/* Chat Window */}
                                    <div className="flex-1 hidden md:flex bg-white/95 backdrop-blur-xl">
                                        {selectedChat ? (
                                            <ChatWindow
                                                chatId={selectedChat.id}
                                                otherUserName={selectedChat.patientName || ''}
                                                chat={selectedChat}
                                            />
                                        ) : (
                                            <div className="flex flex-col items-center justify-center w-full text-center p-8 bg-gradient-to-br from-indigo-50 via-purple-50 to-pink-50 relative overflow-hidden">
                                                {/* Animated Background */}
                                                <div className="absolute inset-0 opacity-30">
                                                    <div className="absolute top-1/4 left-1/4 w-64 h-64 bg-indigo-300 rounded-full blur-3xl animate-pulse"></div>
                                                    <div className="absolute bottom-1/4 right-1/4 w-72 h-72 bg-purple-300 rounded-full blur-3xl animate-pulse" style={{ animationDelay: '1s' }}></div>
                                                </div>
                                                
                                                {/* Content */}
                                                <div className="relative z-10">
                                                    <div className="relative inline-block mb-8">
                                                        <div className="absolute inset-0 bg-gradient-to-br from-indigo-400 to-pink-500 rounded-full blur-2xl opacity-40 animate-pulse"></div>
                                                        <div className="relative w-36 h-36 rounded-full bg-gradient-to-br from-indigo-500 via-purple-500 to-pink-500 flex items-center justify-center shadow-2xl">
                                                            <MessageCircle className="h-18 w-18 text-white drop-shadow-lg" />
                                                        </div>
                                                    </div>
                                                    <h2 className="text-3xl font-extrabold text-transparent bg-clip-text bg-gradient-to-r from-indigo-600 to-pink-600 mb-3">
                                                        {language === 'ar' ? 'اختر محادثة' : 'Select a conversation'}
                                                    </h2>
                                                    <p className="text-base text-gray-600 max-w-sm leading-relaxed">
                                                        {language === 'ar' 
                                                            ? 'اختر محادثة من القائمة للبدء' 
                                                            : 'Select a conversation from the list to start'}
                                                    </p>
                                                </div>
                                            </div>
                                        )}
                                    </div>

                                    {/* Mobile Chat Window - Full Screen */}
                                    {selectedChat && (
                                        <div className="fixed inset-0 bg-white z-50 md:hidden flex flex-col">
                                            <ChatWindow
                                                chatId={selectedChat.id}
                                                otherUserName={selectedChat.patientName || ''}
                                                chat={selectedChat}
                                                onBack={() => setSelectedChat(null)}
                                            />
                                        </div>
                                    )}
                                </div>
                            </div>
                        </div>
                    )}
                </div>
            </main>

            {isPasswordModalOpen && (
                <ChangePasswordModal
                    onClose={() => setIsPasswordModalOpen(false)}
                />
            )}
        </div>
    );
};

const StatCard = ({ label, value, icon: Icon, color, bg }: any) => (
    <div className="bg-white p-8 rounded-[32px] border border-slate-100 shadow-soft hover:shadow-md transition-shadow group">
        <div className={`w-14 h-14 rounded-2xl ${bg} flex items-center justify-center ${color} mb-6 group-hover:scale-110 transition-transform duration-300`}>
            <Icon size={28} />
        </div>
        <p className="text-[11px] text-slate-400 font-bold uppercase tracking-widest mb-1">{label}</p>
        <h3 className="text-3xl font-black text-slate-900">{value}</h3>
    </div>
);

const StatusBadge = ({ status }: { status: string }) => {
    const styles: any = {
        pending: 'bg-amber-50 text-amber-600 border-amber-100',
        approved: 'bg-blue-50 text-blue-600 border-blue-100',
        completed: 'bg-emerald-50 text-emerald-600 border-emerald-100',
        cancelled: 'bg-rose-50 text-rose-600 border-rose-100'
    };

    return (
        <span className={`px-3 py-1.5 rounded-xl border text-[11px] font-black uppercase tracking-widest ${styles[status] || styles.pending}`}>
            {status}
        </span>
    );
};

export default DoctorDashboard;
