import React, { useEffect, useState } from 'react';
import { useAuth } from '@/contexts/AuthContext';
import { getUserChats, deleteChatConversation, acceptChatRequest, rejectChatRequest } from '@/services/chatService';
import { getDoctorById } from '@/services/firebaseService';
import { Chat } from '@/types/firebase';
import { ScrollArea } from '@/components/ui/scroll-area';
import { Badge } from '@/components/ui/badge';
import { format } from 'date-fns';
import { MessageCircle, Check, X, Trash2, User } from 'lucide-react';
import { useLanguage } from '@/contexts/LanguageContext';

interface ChatListProps {
    onSelectChat: (chat: Chat) => void;
    selectedChatId?: string;
}

export const ChatList: React.FC<ChatListProps> = ({ onSelectChat, selectedChatId }) => {
    const { userData } = useAuth();
    const { language } = useLanguage();
    const [chats, setChats] = useState<Chat[]>([]);
    const [loading, setLoading] = useState(true);
    const [processingId, setProcessingId] = useState<string | null>(null);
    const [doctorPhotos, setDoctorPhotos] = useState<Record<string, string>>({});

    useEffect(() => {
        if (!userData) return;

        const unsubscribe = getUserChats(
            userData.uid,
            userData.role as 'doctor' | 'patient',
            async (fetchedChats) => {
                setChats(fetchedChats);
                setLoading(false);
                
                // Fetch doctor photos for patients
                if (userData.role === 'patient') {
                    const photos: Record<string, string> = {};
                    for (const chat of fetchedChats) {
                        try {
                            const doctor = await getDoctorById(chat.doctorId);
                            if (doctor?.photoURL) {
                                photos[chat.doctorId] = doctor.photoURL;
                            }
                        } catch (error) {
                            console.error('Error fetching doctor photo:', error);
                        }
                    }
                    setDoctorPhotos(photos);
                }
            }
        );

        return () => unsubscribe();
    }, [userData]);

    const formatLastMessageTime = (timestamp: any) => {
        if (!timestamp) return '';
        const date = timestamp.toDate ? timestamp.toDate() : new Date(timestamp);
        const now = new Date();
        const diffInHours = (now.getTime() - date.getTime()) / (1000 * 60 * 60);

        if (diffInHours < 24) {
            return format(date, 'HH:mm');
        } else {
            return format(date, 'dd/MM/yyyy');
        }
    };

    const getUnreadCount = (chat: Chat) => {
        if (!userData) return 0;
        return userData.role === 'doctor' 
            ? chat.unreadCount?.doctor || 0 
            : chat.unreadCount?.patient || 0;
    };

    const handleAccept = async (e: React.MouseEvent, chatId: string) => {
        e.stopPropagation();
        setProcessingId(chatId);
        try {
            await acceptChatRequest(chatId);
        } catch (error) {
            console.error('Error accepting chat:', error);
            alert('حدث خطأ أثناء قبول الطلب');
        } finally {
            setProcessingId(null);
        }
    };

    const handleReject = async (e: React.MouseEvent, chatId: string) => {
        e.stopPropagation();
        if (!confirm('هل أنت متأكد من رفض هذا الطلب؟')) return;
        
        setProcessingId(chatId);
        try {
            await rejectChatRequest(chatId);
        } catch (error) {
            console.error('Error rejecting chat:', error);
            alert('حدث خطأ أثناء رفض الطلب');
        } finally {
            setProcessingId(null);
        }
    };

    const handleDelete = async (e: React.MouseEvent, chatId: string) => {
        e.stopPropagation();
        if (!confirm('هل أنت متأكد من حذف هذه المحادثة؟')) return;
        
        setProcessingId(chatId);
        try {
            await deleteChatConversation(chatId, userData!.uid, userData!.role as 'doctor' | 'patient');
        } catch (error) {
            console.error('Error deleting chat:', error);
            alert('حدث خطأ أثناء حذف المحادثة');
        } finally {
            setProcessingId(null);
        }
    };

    const getStatusBadge = (status: string) => {
        switch (status) {
            case 'pending':
                return (
                    <Badge variant="secondary" className="bg-gradient-to-r from-yellow-100 to-amber-100 text-yellow-800 text-xs font-bold px-3 py-1 shadow-sm border border-yellow-200">
                        <span className="inline-block w-1.5 h-1.5 rounded-full bg-yellow-500 mr-1.5 animate-pulse"></span>
                        {language === 'ar' ? 'قيد الانتظار' : 'Pending'}
                    </Badge>
                );
            case 'accepted':
                return (
                    <Badge variant="secondary" className="bg-gradient-to-r from-emerald-100 to-green-100 text-green-800 text-xs font-bold px-3 py-1 shadow-sm border border-green-200">
                        <span className="inline-block w-1.5 h-1.5 rounded-full bg-green-500 mr-1.5"></span>
                        {language === 'ar' ? 'مقبول' : 'Accepted'}
                    </Badge>
                );
            case 'rejected':
                return (
                    <Badge variant="secondary" className="bg-gradient-to-r from-rose-100 to-red-100 text-red-800 text-xs font-bold px-3 py-1 shadow-sm border border-red-200">
                        <span className="inline-block w-1.5 h-1.5 rounded-full bg-red-500 mr-1.5"></span>
                        {language === 'ar' ? 'مرفوض' : 'Rejected'}
                    </Badge>
                );
            default:
                return null;
        }
    };

    if (loading) {
        return (
            <div className="flex items-center justify-center h-full relative overflow-hidden">
                {/* Animated Background */}
                <div className="absolute inset-0 opacity-20">
                    <div className="absolute top-1/3 left-1/3 w-40 h-40 bg-indigo-300 rounded-full blur-3xl animate-pulse"></div>
                    <div className="absolute bottom-1/3 right-1/3 w-48 h-48 bg-purple-300 rounded-full blur-3xl animate-pulse" style={{ animationDelay: '0.5s' }}></div>
                </div>
                
                <div className="text-center relative z-10">
                    <div className="relative inline-block mb-4">
                        <div className="absolute inset-0 bg-gradient-to-br from-indigo-400 to-purple-500 rounded-full blur-xl opacity-50 animate-pulse"></div>
                        <div className="relative animate-spin rounded-full h-14 w-14 border-4 border-indigo-200 border-t-indigo-600 shadow-xl"></div>
                    </div>
                    <p className="text-gray-600 text-base font-semibold">
                        {language === 'ar' ? 'جاري التحميل...' : 'Loading...'}
                    </p>
                </div>
            </div>
        );
    }

    if (chats.length === 0) {
        return (
            <div className="flex flex-col items-center justify-center h-full p-8 sm:p-10 text-center relative overflow-hidden">
                {/* Animated Background */}
                <div className="absolute inset-0 opacity-30">
                    <div className="absolute top-1/4 left-1/4 w-48 h-48 bg-indigo-300 rounded-full blur-3xl animate-pulse"></div>
                    <div className="absolute bottom-1/4 right-1/4 w-56 h-56 bg-purple-300 rounded-full blur-3xl animate-pulse" style={{ animationDelay: '1s' }}></div>
                </div>
                
                {/* Content */}
                <div className="relative z-10">
                    <div className="relative inline-block mb-6">
                        <div className="absolute inset-0 bg-gradient-to-br from-indigo-400 to-pink-500 rounded-full blur-2xl opacity-40 animate-pulse"></div>
                        <div className="relative w-28 h-28 sm:w-32 sm:h-32 rounded-full bg-gradient-to-br from-indigo-500 via-purple-500 to-pink-500 flex items-center justify-center shadow-2xl">
                            <MessageCircle className="h-14 w-14 sm:h-16 sm:w-16 text-white drop-shadow-lg" />
                        </div>
                    </div>
                    <h3 className="text-xl sm:text-2xl font-extrabold text-transparent bg-clip-text bg-gradient-to-r from-indigo-600 to-pink-600 mb-3">
                        {language === 'ar' ? 'لا توجد محادثات' : 'No conversations'}
                    </h3>
                    <p className="text-sm sm:text-base text-gray-600 leading-relaxed">
                        {language === 'ar' 
                            ? 'ابدأ محادثة مع طبيب من صفحة البحث' 
                            : 'Start a chat with a doctor from the search page'}
                    </p>
                </div>
            </div>
        );
    }

    return (
        <ScrollArea className="h-full">
            <div className="divide-y divide-gray-100">
                {chats.map((chat) => {
                    const otherUserName = userData?.role === 'doctor' 
                        ? chat.patientName 
                        : chat.doctorName;
                    const unreadCount = getUnreadCount(chat);
                    const isSelected = chat.id === selectedChatId;
                    const isPending = chat.status === 'pending';
                    const isDoctor = userData?.role === 'doctor';
                    const doctorPhoto = userData?.role === 'patient' ? doctorPhotos[chat.doctorId] : null;

                    return (
                        <div
                            key={chat.id}
                            onClick={() => onSelectChat(chat)}
                            className={`p-4 sm:p-5 cursor-pointer transition-all duration-300 relative group ${
                                isSelected 
                                    ? 'bg-gradient-to-r from-indigo-50 via-purple-50 to-pink-50 border-l-4 border-indigo-500 shadow-lg' 
                                    : 'hover:bg-gradient-to-r hover:from-indigo-50/50 hover:via-purple-50/50 hover:to-pink-50/50 hover:shadow-md'
                            } ${processingId === chat.id ? 'opacity-50 pointer-events-none' : ''}`}
                        >
                            {/* Hover Effect Overlay */}
                            <div className="absolute inset-0 bg-gradient-to-r from-indigo-500/0 via-purple-500/0 to-pink-500/0 group-hover:from-indigo-500/5 group-hover:via-purple-500/5 group-hover:to-pink-500/5 transition-all duration-300 pointer-events-none"></div>
                            
                            <div className="flex items-start gap-3 sm:gap-4 relative z-10">
                                {/* Avatar with Photo - Enhanced */}
                                <div className="relative shrink-0">
                                    <div className="absolute inset-0 bg-gradient-to-br from-indigo-400 to-pink-400 rounded-2xl blur-md opacity-50 group-hover:opacity-70 transition-opacity"></div>
                                    {doctorPhoto ? (
                                        <img 
                                            src={doctorPhoto} 
                                            alt={otherUserName}
                                            className="relative w-14 h-14 sm:w-16 sm:h-16 rounded-2xl object-cover border-3 border-white shadow-xl group-hover:scale-105 transition-transform duration-300"
                                            onError={(e) => {
                                                e.currentTarget.style.display = 'none';
                                                e.currentTarget.nextElementSibling!.classList.remove('hidden');
                                            }}
                                        />
                                    ) : null}
                                    <div className={`relative w-14 h-14 sm:w-16 sm:h-16 rounded-2xl bg-gradient-to-br from-indigo-500 via-purple-500 to-pink-500 flex items-center justify-center text-white font-bold text-lg sm:text-xl shadow-xl group-hover:scale-105 transition-transform duration-300 ${doctorPhoto ? 'hidden' : ''}`}>
                                        {otherUserName?.charAt(0) || <User size={24} className="sm:w-7 sm:h-7" />}
                                    </div>
                                    {unreadCount > 0 && (
                                        <div className="absolute -top-1 -right-1 w-6 h-6 sm:w-7 sm:h-7 rounded-full bg-gradient-to-br from-red-500 to-pink-600 text-white text-xs sm:text-sm font-bold flex items-center justify-center shadow-lg animate-pulse border-2 border-white">
                                            {unreadCount}
                                        </div>
                                    )}
                                </div>

                                <div className="flex-1 min-w-0">
                                    <div className="flex items-center justify-between mb-1">
                                        <h3 className="font-bold text-gray-900 truncate text-base sm:text-lg group-hover:text-indigo-600 transition-colors">
                                            {otherUserName}
                                        </h3>
                                        <span className="text-xs sm:text-sm text-gray-500 ml-2 shrink-0 font-medium">
                                            {formatLastMessageTime(chat.lastMessageTime)}
                                        </span>
                                    </div>
                                    
                                    <div className="flex items-center gap-2 mb-2">
                                        {getStatusBadge(chat.status)}
                                    </div>
                                    
                                    <p className="text-sm sm:text-base text-gray-600 truncate leading-relaxed">
                                        {chat.lastMessage || (language === 'ar' ? 'لا توجد رسائل' : 'No messages')}
                                    </p>
                                </div>
                            </div>

                            {/* Action Buttons - Enhanced Design */}
                            {isDoctor && isPending && (
                                <div className="flex gap-2 sm:gap-3 mt-3 sm:mt-4 relative z-10">
                                    <button
                                        onClick={(e) => handleAccept(e, chat.id)}
                                        className="flex-1 flex items-center justify-center gap-1.5 sm:gap-2 px-4 sm:px-5 py-3 sm:py-3.5 bg-gradient-to-r from-emerald-500 via-green-500 to-teal-500 text-white rounded-xl sm:rounded-2xl text-sm sm:text-base font-bold hover:from-emerald-600 hover:via-green-600 hover:to-teal-600 transition-all shadow-lg hover:shadow-xl hover:scale-105 active:scale-95"
                                    >
                                        <Check size={16} className="sm:w-5 sm:h-5" />
                                        {language === 'ar' ? 'قبول' : 'Accept'}
                                    </button>
                                    <button
                                        onClick={(e) => handleReject(e, chat.id)}
                                        className="flex-1 flex items-center justify-center gap-1.5 sm:gap-2 px-4 sm:px-5 py-3 sm:py-3.5 bg-gradient-to-r from-rose-500 via-red-500 to-pink-500 text-white rounded-xl sm:rounded-2xl text-sm sm:text-base font-bold hover:from-rose-600 hover:via-red-600 hover:to-pink-600 transition-all shadow-lg hover:shadow-xl hover:scale-105 active:scale-95"
                                    >
                                        <X size={16} className="sm:w-5 sm:h-5" />
                                        {language === 'ar' ? 'رفض' : 'Reject'}
                                    </button>
                                </div>
                            )}

                            {/* Delete Button (for accepted chats) - Enhanced */}
                            {chat.status === 'accepted' && (
                                <button
                                    onClick={(e) => handleDelete(e, chat.id)}
                                    className="mt-3 w-full flex items-center justify-center gap-2 px-3 sm:px-4 py-2.5 sm:py-3 bg-gradient-to-r from-gray-100 to-gray-200 text-gray-700 rounded-xl sm:rounded-2xl text-xs sm:text-sm font-semibold hover:from-gray-200 hover:to-gray-300 transition-all shadow-md hover:shadow-lg relative z-10"
                                >
                                    <Trash2 size={14} className="sm:w-4 sm:h-4" />
                                    {language === 'ar' ? 'حذف المحادثة' : 'Delete Chat'}
                                </button>
                            )}
                        </div>
                    );
                })}
            </div>
        </ScrollArea>
    );
};
