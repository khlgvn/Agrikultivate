import { useState } from 'react';
import { CheckCircle, Loader2, Image as ImageIcon, Upload } from 'lucide-react';
import { ImageWithFallback } from './figma/ImageWithFallback';
import { supabase } from '../utils/supabase';
import { useAuth } from '../context/AuthContext';
import { toast } from 'sonner';

interface GCashPaymentModalProps {
  sellers: {
    id: string;
    name: string;
    amount: number;
    qrUrl?: string | null;
    phone?: string | null;
  }[];
  totalAmount: number;
  onConfirm: (receipts: Record<string, string>) => void;
  onCancel: () => void;
  isSubmitting?: boolean;
}

export function GCashPaymentModal({ sellers, totalAmount, onConfirm, onCancel, isSubmitting }: GCashPaymentModalProps) {
  const { userId } = useAuth();
  const [receipts, setReceipts] = useState<Record<string, string>>({});
  const [uploadingFor, setUploadingFor] = useState<string | null>(null);

  const handleReceiptUpload = async (e: React.ChangeEvent<HTMLInputElement>, sellerId: string) => {
    const file = e.target.files?.[0];
    if (!file || !userId) return;

    setUploadingFor(sellerId);
    try {
      const fileExt = file.name.split('.').pop();
      const fileName = `${userId}/${Date.now()}_${sellerId}.${fileExt}`;

      const { error: uploadError } = await supabase.storage
        .from('payment-receipts')
        .upload(fileName, file, { upsert: true });

      if (uploadError) throw uploadError;

      const { data } = supabase.storage.from('payment-receipts').getPublicUrl(fileName);
      
      setReceipts(prev => ({ ...prev, [sellerId]: data.publicUrl }));
      toast.success('Receipt uploaded successfully!');
    } catch (err: any) {
      toast.error('Failed to upload receipt');
      console.error(err);
    } finally {
      setUploadingFor(null);
    }
  };

  // Require receipts for all sellers who have a QR code
  const sellersRequiringReceipt = sellers.filter(s => s.qrUrl);
  const allReceiptsUploaded = sellersRequiringReceipt.every(s => receipts[s.id]);

  return (
    <div className="fixed inset-0 bg-black/60 backdrop-blur-md flex items-center justify-center z-[70] p-4">
      <div className="bg-white rounded-[32px] w-full max-w-2xl max-h-[90vh] shadow-2xl border-2 border-[#F0F7F0] overflow-hidden flex flex-col scale-in">
        
        <div className="bg-[#007DFE] px-8 py-6 shrink-0 relative overflow-hidden">
          <div className="absolute top-0 right-0 w-32 h-32 bg-white/10 rounded-full -translate-y-1/2 translate-x-1/2" />
          <div className="flex items-center gap-4 relative z-10">
            <div className="w-12 h-12 bg-white rounded-2xl flex items-center justify-center shadow-lg">
              <span className="text-[#007DFE] font-black text-xl tracking-tighter">G</span>
            </div>
            <div>
              <h2 className="text-white font-black text-xl">GCash Payment</h2>
              <p className="text-white/80 text-xs font-bold uppercase tracking-widest mt-0.5">Scan to pay</p>
            </div>
          </div>
        </div>

        <div className="p-8 flex-1 overflow-y-auto custom-scrollbar space-y-8 bg-[#F8FAF8]">
          <div className="text-center space-y-2">
            <p className="text-[#6B7C6E] text-sm font-bold uppercase tracking-widest">Total Amount Due</p>
            <p className="text-[#007DFE] font-black text-5xl tracking-tighter">₱{totalAmount.toLocaleString()}</p>
            <p className="text-[#2C3E2E] text-xs font-medium">Please scan the QR code(s) below using your GCash app to complete your payment.</p>
          </div>

          <div className="space-y-6">
            {sellers.map((seller) => (
              <div key={seller.id} className="bg-white rounded-[24px] border-2 border-[#E8EDE8] p-6 shadow-sm">
                <div className="flex items-center justify-between mb-6 pb-4 border-b border-[#F0F7F0]">
                  <div>
                    <p className="text-[#2C3E2E] font-black text-lg">{seller.name}</p>
                    <p className="text-[#6B7C6E] text-[10px] font-bold uppercase tracking-widest mt-1">Amount to send</p>
                  </div>
                  <p className="text-[#007DFE] font-black text-2xl">₱{seller.amount.toLocaleString()}</p>
                </div>
                
                <div className="flex flex-col items-center">
                  {seller.qrUrl ? (
                    <>
                      <div className="w-48 h-48 rounded-3xl bg-[#F8FBF8] border-2 border-[#007DFE]/20 p-3 shadow-inner">
                        <ImageWithFallback src={seller.qrUrl} alt={`${seller.name} GCash QR`} className="w-full h-full object-contain" />
                      </div>
                      <p className="text-[#9BAD9B] text-[10px] font-black uppercase tracking-widest mt-4 mb-2">Save image or scan directly</p>
                      {seller.phone && (
                        <p className="text-[#2C3E2E] text-sm font-bold">Number: <a href={`tel:${seller.phone}`} className="text-[#007DFE] underline">{seller.phone}</a></p>
                      )}
                      
                      <div className="w-full max-w-sm mt-2">
                        {receipts[seller.id] ? (
                          <div className="flex items-center justify-between p-3 bg-[#F0F7F0] border border-[#D4E8D4] rounded-xl">
                            <div className="flex items-center gap-2">
                              <CheckCircle size={16} className="text-[#4A7C59]" />
                              <span className="text-[#4A7C59] text-xs font-bold">Receipt uploaded</span>
                            </div>
                            <label className="cursor-pointer text-[#6B7C6E] text-xs font-bold underline hover:text-[#4A7C59]">
                              Change
                              <input type="file" accept="image/*" className="hidden" onChange={(e) => handleReceiptUpload(e, seller.id)} disabled={uploadingFor === seller.id} />
                            </label>
                          </div>
                        ) : (
                          <label className={`cursor-pointer w-full flex items-center justify-center gap-2 px-6 py-3 border-2 border-dashed rounded-xl transition-all ${uploadingFor === seller.id ? 'border-[#007DFE] bg-[#F0F8FF]' : 'border-[#D4E8D4] bg-[#F8FAF8] hover:border-[#007DFE]'}`}>
                            {uploadingFor === seller.id ? <Loader2 size={16} className="text-[#007DFE] animate-spin" /> : <Upload size={16} className="text-[#007DFE]" />}
                            <span className="text-[#007DFE] text-xs font-bold">{uploadingFor === seller.id ? 'Uploading...' : 'Upload Payment Receipt'}</span>
                            <input type="file" accept="image/*" className="hidden" onChange={(e) => handleReceiptUpload(e, seller.id)} disabled={uploadingFor === seller.id} />
                          </label>
                        )}
                      </div>
                    </>
                  ) : (
                    <>
                      <div className="w-48 h-48 rounded-3xl bg-[#F8FAF8] border-2 border-dashed border-[#E8EDE8] flex flex-col items-center justify-center text-center p-4">
                        <ImageIcon size={32} className="text-[#9BAD9B] mb-2" />
                        <p className="text-[#2C3E2E] font-bold text-sm mb-1">No QR Code</p>
                        <p className="text-[#6B7C6E] text-[10px] font-medium leading-tight">This seller hasn't set up their GCash QR code yet. You may proceed and coordinate payment later.</p>
                      </div>
                      {seller.phone && (
                        <p className="text-[#2C3E2E] text-sm font-bold mt-4">Number: <a href={`tel:${seller.phone}`} className="text-[#007DFE] underline">{seller.phone}</a></p>
                      )}
                    </>
                  )}
                </div>
              </div>
            ))}
          </div>
        </div>

        <div className="p-6 bg-white border-t border-[#F0F7F0] flex gap-4 shrink-0">
          <button onClick={onCancel} disabled={isSubmitting}
            className="flex-1 py-4 text-[#6B7C6E] bg-[#F8FAF8] border-2 border-[#E8EDE8] rounded-2xl hover:bg-white hover:border-[#6B7C6E] transition-all font-black text-sm uppercase tracking-widest disabled:opacity-50">
            Cancel
          </button>
          <button onClick={() => onConfirm(receipts)} disabled={isSubmitting || !allReceiptsUploaded}
            className="flex-2 py-4 bg-[#007DFE] text-white rounded-2xl hover:bg-[#0066D6] transition-all font-black text-sm uppercase tracking-widest shadow-xl shadow-[#007DFE]/20 flex items-center justify-center gap-3 group disabled:opacity-50">
            {isSubmitting ? <Loader2 size={18} className="animate-spin" /> : <CheckCircle size={18} />}
            {isSubmitting ? 'Processing...' : 'I Have Paid'}
          </button>
        </div>
      </div>
    </div>
  );
}
