import { AlertTriangle } from 'lucide-react';

interface LogoutConfirmModalProps {
  onConfirm: () => void;
  onCancel: () => void;
}

export function LogoutConfirmModal({ onConfirm, onCancel }: LogoutConfirmModalProps) {
  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-[60] p-4">
      <div className="bg-white rounded-2xl p-8 max-w-md w-full shadow-2xl">
        <div className="flex flex-col items-center text-center">
          <div className="w-16 h-16 bg-[#E8C547] bg-opacity-20 rounded-full flex items-center justify-center mb-4">
            <AlertTriangle size={32} className="text-[#E8C547]" />
          </div>
          <h2 className="text-[#2C3E2E] text-xl mb-3">Are you sure you want to log out?</h2>
          <p className="text-[#6B7C6E] mb-6">You will need to sign in again to access your account.</p>
          <div className="flex gap-3 w-full">
            <button 
              onClick={onCancel}
              className="flex-1 px-6 py-3 bg-[#F5F1E8] text-[#2C3E2E] rounded-xl hover:bg-[#A8D5BA] transition-colors"
            >
              Cancel
            </button>
            <button 
              onClick={onConfirm}
              className="flex-1 px-6 py-3 bg-[#4A7C59] text-white rounded-xl hover:bg-[#3d6649] transition-colors"
            >
              Confirm Logout
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}