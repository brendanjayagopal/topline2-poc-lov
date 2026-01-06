import React from 'react';

interface MonkeyIconProps {
  className?: string;
}

export const MonkeyIcon: React.FC<MonkeyIconProps> = ({ className = "w-6 h-6" }) => {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      className={className}
    >
      {/* Left ear */}
      <circle cx="6" cy="7" r="3" />
      {/* Right ear */}
      <circle cx="18" cy="7" r="3" />
      {/* Head */}
      <circle cx="12" cy="12" r="7" />
      {/* Left eye */}
      <circle cx="9.5" cy="11" r="1" fill="currentColor" />
      {/* Right eye */}
      <circle cx="14.5" cy="11" r="1" fill="currentColor" />
      {/* Snout/mouth area */}
      <ellipse cx="12" cy="15" rx="3" ry="2" fill="none" />
      {/* Smile */}
      <path d="M 10 15.5 Q 12 17 14 15.5" fill="none" />
    </svg>
  );
};
