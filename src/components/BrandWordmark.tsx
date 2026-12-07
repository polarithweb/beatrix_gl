import React from 'react';

interface BrandWordmarkProps {
  name?: string;
  size?: 'sm' | 'md' | 'lg';
  className?: string;
}

const SIZE_CLASSES: Record<'sm' | 'md' | 'lg', { text: string; svg: string }> = {
  sm: {
    text: 'text-sm',
    svg: 'h-[15px] w-auto translate-y-[1px]',
  },
  md: {
    text: 'text-xl',
    svg: 'h-[21px] w-auto translate-y-[1.5px]',
  },
  lg: {
    text: 'text-xl sm:text-2xl',
    svg: 'h-[21px] sm:h-[24px] w-auto translate-y-[1.5px]',
  },
};

export const BrandWordmark: React.FC<BrandWordmarkProps> = ({
  name = 'Beatrix.gl',
  size = 'lg',
  className = '',
}) => {
  const trimmed = name.trim() || 'Beatrix.gl';
  const firstChar = trimmed.charAt(0);
  const restText = trimmed.slice(1);
  const scale = SIZE_CLASSES[size];

  return (
    <span
      className={`inline-flex items-baseline whitespace-nowrap select-none text-white ${scale.text} ${className}`}
    >
      {firstChar.toUpperCase() === 'B' ? (
        <svg
          viewBox="0 0 26 28"
          aria-hidden="true"
          className={`inline-block shrink-0 mr-[0.5px] ${scale.svg}`}
        >
          {/* Upper angular Hardtekk-gaming section of B */}
          <path
            fill="#FFFFFF"
            fillRule="evenodd"
            d="M 0.5 2.5 L 18.8 2.5 L 23.6 6.2 L 23.6 10.2 L 19.2 12.6 L 4.4 13.6 L 4.4 5.5 Z M 9.2 5.8 L 16.8 5.8 L 18.6 7.2 L 18.6 9.2 L 16.8 10.6 L 9.2 11 Z"
          />
          {/* Lower angular Hardtekk-gaming section of B */}
          <path
            fill="#FFFFFF"
            fillRule="evenodd"
            d="M 4.4 15.6 L 19.6 14.4 L 24.5 17.2 L 24.5 22 L 19.2 25.8 L 0.5 25.8 L 4.4 22.4 Z M 9.2 17 L 17.4 17 L 19.4 18.4 L 19.4 20.6 L 17.4 22 L 9.2 22 Z"
          />
          {/* Crimson razor slash across the waist */}
          <path
            fill="#EF4444"
            d="M 1.4 14.6 L 21.8 12.6 L 23.4 13.8 L 0.6 16 Z"
          />
        </svg>
      ) : (
        <span className="inline-block font-semibold -skew-x-12 text-red-500 mr-[1px]">
          {firstChar}
        </span>
      )}
      <span className="font-normal tracking-tight text-white">{restText}</span>
    </span>
  );
};
