export function HeroArt({ className = "" }: { className?: string }) {
  return (
    <svg viewBox="0 0 520 340" aria-hidden="true" className={className} fill="none">
      <path
        d="M20 300 C 140 300, 160 140, 280 170 S 440 60, 500 40"
        stroke="white"
        strokeOpacity=".4"
        strokeWidth="4"
        strokeDasharray="4 14"
        strokeLinecap="round"
      />
      <circle cx="20" cy="300" r="10" fill="white" />
      <circle cx="500" cy="40" r="10" fill="#f6b800" />
      <circle cx="500" cy="40" r="24" stroke="#f6b800" strokeOpacity=".4" strokeWidth="3" />
      <g transform="translate(180 92) rotate(-8)">
        <g className="float">
          <rect width="176" height="88" rx="18" fill="#f6b800" />
          <rect x="14" y="14" width="32" height="30" rx="6" fill="#06331f" />
          <rect x="54" y="14" width="32" height="30" rx="6" fill="#06331f" />
          <rect x="94" y="14" width="32" height="30" rx="6" fill="#06331f" />
          <rect x="134" y="14" width="28" height="42" rx="6" fill="#06331f" />
          <rect x="0" y="58" width="176" height="8" fill="#06331f" fillOpacity=".15" />
          <circle cx="44" cy="90" r="15" fill="#06331f" />
          <circle cx="44" cy="90" r="6" fill="white" />
          <circle cx="132" cy="90" r="15" fill="#06331f" />
          <circle cx="132" cy="90" r="6" fill="white" />
        </g>
      </g>
    </svg>
  );
}