import React from 'react';

interface BrandLogoProps {
  size?: number;
  variant?: 'navy' | 'primary';
  className?: string;
}

export const BrandLogo: React.FC<BrandLogoProps> = ({
  size = 32,
  variant = 'navy',
  className = '',
}) => (
  <svg
    width={size}
    height={size}
    viewBox="0 0 32 32"
    fill="none"
    xmlns="http://www.w3.org/2000/svg"
    aria-hidden="true"
    className={`shrink-0 ${className}`}
  >
    <rect
      width="32"
      height="32"
      rx="8"
      fill={variant === 'primary' ? '#087F6A' : '#101C2C'}
    />
    <path
      d="M8.5 22V11.5L13.25 16.5L16 13.5L18.75 16.5L23.5 11.5V22"
      stroke="#FFFFFF"
      strokeWidth="2.2"
      strokeLinecap="round"
      strokeLinejoin="round"
    />
    <circle cx="16" cy="9.5" r="1.5" fill="#DDF3EC" />
  </svg>
);
