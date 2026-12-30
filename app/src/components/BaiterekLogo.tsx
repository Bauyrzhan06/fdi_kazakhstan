import React from 'react';

export const BaiterekLogo: React.FC<{ className?: string }> = ({ className = 'w-9 h-9' }) => (
  <svg
    viewBox="0 0 44 44"
    fill="none"
    xmlns="http://www.w3.org/2000/svg"
    className={className}
    aria-label="Baiterek FDI Intelligence Hub Logo"
  >
    <rect width="44" height="44" rx="11" fill="#0B2545" />
    {/* Subtle vertical grid lines */}
    <path d="M22 36V19" stroke="#159A7F" strokeWidth="2.2" strokeLinecap="round" />
    {/* Stylized Baiterek cradling branches */}
    <path
      d="M16 36C18.5 31 19 25 14 19.5C12.5 17.8 12.2 15.5 13.5 13.5"
      stroke="#E2E8F0"
      strokeWidth="1.9"
      strokeLinecap="round"
    />
    <path
      d="M28 36C25.5 31 25 25 30 19.5C31.5 17.8 31.8 15.5 30.5 13.5"
      stroke="#E2E8F0"
      strokeWidth="1.9"
      strokeLinecap="round"
    />
    <path
      d="M19 36C20.5 31 20.5 25 17.2 20.2"
      stroke="#94A3B8"
      strokeWidth="1.5"
      strokeLinecap="round"
    />
    <path
      d="M25 36C23.5 31 23.5 25 26.8 20.2"
      stroke="#94A3B8"
      strokeWidth="1.5"
      strokeLinecap="round"
    />
    {/* Crown cradle */}
    <path
      d="M15.5 17.8C17.8 20.2 26.2 20.2 28.5 17.8"
      stroke="#159A7F"
      strokeWidth="1.8"
      strokeLinecap="round"
    />
    {/* Baiterek Golden Sun Sphere */}
    <circle cx="22" cy="13" r="5" fill="url(#baiterekGold)" />
    <circle cx="20.4" cy="11.4" r="1.4" fill="#FEF3C7" fillOpacity="0.85" />
    <defs>
      <radialGradient id="baiterekGold" cx="0" cy="0" r="1" gradientUnits="userSpaceOnUse" gradientTransform="translate(20.5 11.5) rotate(48) scale(7.5)">
        <stop stopColor="#F5D37D" />
        <stop offset="0.65" stopColor="#C89B3C" />
        <stop offset="1" stopColor="#9A6F1F" />
      </radialGradient>
    </defs>
  </svg>
);
