import React, { useState } from 'react';
import { useAuth } from '@/contexts/AuthContext';
import { Navigate } from 'react-router-dom';
import { ChatList } from '@/components/ChatList';
import { ChatWindow } from '@/components/ChatWindow';
import { Chat as ChatType } from '@/types/firebase';
import BackButton from '@/components/BackButton';
import { MessageCircle, MessageSquare, ArrowRight } from 'lucide-react';
import { useLanguage } from '@/contexts/LanguageContext';

export default function Chat() {
    const { userData, loading } = useAuth();
    const { language } = useLanguage();
    const [selectedChat, setSelectedChat] = useState<ChatType | null>(null);

    if (loading) {
        return (
            <div className="flex items-center justify-center min-h-screen bg-gradient-to-br from-indigo-50 via-purple-50 to-pink-50 relative overflow-hidden">
                {/* Animated Background */}
                <div className="absolute inset-0 opacity-30">
                    <div className="absolute top-20 left-20 w-64 h-64 bg-indigo-300 rounded-full blur-3xl animate-pulse"></div>
                    <div className="absolute bottom-20 right-20 w-72 h-72 bg-purple-300 rounded-full blur-3xl animate-pulse" style={{ animationDelay: '1s' }}></div>
                    <div className="absolute top-1/2 left-1/2 w-56 h-56 bg-pink-300 rounded-full blur-3xl animate-pulse" style={{ animationDelay: '2s' }}></div>
                </div>
                
                <div className="text-center relative z-10">
                    <div className="relative inline-block mb-6">
                        <div className="absolute inset-0 bg-gradient-to-br from-indigo-400 via-purple-500 to-pink-500 rounded-full blur-2xl opacity-50 animate-pulse"></div>
                        <div className="relative animate-spin rounded-full h-16 w-16 border-4 border-indigo-200 border-t-indigo-600 shadow-2xl"></div>
                    </div>
                    <p className="text-gray-700 text-lg font-bold">
                        {language === 'ar' ? 'جاري التحميل...' : 'Loading...'}
                    </p>
                </div>
            </div>
        );
    }

    // Redirect if not logged in
    if (!userData) {
        return <Navigate to="/role-selection" replace />;
    }

    // Redirect if admin
    if (userData.role === 'admin') {
        return <Navigate to="/admin" replace />;
    }

    const otherUserName = userData.role === 'doctor' 
        ? selectedChat?.patientName 
        : selectedChat?.doctorName;

    return (
        <div className="min-h-screen flex flex-col bg-gradient-to-br from-indigo-50 via-purple-50 to-pink-50 relative overflow-hidden">
            {/* Animated Background Elements */}
            <div className="absolute inset-0 overflow-hidden pointer-events-none">
                <div className="absolute top-20 left-10 w-72 h-72 bg-blue-400/20 rounded-full blur-3xl animate-pulse"></div>
                <div className="absolute bottom-20 right-10 w-96 h-96 bg-purple-400/20 rounded-full blur-3xl animate-pulse" style={{ animationDelay: '1s' }}></div>
                <div className="absolute top-1/2 left-1/2 w-64 h-64 bg-pink-400/20 rounded-full blur-3xl animate-pulse" style={{ animationDelay: '2s' }}></div>
            </div>

            {/* Modern Header with Enhanced Gradient - Mobile Optimized */}
            <div className="relative bg-gradient-to-r from-indigo-600 via-purple-600 to-pink-600 shadow-2xl">
                {/* Decorative Pattern Overlay */}
                <div className="absolute inset-0 opacity-10" style={{
                    backgroundImage: `url("data:image/svg+xml,%3Csvg width='60' height='60' viewBox='0 0 60 60' xmlns='http://www.w3.org/2000/svg'%3E%3Cg fill='none' fill-rule='evenodd'%3E%3Cg fill='%23ffffff' fill-opacity='1'%3E%3Cpath d='M36 34v-4h-2v4h-4v2h4v4h2v-4h4v-2h-4zm0-30V0h-2v4h-4v2h4v4h2V6h4V4h-4zM6 34v-4H4v4H0v2h4v4h2v-4h4v-2H6zM6 4V0H4v4H0v2h4v4h2V6h4V4H6z'/%3E%3C/g%3E%3C/g%3E%3C/svg%3E")`
                }}></div>
                
                <div className="container mx-auto px-3 sm:px-4 py-5 sm:py-7 relative z-10">
                    <div className="flex items-center justify-between">
                        <div className="flex items-center gap-3 sm:gap-4">
                            <div className="relative">
                                <div className="absolute inset-0 bg-white/30 rounded-2xl blur-md"></div>
                                <div className="relative w-12 h-12 sm:w-14 sm:h-14 rounded-2xl bg-white/25 backdrop-blur-xl flex items-center justify-center border border-white/30 shadow-xl">
                                    <MessageSquare className="w-6 h-6 sm:w-7 sm:h-7 text-white drop-shadow-lg" />
                                </div>
                            </div>
                            <div>
                                <h1 className="text-xl sm:text-3xl font-extrabold text-white drop-shadow-lg tracking-tight">
                                    {language === 'ar' ? 'المحادثات' : 'Messages'}
                                </h1>
                                <p className="text-xs sm:text-sm text-white/90 font-medium mt-0.5">
                                    {language === 'ar' ? 'تواصل مع الأطباء' : 'Connect with doctors'}
                                </p>
                            </div>
                        </div>
                        <BackButton variant="floating" />
                    </div>
                </div>
            </div>

            {/* Chat Container - Mobile Optimized with Enhanced Design */}
            <div className="flex-1 flex overflow-hidden container mx-auto px-0 sm:px-4 py-0 sm:py-6 relative z-10">
                {/* Chat List - Full width on mobile, sidebar on desktop */}
                <div className={`${selectedChat ? 'hidden md:flex' : 'flex'} w-full md:w-96 bg-white/95 backdrop-blur-xl md:rounded-3xl shadow-2xl md:border-2 border-white/50 flex-col overflow-hidden`}>
                    <ChatList
                        onSelectChat={setSelectedChat}
                        selectedChatId={selectedChat?.id}
                    />
                </div>

                {/* Chat Window - Desktop with Enhanced Shadow */}
                <div className="flex-1 hidden md:flex md:rounded-3xl overflow-hidden shadow-2xl md:ml-6 bg-white/95 backdrop-blur-xl border-2 border-white/50">
                    {selectedChat ? (
                        <ChatWindow
                            chatId={selectedChat.id}
                            otherUserName={otherUserName || ''}
                            chat={selectedChat}
                        />
                    ) : (
                        <div className="flex flex-col items-center justify-center w-full text-center p-6 sm:p-8 bg-gradient-to-br from-indigo-50 via-purple-50 to-pink-50 relative overflow-hidden">
                            {/* Animated Background */}
                            <div className="absolute inset-0 opacity-30">
                                <div className="absolute top-1/4 left-1/4 w-64 h-64 bg-indigo-300 rounded-full blur-3xl animate-pulse"></div>
                                <div className="absolute bottom-1/4 right-1/4 w-72 h-72 bg-purple-300 rounded-full blur-3xl animate-pulse" style={{ animationDelay: '1s' }}></div>
                            </div>
                            
                            {/* Content */}
                            <div className="relative z-10">
                                <div className="relative inline-block mb-8">
                                    <div className="absolute inset-0 bg-gradient-to-br from-indigo-400 to-pink-500 rounded-full blur-2xl opacity-40 animate-pulse"></div>
                                    <div className="relative w-28 h-28 sm:w-36 sm:h-36 rounded-full bg-gradient-to-br from-indigo-500 via-purple-500 to-pink-500 flex items-center justify-center shadow-2xl">
                                        <MessageCircle className="h-14 w-14 sm:h-18 sm:w-18 text-white drop-shadow-lg" />
                                    </div>
                                </div>
                                <h2 className="text-2xl sm:text-3xl font-extrabold text-transparent bg-clip-text bg-gradient-to-r from-indigo-600 to-pink-600 mb-3">
                                    {language === 'ar' ? 'لا توجد محادثات' : 'No conversations'}
                                </h2>
                                <p className="text-sm sm:text-base text-gray-600 max-w-sm mb-6 leading-relaxed">
                                    {language === 'ar' 
                                        ? 'ابدأ محادثة مع طبيب من صفحة البحث' 
                                        : 'Start a chat with a doctor from the search page'}
                                </p>
                                <div className="inline-flex items-center gap-2 px-6 py-3 bg-gradient-to-r from-indigo-500 to-purple-500 text-white rounded-full text-sm font-bold shadow-lg hover:shadow-xl transition-all cursor-pointer">
                                    <MessageCircle size={18} />
                                    {language === 'ar' ? 'ابدأ محادثة جديدة' : 'Start New Chat'}
                                </div>
                            </div>
                        </div>
                    )}
                </div>

                {/* Mobile Chat Window - Full Screen */}
                {selectedChat && (
                    <div className="fixed inset-0 bg-white z-50 md:hidden flex flex-col">
                        <ChatWindow
                            chatId={selectedChat.id}
                            otherUserName={otherUserName || ''}
                            chat={selectedChat}
                            onBack={() => setSelectedChat(null)}
                        />
                    </div>
                )}
            </div>
        </div>
    );
}
