import { useApp } from '@/context/AppContext';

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
  const dim = size === 'sm' ? 36 : size === 'lg' ? 52 : 42;

  // High-contrast color matrix (every combination >= 6:1 WCAG AA/AAA!)
  const ringColor = calm && dark ? '#D4D1CC' : calm ? '#3F3F3F' : '#C49A45';
  const fillColor = calm && dark ? '#FFFFFF' : calm ? '#222222' : dark ? '#FAF7F0' : '#641E32';
  const textMain = calm && dark ? 'text-white' : calm ? 'text-[#222222]' : dark ? 'text-[#FAF7F0]' : 'text-[#641E32]';
  const textSub = calm && dark ? 'text-[#E0DDD7]' : calm ? 'text-[#555555]' : dark ? 'text-[#DFC27E]' : 'text-[#7A5B1F]';

  return (
    <div className="flex items-center gap-3 shrink-0">
      <svg
        width={dim}
        height={dim}
        viewBox="0 0 64 64"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        aria-hidden="true"
        className="shrink-0"
      >
        <circle cx="32" cy="32" r="29" stroke={ringColor} strokeWidth="2.2" />
        <circle cx="32" cy="32" r="24" stroke={ringColor} strokeWidth="0.9" strokeDasharray="3 2" />
        <path
          d="M32 13C27 21 21 26 21 34C21 40.5 25.9 45 32 45C38.1 45 43 40.5 43 34C43 26 37 21 32 13Z"
          stroke={fillColor}
          strokeWidth="2"
          fill={calm && dark ? 'rgba(255,255,255,0.1)' : calm ? 'rgba(34,34,34,0.06)' : 'rgba(196,154,69,0.16)'}
        />
        <path d="M23 48H41" stroke={ringColor} strokeWidth="2" strokeLinecap="round" />
        <text
          x="32"
          y="37"
          textAnchor="middle"
          fontFamily="Cormorant Garamond, Georgia, serif"
          fontSize="16"
          fontWeight="700"
          fill={fillColor}
        >
          42
        </text>
      </svg>
      <div className="leading-tight">
        <div className={`font-display font-bold tracking-tight ${size === 'sm' ? 'text-base' : 'text-lg sm:text-xl'} ${textMain}`}>
          {lang === 'gu' ? '૪૨ દ.હુ. જૈન સમાજ' : '42 DHD Jain Samaj'}
        </div>
        <div className={`text-[10px] sm:text-[11px] font-semibold uppercase tracking-[0.16em] ${textSub}`}>
          {lang === 'gu' ? 'ચોખલા પંચ' : 'Chokhla Panch'}
        </div>
      </div>
    </div>
  );
}
