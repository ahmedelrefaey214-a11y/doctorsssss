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

export const SuspendUserModal = ({ 
  isOpen, 
  onClose, 
  userId, 
  userRole, 
  userName, 
  adminId, 
  adminName, 
  language 
}: Props) => {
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
      await suspendUserAccount(
        userId, 
        userRole, 
        adminId, 
        adminName, 
        reason, 
        suspensionType, 
        suspensionType === 'temporary' ? days : undefined
      );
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
