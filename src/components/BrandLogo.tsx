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
  const imgSize = size === 'sm' ? 'h-9 w-9 sm:h-10 sm:w-10' : size === 'lg' ? 'h-14 w-14 sm:h-16 sm:w-16' : 'h-11 w-11';

  // High-contrast color matrix (every combination >= 6:1 WCAG AA/AAA!)
  const textMain = calm && dark ? 'text-white' : calm ? 'text-[#374151]' : dark ? 'text-[#FFFFFF]' : 'text-[#263B8C]';
  const textSub = calm && dark ? 'text-[#E0DDD7]' : calm ? 'text-[#555555]' : dark ? 'text-[#E7C88B]' : 'text-[#92400E]';

  return (
    <div className="flex items-center gap-2.5 sm:gap-3 shrink-0">
      <div
        className={cn(
          'rounded-xl bg-white overflow-hidden shrink-0 flex items-center justify-center p-0.5 ring-1 shadow-sm',
          calm ? 'ring-[#6B7280]/20 grayscale' : dark ? 'ring-[#E7C88B]/60' : 'ring-[#C28E36]/45',
          imgSize
        )}
      >
        <img
          src="/images/trust-seal.png?v=2026"
          alt="Official logo of Shri Betalis Dasha Hummad Digambar Jain Chokhala Panch Mumukshu Samaj Trust"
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
            <div className={`text-[10px] sm:text-[10.5px] font-medium tracking-[0.01em] leading-[1.2] whitespace-nowrap ${textSub}`}>
              {lang === 'gu' ? (
                'દિ. જૈન ચોખલા પંચ મુમુક્ષુ સમાજ'
              ) : (
                <>
                  <span className="sm:hidden">Digambar Jain Chokhala Panch</span>
                  <span className="hidden sm:inline">Digambar Jain Chokhala Panch Mumukshu Samaj</span>
                </>
              )}
            </div>
          </>
        ) : (
          <>
            <div className={`font-display font-bold tracking-tight text-sm sm:text-base leading-[1.32] max-w-md ${textMain}`}>
              {lang === 'gu'
                ? 'શ્રી બેતાલીસ દશાહુમ્મડ દિગંબર જૈન ચોખલા પંચ મુમુક્ષુ સમાજ ટ્રસ્ટ'
                : 'Shri Betalis Dasha Hummad Digambar Jain Chokhala Panch Mumukshu Samaj'}
            </div>
            <div className={`text-[11px] font-semibold uppercase tracking-[0.12em] mt-0.5 ${textSub}`}>
              {lang === 'gu' ? 'સંપ · સહકાર · વિકાસ' : 'Unity · Cooperation · Growth'}
            </div>
          </>
        )}
      </div>
    </div>
  );
}
