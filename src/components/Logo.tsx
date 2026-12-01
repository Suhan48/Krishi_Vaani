import React from 'react';

interface LogoProps {
  size?: 'sm' | 'md' | 'lg';
  showTagline?: boolean;
}

const Logo: React.FC<LogoProps> = ({ size = 'md', showTagline = false }) => {
  const sizes = {
    sm: { icon: 28, title: 'text-lg', tagline: 'text-xs' },
    md: { icon: 36, title: 'text-2xl', tagline: 'text-sm' },
    lg: { icon: 52, title: 'text-4xl', tagline: 'text-base' },
  };
  const s = sizes[size];

  return (
    <div className="flex items-center gap-2">
      {/* Logo Icon: Leaf + Wave + AI dot */}
      <svg width={s.icon} height={s.icon} viewBox="0 0 48 48" fill="none">
        {/* Leaf */}
        <path d="M24 4 C14 4 6 14 6 24 C6 34 14 44 24 44 C34 44 42 34 42 24 C42 14 34 4 24 4Z" fill="#166534" opacity="0.15"/>
        <path d="M24 8 C16 8 10 16 10 24 C18 24 26 20 30 14 C27 10 24 8 24 8Z" fill="#16a34a"/>
        <path d="M24 8 C24 8 26 18 22 28 C20 34 16 38 10 40 C14 42 20 44 24 44 C32 44 38 36 38 28 C38 18 32 10 24 8Z" fill="#22c55e"/>
        {/* Sound waves */}
        <path d="M32 18 Q36 24 32 30" stroke="#15803d" strokeWidth="2.5" strokeLinecap="round" fill="none"/>
        <path d="M35 15 Q41 24 35 33" stroke="#86efac" strokeWidth="2" strokeLinecap="round" fill="none"/>
        {/* AI dot */}
        <circle cx="18" cy="24" r="3" fill="#fff"/>
        <circle cx="18" cy="24" r="1.5" fill="#15803d"/>
      </svg>
      <div>
        <div className={`${s.title} font-black text-green-800 leading-none tracking-tight`}>
          KRISHI<span className="text-green-500">-</span>VAANI
        </div>
        {showTagline && (
          <div className={`${s.tagline} text-green-600 font-medium mt-0.5`}>
            Smart Pest Detection. Early Farmer Alerts.
          </div>
        )}
      </div>
    </div>
  );
};

export default Logo;
