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
      {/* Background Circle */}
      <circle cx="50" cy="50" r="48" fill="#FCE029" stroke="#333333" strokeWidth="4" />
      
      {/* Coffee Cup Body */}
      <path 
        d="M30 40H70V65C70 73.2843 63.2843 80 55 80H45C36.7157 80 30 73.2843 30 65V40Z" 
        fill="white" 
        stroke="#333333" 
        strokeWidth="4" 
      />
      
      {/* Cup Handle */}
      <path 
        d="M70 45C78 45 82 50 82 55C82 60 78 65 70 65" 
        stroke="#333333" 
        strokeWidth="4" 
        strokeLinecap="round" 
      />
      
      {/* Eyes (Minion-like) */}
      <circle cx="42" cy="55" r="4" fill="#333333" />
      <circle cx="58" cy="55" r="4" fill="#333333" />
      
      {/* Smile */}
      <path 
        d="M45 65C45 65 47.5 68 50 68C52.5 68 55 65 55 65" 
        stroke="#333333" 
        strokeWidth="3" 
        strokeLinecap="round" 
      />
      
      {/* Steam / Sparkle (Study energy) */}
      <path 
        d="M40 20C40 20 42 25 40 30" 
        stroke="#0073CF" 
        strokeWidth="3" 
        strokeLinecap="round" 
      />
      <path 
        d="M50 15C50 15 52 20 50 25" 
        stroke="#0073CF" 
        strokeWidth="3" 
        strokeLinecap="round" 
      />
      <path 
        d="M60 20C60 20 62 25 60 30" 
        stroke="#0073CF" 
        strokeWidth="3" 
        strokeLinecap="round" 
      />
    </svg>
  );
};
