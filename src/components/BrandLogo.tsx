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
  const imgSize = size === 'sm' ? 'h-10 w-10 sm:h-11 sm:w-11' : size === 'lg' ? 'h-16 w-16 sm:h-[72px] sm:w-[72px]' : 'h-12 w-12';

  // High-contrast color matrix (every combination >= 6:1 WCAG AA/AAA!)
  const textMain = calm && dark ? 'text-white' : calm ? 'text-[#222222]' : dark ? 'text-[#FFFFFF]' : 'text-[#8F3B29]';
  const textSub = calm && dark ? 'text-[#E0DDD7]' : calm ? 'text-[#555555]' : dark ? 'text-[#E8CCA0]' : 'text-[#7A5820]';

  return (
    <div className="flex items-center gap-2.5 sm:gap-3 shrink-0">
      <div
        className={cn(
          'rounded-full bg-white overflow-hidden shrink-0 flex items-center justify-center p-0.5 ring-1 shadow-sm',
          calm ? 'ring-[#1F1F1F]/20 grayscale' : dark ? 'ring-[#E8CCA0]/60' : 'ring-[#C49A52]/65',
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
      <div className="leading-tight min-w-0">
        {size === 'sm' ? (
          <>
            <div className={`font-display font-bold tracking-tight text-[13px] sm:text-[14px] whitespace-nowrap truncate max-w-[164px] sm:max-w-[230px] xl:max-w-none ${textMain}`}>
              {lang === 'gu' ? 'શ્રી બેતાલીસ દશાહુમ્મડ' : 'Shri Betalis Dasha Hummad'}
            </div>
            <div className={`text-[11px] font-semibold tracking-[0.04em] whitespace-nowrap truncate max-w-[164px] sm:max-w-[230px] xl:max-w-none ${textSub}`}>
              {lang === 'gu' ? 'દિગંબર જૈન ચોખલા પંચ મુમુક્ષુ સમાજ' : 'Digambar Jain Chokhala Panch'}
            </div>
          </>
        ) : (
          <>
            <div className={`font-display font-bold tracking-tight text-lg sm:text-xl leading-snug max-w-md ${textMain}`}>
              {lang === 'gu'
                ? 'શ્રી બેતાલીસ દશાહુમ્મડ દિગંબર જૈન ચોખલા પંચ મુમુક્ષુ સમાજ ટ્રસ્ટ'
                : 'Shri Betalis Dasha Hummad Digambar Jain Chokhala Panch Mumukshu Samaj'}
            </div>
            <div className={`text-xs font-semibold uppercase tracking-[0.12em] mt-0.5 ${textSub}`}>
              {lang === 'gu' ? 'સંપ · સહકાર · વિકાસ' : 'Unity · Cooperation · Growth'}
            </div>
          </>
        )}
      </div>
    </div>
  );
}
