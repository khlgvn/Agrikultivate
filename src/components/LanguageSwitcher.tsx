import { useEffect, useRef, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { Check, Globe } from 'lucide-react';

export function LanguageSwitcher() {
  const { i18n, t } = useTranslation();
  const [isOpen, setIsOpen] = useState(false);
  const containerRef = useRef<HTMLDivElement | null>(null);

  const rawLang = (i18n.resolvedLanguage || i18n.language || 'en').split('-')[0];
  const normalizedLang = rawLang === 'tl' ? 'fil' : rawLang;

  const languages = [
    { code: 'en', label: t('language.english'), short: 'EN' },
    { code: 'ceb', label: t('language.cebuano'), short: 'CEB' },
    { code: 'fil', label: t('language.filipino'), short: 'FIL' },
  ];

  const activeLanguage = languages.find(lang => lang.code === normalizedLang) || languages[0];

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (containerRef.current && !containerRef.current.contains(event.target as Node)) {
        setIsOpen(false);
      }
    };

    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const handleSelect = async (code: string) => {
  localStorage.setItem('agrikultivate_lang', code);
  await i18n.changeLanguage(code);
  setIsOpen(false);
};

  return (
    <div ref={containerRef} className="relative">
      <button
        type="button"
        onClick={() => setIsOpen(open => !open)}
        aria-haspopup="listbox"
        aria-expanded={isOpen}
        aria-label="Select language"
        className="w-9 h-9 rounded-xl bg-[#F8FBF8] border-2 border-[#E8EDE8] flex items-center justify-center hover:bg-[#F0F7F0] hover:border-[#4A7C59] transition-all group active:scale-95 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#4A7C59]/30"
      >
        <Globe size={16} className="text-[#9BAD9B] group-hover:text-[#4A7C59] transition-colors" />
      </button>

      <div
        role="listbox"
        aria-label="Language options"
        aria-hidden={!isOpen}
        className={`absolute right-0 mt-2 w-48 rounded-2xl bg-white border-2 border-[#E8EDE8] shadow-lg z-[999] divide-y divide-[#E8EDE8] transition-all duration-200 origin-top-right ${
          isOpen
            ? 'opacity-100 scale-100 translate-y-0 pointer-events-auto'
            : 'opacity-0 scale-95 -translate-y-1 pointer-events-none'
        }`}
      >
        {languages.map(({ code, label, short }) => {
          const isActive = code === activeLanguage.code;
          return (
            <button
              key={code}
              type="button"
              role="option"
              aria-selected={isActive}
              onClick={() => handleSelect(code)}
              className={`w-full flex items-center gap-2 px-4 py-3 text-left text-[13px] font-bold cursor-pointer transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-[#4A7C59]/30 ${
                isActive
                  ? 'bg-[#F0F7F0] text-[#2C3E2E]'
                  : 'text-[#6B7C6E] hover:bg-[#F8FBF8]'
              }`}
            >
              <span className="w-9 text-[10px] font-black text-[#4A7C59] tracking-widest">{short}</span>
              <span className="flex-1">{label}</span>
              {isActive && <Check size={14} className="text-[#4A7C59]" />}
            </button>
          );
        })}
      </div>
    </div>
  );
}
