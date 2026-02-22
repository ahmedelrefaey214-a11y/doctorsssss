import {
  collection,
  doc,
  getDoc,
  getDocs,
  updateDoc,
  deleteDoc,
  query,
  where,
  orderBy,
  onSnapshot,
  serverTimestamp,
  writeBatch,
  Timestamp,
  addDoc,
} from 'firebase/firestore';
import { db } from '@/config/firebase';
import { Chat, ChatMessage } from '@/types/firebase';

// ============================================
// ADMIN CHAT MANAGEMENT SERVICES
// ============================================

export interface AdminChatView extends Chat {
  patientName: string;
  doctorName: string;
  patientEmail?: string;
  doctorEmail?: string;
  patientPhoto?: string;
  doctorPhoto?: string;
  isReported?: boolean;
  reportReason?: string;
  reportedBy?: string;
  reportedAt?: Timestamp;
}

export interface ActivityLog {
  id?: string;
  adminId: string;
  adminName: string;
  action: 'delete_conversation' | 'delete_message' | 'suspend_user' | 'unsuspend_user' | 'delete_report';
  targetType: 'conversation' | 'message' | 'user';
  targetId: string;
  details: string;
  timestamp: Timestamp;
}

export interface SuspensionData {
  userId: string;
  userRole: 'doctor' | 'patient';
  suspendedBy: string;
  suspendedByName: string;
  reason: string;
  type: 'temporary' | 'permanent';
  days?: number;
  suspendedAt: Timestamp;
  expiresAt?: Timestamp;
  isActive: boolean;
}

/**
 * Get all conversations for admin view
 */
export const getAllConversationsForAdmin = (
  callback: (chats: AdminChatView[]) => void
) => {
  const chatsQuery = query(
    collection(db, 'chats'),
    orderBy('lastMessageTime', 'desc')
  );

  return onSnapshot(chatsQuery, async (snapshot) => {
    const chatsPromises = snapshot.docs.map(async (chatDoc) => {
      const chatData = chatDoc.data();
      
      // Fetch patient and doctor details
      const [patientDoc, doctorDoc] = await Promise.all([
        getDoc(doc(db, 'users', chatData.patientId)),
        getDoc(doc(db, 'users', chatData.doctorId)),
      ]);

      const patientData = patientDoc.data();
      const doctorData = doctorDoc.data();

      return {
        id: chatDoc.id,
        ...chatData,
        patientName: patientData?.displayName || patientData?.name || 'Unknown Patient',
        doctorName: doctorData?.displayName || doctorData?.name || 'Unknown Doctor',
        patientEmail: patientData?.email,
        doctorEmail: doctorData?.email,
        patientPhoto: patientData?.photoURL,
        doctorPhoto: doctorData?.photoURL,
      } as AdminChatView;
    });

    const chats = await Promise.all(chatsPromises);
    callback(chats);
  });
};

/**
 * Delete entire conversation (Admin only)
 */
export const deleteConversationByAdmin = async (
  chatId: string,
  adminId: string,
  adminName: string
): Promise<void> => {
  try {
    const batch = writeBatch(db);

    // Delete all messages in the conversation
    const messagesQuery = query(collection(db, 'chats', chatId, 'messages'));
    const messagesSnapshot = await getDocs(messagesQuery);
    
    messagesSnapshot.docs.forEach((messageDoc) => {
      batch.delete(messageDoc.ref);
    });

    // Delete the chat document
    const chatRef = doc(db, 'chats', chatId);
    batch.delete(chatRef);

    await batch.commit();

    // Log the action
    await logAdminActivity({
      adminId,
      adminName,
      action: 'delete_conversation',
      targetType: 'conversation',
      targetId: chatId,
      details: `Deleted entire conversation ${chatId}`,
      timestamp: Timestamp.now(),
    });
  } catch (error) {
    console.error('Error deleting conversation:', error);
    throw error;
  }
};

/**
 * Delete specific message (Admin only)
 */
export const deleteMessageByAdmin = async (
  chatId: string,
  messageId: string,
  adminId: string,
  adminName: string
): Promise<void> => {
  try {
    const messageRef = doc(db, 'chats', chatId, 'messages', messageId);
    await deleteDoc(messageRef);

    // Update last message if this was the last one
    const messagesQuery = query(
      collection(db, 'chats', chatId, 'messages'),
      orderBy('createdAt', 'desc')
    );
    const messagesSnapshot = await getDocs(messagesQuery);
    
    if (!messagesSnapshot.empty) {
      const lastMessage = messagesSnapshot.docs[0].data();
      await updateDoc(doc(db, 'chats', chatId), {
        lastMessage: lastMessage.text,
        lastMessageTime: lastMessage.createdAt,
      });
    }

    // Log the action
    await logAdminActivity({
      adminId,
      adminName,
      action: 'delete_message',
      targetType: 'message',
      targetId: messageId,
      details: `Deleted message ${messageId} from conversation ${chatId}`,
      timestamp: Timestamp.now(),
    });
  } catch (error) {
    console.error('Error deleting message:', error);
    throw error;
  }
};

