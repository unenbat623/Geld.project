import React from "react";

export const GeldIcon = ({ size = 36, className = "" }) => {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 48 48"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={className}
    >
      <defs>
        <linearGradient id="geldGradient" x1="0" y1="0" x2="48" y2="48" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#0166FF" />
          <stop offset="50%" stopColor="#0052CC" />
          <stop offset="100%" stopColor="#00D2FF" />
        </linearGradient>
        <linearGradient id="goldAccent" x1="16" y1="12" x2="36" y2="36" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#FDE047" />
          <stop offset="100%" stopColor="#EAB308" />
        </linearGradient>
        <filter id="geldGlow" x="-20%" y="-20%" width="140%" height="140%">
          <feDropShadow dx="0" dy="4" stdDeviation="6" floodColor="#0166FF" floodOpacity="0.35" />
        </filter>
      </defs>

      {/* Main Base Card / Hex Shape */}
      <rect
        x="4"
        y="8"
        width="40"
        height="32"
        rx="10"
        fill="url(#geldGradient)"
        filter="url(#geldGlow)"
      />

      {/* Dynamic Geometric Wallet Fold */}
      <path
        d="M4 18C4 12.4772 8.47715 8 14 8H34C39.5228 8 44 12.4772 44 18V20C44 20 34 22 24 22C14 22 4 20 4 20V18Z"
        fill="white"
        fillOpacity="0.18"
      />

      {/* Modern Stylized 'G' & Coin Center */}
      <path
        d="M24 16C19.5817 16 16 19.5817 16 24C16 28.4183 19.5817 32 24 32C27.5 32 30.5 29.8 31.6 26.5H24V22.5H35.5C35.8 23.3 36 24.1 36 25C36 31.0751 31.0751 36 25 36C18.3726 36 13 30.6274 13 24C13 17.3726 18.3726 12 25 12C28.5 12 31.6 13.5 33.7 15.9L30.8 18.8C29.3 17.1 27.3 16 24 16Z"
        fill="white"
      />

      {/* Security Spark / Golden Token Accent */}
      <circle cx="34" cy="14" r="3" fill="url(#goldAccent)" stroke="white" strokeWidth="1.5" />
    </svg>
  );
};

export const GeldLogo = ({
  size = "md",
  showText = true,
  textColor = "text-slate-900",
  className = "",
  onClick,
}) => {
  const iconSizes = {
    sm: 28,
    md: 36,
    lg: 44,
    xl: 52,
  };

  const textSizes = {
    sm: "text-lg font-bold",
    md: "text-xl font-extrabold tracking-tight",
    lg: "text-2xl font-extrabold tracking-tight",
    xl: "text-3xl font-black tracking-tight",
  };

  return (
    <div
      onClick={onClick}
      className={`inline-flex items-center gap-2.5 select-none ${onClick ? "cursor-pointer" : ""} ${className}`}
    >
      <GeldIcon size={iconSizes[size] || 36} />
      {showText && (
        <div className="flex items-center">
          <span className={`${textSizes[size] || "text-xl font-extrabold"} ${textColor}`}>
            Geld
          </span>
          <span className="w-1.5 h-1.5 rounded-full bg-[#0166FF] ml-1 mb-2"></span>
        </div>
      )}
    </div>
  );
};

export default GeldLogo;
