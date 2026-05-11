import { useState } from 'react';
import { X, ShoppingBag, MessageSquare } from 'lucide-react';
import { toast } from 'sonner';
import { useChatState } from '../context/ChatContext';
import { useAuth } from '../context/AuthContext';
import { ImageWithFallback } from './figma/ImageWithFallback';
import { ProductBundle } from '../context/ProductContext';
import { UNIT_OPTIONS, convert, getUnitDisplay, getCompatibleUnits } from '../lib/measurements';

interface QuantityInquiryModalProps {
  productId: string;
  sellerId: string;
  productName: string;
  productImage?: string;
  productPrice?: number;
  defaultQty?: number;
  maxStock?: number;
  bundles?: ProductBundle[];
  defaultUnit?: string; // optional product base unit
  onClose: () => void;
}

export default function QuantityInquiryModal({ productId, sellerId, productName, productImage, productPrice, defaultQty = 1, maxStock = 999, bundles = [], defaultUnit = 'pieces', onClose }: QuantityInquiryModalProps) {
  const { userId, isAuthenticated } = useAuth();
  const { openChat, sendMessage } = useChatState();
  const [qty, setQty] = useState<number>(Math.max(1, Math.min(maxStock, defaultQty)));
  const [unit, setUnit] = useState<string>(defaultUnit || 'pieces');
  const [selMode, setSelMode] = useState<'bundle' | 'custom'>(bundles.length > 0 ? 'bundle' : 'custom');
  const [activeBundleLabel, setActiveBundleLabel] = useState<string | undefined>(bundles[0]?.label);
  const [isCustomQty, setIsCustomQty] = useState(bundles.length === 0);
  const [sending, setSending] = useState(false);

  const unitOptions = getCompatibleUnits(defaultUnit || 'pieces');

  const displayQty = (value: number, from?: string, to?: string) => {
    const fromUnit = from || defaultUnit || 'pieces';
    const toUnit = to || unit || 'pieces';
    const conv = convert(value, fromUnit, toUnit);
    if (Number.isNaN(conv)) return `${value} ${fromUnit}`;
    // show integer when appropriate
    const rounded = Math.round(conv * 100) / 100;
    return `${rounded} ${toUnit}`;
  };

  const handleSend = async () => {
    if (!isAuthenticated || !userId) {
      toast.error('Please login to contact the seller');
      return;
    }
    if (!sellerId) {
      toast.error('Seller not available');
      return;
    }
    // Change 9: natural language message with bundle label
    const quantityPhrase = activeBundleLabel
      ? `${qty} × ${activeBundleLabel}`
      : `${qty} ${unit}`;
    const message = `Hi, I'd like to order ${quantityPhrase} of ${productName}. Is this available?`;
    try {
      setSending(true);
      openChat(sellerId, { productId, productName, productImage, productPrice });
      await sendMessage(sellerId, message);
      toast.success('Inquiry sent to seller');
      onClose();
    } catch (err) {
      console.error(err);
      toast.error('Failed to send inquiry');
    } finally {
      setSending(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm animate-in fade-in duration-300" onClick={onClose}>
      <div className="bg-white rounded-3xl w-full max-w-lg shadow-2xl overflow-hidden animate-in scale-in duration-300" onClick={e => e.stopPropagation()}>
        {/* ── Header ── */}
        <div className="bg-gradient-to-r from-[#2C3E2E] to-[#4A7C59] px-8 py-6 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 bg-white/20 rounded-xl flex items-center justify-center">
              <ShoppingBag size={20} className="text-white" />
            </div>
            <div>
              <h2 className="text-white font-black text-lg">Inquire Quantity</h2>
              <p className="text-white/70 text-xs font-bold uppercase tracking-widest">Ask seller about availability</p>
            </div>
          </div>
          <button onClick={onClose} className="p-2 rounded-xl bg-white/10 hover:bg-white/20 text-white transition-colors">
            <X size={20} />
          </button>
        </div>

        {/* ── Body ── */}
        <div className="p-8 space-y-6">
          {/* Product Preview */}
          <div className="bg-gradient-to-br from-[#F8FAF8] to-[#F0F7F0] rounded-2xl border-2 border-[#E8EDE8] overflow-hidden">
            {productImage && (
              <div className="w-full h-40 bg-white/50 overflow-hidden">
                <ImageWithFallback 
                  src={productImage} 
                  alt={productName} 
                  className="w-full h-full object-cover" 
                />
              </div>
            )}
            <div className="p-5">
              <h3 className="text-[#2C3E2E] font-black text-base mb-2 line-clamp-2">{productName}</h3>
              {productPrice && (
                <div className="flex items-baseline gap-2">
                  <span className="text-[#4A7C59] font-black text-2xl">₱{productPrice.toLocaleString()}</span>
                  <span className="text-[#9BAD9B] text-sm font-bold">/unit</span>
                </div>
              )}
            </div>
          </div>

          {/* Quantity & Unit Section */}
          <div className="space-y-4">
            <label className="block text-[#2C3E2E] font-black text-sm uppercase tracking-wide">How much do you need?</label>
            
            {bundles.length > 0 && (
              <div className="grid grid-cols-2 gap-3 mb-4">
                {bundles.map((bundle, bIdx) => {
                  const isSelected = selMode === 'bundle' && activeBundleLabel === bundle.label;
                  const isOutOfStock = bundle.quantity > maxStock;
                  return (
                    <button
                      key={bIdx}
                      disabled={isOutOfStock}
                      onClick={() => {
                        setQty(bundle.quantity);
                        if (bundle.unit) setUnit(bundle.unit);
                        setSelMode('bundle');
                        setActiveBundleLabel(bundle.label);
                        setIsCustomQty(false);
                      }}
                      className={`p-4 rounded-2xl border-2 transition-all text-left relative overflow-hidden group ${
                        isSelected
                          ? 'border-[#4A7C59] bg-[#F0F7F0] shadow-md'
                          : isOutOfStock
                            ? 'border-[#F0F7F0] bg-gray-50 opacity-50 cursor-not-allowed'
                            : 'border-[#E8EDE8] bg-white hover:border-[#4A7C59]/30'
                      }`}
                    >
                      <p className={`font-black text-sm ${isSelected ? 'text-[#2C3E2E]' : 'text-[#6B7C6E]'}`}>{bundle.label}</p>
                      <p className={`text-[10px] font-bold uppercase tracking-widest ${isSelected ? 'text-[#4A7C59]' : 'text-[#9BAD9B]'}`}>
                        {displayQty(bundle.quantity, bundle.unit, unit)}
                      </p>
                      {isSelected && (
                        <div className="absolute top-0 right-0 w-6 h-6 bg-[#4A7C59] text-white flex items-center justify-center rounded-bl-xl animate-in slide-in-from-top-right">
                          <ShoppingBag size={10} />
                        </div>
                      )}
                    </button>
                  );
                })}
                <button
                  onClick={() => { setSelMode('custom'); setActiveBundleLabel(undefined); setIsCustomQty(true); }}
                  className={`p-4 rounded-2xl border-2 transition-all text-left relative overflow-hidden group ${
                    isCustomQty
                      ? 'border-[#4A7C59] bg-[#F0F7F0] shadow-md'
                      : 'border-[#E8EDE8] bg-white hover:border-[#4A7C59]/30'
                  }`}
                >
                  <p className={`font-black text-sm ${isCustomQty ? 'text-[#2C3E2E]' : 'text-[#6B7C6E]'}`}>Custom Amount</p>
                  <p className={`text-[10px] font-bold uppercase tracking-widest ${isCustomQty ? 'text-[#4A7C59]' : 'text-[#9BAD9B]'}`}>
                    Enter manually
                  </p>
                </button>
              </div>
            )}

            {(isCustomQty || bundles.length === 0) && (
              <div className="grid grid-cols-3 gap-3 animate-in slide-in-from-top-2 duration-300">
                <div className="col-span-2">
                  <input
                    type="number"
                    min={1}
                    max={maxStock}
                    value={String(qty)}
                    onChange={e => setQty(Math.max(1, Math.min(maxStock, Number(e.target.value || 1))))}
                    className="w-full px-4 py-3 border-2 border-[#E8EDE8] rounded-xl text-center text-lg font-black text-[#2C3E2E] placeholder-[#9BAD9B] focus:border-[#4A7C59] focus:ring-2 focus:ring-[#4A7C59]/20 transition-all outline-none"
                    placeholder="Qty"
                  />
                </div>
                <select
                  value={unit}
                  onChange={e => { setUnit(e.target.value); setActiveBundleLabel(undefined); }}
                  className="px-4 py-3 border-2 border-[#E8EDE8] rounded-xl font-black text-[#2C3E2E] focus:border-[#4A7C59] focus:ring-2 focus:ring-[#4A7C59]/20 transition-all outline-none bg-white"
                >
                  {unitOptions.map(u => (
                    <option key={u} value={u}>{getUnitDisplay(u)}</option>
                  ))}
                </select>
              </div>
            )}
            <p className="text-[#9BAD9B] text-xs font-bold">Max available: {displayQty(maxStock, defaultUnit, unit)}</p>
          </div>

          {/* Summary Card */}
          <div className="bg-[#F0F7F0] rounded-2xl border-2 border-[#D4E8D4] p-5">
            <div className="flex items-center justify-between mb-3">
              <span className="text-[#6B7C6E] font-bold text-sm">Estimated Total</span>
              {productPrice && (
                <span className="text-[#4A7C59] font-black text-2xl">₱{(productPrice * qty).toLocaleString()}</span>
              )}
            </div>
            <div className="pt-3 border-t border-[#D4E8D4]">
              <p className="text-[#9BAD9B] text-[10px] font-bold uppercase tracking-widest mb-2">Your message will be:</p>
              <div className="bg-white rounded-lg p-3 border border-[#E8EDE8]">
                <p className="text-[#2C3E2E] text-xs leading-relaxed font-medium">
                  <span className="text-[#4A7C59] font-black">Hi,</span> I'd like to order{' '}
                  <span className="font-black">
                    {activeBundleLabel ? `${qty} × ${activeBundleLabel}` : `${qty} ${unit}`}
                  </span>{' '}of <span className="font-bold">{productName}</span>. Is this available?
                </p>
              </div>
            </div>
          </div>

          {/* Action Buttons */}
          <div className="flex gap-3 pt-4">
            <button 
              onClick={onClose}
              className="flex-1 px-5 py-3 rounded-xl bg-white border-2 border-[#E8EDE8] text-[#2C3E2E] font-black hover:bg-[#F8FAF8] transition-all"
            >
              Cancel
            </button>
            <button 
              onClick={handleSend}
              disabled={sending}
              className="flex-1 px-5 py-3 rounded-xl bg-[#4A7C59] text-white font-black hover:bg-[#3D6B4A] disabled:opacity-60 transition-all flex items-center justify-center gap-2 shadow-lg shadow-[#4A7C59]/20"
            >
              <MessageSquare size={16} />
              {sending ? 'Sending…' : 'Send Inquiry'}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
