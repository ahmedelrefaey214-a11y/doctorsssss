import React, { useState, useEffect, useRef } from 'react';
import { useAuth } from '@/contexts/AuthContext';
import { sendMessage, listenToMessages, markMessagesAsRead, getChatById } from '@/services/chatService';
import { getDoctorById } from '@/services/firebaseService';
import { ChatMessage, Chat } from '@/types/firebase';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { ScrollArea } from '@/components/ui/scroll-area';
import { Send, Loader2, Check, CheckCheck, ArrowLeft, User } from 'lucide-react';
import { format } from 'date-fns';
import { useLanguage } from '@/contexts/LanguageContext';

interface ChatWindowProps {
    chatId: string;
    otherUserName: string;
    chat?: Chat;
    onBack?: () => void;
}

export const ChatWindow: React.FC<ChatWindowProps> = ({ chatId, otherUserName, chat: initialChat, onBack }) => {
    const { userData } = useAuth();
    const { language } = useLanguage();
    const [chat, setChat] = useState<Chat | null>(initialChat || null);
    const [messages, setMessages] = useState<ChatMessage[]>([]);
    const [newMessage, setNewMessage] = useState('');
    const [sending, setSending] = useState(false);
    const [doctorPhoto, setDoctorPhoto] = useState<string | null>(null);
    const messagesEndRef = useRef<HTMLDivElement>(null);

    useEffect(() => {
        if (!chatId) return;
        const fetchChat = async () => {
            const chatData = await getChatById(chatId);
            setChat(chatData);
            
            // Fetch doctor photo if patient
            if (userData?.role === 'patient' && chatData) {
                try {
                    const doctor = await getDoctorById(chatData.doctorId);
                    if (doctor?.photoURL) {
                        setDoctorPhoto(doctor.photoURL);
                    }
                } catch (error) {
                    console.error('Error fetching doctor photo:', error);
                }
            }
        };
        fetchChat();
    }, [chatId, userData]);

    useEffect(() => {
        if (!chatId) return;
        const unsubscribe = listenToMessages(chatId, (msgs) => {
            setMessages(msgs);
        });
        return () => unsubscribe();
    }, [chatId]);

    useEffect(() => {
        messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
    }, [messages]);

    useEffect(() => {
        if (!chatId || !userData) return;
        const markAsRead = async () => {
            try {
                await markMessagesAsRead(chatId, userData.uid, userData.role as 'doctor' | 'patient');
            } catch (error) {
                console.error('Error marking messages as read:', error);
            }
        };
        markAsRead();
    }, [chatId, userData]);

    const handleSendMessage = async (e: React.FormEvent) => {
        e.preventDefault();
        if (!newMessage.trim() || !userData || sending) return;
        if (chat?.status !== 'accepted') {
            alert(language === 'ar' ? 'لا يمكن إرسال رسائل حتى يتم قبول الطلب' : 'Cannot send messages until request is accepted');
            return;
        }
        setSending(true);
        try {
            await sendMessage(chatId, userData.uid, userData.role as 'doctor' | 'patient', userData.name || userData.displayName, newMessage.trim());
            setNewMessage('');
        } catch (error: any) {
            console.error('Error sending message:', error);
            alert(error.message || (language === 'ar' ? 'حدث خطأ أثناء إرسال الرسالة' : 'Error sending message'));
        } finally {
            setSending(false);
        }
    };

    const formatMessageTime = (timestamp: any) => {
        if (!timestamp) return '';
        const date = timestamp.toDate ? timestamp.toDate() : new Date(timestamp);
        return format(date, 'HH:mm');
    };

    const isPending = chat?.status === 'pending';
    const isRejected = chat?.status === 'rejected';

    return (
        <div className="flex flex-col h-full bg-gradient-to-br from-indigo-50 via-purple-50 to-pink-50">
            {/* Header with Doctor Photo - Enhanced */}
            <div className="relative bg-gradient-to-r from-indigo-600 via-purple-600 to-pink-600 shadow-2xl overflow-hidden">
                {/* Decorative Pattern */}
                <div className="absolute inset-0 opacity-10" style={{
                    backgroundImage: `url("data:image/svg+xml,%3Csvg width='60' height='60' viewBox='0 0 60 60' xmlns='http://www.w3.org/2000/svg'%3E%3Cg fill='none' fill-rule='evenodd'%3E%3Cg fill='%23ffffff' fill-opacity='1'%3E%3Cpath d='M36 34v-4h-2v4h-4v2h4v4h2v-4h4v-2h-4zm0-30V0h-2v4h-4v2h4v4h2V6h4V4h-4zM6 34v-4H4v4H0v2h4v4h2v-4h4v-2H6zM6 4V0H4v4H0v2h4v4h2V6h4V4H6z'/%3E%3C/g%3E%3C/g%3E%3C/svg%3E")`
                }}></div>
                
                <div className="p-5 flex items-center gap-4 relative z-10">
                    {onBack && (
                        <button
                            onClick={onBack}
                            className="p-2.5 rounded-2xl bg-white/25 backdrop-blur-xl text-white hover:bg-white/35 transition-all shadow-lg hover:scale-105 active:scale-95 border border-white/30"
                        >
                            <ArrowLeft size={22} />
                        </button>
                    )}
                    
                    {/* Avatar - Enhanced */}
                    <div className="relative">
                        <div className="absolute inset-0 bg-white/30 rounded-2xl blur-lg"></div>
                        {doctorPhoto ? (
                            <img 
                                src={doctorPhoto} 
                                alt={otherUserName}
                                className="relative w-14 h-14 rounded-2xl object-cover border-3 border-white shadow-2xl"
                                onError={(e) => {
                                    e.currentTarget.style.display = 'none';
                                    e.currentTarget.nextElementSibling!.classList.remove('hidden');
                                }}
                            />
                        ) : null}
                        <div className={`relative w-14 h-14 rounded-2xl bg-white/25 backdrop-blur-xl flex items-center justify-center text-white font-bold text-xl border-2 border-white/30 shadow-2xl ${doctorPhoto ? 'hidden' : ''}`}>
                            {otherUserName?.charAt(0) || <User size={28} />}
                        </div>
                    </div>

                    <div className="flex-1">
                        <h2 className="text-xl font-extrabold text-white drop-shadow-lg">{otherUserName}</h2>
                        {isPending && (
                            <div className="flex items-center gap-1.5 mt-1">
                                <div className="w-2 h-2 rounded-full bg-yellow-300 animate-pulse"></div>
                                <p className="text-sm text-white/95 font-medium">
                                    {language === 'ar' ? 'في انتظار قبول الطبيب' : 'Waiting for doctor approval'}
                                </p>
                            </div>
                        )}
                        {isRejected && (
                            <div className="flex items-center gap-1.5 mt-1">
                                <div className="w-2 h-2 rounded-full bg-red-300"></div>
                                <p className="text-sm text-white/95 font-medium">
                                    {language === 'ar' ? 'تم رفض الطلب' : 'Request rejected'}
                                </p>
                            </div>
                        )}
                        {!isPending && !isRejected && (
                            <div className="flex items-center gap-1.5 mt-1">
                                <div className="w-2 h-2 rounded-full bg-green-300 animate-pulse"></div>
                                <p className="text-sm text-white/95 font-medium">
                                    {language === 'ar' ? 'متصل' : 'Connected'}
                                </p>
                            </div>
                        )}
                    </div>
                </div>
            </div>

            {/* Messages Area with Beautiful Background - Enhanced */}
            <ScrollArea className="flex-1 p-4 sm:p-6 relative overflow-hidden">
                {/* Animated Background Pattern - Enhanced */}
                <div className="absolute inset-0 opacity-40">
                    <div className="absolute inset-0 bg-gradient-to-br from-indigo-50 via-purple-50 to-pink-50"></div>
                    <div className="absolute top-10 left-10 w-64 h-64 bg-indigo-300/30 rounded-full blur-3xl animate-pulse"></div>
                    <div className="absolute bottom-10 right-10 w-72 h-72 bg-purple-300/30 rounded-full blur-3xl animate-pulse" style={{ animationDelay: '1s' }}></div>
                    <div className="absolute top-1/2 left-1/2 w-56 h-56 bg-pink-300/30 rounded-full blur-3xl animate-pulse" style={{ animationDelay: '2s' }}></div>
                    <div className="absolute inset-0" style={{
                        backgroundImage: `url("data:image/svg+xml,%3Csvg width='60' height='60' viewBox='0 0 60 60' xmlns='http://www.w3.org/2000/svg'%3E%3Cg fill='none' fill-rule='evenodd'%3E%3Cg fill='%239C92AC' fill-opacity='0.06'%3E%3Cpath d='M36 34v-4h-2v4h-4v2h4v4h2v-4h4v-2h-4zm0-30V0h-2v4h-4v2h4v4h2V6h4V4h-4zM6 34v-4H4v4H0v2h4v4h2v-4h4v-2H6zM6 4V0H4v4H0v2h4v4h2V6h4V4H6z'/%3E%3C/g%3E%3C/g%3E%3C/svg%3E")`
                    }}></div>
                </div>

                <div className="space-y-4 sm:space-y-5 max-w-4xl mx-auto relative z-10">
                    {messages.length === 0 && (
                        <div className="text-center py-20">
                            {/* Beautiful Empty State - Enhanced */}
                            <div className="relative inline-block mb-8">
                                <div className="absolute inset-0 bg-gradient-to-br from-indigo-400 via-purple-500 to-pink-500 rounded-full blur-3xl opacity-40 animate-pulse"></div>
                                <div className="relative w-36 h-36 rounded-full bg-gradient-to-br from-indigo-500 via-purple-500 to-pink-500 flex items-center justify-center shadow-2xl">
                                    <Send className="w-18 h-18 text-white drop-shadow-lg" />
                                </div>
                            </div>
                            <h3 className="text-3xl font-extrabold text-transparent bg-clip-text bg-gradient-to-r from-indigo-600 via-purple-600 to-pink-600 mb-3">
                                {language === 'ar' ? 'ابدأ المحادثة الآن' : 'Start the conversation now'}
                            </h3>
                            <p className="text-gray-600 text-base max-w-md mx-auto leading-relaxed">
                                {language === 'ar' 
                                    ? 'أرسل رسالتك الأولى وابدأ التواصل مع الطبيب' 
                                    : 'Send your first message and start communicating with the doctor'}
                            </p>
                        </div>
                    )}
                    
                    {messages.map((message) => {
                        const isOwn = message.senderId === userData?.uid;
                        return (
                            <div key={message.id} className={`flex ${isOwn ? 'justify-end' : 'justify-start'} animate-in fade-in slide-in-from-bottom-3 duration-500`}>
                                <div className={`max-w-[80%] rounded-3xl px-5 py-4 shadow-xl backdrop-blur-xl border-2 transition-all hover:scale-[1.02] ${
                                    isOwn 
                                        ? 'bg-gradient-to-br from-indigo-500 via-purple-600 to-pink-600 text-white rounded-br-md border-indigo-400/30' 
                                        : 'bg-white/95 text-gray-900 border-gray-200/50 rounded-bl-md'
                                }`}>
                                    {!isOwn && (
                                        <p className="text-xs font-bold mb-2.5 flex items-center gap-2">
                                            <span className="w-2.5 h-2.5 rounded-full bg-gradient-to-r from-indigo-500 to-purple-500"></span>
                                            <span className="text-transparent bg-clip-text bg-gradient-to-r from-indigo-600 to-purple-600">
                                                {message.senderName}
                                            </span>
                                        </p>
                                    )}
                                    <p className="text-base break-words leading-relaxed whitespace-pre-wrap font-medium">
                                        {message.text}
                                    </p>
                                    <div className={`flex items-center gap-2 mt-3 ${isOwn ? 'justify-end' : 'justify-start'}`}>
                                        <p className={`text-xs font-medium ${isOwn ? 'text-indigo-100' : 'text-gray-500'}`}>
                                            {formatMessageTime(message.createdAt)}
                                        </p>
                                        {isOwn && (
                                            <span className={`${message.read ? 'text-green-300' : 'text-indigo-200'}`}>
                                                {message.read ? <CheckCheck size={16} /> : <Check size={16} />}
                                            </span>
                                        )}
                                    </div>
                                </div>
                            </div>
                        );
                    })}
                    <div ref={messagesEndRef} />
                </div>
            </ScrollArea>

            {/* Input Area - Enhanced */}
            {chat?.status === 'accepted' ? (
                <form onSubmit={handleSendMessage} className="border-t-2 border-indigo-100/50 p-5 bg-white/98 backdrop-blur-2xl shadow-2xl">
                    <div className="flex gap-3 sm:gap-4 max-w-4xl mx-auto">
                        <Input 
                            value={newMessage} 
                            onChange={(e) => setNewMessage(e.target.value)} 
                            placeholder={language === 'ar' ? 'اكتب رسالتك...' : 'Type your message...'} 
                            disabled={sending} 
                            className="flex-1 rounded-3xl border-2 border-indigo-200 focus:border-indigo-500 focus:ring-indigo-500 focus:ring-2 px-6 py-7 text-base bg-white shadow-lg hover:shadow-xl transition-all font-medium"
                            dir={language === 'ar' ? 'rtl' : 'ltr'}
                        />
                        <Button 
                            type="submit" 
                            disabled={sending || !newMessage.trim()} 
                            className="rounded-3xl w-16 h-16 p-0 bg-gradient-to-br from-indigo-500 via-purple-600 to-pink-600 hover:from-indigo-600 hover:via-purple-700 hover:to-pink-700 shadow-xl hover:shadow-2xl transition-all hover:scale-105 active:scale-95 disabled:opacity-50 disabled:cursor-not-allowed"
                        >
                            {sending ? (
                                <Loader2 className="h-7 w-7 animate-spin" />
                            ) : (
                                <Send className="h-7 w-7" />
                            )}
                        </Button>
                    </div>
                </form>
            ) : (
                <div className="border-t-2 border-amber-100 p-10 bg-gradient-to-br from-amber-50 via-orange-50 to-yellow-50 text-center relative overflow-hidden">
                    {/* Animated Background - Enhanced */}
                    <div className="absolute inset-0 opacity-30">
                        <div className="absolute top-0 left-1/4 w-40 h-40 bg-amber-300 rounded-full blur-3xl animate-pulse"></div>
                        <div className="absolute bottom-0 right-1/4 w-48 h-48 bg-orange-300 rounded-full blur-3xl animate-pulse" style={{ animationDelay: '1s' }}></div>
                        <div className="absolute top-1/2 left-1/2 w-36 h-36 bg-yellow-300 rounded-full blur-3xl animate-pulse" style={{ animationDelay: '2s' }}></div>
                    </div>
                    
                    {/* Content - Enhanced */}
                    <div className="relative z-10">
                        <div className="inline-flex items-center justify-center w-20 h-20 rounded-full bg-gradient-to-br from-amber-400 via-orange-500 to-yellow-500 mb-5 shadow-2xl">
                            <svg className="w-10 h-10 text-white animate-bounce" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
                            </svg>
                        </div>
                        <h3 className="text-xl font-extrabold text-amber-900 mb-3">
                            {isPending && (language === 'ar' ? '⏳ في انتظار قبول الطبيب' : '⏳ Waiting for doctor approval')}
                            {isRejected && (language === 'ar' ? '❌ تم رفض الطلب' : '❌ Request rejected')}
                        </h3>
                        <p className="text-base text-amber-800 max-w-md mx-auto leading-relaxed font-medium">
                            {isPending && (language === 'ar' 
                                ? 'سيتم إشعارك فور قبول الطبيب لطلب المحادثة' 
                                : 'You will be notified once the doctor accepts the chat request'
                            )}
                            {isRejected && (language === 'ar' 
                                ? 'يمكنك إرسال طلب محادثة جديد' 
                                : 'You can send a new chat request'
                            )}
                        </p>
                    </div>
                </div>
            )}
        </div>
    );
};
