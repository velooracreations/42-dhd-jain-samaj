import { useApp } from '@/context/AppContext';
import { cn } from '@/lib/utils';

export function BrandLogo({
  calm = false,
  dark = false,
  size = 'md',
}: {
  calm?: boolean;
  dark?: boolean;
  size?: 'sm' | 'md' | 'lg';
}) {
  const { lang } = useApp();
  const imgSize = size === 'sm' ? 'h-8 w-8 sm:h-9 sm:w-9' : size === 'lg' ? 'h-16 w-16 sm:h-[72px] sm:w-[72px]' : 'h-12 w-12';

  // High-contrast color matrix (every combination >= 6:1 WCAG AA/AAA!)
  const textMain = calm && dark ? 'text-white' : calm ? 'text-[#222222]' : dark ? 'text-[#FFFFFF]' : 'text-[#1E3A8A]';
  const textSub = calm && dark ? 'text-[#E0DDD7]' : calm ? 'text-[#555555]' : dark ? 'text-[#E7C88B]' : 'text-[#92400E]';

  return (
    <div className="flex items-center gap-2.5 sm:gap-3 shrink-0">
      <div
        className={cn(
          'rounded-full bg-white overflow-hidden shrink-0 flex items-center justify-center p-0.5 ring-1 shadow-sm',
          calm ? 'ring-[#1F1F1F]/20 grayscale' : dark ? 'ring-[#E7C88B]/60' : 'ring-[#C28E36]/65',
          imgSize
        )}
      >
        <img
          src="/images/trust-seal.png"
          alt="Official seal of Shri Betalis Dasha Hummad Digambar Jain Chokhala Panch Mumukshu Samaj Trust"
          className="h-full w-full object-contain"
          loading="eager"
          decoding="async"
        />
      </div>
      <div className="min-w-0">
        {size === 'sm' ? (
          <>
            <div className={`font-display font-bold tracking-tight text-[12px] sm:text-[13px] leading-[1.2] whitespace-nowrap ${textMain}`}>
              {lang === 'gu' ? 'શ્રી બેતાલીસ દશાહુમ્મડ' : 'Shri Betalis Dasha Hummad'}
            </div>
            <div className={`text-[10.5px] sm:text-[11px] font-medium tracking-[0.02em] leading-[1.2] whitespace-nowrap ${textSub}`}>
              {lang === 'gu' ? 'દિ. જૈન ચોખલા પંચ મુમુક્ષુ સમાજ' : 'Digambar Jain Chokhala Panch'}
            </div>
          </>
        ) : (
          <>
            <div className={`font-display font-bold tracking-tight text-lg sm:text-xl leading-[1.35] max-w-md ${textMain}`}>
              {lang === 'gu'
                ? 'શ્રી બેતાલીસ દશાહુમ્મડ દિગંબર જૈન ચોખલા પંચ મુમુક્ષુ સમાજ ટ્રસ્ટ'
                : 'Shri Betalis Dasha Hummad Digambar Jain Chokhala Panch Mumukshu Samaj'}
            </div>
            <div className={`text-xs font-semibold uppercase tracking-[0.12em] mt-1 ${textSub}`}>
              {lang === 'gu' ? 'સંપ · સહકાર · વિકાસ' : 'Unity · Cooperation · Growth'}
            </div>
          </>
        )}
      </div>
    </div>
  );
}
