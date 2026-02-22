import { AdminChatView } from '@/services/adminChatService';
import { format } from 'date-fns';
import { AlertTriangle, Clock } from 'lucide-react';

interface Props {
  conversations: AdminChatView[];
  selectedChat: AdminChatView | null;
  onSelectChat: (chat: AdminChatView) => void;
  language: string;
}

export const ChatConversationList = ({ conversations, selectedChat, onSelectChat, language }: Props) => {
  return (
    <div className="space-y-2">
      {conversations.map((chat) => (
        <button
          key={chat.id}
          onClick={() => onSelectChat(chat)}
          className={`w-full text-left p-4 rounded-xl border-2 transition-all ${
            selectedChat?.id === chat.id
              ? 'bg-blue-50 border-blue-500'
              : 'bg-white border-slate-200 hover:border-blue-300'
          }`}
        >
          {chat.isReported && (
            <div className="flex items-center gap-1 text-red-600 text-xs font-bold mb-2">
              <AlertTriangle size={14} />
              {language === 'ar' ? 'مبلغ عنها' : 'Reported'}
            </div>
          )}

          <div className="flex items-center gap-3 mb-2">
            <div className="flex -space-x-2">
              <div className="w-10 h-10 rounded-full bg-blue-500 text-white flex items-center justify-center font-bold border-2 border-white">
                {chat.patientName[0]}
              </div>
              <div className="w-10 h-10 rounded-full bg-purple-500 text-white flex items-center justify-center font-bold border-2 border-white">
                {chat.doctorName[0]}
              </div>
            </div>
            <div className="flex-1 min-w-0">
              <div className="font-bold text-sm truncate">{chat.patientName}</div>
              <div className="text-xs text-slate-600 truncate">{chat.doctorName}</div>
            </div>
          </div>

          <div className="text-xs text-slate-600 truncate mb-2">
            {chat.lastMessage}
          </div>

          <div className="flex items-center justify-between text-xs">
            <span className={`px-2 py-1 rounded-full font-bold ${
              chat.status === 'accepted' ? 'bg-green-100 text-green-700' :
              chat.status === 'pending' ? 'bg-amber-100 text-amber-700' :
              'bg-red-100 text-red-700'
            }`}>
              {chat.status}
            </span>
            <span className="text-slate-500 flex items-center gap-1">
              <Clock size={12} />
              {chat.lastMessageTime && format(chat.lastMessageTime.toDate(), 'dd/MM HH:mm')}
            </span>
          </div>
        </button>
      ))}
    </div>
  );
};
