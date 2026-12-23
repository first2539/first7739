import type { FestivalId } from '../types/store';

interface FestivalArtworkProps {
  festivalId: FestivalId;
  className?: string;
}

/**
 * Tasteful botanical/architectural decorative line illustrations placed gently
 * at corners of the hero frame so seasonal charm feels curated, never cluttered.
 */
export function FestivalCornerMotif({ festivalId, className = '' }: FestivalArtworkProps) {
  if (festivalId === 'newyear') {
    return (
      <svg
        viewBox="0 0 180 140"
        fill="none"
        aria-hidden="true"
        className={`pointer-events-none select-none ${className}`}
      >
        {/* Minimal pine branch */}
        <path
          d="M172 10C138 38 100 66 56 88"
          stroke="#164E3B"
          strokeWidth="1.6"
          strokeLinecap="round"
        />
        <g stroke="#164E3B" strokeWidth="1.2" strokeLinecap="round" opacity="0.82">
          <path d="M148 28L128 18M148 28L142 8M136 38L112 31M136 38L128 18" />
          <path d="M122 48L98 44M122 48L116 28M106 58L82 56M106 58L98 40" />
          <path d="M90 69L66 70M90 69L82 52M74 79L52 84M74 79L64 62" />
          <path d="M140 34L152 52M124 46L134 68M108 57L116 80M90 69L94 92" />
        </g>
        {/* Brushed brass geometric star ornaments */}
        <path
          d="M42 26L45 36L55 39L45 42L42 52L39 42L29 39L39 36L42 26Z"
          stroke="#B4843E"
          strokeWidth="1.4"
          fill="#B4843E"
          fillOpacity="0.16"
        />
        <path
          d="M122 92L124 98L130 100L124 102L122 108L120 102L114 100L120 98L122 92Z"
          stroke="#B4843E"
          strokeWidth="1.2"
          fill="#B4843E"
          fillOpacity="0.2"
        />
        <circle cx="88" cy="112" r="2.2" fill="#B4843E" opacity="0.65" />
        <circle cx="24" cy="70" r="1.8" fill="#164E3B" opacity="0.4" />
      </svg>
    );
  }

  if (festivalId === 'songkran') {
    return (
      <svg
        viewBox="0 0 180 140"
        fill="none"
        aria-hidden="true"
        className={`pointer-events-none select-none ${className}`}
      >
        {/* Water ripple arcs */}
        <path
          d="M28 118C52 102 82 102 106 118C130 134 156 128 176 114"
          stroke="#0E6BA8"
          strokeWidth="1.25"
          strokeLinecap="round"
          opacity="0.48"
        />
        <path
          d="M54 104C78 90 106 90 130 104C146 114 162 114 176 104"
          stroke="#3898C9"
          strokeWidth="1.25"
          strokeLinecap="round"
          opacity="0.55"
        />
        {/* Minimal lotus flower */}
        <g stroke="#0E6BA8" strokeWidth="1.4" strokeLinejoin="round">
          <path d="M128 24C118 42 118 62 128 76C138 62 138 42 128 24Z" fill="#ECF4FA" fillOpacity="0.85" />
          <path d="M128 76C110 70 98 54 100 34C114 44 122 58 128 76Z" fill="#ECF4FA" fillOpacity="0.6" />
          <path d="M128 76C146 70 158 54 156 34C142 44 134 58 128 76Z" fill="#ECF4FA" fillOpacity="0.6" />
        </g>
        {/* Delicate rain/water droplets */}
        <path
          d="M66 28C66 28 58 40 58 45C58 49.4 61.6 53 66 53C70.4 53 74 49.4 74 45C74 40 66 28 66 28Z"
          stroke="#0E6BA8"
          strokeWidth="1.25"
          fill="#3898C9"
          fillOpacity="0.16"
        />
        <circle cx="88" cy="64" r="2.2" fill="#3898C9" opacity="0.65" />
      </svg>
    );
  }

  if (festivalId === 'loykrathong') {
    return (
      <svg
        viewBox="0 0 180 140"
        fill="none"
        aria-hidden="true"
        className={`pointer-events-none select-none ${className}`}
      >
        {/* Crescent moon */}
        <path
          d="M140 24C126 24 114 35 114 49C114 63 126 74 140 74C131 68 127 59 127 49C127 39 131 30 140 24Z"
          stroke="#C87D20"
          strokeWidth="1.4"
          fill="#C87D20"
          fillOpacity="0.18"
        />
        {/* Floating sky lanterns */}
        <g transform="translate(64, 34)">
          <rect x="0" y="0" width="22" height="28" rx="6" stroke="#23315C" strokeWidth="1.3" fill="#C87D20" fillOpacity="0.22" />
          <line x1="6" y1="28" x2="16" y2="28" stroke="#C87D20" strokeWidth="1.6" />
          <circle cx="11" cy="22" r="2.5" fill="#C87D20" opacity="0.7" />
        </g>
        <g transform="translate(106, 78)">
          <rect x="0" y="0" width="16" height="20" rx="4.5" stroke="#23315C" strokeWidth="1.2" fill="#C87D20" fillOpacity="0.18" />
          <line x1="4" y1="20" x2="12" y2="20" stroke="#C87D20" strokeWidth="1.4" />
        </g>
        <path d="M22 118H166" stroke="#23315C" strokeWidth="1" opacity="0.3" />
        <path d="M46 126H142" stroke="#C87D20" strokeWidth="1" opacity="0.45" />
      </svg>
    );
  }

  if (festivalId === 'halloween') {
    return (
      <svg
        viewBox="0 0 180 140"
        fill="none"
        aria-hidden="true"
        className={`pointer-events-none select-none ${className}`}
      >
        {/* Minimal autumn oak branch & leaves */}
        <path
          d="M168 14C138 36 102 62 60 88"
          stroke="#322A28"
          strokeWidth="1.5"
          strokeLinecap="round"
        />
        <path
          d="M132 39C126 26 112 22 104 28C110 38 118 44 132 39Z"
          stroke="#A94425"
          strokeWidth="1.3"
          fill="#A94425"
          fillOpacity="0.2"
        />
        <path
          d="M104 60C114 70 116 84 106 94C96 86 96 72 104 60Z"
          stroke="#322A28"
          strokeWidth="1.25"
          fill="#A94425"
          fillOpacity="0.14"
        />
        <path
          d="M78 76C68 62 54 60 44 68C52 78 62 84 78 76Z"
          stroke="#A94425"
          strokeWidth="1.3"
          fill="#A94425"
          fillOpacity="0.18"
        />
        {/* Clean geometric crescent */}
        <circle cx="142" cy="96" r="14" stroke="#322A28" strokeWidth="1.2" opacity="0.35" />
        <circle cx="146" cy="92" r="10" fill="#A94425" fillOpacity="0.12" />
      </svg>
    );
  }

  return (
    <svg
      viewBox="0 0 180 140"
      fill="none"
      aria-hidden="true"
      className={`pointer-events-none select-none ${className}`}
    >
      <path d="M24 24H156M24 56H156M24 88H156" stroke="#141518" strokeWidth="0.75" opacity="0.12" />
      <path d="M56 16V124M104 16V124M152 16V124" stroke="#141518" strokeWidth="0.75" opacity="0.12" />
      <circle cx="104" cy="56" r="24" stroke="#141518" strokeWidth="1" opacity="0.22" />
      <circle cx="104" cy="56" r="3" fill="#141518" opacity="0.32" />
    </svg>
  );
}

