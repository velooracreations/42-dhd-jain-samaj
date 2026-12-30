export function HeritageMedallion({ lang = 'en' }: { lang?: 'en' | 'gu' }) {
  const topText = lang === 'gu' ? 'શ્રી બેતાલીસ દશા હુમ્મડ જૈન' : 'SHRI BETALIS DASHA HUMMAD';
  const bottomText = lang === 'gu' ? 'એકતા · સહકાર · વિકાસ' : 'UNITY · COOPERATION · GROWTH';

  return (
    <div
      className="relative inline-flex items-center justify-center rounded-full shadow-[0_10px_28px_rgba(139,58,43,0.14)]"
      aria-hidden="true"
    >
      <svg
        width="92"
        height="92"
        viewBox="0 0 124 124"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        className="h-20 w-20 sm:h-[92px] sm:w-[92px]"
      >
        <defs>
          <radialGradient id="goldCoin" cx="35%" cy="28%" r="72%">
            <stop offset="0%" stopColor="#FFF6DC" />
            <stop offset="38%" stopColor="#E7C88B" />
            <stop offset="72%" stopColor="#C28E36" />
            <stop offset="100%" stopColor="#8F6A22" />
          </radialGradient>
          <radialGradient id="coinInner" cx="50%" cy="35%" r="65%">
            <stop offset="0%" stopColor="#FFFFFF" />
            <stop offset="100%" stopColor="#ECE3D0" />
          </radialGradient>
          {/* Separate top & bottom upright arcs so BOTH read cleanly left-to-right! */}
          <path id="medTopArc" d="M 19,62 A 43,43 0 0,1 105,62" />
          <path id="medBottomArc" d="M 16,66 A 46,46 0 0,0 108,66" />
        </defs>

        <circle cx="62" cy="62" r="58" fill="url(#goldCoin)" stroke="#92400E" strokeWidth="1.5" />
        <circle cx="62" cy="62" r="53" fill="none" stroke="#FFF6DC" strokeOpacity="0.65" strokeWidth="1" />

        <text
          fill="#0F172A"
          fontSize={lang === 'gu' ? '8.4' : '7.4'}
          fontWeight="700"
          letterSpacing={lang === 'gu' ? '0.4' : '1.3'}
          fontFamily="Plus Jakarta Sans, Noto Sans Gujarati, sans-serif"
        >
          <textPath href="#medTopArc" startOffset="50%" textAnchor="middle">
            {topText}
          </textPath>
        </text>
        <text
          fill="#0F172A"
          fontSize={lang === 'gu' ? '7.8' : '6.6'}
          fontWeight="600"
          letterSpacing={lang === 'gu' ? '0.3' : '1.15'}
          fontFamily="Plus Jakarta Sans, Noto Sans Gujarati, sans-serif"
        >
          <textPath href="#medBottomArc" startOffset="50%" textAnchor="middle">
            {bottomText}
          </textPath>
        </text>

        <circle cx="62" cy="62" r="33" fill="url(#coinInner)" stroke="#9A742B" strokeWidth="1.4" />
        <circle cx="62" cy="62" r="29" fill="none" stroke="#C28E36" strokeWidth="0.9" strokeDasharray="2.5 2" />

        <path
          d="M62 41C56 49 50 55 50 63C50 69.5 55.2 74 62 74C68.8 74 74 69.5 74 63C74 55 68 49 62 41Z"
          stroke="#1E3A8A"
          strokeWidth="2"
          fill="rgba(197,150,67,0.22)"
        />
        <path d="M51 77.5H73" stroke="#8F6A22" strokeWidth="1.8" strokeLinecap="round" />
        <text
          x="62"
          y="66"
          textAnchor="middle"
          fontFamily="Plus Jakarta Sans, sans-serif"
          fontSize="16.5"
          fontWeight="700"
          fill="#1E3A8A"
        >
          42
        </text>
      </svg>
    </div>
  );
}

export function CrestOrb() {
  return (
    <span
      className="relative inline-flex h-11 w-11 shrink-0 items-center justify-center rounded-full shadow-[0_6px_16px_rgba(139,58,43,0.28)]"
      style={{
        background: 'radial-gradient(circle at 32% 28%, #E7C88B 0%, #172554 48%, #0F172A 100%)',
      }}
      aria-hidden="true"
    >
      <svg width="24" height="24" viewBox="0 0 32 32" fill="none" xmlns="http://www.w3.org/2000/svg">
        <path
          d="M16 5C12.5 11 8.5 15 8.5 20.5C8.5 24.6 11.8 27.5 16 27.5C20.2 27.5 23.5 24.6 23.5 20.5C23.5 15 19.5 11 16 5Z"
          stroke="#FFFFFF"
          strokeWidth="1.8"
          fill="rgba(255,255,255,0.18)"
        />
        <circle cx="16" cy="20" r="2.2" fill="#E7C88B" />
      </svg>
    </span>
  );
}
