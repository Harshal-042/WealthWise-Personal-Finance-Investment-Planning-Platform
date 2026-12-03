import React from 'react';

export function BrandLogo({
  showTagline = false,
  size = 'md',
}: {
  showTagline?: boolean;
  size?: 'sm' | 'md';
}) {
  const iconSize = size === 'sm' ? 'w-6 h-6' : 'w-7 h-7';
  const textSize = size === 'sm' ? 'text-base' : 'text-lg';

  return (
    <span className="inline-flex items-center gap-2.5 select-none">
      <svg
        viewBox="0 0 32 32"
        fill="none"
        className={`${iconSize} shrink-0`}
        aria-hidden="true"
      >
        <rect width="32" height="32" rx="7" fill="#0F2942" />
        <path
          d="M6.5 10.5L10.2 21.5L14 13.5L17.8 21.5L21.5 10.5"
          stroke="#FFFFFF"
          strokeWidth="2.2"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
        <path
          d="M23.5 19.5V12.5M23.5 12.5L21 15M23.5 12.5L26 15"
          stroke="#2DD4BF"
          strokeWidth="2.2"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      </svg>
      <span className="leading-none">
        <span className={`block font-display ${textSize} font-bold tracking-tight text-[#0F2942]`}>
          WealthWise
        </span>
        {showTagline && (
          <span className="block text-[10px] font-medium text-teal-800 tracking-wide mt-0.5">
            Make Smarter Financial Decisions.
          </span>
        )}
      </span>
    </span>
  );
}