/**
 * Full landscape illustration card for the Festival Edition Showcase section.
 */
export function FestivalShowcaseArt({ festivalId, className = '' }: FestivalArtworkProps) {
  if (festivalId === 'newyear') {
    return (
      <svg
        viewBox="0 0 560 320"
        fill="none"
        role="img"
        aria-label="ภาพประกอบเทศกาลคริสต์มาสและปีใหม่"
        className={`w-full h-full ${className}`}
      >
        <rect width="560" height="320" fill="#133A2D" />
        <circle cx="430" cy="74" r="110" fill="#1B4D3C" />
        <circle cx="110" cy="280" r="130" fill="#174435" />
        {/* Architectural pine silhouettes */}
        <g stroke="#B4843E" strokeWidth="1.2" opacity="0.7">
          <path d="M120 250L168 128L216 250H120Z" fill="#0F2E24" />
          <path d="M168 128V266" />
          <path d="M140 202H196M152 170H184" />
        </g>
        <g stroke="#D9B77A" strokeWidth="1.4">
          <path d="M210 264L276 82L342 264H210Z" fill="#164E3B" />
          <path d="M276 82V278" />
          <path d="M236 212H316M250 172H302M262 132H290" />
          {/* Star topper */}
          <path
            d="M276 52L281 67L296 72L281 77L276 92L271 77L256 72L271 67L276 52Z"
            fill="#D9B77A"
          />
        </g>
        <g stroke="#B4843E" strokeWidth="1.2" opacity="0.7">
          <path d="M350 250L392 146L434 250H350Z" fill="#0F2E24" />
          <path d="M392 146V266" />
          <path d="M368 206H416M378 176H406" />
        </g>
        {/* Minimal snow / brass dots */}
        <circle cx="96" cy="84" r="3" fill="#D9B77A" opacity="0.8" />
        <circle cx="176" cy="64" r="2" fill="#ECF3F0" opacity="0.55" />
        <circle cx="388" cy="78" r="2.5" fill="#ECF3F0" opacity="0.6" />
        <circle cx="468" cy="134" r="3.5" fill="#D9B77A" opacity="0.75" />
        <circle cx="486" cy="212" r="2" fill="#ECF3F0" opacity="0.5" />
        <line x1="64" y1="266" x2="496" y2="266" stroke="#D9B77A" strokeWidth="1" opacity="0.45" />
      </svg>
    );
  }

  if (festivalId === 'songkran') {
    return (
      <svg
        viewBox="0 0 560 320"
        fill="none"
        role="img"
        aria-label="ภาพประกอบเทศกาลสงกรานต์"
        className={`w-full h-full ${className}`}
      >
        <rect width="560" height="320" fill="#0E568A" />
        <circle cx="420" cy="86" r="88" fill="#1C72AC" />
        {/* Concentric water ripples */}
        <g stroke="#9AD2F0" strokeWidth="1.2" opacity="0.45">
          <ellipse cx="280" cy="238" rx="188" ry="38" />
          <ellipse cx="280" cy="238" rx="138" ry="26" />
          <ellipse cx="280" cy="238" rx="88" ry="16" />
        </g>
        {/* Lotus centerpiece */}
        <g transform="translate(280, 198)" stroke="#FFFFFF" strokeWidth="1.5" strokeLinejoin="round">
          <path d="M0 -98C-24 -64 -24 -22 0 0C24 -22 24 -64 0 -98Z" fill="#ECF4FA" fillOpacity="0.95" />
          <path d="M0 0C-36 -14 -58 -44 -54 -84C-26 -64 -10 -34 0 0Z" fill="#D2E9F7" fillOpacity="0.9" />
          <path d="M0 0C36 -14 58 -44 54 -84C26 -64 10 -34 0 0Z" fill="#D2E9F7" fillOpacity="0.9" />
          <path d="M0 0C-54 -4 -86 -26 -96 -60C-58 -52 -24 -30 0 0Z" fill="#9FD0EE" fillOpacity="0.72" />
          <path d="M0 0C54 -4 86 -26 96 -60C58 -52 24 -30 0 0Z" fill="#9FD0EE" fillOpacity="0.72" />
          <ellipse cx="0" cy="18" rx="82" ry="12" fill="#0B4772" stroke="#9AD2F0" strokeWidth="1.2" />
        </g>
        {/* Floating water droplets */}
        <path d="M126 92C126 92 114 110 114 118C114 124.6 119.4 130 126 130C132.6 130 138 124.6 138 118C138 110 126 92 126 92Z" fill="#9FD0EE" fillOpacity="0.65" />
        <path d="M438 128C438 128 429 142 429 148C429 153 433 157 438 157C443 157 447 153 447 148C447 142 438 128 438 128Z" fill="#ECF4FA" fillOpacity="0.75" />
      </svg>
    );
  }

  if (festivalId === 'loykrathong') {
    return (
      <svg
        viewBox="0 0 560 320"
        fill="none"
        role="img"
        aria-label="ภาพประกอบเทศกาลลอยกระทง"
        className={`w-full h-full ${className}`}
      >
        <rect width="560" height="320" fill="#1B2547" />
        {/* Moon */}
        <circle cx="430" cy="84" r="34" fill="#F2D29B" opacity="0.92" />
        <circle cx="430" cy="84" r="56" stroke="#F2D29B" strokeWidth="1" opacity="0.22" />
        {/* Rising lanterns */}
        <g>
          <rect x="122" y="96" width="38" height="48" rx="10" fill="#D98B2B" />
          <ellipse cx="141" cy="134" rx="10" ry="5" fill="#F9DCA4" />
          <rect x="242" y="54" width="48" height="62" rx="12" fill="#E39D3E" />
          <ellipse cx="266" cy="102" rx="13" ry="6" fill="#FBE5B7" />
          <rect x="336" y="132" width="30" height="38" rx="8" fill="#C87D20" />
          <ellipse cx="351" cy="162" rx="8" ry="4" fill="#F6D59A" />
        </g>
        {/* Horizon & water reflections */}
        <line x1="0" y1="226" x2="560" y2="226" stroke="#7E91C2" strokeWidth="1" opacity="0.4" />
        <rect x="0" y="226" width="560" height="94" fill="#141C36" />
        {/* Floating krathong silhouette */}
        <g transform="translate(266, 232)">
          <path d="M-46 0H46L34 20H-34L-46 0Z" fill="#2A3A6A" stroke="#C87D20" strokeWidth="1.2" />
          <path d="M-28 0L-16 -20L0 0L16 -20L28 0" fill="#32467F" stroke="#F2D29B" strokeWidth="1.1" />
          <line x1="0" y1="0" x2="0" y2="-28" stroke="#FBE5B7" strokeWidth="2" />
          <path d="M0 -40C-5 -32 -5 -27 0 -25C5 -27 5 -32 0 -40Z" fill="#F2B84B" />
        </g>
        {/* Reflection bars */}
        <line x1="228" y1="266" x2="304" y2="266" stroke="#E39D3E" strokeWidth="1.8" opacity="0.45" />
        <line x1="244" y1="280" x2="288" y2="280" stroke="#F2D29B" strokeWidth="1.4" opacity="0.35" />
        <line x1="126" y1="252" x2="156" y2="252" stroke="#D98B2B" strokeWidth="1.2" opacity="0.3" />
        <line x1="406" y1="246" x2="454" y2="246" stroke="#F2D29B" strokeWidth="1.5" opacity="0.38" />
      </svg>
    );
  }

  if (festivalId === 'halloween') {
    return (
      <svg
        viewBox="0 0 560 320"
        fill="none"
        role="img"
        aria-label="ภาพประกอบเทศกาลฮาโลวีนและฤดูใบไม้ร่วง"
        className={`w-full h-full ${className}`}
      >
        <rect width="560" height="320" fill="#1F1B1A" />
        {/* Large soft harvest moon */}
        <circle cx="280" cy="148" r="96" fill="#A94425" opacity="0.9" />
        <circle cx="280" cy="148" r="120" stroke="#D97A54" strokeWidth="1" opacity="0.28" />
        {/* Architectural hillside & bare branch silhouette */}
        <path d="M0 248C140 206 250 226 350 210C430 198 500 212 560 230V320H0V248Z" fill="#151211" />
        <path d="M84 228C118 176 156 146 218 124M148 164L126 126M178 142L204 102M162 152L198 166" stroke="#151211" strokeWidth="2.4" strokeLinecap="round" />
        {/* Minimal autumn leaves */}
        <path d="M388 94C406 86 426 98 424 116C404 120 388 110 388 94Z" fill="#D97A54" opacity="0.82" />
        <path d="M138 78C152 68 172 74 174 90C158 96 142 90 138 78Z" fill="#D97A54" opacity="0.58" />
        <circle cx="436" cy="176" r="3" fill="#F2D7C9" opacity="0.55" />
        <circle cx="116" cy="128" r="2.5" fill="#F2D7C9" opacity="0.45" />
      </svg>
    );
  }

  return (
    <svg
      viewBox="0 0 560 320"
      fill="none"
      role="img"
      aria-label="ภาพประกอบเรขาคณิตโหมดสตูดิโอปกติ"
      className={`w-full h-full ${className}`}
    >
      <rect width="560" height="320" fill="#EAECEF" />
      <g stroke="#141518" strokeWidth="0.75" opacity="0.12">
        <line x1="0" y1="80" x2="560" y2="80" />
        <line x1="0" y1="160" x2="560" y2="160" />
        <line x1="0" y1="240" x2="560" y2="240" />
        <line x1="140" y1="0" x2="140" y2="320" />
        <line x1="280" y1="0" x2="280" y2="320" />
        <line x1="420" y1="0" x2="420" y2="320" />
      </g>
      <circle cx="280" cy="160" r="88" stroke="#141518" strokeWidth="1.2" opacity="0.35" />
      <circle cx="280" cy="160" r="46" fill="#141518" fillOpacity="0.06" stroke="#141518" strokeWidth="1" />
      <rect x="234" y="114" width="92" height="92" stroke="#141518" strokeWidth="1" opacity="0.28" />
    </svg>
  );
}
