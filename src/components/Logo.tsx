import React from 'react';

interface LogoProps {
  className?: string;
  size?: number;
}

export const Logo: React.FC<LogoProps> = ({ className = "", size = 40 }) => {
  return (
    <svg 
      width={size} 
      height={size} 
      viewBox="0 0 100 100" 
      fill="none" 
      xmlns="http://www.w3.org/2000/svg"
      className={className}
    >
      <circle cx="50" cy="50" r="48" fill="#ffc1c7" stroke="#2b0f18" strokeWidth="4" />
      <rect x="26" y="24" width="48" height="58" rx="10" fill="#fff9fa" stroke="#2b0f18" strokeWidth="4" />
      <rect x="36" y="18" width="28" height="12" rx="6" fill="#ff9aa6" stroke="#2b0f18" strokeWidth="4" />
      <path d="M34 40H66" stroke="#ff6f85" strokeWidth="4" strokeLinecap="round" />
      <path d="M34 50H60" stroke="#ff6f85" strokeWidth="4" strokeLinecap="round" />
      <circle cx="42" cy="60" r="3.5" fill="#2b0f18" />
      <circle cx="58" cy="60" r="3.5" fill="#2b0f18" />
      <path d="M45 68C45 68 48 70 50 70C52 70 55 68 55 68" stroke="#2b0f18" strokeWidth="3" strokeLinecap="round" />
      <circle cx="34" cy="63" r="4" fill="#ffb7c0" />
      <circle cx="66" cy="63" r="4" fill="#ffb7c0" />
      <path d="M22 54C18 54 16 57 16 60" stroke="#2b0f18" strokeWidth="4" strokeLinecap="round" />
      <path d="M78 54C82 54 84 57 84 60" stroke="#2b0f18" strokeWidth="4" strokeLinecap="round" />
    </svg>
  );
};
