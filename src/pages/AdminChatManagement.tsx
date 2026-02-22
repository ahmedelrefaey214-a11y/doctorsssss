import { useState, useEffect } from 'react';
import { useLanguage } from '@/contexts/LanguageContext';
import { useAuth } from '@/contexts/AuthContext';
import { motion, AnimatePresence } from 'framer-motion';
import {
  MessageCircle, Search, Filter, AlertTriangle, Trash2, Ban, CheckCircle,
  X, Calendar, User, Clock, Eye, Shield, Activity, ChevronDown, ChevronUp
} from 'lucide-react';
import {
  getAllConversationsForAdmin,
  deleteConversationByAdmin,
  deleteMessageByAdmin,
  suspendUserAccount,
  unsuspendUserAccount,
  clearConversationReport,
  searchConversations,
  AdminChatView,
  ActivityLog,
  getAdminActivityLogs,
} from '@/services/adminChatService';
import { listenToMessages } from '@/services/chatService';
import { ChatMessage } from '@/types/firebase';
import { format } from 'date-fns';
import { ChatConversationList } from '@/components/ChatConversationList';
import { ChatMessageView } from '@/components/ChatMessageView';
import { SuspendUserModal } from '@/components/SuspendUserModal';

const AdminChatManagement = () => {
  const { t, language } = useLanguage();
  const { currentUser } = useAuth();
  const [conversations, setConversations] = useState<AdminChatView[]>([]);
  const [filteredConversations, setFilteredConversations] = useState<AdminChatView[]>([]);
  const [selectedChat, setSelectedChat] = useState<AdminChatView | null>(null);
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [filterStatus, setFilterStatus] = useState<'all' | 'active' | 'reported' | 'pending'>('all');
  const [showSuspendModal, setShowSuspendModal] = useState(false);
  const [suspendTarget, setSuspendTarget] = useState<{ userId: string; role: 'doctor' | 'patient'; name: string } | null>(null);
  const [activityLogs, setActivityLogs] = useState<ActivityLog[]>([]);
  const [showActivityLog, setShowActivityLog] = useState(false);

  useEffect(() => {
    const unsubscribe = getAllConversationsForAdmin((chats) => {
      setConversations(chats);
      setLoading(false);
    });

    return () => unsubscribe();
  }, []);

  useEffect(() => {
    const unsubscribe = getAdminActivityLogs((logs) => {
      setActivityLogs(logs);
    });

    return () => unsubscribe();
  }, []);

  useEffect(() => {
    applyFilters();
  }, [conversations, searchTerm, filterStatus]);

  useEffect(() => {
    if (selectedChat) {
      const unsubscribe = listenToMessages(selectedChat.id!, (msgs) => {
        setMessages(msgs);
      });
      return () => unsubscribe();
    }
  }, [selectedChat]);

  const applyFilters = () => {
    let filtered = [...conversations];

    // Search filter
    if (searchTerm) {
      const term = searchTerm.toLowerCase();
      filtered = filtered.filter(chat =>
        chat.patientName.toLowerCase().includes(term) ||
        chat.doctorName.toLowerCase().includes(term) ||
        chat.patientEmail?.toLowerCase().includes(term) ||
        chat.doctorEmail?.toLowerCase().includes(term)
      );
    }

    // Status filter
    if (filterStatus !== 'all') {
      if (filterStatus === 'active') {
        filtered = filtered.filter(chat => chat.status === 'accepted');
      } else if (filterStatus === 'reported') {
        filtered = filtered.filter(chat => chat.isReported);
      } else if (filterStatus === 'pending') {
        filtered = filtered.filter(chat => chat.status === 'pending');
      }
    }

    setFilteredConversations(filtered);
  };

  const handleDeleteConversation = async (chatId: string) => {
    if (!confirm(language === 'ar' ? 'هل أنت متأكد من حذف هذه المحادثة؟' : 'Are you sure you want to delete this conversation?')) {
      return;
    }

    try {
      await deleteConversationByAdmin(chatId, currentUser!.uid, currentUser!.displayName || 'Admin');
      alert(language === 'ar' ? 'تم حذف المحادثة بنجاح' : 'Conversation deleted successfully');
      setSelectedChat(null);
    } catch (error) {
      alert(language === 'ar' ? 'حدث خطأ أثناء الحذف' : 'Error deleting conversation');
    }
  };

  const handleDeleteMessage = async (messageId: string) => {
    if (!confirm(language === 'ar' ? 'هل أنت متأكد من حذف هذه الرسالة؟' : 'Are you sure you want to delete this message?')) {
      return;
    }

    try {
      await deleteMessageByAdmin(selectedChat!.id!, messageId, currentUser!.uid, currentUser!.displayName || 'Admin');
      alert(language === 'ar' ? 'تم حذف الرسالة بنجاح' : 'Message deleted successfully');
    } catch (error) {
      alert(language === 'ar' ? 'حدث خطأ أثناء الحذف' : 'Error deleting message');
    }
  };

  const handleSuspendUser = (userId: string, role: 'doctor' | 'patient', name: string) => {
    setSuspendTarget({ userId, role, name });
    setShowSuspendModal(true);
  };

  const handleClearReport = async (chatId: string) => {
    try {
      await clearConversationReport(chatId, currentUser!.uid, currentUser!.displayName || 'Admin');
      alert(language === 'ar' ? 'تم إزالة البلاغ' : 'Report cleared');
    } catch (error) {
      alert(language === 'ar' ? 'حدث خطأ' : 'Error clearing report');
    }
  };

  const stats = {
    total: conversations.length,
    active: conversations.filter(c => c.status === 'accepted').length,
    pending: conversations.filter(c => c.status === 'pending').length,
    reported: conversations.filter(c => c.isReported).length,
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary mx-auto mb-4"></div>
          <p className="text-muted-foreground">{language === 'ar' ? 'جاري التحميل...' : 'Loading...'}</p>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-4 md:space-y-6">
      {/* Modern Header with Gradient */}
      <div className="relative overflow-hidden bg-gradient-to-br from-cyan-500 via-blue-500 to-indigo-600 rounded-2xl md:rounded-3xl p-4 md:p-8 shadow-xl">
        <div className="absolute inset-0 opacity-10">
          <div className="absolute top-0 right-0 w-32 h-32 md:w-64 md:h-64 bg-white rounded-full blur-3xl"></div>
          <div className="absolute bottom-0 left-0 w-48 h-48 md:w-96 md:h-96 bg-white rounded-full blur-3xl"></div>
        </div>

        <div className="relative z-10">
          <div className="flex items-center justify-between mb-4">
            <div className="flex items-center gap-3">
              <div className="w-12 h-12 md:w-14 md:h-14 rounded-2xl bg-white/20 backdrop-blur-xl flex items-center justify-center">
                <MessageCircle className="text-white w-6 h-6 md:w-8 md:h-8" />
              </div>
              <div>
                <h2 className="text-xl md:text-3xl font-black text-white">
                  {language === 'ar' ? 'إدارة المحادثات' : 'Chat Management'}
                </h2>
                <p className="text-white/80 text-sm md:text-base font-medium">
                  {language === 'ar' ? 'مراقبة وإدارة جميع المحادثات' : 'Monitor and manage all conversations'}
                </p>
              </div>
            </div>
            <button
              onClick={() => setShowActivityLog(!showActivityLog)}
              className="flex items-center gap-2 px-4 py-2 bg-white/20 hover:bg-white/30 rounded-xl text-white font-bold transition-all"
            >
              <Activity size={18} />
              <span className="hidden md:inline">{language === 'ar' ? 'سجل النشاط' : 'Activity Log'}</span>
            </button>
          </div>

          {/* Stats */}
          <div className="grid grid-cols-4 gap-2 md:gap-4">
            <div className="bg-white/10 backdrop-blur-xl rounded-lg p-3 border border-white/20">
              <div className="text-2xl md:text-3xl font-black text-white">{stats.total}</div>
              <div className="text-xs md:text-sm text-white/80 font-medium">{language === 'ar' ? 'الإجمالي' : 'Total'}</div>
            </div>
            <div className="bg-green-500/20 backdrop-blur-xl rounded-lg p-3 border border-green-300/30">
              <div className="text-2xl md:text-3xl font-black text-green-100">{stats.active}</div>
              <div className="text-xs md:text-sm text-green-100/80 font-medium">{language === 'ar' ? 'نشطة' : 'Active'}</div>
            </div>
            <div className="bg-amber-500/20 backdrop-blur-xl rounded-lg p-3 border border-amber-300/30">
              <div className="text-2xl md:text-3xl font-black text-amber-100">{stats.pending}</div>
              <div className="text-xs md:text-sm text-amber-100/80 font-medium">{language === 'ar' ? 'معلقة' : 'Pending'}</div>
            </div>
            <div className="bg-red-500/20 backdrop-blur-xl rounded-lg p-3 border border-red-300/30">
              <div className="text-2xl md:text-3xl font-black text-red-100">{stats.reported}</div>
              <div className="text-xs md:text-sm text-red-100/80 font-medium">{language === 'ar' ? 'مبلغ عنها' : 'Reported'}</div>
            </div>
          </div>
        </div>
      </div>

      {/* Search and Filters */}
      <div className="bg-white rounded-xl p-4 border-2 border-slate-200 shadow-sm">
        <div className="flex flex-col md:flex-row gap-3">
          <div className="flex-1 relative">
            <Search size={18} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
            <input
              type="text"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              placeholder={language === 'ar' ? 'بحث بالاسم أو البريد...' : 'Search by name or email...'}
              className="w-full pl-10 pr-4 py-2.5 rounded-lg border-2 border-slate-200 focus:border-blue-500 focus:ring-2 focus:ring-blue-500/20 transition-all outline-none text-sm"
            />
          </div>
          <div className="flex gap-2">
            {(['all', 'active', 'pending', 'reported'] as const).map((status) => (
              <button
                key={status}
                onClick={() => setFilterStatus(status)}
                className={`px-4 py-2.5 rounded-lg font-bold text-sm transition-all ${
                  filterStatus === status
                    ? 'bg-gradient-to-r from-blue-600 to-indigo-600 text-white shadow-lg'
                    : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
                }`}
              >
                {language === 'ar' 
                  ? { all: 'الكل', active: 'نشطة', pending: 'معلقة', reported: 'مبلغ عنها' }[status]
                  : { all: 'All', active: 'Active', pending: 'Pending', reported: 'Reported' }[status]
                }
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Main Content */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
        {/* Conversations List */}
        <div className="lg:col-span-1 bg-white rounded-xl border-2 border-slate-200 p-4 max-h-[600px] overflow-y-auto">
          <h3 className="font-bold text-lg mb-4">
            {language === 'ar' ? 'المحادثات' : 'Conversations'} ({filteredConversations.length})
          </h3>
          {filteredConversations.length === 0 ? (
            <div className="text-center py-8 text-slate-500">
              {language === 'ar' ? 'لا توجد محادثات' : 'No conversations'}
            </div>
          ) : (
            <ChatConversationList
              conversations={filteredConversations}
              selectedChat={selectedChat}
              onSelectChat={setSelectedChat}
              language={language}
            />
          )}
        </div>

        {/* Chat View */}
        <div className="lg:col-span-2 bg-white rounded-xl border-2 border-slate-200 overflow-hidden">
          {selectedChat ? (
            <>
              {/* Chat Header */}
              <div className="bg-gradient-to-r from-blue-500 to-purple-600 p-4 text-white">
                <div className="flex items-center justify-between mb-3">
                  <div className="flex items-center gap-3">
                    <div className="flex -space-x-2">
                      <div className="w-10 h-10 rounded-full bg-white/20 text-white flex items-center justify-center font-bold border-2 border-white">
                        {selectedChat.patientName[0]}
                      </div>
                      <div className="w-10 h-10 rounded-full bg-white/20 text-white flex items-center justify-center font-bold border-2 border-white">
                        {selectedChat.doctorName[0]}
                      </div>
                    </div>
                    <div>
                      <div className="font-bold">{selectedChat.patientName} ↔ {selectedChat.doctorName}</div>
                      <div className="text-xs text-white/80">{selectedChat.patientEmail} • {selectedChat.doctorEmail}</div>
                    </div>
                  </div>
                  {selectedChat.isReported && (
                    <button
                      onClick={() => handleClearReport(selectedChat.id!)}
                      className="px-3 py-1.5 bg-white/20 hover:bg-white/30 rounded-lg text-xs font-bold"
                    >
                      {language === 'ar' ? 'إزالة البلاغ' : 'Clear Report'}
                    </button>
                  )}
                </div>

                {/* Action Buttons */}
                <div className="flex gap-2">
                  <button
                    onClick={() => handleSuspendUser(selectedChat.patientId, 'patient', selectedChat.patientName)}
                    className="flex-1 px-3 py-2 bg-white/20 hover:bg-white/30 rounded-lg text-xs font-bold flex items-center justify-center gap-1"
                  >
                    <Ban size={14} />
                    {language === 'ar' ? 'إيقاف المريض' : 'Suspend Patient'}
                  </button>
                  <button
                    onClick={() => handleSuspendUser(selectedChat.doctorId, 'doctor', selectedChat.doctorName)}
                    className="flex-1 px-3 py-2 bg-white/20 hover:bg-white/30 rounded-lg text-xs font-bold flex items-center justify-center gap-1"
                  >
                    <Ban size={14} />
                    {language === 'ar' ? 'إيقاف الطبيب' : 'Suspend Doctor'}
                  </button>
                  <button
                    onClick={() => handleDeleteConversation(selectedChat.id!)}
                    className="px-3 py-2 bg-red-500/20 hover:bg-red-500/30 rounded-lg text-xs font-bold flex items-center gap-1"
                  >
                    <Trash2 size={14} />
                    {language === 'ar' ? 'حذف' : 'Delete'}
                  </button>
                </div>
              </div>

              {/* Messages */}
              <div className="max-h-[400px] overflow-y-auto">
                {messages.length === 0 ? (
                  <div className="text-center py-8 text-slate-500">
                    {language === 'ar' ? 'لا توجد رسائل' : 'No messages'}
                  </div>
                ) : (
                  <ChatMessageView
                    messages={messages}
                    onDeleteMessage={handleDeleteMessage}
                    language={language}
                  />
                )}
              </div>
            </>
          ) : (
            <div className="flex items-center justify-center h-full py-20 text-slate-500">
              <div className="text-center">
                <MessageCircle size={48} className="mx-auto mb-4 text-slate-300" />
                <p>{language === 'ar' ? 'اختر محادثة لعرضها' : 'Select a conversation to view'}</p>
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Activity Log Panel */}
      {showActivityLog && (
        <div className="bg-white rounded-xl border-2 border-slate-200 p-6">
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-xl font-bold flex items-center gap-2">
              <Activity size={20} />
              {language === 'ar' ? 'سجل النشاط' : 'Activity Log'}
            </h3>
            <button
              onClick={() => setShowActivityLog(false)}
              className="p-2 hover:bg-slate-100 rounded-lg"
            >
              <X size={20} />
            </button>
          </div>
          <div className="space-y-2 max-h-96 overflow-y-auto">
            {activityLogs.map((log) => (
              <div key={log.id} className="p-3 bg-slate-50 rounded-lg border border-slate-200">
                <div className="flex items-center justify-between mb-1">
                  <span className="font-bold text-sm">{log.adminName}</span>
                  <span className="text-xs text-slate-500">
                    {log.timestamp && format(log.timestamp.toDate(), 'dd/MM/yyyy HH:mm')}
                  </span>
                </div>
                <div className="text-sm text-slate-700">{log.details}</div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Suspend User Modal */}
      {suspendTarget && (
        <SuspendUserModal
          isOpen={showSuspendModal}
          onClose={() => {
            setShowSuspendModal(false);
            setSuspendTarget(null);
          }}
          userId={suspendTarget.userId}
          userRole={suspendTarget.role}
          userName={suspendTarget.name}
          adminId={currentUser!.uid}
          adminName={currentUser!.displayName || 'Admin'}
          language={language}
        />
      )}
    </div>
  );
};

export default AdminChatManagement;
