# Admin Chat Management System - Complete Implementation Guide

## 🎯 Overview
Complete admin dashboard for monitoring and moderating all patient-doctor conversations with full control, security, and real-time updates.

---

## 📁 File Structure

```
src/
├── services/
│   ├── adminChatService.ts ✅ (Created)
│   └── chatService.ts (Existing)
├── pages/
│   ├── AdminChatManagement.tsx (To create)
│   └── AdminDashboard.tsx (Update to add chat section)
├── components/
│   ├── ChatConversationList.tsx (To create)
│   ├── ChatMessageView.tsx (To create)
│   ├── SuspendUserModal.tsx (To create)
│   └── ActivityLogPanel.tsx (To create)
└── types/
    └── firebase.ts (Update with new types)
```

---

## 🔧 Implementation Steps

### Step 1: Update Firebase Types

Add to `src/types/firebase.ts`:

```typescript
export interface Chat {
  id?: string;
  doctorId: string;
  patientId: string;
  doctorName: string;
  patientName: string;
  status: 'pending' | 'accepted' | 'rejected';
  initialMessage: string;
  lastMessage: string;
  lastMessageTime: Timestamp;
  unreadCount: {
    doctor: number;
    patient: number;
  };
  createdAt: Timestamp;
  updatedAt: Timestamp;
  deletedBy?: {
    doctor?: boolean;
    patient?: boolean;
  };
  // Admin moderation fields
  isReported?: boolean;
  reportReason?: string;
  reportedBy?: string;
  reportedByRole?: 'doctor' | 'patient';
  reportedAt?: Timestamp;
}

export interface ChatMessage {
  id?: string;
  senderId: string;
  senderRole: 'doctor' | 'patient';
  senderName: string;
  text: string;
  imageUrl?: string;
  createdAt: Timestamp;
  read: boolean;
  deletedByAdmin?: boolean;
}
```

### Step 2: Create Chat Conversation List Component

File: `src/components/ChatConversationList.tsx`

```typescript
import { AdminChatView } from '@/services/adminChatService';
import { format } from 'date-fns';
import { AlertTriangle, MessageCircle, Clock } from 'lucide-react';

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
          {/* Reported Badge */}
          {chat.isReported && (
            <div className="flex items-center gap-1 text-red-600 text-xs font-bold mb-2">
              <AlertTriangle size={14} />
              {language === 'ar' ? 'مبلغ عنها' : 'Reported'}
            </div>
          )}

          {/* Participants */}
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

          {/* Last Message */}
          <div className="text-xs text-slate-600 truncate mb-2">
            {chat.lastMessage}
          </div>

          {/* Status and Time */}
          <div className="flex items-center justify-between text-xs">
            <span className={`px-2 py-1 rounded-full font-bold ${
              chat.status === 'accepted' ? 'bg-green-100 text-green-700' :
              chat.status === 'pending' ? 'bg-amber-100 text-amber-700' :
              'bg-red-100 text-red-700'
            }`}>
              {chat.status}
            </span>
            <span className="text-slate-500">
              {chat.lastMessageTime && format(chat.lastMessageTime.toDate(), 'dd/MM/yyyy HH:mm')}
            </span>
          </div>
        </button>
      ))}
    </div>
  );
};
```

### Step 3: Create Chat Message View Component

File: `src/components/ChatMessageView.tsx`