/**
 * Suspend user account (Admin only)
 */
export const suspendUserAccount = async (
  userId: string,
  userRole: 'doctor' | 'patient',
  adminId: string,
  adminName: string,
  reason: string,
  type: 'temporary' | 'permanent',
  days?: number
): Promise<void> => {
  try {
    const expiresAt = type === 'temporary' && days
      ? Timestamp.fromDate(new Date(Date.now() + days * 24 * 60 * 60 * 1000))
      : undefined;

    const suspensionData: SuspensionData = {
      userId,
      userRole,
      suspendedBy: adminId,
      suspendedByName: adminName,
      reason,
      type,
      days,
      suspendedAt: Timestamp.now(),
      expiresAt,
      isActive: true,
    };

    // Add suspension record
    await addDoc(collection(db, 'suspensions'), suspensionData);

    // Update user document
    await updateDoc(doc(db, 'users', userId), {
      isSuspended: true,
      suspensionReason: reason,
      suspensionType: type,
      suspendedAt: Timestamp.now(),
      suspensionExpiresAt: expiresAt,
    });

    // Log the action
    await logAdminActivity({
      adminId,
      adminName,
      action: 'suspend_user',
      targetType: 'user',
      targetId: userId,
      details: `Suspended ${userRole} account. Type: ${type}${days ? `, Days: ${days}` : ''}. Reason: ${reason}`,
      timestamp: Timestamp.now(),
    });
  } catch (error) {
    console.error('Error suspending user:', error);
    throw error;
  }
};

/**
 * Unsuspend user account (Admin only)
 */
export const unsuspendUserAccount = async (
  userId: string,
  adminId: string,
  adminName: string
): Promise<void> => {
  try {
    // Update user document
    await updateDoc(doc(db, 'users', userId), {
      isSuspended: false,
      suspensionReason: null,
      suspensionType: null,
      suspendedAt: null,
      suspensionExpiresAt: null,
    });

    // Deactivate suspension records
    const suspensionsQuery = query(
      collection(db, 'suspensions'),
      where('userId', '==', userId),
      where('isActive', '==', true)
    );
    const suspensionsSnapshot = await getDocs(suspensionsQuery);
    
    const batch = writeBatch(db);
    suspensionsSnapshot.docs.forEach((suspensionDoc) => {
      batch.update(suspensionDoc.ref, { isActive: false });
    });
    await batch.commit();

    // Log the action
    await logAdminActivity({
      adminId,
      adminName,
      action: 'unsuspend_user',
      targetType: 'user',
      targetId: userId,
      details: `Unsuspended user account`,
      timestamp: Timestamp.now(),
    });
  } catch (error) {
    console.error('Error unsuspending user:', error);
    throw error;
  }
};

/**
 * Report conversation (User action)
 */
export const reportConversation = async (
  chatId: string,
  reportedBy: string,
  reportedByRole: 'doctor' | 'patient',
  reason: string
): Promise<void> => {
  try {
    await updateDoc(doc(db, 'chats', chatId), {
      isReported: true,
      reportReason: reason,
      reportedBy,
      reportedByRole,
      reportedAt: serverTimestamp(),
    });
  } catch (error) {
    console.error('Error reporting conversation:', error);
    throw error;
  }
};

/**
 * Clear report from conversation (Admin only)
 */
export const clearConversationReport = async (
  chatId: string,
  adminId: string,
  adminName: string
): Promise<void> => {
  try {
    await updateDoc(doc(db, 'chats', chatId), {
      isReported: false,
      reportReason: null,
      reportedBy: null,
      reportedByRole: null,
      reportedAt: null,
    });

    // Log the action
    await logAdminActivity({
      adminId,
      adminName,
      action: 'delete_report',
      targetType: 'conversation',
      targetId: chatId,
      details: `Cleared report from conversation ${chatId}`,
      timestamp: Timestamp.now(),
    });
  } catch (error) {
    console.error('Error clearing report:', error);
    throw error;
  }
};

/**
 * Log admin activity
 */
