import { createPortal } from 'react-dom';
import { useEffect, useState } from 'react';
import { X } from 'lucide-react';

interface CancellationReasonModalProps {
  isOpen: boolean;
  title?: string;
  confirmLabel?: string;
  isLoading?: boolean;
  onClose: () => void;
  onConfirm: (reason: string) => void;
}

export function CancellationReasonModal({
  isOpen,
  title = 'Cancel Order',
  confirmLabel = 'Confirm Cancellation',
  isLoading = false,
  onClose,
  onConfirm,
}: CancellationReasonModalProps) {
  const [reason, setReason] = useState('');

  useEffect(() => {
    if (isOpen) setReason('');
  }, [isOpen]);

  if (!isOpen) return null;

  const trimmed = reason.trim();
  const canSubmit = trimmed.length > 0 && !isLoading;

  return createPortal(
    <div className="fixed inset-0 z-9999 flex items-center justify-center">
      <div className="absolute inset-0 bg-black/40 backdrop-blur-sm" onClick={onClose} />
      <div className="relative w-full max-w-md mx-4 bg-white rounded-[28px] border border-[#F0F7F0] shadow-2xl">
        <div className="flex items-center justify-between px-6 py-5 border-b border-[#F0F7F0]">
          <h3 className="text-[#2C3E2E] font-black text-base">{title}</h3>
          <button
            onClick={onClose}
            className="w-9 h-9 rounded-xl flex items-center justify-center bg-[#F8FAF8] border border-[#F0F7F0] text-[#6B7C6E] hover:text-[#2C3E2E]"
          >
            <X size={16} />
          </button>
        </div>

        <div className="px-6 py-5 space-y-4">
          <div>
            <p className="text-xs font-black uppercase tracking-widest text-[#9BAD9B] mb-2">Cancellation reason</p>
            <textarea
              value={reason}
              onChange={(e) => setReason(e.target.value)}
              rows={4}
              placeholder="Tell the other party why you are cancelling..."
              className="w-full rounded-2xl border-2 border-[#F0F7F0] bg-[#F8FAF8] px-4 py-3 text-sm font-medium text-[#2C3E2E] focus:outline-none focus:border-[#4A7C59]"
            />
            <p className="text-[10px] font-bold text-[#9BAD9B] mt-2">Required. This will be shared with the other party.</p>
          </div>
        </div>

        <div className="px-6 pb-6 flex gap-3">
          <button
            onClick={onClose}
            className="flex-1 py-3 rounded-2xl border-2 border-[#F0F7F0] text-[#6B7C6E] text-xs font-black uppercase tracking-widest hover:border-[#4A7C59]"
          >
            Back
          </button>
          <button
            onClick={() => onConfirm(trimmed)}
            disabled={!canSubmit}
            className="flex-1 py-3 rounded-2xl bg-red-500 text-white text-xs font-black uppercase tracking-widest disabled:opacity-50"
          >
            {confirmLabel}
          </button>
        </div>
      </div>
    </div>,
    document.body
  );
}