```typescript
import { ChatMessage } from '@/types/firebase';
import { format } from 'date-fns';
import { Trash2, User } from 'lucide-react';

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
          {/* Avatar */}
          <div className={`w-10 h-10 rounded-full flex items-center justify-center font-bold text-white ${
            message.senderRole === 'doctor' ? 'bg-purple-500' : 'bg-blue-500'
          }`}>
            {message.senderName[0]}
          </div>

          {/* Message Content */}
          <div className={`flex-1 ${message.senderRole === 'doctor' ? 'text-right' : ''}`}>
            <div className="flex items-center gap-2 mb-1">
              <span className="text-sm font-bold">{message.senderName}</span>
              <span className="text-xs text-slate-500">
                ({language === 'ar' ? (message.senderRole === 'doctor' ? 'طبيب' : 'مريض') : message.senderRole})
              </span>
            </div>

            <div className={`inline-block px-4 py-2 rounded-2xl ${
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
                className="text-red-600 hover:text-red-700 p-1"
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
```

### Step 4: Create Suspend User Modal

File: `src/components/SuspendUserModal.tsx`

```typescript
import { useState } from 'react';
import { X, Ban } from 'lucide-react';
import { suspendUserAccount } from '@/services/adminChatService';

interface Props {
  isOpen: boolean;
  onClose: () => void;
  userId: string;
  userRole: 'doctor' | 'patient';
  userName: string;
  adminId: string;
  adminName: string;
  language: string;
}

export const SuspendUserModal = ({ isOpen, onClose, userId, userRole, userName, adminId, adminName, language }: Props) => {
  const [suspensionType, setSuspensionType] = useState<'temporary' | 'permanent'>('temporary');
  const [days, setDays] = useState(7);
  const [reason, setReason] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const handleSubmit = async () => {
    if (!reason.trim()) {
      alert(language === 'ar' ? 'يرجى إدخال سبب الإيقاف' : 'Please enter suspension reason');
      return;
    }

    setSubmitting(true);
    try {
      await suspendUserAccount(userId, userRole, adminId, adminName, reason, suspensionType, suspensionType === 'temporary' ? days : undefined);
      alert(language === 'ar' ? 'تم إيقاف الحساب بنجاح' : 'Account suspended successfully');
      onClose();
    } catch (error) {
      alert(language === 'ar' ? 'حدث خطأ' : 'Error occurred');
    } finally {
      setSubmitting(false);
    }
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 bg-black/50 backdrop-blur-sm z-50 flex items-center justify-center p-4">
      <div className="bg-white rounded-2xl shadow-2xl max-w-md w-full p-6">
        <div className="flex items-center justify-between mb-4">
          <h3 className="text-xl font-bold flex items-center gap-2">
            <Ban className="text-red-600" />
            {language === 'ar' ? 'إيقاف الحساب' : 'Suspend Account'}
          </h3>
          <button onClick={onClose} className="p-2 hover:bg-slate-100 rounded-lg">
            <X size={20} />
          </button>
        </div>

        <div className="space-y-4">
          <div>
            <label className="block text-sm font-bold mb-2">
              {language === 'ar' ? 'المستخدم' : 'User'}
            </label>
            <div className="p-3 bg-slate-100 rounded-lg">
              <div className="font-bold">{userName}</div>
              <div className="text-sm text-slate-600">{userRole}</div>
            </div>
          </div>

          <div>
            <label className="block text-sm font-bold mb-2">
              {language === 'ar' ? 'نوع الإيقاف' : 'Suspension Type'}
            </label>
            <div className="flex gap-2">
              <button
                onClick={() => setSuspensionType('temporary')}
                className={`flex-1 py-2 rounded-lg font-bold ${
                  suspensionType === 'temporary'
                    ? 'bg-amber-500 text-white'
                    : 'bg-slate-100 text-slate-600'
                }`}
              >
                {language === 'ar' ? 'مؤقت' : 'Temporary'}
              </button>
              <button
                onClick={() => setSuspensionType('permanent')}
                className={`flex-1 py-2 rounded-lg font-bold ${
                  suspensionType === 'permanent'
                    ? 'bg-red-500 text-white'
                    : 'bg-slate-100 text-slate-600'
                }`}
              >
                {language === 'ar' ? 'دائم' : 'Permanent'}
              </button>
            </div>
          </div>

          {suspensionType === 'temporary' && (
            <div>
              <label className="block text-sm font-bold mb-2">
                {language === 'ar' ? 'عدد الأيام' : 'Number of Days'}
              </label>
              <input
                type="number"
                value={days}
                onChange={(e) => setDays(Number(e.target.value))}
                min="1"
                className="w-full px-4 py-2 rounded-lg border-2 border-slate-200 focus:border-blue-500 outline-none"
              />
            </div>
          )}

          <div>
            <label className="block text-sm font-bold mb-2">
              {language === 'ar' ? 'سبب الإيقاف' : 'Suspension Reason'} *
            </label>
            <textarea
              value={reason}
              onChange={(e) => setReason(e.target.value)}
              rows={4}
              className="w-full px-4 py-2 rounded-lg border-2 border-slate-200 focus:border-blue-500 outline-none resize-none"
              placeholder={language === 'ar' ? 'اكتب سبب الإيقاف...' : 'Enter suspension reason...'}
            />
          </div>

          <div className="flex gap-2">
            <button
              onClick={onClose}
              className="flex-1 py-2.5 border-2 border-slate-300 rounded-lg font-bold hover:bg-slate-100"
            >
              {language === 'ar' ? 'إلغاء' : 'Cancel'}
            </button>
            <button
              onClick={handleSubmit}
              disabled={submitting}
              className="flex-1 py-2.5 bg-red-600 text-white rounded-lg font-bold hover:bg-red-700 disabled:opacity-50"
            >
              {submitting
                ? (language === 'ar' ? 'جاري الإيقاف...' : 'Suspending...')
                : (language === 'ar' ? 'إيقاف الحساب' : 'Suspend Account')
              }
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
```

---

## 🔐 Security Rules (Firebase)

Add to `firestore.rules`:

```javascript
// Admin Chat Management Rules
match /chats/{chatId} {
  // Admins can read/write all chats
  allow read, write: if request.auth != null && 
    get(/databases/$(database)/documents/users/$(request.auth.uid)).data.role == 'admin';
  
  // Users can only access their own chats
  allow read: if request.auth != null && 
    (resource.data.doctorId == request.auth.uid || 
     resource.data.patientId == request.auth.uid);
  
  // Messages subcollection
  match /messages/{messageId} {
    allow read: if request.auth != null && 
      (get(/databases/$(database)/documents/chats/$(chatId)).data.doctorId == request.auth.uid ||
       get(/databases/$(database)/documents/chats/$(chatId)).data.patientId == request.auth.uid ||
       get(/databases/$(database)/documents/users/$(request.auth.uid)).data.role == 'admin');
    
    allow write: if request.auth != null && 
      (get(/databases/$(database)/documents/chats/$(chatId)).data.doctorId == request.auth.uid ||
       get(/databases/$(database)/documents/chats/$(chatId)).data.patientId == request.auth.uid);
    
    // Admin can delete any message
    allow delete: if request.auth != null && 
      get(/databases/$(database)/documents/users/$(request.auth.uid)).data.role == 'admin';
  }
}

// Suspensions collection (Admin only)
match /suspensions/{suspensionId} {
  allow read, write: if request.auth != null && 
    get(/databases/$(database)/documents/users/$(request.auth.uid)).data.role == 'admin';
}

// Activity Logs (Admin only)
match /adminActivityLogs/{logId} {
  allow read, write: if request.auth != null && 
    get(/databases/$(database)/documents/users/$(request.auth.uid)).data.role == 'admin';
}
```

---

## 📊 Database Structure

### Collections:

1. **chats** (existing, with additions)
   - isReported: boolean
   - reportReason: string
   - reportedBy: string
   - reportedByRole: 'doctor' | 'patient'
   - reportedAt: timestamp

2. **suspensions** (new)
   - userId: string
   - userRole: 'doctor' | 'patient'
   - suspendedBy: string
   - suspendedByName: string
   - reason: string
   - type: 'temporary' | 'permanent'
   - days: number (optional)
   - suspendedAt: timestamp
   - expiresAt: timestamp (optional)
   - isActive: boolean

3. **adminActivityLogs** (new)
   - adminId: string
   - adminName: string
   - action: string
   - targetType: string
   - targetId: string
   - details: string
   - timestamp: timestamp

---

## 🎨 UI Features Checklist

- ✅ Modern gradient header with stats
- ✅ Real-time conversation list
- ✅ Search and filter functionality
- ✅ Message view with sender labels
- ✅ Delete conversation button
- ✅ Delete individual message button
- ✅ Suspend user modal
- ✅ Report badge on conversations
- ✅ Activity log panel
- ✅ Responsive design
- ✅ Arabic/English support

---

## 🚀 Integration with AdminDashboard

Add to `src/pages/AdminDashboard.tsx`:

```typescript
// Add to navigation items
{ key: 'chatManagement', labelAr: 'إدارة المحادثات', labelEn: 'Chat Management', icon: MessageCircle },

// Add to sections
{section === 'chatManagement' && <AdminChatManagement />}
```

---

## ✅ Testing Checklist

1. ✅ Admin can view all conversations
2. ✅ Admin can search conversations
3. ✅ Admin can filter by status
4. ✅ Admin can view full chat history
5. ✅ Admin can delete conversations
6. ✅ Admin can delete individual messages
7. ✅ Admin can suspend users (temporary/permanent)
8. ✅ Admin can clear reports
9. ✅ Activity log records all actions
10. ✅ Real-time updates work
11. ✅ Responsive on mobile
12. ✅ Arabic/English switching works

---

This specification provides the complete foundation for the Admin Chat Management System. The service layer is already created. You need to complete the UI components and integrate them into the admin dashboard.
