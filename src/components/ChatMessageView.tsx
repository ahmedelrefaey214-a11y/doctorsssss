import { ChatMessage } from '@/types/firebase';
import { format } from 'date-fns';
import { Trash2 } from 'lucide-react';

interface Props {
  messages: ChatMessage[];
  onDeleteMessage: (messageId: string) => void;
  language: string;
}

export const ChatMessageView = ({ messages, onDeleteMessage, language }: Props) => {
  return (
    <div className="space-y-4 p-4">
      {messages.map((message) => (
        <div
          key={message.id}
          className={`flex gap-3 ${message.senderRole === 'doctor' ? 'flex-row-reverse' : ''}`}
        >
          <div className={`w-10 h-10 rounded-full flex items-center justify-center font-bold text-white flex-shrink-0 ${
            message.senderRole === 'doctor' ? 'bg-purple-500' : 'bg-blue-500'
          }`}>
            {message.senderName[0]}
          </div>

          <div className={`flex-1 ${message.senderRole === 'doctor' ? 'text-right' : ''}`}>
            <div className="flex items-center gap-2 mb-1">
              <span className="text-sm font-bold">{message.senderName}</span>
              <span className="text-xs text-slate-500">
                ({language === 'ar' ? (message.senderRole === 'doctor' ? 'طبيب' : 'مريض') : message.senderRole})
              </span>
            </div>

            <div className={`inline-block px-4 py-2 rounded-2xl max-w-md ${
              message.senderRole === 'doctor'
                ? 'bg-purple-100 text-purple-900'
                : 'bg-blue-100 text-blue-900'
            }`}>
              {message.text}
            </div>

            <div className="flex items-center gap-2 mt-1">
              <span className="text-xs text-slate-500">
                {message.createdAt && format(message.createdAt.toDate(), 'dd/MM/yyyy HH:mm')}
              </span>
              <button
                onClick={() => onDeleteMessage(message.id!)}
                className="text-red-600 hover:text-red-700 p-1 hover:bg-red-50 rounded transition-colors"
                title={language === 'ar' ? 'حذف الرسالة' : 'Delete message'}
              >
                <Trash2 size={14} />
              </button>
            </div>
          </div>
        </div>
      ))}
    </div>
  );
};
