export function HeritageMedallion({ lang = 'en' }: { lang?: 'en' | 'gu' }) {
  const ringText =
    lang === 'gu'
      ? ' • ૪૨ દ.હુ. જૈન ચોખલા પંચ • એકતા સહકાર વિકાસ '
      : ' • 42 DHD JAIN CHOKHLA PANCH • UNITY & HERITAGE ';

  return (
    <div
      className="relative inline-flex items-center justify-center rounded-full shadow-[0_10px_28px_rgba(23,65,60,0.14)]"
      aria-hidden="true"
    >
      <svg
        width="88"
        height="88"
        viewBox="0 0 120 120"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        className="h-20 w-20 sm:h-[88px] sm:w-[88px]"
      >
        <defs>
          <radialGradient id="goldCoin" cx="35%" cy="28%" r="72%">
            <stop offset="0%" stopColor="#FFF6DC" />
            <stop offset="38%" stopColor="#E6CE97" />
            <stop offset="72%" stopColor="#B98B3E" />
            <stop offset="100%" stopColor="#8F6A22" />
          </radialGradient>
          <radialGradient id="coinInner" cx="50%" cy="35%" r="65%">
            <stop offset="0%" stopColor="#FCFAF5" />
            <stop offset="100%" stopColor="#ECE3D0" />
          </radialGradient>
          <path
            id="medallionRingPath"
            d="M 60,60 m -43,0 a 43,43 0 1,1 86,0 a 43,43 0 1,1 -86,0"
          />
        </defs>

        {/* Outer brushed metallic coin rim */}
        <circle cx="60" cy="60" r="56" fill="url(#goldCoin)" stroke="#6F511C" strokeWidth="1.5" />
        <circle cx="60" cy="60" r="51" fill="none" stroke="#FFF6DC" strokeOpacity="0.65" strokeWidth="1" />

        {/* Engraved circular ring text */}
        <text
          fill="#0F2E2A"
          fontSize="8.1"
          fontWeight="700"
          letterSpacing="1.15"
          fontFamily="Inter, Noto Sans Gujarati, sans-serif"
        >
          <textPath href="#medallionRingPath" startOffset="0%">
            {ringText}
          </textPath>
        </text>

        {/* Inner ivory seal */}
        <circle cx="60" cy="60" r="33" fill="url(#coinInner)" stroke="#9A742B" strokeWidth="1.4" />
        <circle cx="60" cy="60" r="29" fill="none" stroke="#B98B3E" strokeWidth="0.9" strokeDasharray="2.5 2" />

        {/* Minimalist Jain lotus/arch & 42 mark */}
        <path
          d="M60 39C54 47 48 53 48 61C48 67.5 53.2 72 60 72C66.8 72 72 67.5 72 61C72 53 66 47 60 39Z"
          stroke="#17413C"
          strokeWidth="2"
          fill="rgba(185,139,62,0.22)"
        />
        <path d="M49 75.5H71" stroke="#8F6A22" strokeWidth="1.8" strokeLinecap="round" />
        <text
          x="60"
          y="64"
          textAnchor="middle"
          fontFamily="Fraunces, Georgia, serif"
          fontSize="16.5"
          fontWeight="700"
          fill="#17413C"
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
      className="relative inline-flex h-11 w-11 shrink-0 items-center justify-center rounded-full shadow-[0_6px_16px_rgba(23,65,60,0.28)]"
      style={{
        background: 'radial-gradient(circle at 32% 28%, #E6CE97 0%, #2A615A 48%, #0F2E2A 100%)',
      }}
      aria-hidden="true"
    >
      <svg width="24" height="24" viewBox="0 0 32 32" fill="none" xmlns="http://www.w3.org/2000/svg">
        <path
          d="M16 5C12.5 11 8.5 15 8.5 20.5C8.5 24.6 11.8 27.5 16 27.5C20.2 27.5 23.5 24.6 23.5 20.5C23.5 15 19.5 11 16 5Z"
          stroke="#FCFAF5"
          strokeWidth="1.8"
          fill="rgba(250,247,240,0.18)"
        />
        <circle cx="16" cy="20" r="2.2" fill="#E6CE97" />
      </svg>
    </span>
  );
}
