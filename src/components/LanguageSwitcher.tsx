import { useTranslation } from 'react-i18next';
import { Globe } from 'lucide-react';

/**
 * A compact, animated language toggle button.
 * Sits inline in any header / sidebar.
 */
export function LanguageSwitcher() {
  const { i18n } = useTranslation();
  const isCeb = i18n.language === 'ceb';

  const toggle = () => {
    const next = isCeb ? 'en' : 'ceb';
    i18n.changeLanguage(next);
  };

  return (
    <button
      onClick={toggle}
      title={isCeb ? 'Switch to English' : 'Pag-usab sa Cebuano'}
      aria-label="Toggle language"
      className="
        flex items-center gap-2 px-3 py-2 rounded-xl
        bg-white border-2 border-[#D4E8D4]
        text-[#4A7C59] text-xs font-bold
        hover:border-[#4A7C59] hover:bg-[#F0F7F0]
        active:scale-95
        transition-all duration-200
        select-none
        focus:outline-none focus:ring-2 focus:ring-[#4A7C59]/30
      "
    >
      <Globe size={14} className="shrink-0" />
      {/* Animated label */}
      <span className="relative overflow-hidden h-4 flex items-center">
        <span
          className="transition-all duration-300 ease-in-out whitespace-nowrap"
          style={{ transform: isCeb ? 'translateY(0)' : 'translateY(0)' }}
        >
          {isCeb ? 'CEB' : 'EN'}
        </span>
      </span>
      {/* Visual slider pill */}
      <span className="flex items-center gap-0.5 bg-[#F0F7F0] rounded-full px-1 py-0.5 border border-[#D4E8D4]">
        <span
          className={`w-4 h-4 rounded-full text-[9px] font-black flex items-center justify-center transition-all duration-300 ${
            !isCeb
              ? 'bg-[#4A7C59] text-white shadow-sm'
              : 'text-[#9BAD9B]'
          }`}
        >
          EN
        </span>
        <span
          className={`w-4 h-4 rounded-full text-[9px] font-black flex items-center justify-center transition-all duration-300 ${
            isCeb
              ? 'bg-[#4A7C59] text-white shadow-sm'
              : 'text-[#9BAD9B]'
          }`}
        >
          CB
        </span>
      </span>
    </button>
  );
}