export const logAdminActivity = async (log: ActivityLog): Promise<void> => {
  try {
    await addDoc(collection(db, 'adminActivityLogs'), log);
  } catch (error) {
    console.error('Error logging admin activity:', error);
    throw error;
  }
};

/**
 * Get admin activity logs
 */
export const getAdminActivityLogs = (
  callback: (logs: ActivityLog[]) => void,
  limit: number = 100
) => {
  const logsQuery = query(
    collection(db, 'adminActivityLogs'),
    orderBy('timestamp', 'desc')
  );

  return onSnapshot(logsQuery, (snapshot) => {
    const logs = snapshot.docs.map(doc => ({
      id: doc.id,
      ...doc.data(),
    })) as ActivityLog[];
    
    callback(logs.slice(0, limit));
  });
};

/**
 * Check if user is suspended
 */
export const checkUserSuspension = async (userId: string): Promise<SuspensionData | null> => {
  try {
    const userDoc = await getDoc(doc(db, 'users', userId));
    const userData = userDoc.data();

    if (!userData?.isSuspended) {
      return null;
    }

    // Check if temporary suspension has expired
    if (userData.suspensionType === 'temporary' && userData.suspensionExpiresAt) {
      const now = Timestamp.now();
      if (userData.suspensionExpiresAt.toMillis() < now.toMillis()) {
        // Suspension expired, unsuspend automatically
        await updateDoc(doc(db, 'users', userId), {
          isSuspended: false,
          suspensionReason: null,
          suspensionType: null,
          suspendedAt: null,
          suspensionExpiresAt: null,
        });
        return null;
      }
    }

    return {
      userId,
      userRole: userData.role,
      suspendedBy: userData.suspendedBy || 'admin',
      suspendedByName: userData.suspendedByName || 'Admin',
      reason: userData.suspensionReason,
      type: userData.suspensionType,
      suspendedAt: userData.suspendedAt,
      expiresAt: userData.suspensionExpiresAt,
      isActive: true,
    };
  } catch (error) {
    console.error('Error checking suspension:', error);
    return null;
  }
};

/**
 * Search conversations
 */
export const searchConversations = async (
  searchTerm: string,
  filters: {
    status?: 'pending' | 'accepted' | 'rejected';
    isReported?: boolean;
    dateFrom?: Date;
    dateTo?: Date;
  }
): Promise<AdminChatView[]> => {
  try {
    let q = query(collection(db, 'chats'));

    // Apply filters
    if (filters.status) {
      q = query(q, where('status', '==', filters.status));
    }
    if (filters.isReported !== undefined) {
      q = query(q, where('isReported', '==', filters.isReported));
    }

    const snapshot = await getDocs(q);
    
    const chatsPromises = snapshot.docs.map(async (chatDoc) => {
      const chatData = chatDoc.data();
      
      // Fetch patient and doctor details
      const [patientDoc, doctorDoc] = await Promise.all([
        getDoc(doc(db, 'users', chatData.patientId)),
        getDoc(doc(db, 'users', chatData.doctorId)),
      ]);

      const patientData = patientDoc.data();
      const doctorData = doctorDoc.data();

      return {
        id: chatDoc.id,
        ...chatData,
        patientName: patientData?.displayName || patientData?.name || 'Unknown Patient',
        doctorName: doctorData?.displayName || doctorData?.name || 'Unknown Doctor',
        patientEmail: patientData?.email,
        doctorEmail: doctorData?.email,
        patientPhoto: patientData?.photoURL,
        doctorPhoto: doctorData?.photoURL,
      } as AdminChatView;
    });

    let chats = await Promise.all(chatsPromises);

    // Filter by search term
    if (searchTerm) {
      const term = searchTerm.toLowerCase();
      chats = chats.filter(chat =>
        chat.patientName.toLowerCase().includes(term) ||
        chat.doctorName.toLowerCase().includes(term) ||
        chat.patientEmail?.toLowerCase().includes(term) ||
        chat.doctorEmail?.toLowerCase().includes(term)
      );
    }

    // Filter by date range
    if (filters.dateFrom || filters.dateTo) {
      chats = chats.filter(chat => {
        if (!chat.createdAt) return false;
        const chatDate = chat.createdAt.toDate();
        
        if (filters.dateFrom && chatDate < filters.dateFrom) return false;
        if (filters.dateTo && chatDate > filters.dateTo) return false;
        
        return true;
      });
    }

    return chats;
  } catch (error) {
    console.error('Error searching conversations:', error);
    throw error;
  }
};
